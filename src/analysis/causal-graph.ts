// Phase 3.3–3.5 — prior causal graph, empirical validation, and factor attribution.
// Correlation ≠ causation (P8): an edge is labelled "confirmed" only when the expected sign is observed AND
// x leads y (Granger p<0.05). Same-day co-movement is reported as "هم‌زمان" (direction not identified).

import type { AnalysisConfig, CausalEdgeCfg } from './config.ts';
import type { DataAccess } from './data-access.ts';
import { corrPValue, crossCorr, diffs, granger, isNum, logReturns, ols, partialCorr, std } from './stats.ts';
import type { DailyPoint, SignalResult } from './types.ts';

export type EdgeStatus = 'confirmed' | 'contemporaneous' | 'contradicted' | 'unconfirmed' | 'insufficient' | 'identity';

export const EDGE_STATUS_FA: Record<EdgeStatus, string> = {
  confirmed: 'تأیید تجربی (پیش‌نگر)',
  contemporaneous: 'هم‌حرکتی هم‌زمان (جهت نامشخص)',
  contradicted: 'خلاف انتظار',
  unconfirmed: 'فرضیهٔ تأییدنشده',
  insufficient: 'فرضیهٔ تأییدنشده (دادهٔ ناکافی)',
  identity: 'رابطهٔ تعریفی',
};

export interface EdgeTest extends CausalEdgeCfg {
  status: EdgeStatus;
  n: number;
  bestLag: number | null;
  rBest: number | null;
  pBest: number | null;
  r0: number | null;
  grangerP: number | null;
  partialR: number | null;
  windowStart?: string;
  windowEnd?: string;
}

/** daily changes aligned on common dates (exact date match) */
export function alignedChanges(a: DailyPoint[], b: DailyPoint[], window: number): { x: number[]; y: number[]; dates: string[] } {
  const mb = new Map(b.map((p) => [p.date, p.v]));
  const rows = a.filter((p) => mb.has(p.date)).map((p) => [p.date, p.v, mb.get(p.date) as number] as [string, number, number]);
  const w = rows.slice(-(window + 1));
  const ax = w.map((r) => r[1]);
  const by = w.map((r) => r[2]);
  const tx = (s: number[]) => (s.every((v) => v > 0) ? logReturns(s) : diffs(s));
  return { x: tx(ax), y: tx(by), dates: w.slice(1).map((r) => r[0]) };
}

export function seriesFor(id: string, da: DataAccess, sig: Map<string, SignalResult>): DailyPoint[] {
  const s = sig.get(id);
  if (s) return s.history.map(([date, v]) => ({ date, v, src: 'CALC' }));
  return da.hist(id);
}

export function testEdge(e: CausalEdgeCfg, da: DataAccess, cfg: AnalysisConfig, sig: Map<string, SignalResult>): EdgeTest {
  const base: EdgeTest = { ...e, status: 'insufficient', n: 0, bestLag: null, rBest: null, pBest: null, r0: null, grangerP: null, partialR: null };
  if (e.kind === 'identity') return { ...base, status: 'identity' };
  const W = cfg.windows;
  const win = Math.max(W.corr * 2, 250);
  const { x, y, dates } = alignedChanges(seriesFor(e.from, da, sig), seriesFor(e.to, da, sig), win);
  const ok = x.map((_, i) => isNum(x[i]) && isNum(y[i]));
  const xs = x.filter((_, i) => ok[i]);
  const ys = y.filter((_, i) => ok[i]);
  base.n = xs.length;
  if (xs.length < W.min_obs || !(std(xs) > 0) || !(std(ys) > 0)) return base;
  base.windowStart = dates[0];
  base.windowEnd = dates[dates.length - 1];
  const maxLag = Math.max(1, e.lag_days ?? W.granger_maxlag);
  const cc = crossCorr(xs, ys, Math.min(maxLag, W.granger_maxlag));
  base.r0 = cc[0].r;
  let best = cc[0];
  for (const c of cc) if (c.r !== null && (best.r === null || Math.abs(c.r) > Math.abs(best.r))) best = c;
  base.bestLag = best.lag;
  base.rBest = best.r;
  base.pBest = best.r !== null ? Math.min(1, corrPValue(best.r, best.n) * cc.length) : null; // Bonferroni over lags
  const g = granger(xs, ys, Math.min(maxLag, W.granger_maxlag));
  base.grangerP = g ? g.pValue : null;
  // partial correlation (lag 0) controlling for the dollar
  if (e.from !== 'DXY' && e.to !== 'DXY') {
    const dx = alignedChanges(seriesFor(e.from, da, sig), da.hist('DXY'), win);
    const dy = alignedChanges(seriesFor(e.to, da, sig), da.hist('DXY'), win);
    const mdx = new Map(dx.dates.map((d, i) => [d, dx.y[i]]));
    const md = new Map(dy.dates.map((d, i) => [d, dy.y[i]]));
    const rows = dates.map((d, i) => [x[i], y[i], mdx.get(d) ?? md.get(d)] as [number, number, number | undefined]).filter((r) => isNum(r[0]) && isNum(r[1]) && isNum(r[2]));
    if (rows.length >= W.min_obs) base.partialR = partialCorr(rows.map((r) => r[0]), rows.map((r) => r[1]), rows.map((r) => [r[2] as number]));
  }
  const expected = e.sign === '+' ? 1 : e.sign === '-' ? -1 : 0;
  const sig5 = base.pBest !== null && base.pBest < 0.05;
  const signOk = expected === 0 || (best.r !== null && Math.sign(best.r) === expected);
  if (sig5 && !signOk) base.status = 'contradicted';
  else if (sig5 && signOk && best.lag > 0 && base.grangerP !== null && base.grangerP < 0.05) base.status = 'confirmed';
  else if (sig5 && signOk) base.status = 'contemporaneous';
  else base.status = 'unconfirmed';
  return base;
}

export function buildGraph(da: DataAccess, cfg: AnalysisConfig, sig: Map<string, SignalResult>) {
  const tests = cfg.causal_prior.map((e) => testEdge(e, da, cfg, sig));
  const nodes = new Set<string>();
  tests.forEach((t) => { nodes.add(t.from); nodes.add(t.to); });
  const elements = [
    ...[...nodes].map((id) => ({ data: { id, label: id } })),
    ...tests.map((t, i) => ({
      data: {
        id: `ce${i}`, source: t.from, target: t.to, sign: t.sign, status: t.status, statusFa: EDGE_STATUS_FA[t.status],
        lag: t.bestLag, r: t.rBest, p: t.pBest, granger: t.grangerP, mech: t.mechanism, n: t.n,
      },
    })),
  ];
  return { tests, elements };
}

// ---------------------------------------------------------------------- attribution (Phase 3.5)
export interface Attribution {
  target: string;
  window: number;
  n: number;
  r2: number | null;
  factors: Array<{ id: string; beta: number; se: number; contrib5: number; contrib21: number }>;
  actual5: number | null;
  actual21: number | null;
  resid5: number | null;
  resid21: number | null;
  units: 'log-return' | 'diff';
  start?: string;
  end?: string;
  residDays: Array<{ date: string; resid: number; z: number }>;
  note: string;
}

export function attribute(target: string, factors: string[], da: DataAccess, cfg: AnalysisConfig, sig: Map<string, SignalResult>): Attribution {
  const W = cfg.windows.attribution;
  const ts = seriesFor(target, da, sig);
  const fs = factors.map((f) => ({ id: f, s: seriesFor(f, da, sig) })).filter((f) => f.s.length > W / 2);
  const empty: Attribution = { target, window: W, n: 0, r2: null, factors: [], actual5: null, actual21: null, resid5: null, resid21: null, units: 'log-return', residDays: [], note: 'دادهٔ کافی برای رگرسیون نیست' };
  if (ts.length < W / 2 || !fs.length) return empty;
  // common dates
  let dates = new Set(ts.map((p) => p.date));
  for (const f of fs) { const d = new Set(f.s.map((p) => p.date)); dates = new Set([...dates].filter((x) => d.has(x))); }
  const dl = [...dates].sort().slice(-(W + 1));
  if (dl.length < 40) return empty;
  const pick = (s: DailyPoint[]) => { const m = new Map(s.map((p) => [p.date, p.v])); return dl.map((d) => m.get(d) as number); };
  const tx = (v: number[]) => (v.every((x) => x > 0) ? logReturns(v) : diffs(v));
  const y = tx(pick(ts));
  const X = fs.map((f) => tx(pick(f.s)));
  const rows = y.map((_, i) => [y[i], ...X.map((c) => c[i])]).filter((r) => r.every(isNum));
  const o = ols(rows.map((r) => r.slice(1)), rows.map((r) => r[0]));
  if (!o) return empty;
  const sum = (a: number[], k: number) => a.slice(-k).reduce((s, v) => s + v, 0);
  const sdR = std(o.resid);
  const out: Attribution = {
    target, window: W, n: o.n, r2: o.r2,
    factors: fs.map((f, i) => ({ id: f.id, beta: o.beta[i + 1], se: o.se[i + 1], contrib5: o.beta[i + 1] * sum(X[i], 5), contrib21: o.beta[i + 1] * sum(X[i], 21) })),
    actual5: sum(y, 5), actual21: sum(y, 21), resid5: null, resid21: null,
    units: ts.every((p) => p.v > 0) ? 'log-return' : 'diff', start: dl[0], end: dl[dl.length - 1],
    residDays: o.resid.map((r, i) => ({ date: dl[i + 1], resid: r, z: sdR > 0 ? r / sdR : 0 })).filter((d) => Math.abs(d.z) >= 2).slice(-10),
    note: 'سهم آماری (رگرسیون غلتان روی تغییرات روزانه)، نه اثبات علّی؛ عرض از مبدأ جزو باقیمانده است',
  };
  const fit5 = out.factors.reduce((s, f) => s + f.contrib5, 0);
  const fit21 = out.factors.reduce((s, f) => s + f.contrib21, 0);
  out.resid5 = (out.actual5 as number) - fit5;
  out.resid21 = (out.actual21 as number) - fit21;
  return out;
}
