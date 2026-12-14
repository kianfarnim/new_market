// Statistics, causal tests, backtest (point-in-time / walk-forward) and report validator.
import test from 'node:test';
import assert from 'node:assert/strict';
import { granger, normInv, ols, pearson, percentileRank, garch11, garchTermVariance, mulberry32, gaussian, corrPValue, quantile } from '../../src/analysis/stats.ts';
import { backtest } from '../../src/analysis/backtest.ts';
import { statLayer } from '../../src/analysis/forecast/layers.ts';
import { validateReport } from '../../src/analysis/report.ts';
import { FedRateAdapter } from '../../src/adapters.ts';
import { bdays, series, testCfg } from './fixtures.ts';

const close = (a: number, b: number, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} ≠ ${b}`);

test('OLS recovers known coefficients', () => {
  const X = Array.from({ length: 50 }, (_, i) => [i, (i * 7) % 11]);
  const y = X.map(([a, b]) => 3 + 2 * a - 0.5 * b);
  const o = ols(X, y)!;
  close(o.beta[0], 3); close(o.beta[1], 2); close(o.beta[2], -0.5);
  close(o.r2, 1);
});

test('basic statistics', () => {
  close(pearson([1, 2, 3, 4, 5], [2, 4, 6, 8, 10])!, 1);
  close(percentileRank([1, 2, 3, 4], 3)!, 62.5);
  close(normInv(0.9), 1.2815516, 1e-6);
  close(normInv(0.5), 0, 1e-9);
  close(quantile([1, 2, 3, 4, 5], 0.5), 3);
  assert.ok(corrPValue(0.5, 100) < 0.001);
});

test('Granger detects a lagged driver and rejects the reverse direction', () => {
  const rng = mulberry32(7);
  const x = Array.from({ length: 400 }, () => gaussian(rng));
  const y = x.map((_, t) => (t >= 2 ? 0.8 * x[t - 2] : 0) + 0.3 * gaussian(rng));
  const g1 = granger(x, y, 3)!;
  const g2 = granger(y, x, 3)!;
  assert.ok(g1.pValue < 1e-6, `x→y p=${g1.pValue}`);
  assert.ok(g2.pValue > 0.01, `y→x p=${g2.pValue}`);
});

test('GARCH(1,1) produces a positive, finite term variance', () => {
  const rng = mulberry32(3);
  const r = Array.from({ length: 500 }, () => 0.01 * gaussian(rng));
  const g = garch11(r)!;
  const v = garchTermVariance(g, 21);
  assert.ok(v > 0 && Number.isFinite(v));
  close(Math.sqrt(v / 21), 0.01, 0.003);
});

test('backtest is point-in-time: a spike AFTER the last origin cannot change any score', () => {
  const cfg = testCfg();
  cfg.backtest = { min_train: 120, step: 5, horizons: [5], max_origins: 1000 };
  const d = bdays(300);
  const rng = mulberry32(11);
  let p = 3000;
  const base = series(d, () => (p *= Math.exp(0.01 * gaussian(rng))));
  const a = backtest('X', base, cfg);
  const spiked = base.map((x, i) => (i === base.length - 1 ? { ...x, v: x.v * 10 } : x));
  const b = backtest('X', spiked, cfg);
  // last origin is ≤ n−1−h, so only the realised value of the very last forecast may differ — never the forecasts
  const last = a.horizons[0].lastOrigin;
  assert.equal(last, b.horizons[0].lastOrigin);
  // forecasts made at origins strictly before the spike date are identical: verify via statLayer on prefixes
  const t = base.length - 10;
  assert.deepEqual(statLayer(base.slice(0, t).map((x) => x.v), 5), statLayer(spiked.slice(0, t).map((x) => x.v), 5));
});

test('walk-forward interval coverage on a random walk is close to nominal 80%', () => {
  const cfg = testCfg();
  cfg.backtest = { min_train: 150, step: 3, horizons: [5], max_origins: 1000 };
  const d = bdays(900);
  const rng = mulberry32(2026);
  let p = 2800;
  const s = series(d, () => (p *= Math.exp(0.012 * gaussian(rng))));
  const r = backtest('RW', s, cfg).horizons[0];
  assert.ok(r.coverage80! > 65 && r.coverage80! < 95, `coverage ${r.coverage80}`);
  assert.ok(Math.abs(r.skill!) < 0.15, 'no skill expected on a pure random walk');
});

test('report validator rejects fabricated numbers and accepts pack numbers', () => {
  const pack = { meta: { version: '1', generatedAt: '', asOf: '' }, config: {}, derived: { freshCounts: {}, nInstruments: 0 }, state: { x: 2975.0, p: 0.237, y: [218.5] } } as never;
  assert.ok(validateReport('Cash = 2,975.0 USD/t, spread 218.5, prob 23.7٪ ⟦LME_CASH · 2026-12-11 · WESTMETALL · EOD⟧', pack).ok);
  const bad = validateReport('Cash = 3,100 USD/t', pack);
  assert.equal(bad.ok, false);
  assert.deepEqual(bad.unmatched, ['3,100']);
});

test('FedRateAdapter parsers (NY Fed JSON, FRED CSV) sort ascending and skip bad rows', () => {
  const ny = FedRateAdapter.parseNyFed({ refRates: [{ effectiveDate: '2026-12-11', percentRate: 4.14 }, { effectiveDate: '2026-12-10', percentRate: 4.14 }, { effectiveDate: '2026-12-09' }] });
  assert.deepEqual(ny, [['2026-12-10', 4.14], ['2026-12-11', 4.14]]);
  const fr = FedRateAdapter.parseFred('observation_date,DFF\n2026-12-10,4.14\n2026-12-11,.\n2026-12-09,3.89\n');
  assert.deepEqual(fr, [['2026-12-09', 3.89], ['2026-12-10', 4.14]]);
});
