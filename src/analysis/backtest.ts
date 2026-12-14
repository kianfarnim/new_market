// Phase 4.5 + P7 — walk-forward, point-in-time backtest. At each origin only data with date ≤ origin is visible.
// The model is scored against a random-walk benchmark; interval coverage and scenario Brier are reported.

import type { AnalysisConfig } from './config.ts';
import { normCdf, normInv, isNum, logReturns, std, diffs } from './stats.ts';
import type { DailyPoint } from './types.ts';
import { fundamentalLayer, modeOf, statLayer } from './forecast/layers.ts';

export interface BacktestHorizon {
  h: number;
  n: number;
  mape: number | null;
  mapeRW: number | null;
  skill: number | null; // 1 − MAPE/MAPE_RW
  dirHit: number | null;
  coverage80: number | null;
  brier: number | null; // 3-band scenario probabilities (down / base / up at ±1σ_LR)
  firstOrigin?: string;
  lastOrigin?: string;
}

export interface BacktestResult {
  id: string;
  horizons: BacktestHorizon[];
  layersTested: string[];
  note: string;
}

export function bandProbs(center: number, sigma: number, last: number, lrSigma: number, mode: 'log' | 'level'): [number, number, number] {
  const x0 = mode === 'log' ? Math.log(last) : last;
  const lo = x0 - lrSigma;
  const hi = x0 + lrSigma;
  const pLo = normCdf((lo - center) / sigma);
  const pHi = 1 - normCdf((hi - center) / sigma);
  return [pLo, 1 - pLo - pHi, pHi];
}

export function backtest(id: string, series: DailyPoint[], cfg: AnalysisConfig, driver: DailyPoint[] | null = null, driverId = ''): BacktestResult {
  const B = cfg.backtest;
  const res: BacktestResult = { id, horizons: [], layersTested: driver ? ['stat', 'fundamental'] : ['stat'], note: 'لایهٔ منحنی قابل بک‌تست نیست (تاریخچهٔ منحنی ذخیره نشده)' };
  const n = series.length;
  for (const h of B.horizons) {
    const errs: number[] = []; const errsRW: number[] = []; let hit = 0; let dirN = 0; let cov = 0; let brier = 0; let cnt = 0;
    const origins: number[] = [];
    for (let t = B.min_train; t < n - h; t += B.step) origins.push(t);
    const use = origins.slice(-B.max_origins);
    for (const t of use) {
      const past = series.slice(0, t + 1); // PIT: nothing after origin
      const v = past.map((p) => p.v);
      const st = statLayer(v, h);
      if (!st || !isNum(st.sigma)) continue;
      let center = st.center;
      if (driver) {
        const dPast = driver.filter((p) => p.date <= past[past.length - 1].date);
        const fu = fundamentalLayer(past, dPast, h, driverId);
        if (fu) {
          const wS = cfg.ensemble_prior.stat ?? 1; const wF = cfg.ensemble_prior.fundamental ?? 0;
          center = (wS * st.center + wF * fu.center) / (wS + wF);
        }
      }
      const mode = modeOf(v);
      const last = v[v.length - 1];
      const realized = series[t + h].v;
      const p50 = mode === 'log' ? Math.exp(center) : center;
      const z = normInv(0.9);
      const lo = mode === 'log' ? Math.exp(center - z * (st.sigma as number)) : center - z * (st.sigma as number);
      const hi = mode === 'log' ? Math.exp(center + z * (st.sigma as number)) : center + z * (st.sigma as number);
      if (mode === 'log') { errs.push(Math.abs(p50 / realized - 1)); errsRW.push(Math.abs(last / realized - 1)); }
      else { const sc = Math.abs(last) || 1; errs.push(Math.abs(p50 - realized) / sc); errsRW.push(Math.abs(last - realized) / sc); }
      const dm = Math.sign(p50 - last); const dr = Math.sign(realized - last);
      if (dm !== 0 && dr !== 0) { dirN++; if (dm === dr) hit++; }
      if (realized >= lo && realized <= hi) cov++;
      // Brier on 3 bands at ±1 long-run sigma (unconditional, from past only)
      const r = mode === 'log' ? logReturns(v) : diffs(v);
      const lr = std(r.slice(-250).filter(isNum)) * Math.sqrt(h);
      const probs = bandProbs(center, st.sigma as number, last, lr, mode);
      const xr = mode === 'log' ? Math.log(realized) : realized; const x0 = mode === 'log' ? Math.log(last) : last;
      const outcome = xr < x0 - lr ? 0 : xr > x0 + lr ? 2 : 1;
      brier += probs.reduce((s, p, i) => s + (p - (i === outcome ? 1 : 0)) ** 2, 0);
      cnt++;
    }
    const m = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
    const mape = m(errs); const mapeRW = m(errsRW);
    res.horizons.push({
      h, n: cnt, mape: mape !== null ? mape * 100 : null, mapeRW: mapeRW !== null ? mapeRW * 100 : null,
      skill: mape !== null && mapeRW ? 1 - mape / mapeRW : null, dirHit: dirN ? (hit / dirN) * 100 : null,
      coverage80: cnt ? (cov / cnt) * 100 : null, brier: cnt ? brier / cnt : null,
      firstOrigin: use.length ? series[use[0]].date : undefined, lastOrigin: use.length ? series[use[use.length - 1]].date : undefined,
    });
  }
  return res;
}

/** skill multiplier for ensemble weights: clamp(1 + skill, 0.25, 1.5) */
export function skillWeight(bt: BacktestResult | null, h: number): number {
  const row = bt?.horizons.reduce<BacktestHorizon | null>((best, r) => (!best || Math.abs(r.h - h) < Math.abs(best.h - h) ? r : best), null);
  if (!row || row.skill === null || row.n < 10) return 1;
  return Math.min(1.5, Math.max(0.25, 1 + row.skill));
}
