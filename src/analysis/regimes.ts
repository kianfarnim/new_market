// Phase 3.2 — market-segment regime labels. Rules use data-derived statistics (z-scores, percentiles, signs);
// no fixed price thresholds. Each label carries its evidence so it is auditable.

import type { DataAccess } from './data-access.ts';
import { seriesStats } from './signals.ts';
import type { AnalysisConfig } from './config.ts';
import type { SeriesStats, SignalResult } from './types.ts';

export interface Regime {
  segment: string;
  label: string;
  score: number;
  evidence: string[];
  confidence: 'بالا' | 'متوسط' | 'پایین';
}

function stOf(da: DataAccess, cfg: AnalysisConfig, id: string): SeriesStats | null {
  const h = da.hist(id).map((p) => [p.date, p.v] as [string, number]);
  return seriesStats(h, cfg);
}

const f1 = (x: number | null | undefined, d = 1) => (typeof x === 'number' && Number.isFinite(x) ? x.toFixed(d) : '—');

export function computeRegimes(da: DataAccess, cfg: AnalysisConfig, sig: Map<string, SignalResult>): Regime[] {
  const out: Regime[] = [];

  // ---- LME structure
  {
    const ev: string[] = [];
    let s = 0;
    let n = 0;
    const c3 = sig.get('X_C3');
    if (c3?.value) {
      n++;
      ev.push(`X_C3=${f1(c3.value.v)} USD/t (${c3.value.ts.slice(0, 10)}), صدک یک‌ساله ${f1(c3.stats?.pct1y, 0)}`);
      s += c3.value.v > 0 ? 1 : -1;
      if ((c3.stats?.pct1y ?? 50) >= 80) s += 1;
      if ((c3.stats?.pct1y ?? 50) <= 20) s -= 1;
    }
    const cvc = sig.get('X_CONTANGO_VS_CARRY');
    if (cvc?.value) { n++; ev.push(`کانتانگو/حمل=${f1(cvc.value.v)}%`); if (cvc.value.v >= 80) s -= 2; }
    const cwr = sig.get('X_CWR');
    if (cwr?.value && cwr.value.fresh !== 'MIS') { n++; ev.push(`CWR=${f1(cwr.value.v)}%`); if ((cwr.stats?.pct1y ?? 50) >= 80) s += 0.5; }
    const stk = stOf(da, cfg, 'LME_STOCK');
    if (stk && stk.d21 !== null) { n++; ev.push(`LME_STOCK Δ21روز=${f1(stk.d21)}%`); s += stk.d21 < 0 ? 0.5 : -0.5; }
    out.push({ segment: 'ساختار LME', label: n === 0 ? 'نامعین' : s >= 1.5 ? 'تنگ' : s <= -1 ? 'مازاد' : 'متعادل', score: s, evidence: ev, confidence: n >= 3 ? 'بالا' : n === 2 ? 'متوسط' : 'پایین' });
  }

  // ---- China alumina
  {
    const ev: string[] = [];
    let s = 0;
    let n = 0;
    const ao = stOf(da, cfg, 'SHFE_AO');
    if (ao && ao.z60 !== null) { n++; ev.push(`SHFE_AO z60=${f1(ao.z60, 2)}، Δ21=${f1(ao.d21)}%`); s += ao.z60 > 1 ? 1 : ao.z60 < -1 ? -1 : 0; }
    const w = stOf(da, cfg, 'AO_WARRANT');
    if (w && w.d21 !== null) { n++; ev.push(`AO_WARRANT Δ21=${f1(w.d21)}%`); s += w.d21 < 0 ? 0.5 : -0.5; }
    const b = sig.get('X_AO_BASIS');
    if (b?.value && b.value.fresh !== 'MIS') { n++; ev.push(`مبنا=${f1(b.value.v)} CNY/t`); s += b.value.v > 0 ? 0.5 : -0.5; }
    const cs = stOf(da, cfg, 'CN_AO_STOCK');
    if (cs && cs.d21 !== null) { n++; ev.push(`CN_AO_STOCK Δ21=${f1(cs.d21)}%`); s += cs.d21 < 0 ? 0.5 : -0.5; }
    const r = sig.get('X_AO_AL_RATIO_SHFE');
    if (r?.stats?.pct1y !== null && r?.stats?.pct1y !== undefined) ev.push(`AO/AL (SHFE) صدک ${f1(r.stats.pct1y, 0)}`);
    out.push({ segment: 'آلومینای چین', label: n === 0 ? 'نامعین' : s >= 1 ? 'کمبود' : s <= -1 ? 'مازاد' : 'تعادل', score: s, evidence: ev, confidence: n >= 3 ? 'بالا' : n === 2 ? 'متوسط' : 'پایین' });
  }

  // ---- import arbitrage
  {
    const full = sig.get('X_IMP_ARB');
    const ub = sig.get('X_IMP_ARB_UB');
    if (full?.value) {
      out.push({ segment: 'آربیتراژ واردات چین', label: full.value.v > 0 ? 'پنجره باز' : 'پنجره بسته', score: full.value.v, evidence: [`X_IMP_ARB=${f1(full.value.v, 0)} CNY/t`], confidence: 'متوسط' });
    } else if (ub?.value) {
      const closed = ub.value.v < 0;
      out.push({ segment: 'آربیتراژ واردات چین', label: closed ? 'پنجره بسته' : 'نامعین (پریمیوم یانگشان لازم است)', score: ub.value.v,
        evidence: [`کران بالا X_IMP_ARB_UB=${f1(ub.value.v, 0)} CNY/t (${ub.value.ts.slice(0, 10)})`], confidence: closed ? 'بالا' : 'پایین' });
    } else out.push({ segment: 'آربیتراژ واردات چین', label: 'نامعین', score: 0, evidence: ['داده کافی نیست'], confidence: 'پایین' });
  }

  // ---- macro
  {
    const ev: string[] = [];
    let s = 0;
    let n = 0;
    const dxy = stOf(da, cfg, 'DXY');
    if (dxy && dxy.z60 !== null) { n++; ev.push(`DXY z60=${f1(dxy.z60, 2)}، Δ21=${f1(dxy.d21)}%`); s -= dxy.z60 > 1 ? 1 : dxy.z60 < -1 ? -1 : 0; }
    const br = stOf(da, cfg, 'BRENT');
    if (br && br.d21 !== null) { n++; ev.push(`BRENT Δ21=${f1(br.d21)}%`); }
    const eq = stOf(da, cfg, 'EQ_AA');
    if (eq && eq.d21 !== null) { n++; ev.push(`EQ_AA Δ21=${f1(eq.d21)}%`); s += eq.d21 > 0 ? 0.5 : -0.5; }
    const ust = stOf(da, cfg, 'UST10');
    if (ust && ust.d21 !== null) { n++; ev.push(`UST10 Δ21=${f1(ust.d21, 2)}`); s -= ust.d21 > 0 ? 0.5 : -0.5; }
    out.push({ segment: 'کلان', label: n === 0 ? 'نامعین' : s >= 0.5 ? 'risk-on' : s <= -0.5 ? 'risk-off' : 'خنثی', score: s, evidence: ev, confidence: n >= 3 ? 'متوسط' : 'پایین' });
  }
  return out;
}
