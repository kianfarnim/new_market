// Phase 4 (d/e) — ensemble of layers + correlated Monte-Carlo. P5: every output is a P10/P50/P90 band with horizon.

import type { AnalysisConfig } from '../config.ts';
import type { DataAccess } from '../data-access.ts';
import { cholesky, gaussian, isNum, logReturns, mean, mulberry32, normInv, quantile, std, diffs } from '../stats.ts';
import type { DailyPoint } from '../types.ts';
import type { Layer, Mode } from './layers.ts';
import { curveLayer, fundamentalDriver, fundamentalLayer, modeOf, statLayer } from './layers.ts';

export interface EnsembleOut {
  mode: Mode;
  spot: number;
  center: number; // log or level
  sigma: number; // total dispersion incl. model disagreement
  layers: Record<string, { center: number; sigma: number; weight: number; note: string } | null>;
  disagreement: number; // sd of layer centres relative to sigma_stat
}

export function ensemble(id: string, series: DailyPoint[], h: number, da: DataAccess, cfg: AnalysisConfig, skill: Record<string, number> = {}): EnsembleOut | null {
  const v = series.map((p) => p.v);
  const st = statLayer(v, h);
  if (!st || !isNum(st.sigma)) return null;
  const mode = modeOf(v);
  const layers: Layer[] = [st];
  const cv = mode === 'log' ? curveLayer(id, h, da) : null;
  if (cv) layers.push(cv);
  const drvId = fundamentalDriver(cfg, id);
  const fu = drvId ? fundamentalLayer(series, da.hist(drvId), h, drvId) : null;
  if (fu) layers.push(fu);
  const prior = cfg.ensemble_prior;
  const ws = layers.map((l) => (prior[l.name] ?? 0) * (skill[l.name] ?? 1));
  const W = ws.reduce((s, w) => s + w, 0) || 1;
  const center = layers.reduce((s, l, i) => s + (ws[i] / W) * l.center, 0);
  const disp = Math.sqrt(layers.reduce((s, l, i) => s + (ws[i] / W) * (l.center - center) ** 2, 0));
  const sigma = Math.sqrt((st.sigma as number) ** 2 + disp ** 2);
  const out: EnsembleOut = { mode, spot: v[v.length - 1], center, sigma, layers: {}, disagreement: (st.sigma as number) > 0 ? disp / (st.sigma as number) : 0 };
  for (const name of ['curve', 'stat', 'fundamental']) {
    const i = layers.findIndex((l) => l.name === name);
    out.layers[name] = i >= 0 ? { center: layers[i].center, sigma: layers[i].sigma ?? NaN, weight: ws[i] / W, note: layers[i].note } : null;
  }
  return out;
}

export function quantilesOf(e: EnsembleOut, p = [0.1, 0.5, 0.9]): number[] {
  return p.map((q) => {
    const z = normInv(q);
    return e.mode === 'log' ? Math.exp(e.center + z * e.sigma) : e.center + z * e.sigma;
  });
}

// ---------------------------------------------------------------------- correlated Monte-Carlo
export interface McAsset {
  id: string;
  series: DailyPoint[];
  /** per-horizon ensemble used to pin the marginal centre/width at the longest simulated horizon */
  target?: EnsembleOut | null;
}

export interface McResult {
  ids: string[];
  steps: number;
  /** paths[asset][path] = array of simulated levels for steps 1..steps */
  terminal: (assetIdx: number, step: number) => number[];
  avgOver: (assetIdx: number, fromStep: number, toStep: number) => number[];
  corr: number[][];
  n: number;
}

export function monteCarlo(assets: McAsset[], steps: number, cfg: AnalysisConfig, window = 250): McResult | null {
  const k = assets.length;
  // common dates
  let dates = new Set(assets[0].series.map((p) => p.date));
  for (const a of assets.slice(1)) { const d = new Set(a.series.map((p) => p.date)); dates = new Set([...dates].filter((x) => d.has(x))); }
  const dl = [...dates].sort().slice(-(window + 1));
  if (dl.length < 60) return null;
  const R = assets.map((a) => { const m = new Map(a.series.map((p) => [p.date, p.v])); const v = dl.map((d) => m.get(d) as number); return v.every((x) => x > 0) ? logReturns(v) : diffs(v); });
  const modes = assets.map((a) => modeOf(a.series.map((p) => p.v)));
  const sd = R.map((r) => std(r.filter(isNum)));
  const C = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => {
    const xi = R[i]; const xj = R[j]; const mi = mean(xi); const mj = mean(xj);
    let s = 0; for (let t = 0; t < xi.length; t++) s += (xi[t] - mi) * (xj[t] - mj);
    return s / (xi.length - 1) / (sd[i] * sd[j]);
  }));
  const L = cholesky(C) || cholesky(C.map((r, i) => r.map((c, j) => (i === j ? c : c * 0.98))));
  if (!L) return null;
  // per-step drift & vol so that the terminal marginal matches the ensemble (if provided)
  const spot = assets.map((a) => a.series[a.series.length - 1].v);
  const muStep = assets.map((a, i) => (a.target ? (a.target.center - (modes[i] === 'log' ? Math.log(spot[i]) : spot[i])) / steps : 0));
  const sdStep = assets.map((a, i) => (a.target ? a.target.sigma / Math.sqrt(steps) : sd[i]));
  const N = cfg.monte_carlo.paths;
  const rng = mulberry32(cfg.monte_carlo.seed);
  const paths: Float64Array[][] = assets.map(() => Array.from({ length: N }, () => new Float64Array(steps)));
  for (let p = 0; p < N; p++) {
    const cur = spot.map((s, i) => (modes[i] === 'log' ? Math.log(s) : s));
    for (let t = 0; t < steps; t++) {
      const z = Array.from({ length: k }, () => gaussian(rng));
      for (let i = 0; i < k; i++) {
        let e = 0;
        for (let j = 0; j <= i; j++) e += L[i][j] * z[j];
        cur[i] += muStep[i] + sdStep[i] * e;
        paths[i][p][t] = modes[i] === 'log' ? Math.exp(cur[i]) : cur[i];
      }
    }
  }
  return {
    ids: assets.map((a) => a.id), steps, corr: C, n: dl.length - 1,
    terminal: (i, step) => paths[i].map((pa) => pa[Math.min(steps, step) - 1]),
    avgOver: (i, a, b) => paths[i].map((pa) => { let s = 0; let c = 0; for (let t = Math.max(1, a); t <= Math.min(steps, b); t++) { s += pa[t - 1]; c++; } return c ? s / c : NaN; }),
  };
}

export const q3 = (a: number[]) => ({ p10: quantile(a, 0.1), p50: quantile(a, 0.5), p90: quantile(a, 0.9) });
