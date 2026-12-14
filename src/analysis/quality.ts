// P2 quality gate + P3 normalisation (units, trading dates, alignment).
// Freshness logic mirrors the dashboard (alx-live-core Store.status/pick) so server and client agree.

import type { AnalysisConfig } from './config.ts';
import type { DailyPoint, Freshness, InstrumentMeta, QuoteLike, Traced } from './types.ts';

const DAY_MS = 864e5;

export const SRC_PRIORITY: Record<string, number> = {
  BBG: 1, GATEWAY: 2, WESTMETALL: 3, METALCHARTS: 3, SHFE: 3, SINA: 3, ECB: 4, TREASURY: 4, NYFED: 4, FRED: 4,
  TGJU: 4, CNBC: 4, NAVASAN: 4, CSV: 4, YAHOO: 5, HTTP: 5, EXCHANGERATE_API: 5, MANUAL: 6, STORED: 7, SIM: 8, SNAPSHOT: 9,
};

export const srcBase = (s: string): string => String(s || '').split(':')[0].toUpperCase();
export const prio = (s: string): number => SRC_PRIORITY[srcBase(s)] ?? 7;

/** Physical conversion constants (not policy parameters). */
export const LB_PER_T = 2204.62262;
/** US cents per lb → USD per tonne: × 22.0462 */
export const uscLbToUsdT = (x: number): number => (x * LB_PER_T) / 100;
/** Iranian toman → rial: × 10 */
export const tomanToRial = (x: number): number => x * 10;

export function classify(q: QuoteLike, meta: InstrumentMeta | undefined, nowMs: number, cfg: AnalysisConfig, marketOpen?: boolean): Freshness {
  const s = srcBase(q.src);
  if (s === 'SIM') return 'SIM';
  if (s === 'SNAPSHOT') return 'SNAP';
  const tsMs = Date.parse(q.ts);
  if (!Number.isFinite(tsMs)) return 'NA';
  const cad = q.cad || meta?.freq || 'd';
  const freshDays = cfg.freshness_days[cad] ?? cfg.freshness_days[meta?.freq || 'd'] ?? 4;
  const age = nowMs - tsMs;
  if (age > freshDays * DAY_MS) {
    if (cad === 'rt' && marketOpen !== true && age <= 4 * DAY_MS) return 'LAST';
    return 'STALE';
  }
  if (q.delayed || (q.flags || []).includes('DLY')) return 'DLY';
  if (s === 'MANUAL') return 'MAN';
  return cad === 'rt' ? 'LIVE' : 'EOD';
}

export function weightOf(f: Freshness, cfg: AnalysisConfig, div = false): number {
  const w = cfg.quality_weights[f] ?? 0;
  return div ? w * (cfg.quality_weights.DIV_FACTOR ?? 0.7) : w;
}

/** Choose the best quote: fresh ones by source priority, else most recent. Flags cross-source divergence (DIV). */
export function bestQuote(id: string, quotes: QuoteLike[], meta: InstrumentMeta | undefined, nowMs: number, cfg: AnalysisConfig): Traced | null {
  const usable = quotes.filter((q) => srcBase(q.src) !== 'SIM' && Number.isFinite(q.v));
  if (!usable.length) return null;
  const graded = usable.map((q) => ({ q, f: classify(q, meta, nowMs, cfg) }));
  const fresh = graded.filter((g) => ['LIVE', 'EOD', 'DLY', 'MAN', 'LAST'].includes(g.f));
  const pool = fresh.length ? fresh : graded;
  pool.sort((a, b) =>
    fresh.length ? prio(a.q.src) - prio(b.q.src) || Date.parse(b.q.ts) - Date.parse(a.q.ts) : Date.parse(b.q.ts) - Date.parse(a.q.ts) || prio(a.q.src) - prio(b.q.src),
  );
  const best = pool[0];
  const tol = meta?.freq === 'rt' ? cfg.div_tolerance_pct.rt : cfg.div_tolerance_pct.d;
  const bt = Date.parse(best.q.ts);
  const div = graded
    .filter((g) => g !== best && srcBase(g.q.src) !== 'SNAPSHOT' && Math.abs(Date.parse(g.q.ts) - bt) <= DAY_MS)
    .filter((g) => (Math.abs(g.q.v - best.q.v) / Math.max(1e-9, Math.abs(best.q.v))) * 100 > tol)
    .map((g) => ({ src: g.q.src, v: g.q.v, ts: g.q.ts }));
  return {
    id,
    v: best.q.v,
    unit: String(meta?.unit || ''),
    ts: best.q.ts,
    src: best.q.src,
    fresh: best.f,
    w: weightOf(best.f, cfg, div.length > 0),
    label: best.f === 'SNAP' ? 'external' : 'fact',
    div: div.length ? div : undefined,
    note: best.q.note,
  };
}

/** Worst freshness of a set of inputs (for derived values). */
export function worstFreshness(fs: Freshness[]): Freshness {
  const order: Freshness[] = ['NA', 'SIM', 'MIS', 'SNAP', 'STALE', 'LAST', 'DLY', 'MAN', 'EOD', 'LIVE'];
  return fs.reduce((w, f) => (order.indexOf(f) < order.indexOf(w) ? f : w), 'LIVE' as Freshness);
}

// ---- trading dates (P3)
function ymd(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function nextWeekday(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  do d.setUTCDate(d.getUTCDate() + 1);
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6);
  return ymd(d);
}

/**
 * Trading date of a timestamp.
 *  SHFE: night session (21:00–02:30 CST) belongs to the NEXT trading day; Friday night → Monday.
 *  LME / others: calendar date in UTC (LME closes in London; UTC≈GMT in winter, BST offset ignored for date).
 * Holidays are not modelled (documented limitation).
 */
export function tradeDate(exchange: 'SHFE' | 'LME' | 'OTHER', tsIso: string): string {
  const ms = Date.parse(tsIso);
  if (!Number.isFinite(ms)) return tsIso.slice(0, 10);
  if (exchange === 'SHFE') {
    const cst = new Date(ms + 8 * 3600e3);
    const h = cst.getUTCHours();
    const day = ymd(cst);
    if (h >= 21) return nextWeekday(day);
    const dow = cst.getUTCDay();
    if (h < 3 && (dow === 6 || dow === 0)) return nextWeekday(day); // Fri-night session spilling past midnight
    if (dow === 6 || dow === 0) return nextWeekday(day);
    return day;
  }
  return new Date(ms).toISOString().slice(0, 10);
}

export const exchangeOf = (id: string): 'SHFE' | 'LME' | 'OTHER' =>
  id.startsWith('SHFE_') || id === 'AO_WARRANT' ? 'SHFE' : id.startsWith('LME_') ? 'LME' : 'OTHER';

/** As-of lookup: last point with date <= d (and not older than maxLagDays). */
export function asOf(series: DailyPoint[], d: string, maxLagDays: number): DailyPoint | null {
  let lo = 0;
  let hi = series.length - 1;
  let ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (series[mid].date <= d) {
      ans = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  if (ans < 0) return null;
  const p = series[ans];
  const lag = (Date.parse(`${d}T00:00:00Z`) - Date.parse(`${p.date}T00:00:00Z`)) / DAY_MS;
  return lag <= maxLagDays ? p : null;
}

/**
 * Align several daily series on the dates of the FIRST (anchor) series. Others are joined as-of
 * with their own tolerance (weekly data may lag up to N days). Dates where any input is missing are dropped.
 */
export function alignOn(anchor: DailyPoint[], others: Array<{ s: DailyPoint[]; tol: number }>): Array<{ date: string; vals: number[] }> {
  const out: Array<{ date: string; vals: number[] }> = [];
  for (const p of anchor) {
    const vals = [p.v];
    let ok = true;
    for (const o of others) {
      const q = o.tol === 0 ? exact(o.s, p.date) : asOf(o.s, p.date, o.tol);
      if (!q) {
        ok = false;
        break;
      }
      vals.push(q.v);
    }
    if (ok) out.push({ date: p.date, vals });
  }
  return out;
}

function exact(s: DailyPoint[], d: string): DailyPoint | null {
  const p = asOf(s, d, 0);
  return p && p.date === d ? p : null;
}

/** P7: drop observations not yet published at `asOfDate` given a publication lag (days). */
export function pointInTime(series: DailyPoint[], asOfDate: string, pubLagDays = 0): DailyPoint[] {
  const cut = new Date(`${asOfDate}T00:00:00Z`);
  cut.setUTCDate(cut.getUTCDate() - pubLagDays);
  const c = ymd(cut);
  return series.filter((p) => p.date <= c);
}
