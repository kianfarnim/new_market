// Phase 4 forecasting layers: (a) market curve, (b) statistical, (c) fundamental. Each returns a centre and
// (where meaningful) a dispersion on the LOG scale for positive series, or level scale for spreads.

import type { AnalysisConfig } from '../config.ts';
import type { DataAccess } from '../data-access.ts';
import { garch11, garchTermVariance, holtDamped, isNum, logReturns, ols, std, diffs } from '../stats.ts';
import type { DailyPoint } from '../types.ts';

export interface Layer {
  name: 'curve' | 'stat' | 'fundamental';
  center: number; // log price (mode 'log') or level
  sigma: number | null;
  note: string;
}

export type Mode = 'log' | 'level';
export const modeOf = (v: number[]): Mode => (v.length && v.every((x) => x > 0) ? 'log' : 'level');

/** (a) market expectation from the LME forward curve. Tenor in trading days; only interpolates, never extrapolates. */
export function curveLayer(id: string, h: number, da: DataAccess): Layer | null {
  if (id !== 'LME_CASH' && id !== 'LME_3M') return null;
  const pts: Array<[number, string]> = [[0, 'LME_CASH'], [63, 'LME_3M'], [315, 'LME_15M']];
  const dec = da.val('LME_DEC27');
  const now = da.nowMs();
  if (dec) {
    // third Wednesday of Dec-2027 ≈ prompt; tenor in trading days ≈ calendar × 252/365
    const prompt = Date.UTC(2027, 11, 15);
    const td = Math.round(((prompt - now) / 864e5) * (252 / 365));
    if (td > 0) pts.push([td, 'LME_DEC27']);
  }
  const vals = pts.map(([t, k]) => ({ t, q: da.val(k) })).filter((p) => p.q && p.q.fresh !== 'SNAP' && p.q.fresh !== 'STALE') as Array<{ t: number; q: NonNullable<ReturnType<DataAccess['val']>> }>;
  if (vals.length < 2) return null;
  const d0 = vals[0].q.ts.slice(0, 10);
  if (vals.some((v) => Math.abs(Date.parse(v.q.ts.slice(0, 10)) - Date.parse(d0)) > 3 * 864e5)) return null; // not same-date
  vals.sort((a, b) => a.t - b.t);
  const tenor = id === 'LME_CASH' ? h : h + 63;
  if (tenor < vals[0].t || tenor > vals[vals.length - 1].t) return null;
  let i = 0;
  while (i < vals.length - 2 && vals[i + 1].t < tenor) i++;
  const a = vals[i];
  const b = vals[i + 1];
  const wgt = (tenor - a.t) / (b.t - a.t);
  const fwd = Math.exp(Math.log(a.q.v) * (1 - wgt) + Math.log(b.q.v) * wgt);
  return { name: 'curve', center: Math.log(fwd), sigma: null, note: `فوروارد درون‌یابی‌شده در تنور ${tenor} روز معاملاتی (${a.q.id}→${b.q.id}، ${d0}); انتظار ریسک‌خنثی بازار، نه پیش‌بینی` };
}

/** (b) statistical: damped Holt for the centre, GARCH(1,1) (or realised vol) for the width. */
export function statLayer(values: number[], h: number): Layer | null {
  if (values.length < 40) return null;
  const mode = modeOf(values);
  const x = mode === 'log' ? values.map(Math.log) : values;
  const hw = holtDamped(x.slice(-250), h, 0.85);
  const r = mode === 'log' ? logReturns(values) : diffs(values);
  const g = r.length >= 120 ? garch11(r.slice(-500)) : null;
  let sigma: number;
  let vnote: string;
  if (g) { sigma = Math.sqrt(garchTermVariance(g, h)); vnote = `GARCH(1,1) α=${g.alpha.toFixed(2)} β=${g.beta.toFixed(2)}`; }
  else { const s = std(r.slice(-60).filter(isNum)); sigma = s * Math.sqrt(h); vnote = 'نوسان واقعی ۶۰روزه'; }
  // shrink the trend toward random walk: centre = last + 0.5 × (Holt − last)  (trend extrapolation is unreliable)
  const last = x[x.length - 1];
  const center = hw ? last + 0.5 * (hw.forecast - last) : last;
  return { name: 'stat', center, sigma, note: `Holt میراشونده (کوچک‌شده ۵۰٪ به سمت گام تصادفی) + ${vnote}` };
}

/** (c) fundamental: walk-forward regression of the h-day forward change on the 21-day change of an inventory driver. */
export function fundamentalLayer(target: DailyPoint[], driver: DailyPoint[] | null, h: number, driverId: string): Layer | null {
  if (!driver || driver.length < 80 || target.length < 80) return null;
  const md = new Map(driver.map((p) => [p.date, p.v]));
  const rows = target.filter((p) => md.has(p.date)).map((p) => ({ d: p.date, y: p.v, x: md.get(p.date) as number }));
  if (rows.length < 60 + h) return null;
  const mode = modeOf(rows.map((r) => r.y));
  const feat: number[] = [];
  const fwd: number[] = [];
  for (let t = 21; t < rows.length - h; t++) {
    const xchg = rows[t - 21].x > 0 ? Math.log(rows[t].x / rows[t - 21].x) : NaN;
    const ychg = mode === 'log' ? Math.log(rows[t + h].y / rows[t].y) : rows[t + h].y - rows[t].y;
    if (isNum(xchg) && isNum(ychg)) { feat.push(xchg); fwd.push(ychg); }
  }
  if (feat.length < 40) return null;
  const o = ols(feat.map((f) => [f]), fwd);
  if (!o) return null;
  const tstat = o.beta[1] / (o.se[1] || Infinity);
  // overlapping observations inflate t; require |t| > 3 as a conservative screen
  if (!(Math.abs(tstat) > 3)) return null;
  const n = rows.length - 1;
  const xNow = rows[n - 21].x > 0 ? Math.log(rows[n].x / rows[n - 21].x) : NaN;
  if (!isNum(xNow)) return null;
  const last = mode === 'log' ? Math.log(rows[n].y) : rows[n].y;
  return { name: 'fundamental', center: last + o.beta[0] + o.beta[1] * xNow, sigma: null, note: `رگرسیون تغییر ${h}روزه روی تغییر ۲۱روزهٔ ${driverId} (β=${o.beta[1].toFixed(3)}, t≈${tstat.toFixed(1)}، مشاهدات هم‌پوشان)` };
}

export function fundamentalDriver(cfg: AnalysisConfig, id: string): string | null {
  const m = (cfg as unknown as { fundamental_drivers?: Record<string, string> }).fundamental_drivers;
  return m?.[id] ?? null;
}
