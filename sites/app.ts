// Worker entrypoint for the deployed terminal.
// Serves the static dashboard plus the gateway's REST API, backed by on-demand feed pulls.

import {
  allHistory,
  getExchangeRate,
  getFinancialNews,
  getHub,
  getMetalCharts,
  refresh,
  snapshotQuotes,
  statusMap,
  cacheDiag,
  VERSION,
  utcnow,
} from './gateway.ts';
import { MetalChartsAdapter, FinancialNewsAdapter, ExchangeRateApiAdapter } from '../src/adapters.ts';
import { computeRollingSentiment, scoreHeadlineSentiment } from '../src/utils/sentiment.ts';
import { cfg as gatewayCfg } from './gateway.ts';
import { requireAnalysisConfig, type AnalysisConfig } from '../src/analysis/config.ts';
import { InsightEngine, MemoryForecastStore } from '../src/analysis/engine.ts';
import { handleAnalysis, hubDataSource } from '../src/analysis/http.ts';
import { aiStatus, handleAiRequest } from '../src/ai/assistant.ts';
import { focusPayload } from '../src/focus.ts';
import { chinaPricesPayload } from '../src/china-prices.ts';

// ---------------------------------------------------------------------------- ALX Insight Engine (stateless Worker variant)
// Same engine/handler as the Node gateway; forecasts are kept in memory only (no SQLite in the Worker) and the
// heavy settings are reduced via analysis.worker to stay inside the Worker CPU budget.
let insight: { engine: InsightEngine | null; cfg: AnalysisConfig | null } | null = null;
function getInsight() {
  if (insight) return insight;
  const raw = (gatewayCfg as unknown as { analysis?: Record<string, unknown> }).analysis;
  const base = requireAnalysisConfig(raw ? JSON.parse(JSON.stringify(raw)) : null);
  if (!base || base.enabled === false) return (insight = { engine: null, cfg: null });
  const w = ((raw as Record<string, unknown>).worker || {}) as { monte_carlo_paths?: number; backtest_max_origins?: number; forecast_targets?: string[] };
  if (w.monte_carlo_paths) base.monte_carlo = { ...base.monte_carlo, paths: w.monte_carlo_paths };
  if (w.backtest_max_origins) base.backtest = { ...base.backtest, max_origins: w.backtest_max_origins };
  if (w.forecast_targets) base.forecast_targets = w.forecast_targets;
  base.alerts = { ...base.alerts, enabled: false }; // no outbound webhooks from the public Worker
  return (insight = { engine: new InsightEngine(hubDataSource(getHub()), base, new MemoryForecastStore()), cfg: base });
}

interface Env {
  ASSETS: { fetch: (req: Request) => Promise<Response> };
  DB?: unknown;
  ALX_GATEWAY_TOKEN?: string;
  ALX_METALCHARTS_KEY?: string;
  ALX_NEWSAPI_KEY?: string;
  ALX_NAVASAN_KEY?: string;
  ALX_AI_KEY?: string;
  ALX_AI_BASE_URL?: string;
  ALX_AI_MODEL?: string;
}

const CORS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': '*',
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...CORS },
  });
}

function b64url(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function csvCell(val: unknown): string {
  if (val === undefined || val === null || val === '') return '';
  const s = String(val);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function num(v: unknown, fallback: number): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

// --------------------------------------------------------------------------- metalcharts
async function metalchartsPayload(refreshFlag: boolean) {
  const hub = getHub();
  const mc = getMetalCharts();
  const payload = await mc.getAluminiumData(refreshFlag);
  const dailyHistory = hub.store.history('LME_3M', 90).map(([date, price, src]) => ({ date, price, src }));
  return { ...payload, dailyHistory };
}

// --------------------------------------------------------------------------- news events
const HIGH_IMPACT_RE =
  /\b(lme|tariff|sanction|smelter|outage|bauxite|alumina|shfe|fed|interest rate|cbam|china|guinea|alcoa|century aluminum|rusal|inventory|warrant|shortage|deficit)\b|آلومینیوم|آلومینا|بوکسیت|تعرفه|تحریم|لندن|شانگهای/i;

function classifyCategory(txt: string): string {
  if (/\b(tariff|sanction|cbam|policy|ban|tax|export|duty|eu|regulation)\b|تعرفه|تحریم/i.test(txt)) return 'policy';
  if (/\b(smelter|outage|strike|bauxite|alumina|guinea|supply|production|warrant|inventory|warehouse|freight|baltic)\b|بوکسیت|آلومینا|تولید|انبار/i.test(txt))
    return 'supply';
  if (/\b(fed|dollar|dxy|rate|inflation|oil|brent|energy|power|china|gdp|economy)\b|دلار|نفت|انرژی|چین/i.test(txt)) return 'macro';
  if (/\b(alcoa|century|hydro|rusal|chalco|hongqiao|rio|south32|earnings|stock)\b/i.test(txt)) return 'company';
  return 'market';
}

function safeUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  try {
    const u = new URL(raw.trim());
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : '';
  } catch {
    return '';
  }
}

async function newsEvents(query: URLSearchParams) {
  const hub = getHub();
  const days = Math.min(180, Math.max(1, Math.round(num(query.get('days') ?? 30, 30))));
  const limit = Math.min(100, Math.max(1, Math.round(num(query.get('limit') ?? 40, 40))));
  const rawSent = String(query.get('sentiment') || 'all').toLowerCase();
  const sentimentFilter = rawSent === 'bull' || rawSent === 'bear' || rawSent === 'neutral' ? rawSent : 'all';

  const fnAdapter = getFinancialNews();
  const meta =
    fnAdapter instanceof FinancialNewsAdapter
      ? await fnAdapter.pullNow(false) // refresh() already ran in this invocation; do not spend budget twice
      : { newsApiConfigured: false, providers: ['RSS'], lastFetchAt: null, fetchedCount: 0 };

  const rawItems = hub.store.news(260);
  const cutoffMs = Date.now() - days * 86400_000;

  const histRows = hub.store.history('LME_3M', Math.max(days + 15, 60));
  const datePrices = new Map<string, number>();
  const orderedDates: string[] = [];
  for (const [d, p] of histRows) {
    if (Number.isFinite(p) && p > 0) {
      datePrices.set(d, p);
      orderedDates.push(d);
    }
  }
  const mcAdapter = getMetalCharts();
  const mcLatest = mcAdapter instanceof MetalChartsAdapter ? (await mcAdapter.getAluminiumData(false)).latest : null;
  if (mcLatest && Number.isFinite(mcLatest.price)) {
    const ld = mcLatest.timestamp.slice(0, 10);
    if (!datePrices.has(ld)) orderedDates.push(ld);
    datePrices.set(ld, mcLatest.price);
  }
  orderedDates.sort();

  const events: Array<Record<string, unknown>> = [];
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

    const isHigh = HIGH_IMPACT_RE.test(fullTxt) && Math.abs(scored.score) >= 0.28;
    const isMed = HIGH_IMPACT_RE.test(fullTxt) || Math.abs(scored.score) >= 0.14;
    const impact = isHigh ? 'high' : isMed ? 'medium' : 'low';
    const date = new Date(ms).toISOString().slice(0, 10);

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
      id: `${ms}-${b64url(title.slice(0, 48)).slice(0, 12)}`,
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

  events.sort((a, b) => (b.tsMs as number) - (a.tsMs as number));
  const sliced = events.slice(0, limit);
  const rollingSentiment = computeRollingSentiment(events as never, 20);
  const summary = {
    total: events.length,
    bull: events.filter((e) => e.sentiment === 'bull').length,
    bear: events.filter((e) => e.sentiment === 'bear').length,
    neutral: events.filter((e) => e.sentiment === 'neutral').length,
    highImpact: events.filter((e) => e.impact === 'high').length,
    avgScore: rollingSentiment.rollingScore,
  };

  return {
    days,
    fetchedAt: new Date().toISOString(),
    meta,
    summary,
    rollingSentiment,
    events: sliced,
  };
}

// --------------------------------------------------------------------------- FX correlation
async function fxCorrelation(query: URLSearchParams) {
  const hub = getHub();
  type FxPairId = 'IRR_FREE' | 'IRR_CEX' | 'USDCNY' | 'EURUSD' | 'DXY';
  const rawPair = String(query.get('pair') || 'IRR_FREE').toUpperCase();
  const allowedPairs: FxPairId[] = ['IRR_FREE', 'IRR_CEX', 'USDCNY', 'EURUSD', 'DXY'];
  const pair: FxPairId = allowedPairs.includes(rawPair as FxPairId) ? (rawPair as FxPairId) : 'IRR_FREE';
  const days = Math.min(365, Math.max(7, Math.round(num(query.get('days') ?? 30, 30))));
  const refreshFlag = query.get('refresh') === '1' || query.get('refresh') === 'true';

  const erAdapter = getExchangeRate();
  const mcAdapter = getMetalCharts();
  const [erRes, mcData] = await Promise.all([
    erAdapter instanceof ExchangeRateApiAdapter
      ? erAdapter.getRates(refreshFlag)
      : Promise.resolve({ state: 'off', msg: 'unavailable', data: null }),
    mcAdapter instanceof MetalChartsAdapter ? mcAdapter.getAluminiumData(false) : Promise.resolve(null),
  ]);

  const erRates = erRes.data?.rates || {};
  const snap = hub.snapshot();
  const todayDate = new Date().toISOString().slice(0, 10);

  const aluMap = new Map<string, { price: number; src: string }>();
  for (const [d, p, src] of hub.store.history('LME_3M', days + 7)) {
    if (Number.isFinite(p) && p > 0) aluMap.set(d, { price: p, src });
  }
  if (mcData?.latest && Number.isFinite(mcData.latest.price)) {
    const liveDate = mcData.latest.timestamp.slice(0, 10) || todayDate;
    aluMap.set(liveDate, { price: mcData.latest.price, src: 'METALCHARTS (Live)' });
  }

  const isIrrPair = pair === 'IRR_FREE' || pair === 'IRR_CEX';
  const fxScale = isIrrPair ? 10 : 1;
  const fxMap = new Map<string, { rate: number; src: string }>();
  for (const [d, v, src] of hub.store.history(pair, days + 7)) {
    if (Number.isFinite(v) && v > 0) fxMap.set(d, { rate: v * fxScale, src });
  }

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
    if (typeof yahooCny === 'number' && Number.isFinite(yahooCny)) fxMap.set(todayDate, { rate: yahooCny, src: 'YAHOO' });
    else if (typeof ecbCny === 'number' && Number.isFinite(ecbCny)) fxMap.set(todayDate, { rate: ecbCny, src: 'ECB' });
    else if (typeof erCny === 'number' && Number.isFinite(erCny)) fxMap.set(todayDate, { rate: erCny, src: 'EXCHANGERATE_API' });
  } else if (pair === 'EURUSD') {
    const yahooEur = snap.EURUSD?.YAHOO?.v;
    const ecbEur = snap.EURUSD?.ECB?.v;
    const erEurInv = typeof erRates.EUR === 'number' && erRates.EUR > 0 ? 1 / erRates.EUR : undefined;
    if (typeof yahooEur === 'number' && Number.isFinite(yahooEur)) fxMap.set(todayDate, { rate: yahooEur, src: 'YAHOO' });
    else if (typeof ecbEur === 'number' && Number.isFinite(ecbEur)) fxMap.set(todayDate, { rate: ecbEur, src: 'ECB' });
    else if (typeof erEurInv === 'number' && Number.isFinite(erEurInv))
      fxMap.set(todayDate, { rate: erEurInv, src: 'EXCHANGERATE_API' });
  } else if (pair === 'DXY' && snap.DXY?.YAHOO && Number.isFinite(snap.DXY.YAHOO.v)) {
    fxMap.set(todayDate, { rate: snap.DXY.YAHOO.v, src: 'YAHOO' });
  }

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
    let numerator = 0;
    let dx2 = 0;
    let dy2 = 0;
    for (let i = 0; i < n; i++) {
      const dx = xs[i] - mx;
      const dy = ys[i] - my;
      numerator += dx * dy;
      dx2 += dx * dx;
      dy2 += dy * dy;
    }
    const den = Math.sqrt(dx2 * dy2);
    if (!Number.isFinite(den) || den === 0) return null;
    return Number((numerator / den).toFixed(4));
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

  return {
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
      fxChangePct: fxStart && fxEnd ? Number((((fxEnd - fxStart) / fxStart) * 100).toFixed(2)) : null,
      latestAluminium: aluEnd ?? mcData?.latest?.price ?? null,
      latestFx: fxEnd ?? null,
      impliedIrrPerKg: isIrrPair && aluEnd && fxEnd ? Math.round((aluEnd * fxEnd) / 1000) : null,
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
  };
}

// --------------------------------------------------------------------------- export CSV
function exportCsv(idsParam: string): string {
  const hub = getHub();
  const wanted = (idsParam ? idsParam.split(',') : Object.keys(hub.instruments)).filter((i) => i in hub.instruments);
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
  return lines.join('\n') + '\n';
}

// --------------------------------------------------------------------------- router
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS });
    }

    if (pathname === '/ws') {
      return new Response('This deployment has no WebSocket gateway; the dashboard polls /api/snapshot.', {
        status: 426,
        headers: { 'content-type': 'text/plain; charset=utf-8', ...CORS },
      });
    }

    if (pathname.startsWith('/api/')) {
      const route = pathname.slice(5);
      try {
        // Bootstrap blocks until the feed cache is warm so the first paint has data.
        if (route === 'bootstrap') {
          await refresh(env, { force: true });
          const hub = getHub();
          return json({
            version: VERSION,
            serverTime: new Date().toISOString(),
            uptime_s: Math.round(utcnow() - hub.started),
            adapters: statusMap(),
            quotes: snapshotQuotes(),
            history: allHistory(400),
            news: { items: hub.store.news(120) },
          });
        }

        if (route === 'health') {
          await refresh(env);
          const hub = getHub();
          return json({
            ok: true,
            version: VERSION,
            mode: 'worker-static',
            uptime_s: Math.round(utcnow() - hub.started),
            clients: 0,
            cache: cacheDiag,
            adapters: statusMap(),
            events: hub.events.slice(0, 20),
          });
        }

        if (route === 'catalog') {
          return json({ instruments: Object.values(getHub().instruments) });
        }

        if (route === 'snapshot') {
          await refresh(env);
          return json(getHub().snapshot());
        }

        if (route === 'history') {
          await refresh(env);
          const hub = getHub();
          const id = String(url.searchParams.get('id') || '');
          const days = num(url.searchParams.get('days') ?? 400, 400);
          if (!(id in hub.instruments)) return json({ detail: 'unknown id' }, 404);
          return json({ id, points: hub.store.history(id, days) });
        }

        if (route === 'news') {
          await refresh(env);
          const limit = Math.min(300, Math.max(1, Math.round(num(url.searchParams.get('limit') ?? 100, 100))));
          return json({ items: getHub().store.news(limit) });
        }

        if (route === 'news/events') {
          await refresh(env);
          return json(await newsEvents(url.searchParams));
        }

        if (route === 'ai/status') {
          return json(aiStatus(env as unknown as Record<string, string | undefined>));
        }

        if (route === 'ai/chat' && request.method === 'POST') {
          const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
          if (String(body.mode || 'chat') !== 'translate') await refresh(env);
          const out = await handleAiRequest(
            getHub(),
            env as unknown as Record<string, string | undefined>,
            body,
          );
          return json(out.data, out.status);
        }

        if (route === 'metalcharts/aluminium') {
          await refresh(env);
          const refreshFlag = url.searchParams.get('refresh') === '1' || url.searchParams.get('refresh') === 'true';
          return json(await metalchartsPayload(refreshFlag));
        }

        if (route === 'focus') {
          await refresh(env);
          return json(focusPayload(getHub(), statusMap()));
        }

        if (route === 'china-prices') {
          return json(chinaPricesPayload());
        }

        if (route === 'fx/correlation') {
          await refresh(env);
          return json(await fxCorrelation(url.searchParams));
        }

        if (route === 'export.csv') {
          await refresh(env);
          return new Response(exportCsv(String(url.searchParams.get('ids') || '')), {
            headers: { 'content-type': 'text/csv; charset=utf-8', 'cache-control': 'no-store', ...CORS },
          });
        }

        if (route === 'manual' && request.method === 'POST') {
          const token = env.ALX_GATEWAY_TOKEN || '';
          if (token && request.headers.get('x-alx-token') !== token) {
            return json({ detail: 'invalid token' }, 401);
          }
          const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
          const result = await getHub().publish({
            id: body.id,
            v: body.v,
            ts: body.ts,
            src: 'MANUAL',
            note: typeof body.note === 'string' ? body.note : '',
            force: true,
          });
          return json(result, result.ok ? 200 : 422);
        }

        if (route.startsWith('analysis/')) {
          await refresh(env);
          const ins = getInsight();
          const q = Object.fromEntries(url.searchParams.entries());
          const out = handleAnalysis(route.slice('analysis/'.length), q, ins.engine, ins.cfg, hubDataSource(getHub()));
          if (out.type === 'json') return json(out.body, out.status);
          return new Response(String(out.body), { status: out.status, headers: { 'content-type': `${out.type}; charset=utf-8`, 'cache-control': 'no-store', ...CORS } });
        }

        return json({ detail: 'not found' }, 404);
      } catch (e) {
        return json({ detail: e instanceof Error ? e.message : String(e) }, 500);
      }
    }

    const res = await env.ASSETS.fetch(request);
    if (res.status === 404 && (request.method === 'GET' || request.method === 'HEAD')) {
      const last = pathname.split('/').pop() || '';
      if (!last.includes('.')) {
        return env.ASSETS.fetch(new Request(new URL('/', url).toString(), request));
      }
    }
    return res;
  },
};
