// Phase 2 — Signal Library (A..H). Each signal: formula, unit, inputs (with same-date tolerance), params, interpretation.
// Values are computed on the latest SAME-DATE row of the inputs (P3); if inputs cannot be aligned the value is
// computed from latest quotes and flagged MIS.

import type { AnalysisConfig } from './config.ts';
import { Params } from './config.ts';
import type { DataAccess } from './data-access.ts';
import { alignOn, uscLbToUsdT, worstFreshness } from './quality.ts';
import { diffs, isNum, logReturns, percentileRank, realizedVol, std, trendT, zLast } from './stats.ts';
import type { DailyPoint, Missing, SeriesStats, SignalResult, Traced } from './types.ts';

export interface SigInput {
  id: string;
  tol?: number; // max as-of lag (calendar days) when joining onto the anchor date
}

export interface SigDef {
  id: string;
  group: 'A' | 'B' | 'C' | 'D' | 'F' | 'G' | 'H';
  label: string;
  unit: string;
  formula: string;
  inputs: SigInput[];
  /** required params; optional ones default to 0 but mark the result as partial */
  params?: string[];
  optionalParams?: string[];
  f: (x: number[], p: Record<string, number>) => number;
  interp: (v: number, st: SeriesStats | null) => string;
}

const sgn = (v: number, pos: string, neg: string, zero = 'نزدیک صفر') => (v > 0 ? pos : v < 0 ? neg : zero);
const pctTxt = (st: SeriesStats | null) => (st && isNum(st.pct1y) ? ` (صدک یک‌ساله ${st.pct1y.toFixed(0)})` : '');

export const SIGNALS: SigDef[] = [
  // ---------------- A. LME structure & tightness
  { id: 'X_C3', group: 'A', label: 'اسپرد Cash−3M', unit: 'USD/t', formula: 'LME_CASH − LME_3M', inputs: [{ id: 'LME_CASH' }, { id: 'LME_3M', tol: 0 }],
    f: ([c, m]) => c - m,
    interp: (v, st) => sgn(v, 'بک‌وارِیشن: تنگی عرضهٔ نزدیک', 'کانتانگو: عرضهٔ نزدیک کافی') + pctTxt(st) },
  { id: 'X_3M_15M', group: 'A', label: 'شیب 3M−15M', unit: 'USD/t', formula: 'LME_3M − LME_15M', inputs: [{ id: 'LME_3M' }, { id: 'LME_15M', tol: 0 }],
    f: ([a, b]) => a - b, interp: (v) => sgn(v, 'منحنی میانی نزولی (بک‌وارِیشن)', 'منحنی میانی صعودی (کانتانگو)') },
  { id: 'X_DEC27_3M', group: 'A', label: 'شیب DEC27−3M', unit: 'USD/t', formula: 'LME_DEC27 − LME_3M', inputs: [{ id: 'LME_DEC27' }, { id: 'LME_3M', tol: 0 }],
    f: ([a, b]) => a - b, interp: (v) => sgn(v, 'بازار قیمت بلندمدت بالاتر انتظار دارد (کانتانگو)', 'بازار قیمت بلندمدت پایین‌تر انتظار دارد') },
  { id: 'X_CARRY_FIN', group: 'A', label: 'هزینهٔ تأمین مالی حمل ۳ماهه', unit: 'USD/t', formula: 'LME_CASH × US_FFR/100 × carry_days/360 (+ storage × carry_days)',
    inputs: [{ id: 'LME_CASH' }, { id: 'US_FFR', tol: 5 }], params: ['carry_days'], optionalParams: ['lme_storage_usd_t_day'],
    f: ([c, r], p) => (c * r) / 100 * (p.carry_days / 360) + p.lme_storage_usd_t_day * p.carry_days,
    interp: () => 'سقف نظری کانتانگو؛ کانتانگوی نزدیک به این مقدار یعنی مازاد' },
  { id: 'X_CONTANGO_VS_CARRY', group: 'A', label: 'کانتانگو ÷ حمل کامل', unit: '%', formula: '(LME_3M − LME_CASH) / X_CARRY_FIN × 100',
    inputs: [{ id: 'X_C3' }, { id: 'X_CARRY_FIN', tol: 5 }], f: ([c3, carry]) => (carry > 0 ? (-c3 / carry) * 100 : NaN),
    interp: (v) => (v >= 80 ? 'نزدیک حمل کامل → مازاد' : v <= 0 ? 'بک‌وارِیشن → تنگی' : 'کانتانگوی جزئی → تعادل') },
  { id: 'X_CWR', group: 'A', label: 'نسبت وارانت ابطال‌شده (CWR)', unit: '%', formula: 'LME_CANCEL / LME_STOCK × 100', inputs: [{ id: 'LME_CANCEL' }, { id: 'LME_STOCK', tol: 0 }],
    f: ([c, s]) => (s > 0 ? (c / s) * 100 : NaN), interp: (v, st) => `${v >= 40 ? 'خروج سنگین بار از انبار' : 'خروج معمول'}${pctTxt(st)}` },
  { id: 'X_VIS_STOCK', group: 'A', label: 'موجودی قابل‌مشاهده LME+SHFE', unit: 't', formula: 'LME_STOCK + SHFE_STOCK', inputs: [{ id: 'LME_STOCK' }, { id: 'SHFE_STOCK', tol: 7 }],
    f: ([a, b]) => a + b, interp: (v, st) => `پوشش موجودی جهانی قابل‌مشاهده${pctTxt(st)}` },

  // ---------------- B. Shanghai vs London
  { id: 'X_SHFE_LME', group: 'B', label: 'نسبت SHFE/LME', unit: 'ratio', formula: 'SHFE_AL / (LME_3M × USDCNY)', inputs: [{ id: 'SHFE_AL' }, { id: 'LME_3M', tol: 3 }, { id: 'USDCNY', tol: 3 }],
    f: ([s, l, fx]) => s / (l * fx), interp: (v, st) => `هر دلار LME معادل ${v.toFixed(3)} دلار SHFE با مالیات${pctTxt(st)}` },
  { id: 'X_IMP_ARB', group: 'B', label: 'پنجرهٔ آربیتراژ واردات آلومینیوم', unit: 'CNY/t',
    formula: 'SHFE_AL − [(LME_CASH + YANGSHAN_PREM + al_import_freight) × USDCNY × (1+VAT) × (1+tariff) + port]',
    inputs: [{ id: 'SHFE_AL' }, { id: 'LME_CASH', tol: 3 }, { id: 'YANGSHAN_PREM', tol: 10 }, { id: 'USDCNY', tol: 3 }],
    params: ['cn_vat'], optionalParams: ['al_import_freight_usd_t', 'cn_tariff_al_import', 'cn_port_cost_al_cny_t'],
    f: ([s, l, ys, fx], p) => s - ((l + ys + p.al_import_freight_usd_t) * fx * (1 + p.cn_vat) * (1 + p.cn_tariff_al_import) + p.cn_port_cost_al_cny_t),
    interp: (v) => sgn(v, 'پنجرهٔ واردات باز: فلز به چین کشیده می‌شود (حمایت از LME)', 'پنجرهٔ واردات بسته') },
  { id: 'X_IMP_ARB_UB', group: 'B', label: 'آربیتراژ واردات (کران بالا، بدون پریمیوم/حمل/بندر)', unit: 'CNY/t',
    formula: 'SHFE_AL − LME_CASH × USDCNY × (1+VAT) × (1+tariff)', inputs: [{ id: 'SHFE_AL' }, { id: 'LME_CASH', tol: 3 }, { id: 'USDCNY', tol: 3 }],
    params: ['cn_vat'], optionalParams: ['cn_tariff_al_import'],
    f: ([s, l, fx], p) => s - l * fx * (1 + p.cn_vat) * (1 + p.cn_tariff_al_import),
    interp: (v) => (v < 0 ? 'حتی بدون پریمیوم و حمل، واردات زیان‌ده است → پنجره قطعاً بسته' : 'کران بالا مثبت؛ باز بودن واقعی به پریمیوم یانگشان بستگی دارد') },

  // ---------------- C. Alumina (trader core)
  { id: 'X_AO_BASIS', group: 'C', label: 'مبنای آلومینا (محاسباتی)', unit: 'CNY/t', formula: 'SMM_AO − SHFE_AO', inputs: [{ id: 'SMM_AO' }, { id: 'SHFE_AO', tol: 1 }],
    f: ([a, b]) => a - b, interp: (v) => sgn(v, 'اسپات بالاتر از آتی: تنگی فیزیکی', 'آتی بالاتر از اسپات: فراوانی فیزیکی') },
  { id: 'X_AO_CFR', group: 'C', label: 'آلومینای وارداتی CFR چین', unit: 'USD/t', formula: 'WA_FOB + AUS_FRT', inputs: [{ id: 'WA_FOB' }, { id: 'AUS_FRT', tol: 7 }],
    f: ([a, b]) => a + b, interp: () => 'هزینهٔ تحویل آلومینای استرالیا در بندر چین' },
  { id: 'X_AO_IMP_PARITY', group: 'C', label: 'برابری واردات آلومینا', unit: 'CNY/t', formula: 'X_AO_CFR × USDCNY × (1+VAT) × (1+tariff_ao) + port_ao',
    inputs: [{ id: 'X_AO_CFR' }, { id: 'USDCNY', tol: 3 }], params: ['cn_vat'], optionalParams: ['cn_tariff_ao_import', 'cn_port_cost_ao_cny_t'],
    f: ([cfr, fx], p) => cfr * fx * (1 + p.cn_vat) * (1 + p.cn_tariff_ao_import) + p.cn_port_cost_ao_cny_t, interp: () => 'قیمت معادل داخلی آلومینای وارداتی' },
  { id: 'X_AO_IMP_GAP', group: 'C', label: 'SMM_AO منهای برابری واردات', unit: 'CNY/t', formula: 'SMM_AO − X_AO_IMP_PARITY', inputs: [{ id: 'SMM_AO' }, { id: 'X_AO_IMP_PARITY', tol: 7 }],
    f: ([a, b]) => a - b, interp: (v) => sgn(v, 'قیمت داخلی بالاتر از واردات: پنجرهٔ واردات آلومینا باز (فشار نزولی بر چین)', 'واردات گران‌تر از داخل: بازار داخلی خودکفا/ارزان') },
  { id: 'X_AO_EXP_PARITY', group: 'C', label: 'برابری صادرات آلومینای چین (USD)', unit: 'USD/t', formula: 'SMM_AO / (1+VAT) / USDCNY', inputs: [{ id: 'SMM_AO' }, { id: 'USDCNY', tol: 3 }],
    params: ['cn_vat'], f: ([a, fx], p) => a / (1 + p.cn_vat) / fx, interp: () => 'قیمت دلاری آلومینای چین بدون VAT' },
  { id: 'X_AO_EXP_GAP', group: 'C', label: 'آلومینای چین منهای FOB استرالیا', unit: 'USD/t', formula: 'X_AO_EXP_PARITY − WA_FOB', inputs: [{ id: 'X_AO_EXP_PARITY' }, { id: 'WA_FOB', tol: 7 }],
    f: ([a, b]) => a - b, interp: (v) => sgn(v, 'آلومینای چین در بازار جهانی گران است', 'آلومینای چین در بازار جهانی ارزان است (مزیت خرید از چین)') },
  { id: 'X_AO_AL_RATIO', group: 'C', label: 'نسبت آلومینا به آلومینیوم (SMM)', unit: '%', formula: 'SMM_AO / SHFE_AL × 100', inputs: [{ id: 'SMM_AO' }, { id: 'SHFE_AL', tol: 1 }],
    f: ([a, b]) => (b > 0 ? (a / b) * 100 : NaN), interp: (v, st) => `سهم آلومینا از قیمت فلز${pctTxt(st)}` },
  { id: 'X_AO_AL_RATIO_SHFE', group: 'C', label: 'نسبت آلومینا به آلومینیوم (SHFE)', unit: '%', formula: 'SHFE_AO / SHFE_AL × 100', inputs: [{ id: 'SHFE_AO' }, { id: 'SHFE_AL', tol: 0 }],
    f: ([a, b]) => (b > 0 ? (a / b) * 100 : NaN), interp: (v, st) => `هم‌تاریخ از دو قرارداد SHFE${pctTxt(st)}` },

  // ---------------- D. Cost curve & margins
  { id: 'X_SMELT_AO_SHARE', group: 'D', label: 'سهم آلومینا از قیمت شمش (α·SHFE_AO/SHFE_AL)', unit: '%', formula: 'α × SHFE_AO / SHFE_AL × 100',
    inputs: [{ id: 'SHFE_AO' }, { id: 'SHFE_AL', tol: 0 }], params: ['smelt_ao_t_per_t'], f: ([a, b], p) => (p.smelt_ao_t_per_t * a / b) * 100,
    interp: (v, st) => `هرچه کمتر، حاشیهٔ ذوب‌گر چینی بازتر${pctTxt(st)}` },
  { id: 'X_SMELT_COST_CN', group: 'D', label: 'هزینهٔ نقدی ذوب چین', unit: 'CNY/t', formula: 'α·SMM_AO + β·CN_POWER + γ·ANODE_TENDER + other',
    inputs: [{ id: 'SMM_AO' }, { id: 'CN_POWER', tol: 45 }, { id: 'ANODE_TENDER', tol: 45 }], params: ['smelt_ao_t_per_t', 'smelt_kwh_per_t', 'smelt_anode_t_per_t', 'smelt_other_cny_t'],
    f: ([ao, pw, an], p) => p.smelt_ao_t_per_t * ao + p.smelt_kwh_per_t * pw + p.smelt_anode_t_per_t * an + p.smelt_other_cny_t, interp: () => 'هزینهٔ نقدی تخمینی (ضرایب از config)' },
  { id: 'X_SMELT_MARGIN_CN', group: 'D', label: 'حاشیهٔ ذوب‌گر چین', unit: 'CNY/t', formula: 'SHFE_AL − X_SMELT_COST_CN', inputs: [{ id: 'SHFE_AL' }, { id: 'X_SMELT_COST_CN', tol: 7 }],
    f: ([a, b]) => a - b, interp: (v) => sgn(v, 'ذوب سودده', 'ذوب زیان‌ده → ریسک کاهش تولید') },
  { id: 'X_REFINE_BAUX_CNY', group: 'D', label: 'جزء بوکسیت در هزینهٔ پالایش', unit: 'CNY/t', formula: 'δ × BAUX_CIF × USDCNY', inputs: [{ id: 'BAUX_CIF' }, { id: 'USDCNY', tol: 7 }],
    params: ['refine_baux_t_per_t'], f: ([b, fx], p) => p.refine_baux_t_per_t * b * fx, interp: () => 'فقط بوکسیت؛ سود سوزآور و انرژی جدا لازم است' },
  { id: 'X_REFINE_MARGIN_CN', group: 'D', label: 'حاشیهٔ پالایشگاه چین', unit: 'CNY/t', formula: 'SMM_AO − (X_REFINE_BAUX_CNY + caustic + energy + other)',
    inputs: [{ id: 'SMM_AO' }, { id: 'X_REFINE_BAUX_CNY', tol: 10 }, { id: 'CAUSTIC_SODA', tol: 10 }], params: ['refine_caustic_t_per_t', 'refine_energy_cny_t', 'refine_other_cny_t'],
    f: ([ao, bx, cs], p) => ao - (bx + p.refine_caustic_t_per_t * cs + p.refine_energy_cny_t + p.refine_other_cny_t),
    interp: (v) => sgn(v, 'پالایش سودده', 'پالایش زیان‌ده → کف قیمت آلومینا') },

  // ---------------- F. physical premiums & energy
  { id: 'X_ROT_DUTY', group: 'F', label: 'اثر عوارض روتردام (DUP−DP)', unit: 'USD/t', formula: 'ROT_DUP − ROT_DP', inputs: [{ id: 'ROT_DUP' }, { id: 'ROT_DP', tol: 10 }],
    f: ([a, b]) => a - b, interp: (v) => sgn(v, 'فلز گمرک‌نشده گران‌تر از گمرک‌شده (غیرعادی)', 'تفاوت ناشی از عوارض/تعرفه') },
  { id: 'X_MWP_USD', group: 'F', label: 'پریمیوم میدوست به دلار/تن', unit: 'USD/t', formula: 'MWP × 22.0462', inputs: [{ id: 'MWP' }],
    f: ([m]) => uscLbToUsdT(m), interp: (v, st) => `تنگی منطقه‌ای آمریکا${pctTxt(st)}` },
  { id: 'X_EUA_USD', group: 'F', label: 'کربن اروپا به دلار', unit: 'USD/t CO2', formula: 'EUA × EURUSD', inputs: [{ id: 'EUA' }, { id: 'EURUSD', tol: 3 }],
    f: ([e, fx]) => e * fx, interp: (v, st) => `فشار هزینه بر ذوب‌گران اروپایی${pctTxt(st)}` },

  // ---------------- H. Iran parity
  { id: 'X_IME_USD', group: 'H', label: 'شمش بورس کالا به دلار (نرخ مرکز مبادله)', unit: 'USD/t', formula: 'IME_AL × 1000 / IRR_CEX (هر دو تومان)',
    inputs: [{ id: 'IME_AL' }, { id: 'IRR_CEX', tol: 7 }], f: ([i, fx]) => (i * 1000) / fx, interp: () => 'برابری دلاری عرضهٔ بورس کالا' },
  { id: 'X_IME_PREM', group: 'H', label: 'پریمیوم/تخفیف بورس کالا نسبت به LME Cash', unit: 'USD/t', formula: 'X_IME_USD − LME_CASH', inputs: [{ id: 'X_IME_USD' }, { id: 'LME_CASH', tol: 7 }],
    f: ([a, b]) => a - b, interp: (v) => sgn(v, 'بورس کالا با پریمیوم معامله می‌شود', 'بورس کالا با تخفیف معامله می‌شود') },
  { id: 'X_FX_GAP', group: 'H', label: 'شکاف دلار آزاد/مرکز مبادله', unit: '%', formula: '(IRR_FREE / IRR_CEX − 1) × 100', inputs: [{ id: 'IRR_FREE' }, { id: 'IRR_CEX', tol: 2 }],
    f: ([a, b]) => (a / b - 1) * 100, interp: (v, st) => `ریسک ارزی داخلی${pctTxt(st)}` },
];

// ---------------------------------------------------------------------- series statistics (Phase 3.1)
export function seriesStats(h: Array<[string, number]>, cfg: AnalysisConfig): SeriesStats | null {
  if (!h.length) return null;
  const v = h.map((p) => p[1]);
  const last = v[v.length - 1];
  const W = cfg.windows;
  const positive = v.every((x) => x > 0);
  const chg = (k: number) => (v.length > k ? (positive ? (last / v[v.length - 1 - k] - 1) * 100 : last - v[v.length - 1 - k]) : null);
  const rets = positive ? logReturns(v) : diffs(v);
  const vol = positive ? realizedVol(rets, W.vol) : (() => { const w = rets.slice(-W.vol); return w.length >= 10 ? std(w) * Math.sqrt(252) : null; })();
  const yr = v.slice(-W.pct_days);
  const pct = yr.length >= 60 ? percentileRank(yr, last) : null;
  // regime: trend t-stat on 60d, vol percentile on 250d rolling 20d vol
  let regime: SeriesStats['regime'] = 'insufficient';
  let breakFlag = false;
  if (v.length >= 60) {
    const t = trendT(positive ? v.slice(-60).map(Math.log) : v.slice(-60));
    const vols: number[] = [];
    for (let i = W.vol; i <= rets.length; i += 5) {
      const w = rets.slice(i - W.vol, i).filter(isNum);
      if (w.length >= 10) vols.push(std(w));
    }
    const curV = std(rets.slice(-W.vol).filter(isNum));
    const vp = vols.length >= 10 ? percentileRank(vols, curV) : null;
    if (vp !== null && vp >= 85) regime = 'high-vol';
    else if (t !== null && t > 2.5) regime = 'trend-up';
    else if (t !== null && t < -2.5) regime = 'trend-down';
    else regime = 'range';
    // structural break proxy (P8): short-window vol vs long-window vol
    const sv = std(rets.slice(-W.break_short).filter(isNum));
    const lv = std(rets.slice(-W.break_long, -W.break_short).filter(isNum));
    breakFlag = isNum(sv) && isNum(lv) && lv > 0 && sv / lv >= W.break_vol_ratio;
  }
  const hi = Math.max(...yr.slice(0, -1));
  const lo = Math.min(...yr.slice(0, -1));
  const levelBreak = yr.length >= 60 ? (last > hi ? 'above-1y-high' : last < lo ? 'below-1y-low' : null) : null;
  return {
    n: v.length, last, d1: chg(1), d5: chg(5), d21: chg(21), z60: zLast(v, W.z_short), z250: zLast(v, W.z_long), pct1y: pct,
    vol20: vol, regime, breakFlag, levelBreak,
  };
}

// ---------------------------------------------------------------------- evaluator
export class SignalEngine {
  private params: Params;
  readonly results = new Map<string, SignalResult>();

  constructor(private da: DataAccess, private cfg: AnalysisConfig) {
    this.params = new Params(cfg);
  }

  private series(id: string): DailyPoint[] {
    const s = this.results.get(id);
    if (s) return s.history.map(([date, v]) => ({ date, v, src: 'CALC' }));
    return this.da.hist(id);
  }

  private latest(id: string): Traced | null {
    const s = this.results.get(id);
    if (s) return s.value;
    return this.da.val(id);
  }

  run(defs: SigDef[] = SIGNALS): Map<string, SignalResult> {
    for (const d of defs) this.results.set(d.id, this.evalOne(d));
    return this.results;
  }

  evalOne(d: SigDef): SignalResult {
    const missing: Missing[] = [];
    const p: Record<string, number> = {};
    const usedParams: string[] = [];
    for (const k of d.params || []) {
      const pv = this.params.get(k);
      if (pv.v === null) missing.push({ id: k, reason: 'پارامتر لازم در config تعریف/تأیید نشده' });
      else { p[k] = pv.v; usedParams.push(k); }
    }
    const partial: string[] = [];
    for (const k of d.optionalParams || []) {
      const pv = this.params.get(k);
      if (pv.v === null) { p[k] = 0; partial.push(k); } else { p[k] = pv.v; usedParams.push(k); }
    }
    const latest = d.inputs.map((i) => this.latest(i.id));
    latest.forEach((t, k) => { if (!t) missing.push({ id: d.inputs[k].id, reason: 'داده ندارد' }); });
    const base: SignalResult = { id: d.id, group: d.group, label: d.label, unit: d.unit, formula: d.formula, value: null, missing, history: [], stats: null, interp: '' };
    if (missing.length) return base;

    // history on aligned trading dates
    const anchor = this.series(d.inputs[0].id);
    const rows = alignOn(anchor, d.inputs.slice(1).map((i) => ({ s: this.series(i.id), tol: i.tol ?? 0 })));
    const hist: Array<[string, number]> = [];
    for (const r of rows) {
      const x = d.f(r.vals, p);
      if (Number.isFinite(x)) hist.push([r.date, x]);
    }
    base.history = hist;

    const inputs = latest as Traced[];
    const tsMs = inputs.map((t) => Date.parse(t.ts));
    let value: number;
    let ts: string;
    let fresh = worstFreshness(inputs.map((t) => t.fresh));
    const maxTol = Math.max(1, ...d.inputs.map((i) => i.tol ?? 0));
    const gapDays = (Math.max(...tsMs) - Math.min(...tsMs)) / 864e5;
    let alignNote = '';
    if (hist.length) {
      // P3: report the latest SAME-DATE value, never a mix of dates
      const [hd, hv] = hist[hist.length - 1];
      value = hv;
      ts = `${hd}T16:00:00Z`;
      const newest = new Date(Math.max(...tsMs)).toISOString().slice(0, 10);
      if (newest > hd) alignNote = `ورودی جدیدتر (${newest}) هنوز هم‌تاریخ ندارد`;
      const ageDays = (this.da.nowMs() - Date.parse(ts)) / 864e5;
      if (ageDays > (this.cfg.freshness_days.d ?? 4) && !['SNAP', 'SIM'].includes(fresh)) fresh = 'STALE';
    } else {
      value = d.f(inputs.map((t) => t.v), p);
      ts = new Date(Math.min(...tsMs)).toISOString();
      if (gapDays > maxTol + 0.5) fresh = 'MIS';
    }
    if (!Number.isFinite(value)) {
      missing.push({ id: d.id, reason: 'نتیجهٔ نامعتبر (تقسیم بر صفر یا NaN)' });
      return base;
    }
    for (const k of partial) missing.push({ id: k, reason: 'پارامتر اختیاری تعریف نشده؛ صفر فرض شد → نتیجه «جزئی» است' });
    const w = Math.min(...inputs.map((t) => t.w)) * (fresh === 'MIS' ? (this.cfg.quality_weights.MIS ?? 0.2) : 1);
    const st = seriesStats(hist, this.cfg);
    base.value = {
      id: d.id, v: value, unit: d.unit, ts, src: 'CALC', fresh, w, label: 'inference', formula: d.formula,
      inputs, note: [usedParams.length ? `params: ${usedParams.join(', ')}` : '', partial.length ? `partial: ${partial.join(', ')}` : '', alignNote].filter(Boolean).join(' · ') || undefined,
    };
    base.stats = st;
    base.interp = d.interp(value, st);
    return base;
  }
}
