// End-to-end: engine on a synthetic data source → checklist invariants (P1, P5, P6, P2-SIM) + validated report.
import test from 'node:test';
import assert from 'node:assert/strict';
import { InsightEngine } from '../../src/analysis/engine.ts';
import { buildEvidence, renderMarkdown, validateReport } from '../../src/analysis/report.ts';
import { gaussian, mulberry32 } from '../../src/analysis/stats.ts';
import { bdays, memDS, series, testCfg } from './fixtures.ts';

function synthetic() {
  const d = bdays(400);
  const rng = mulberry32(99);
  const walk = (p0: number, vol: number) => { let p = p0; return series(d, () => (p *= Math.exp(vol * gaussian(rng)))); };
  const hist = {
    LME_3M: walk(2800, 0.012), LME_STOCK: walk(300000, 0.01), SHFE_AL: walk(20000, 0.01), SHFE_AO: walk(2700, 0.012),
    USDCNY: walk(6.8, 0.002), DXY: walk(100, 0.004), BRENT: walk(80, 0.02), EQ_AA: walk(35, 0.025), AO_WARRANT: walk(200000, 0.02),
  } as Record<string, ReturnType<typeof series>>;
  hist.LME_CASH = hist.LME_3M.map((p, i) => ({ ...p, v: p.v + 30 + 20 * Math.sin(i / 15) }));
  const inst: Record<string, { id: string; unit: string; freq: string }> = {};
  const units: Record<string, string> = { LME_3M: 'USD/t', LME_CASH: 'USD/t', LME_STOCK: 't', SHFE_AL: 'CNY/t', SHFE_AO: 'CNY/t', USDCNY: 'CNY', DXY: 'idx', BRENT: 'USD/bbl', EQ_AA: 'USD', AO_WARRANT: 't', SMM_AO: 'CNY/t' };
  for (const id of Object.keys(units)) inst[id] = { id, unit: units[id], freq: 'd' };
  const latest: Record<string, Array<{ id: string; v: number; ts: string; src: string; cad: string }>> = {};
  for (const [id, h] of Object.entries(hist)) latest[id] = [{ id, v: h[h.length - 1].v, ts: `${h[h.length - 1].date}T16:00:00Z`, src: 'TEST', cad: 'd' }];
  latest.LME_3M.push({ id: 'LME_3M', v: 99999, ts: '2026-12-14T19:29:00Z', src: 'SIM', cad: 'rt' }); // must never be used
  latest.SMM_AO = [{ id: 'SMM_AO', v: 2750, ts: '2026-12-03T16:00:00Z', src: 'SNAPSHOT', cad: 'd' }];
  return memDS({ inst, hist, latest, news: [{ t: '2026-12-10T10:00:00Z', title: 'LME takes further action to calm squeezed aluminium market', src: 'TEST', url: '' }] });
}

test('engine invariants on synthetic data', () => {
  const cfg = testCfg();
  cfg.backtest = { min_train: 150, step: 10, horizons: [5, 21], max_origins: 20 };
  cfg.monte_carlo = { paths: 600, seed: 1 };
  const s = new InsightEngine(synthetic(), cfg).compute();
  // SIM never used
  assert.notEqual(s.base.LME_3M.value?.src, 'SIM');
  assert.ok(s.base.LME_3M.value!.v < 99999);
  // P1: every traced value has id/unit/ts/src/fresh
  for (const x of s.signals.filter((y) => y.value)) for (const k of ['id', 'unit', 'ts', 'src', 'fresh'] as const) assert.ok(x.value![k] !== undefined, `${x.id}.${k}`);
  // P5: no point forecast without a band, ordered quantiles
  assert.ok(s.forecasts.length > 0);
  for (const f of s.forecasts) assert.ok(f.p10 < f.p50 && f.p50 < f.p90, `${f.id} h=${f.h}`);
  // P6: every scenario has an invalidation rule; probabilities sum to 1
  assert.ok(s.scenarios);
  assert.ok(Math.abs(s.scenarios!.items.reduce((a, b) => a + b.probability, 0) - 1) < 1e-9);
  for (const sc of s.scenarios!.items) assert.ok(sc.invalidation.length > 0, sc.key);
  // proxy disclosure when SMM_AO is only a snapshot
  assert.equal(s.trader.buyRef, 'SHFE_AO');
  assert.ok(s.trader.partial.some((p) => /proxy/.test(p)));
  // events tagged
  assert.ok(s.events.some((e) => e.categories.length > 0));
  // report passes the validator
  const pack = buildEvidence(s, cfg as unknown as Record<string, unknown>);
  const v = validateReport(renderMarkdown(pack), pack);
  assert.ok(v.ok, `unmatched: ${v.unmatched.join(', ')}`);
});
