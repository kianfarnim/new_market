// Numerical toolkit (no dependencies). All functions are pure and unit-tested.

export const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);

export function mean(a: number[]): number {
  return a.length ? a.reduce((s, v) => s + v, 0) / a.length : NaN;
}

export function std(a: number[], ddof = 1): number {
  if (a.length <= ddof) return NaN;
  const m = mean(a);
  return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - ddof));
}

export function logReturns(a: number[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < a.length; i++) out.push(a[i] > 0 && a[i - 1] > 0 ? Math.log(a[i] / a[i - 1]) : NaN);
  return out;
}

export function diffs(a: number[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < a.length; i++) out.push(a[i] - a[i - 1]);
  return out;
}

/** z-score of the last value against the trailing window of n values (inclusive). */
export function zLast(a: number[], n: number): number | null {
  if (a.length < n || n < 3) return null;
  const w = a.slice(-n);
  const s = std(w);
  return s > 0 ? (w[w.length - 1] - mean(w)) / s : null;
}

/** percentile rank of x within arr, in [0,100]. */
export function percentileRank(arr: number[], x: number): number | null {
  if (!arr.length) return null;
  let below = 0;
  let eq = 0;
  for (const v of arr) {
    if (v < x) below++;
    else if (v === x) eq++;
  }
  return ((below + 0.5 * eq) / arr.length) * 100;
}

export function quantile(arr: number[], p: number): number {
  if (!arr.length) return NaN;
  const s = [...arr].sort((a, b) => a - b);
  const idx = (s.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  return s[lo] + (s[hi] - s[lo]) * (idx - lo);
}

/** annualised realised volatility of log returns (last n). */
export function realizedVol(rets: number[], n = 20, periods = 252): number | null {
  const w = rets.slice(-n).filter(isNum);
  if (w.length < Math.min(n, 10)) return null;
  return std(w) * Math.sqrt(periods);
}

export function pearson(x: number[], y: number[]): number | null {
  const n = Math.min(x.length, y.length);
  if (n < 5) return null;
  const mx = mean(x.slice(0, n));
  const my = mean(y.slice(0, n));
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i] - mx;
    const dy = y[i] - my;
    sxy += dx * dy;
    sxx += dx * dx;
    syy += dy * dy;
  }
  const d = Math.sqrt(sxx * syy);
  return d > 0 ? sxy / d : null;
}

/** Solve A x = b with partial pivoting; returns null when singular. */
export function solve(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-12) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return M.map((r, i) => r[n] / r[i]);
}

export function invert(A: number[][]): number[][] | null {
  const n = A.length;
  const cols: number[][] = [];
  for (let j = 0; j < n; j++) {
    const e = Array.from({ length: n }, (_, i) => (i === j ? 1 : 0));
    const c = solve(A, e);
    if (!c) return null;
    cols.push(c);
  }
  return Array.from({ length: n }, (_, i) => cols.map((c) => c[i]));
}

export interface OlsResult {
  beta: number[]; // [intercept, b1, b2, ...]
  se: number[];
  resid: number[];
  r2: number;
  n: number;
  k: number;
  rss: number;
}

/** OLS with intercept. X rows = observations. */
export function ols(X: number[][], y: number[]): OlsResult | null {
  const n = y.length;
  if (!n || X.length !== n) return null;
  const Z = X.map((r) => [1, ...r]);
  const k = Z[0].length;
  if (n <= k) return null;
  const XtX = Array.from({ length: k }, () => new Array(k).fill(0));
  const Xty = new Array(k).fill(0);
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < k; a++) {
      Xty[a] += Z[i][a] * y[i];
      for (let b = 0; b < k; b++) XtX[a][b] += Z[i][a] * Z[i][b];
    }
  }
  const beta = solve(XtX, Xty);
  if (!beta) return null;
  const resid = y.map((v, i) => v - Z[i].reduce((s, z, j) => s + z * beta[j], 0));
  const rss = resid.reduce((s, r) => s + r * r, 0);
  const my = mean(y);
  const tss = y.reduce((s, v) => s + (v - my) ** 2, 0);
  const s2 = rss / (n - k);
  const inv = invert(XtX);
  const se = inv ? inv.map((r, i) => Math.sqrt(Math.max(0, r[i] * s2))) : new Array(k).fill(NaN);
  return { beta, se, resid, r2: tss > 0 ? 1 - rss / tss : 0, n, k, rss };
}

// ---- distributions
/** log-gamma (Lanczos) */
export function lgamma(x: number): number {
  const g = 7;
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
  x -= 1;
  let a = c[0];
  const t = x + g + 0.5;
  for (let i = 1; i < g + 2; i++) a += c[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

function betacf(a: number, b: number, x: number): number {
  const MAXIT = 200;
  const EPS = 3e-12;
  let qab = a + b;
  let qap = a + 1;
  let qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < 1e-30) d = 1e-30;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < 1e-30) d = 1e-30;
    c = 1 + aa / c;
    if (Math.abs(c) < 1e-30) c = 1e-30;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < 1e-30) d = 1e-30;
    c = 1 + aa / c;
    if (Math.abs(c) < 1e-30) c = 1e-30;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  void qab; void qap; void qam;
  return h;
}

/** regularized incomplete beta I_x(a,b) */
export function ibeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? (bt * betacf(a, b, x)) / a : 1 - (bt * betacf(b, a, 1 - x)) / b;
}

/** P(F > f) for F(d1,d2) */
export function fSurvival(f: number, d1: number, d2: number): number {
  if (!(f > 0)) return 1;
  return ibeta(d2 / (d2 + d1 * f), d2 / 2, d1 / 2);
}

/** two-sided p-value of a correlation coefficient r with n observations */
export function corrPValue(r: number, n: number): number {
  if (n < 4 || Math.abs(r) >= 1) return Math.abs(r) >= 1 ? 0 : 1;
  const t2 = (r * r * (n - 2)) / (1 - r * r);
  return fSurvival(t2, 1, n - 2);
}

/** inverse standard normal CDF (Acklam) */
export function normInv(p: number): number {
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425;
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  if (p < pl) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p > 1 - pl) {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  const q = p - 0.5;
  const r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

export function normCdf(x: number): number {
  // Abramowitz-Stegun 7.1.26 via erf
  const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-(x * x) / 2);
  return x >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
}

// ---- time-series tests
/** cross-correlation corr(x_t, y_{t+lag}) for lag=0..maxLag; positive lag = x leads y */
export function crossCorr(x: number[], y: number[], maxLag: number): Array<{ lag: number; r: number | null; n: number }> {
  const out: Array<{ lag: number; r: number | null; n: number }> = [];
  for (let lag = 0; lag <= maxLag; lag++) {
    const xs = x.slice(0, x.length - lag);
    const ys = y.slice(lag);
    out.push({ lag, r: pearson(xs, ys), n: xs.length });
  }
  return out;
}

/** Granger causality test: does x help predict y beyond y's own p lags? returns F and p-value. */
export function granger(x: number[], y: number[], p: number): { F: number; pValue: number; n: number } | null {
  const n = Math.min(x.length, y.length);
  if (n < 3 * p + 20) return null;
  const Xr: number[][] = [];
  const Xu: number[][] = [];
  const Y: number[] = [];
  for (let t = p; t < n; t++) {
    const ylags = Array.from({ length: p }, (_, i) => y[t - 1 - i]);
    const xlags = Array.from({ length: p }, (_, i) => x[t - 1 - i]);
    Xr.push(ylags);
    Xu.push([...ylags, ...xlags]);
    Y.push(y[t]);
  }
  const r = ols(Xr, Y);
  const u = ols(Xu, Y);
  if (!r || !u || u.rss <= 0) return null;
  const d2 = Y.length - (2 * p + 1);
  const F = ((r.rss - u.rss) / p) / (u.rss / d2);
  return { F, pValue: fSurvival(F, p, d2), n: Y.length };
}

/** partial correlation of x,y controlling for Z columns */
export function partialCorr(x: number[], y: number[], Z: number[][]): number | null {
  if (!Z.length) return pearson(x, y);
  const rx = ols(Z, x);
  const ry = ols(Z, y);
  if (!rx || !ry) return null;
  return pearson(rx.resid, ry.resid);
}

// ---- forecasting primitives
/** damped-trend Holt on a series; alpha,beta grid-searched by 1-step SSE. Returns h-step forecast. */
export function holtDamped(a: number[], h: number, phi = 0.9): { forecast: number; alpha: number; beta: number; sse: number } | null {
  if (a.length < 20) return null;
  let best: { forecast: number; alpha: number; beta: number; sse: number } | null = null;
  for (const alpha of [0.1, 0.2, 0.3, 0.5, 0.7, 0.9]) {
    for (const beta of [0.01, 0.05, 0.1, 0.2]) {
      let l = a[0];
      let b = a[1] - a[0];
      let sse = 0;
      for (let t = 1; t < a.length; t++) {
        const f = l + phi * b;
        sse += (a[t] - f) ** 2;
        const nl = alpha * a[t] + (1 - alpha) * (l + phi * b);
        b = beta * (nl - l) + (1 - beta) * phi * b;
        l = nl;
      }
      let damp = 0;
      for (let i = 1; i <= h; i++) damp += phi ** i;
      const fc = l + damp * b;
      if (!best || sse < best.sse) best = { forecast: fc, alpha, beta, sse };
    }
  }
  return best;
}

export interface Garch {
  omega: number;
  alpha: number;
  beta: number;
  sigma2Last: number;
  ll: number;
}

/** GARCH(1,1) on demeaned returns by coarse grid MLE with variance targeting. */
export function garch11(rets: number[]): Garch | null {
  const r = rets.filter(isNum);
  if (r.length < 120) return null;
  const m = mean(r);
  const e = r.map((v) => v - m);
  const uv = e.reduce((s, v) => s + v * v, 0) / e.length;
  let best: Garch | null = null;
  for (let alpha = 0.02; alpha <= 0.3001; alpha += 0.02) {
    for (let beta = 0.5; beta <= 0.98; beta += 0.02) {
      if (alpha + beta >= 0.995) continue;
      const omega = uv * (1 - alpha - beta);
      let s2 = uv;
      let ll = 0;
      for (const x of e) {
        ll += -0.5 * (Math.log(2 * Math.PI * s2) + (x * x) / s2);
        s2 = omega + alpha * x * x + beta * s2;
      }
      if (!best || ll > best.ll) best = { omega, alpha, beta, sigma2Last: s2, ll };
    }
  }
  return best;
}

/** sum of forecast variances over h steps for GARCH(1,1) */
export function garchTermVariance(g: Garch, h: number): number {
  const p = g.alpha + g.beta;
  const lr = g.omega / (1 - p);
  let total = 0;
  for (let k = 1; k <= h; k++) total += lr + p ** (k - 1) * (g.sigma2Last - lr);
  return total;
}

// ---- random numbers (seeded, reproducible)
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gaussian(rng: () => number): number {
  let u = 0;
  while (u === 0) u = rng();
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function cholesky(S: number[][]): number[][] | null {
  const n = S.length;
  const L = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = S[i][j];
      for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      if (i === j) {
        if (s <= 1e-14) return null;
        L[i][i] = Math.sqrt(s);
      } else L[i][j] = s / L[j][j];
    }
  }
  return L;
}

/** t-statistic of the slope of y on time */
export function trendT(y: number[]): number | null {
  if (y.length < 10) return null;
  const X = y.map((_, i) => [i]);
  const o = ols(X, y);
  if (!o || !(o.se[1] > 0)) return null;
  return o.beta[1] / o.se[1];
}
