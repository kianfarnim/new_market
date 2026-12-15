import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { load as loadYaml } from 'js-yaml';
import { WebSocketServer } from 'ws';
import {
  buildAdapters,
  ExchangeRateApiAdapter,
  FinancialNewsAdapter,
  MetalChartsAdapter,
  supervise,
} from './src/adapters.ts';
import type { GatewayConfig } from './src/hub.ts';
import { Hub, VERSION, utcnow } from './src/hub.ts';
import { computeRollingSentiment, scoreHeadlineSentiment } from './src/utils/sentiment.ts';
import { attachAnalysis } from './src/analysis/index.ts';
import { attachSqlite, type Persistence } from './src/storage/sqlite.ts';
import { aiStatus, handleAiRequest } from './src/ai/assistant.ts';
import { focusPayload } from './src/focus.ts';
import { chinaPricesPayload } from './src/china-prices.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadLocalEnv(): void {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  try {
    const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq <= 0) continue;
      const k = trimmed.slice(0, eq).trim();
      let v = trimmed.slice(eq + 1).trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      if (k && !(k in process.env)) {
        process.env[k] = v;
      }
    }
  } catch {
    // ignore unreadable .env
  }
}

export function loadConfig(cfgPath: string): GatewayConfig {
  loadLocalEnv();
  const raw = fs.readFileSync(cfgPath, 'utf-8');
  const cfg = (loadYaml(raw) as GatewayConfig) || {};
  const ijPath = path.join(path.dirname(path.resolve(cfgPath)), 'instruments.json');
  if (fs.existsSync(ijPath)) {
    try {
      const ij = JSON.parse(fs.readFileSync(ijPath, 'utf-8')) as {
        instruments?: Array<{ id: string; bbg?: string; verified?: boolean }>;
      };
      const over = new Map((ij.instruments || []).map((i) => [i.id, i]));
      for (const inst of cfg.instruments || []) {
        const o = over.get(inst.id);
        if (o && o.bbg) {
          inst.bbg = o.bbg;
          inst.bbg_mode = inst.bbg_mode || (inst.freq === 'rt' ? 'sub' : 'ref');
          inst.verified = Boolean(o.verified) || Boolean(inst.verified);
        }
      }
    } catch (e) {
      console.warn('Failed to parse instruments.json override:', e);
    }
  }
  for (const [k, v] of Object.entries(process.env)) {
    if (k.startsWith('ALX_') && v) {
      cfg.env = cfg.env || {};
      cfg.env[k] = v;
    }
  }
  return cfg;
}

function csvCell(val: unknown): string {
  if (val === undefined || val === null || val === '') return '';
  const s = String(val);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function createGatewayServer(cfg: GatewayConfig) {
  const hub = new Hub(cfg);
  const token = process.env.ALX_GATEWAY_TOKEN || cfg.server?.token || '';
  const app = express();

  app.use((req, res, next) => {
    const origins = cfg.server?.cors_origins || ['*'];
    const allowOrigin = origins.includes('*') ? '*' : origins[0] || '*';
    res.setHeader('Access-Control-Allow-Origin', allowOrigin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', '*');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(express.json({ limit: '1mb' }));

  const checkToken = (reqToken: string | undefined): boolean => {
    if (!token) return true;
    return reqToken === token;
  };

  const dashboardPath = path.join(__dirname, 'Aluminium-Terminal-Live-FA.html');
  const cytoscapePath = path.join(__dirname, 'node_modules/cytoscape/dist/cytoscape.min.js');
  const liveGraphPath = path.join(__dirname, 'public/live-graph.js');
  const rechartsBundlePath = path.join(__dirname, 'public/recharts-metalcharts.js');
  const analysisTabPath = path.join(__dirname, 'public/analysis-tab.js');
  app.get('/', (_req, res) => {
    res.sendFile(dashboardPath);
  });
  app.get('/Aluminium-Terminal-Live-FA.html', (_req, res) => {
    res.sendFile(dashboardPath);
  });
  app.get('/vendor/cytoscape.min.js', (_req, res) => {
    res.type('application/javascript').sendFile(cytoscapePath);
  });
  app.get('/live-graph.js', (_req, res) => {
    res.type('application/javascript').sendFile(liveGraphPath);
  });
  app.get('/recharts-metalcharts.js', (_req, res) => {
    res.type('application/javascript').sendFile(rechartsBundlePath);
  });
  app.get('/analysis-tab.js', (_req, res) => {
    res.type('application/javascript').sendFile(analysisTabPath);
  });

  // ALX Insight Engine (additive: /api/analysis/* + WS type "analysis")
  const analysis = attachAnalysis(app, hub, cfg);
  let persistence: Persistence | null = null;

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      version: VERSION,
      uptime_s: Math.round(utcnow() - hub.started),
      clients: hub.clients.size,
      adapters: hub.status(),
      events: hub.events.slice(0, 20),
    });
  });

  app.get('/api/catalog', (_req, res) => {
    res.json({ instruments: Object.values(hub.instruments) });
  });

  app.get('/api/snapshot', (_req, res) => {
    res.json(hub.snapshot());
  });

  app.get('/api/history', (req, res) => {
    const id = String(req.query.id || '');
    const days = Number(req.query.days ?? 400);
    if (!(id in hub.instruments)) {
      res.status(404).json({ detail: 'unknown id' });
      return;
    }
    res.json({ id, points: hub.store.history(id, Number.isFinite(days) ? days : 400) });
  });

  app.get('/api/news', (req, res) => {
    const rawLimit = Number(req.query.limit ?? 100);
    const limit = Number.isFinite(rawLimit) ? Math.min(300, Math.max(1, Math.round(rawLimit))) : 100;
    res.json({ items: hub.store.news(limit) });
  });

  app.get('/api/news/events', async (req, res) => {
    const rawDays = Number(req.query.days ?? 30);
    const days = Number.isFinite(rawDays) ? Math.min(180, Math.max(1, Math.round(rawDays))) : 30;
    const rawLimit = Number(req.query.limit ?? 40);
    const limit = Number.isFinite(rawLimit) ? Math.min(100, Math.max(1, Math.round(rawLimit))) : 40;
    const refresh = req.query.refresh === '1' || req.query.refresh === 'true';
    const rawSent = String(req.query.sentiment || 'all').toLowerCase();
    const sentimentFilter =
      rawSent === 'bull' || rawSent === 'bear' || rawSent === 'neutral' ? rawSent : 'all';

    const fnAdapter = adapters.financialnews;
    const meta =
      fnAdapter instanceof FinancialNewsAdapter
        ? await fnAdapter.pullNow(refresh)
        : {
            newsApiConfigured: false,
            providers: ['Google News / Mining.com RSS'],
            lastFetchAt: null,
            fetchedCount: 0,
          };

    const rawItems = hub.store.news(260);
    const cutoffMs = Date.now() - days * 86400_000;

    // Build daily LME_3M lookup for same-day price move correlation
    const histRows = hub.store.history('LME_3M', Math.max(days + 15, 60));
    const datePrices = new Map<string, number>();
    const orderedDates: string[] = [];
    for (const [d, p] of histRows) {
      if (Number.isFinite(p) && p > 0) {
        datePrices.set(d, p);
        orderedDates.push(d);
      }
    }
    const mcAdapter = adapters.metalcharts;
    const mcLatest =
      mcAdapter instanceof MetalChartsAdapter ? (await mcAdapter.getAluminiumData(false)).latest : null;
    if (mcLatest && Number.isFinite(mcLatest.price)) {
      const ld = mcLatest.timestamp.slice(0, 10);
      if (!datePrices.has(ld)) orderedDates.push(ld);
      datePrices.set(ld, mcLatest.price);
    }
    orderedDates.sort();

    const highImpactRe =
      /\b(lme|tariff|sanction|smelter|outage|bauxite|alumina|shfe|fed|interest rate|cbam|china|guinea|alcoa|century aluminum|rusal|inventory|warrant|shortage|deficit)\b|آلومینیوم|آلومینا|بوکسیت|تعرفه|تحریم|لندن|شانگهای/i;

    const classifyCategory = (txt: string): string => {
      if (/\b(tariff|sanction|cbam|policy|ban|tax|export|duty|eu|regulation)\b|تعرفه|تحریم/i.test(txt)) {
        return 'policy';
      }
      if (/\b(smelter|outage|strike|bauxite|alumina|guinea|supply|production|warrant|inventory|warehouse|freight|baltic)\b|بوکسیت|آلومینا|تولید|انبار/i.test(txt)) {
        return 'supply';
      }
      if (/\b(fed|dollar|dxy|rate|inflation|oil|brent|energy|power|china|gdp|economy)\b|دلار|نفت|انرژی|چین/i.test(txt)) {
        return 'macro';
      }
      if (/\b(alcoa|century|hydro|rusal|chalco|hongqiao|rio|south32|earnings|stock)\b/i.test(txt)) {
        return 'company';
      }
      return 'market';
    };

    const safeUrl = (raw: unknown): string => {
      if (typeof raw !== 'string') return '';
      try {
        const u = new URL(raw.trim());
        return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : '';
      } catch {
        return '';
      }
    };

    const events: Array<{
      id: string;
      title: string;
      src: string;
      url: string;
      publishedAt: string;
      date: string;
      tsMs: number;
      sentiment: 'bull' | 'bear' | 'neutral';
      sentimentScore: number;
      sentimentIndex: number;
      matchedTerms: string[];
      impact: 'high' | 'medium' | 'low';
      category: string;
      priceOnDate: number | null;
      priceDeltaPct: number | null;
    }> = [];

    const seen = new Set<string>();
    for (const item of rawItems) {
      const title = String(item.title || '').trim();
      if (!title) continue;
      const ms = Date.parse(String(item.t || ''));
      if (!Number.isFinite(ms) || ms < cutoffMs) continue;
      const url = safeUrl(item.url);
      const dedupeKey = url || `${title.toLowerCase().slice(0, 80)}|${Math.floor(ms / 3600_000)}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      const summaryTxt = String(item.summary || '');
      const fullTxt = `${title} ${summaryTxt}`;
      const scored = scoreHeadlineSentiment(title, summaryTxt);
      const sentiment = scored.label;
      if (sentimentFilter !== 'all' && sentiment !== sentimentFilter) continue;

      const isHigh = highImpactRe.test(fullTxt) && Math.abs(scored.score) >= 0.28;
      const isMed = highImpactRe.test(fullTxt) || Math.abs(scored.score) >= 0.14;
      const impact: 'high' | 'medium' | 'low' = isHigh ? 'high' : isMed ? 'medium' : 'low';
      const date = new Date(ms).toISOString().slice(0, 10);

      // Correlate with closest trading day on or before date
      let matchIdx = -1;
      for (let i = orderedDates.length - 1; i >= 0; i--) {
        if (orderedDates[i] <= date) {
          matchIdx = i;
          break;
        }
      }
      const priceOnDate = matchIdx >= 0 ? (datePrices.get(orderedDates[matchIdx]) ?? null) : null;
      const prevPrice = matchIdx >= 1 ? (datePrices.get(orderedDates[matchIdx - 1]) ?? null) : null;
      const priceDeltaPct =
        priceOnDate !== null && prevPrice !== null && prevPrice > 0
          ? Number((((priceOnDate - prevPrice) / prevPrice) * 100).toFixed(2))
          : null;

      events.push({
        id: `${ms}-${Buffer.from(title.slice(0, 48)).toString('base64url').slice(0, 12)}`,
        title,
        src: String(item.src || 'RSS').slice(0, 48),
        url,
        publishedAt: new Date(ms).toISOString(),
        date,
        tsMs: ms,
        sentiment,
        sentimentScore: scored.score,
        sentimentIndex: scored.index,
        matchedTerms: scored.matchedTerms,
        impact,
        category: classifyCategory(fullTxt),
        priceOnDate,
        priceDeltaPct,
      });
    }

    events.sort((a, b) => b.tsMs - a.tsMs);
    const sliced = events.slice(0, limit);
    const rollingSentiment = computeRollingSentiment(events, 20);
    const summary = {
      total: events.length,
      bull: events.filter((e) => e.sentiment === 'bull').length,
      bear: events.filter((e) => e.sentiment === 'bear').length,
      neutral: events.filter((e) => e.sentiment === 'neutral').length,
      highImpact: events.filter((e) => e.impact === 'high').length,
      avgScore: rollingSentiment.rollingScore,
    };

    res.json({
      days,
      fetchedAt: new Date().toISOString(),
      meta,
      summary,
      rollingSentiment,
      events: sliced,
    });
  });

  app.get('/api/focus', (_req, res) => {
    res.json(focusPayload(hub, hub.status()));
  });

  app.get('/api/china-prices', (_req, res) => {
    res.json(chinaPricesPayload());
  });

  app.get('/api/ai/status', (_req, res) => {
    res.json(aiStatus(process.env));
  });

  app.post('/api/ai/chat', async (req, res) => {
    const out = await handleAiRequest(hub, process.env, req.body);
    res.status(out.status).json(out.data);
  });

  app.get('/api/metalcharts/aluminium', async (req, res) => {
    const mc = adapters.metalcharts;
    if (!(mc instanceof MetalChartsAdapter)) {
      res.status(404).json({ detail: 'metalcharts adapter unavailable' });
      return;
    }
    const refresh = req.query.refresh === '1' || req.query.refresh === 'true';
    const payload = await mc.getAluminiumData(refresh);
    const dailyHistory = hub.store
      .history('LME_3M', 90)
      .map(([date, price, src]) => ({ date, price, src }));
    res.json({ ...payload, dailyHistory });
  });

  app.get('/api/fx/correlation', async (req, res) => {
    type FxPairId = 'IRR_FREE' | 'IRR_CEX' | 'USDCNY' | 'EURUSD' | 'DXY';
    const rawPair = String(req.query.pair || 'IRR_FREE').toUpperCase();
    const allowedPairs: FxPairId[] = ['IRR_FREE', 'IRR_CEX', 'USDCNY', 'EURUSD', 'DXY'];
    const pair: FxPairId = allowedPairs.includes(rawPair as FxPairId)
      ? (rawPair as FxPairId)
      : 'IRR_FREE';
    const rawDays = Number(req.query.days ?? 30);
    const days = Number.isFinite(rawDays) ? Math.min(365, Math.max(7, Math.round(rawDays))) : 30;
    const refresh = req.query.refresh === '1' || req.query.refresh === 'true';

    const erAdapter = adapters.exchangerate;
    const mcAdapter = adapters.metalcharts;
    const [erRes, mcData] = await Promise.all([
      erAdapter instanceof ExchangeRateApiAdapter
        ? erAdapter.getRates(refresh)
        : Promise.resolve({ state: 'off', msg: 'unavailable', data: null }),
      mcAdapter instanceof MetalChartsAdapter
        ? mcAdapter.getAluminiumData(false)
        : Promise.resolve(null),
    ]);

    const erRates = erRes.data?.rates || {};
    const snap = hub.snapshot();
    const todayDate = new Date().toISOString().slice(0, 10);

    // 1. Aluminium history (LME_3M) + live MetalCharts ALI quote for today
    const aluMap = new Map<string, { price: number; src: string }>();
    for (const [d, p, src] of hub.store.history('LME_3M', days + 7)) {
      if (Number.isFinite(p) && p > 0) aluMap.set(d, { price: p, src });
    }
    if (mcData?.latest && Number.isFinite(mcData.latest.price)) {
      const liveDate = mcData.latest.timestamp.slice(0, 10) || todayDate;
      aluMap.set(liveDate, { price: mcData.latest.price, src: 'METALCHARTS (Live)' });
    }

    // 2. FX history (convert IRT -> IRR by multiplying by 10 for IRR pairs)
    const isIrrPair = pair === 'IRR_FREE' || pair === 'IRR_CEX';
    const fxScale = isIrrPair ? 10 : 1;
    const fxMap = new Map<string, { rate: number; src: string }>();
    for (const [d, v, src] of hub.store.history(pair, days + 7)) {
      if (Number.isFinite(v) && v > 0) fxMap.set(d, { rate: v * fxScale, src });
    }

    // Merge live secondary/FX spot on today's date when available
    if (pair === 'IRR_FREE' && snap.IRR_FREE?.TGJU && Number.isFinite(snap.IRR_FREE.TGJU.v)) {
      const liveD = snap.IRR_FREE.TGJU.ts.slice(0, 10) || todayDate;
      fxMap.set(liveD, { rate: snap.IRR_FREE.TGJU.v * 10, src: 'TGJU (Live IRT×10)' });
    } else if (pair === 'IRR_CEX') {
      if (snap.IRR_CEX?.TGJU && Number.isFinite(snap.IRR_CEX.TGJU.v)) {
        const liveD = snap.IRR_CEX.TGJU.ts.slice(0, 10) || todayDate;
        fxMap.set(liveD, { rate: snap.IRR_CEX.TGJU.v * 10, src: 'TGJU CEX (IRT×10)' });
      }
      if (typeof erRates.IRR === 'number' && Number.isFinite(erRates.IRR) && !fxMap.has(todayDate)) {
        fxMap.set(todayDate, { rate: Math.round(erRates.IRR), src: 'EXCHANGERATE_API' });
      }
    } else if (pair === 'USDCNY') {
      const yahooCny = snap.USDCNY?.YAHOO?.v;
      const ecbCny = snap.USDCNY?.ECB?.v;
      const erCny = erRates.CNY;
      if (typeof yahooCny === 'number' && Number.isFinite(yahooCny)) {
        fxMap.set(todayDate, { rate: yahooCny, src: 'YAHOO' });
      } else if (typeof ecbCny === 'number' && Number.isFinite(ecbCny)) {
        fxMap.set(todayDate, { rate: ecbCny, src: 'ECB' });
      } else if (typeof erCny === 'number' && Number.isFinite(erCny)) {
        fxMap.set(todayDate, { rate: erCny, src: 'EXCHANGERATE_API' });
      }
    } else if (pair === 'EURUSD') {
      const yahooEur = snap.EURUSD?.YAHOO?.v;
      const ecbEur = snap.EURUSD?.ECB?.v;
      const erEurInv = typeof erRates.EUR === 'number' && erRates.EUR > 0 ? 1 / erRates.EUR : undefined;
      if (typeof yahooEur === 'number' && Number.isFinite(yahooEur)) {
        fxMap.set(todayDate, { rate: yahooEur, src: 'YAHOO' });
      } else if (typeof ecbEur === 'number' && Number.isFinite(ecbEur)) {
        fxMap.set(todayDate, { rate: ecbEur, src: 'ECB' });
      } else if (typeof erEurInv === 'number' && Number.isFinite(erEurInv)) {
        fxMap.set(todayDate, { rate: erEurInv, src: 'EXCHANGERATE_API' });
      }
    } else if (pair === 'DXY' && snap.DXY?.YAHOO && Number.isFinite(snap.DXY.YAHOO.v)) {
      fxMap.set(todayDate, { rate: snap.DXY.YAHOO.v, src: 'YAHOO' });
    }

    // 3. Date-aligned correlation timeline (forward-filling weekend gaps so Thu-Fri Iran vs Sat-Sun global align cleanly)
    const cutoffDate = new Date(Date.now() - days * 86400_000).toISOString().slice(0, 10);
    const allDates = Array.from(new Set([...aluMap.keys(), ...fxMap.keys()])).sort();

    let lastAlu: { price: number; src: string } | null = null;
    let lastFx: { rate: number; src: string } | null = null;
    const aligned: Array<{
      date: string;
      aluminiumPrice: number;
      fxRate: number;
      aluminiumSrc: string;
      fxSrc: string;
      impliedIrrPerKg: number | null;
    }> = [];

    for (const d of allDates) {
      const a = aluMap.get(d);
      const f = fxMap.get(d);
      if (a) lastAlu = a;
      if (f) lastFx = f;
      if (d < cutoffDate) continue;
      if (lastAlu && lastFx) {
        aligned.push({
          date: d,
          aluminiumPrice: Number(lastAlu.price.toFixed(4)),
          fxRate: Number(lastFx.rate.toFixed(isIrrPair ? 0 : 4)),
          aluminiumSrc: a ? a.src : `${lastAlu.src} (Carry)`,
          fxSrc: f ? f.src : `${lastFx.src} (Carry)`,
          impliedIrrPerKg: isIrrPair ? Math.round((lastAlu.price * lastFx.rate) / 1000) : null,
        });
      }
    }

    const pearson = (xs: number[], ys: number[]): number | null => {
      if (xs.length < 3 || xs.length !== ys.length) return null;
      const n = xs.length;
      const mx = xs.reduce((s, v) => s + v, 0) / n;
      const my = ys.reduce((s, v) => s + v, 0) / n;
      let num = 0;
      let dx2 = 0;
      let dy2 = 0;
      for (let i = 0; i < n; i++) {
        const dx = xs[i] - mx;
        const dy = ys[i] - my;
        num += dx * dy;
        dx2 += dx * dx;
        dy2 += dy * dy;
      }
      const den = Math.sqrt(dx2 * dy2);
      if (!Number.isFinite(den) || den === 0) return null;
      return Number((num / den).toFixed(4));
    };

    const xs = aligned.map((p) => p.aluminiumPrice);
    const ys = aligned.map((p) => p.fxRate);
    const levelCorrelation = pearson(xs, ys);

    const rx: number[] = [];
    const ry: number[] = [];
    for (let i = 1; i < aligned.length; i++) {
      const prevA = aligned[i - 1].aluminiumPrice;
      const prevF = aligned[i - 1].fxRate;
      if (prevA > 0 && prevF > 0) {
        rx.push((aligned[i].aluminiumPrice - prevA) / prevA);
        ry.push((aligned[i].fxRate - prevF) / prevF);
      }
    }
    const returnsCorrelation = pearson(rx, ry);

    const aluStart = aligned[0]?.aluminiumPrice;
    const aluEnd = aligned[aligned.length - 1]?.aluminiumPrice;
    const fxStart = aligned[0]?.fxRate;
    const fxEnd = aligned[aligned.length - 1]?.fxRate;

    const bestPick = (id: string, pref: string[]): { v: number; ts: string; src: string } | null => {
      const m = snap[id];
      if (!m) return null;
      for (const s of pref) {
        if (m[s] && Number.isFinite(m[s].v)) return { v: m[s].v, ts: m[s].ts, src: s };
      }
      const firstKey = Object.keys(m)[0];
      return firstKey && m[firstKey] ? { v: m[firstKey].v, ts: m[firstKey].ts, src: firstKey } : null;
    };

    const tgjuFree = bestPick('IRR_FREE', ['TGJU', 'NAVASAN']);
    const tgjuCex = bestPick('IRR_CEX', ['TGJU']);
    const cnyBest = bestPick('USDCNY', ['YAHOO', 'ECB']);
    const eurBest = bestPick('EURUSD', ['YAHOO', 'ECB']);
    const dxyBest = bestPick('DXY', ['YAHOO']);

    res.json({
      pair,
      days,
      isIrrPair,
      pointsCount: aligned.length,
      series: aligned,
      metrics: {
        pearsonLevel: levelCorrelation,
        pearsonReturns: returnsCorrelation,
        aluminiumChangePct:
          aluStart && aluEnd ? Number((((aluEnd - aluStart) / aluStart) * 100).toFixed(2)) : null,
        fxChangePct:
          fxStart && fxEnd ? Number((((fxEnd - fxStart) / fxStart) * 100).toFixed(2)) : null,
        latestAluminium: aluEnd ?? mcData?.latest?.price ?? null,
        latestFx: fxEnd ?? null,
        impliedIrrPerKg:
          isIrrPair && aluEnd && fxEnd ? Math.round((aluEnd * fxEnd) / 1000) : null,
      },
      secondarySource: {
        provider: 'ExchangeRate-API Open Access (open.er-api.com) + TGJU + ECB',
        state: erRes.state,
        lastUpdateUtc: erRes.data?.timeLastUpdateUtc || null,
        nextUpdateUtc: erRes.data?.timeNextUpdateUtc || null,
        fetchedAt: erRes.data?.fetchedAt || null,
        rates: {
          usdIrrGlobal: typeof erRates.IRR === 'number' ? Math.round(erRates.IRR) : null,
          usdIrrFree: tgjuFree ? Math.round(tgjuFree.v * 10) : null,
          usdTomanFree: tgjuFree ? Math.round(tgjuFree.v) : null,
          usdIrrCex: tgjuCex ? Math.round(tgjuCex.v * 10) : null,
          usdCny: cnyBest?.v ?? (typeof erRates.CNY === 'number' ? erRates.CNY : null),
          eurUsd:
            eurBest?.v ??
            (typeof erRates.EUR === 'number' && erRates.EUR > 0 ? Number((1 / erRates.EUR).toFixed(4)) : null),
          usdAed: typeof erRates.AED === 'number' ? erRates.AED : null,
          dxy: dxyBest?.v ?? null,
        },
      },
    });
  });

  app.post('/api/manual', async (req, res) => {
    const reqToken = req.header('x-alx-token');
    if (!checkToken(reqToken)) {
      res.status(401).json({ detail: 'invalid token' });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    const result = await hub.publish({
      id: body.id,
      v: body.v,
      ts: body.ts,
      src: 'MANUAL',
      note: typeof body.note === 'string' ? body.note : '',
      force: true,
    });
    res.status(result.ok ? 200 : 422).json(result);
  });

  app.get('/api/export.csv', (req, res) => {
    const idsParam = String(req.query.ids || '');
    const wanted = (idsParam ? idsParam.split(',') : Object.keys(hub.instruments)).filter(
      (i) => i in hub.instruments,
    );
    const hist: Record<string, Map<string, number>> = {};
    const dateSet = new Set<string>();
    for (const i of wanted) {
      const m = new Map<string, number>();
      for (const p of hub.store.history(i, 3650)) {
        m.set(p[0], p[1]);
        dateSet.add(p[0]);
      }
      hist[i] = m;
    }
    const dates = Array.from(dateSet).sort();
    const lines = [['date', ...wanted].map(csvCell).join(',')];
    for (const d of dates) {
      lines.push([d, ...wanted.map((i) => hist[i].get(d) ?? '')].map(csvCell).join(','));
    }
    res.type('text/csv; charset=utf-8').send(lines.join('\n') + '\n');
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url || '/ws', 'http://localhost');
    const wsToken = url.searchParams.get('token') || undefined;
    if (!checkToken(wsToken)) {
      ws.close(4401, 'invalid token');
      return;
    }
    hub.clients.add(ws);
    void hub.welcome(ws).catch(() => {
      hub.clients.delete(ws);
    });

    ws.on('message', async (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as Record<string, unknown>;
        if (msg.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong', t: msg.t }));
        } else if (msg.type === 'history' && typeof msg.id === 'string') {
          const days = Number(msg.days ?? 400);
          ws.send(
            JSON.stringify({
              type: 'history',
              id: msg.id,
              src: 'GATEWAY',
              points: hub.store.history(msg.id, Number.isFinite(days) ? days : 400).map((p) => [p[0], p[1]]),
            }),
          );
        } else if (msg.type === 'manual') {
          const msgToken = typeof msg.token === 'string' ? msg.token : undefined;
          if (!checkToken(msgToken)) {
            ws.close(4401, 'invalid token');
            return;
          }
          const result = await hub.publish({
            id: msg.id,
            v: msg.v,
            ts: msg.ts,
            src: 'MANUAL',
            note: typeof msg.note === 'string' ? msg.note : '',
            force: true,
          });
          ws.send(JSON.stringify({ type: 'ack', res: result }));
        }
      } catch {
        // ignore malformed client messages
      }
    });

    ws.on('close', () => {
      hub.clients.delete(ws);
    });
    ws.on('error', () => {
      hub.clients.delete(ws);
    });
  });

  const adapters = buildAdapters(hub, cfg);
  hub.adapters = adapters;

  const start = async () => {
    // load persisted history BEFORE adapters publish, then hook writes (no-op without node:sqlite)
    try {
      persistence = await attachSqlite(hub, cfg, __dirname);
      if (persistence.forecastStore) analysis.setStore(persistence.forecastStore);
    } catch (e) {
      hub.note('err', `sqlite init failed: ${e instanceof Error ? e.message : String(e)}`);
    }
    hub.startPump();
    for (const a of Object.values(adapters)) {
      if (a.enabled) {
        void supervise(a);
      }
    }
    const enabledNames = Object.entries(adapters)
      .filter(([, a]) => a.enabled)
      .map(([k]) => k)
      .join(', ');
    console.info(`ALX Gateway ${VERSION} started with adapters: ${enabledNames}`);
    analysis.start();
  };

  const stop = () => {
    analysis.stop();
    persistence?.close();
    for (const a of Object.values(adapters)) {
      a.stop();
    }
    hub.stopPump();
    hub.store.commit();
  };

  return { app, server, wss, hub, start, stop };
}

const configPath = process.env.ALX_CONFIG || path.join(__dirname, 'config.yaml');
const cfg = loadConfig(configPath);
const port = Number(process.env.PORT) || 3000;
// unchanged default (0.0.0.0) to avoid breaking existing deployments; set ALX_HOST=127.0.0.1 to honour the licence note
const host = process.env.ALX_HOST || '0.0.0.0';
if (host === '0.0.0.0' && cfg.adapters?.bloomberg?.enabled) {
  console.warn('WARN binding 0.0.0.0 while Bloomberg is enabled: Desktop API data must not leave this machine (set ALX_HOST=127.0.0.1)');
}

const gw = createGatewayServer(cfg);
gw.server.listen(port, host, () => {
  void gw.start();
  console.info(`ALX Gateway listening on http://${host}:${port}`);
});

process.on('SIGINT', () => {
  gw.stop();
  gw.server.close(() => process.exit(0));
});
process.on('SIGTERM', () => {
  gw.stop();
  gw.server.close(() => process.exit(0));
});
