// Phase 2.E — trader KPI: conversion spread (sell on LME QP, buy alumina FOB China in USD), sensitivities,
// basis/FX/QP risk. Purchase-price models (decision 2026-12-14: FOB China, USD — fixed number or broker formula):
//   series  : a USD series (AO_FOB_CN via drop/manual); a CNY series is converted ex-VAT at same-date USDCNY
//   fixed   : trader.buy_fob.fixed_usd_t (contract price)
//   formula : FOB = mult × ref + add_usd_t, ref = any USD instrument/signal (WA_FOB, X_AO_EXP_PARITY, LME_3M …)
//   proxy   : series missing → fallback (SHFE_AO ÷ (1+VAT) ÷ USDCNY) flagged as export-parity proxy (basis risk)

import type { AnalysisConfig } from './config.ts';
import { Params } from './config.ts';
import type { DataAccess } from './data-access.ts';
import { SIGNALS, SignalEngine } from './signals.ts';
import { isNum, logReturns, pearson, std } from './stats.ts';
import type { Missing, SignalResult, Traced } from './types.ts';

export interface BuyModel {
  mode: 'series' | 'fixed' | 'formula' | 'proxy';
  ref: string | null;
  refIsSignal: boolean;
  toUsd: 'none' | 'cny_exvat';
  mult: number;
  add: number;
  fixed: number | null;
  desc: string;
}

const aoUsdFin = (ao: number, frt: number | null) => ao + (frt ?? 0);

export function buyPriceUsd(m: BuyModel, ref: number, fx: number, vat: number): number {
  if (m.mode === 'fixed') return m.fixed as number;
  const base = m.toUsd === 'cny_exvat' ? ref / (1 + vat) / fx : ref;
  return m.mult * base + m.add;
}

export interface SpreadDecomp { days: number; from: string; to: string; buyRef: string; dLme: number; dAoPrice: number; dFx: number; total: number }

export interface TraderMargin {
  ok: boolean;
  missing: Missing[];
  partial: string[];
  sellRef: string;
  buyRef: string;
  buyModel: BuyModel | null;
  qp: { sell: string; buy: string };
  alpha: number | null;
  sellPrice: number | null;
  aluminaUsd: number | null; // FOB USD/t alumina
  aluminaDelivered: number | null;
  grossSpread: number | null;
  costs: Record<string, number | null>;
  netSpread: number | null;
  greeks: { lme1pct: number; lme1pctNet: number | null; ao1pct: number; usdcny1pct: number; freight10: number } | null;
  risk: { corr60: number | null; volSellAnn: number | null; volBuyAnn: number | null; qpMismatchUsd: number | null; fxRiskUsd: number | null; spreadVol21: number | null } | null;
  inputs: Traced[];
  history: Array<[string, number]>;
  decomp: SpreadDecomp[];
  financeRatePct: number | null;
}

type SigFn = () => Map<string, SignalResult>;

function resolveBuy(da: DataAccess, cfg: AnalysisConfig, sig: SigFn, missing: Missing[], partial: string[]): { model: BuyModel | null; buy: Traced | null } {
  const T = cfg.trader;
  const fob = T.buy_fob || {};
  const mode = fob.mode || 'series';
  const valOf = (id: string) => (id.startsWith('X_') ? sig().get(id)?.value ?? null : da.val(id));
  if (mode === 'fixed') {
    const v = fob.fixed_usd_t;
    if (!isNum(v)) { missing.push({ id: 'trader.buy_fob.fixed_usd_t', reason: 'قیمت FOB ثابت قرارداد تعریف نشده' }); return { model: null, buy: null }; }
    return {
      model: { mode: 'fixed', ref: null, refIsSignal: false, toUsd: 'none', mult: 1, add: 0, fixed: v, desc: 'FOB ثابت قرارداد (USD/t)' },
      buy: { id: 'AO_FOB_FIXED', v, unit: 'USD/t', ts: new Date(da.nowMs()).toISOString(), src: 'CONFIG', fresh: 'MAN', w: cfg.quality_weights.MAN ?? 0.8, label: 'assumption' },
    };
  }
  if (mode === 'formula') {
    const f = fob.formula || {};
    if (!f.ref || !isNum(f.mult)) { missing.push({ id: 'trader.buy_fob.formula', reason: 'مرجع (ref) و ضریب (mult) فرمول کارگزار تعریف نشده' }); return { model: null, buy: null }; }
    const r = valOf(f.ref);
    if (!r) { missing.push({ id: f.ref, reason: 'مرجع فرمول داده ندارد' }); return { model: null, buy: null }; }
    if (!/USD/.test(r.unit)) { missing.push({ id: f.ref, reason: 'مرجع فرمول باید دلاری باشد' }); return { model: null, buy: null }; }
    const add = isNum(f.add_usd_t) ? f.add_usd_t : 0;
    if (!isNum(f.add_usd_t)) partial.push('جزء ثابت فرمول کارگزار (add_usd_t) تعریف نشده؛ صفر فرض شد');
    return { model: { mode: 'formula', ref: f.ref, refIsSignal: f.ref.startsWith('X_'), toUsd: 'none', mult: f.mult, add, fixed: null, desc: `mult × ${f.ref} + add` }, buy: r };
  }
  let ref = T.buy_ref;
  let buy = da.val(ref);
  let proxy = false;
  const minW = (cfg.quality_weights.EOD ?? 1) * 0.6;
  if ((!buy || buy.w < minW) && T.buy_ref_fallback) {
    const fb = da.val(T.buy_ref_fallback);
    if (fb && (!buy || fb.w > buy.w)) { buy = fb; ref = T.buy_ref_fallback; proxy = true; }
  }
  if (!buy) { missing.push({ id: T.buy_ref, reason: 'داده ندارد' }); return { model: null, buy: null }; }
  const usd = /USD/.test(buy.unit);
  if (proxy) partial.push(`${T.buy_ref} داده یا کیفیت کافی نداشت؛ ${ref} بهعنوان جانشین (proxy) استفاده شد — ریسک مبنا${usd ? '' : '؛ [فرض] برابری صادراتی = قیمت داخلی ÷ (۱+VAT) ÷ USDCNY'}`);
  return { model: { mode: proxy ? 'proxy' : 'series', ref, refIsSignal: false, toUsd: usd ? 'none' : 'cny_exvat', mult: 1, add: 0, fixed: null, desc: usd ? `${ref} (USD/t)` : `${ref} / (1+VAT) / USDCNY` }, buy };
}

export function traderMargin(da: DataAccess, cfg: AnalysisConfig, overrides: Record<string, number> = {}): TraderMargin {
  const T = cfg.trader;
  const P = new Params(cfg);
  const missing: Missing[] = [];
  const partial: string[] = [];
  const num = (k: string, v: number | null | undefined) => (isNum(overrides[k]) ? overrides[k] : v ?? null);
  const alpha = num('alpha', P.get('smelt_ao_t_per_t').v);
  const vat = num('vat', P.get('cn_vat').v);
  let sigs: Map<string, SignalResult> | null = null;
  const sig: SigFn = () => (sigs ||= new SignalEngine(da, cfg).run(SIGNALS));
  const sell = da.val(T.sell_ref);
  if (!sell) missing.push({ id: T.sell_ref, reason: 'داده ندارد' });
  if (alpha === null) missing.push({ id: 'smelt_ao_t_per_t', reason: 'پارامتر لازم' });
  const { model, buy } = resolveBuy(da, cfg, sig, missing, partial);
  const needFx = model?.toUsd === 'cny_exvat';
  const fx = da.val('USDCNY');
  if (needFx && !fx) missing.push({ id: 'USDCNY', reason: 'داده ندارد' });
  if (needFx && vat === null) missing.push({ id: 'cn_vat', reason: 'پارامتر لازم (فقط برای تبدیل قیمت یوانی)' });
  const res: TraderMargin = {
    ok: false, missing, partial, sellRef: T.sell_ref, buyRef: model ? (model.mode === 'fixed' ? 'AO_FOB_FIXED' : (model.ref as string)) : T.buy_ref, buyModel: model,
    qp: { sell: T.sell_qp, buy: T.buy_qp }, alpha, sellPrice: null, aluminaUsd: null, aluminaDelivered: null, grossSpread: null, costs: {}, netSpread: null,
    greeks: null, risk: null, inputs: [sell, buy, needFx ? fx : null].filter(Boolean) as Traced[], history: [], decomp: [], financeRatePct: null,
  };
  if (missing.length || !sell || !model || !buy || alpha === null) return res;
  const V = vat ?? 0;
  const FX = fx?.v ?? NaN;

  // sell price for the QP: M+1 average ≈ forward at mid of next month (log-interpolated cash→3M) — else spot mark
  const c3 = da.val('LME_3M');
  let sellPrice = isNum(overrides.sell) ? overrides.sell : sell.v;
  if (!isNum(overrides.sell) && T.sell_qp === 'M+1_avg' && c3 && Math.abs(Date.parse(c3.ts) - Date.parse(sell.ts)) < 3 * 864e5) {
    const now = new Date(da.nowMs());
    const mid = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 15);
    const w = Math.min(1, Math.max(0, ((mid - now.getTime()) / 864e5) * (252 / 365)) / 63);
    sellPrice = Math.exp(Math.log(sell.v) * (1 - w) + Math.log(c3.v) * w);
  }
  const aoUsd = isNum(overrides.ao_usd) ? overrides.ao_usd : buyPriceUsd(model, buy.v, FX, V);
  const frt = num('alumina_freight_usd_t', T.alumina_freight_usd_t);
  if (frt === null) partial.push('alumina_freight_usd_t تعریف نشده (۰ فرض شد)');
  const delivered = aoUsd + (frt ?? 0);
  const gross = sellPrice - alpha * delivered;
  const finDays = num('finance_days', T.finance_days);
  const finSpread = num('finance_spread_pct', T.finance_spread_pct);
  const fixedRate = num('finance_rate_pct', T.finance_rate?.fixed_pct);
  let rate: number | null = null;
  if (T.finance_rate?.mode === 'fixed' || isNum(overrides.finance_rate_pct)) {
    rate = fixedRate;
    if (rate === null) partial.push('نرخ ثابت تأمین مالی (finance_rate.fixed_pct) تعریف نشده');
  } else {
    const ffr = da.val('US_FFR');
    if (ffr) { rate = ffr.v + (finSpread ?? 0); res.inputs.push(ffr); if (finSpread === null) partial.push('حاشیهٔ بانک (finance_spread_pct) تعریف نشده؛ نرخ = EFFR'); }
    else partial.push('US_FFR داده ندارد؛ هزینهٔ مالی شناور قابل محاسبه نیست');
  }
  // financing base = value of the alumina paid upfront (α × delivered alumina), not the metal sale value
  const finance = rate !== null && finDays !== null ? alpha * (aoUsdFin(aoUsd, frt)) * (rate / 100) * (finDays / 360) : null;
  res.financeRatePct = rate;
  const costs: Record<string, number | null> = {
    tolling: num('tolling_fee_usd_t', T.tolling_fee_usd_t),
    logistics: num('logistics_usd_t_al', T.logistics_usd_t_al),
    finance,
    hedge: num('hedge_cost_usd_t', T.hedge_cost_usd_t),
  };
  for (const [k, v] of Object.entries(costs)) if (v === null) partial.push(`هزینهٔ ${k} نامعلوم (از سود خالص کسر نشد)`);
  const net = gross - Object.values(costs).reduce<number>((s, v) => s + (v ?? 0), 0);
  // formula tied to an LME price → part of the LME exposure is naturally offset
  const lmeLinked = model.mode === 'formula' && !!model.ref && model.ref.startsWith('LME_');
  Object.assign(res, {
    ok: true, sellPrice, aluminaUsd: aoUsd, aluminaDelivered: delivered, grossSpread: gross, costs, netSpread: net,
    greeks: {
      lme1pct: 0.01 * sellPrice,
      lme1pctNet: lmeLinked ? 0.01 * sellPrice - alpha * 0.01 * (aoUsd - model.add) : null,
      ao1pct: -alpha * 0.01 * aoUsd,
      usdcny1pct: needFx ? alpha * (aoUsd - model.add) * (1 - 1 / 1.01) : 0,
      freight10: -alpha * 10,
    },
  });

  // ---- same-date history, risk and exact decomposition
  const needRef = model.mode !== 'fixed';
  const refHist = !needRef ? [] : model.refIsSignal ? (sig().get(model.ref as string)?.history.map(([date, v]) => ({ date, v })) ?? []) : da.hist(model.ref as string);
  const mb = new Map(refHist.map((p) => [p.date, p.v]));
  const mf = new Map(da.hist('USDCNY').map((p) => [p.date, p.v]));
  const rows: Array<[string, number, number, number]> = [];
  for (const p of da.hist(T.sell_ref)) {
    const r = needRef ? mb.get(p.date) : NaN;
    const f = mf.get(p.date) ?? NaN;
    if (needRef && !isNum(r)) continue;
    if (needFx && !isNum(f)) continue;
    rows.push([p.date, p.v, r as number, f]);
  }
  const price = (r: number, f: number) => buyPriceUsd(model, r, f, V);
  res.history = rows.map((r) => [r[0], r[1] - alpha * (price(r[2], r[3]) + (frt ?? 0))]);
  if (rows.length >= 60) {
    const w = rows.slice(-61);
    const rs = logReturns(w.map((r) => r[1]));
    const rb = logReturns(w.map((r) => price(r[2], r[3])));
    const all = rows.slice(-250);
    const chg21 = (a: number[]) => { const o: number[] = []; for (let i = 21; i < a.length; i++) o.push(a[i] - a[i - 21]); return o; };
    const fxPath = needFx ? all.map((r) => alpha * price(buy.v, r[3])) : [];
    res.risk = {
      corr60: model.mode === 'fixed' ? null : pearson(rs, rb),
      volSellAnn: std(rs) * Math.sqrt(252) * 100,
      volBuyAnn: std(rb) * Math.sqrt(252) * 100,
      qpMismatchUsd: std(chg21(all.map((r) => r[1]))),
      fxRiskUsd: needFx ? (fxPath.length > 30 ? std(chg21(fxPath)) : null) : 0,
      spreadVol21: std(chg21(res.history.slice(-250).map((r) => r[1]))),
    };
  }
  for (const days of [5, 21]) {
    if (rows.length <= days) continue;
    const A = rows[rows.length - 1 - days];
    const Z = rows[rows.length - 1];
    const dLme = Z[1] - A[1];
    const dAoPrice = -alpha * (price(Z[2], A[3]) - price(A[2], A[3]));
    const dFx = needFx ? -alpha * (price(Z[2], Z[3]) - price(Z[2], A[3])) : 0;
    res.decomp.push({ days, from: A[0], to: Z[0], buyRef: res.buyRef, dLme, dAoPrice, dFx, total: dLme + dAoPrice + dFx });
  }
  return res;
}

/** Exact decomposition of the change in gross spread over `days` trading days (LME, alumina price, FX). */
export function decomposeSpreadChange(da: DataAccess, cfg: AnalysisConfig, days: number): SpreadDecomp | null {
  return traderMargin(da, cfg).decomp.find((d) => d.days === days) ?? null;
}
