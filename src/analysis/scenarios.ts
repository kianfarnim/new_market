// Phase 4.3 + 4.6 — scenarios (probabilities from the conditional ensemble MC, bands from unconditional vol),
// falsification rules (P6, auto-registered as alerts) and the confidence score.

import type { AnalysisConfig } from './config.ts';
import type { McResult } from './forecast/ensemble.ts';
import { q3 } from './forecast/ensemble.ts';
import { isNum, logReturns, quantile, std } from './stats.ts';
import type { ConfidenceResult, DailyPoint, Quantiles, SignalResult } from './types.ts';

export interface Rule {
  id: string; // instrument or signal id
  op: '<' | '>' | 'xa' | 'xb';
  x: number;
  why: string; // provenance of the threshold
}

export interface Scenario {
  key: 'tail-down' | 'bear' | 'base' | 'bull' | 'tail-up';
  name: string;
  band: [number, number]; // log-return band in units of long-run sigma
  probability: number;
  ranges: Record<string, Quantiles | null>;
  mechanism: string;
  triggers: Rule[];
  invalidation: Rule[];
}

const pctl = (h: Array<[string, number]>, p: number) => (h.length >= 60 ? quantile(h.slice(-250).map((x) => x[1]), p) : NaN);

export function buildScenarios(
  mc: McResult, h: number, lmeId: string, lmeSeries: DailyPoint[], sig: Map<string, SignalResult>, cfg: AnalysisConfig,
  marginOf: (lme: number, ao: number, fx: number) => number,
): { lrSigma: number; scenarios: Scenario[] } | null {
  const li = mc.ids.indexOf(lmeId);
  const ai = mc.ids.length > 1 ? 1 : -1; // alumina (buy reference) is asset #2 by convention
  const fi = mc.ids.indexOf('USDCNY');
  if (li < 0) return null;
  const r = logReturns(lmeSeries.map((p) => p.v)).slice(-250).filter(isNum);
  if (r.length < 60) return null;
  const lr = std(r) * Math.sqrt(h);
  const spot = lmeSeries[lmeSeries.length - 1].v;
  const L = mc.terminal(li, h);
  const A = ai >= 0 ? mc.terminal(ai, h) : null;
  const F = fi >= 0 ? mc.terminal(fi, h) : null;
  const { inner, outer } = cfg.scenario_sigma_bands;
  const defs: Array<[Scenario['key'], string, number, number]> = [
    ['tail-down', 'دُم نزولی', -Infinity, -outer], ['bear', 'نزولی', -outer, -inner], ['base', 'پایه', -inner, inner], ['bull', 'صعودی', inner, outer], ['tail-up', 'دُم صعودی', outer, Infinity],
  ];
  const c3 = sig.get('X_C3');
  const c3p50 = c3 ? pctl(c3.history, 0.5) : NaN;
  const c3p80 = c3 ? pctl(c3.history, 0.8) : NaN;
  const c3max = c3 && c3.history.length ? Math.max(...c3.history.slice(-250).map((x) => x[1])) : NaN;
  const up1 = spot * Math.exp(inner * lr);
  const dn1 = spot * Math.exp(-inner * lr);
  const up2 = spot * Math.exp(outer * lr);
  const dn2 = spot * Math.exp(-outer * lr);
  const sp = `spot ${lmeId}=${spot.toFixed(1)} و σ بلندمدت ${h}روزه=${(lr * 100).toFixed(1)}٪`;
  const meta: Record<Scenario['key'], { mech: string; trig: Rule[]; inv: Rule[] }> = {
    'tail-down': {
      mech: 'فروپاشی سریع اسکوئیز + شوک تقاضا/دلار: تحویل برندهای جدید و آزادسازی موجودی، همراه با تقویت دلار',
      trig: isNum(c3p50) ? [{ id: 'X_C3', op: '<', x: 0, why: 'بک‌وارِیشن به کانتانگو برگردد' }, { id: lmeId, op: 'xb', x: dn2, why: `−${outer}σ از ${sp}` }] : [],
      inv: [{ id: lmeId, op: 'xa', x: dn1, why: `بازگشت به بالای −${inner}σ` }],
    },
    bear: {
      mech: 'آرام‌شدن اسکوئیز LME (مداخلهٔ بورس، ورود فلز جدید به انبار) → افت بک‌وارِیشن و فشار نزولی بر Cash',
      trig: isNum(c3p50) ? [{ id: 'X_C3', op: '<', x: c3p50, why: `زیر میانهٔ یک‌سالهٔ X_C3 (${c3p50.toFixed(1)})` }] : [],
      inv: [{ id: lmeId, op: 'xa', x: up1, why: `عبور به بالای +${inner}σ از ${sp}` }],
    },
    base: {
      mech: 'نوسان در محدوده: تنگی نزدیک ادامه دارد اما با مداخلات LME و بازیابی عرضه مهار می‌شود',
      trig: [],
      inv: [{ id: lmeId, op: 'xa', x: up1, why: `خروج از باند ±${inner}σ (${sp})` }, { id: lmeId, op: 'xb', x: dn1, why: `خروج از باند ±${inner}σ (${sp})` }],
    },
    bull: {
      mech: 'ادامهٔ تنگی فیزیکی: موجودی LME نزولی، ابطال وارانت بالا و بک‌وارِیشن پایدار → انتقال تنگی به 3M',
      trig: isNum(c3p80) ? [{ id: 'X_C3', op: '>', x: c3p80, why: `بالای صدک ۸۰ یک‌سالهٔ X_C3 (${c3p80.toFixed(1)})` }] : [],
      inv: isNum(c3p50) ? [{ id: 'X_C3', op: 'xb', x: c3p50, why: `عبور X_C3 به زیر میانهٔ یک‌ساله (${c3p50.toFixed(1)})` }] : [],
    },
    'tail-up': {
      mech: 'اسکوئیز بی‌نظم: بک‌وارِیشن فراتر از بیشینهٔ یک‌ساله و اختلال عرضه (تحریم/خاموشی)',
      trig: isNum(c3max) ? [{ id: 'X_C3', op: '>', x: c3max, why: `فراتر از بیشینهٔ یک‌سالهٔ X_C3 (${c3max.toFixed(1)})` }, { id: lmeId, op: 'xa', x: up2, why: `+${outer}σ` }] : [],
      inv: [{ id: lmeId, op: 'xb', x: up1, why: `بازگشت به زیر +${inner}σ` }],
    },
  };
  const scen: Scenario[] = defs.map(([key, name, lo, hi]) => {
    const idx: number[] = [];
    L.forEach((v, i) => { const x = Math.log(v / spot) / lr; if (x >= lo && x < hi) idx.push(i); });
    const pick = (arr: number[] | null) => (arr && idx.length >= 30 ? q3(idx.map((i) => arr[i])) : null);
    const margins = A && F ? idx.map((i) => marginOf(L[i], A[i], F[i])) : null;
    return {
      key, name, band: [lo, hi], probability: idx.length / L.length,
      ranges: { [lmeId]: pick(L), [ai >= 0 ? mc.ids[ai] : 'AO']: pick(A), MARGIN: margins && margins.length >= 30 ? q3(margins) : null },
      mechanism: meta[key].mech, triggers: meta[key].trig, invalidation: meta[key].inv,
    };
  });
  return { lrSigma: lr, scenarios: scen };
}

export function evalRule(r: Rule, v: number, prev: number | undefined): boolean {
  if (r.op === '>') return v > r.x;
  if (r.op === '<') return v < r.x;
  if (r.op === 'xa') return prev !== undefined && prev <= r.x && v > r.x;
  return prev !== undefined && prev >= r.x && v < r.x;
}

// ---------------------------------------------------------------------- confidence (Phase 4.6)
export function confidence(
  cfg: AnalysisConfig,
  inp: { quality: number; disagreement: number; regimeStable: boolean; breakFlag: boolean; skill: number | null; nObs: number; nLayers: number },
): ConfidenceResult {
  const w = cfg.confidence_weights;
  const reasons: string[] = [];
  // data quality × history depth (≥ 500 daily observations for full credit)
  const depth = Math.min(1, inp.nObs / 500);
  const quality = Math.max(0, Math.min(1, inp.quality)) * depth;
  if (inp.quality < 0.8) reasons.push(`کیفیت دادهٔ ورودی ${(inp.quality * 100).toFixed(0)}٪`);
  // a single layer cannot cross-check itself → agreement is capped at 0.5
  const agreement = inp.nLayers <= 1 ? 0.5 : Math.max(0, 1 - Math.min(1, inp.disagreement));
  if (inp.nLayers <= 1) reasons.push('فقط یک لایهٔ مدل (بدون اعتبارسنجی متقابل)');
  else if (agreement < 0.7) reasons.push('واگرایی بین لایه‌های مدل');
  let regime = inp.regimeStable ? 1 : 0.5;
  if (inp.breakFlag) { regime *= 0.5; reasons.push('نشانهٔ شکست ساختاری/جهش نوسان (P8)'); }
  if (!inp.regimeStable) reasons.push('تغییر رژیم اخیر');
  // skill vs random walk: 0 → 0.4, +0.1 → 0.7, ≤ −0.13 → 0
  const skill = inp.skill === null ? 0.3 : Math.max(0, Math.min(1, 0.4 + 3 * inp.skill));
  if (inp.skill === null) reasons.push('سابقهٔ بک‌تست کافی نیست');
  else if (inp.skill <= 0) reasons.push('مدل در بک‌تست از گام تصادفی بهتر نبوده است');
  if (inp.nObs < 250) reasons.push(`تاریخچهٔ کوتاه (${inp.nObs} روز)`);
  const score = w.quality * quality + w.agreement * agreement + w.regime * regime + w.skill * skill;
  let level: ConfidenceResult['level'] = score >= cfg.confidence_cuts.high ? 'بالا' : score >= cfg.confidence_cuts.medium ? 'متوسط' : 'پایین';
  // gate (P8): "high" requires demonstrated skill AND at least two independent layers
  if (level === 'بالا' && (inp.skill === null || inp.skill <= 0.05 || inp.nLayers <= 1)) { level = 'متوسط'; reasons.push('سطح «بالا» مشروط به مهارت اثبات‌شده و دست‌کم دو لایه است'); }
  return { score, level, parts: { quality, agreement, regime, skill }, reasons };
}
