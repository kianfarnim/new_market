// Unit tests for every Signal Library formula, with hand-calculated expected values.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DataAccess } from '../../src/analysis/data-access.ts';
import { SIGNALS, SignalEngine } from '../../src/analysis/signals.ts';
import { tradeDate, uscLbToUsdT, tomanToRial, classify, bestQuote } from '../../src/analysis/quality.ts';
import { traderMargin } from '../../src/analysis/trader.ts';
import { handleAnalysis } from '../../src/analysis/http.ts';
import { InsightEngine } from '../../src/analysis/engine.ts';
import { NOW, memDS, testCfg } from './fixtures.ts';

const D = '2026-12-11';
const q = (id: string, v: number, ts = `${D}T16:00:00Z`, src = 'TEST', cad = 'd') => ({ id, v, ts, src, cad });
const inst = (ids: Array<[string, string]>) => Object.fromEntries(ids.map(([id, unit]) => [id, { id, unit, freq: 'd' }]));
const close = (a: number, b: number, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} ≠ ${b}`);

function run(latest: Record<string, number>, units: Record<string, string>) {
  const cfg = testCfg();
  const ds = memDS({ inst: inst(Object.entries(units)), latest: Object.fromEntries(Object.entries(latest).map(([k, v]) => [k, [q(k, v)]])) });
  return new SignalEngine(new DataAccess(ds, cfg), cfg).run(SIGNALS);
}

test('unit conversions (P3)', () => {
  close(uscLbToUsdT(100), 2204.62262);
  close(uscLbToUsdT(1), 22.0462262);
  assert.equal(tomanToRial(195500), 1955000);
});

test('SHFE trading date: night session belongs to next trading day', () => {
  assert.equal(tradeDate('SHFE', '2026-12-11T13:30:00Z'), '2026-12-14'); // Fri 21:30 CST → Mon
  assert.equal(tradeDate('SHFE', '2026-12-11T17:30:00Z'), '2026-12-14'); // Sat 01:30 CST → Mon
  assert.equal(tradeDate('SHFE', '2026-12-09T13:30:00Z'), '2026-12-10'); // Wed 21:30 → Thu
  assert.equal(tradeDate('SHFE', '2026-12-10T02:00:00Z'), '2026-12-10'); // Thu 10:00 day session
  assert.equal(tradeDate('LME', '2026-12-11T16:00:00Z'), '2026-12-11');
});

test('quality gate: SIM never selected, SNAP down-weighted, DIV flagged', () => {
  const cfg = testCfg();
  const meta = { id: 'LME_3M', unit: 'USD/t', freq: 'rt' };
  assert.equal(classify(q('LME_3M', 1, NOW, 'SIM', 'rt'), meta, Date.parse(NOW), cfg), 'SIM');
  const b = bestQuote('LME_3M', [q('LME_3M', 2800, NOW, 'SIM', 'rt'), q('LME_3M', 2700, '2026-12-03T16:00:00Z', 'SNAPSHOT')], meta, Date.parse(NOW), cfg);
  assert.equal(b?.src, 'SNAPSHOT');
  assert.equal(b?.w, cfg.quality_weights.SNAP);
  const d = bestQuote('LME_3M', [q('LME_3M', 2800, '2026-12-14T19:28:00Z', 'BBG', 'rt'), q('LME_3M', 2850, '2026-12-14T19:27:00Z', 'YAHOO', 'rt')], meta, Date.parse(NOW), cfg);
  assert.equal(d?.src, 'BBG');
  assert.ok(d?.div && d.div.length === 1, 'divergence > 0.6% must be flagged');
});

test('A: Cash−3M, CWR, carry', () => {
  const r = run({ LME_CASH: 2975, LME_3M: 2757, LME_CANCEL: 50000, LME_STOCK: 209425, US_FFR: 4.5 }, { LME_CASH: 'USD/t', LME_3M: 'USD/t', LME_CANCEL: 't', LME_STOCK: 't', US_FFR: '%' });
  close(r.get('X_C3')!.value!.v, 218);
  close(r.get('X_CWR')!.value!.v, (50000 / 209425) * 100);
  // carry = 2975 × 4.5% × 91/360 + 0 (storage undefined → partial)
  close(r.get('X_CARRY_FIN')!.value!.v, 2975 * 0.045 * (91 / 360));
  assert.ok(r.get('X_CARRY_FIN')!.missing.some((m) => m.id === 'lme_storage_usd_t_day'));
  close(r.get('X_CONTANGO_VS_CARRY')!.value!.v, (-218 / (2975 * 0.045 * (91 / 360))) * 100);
});

test('B: SHFE/LME ratio and import-arbitrage upper bound', () => {
  const r = run({ SHFE_AL: 18860, LME_3M: 2757, LME_CASH: 2975, USDCNY: 6.692 }, { SHFE_AL: 'CNY/t', LME_3M: 'USD/t', LME_CASH: 'USD/t', USDCNY: 'CNY' });
  close(r.get('X_SHFE_LME')!.value!.v, 18860 / (2757 * 6.692));
  close(r.get('X_IMP_ARB_UB')!.value!.v, 18860 - 2975 * 6.692 * 1.13);
  assert.equal(r.get('X_IMP_ARB')!.value, null, 'needs YANGSHAN_PREM');
});

test('C: alumina parities', () => {
  const r = run({ SMM_AO: 2637.65, SHFE_AO: 2622, WA_FOB: 402, AUS_FRT: 33.8, USDCNY: 6.68, SHFE_AL: 21145 }, { SMM_AO: 'CNY/t', SHFE_AO: 'CNY/t', WA_FOB: 'USD/t', AUS_FRT: 'USD/t', USDCNY: 'CNY', SHFE_AL: 'CNY/t' });
  close(r.get('X_AO_BASIS')!.value!.v, 15.65);
  close(r.get('X_AO_CFR')!.value!.v, 435.8);
  const parity = 435.8 * 6.68 * 1.13;
  close(r.get('X_AO_IMP_PARITY')!.value!.v, parity);
  close(r.get('X_AO_IMP_GAP')!.value!.v, 2637.65 - parity);
  const exp = 2637.65 / 1.13 / 6.68;
  close(r.get('X_AO_EXP_PARITY')!.value!.v, exp);
  close(r.get('X_AO_EXP_GAP')!.value!.v, exp - 402);
  close(r.get('X_AO_AL_RATIO')!.value!.v, (2637.65 / 21145) * 100);
  close(r.get('X_SMELT_AO_SHARE')!.value!.v, ((1.92 * 2622) / 21145) * 100);
});

test('D: smelter cost not computed without power price (no guessing, P9)', () => {
  const r = run({ SMM_AO: 2637.65, ANODE_TENDER: 6158 }, { SMM_AO: 'CNY/t', ANODE_TENDER: 'CNY/t' });
  const s = r.get('X_SMELT_COST_CN')!;
  assert.equal(s.value, null);
  assert.ok(s.missing.some((m) => m.id === 'CN_POWER'));
  assert.ok(s.missing.some((m) => m.id === 'smelt_other_cny_t'));
});

test('F/H: premiums, carbon, Iran parity', () => {
  const r = run({ MWP: 85, EUA: 76.375, EURUSD: 1.0754, IME_AL: 764544, IRR_CEX: 194797, IRR_FREE: 271000, LME_CASH: 2975 },
    { MWP: 'USc/lb', EUA: 'EUR/t', EURUSD: 'USD', IME_AL: 'IRT/kg', IRR_CEX: 'IRT', IRR_FREE: 'IRT', LME_CASH: 'USD/t' });
  close(r.get('X_MWP_USD')!.value!.v, 85 * 22.0462262);
  close(r.get('X_EUA_USD')!.value!.v, 76.375 * 1.0754);
  const usd = (764544 * 1000) / 194797;
  close(r.get('X_IME_USD')!.value!.v, usd);
  close(r.get('X_IME_PREM')!.value!.v, usd - 2975);
  close(r.get('X_FX_GAP')!.value!.v, (271000 / 194797 - 1) * 100);
});

test('MIS: inputs too far apart are flagged, not silently combined (P3)', () => {
  const cfg = testCfg();
  const ds = memDS({ inst: inst([['LME_CANCEL', 't'], ['LME_STOCK', 't']]), latest: { LME_CANCEL: [q('LME_CANCEL', 22125, '2026-11-16T16:00:00Z')], LME_STOCK: [q('LME_STOCK', 209425)] } });
  const r = new SignalEngine(new DataAccess(ds, cfg), cfg).run(SIGNALS);
  assert.equal(r.get('X_CWR')!.value!.fresh, 'MIS');
});

test('E: trader margin and greeks (hand calc)', () => {
  const cfg = testCfg();
  cfg.trader.sell_qp = 'BL_date'; // use spot mark (no interpolation) for a clean hand calculation
  cfg.trader.buy_ref = 'SMM_AO'; // CNY index model (converted ex-VAT)
  cfg.trader.buy_fob = { mode: 'series' };
  const ds = memDS({ inst: inst([['LME_CASH', 'USD/t'], ['SHFE_AO', 'CNY/t'], ['SMM_AO', 'CNY/t'], ['USDCNY', 'CNY']]),
    latest: { LME_CASH: [q('LME_CASH', 2975)], SMM_AO: [q('SMM_AO', 2637.65)], USDCNY: [q('USDCNY', 6.68)] } });
  const m = traderMargin(new DataAccess(ds, cfg), cfg, { tolling_fee_usd_t: 300, logistics_usd_t_al: 60 });
  const ao = 2637.65 / 1.13 / 6.68;
  close(m.aluminaUsd!, ao);
  close(m.grossSpread!, 2975 - 1.92 * ao);
  close(m.netSpread!, 2975 - 1.92 * ao - 360);
  close(m.greeks!.lme1pct, 29.75);
  close(m.greeks!.ao1pct, -1.92 * 0.01 * ao);
  close(m.greeks!.usdcny1pct, 1.92 * ao * (1 - 1 / 1.01));
  close(m.greeks!.freight10, -19.2);
  assert.ok(m.partial.some((p) => /finance/.test(p)), 'unknown finance cost must be disclosed');
});

// ---- FOB China in USD (decision 2026-12-14)
function fobCase(mode: 'series' | 'fixed' | 'formula', extra: Record<string, unknown> = {}) {
  const cfg = testCfg();
  cfg.trader.sell_qp = 'BL_date';
  cfg.trader.buy_ref = 'AO_FOB_CN';
  cfg.trader.buy_fob = { mode, ...extra } as never;
  cfg.params.cn_vat = { v: null, verified_at: null }; // VAT must NOT be needed for a USD FOB price
  const dates = Array.from({ length: 30 }, (_, i) => new Date(Date.UTC(2026, 10, 2 + i)).toISOString().slice(0, 10)).filter((d) => ![0, 6].includes(new Date(d).getUTCDay()));
  const ds = memDS({
    inst: inst([['LME_CASH', 'USD/t'], ['LME_3M', 'USD/t'], ['AO_FOB_CN', 'USD/t'], ['SHFE_AO', 'CNY/t'], ['USDCNY', 'CNY']]),
    latest: { LME_CASH: [q('LME_CASH', 2975)], LME_3M: [q('LME_3M', 2757)], AO_FOB_CN: [q('AO_FOB_CN', 420)], USDCNY: [q('USDCNY', 6.68)] },
    hist: {
      LME_CASH: dates.map((d, i) => ({ date: d, v: 2900 + 10 * i, src: 'T' })),
      AO_FOB_CN: dates.map((d, i) => ({ date: d, v: 400 + i, src: 'T' })),
      LME_3M: dates.map((d, i) => ({ date: d, v: 2800 + 5 * i, src: 'T' })),
    },
  });
  return { m: traderMargin(new DataAccess(ds, cfg), cfg), dates };
}

test('E/FOB series: USD price used directly, no VAT/FX conversion', () => {
  const { m } = fobCase('series');
  assert.ok(m.ok, JSON.stringify(m.missing));
  assert.equal(m.buyRef, 'AO_FOB_CN');
  close(m.aluminaUsd!, 420);
  close(m.grossSpread!, 2975 - 1.92 * 420);
  close(m.greeks!.usdcny1pct, 0);
  close(m.greeks!.ao1pct, -1.92 * 4.2);
  // exact decomposition over 5 trading days: no FX component
  const d5 = m.decomp.find((d) => d.days === 5)!;
  close(d5.dLme, 50);
  close(d5.dAoPrice, -1.92 * 5);
  close(d5.dFx, 0);
});

test('E/FOB fixed: contract price, labelled as assumption', () => {
  const { m } = fobCase('fixed', { fixed_usd_t: 410 });
  assert.ok(m.ok);
  assert.equal(m.buyRef, 'AO_FOB_FIXED');
  assert.equal(m.inputs[1].label, 'assumption');
  close(m.grossSpread!, 2975 - 1.92 * 410);
  const d5 = m.decomp.find((d) => d.days === 5)!;
  close(d5.dAoPrice, 0);
});

test('E/FOB formula: % of LME with LME-net sensitivity', () => {
  const { m } = fobCase('formula', { formula: { ref: 'LME_3M', mult: 0.14, add_usd_t: 5 } });
  assert.ok(m.ok, JSON.stringify(m.missing));
  close(m.aluminaUsd!, 0.14 * 2757 + 5);
  close(m.greeks!.lme1pctNet!, 29.75 - 1.92 * 0.01 * 0.14 * 2757);
});

test('E/FOB fixed without a number is not guessed', () => {
  const { m } = fobCase('fixed');
  assert.equal(m.ok, false);
  assert.ok(m.missing.some((x) => x.id === 'trader.buy_fob.fixed_usd_t'));
});

test('E/finance: fixed bank rate on alumina value (hand calc)', () => {
  const { m: base } = fobCase('fixed', { fixed_usd_t: 410 });
  void base;
  const cfg = testCfg();
  cfg.trader.sell_qp = 'BL_date';
  cfg.trader.buy_fob = { mode: 'fixed', fixed_usd_t: 410 };
  cfg.trader.finance_rate = { mode: 'fixed', fixed_pct: 6 };
  cfg.trader.finance_days = 90;
  cfg.trader.alumina_freight_usd_t = 20;
  const ds = memDS({ inst: inst([['LME_CASH', 'USD/t']]), latest: { LME_CASH: [q('LME_CASH', 2975)] } });
  const m = traderMargin(new DataAccess(ds, cfg), cfg);
  const fin = 1.92 * (410 + 20) * 0.06 * (90 / 360);
  close(m.costs.finance!, fin);
  close(m.financeRatePct!, 6);
  close(m.netSpread!, 2975 - 1.92 * 430 - fin);
});

test('E/finance: floating = EFFR + spread; missing EFFR is disclosed, not guessed', () => {
  const cfg = testCfg();
  cfg.trader.sell_qp = 'BL_date';
  cfg.trader.buy_fob = { mode: 'fixed', fixed_usd_t: 410 };
  cfg.trader.finance_rate = { mode: 'floating' };
  cfg.trader.finance_days = 60;
  cfg.trader.finance_spread_pct = 2;
  const ds = memDS({ inst: inst([['LME_CASH', 'USD/t'], ['US_FFR', '%']]), latest: { LME_CASH: [q('LME_CASH', 2975)], US_FFR: [q('US_FFR', 4.14)] } });
  const m = traderMargin(new DataAccess(ds, cfg), cfg);
  close(m.costs.finance!, 1.92 * 410 * 0.0614 * (60 / 360));
  const ds2 = memDS({ inst: inst([['LME_CASH', 'USD/t']]), latest: { LME_CASH: [q('LME_CASH', 2975)] } });
  const m2 = traderMargin(new DataAccess(ds2, cfg), cfg);
  assert.equal(m2.costs.finance, null);
  assert.ok(m2.partial.some((x) => /US_FFR/.test(x)));
});

test('HTTP handler: what-if overrides, 404, 503 and report validation', () => {
  const cfg = testCfg();
  cfg.trader.sell_qp = 'BL_date';
  cfg.trader.buy_fob = { mode: 'fixed', fixed_usd_t: 410 };
  const ds = memDS({ inst: inst([['LME_CASH', 'USD/t']]), latest: { LME_CASH: [q('LME_CASH', 2975)] } });
  const eng = new InsightEngine(ds, cfg);
  const r = handleAnalysis('trader-margin', { tolling_fee_usd_t: '300' }, eng, cfg, ds);
  assert.equal(r.status, 200);
  close((r.body as { netSpread: number }).netSpread, 2975 - 1.92 * 410 - 300);
  assert.equal(handleAnalysis('nope', {}, eng, cfg, ds).status, 404);
  assert.equal(handleAnalysis('state', {}, null, null, ds).status, 503);
  assert.equal(handleAnalysis('report', { format: 'pdf' }, eng, cfg, ds).status, 501);
  const md = handleAnalysis('report', { format: 'md' }, eng, cfg, ds);
  assert.equal(md.status, 200, JSON.stringify(md.body).slice(0, 300));
});
