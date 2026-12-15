// On-demand data layer for the deployed terminal.
//
// The Node gateway (`server.ts`) keeps adapters running in the background forever. A Worker
// cannot do that, so each request pulls the keyless feeds whose cached copy is stale and
// publishes them into the same Hub/Store implementation the desktop gateway uses. The result
// is served over REST (`/api/*`) and polled by the dashboard.

import cfgJson from './config.json';
import { Hub, VERSION, utcnow } from '../src/hub.ts';
import type { GatewayConfig } from '../src/hub.ts';
import {
  ExchangeRateApiAdapter,
  FinancialNewsAdapter,
  MetalChartsAdapter,
  fetchRssFeed,
  WestmetallAdapter,
} from '../src/adapters.ts';
import { applyEnv } from './shims.ts';

const UA = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'application/json, text/xml, application/xml, text/html, */*',
};

export const cfg = cfgJson as unknown as GatewayConfig;

interface SourceState {
  last: number;
  state: 'ok' | 'err' | 'off';
  msg: string;
  count: number;
  histDone?: boolean;
  /** round-robin cursor for sources that rotate their symbols/feeds per invocation */
  cursor?: number;
  /** symbols whose daily history has already been backfilled */
  histCount?: number;
  inFlight?: Promise<void> | null;
}

// Cloudflare Workers allow a limited number of outbound subrequests per invocation,
// so multi-symbol sources rotate a small batch per refresh instead of pulling everything.
const YAHOO_BATCH = 6;
const RSS_BATCH = 2;

export interface SourceStatus {
  state: string;
  msg: string;
  count: number;
  last: string | null;
}

const state: Record<string, SourceState> = {};
const sourceState = (name: string): SourceState =>
  (state[name] ||= { last: 0, state: 'idle' as 'ok', msg: '', count: 0 });

let hubRef: Hub | null = null;
let exchRef: ExchangeRateApiAdapter | null = null;
let newsRef: FinancialNewsAdapter | null = null;
let mcRef: MetalChartsAdapter | null = null;

export function getHub(): Hub {
  if (!hubRef) {
    hubRef = new Hub(cfg);
  }
  return hubRef;
}

export function getExchangeRate(): ExchangeRateApiAdapter {
  if (!exchRef) exchRef = new ExchangeRateApiAdapter(getHub(), (cfg.adapters?.exchangerate || { enabled: true }) as never);
  return exchRef;
}

export function getFinancialNews(): FinancialNewsAdapter {
  if (!newsRef) {
    newsRef = new FinancialNewsAdapter(getHub(), {
      ...(cfg.adapters?.financialnews || { enabled: true }),
      enabled: cfg.adapters?.financialnews?.enabled ?? true,
      feeds: cfg.adapters?.rss?.feeds || [],
      include_keywords: cfg.adapters?.rss?.include_keywords || [],
    } as never);
  }
  return newsRef;
}

export function getMetalCharts(): MetalChartsAdapter {
  if (!mcRef) mcRef = new MetalChartsAdapter(getHub(), (cfg.adapters?.metalcharts || {}) as never);
  return mcRef;
}

function mark(name: string, status: 'ok' | 'err' | 'off', msg: string, count = 0): void {
  const s = sourceState(name);
  s.last = Date.now();
  s.state = status;
  s.msg = msg;
  s.count = count;
}

async function guarded(name: string, ttlMs: number, fn: () => Promise<void>): Promise<void> {
  const s = sourceState(name);
  if (s.inFlight) return s.inFlight;
  if (Date.now() - s.last < ttlMs) return;
  s.inFlight = fn()
    .catch((e: unknown) => {
      s.last = Date.now();
      s.state = 'err';
      s.msg = e instanceof Error ? e.message : String(e);
    })
    .finally(() => {
      s.inFlight = null;
    });
  return s.inFlight;
}

// --------------------------------------------------------------------------- Westmetall (LME cash / 3M / stock)
const WESTMETALL_URL = 'https://www.westmetall.com/en/markdaten.php?action=table&field=LME_Al_cash';

async function pullWestmetall(): Promise<void> {
  const hub = getHub();
  const r = await fetch(WESTMETALL_URL, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const rows = WestmetallAdapter.parse(await r.text());
  if (rows.length === 0) throw new Error('no rows parsed — page layout may have changed');
  await hub.publishHistory('LME_CASH', 'WESTMETALL', rows.map((x) => [x[0], x[1]]));
  await hub.publishHistory('LME_3M', 'WESTMETALL', rows.map((x) => [x[0], x[2]]));
  await hub.publishHistory('LME_STOCK', 'WESTMETALL', rows.map((x) => [x[0], x[3]]));
  const [d, cash, m3, stk] = rows[rows.length - 1];
  for (const [iid, v] of [
    ['LME_CASH', cash],
    ['LME_3M', m3],
    ['LME_STOCK', stk],
  ] as const) {
    await hub.publish({ id: iid, v, ts: d, cad: 'd', src: 'WESTMETALL', note: 'Westmetall table' });
  }
  mark('westmetall', 'ok', `${rows.length} rows · last ${d}`, rows.length);
}

// --------------------------------------------------------------------------- ECB reference rates + history
const FRANKFURTER = 'https://api.frankfurter.dev/v1';

async function pullFrankfurter(): Promise<void> {
  const hub = getHub();
  const s = sourceState('ecb');
  const r = await fetch(`${FRANKFURTER}/latest?from=USD&to=CNY,EUR`, {
    headers: UA,
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = (await r.json()) as { date: string; rates: { CNY?: number; EUR?: number } };
  if (j.rates?.CNY) {
    await hub.publish({ id: 'USDCNY', v: j.rates.CNY, ts: j.date, cad: 'd', src: 'ECB', note: 'ECB reference rate' });
  }
  if (j.rates?.EUR) {
    await hub.publish({ id: 'EURUSD', v: 1 / j.rates.EUR, ts: j.date, cad: 'd', src: 'ECB', note: 'ECB reference rate' });
  }
  if (!s.histDone) {
    const start = new Date(Date.now() - 400 * 86400_000).toISOString().slice(0, 10);
    const hr = await fetch(`${FRANKFURTER}/${start}..?from=USD&to=CNY,EUR`, {
      headers: UA,
      signal: AbortSignal.timeout(20000),
    });
    if (hr.ok) {
      const h = (await hr.json()) as { rates?: Record<string, { CNY?: number; EUR?: number }> };
      const entries = Object.entries(h.rates || {}).sort((a, b) => a[0].localeCompare(b[0]));
      await hub.publishHistory(
        'USDCNY',
        'ECB',
        entries.filter(([, o]) => typeof o.CNY === 'number').map(([d, o]) => [d, o.CNY as number]),
      );
      await hub.publishHistory(
        'EURUSD',
        'ECB',
        entries.filter(([, o]) => typeof o.EUR === 'number').map(([d, o]) => [d, 1 / (o.EUR as number)]),
      );
      s.histDone = true;
    }
  }
  mark('ecb', 'ok', `ECB reference ${j.date}`, 2);
}

// --------------------------------------------------------------------------- Yahoo Finance (delayed quotes + 1y history)
interface YahooChartResult {
  timestamp?: number[];
  meta?: {
    regularMarketPrice?: number;
    regularMarketTime?: number;
    chartPreviousClose?: number;
    regularMarketDayHigh?: number;
    regularMarketDayLow?: number;
  };
  indicators?: {
    quote?: Array<{
      open?: Array<number | null>;
      high?: Array<number | null>;
      low?: Array<number | null>;
      close?: Array<number | null>;
    }>;
  };
}

async function pullYahoo(): Promise<void> {
  const hub = getHub();
  const acfg = (cfg.adapters?.yahoo || {}) as Record<string, unknown>;
  const symbols = (acfg.symbols || {}) as Record<string, string>;
  const scales = (acfg.scale || {}) as Record<string, number>;
  const entries = Object.entries(symbols);
  if (entries.length === 0) {
    mark('yahoo', 'off', 'no symbols configured');
    return;
  }
  const s = sourceState('yahoo');
  const first = !s.histDone;
  const start = (s.cursor ?? 0) % entries.length;
  const batch = [...entries.slice(start, start + YAHOO_BATCH), ...entries.slice(0, Math.max(0, start + YAHOO_BATCH - entries.length))];
  s.cursor = (start + batch.length) % entries.length;
  let n = 0;
  for (const [iid, sym] of batch) {
    try {
      const scale = Number(scales[iid] ?? 1);
      const r = await fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=${first ? '1y' : '5d'}&interval=${first ? '1d' : '5m'}`,
        { headers: UA, signal: AbortSignal.timeout(12000) },
      );
      if (!r.ok) continue;
      const j = (await r.json()) as { chart?: { result?: YahooChartResult[] } };
      const res = j.chart?.result?.[0];
      const meta = res?.meta;
      if (first && Array.isArray(res?.timestamp)) {
        const closes = res.indicators?.quote?.[0]?.close || [];
        const pts: Array<[string, number]> = [];
        for (let i = 0; i < res.timestamp.length; i++) {
          const c = closes[i];
          if (typeof c === 'number' && Number.isFinite(c)) {
            pts.push([new Date(res.timestamp[i] * 1000).toISOString().slice(0, 10), Number((c * scale).toFixed(4))]);
          }
        }
        if (pts.length > 0) await hub.publishHistory(iid, 'YAHOO', pts);
        s.histCount = (s.histCount ?? 0) + 1;
      }
      if (meta && typeof meta.regularMarketPrice === 'number') {
        const opens = (res?.indicators?.quote?.[0]?.open || []).filter((x): x is number => typeof x === 'number');
        const lastOpen = opens.length > 0 ? opens[opens.length - 1] : undefined;
        await hub.publish({
          id: iid,
          v: Number((meta.regularMarketPrice * scale).toFixed(4)),
          ts: meta.regularMarketTime ?? utcnow(),
          open: lastOpen !== undefined ? Number((lastOpen * scale).toFixed(4)) : undefined,
          high: typeof meta.regularMarketDayHigh === 'number' ? Number((meta.regularMarketDayHigh * scale).toFixed(4)) : undefined,
          low: typeof meta.regularMarketDayLow === 'number' ? Number((meta.regularMarketDayLow * scale).toFixed(4)) : undefined,
          prev: typeof meta.chartPreviousClose === 'number' ? Number((meta.chartPreviousClose * scale).toFixed(4)) : undefined,
          delayed: true,
          cad: hub.instruments[iid]?.freq === 'd' ? 'd' : 'rt',
          src: 'YAHOO',
          note: `Yahoo Finance (${sym})`,
        });
        n++;
      }
    } catch {
      // skip symbol
    }
  }
  if ((s.histCount ?? 0) >= entries.length) s.histDone = true;
  mark('yahoo', n > 0 ? 'ok' : 'err', `${n}/${batch.length} symbols (delayed, batch ${start + 1}-${start + batch.length}/${entries.length})`, n);
}

// --------------------------------------------------------------------------- SHFE (Sina futures + Eastmoney warrants)
const SHFE_HEADERS = { ...UA, Referer: 'https://finance.sina.com.cn' };

async function shfeKLine(sym: string): Promise<Array<[string, number]>> {
  const r = await fetch(
    `https://stock2.finance.sina.com.cn/futures/api/jsonp.php/var%20_${sym}=/InnerFuturesNewService.getDailyKLine?symbol=${encodeURIComponent(sym)}`,
    { headers: SHFE_HEADERS, signal: AbortSignal.timeout(12000) },
  );
  if (!r.ok) return [];
  const txt = await r.text();
  const start = txt.indexOf('[');
  const end = txt.lastIndexOf(']');
  if (start < 0 || end <= start) return [];
  const arr = JSON.parse(txt.slice(start, end + 1)) as Array<{ d?: string; c?: string | number }>;
  const pts: Array<[string, number]> = [];
  for (const row of arr.slice(-400)) {
    const v = Number(row.c);
    if (row.d && /^\d{4}-\d{2}-\d{2}/.test(row.d) && Number.isFinite(v) && v > 0) pts.push([row.d.slice(0, 10), v]);
  }
  return pts;
}

// Eastmoney warehouse-receipt (on-warrant) series for a SHFE contract code.
async function shfeWarrant(code: string, iid: string, first: boolean, label: string): Promise<number> {
  const hub = getHub();
  const pageSize = first ? 120 : 5;
  const url =
    'https://datacenter-web.eastmoney.com/api/data/v1/get' +
    `?reportName=RPT_FUTU_STOCKDATA&columns=SECURITY_CODE,TRADE_DATE,ON_WARRANT_NUM&filter=(SECURITY_CODE%20in%20(%22${code}%22))&pageNumber=1&pageSize=${pageSize}&sortColumns=TRADE_DATE&sortTypes=-1`;
  const wr = await fetch(url, { headers: UA, signal: AbortSignal.timeout(12000) });
  if (!wr.ok) return 0;
  const wj = (await wr.json()) as {
    result?: { data?: Array<{ SECURITY_CODE?: string; TRADE_DATE?: string; ON_WARRANT_NUM?: number }> };
  };
  const rows = (wj.result?.data || []).filter(
    (x) => x.SECURITY_CODE === code && typeof x.ON_WARRANT_NUM === 'number' && x.TRADE_DATE,
  );
  if (rows.length === 0) return 0;
  const ordered = [...rows].sort((a, b) => String(a.TRADE_DATE).localeCompare(String(b.TRADE_DATE)));
  if (first) {
    await hub.publishHistory(
      iid,
      'SHFE',
      ordered.map((x) => [String(x.TRADE_DATE).slice(0, 10), x.ON_WARRANT_NUM as number]),
    );
  }
  const latest = ordered[ordered.length - 1];
  const res = await hub.publish({
    id: iid,
    v: latest.ON_WARRANT_NUM as number,
    ts: String(latest.TRADE_DATE).slice(0, 10),
    cad: 'd',
    src: 'SHFE',
    note: label,
  });
  return res.ok ? 1 : 0;
}

async function pullShfe(): Promise<void> {
  const hub = getHub();
  const s = sourceState('shfe');
  const first = !s.histDone;
  let updated = 0;
  // Always refresh the daily K-line history: the Worker is not always running, so pulling only on
  // the first run leaves holes in the 7-day and 30-day windows.
  {
    const [alHist, aoHist] = await Promise.all([shfeKLine('AL0').catch(() => []), shfeKLine('AO0').catch(() => [])]);
    if (alHist.length > 0) await hub.publishHistory('SHFE_AL', 'SHFE', alHist);
    if (aoHist.length > 0) await hub.publishHistory('SHFE_AO', 'SHFE', aoHist);
  }

  const r = await fetch('https://hq.sinajs.cn/list=nf_AL0,nf_AO0', { headers: SHFE_HEADERS, signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error(`Sina HTTP ${r.status}`);
  const text = await r.text();
  const map: Record<string, string> = { nf_AL0: 'SHFE_AL', nf_AO0: 'SHFE_AO' };
  const numOrUndef = (v: string | undefined) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  };
  for (const line of text.split(/\r?\n/)) {
    const m = /hq_str_(nf_\w+)="([^"]*)"/.exec(line);
    if (!m || !map[m[1]]) continue;
    const iid = map[m[1]];
    const f = m[2].split(',');
    const last = Number(f[8]);
    if (!Number.isFinite(last) || last <= 0) continue;
    let tsEpoch = utcnow();
    const hhmmss = (f[1] || '').trim();
    const dStr = (f[17] || '').trim();
    if (/^\d{6}$/.test(hhmmss) && /^\d{4}-\d{2}-\d{2}$/.test(dStr)) {
      const ms = Date.parse(`${dStr}T${hhmmss.slice(0, 2)}:${hhmmss.slice(2, 4)}:${hhmmss.slice(4, 6)}+08:00`);
      if (Number.isFinite(ms)) tsEpoch = Math.min(ms / 1000, utcnow());
    }
    await hub.publish({
      id: iid,
      v: last,
      ts: tsEpoch,
      open: numOrUndef(f[2]),
      high: numOrUndef(f[3]),
      low: numOrUndef(f[4]),
      bid: numOrUndef(f[6]),
      ask: numOrUndef(f[7]),
      prev: numOrUndef(f[10]),
      cad: 'rt',
      src: 'SHFE',
      note: `Sina SHFE ${m[1].replace('nf_', '')}`,
    });
    updated++;
  }

  // On-warrant inventories: alumina (AO) and primary aluminium (AL), daily
  updated += await shfeWarrant('AO', 'AO_WARRANT', true, 'SHFE Alumina On-Warrant Inventory (Eastmoney)').catch(() => 0);
  updated += await shfeWarrant('AL', 'SHFE_STOCK', true, 'SHFE Aluminium On-Warrant Inventory (Eastmoney)').catch(() => 0);

  s.histDone = true;
  mark('shfe', 'ok', `${updated} SHFE series updated`, updated);
}

// --------------------------------------------------------------------------- Sina LME aluminium (keyless, ~15-min delayed)
// hq.sinajs.cn list=hf_AHD → "last,,bid,ask,high,low,time,prevSettle,open,...,date,name,volume"
async function pullSinaLme(): Promise<void> {
  const hub = getHub();
  const r = await fetch('https://hq.sinajs.cn/list=hf_AHD', { headers: SHFE_HEADERS, signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error(`Sina HTTP ${r.status}`);
  const m = /hq_str_hf_AHD="([^"]*)"/.exec(await r.text());
  if (!m || !m[1]) throw new Error('empty hf_AHD payload');
  const f = m[1].split(',');
  const numOr = (i: number) => {
    const v = Number(f[i]);
    return Number.isFinite(v) && v > 0 ? v : undefined;
  };
  const last = numOr(0);
  if (last === undefined) throw new Error('missing LME aluminium last price');
  const dStr = (f[12] || '').trim();
  const tStr = (f[6] || '').trim();
  let ts: string | number = utcnow();
  if (/^\d{4}-\d{2}-\d{2}$/.test(dStr) && /^\d{2}:\d{2}:\d{2}$/.test(tStr)) {
    const ms = Date.parse(`${dStr}T${tStr}+08:00`);
    if (Number.isFinite(ms)) ts = Math.min(ms / 1000, utcnow());
  }
  await hub.publish({
    id: 'LME_3M',
    v: last,
    ts,
    bid: numOr(2),
    ask: numOr(3),
    high: numOr(4),
    low: numOr(5),
    open: numOr(8),
    prev: numOr(7),
    cad: 'rt',
    delayed: true,
    src: 'SINA',
    note: 'Sina LME aluminium (hf_AHD, ~15-min delayed)',
  });
  mark('sina_lme', 'ok', `LME Al ${last} · ${dStr} ${tStr}`, 1);
}

// --------------------------------------------------------------------------- US Treasury daily yield curve (10Y) + history
function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (q && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else q = !q;
    } else if (ch === ',' && !q) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out;
}

async function pullTreasury(): Promise<void> {
  const hub = getHub();
  const s = sourceState('treasury');
  const yr = new Date().getUTCFullYear();
  const url = `https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/${yr}/all?type=daily_treasury_yield_curve&field_tdr_date_value=${yr}&page&_format=csv`;
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const lines = (await r.text()).replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) throw new Error('empty Treasury CSV');
  const head = splitCsvLine(lines[0]).map((h) => h.trim().replace(/^"|"$/g, ''));
  const dIdx = head.indexOf('Date');
  const y10Idx = head.indexOf('10 Yr');
  if (dIdx < 0 || y10Idx < 0) throw new Error('unexpected Treasury CSV columns');
  const pts: Array<[string, number]> = [];
  for (const line of lines.slice(1)) {
    const row = splitCsvLine(line);
    const dm = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((row[dIdx] || '').trim());
    const v = Number((row[y10Idx] || '').trim());
    if (dm && Number.isFinite(v)) pts.push([`${dm[3]}-${dm[1]}-${dm[2]}`, v]);
  }
  if (pts.length === 0) throw new Error('no 10Y points parsed');
  pts.sort((a, b) => a[0].localeCompare(b[0]));
  // Re-publish the full curve every pull: the Worker sleeps between invocations, so single-point
  // updates would leave gaps in the daily series.
  await hub.publishHistory('UST10', 'TREASURY', pts);
  s.histDone = true;
  const [d, v] = pts[pts.length - 1];
  await hub.publish({
    id: 'UST10',
    v,
    ts: d,
    cad: 'd',
    src: 'TREASURY',
    note: 'US Treasury daily yield curve (10 Yr)',
  });
  mark('treasury', 'ok', `${pts.length} rows · 10Y ${v}% (${d})`, pts.length);
}

// ------------------------------------------------- US effective federal funds rate (NY Fed, keyless)
// NY Fed Markets API is the primary source; FRED's keyless CSV is the fallback.
async function pullFedRate(): Promise<void> {
  const hub = getHub();
  const s = sourceState('fedrate');
  const start = new Date(Date.now() - 400 * 86400_000).toISOString().slice(0, 10);
  const end = new Date().toISOString().slice(0, 10);
  try {
    const nr = await fetch(
      `https://markets.newyorkfed.org/api/rates/unsecured/effr/search.json?startDate=${start}&endDate=${end}`,
      { headers: UA, signal: AbortSignal.timeout(15000) },
    );
    if (!nr.ok) throw new Error(`NYSE HTTP ${nr.status}`);
    const nj = (await nr.json()) as {
      refRates?: Array<{ effectiveDate?: string; percentRate?: number; targetRateFrom?: number; targetRateTo?: number }>;
    };
    const pts: Array<[string, number]> = [];
    let target = '';
    for (const r of nj.refRates || []) {
      if (!r.effectiveDate || typeof r.percentRate !== 'number') continue;
      pts.push([r.effectiveDate.slice(0, 10), r.percentRate]);
      if (r.effectiveDate.slice(0, 10) >= end.slice(0, 8) && !target && typeof r.targetRateFrom === 'number') {
        target = `${r.targetRateFrom}–${r.targetRateTo}`;
      }
    }
    if (pts.length === 0) throw new Error('no EFFR rows');
    pts.sort((a, b) => a[0].localeCompare(b[0]));
    await hub.publishHistory('US_FFR', 'NYFED', pts);
    s.histDone = true;
    const [d, v] = pts[pts.length - 1];
    await hub.publish({
      id: 'US_FFR',
      v,
      ts: d,
      cad: 'd',
      src: 'NYFED',
      note: `NY Fed EFFR${target ? ` (target ${target}%)` : ''}`,
    });
    mark('fedrate', 'ok', `EFFR ${v}% (${d})${target ? ` · target ${target}%` : ''}`, pts.length);
    return;
  } catch (e) {
    mark('fedrate', 'err', `NY Fed failed: ${e instanceof Error ? e.message : String(e)} — trying FRED`);
  }
  await pullFred();
}

async function pullFred(): Promise<void> {
  const hub = getHub();
  const s = sourceState('fedrate');
  const start = new Date(Date.now() - 400 * 86400_000).toISOString().slice(0, 10);
  const r = await fetch(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=DFF&cosd=${start}`, {
    headers: UA,
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const lines = (await r.text()).replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) throw new Error('empty FRED CSV');
  const pts: Array<[string, number]> = [];
  for (const line of lines.slice(1)) {
    const [d, v] = line.split(',');
    const n = Number((v || '').trim());
    if (/^\d{4}-\d{2}-\d{2}$/.test((d || '').trim()) && Number.isFinite(n)) pts.push([(d || '').trim(), n]);
  }
  if (pts.length === 0) throw new Error('no DFF rows parsed');
  pts.sort((a, b) => a[0].localeCompare(b[0]));
  await hub.publishHistory('US_FFR', 'FRED', pts);
  s.histDone = true;
  const [d, v] = pts[pts.length - 1];
  await hub.publish({ id: 'US_FFR', v, ts: d, cad: 'd', src: 'FRED', note: 'FRED DFF (effective federal funds rate)' });
  mark('fedrate', 'ok', `FRED DFF ${v}% (${d})`, pts.length);
}

// --------------------------------------------------------------------------- Baltic Dry Index (CNBC quote cache, keyless)
async function pullBdi(): Promise<void> {
  const hub = getHub();
  const url =
    'https://quote.cnbc.com/quote-html-webservice/restQuote/symbolType/symbol?symbols=.BADI&requestMethod=itv&noform=1&partnerId=2&fund=1&exthrs=1&output=json&events=1';
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = (await r.json()) as {
    FormattedQuoteResult?: {
      FormattedQuote?: Array<{
        last?: string;
        last_time?: string;
        open?: string;
        high?: string;
        low?: string;
        previous_day_closing?: string;
      }>;
    };
  };
  const q = j.FormattedQuoteResult?.FormattedQuote?.[0];
  const n = (s?: string) => {
    if (!s) return undefined;
    const v = Number(s.replace(/,/g, ''));
    return Number.isFinite(v) ? v : undefined;
  };
  const last = n(q?.last);
  if (last === undefined) throw new Error('missing .BADI last');
  const ts = q?.last_time && /^\d{4}-\d{2}-\d{2}/.test(q.last_time) ? q.last_time.slice(0, 10) : utcnow();
  await hub.publish({
    id: 'BDI',
    v: last,
    ts,
    open: n(q?.open),
    high: n(q?.high),
    low: n(q?.low),
    prev: n(q?.previous_day_closing),
    cad: 'd',
    src: 'CNBC',
    note: 'Baltic Dry Index (CNBC .BADI)',
  });
  mark('cnbc', 'ok', `BDI ${last} · ${ts}`, 1);
}

// --------------------------------------------------------------------------- TGJU Iranian FX (IRR_FREE / IRR_CEX)
const TGJU_MAP: Record<string, string> = { price_dollar_rl: 'IRR_FREE', ice_transfer_usd_sell: 'IRR_CEX' };
const TGJU_SCALE = 0.1;

async function pullTgju(): Promise<void> {
  const hub = getHub();
  const s = sourceState('tgju');
  if (!s.histDone) {
    for (const [slug, iid] of Object.entries(TGJU_MAP)) {
      try {
        const hr = await fetch(
          `https://api.tgju.org/v1/market/indicator/summary-table-data/${encodeURIComponent(slug)}?lang=fa&length=120`,
          { headers: UA, signal: AbortSignal.timeout(12000) },
        );
        if (!hr.ok) continue;
        const hj = (await hr.json()) as { data?: string[][] };
        const pts: Array<[string, number]> = [];
        for (const row of hj.data || []) {
          const rawClose = row[3] ?? row[0];
          const v = Number(String(rawClose || '').replace(/,/g, '')) * TGJU_SCALE;
          const d = String(row[6] || '').replace(/\//g, '-').slice(0, 10);
          if (/^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(v) && v > 0) pts.push([d, Math.round(v)]);
        }
        if (pts.length > 0) await hub.publishHistory(iid, 'TGJU', pts.sort((a, b) => a[0].localeCompare(b[0])));
      } catch {
        // ignore one series
      }
    }
    s.histDone = true;
  }

  const r = await fetch('https://call1.tgju.org/ajax.json', { headers: UA, signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = (await r.json()) as { current?: Record<string, { p?: string | number; ts?: string }> };
  const cur = j.current || {};
  let n = 0;
  for (const [slug, iid] of Object.entries(TGJU_MAP)) {
    const entry = cur[slug];
    if (!entry || entry.p === undefined) continue;
    const v = Number(String(entry.p).replace(/,/g, '')) * TGJU_SCALE;
    if (!Number.isFinite(v) || v <= 0) continue;
    let tsVal: string | number = utcnow();
    if (entry.ts && /^\d{4}-\d{2}-\d{2}/.test(entry.ts)) {
      const dPart = entry.ts.slice(0, 10);
      const tPart = entry.ts.slice(11, 19);
      if (/^\d{2}:\d{2}:\d{2}$/.test(tPart) && tPart !== '00:00:00') {
        const ms = Date.parse(`${dPart}T${tPart}+03:30`);
        tsVal = Number.isFinite(ms) ? Math.min(ms / 1000, utcnow()) : dPart;
      } else {
        tsVal = dPart;
      }
    }
    await hub.publish({ id: iid, v: Math.round(v), ts: tsVal, cad: 'd', src: 'TGJU', note: `TGJU ${slug}` });
    n++;
  }
  mark('tgju', 'ok', `${n} rates (IRT)`, n);
}

// --------------------------------------------------------------------------- News RSS
async function pullRss(): Promise<void> {
  const hub = getHub();
  const acfg = (cfg.adapters?.rss || {}) as { feeds?: Array<{ name?: string; url: string }>; include_keywords?: string[] };
  const feeds = acfg.feeds || [];
  const include = (acfg.include_keywords || []).map((k) => k.toLowerCase());
  const s = sourceState('rss');
  const start = feeds.length ? (s.cursor ?? 0) % feeds.length : 0;
  let total = 0;
  let okFeeds = 0;
  let tried = 0;
  const failed: string[] = [];
  // Walk the feed list from the cursor until two feeds report items; some publishers
  // block datacenter egress, so a single dead feed must not stall the rotation.
  while (feeds.length && tried < Math.min(feeds.length, RSS_BATCH + 3) && okFeeds < RSS_BATCH) {
    const f = feeds[(start + tried) % feeds.length];
    tried++;
    try {
      // fetchRssFeed retries network errors and 5xx/429 up to 3 times.
      const items = await fetchRssFeed(f, include);
      if (items.length > 0) {
        await hub.publishNews(items);
        total += items.length;
        okFeeds++;
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      failed.push(`${f.name || f.url} (${msg})`);
      // No budget left for more requests in this invocation: keep the cursor and stop.
      if (msg.includes('subrequest budget exhausted')) {
        tried -= 1;
        break;
      }
    }
  }
  if (feeds.length) s.cursor = (start + tried) % feeds.length;
  mark(
    'rss',
    okFeeds > 0 ? 'ok' : 'err',
    `${okFeeds}/${tried} feeds ok · ${total} items` + (failed.length ? ` · failed: ${failed.join('; ')}` : ''),
    total,
  );
}

// --------------------------------------------------------------------------- News (Yahoo Finance, optional NewsAPI)
async function pullNews(): Promise<void> {
  const fn = getFinancialNews();
  const meta = await fn.pullNow(true);
  mark('financialnews', meta.fetchedCount > 0 ? 'ok' : 'err', `${meta.fetchedCount} items · ${meta.providers.join(' + ')}`, meta.fetchedCount);
}

// --------------------------------------------------------------------------- ExchangeRate-API (global secondary FX)
async function pullExchangeRate(): Promise<void> {
  const er = getExchangeRate();
  const res = await er.getRates(true);
  mark('exchangerate', res.state === 'ok' ? 'ok' : res.state === 'err' ? 'err' : 'off', res.msg || '', 0);
}

// --------------------------------------------------------------------------- MetalCharts (needs ALX_METALCHARTS_KEY)
async function pullMetalCharts(): Promise<void> {
  const mc = getMetalCharts();
  await mc.fetchPrices();
  const st = mc.status();
  mark('metalcharts', st.state === 'ok' ? 'ok' : st.state === 'err' ? 'err' : 'off', st.msg, st.count);
}

interface SourceDef {
  name: string;
  ttl: number;
  pull: () => Promise<void>;
}

// Order matters: on a cold start the budget is spent top-down, so headline metals come first.
const SOURCES: SourceDef[] = [
  { name: 'westmetall', ttl: 15 * 60_000, pull: pullWestmetall },
  { name: 'sina_lme', ttl: 60_000, pull: pullSinaLme },
  { name: 'shfe', ttl: 2 * 60_000, pull: pullShfe },
  { name: 'tgju', ttl: 10 * 60_000, pull: pullTgju },
  { name: 'treasury', ttl: 30 * 60_000, pull: pullTreasury },
  { name: 'fedrate', ttl: 30 * 60_000, pull: pullFedRate },
  { name: 'cnbc', ttl: 30 * 60_000, pull: pullBdi },
  { name: 'ecb', ttl: 30 * 60_000, pull: pullFrankfurter },
  // News comes before the bulk quote feeds: its sentiment needs the RSS feeds on a cold start.
  { name: 'financialnews', ttl: 10 * 60_000, pull: pullNews },
  { name: 'yahoo', ttl: 3 * 60_000, pull: pullYahoo },
  { name: 'rss', ttl: 10 * 60_000, pull: pullRss },
  { name: 'exchangerate', ttl: 10 * 60_000, pull: pullExchangeRate },
  { name: 'metalcharts', ttl: 6 * 60_000, pull: pullMetalCharts },
];

// --------------------------------------------------------------------------- cross-invocation persistence
// Workers do not keep isolate memory between requests reliably, and each invocation may only make a
// small number of outbound requests. State therefore lives in the edge cache, and every invocation
// spends a bounded subrequest budget on the sources that are most out of date.
interface CachedSource {
  last: number;
  cursor?: number;
  histDone?: boolean;
  histCount?: number;
  state?: string;
  msg?: string;
  count?: number;
}

interface CacheDoc {
  savedAt: number;
  sources: Record<string, CachedSource>;
  quotes: Array<Record<string, unknown>>;
  history: Record<string, { src: string; points: Array<[string, number]> }>;
  news: Array<{ t: string; title: string; src: string; url: string; summary: string }>;
}

const CACHE_URL = 'https://alx.internal/state-v1';
// Keep the refresh budget well below the Workers 50-subrequest limit: redirects, Cache API
// operations and the follow-up AI call also count against that limit.
const BUDGET = 18;
// Fetch allowance left for the rest of the request after refresh (e.g. the AI upstream call).
const POST_REFRESH_ALLOWANCE = 10;

// Some deployments deny the default Cache API; D1 is the durable store when bound.
interface D1Stmt {
  bind(...v: unknown[]): D1Stmt;
  first<T = unknown>(): Promise<T | null>;
  run(): Promise<unknown>;
}
interface D1Like {
  prepare(sql: string): D1Stmt;
}
let dbReady = false;

function d1(env: unknown): D1Like | null {
  return ((env as { DB?: D1Like } | null | undefined)?.DB as D1Like | undefined) ?? null;
}
const COST: Record<string, number> = {
  westmetall: 1,
  sina_lme: 1,
  shfe: 6,
  treasury: 1,
  fedrate: 1,
  cnbc: 1,
  ecb: 3,
  yahoo: YAHOO_BATCH + 1,
  tgju: 4,
  rss: RSS_BATCH + 3,
  // 4 Yahoo queries + 5 Google News / Mining.com feeds (financialnews fetches RSS itself).
  financialnews: 9,
  exchangerate: 1,
  metalcharts: 1,
};

let fetchBudget = BUDGET;
const origFetch = typeof globalThis.fetch === 'function' ? globalThis.fetch.bind(globalThis) : null;
let fetchPatched = false;

function patchFetchCounter(): void {
  if (fetchPatched || !origFetch) return;
  fetchPatched = true;
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    if (fetchBudget <= 0) return Promise.reject(new Error('subrequest budget exhausted for this invocation'));
    fetchBudget -= 1;
    return origFetch(input, init);
  }) as typeof fetch;
}

function edgeCache(): { match: (u: string) => Promise<Response | undefined>; put: (u: string, r: Response) => Promise<void> } | null {
  const c = (globalThis as unknown as { caches?: { default?: unknown } }).caches?.default as
    | { match: (u: string) => Promise<Response | undefined>; put: (u: string, r: Response) => Promise<void> }
    | undefined;
  return c ?? null;
}

export const cacheDiag = { supported: false, d1: 'none', reads: 0, hits: 0, writes: 0, lastWriteOk: false, err: '' };

async function readCache(): Promise<CacheDoc | null> {
  try {
    const c = edgeCache();
    cacheDiag.supported = Boolean(c);
    if (!c) return null;
    cacheDiag.reads += 1;
    const r = await c.match(CACHE_URL);
    if (!r) return null;
    const doc = (await r.json()) as CacheDoc;
    cacheDiag.hits += 1;
    return doc;
  } catch (e) {
    cacheDiag.err = e instanceof Error ? e.message : String(e);
    return null;
  }
}

async function readState(env: unknown): Promise<CacheDoc | null> {
  const db = d1(env);
  cacheDiag.d1 = db ? cacheDiag.d1 : 'none';
  if (db) {
    try {
      if (!dbReady) {
        await db
          .prepare('CREATE TABLE IF NOT EXISTS alx_state (k TEXT PRIMARY KEY, v TEXT NOT NULL, ts INTEGER NOT NULL)')
          .run();
        dbReady = true;
      }
      cacheDiag.reads += 1;
      const row = await db.prepare('SELECT v FROM alx_state WHERE k = ?').bind('v1').first<{ v: string }>();
      if (row?.v) {
        cacheDiag.hits += 1;
        cacheDiag.d1 = 'hit';
        return JSON.parse(row.v) as CacheDoc;
      }
      cacheDiag.d1 = 'miss';
      return null;
    } catch (e) {
      cacheDiag.d1 = 'error';
      cacheDiag.err = `d1 read: ${e instanceof Error ? e.message : String(e)}`;
    }
  }
  return readCache();
}

async function writeState(env: unknown, doc: CacheDoc): Promise<void> {
  const db = d1(env);
  if (db) {
    try {
      if (!dbReady) {
        await db
          .prepare('CREATE TABLE IF NOT EXISTS alx_state (k TEXT PRIMARY KEY, v TEXT NOT NULL, ts INTEGER NOT NULL)')
          .run();
        dbReady = true;
      }
      await db
        .prepare('INSERT INTO alx_state (k, v, ts) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, ts = excluded.ts')
        .bind('v1', JSON.stringify(doc), Date.now())
        .run();
      cacheDiag.writes += 1;
      cacheDiag.lastWriteOk = true;
      cacheDiag.d1 = 'write-ok';
      return;
    } catch (e) {
      cacheDiag.d1 = 'write-error';
      cacheDiag.err = `d1 write: ${e instanceof Error ? e.message : String(e)}`;
    }
  }
  await writeCache(doc);
}

async function writeCache(doc: CacheDoc): Promise<void> {
  const c = edgeCache();
  cacheDiag.supported = Boolean(c);
  if (!c) return;
  try {
    await c.put(
      CACHE_URL,
      new Response(JSON.stringify(doc), {
        headers: { 'content-type': 'application/json', 'cache-control': 'max-age=86400' },
      }),
    );
    cacheDiag.writes += 1;
    cacheDiag.lastWriteOk = true;
  } catch (e) {
    cacheDiag.lastWriteOk = false;
    cacheDiag.err = e instanceof Error ? e.message : String(e);
  }
}

function serializeState(): CacheDoc {
  const hub = getHub();
  const quotes: Array<Record<string, unknown>> = [];
  for (const per of Object.values(hub.snapshot())) {
    for (const q of Object.values(per)) quotes.push(q as Record<string, unknown>);
  }
  const history: CacheDoc['history'] = {};
  for (const id of hub.store.idsWithHistory()) {
    const pts = hub.store.history(id, 400);
    if (pts.length === 0) continue;
    history[id] = { src: pts[pts.length - 1][2] || 'GATEWAY', points: pts.map((p) => [p[0], p[1]]) };
  }
  const sources: Record<string, CachedSource> = {};
  for (const s of SOURCES) {
    const st = sourceState(s.name);
    sources[s.name] = {
      last: st.last,
      cursor: st.cursor,
      histDone: st.histDone,
      histCount: st.histCount,
      state: st.state,
      msg: st.msg,
      count: st.count,
    };
  }
  return { savedAt: Date.now(), sources, quotes, history, news: hub.store.news(200) };
}

async function hydrateState(doc: CacheDoc): Promise<void> {
  const hub = getHub();
  for (const [name, s] of Object.entries(doc.sources || {})) {
    const st = sourceState(name);
    st.last = s.last || 0;
    st.cursor = s.cursor;
    st.histDone = s.histDone;
    st.histCount = s.histCount;
    if (s.state === 'ok' || s.state === 'err' || s.state === 'off') st.state = s.state;
    if (s.msg) st.msg = s.msg;
    if (s.count) st.count = s.count;
  }
  for (const id of Object.keys(doc.history || {})) {
    const h = doc.history[id];
    if (!h || !Array.isArray(h.points) || h.points.length === 0) continue;
    await hub.publishHistory(id, h.src || 'GATEWAY', h.points.map((p) => [String(p[0]), Number(p[1])]));
  }
  for (const q of doc.quotes || []) {
    await hub.publish({ ...(q as never), force: true });
  }
  if (Array.isArray(doc.news) && doc.news.length > 0) {
    await hub.publishNews(doc.news);
  }
}

export async function refresh(env: unknown, opts: { force?: boolean } = {}): Promise<void> {
  applyEnv(env);
  patchFetchCounter();
  fetchBudget = BUDGET;

  const doc = await readState(env);
  if (doc) await hydrateState(doc);

  const now = Date.now();
  const due = SOURCES.filter((s) => opts.force || now - sourceState(s.name).last > s.ttl).sort(
    (a, b) => sourceState(a.name).last - sourceState(b.name).last,
  );
  const picked: SourceDef[] = [];
  let spent = 0;
  for (const s of due) {
    const cost = COST[s.name] ?? 2;
    if (spent + cost > BUDGET - 2) continue;
    spent += cost;
    picked.push(s);
  }
  try {
    await Promise.allSettled(picked.map((s) => guarded(s.name, opts.force ? 0 : s.ttl, s.pull)));

    try {
      await writeState(env, serializeState());
    } catch {
      // ignore
    }
  } finally {
    fetchBudget = POST_REFRESH_ALLOWANCE;
  }
}

export function refreshInBackground(env: unknown): void {
  void refresh(env).catch(() => undefined);
}

export function statusMap(): Record<string, SourceStatus> {
  const out: Record<string, SourceStatus> = {};
  const describe = (name: string): SourceStatus => {
    const s = sourceState(name);
    return {
      state: s.state === 'idle' ? 'ok' : s.state,
      msg: s.msg,
      count: s.count,
      last: s.last ? new Date(s.last).toISOString() : null,
    };
  };
  out.bloomberg = {
    state: 'off',
    msg: 'blpapi requires a desktop Bloomberg Terminal (not available on this host)',
    count: 0,
    last: null,
  };
  for (const s of SOURCES) out[s.name] = describe(s.name);
  const mc = getMetalCharts().status();
  out.metalcharts = { state: mc.state === 'idle' ? 'off' : mc.state, msg: mc.msg, count: mc.count, last: mc.last };
  out.financialnews = describe('financialnews');
  return out;
}

export function snapshotQuotes(): Array<Record<string, unknown>> {
  const hub = getHub();
  const snap = hub.snapshot();
  const out: Array<Record<string, unknown>> = [];
  for (const per of Object.values(snap)) {
    for (const q of Object.values(per)) out.push(q as Record<string, unknown>);
  }
  return out;
}

export function allHistory(days = 400): Record<string, Array<[string, number]>> {
  const hub = getHub();
  const out: Record<string, Array<[string, number]>> = {};
  for (const iid of hub.store.idsWithHistory()) {
    const pts = hub.store.history(iid, days);
    if (pts.length > 0) out[iid] = pts.map((p) => [p[0], p[1]]);
  }
  return out;
}

export { VERSION, utcnow };
