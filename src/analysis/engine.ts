// ALX Insight Engine — orchestrator. Builds the full analysis state (Outputs A and B) from a DataSource,
// caches it (incremental: recompute only when inputs change), persists forecasts and scores them when realised.

import type { AnalysisConfig } from './config.ts';
import { Params } from './config.ts';
import { DataAccess } from './data-access.ts';
import { SIGNALS, SignalEngine, seriesStats } from './signals.ts';
import { computeRegimes, type Regime } from './regimes.ts';
import { attribute, buildGraph, type Attribution, type EdgeTest } from './causal-graph.ts';
import { categoryCounts, tagNews, type TaggedEvent } from './news-tagger.ts';
import { ensemble, monteCarlo, q3, quantilesOf, type EnsembleOut } from './forecast/ensemble.ts';
import { fundamentalDriver } from './forecast/layers.ts';
import { backtest, skillWeight, type BacktestResult } from './backtest.ts';
import { buildScenarios, confidence, evalRule, type Rule, type Scenario } from './scenarios.ts';
import { buyPriceUsd, decomposeSpreadChange, traderMargin, type TraderMargin } from './trader.ts';
import { isNum } from './stats.ts';
import type { DataSource, ForecastPoint, Quantiles, SeriesStats, SignalResult, Traced } from './types.ts';

export const ENGINE_VERSION = '1.0.0';

export interface StoredForecast {
  made_at: string;
  origin: string;
  target_id: string;
  h: number;
  target_date: string;
  p10: number;
  p50: number;
  p90: number;
  spot: number;
  probs?: [number, number, number];
  lr_sigma?: number;
}

export interface ForecastStore {
  save(f: StoredForecast): void;
  pending(asOf: string): Array<StoredForecast & { rowid: number }>;
  score(rowid: number, realized: number, realizedDate: string): void;
  summary(): Array<{ target_id: string; h: number; n: number; mape: number; dirHit: number; coverage: number; brier: number | null }>;
  exists(origin: string, target: string, h: number): boolean;
}

export class MemoryForecastStore implements ForecastStore {
  rows: Array<StoredForecast & { rowid: number; realized?: number; realized_date?: string }> = [];
  save(f: StoredForecast) { this.rows.push({ ...f, rowid: this.rows.length + 1 }); }
  exists(o: string, t: string, h: number) { return this.rows.some((r) => r.origin === o && r.target_id === t && r.h === h); }
  pending(asOf: string) { return this.rows.filter((r) => r.realized === undefined && r.target_date <= asOf); }
  score(id: number, v: number, d: string) { const r = this.rows.find((x) => x.rowid === id); if (r) { r.realized = v; r.realized_date = d; } }
  summary() { return summarize(this.rows.filter((r) => r.realized !== undefined) as Array<StoredForecast & { realized: number }>); }
}

export function summarize(rows: Array<StoredForecast & { realized: number }>) {
  const g = new Map<string, Array<StoredForecast & { realized: number }>>();
  for (const r of rows) { const k = `${r.target_id}|${r.h}`; g.set(k, [...(g.get(k) || []), r]); }
  return [...g.entries()].map(([k, a]) => {
    const [target_id, h] = k.split('|');
    const dir = a.filter((r) => Math.sign(r.p50 - r.spot) !== 0 && Math.sign(r.realized - r.spot) !== 0);
    const br = a.filter((r) => r.probs && r.lr_sigma);
    return {
      target_id, h: Number(h), n: a.length,
      mape: (a.reduce((s, r) => s + Math.abs(r.p50 / r.realized - 1), 0) / a.length) * 100,
      dirHit: dir.length ? (dir.filter((r) => Math.sign(r.p50 - r.spot) === Math.sign(r.realized - r.spot)).length / dir.length) * 100 : NaN,
      coverage: (a.filter((r) => r.realized >= r.p10 && r.realized <= r.p90).length / a.length) * 100,
      brier: br.length ? br.reduce((s, r) => {
        const x = Math.log(r.realized / r.spot); const o = x < -(r.lr_sigma as number) ? 0 : x > (r.lr_sigma as number) ? 2 : 1;
        return s + (r.probs as number[]).reduce((t, p, i) => t + (p - (i === o ? 1 : 0)) ** 2, 0);
      }, 0) / br.length : null,
    };
  });
}

export function addTradingDays(d: string, n: number): string {
  const x = new Date(`${d}T00:00:00Z`);
  let k = 0;
  while (k < n) { x.setUTCDate(x.getUTCDate() + 1); if (x.getUTCDay() !== 0 && x.getUTCDay() !== 6) k++; }
  return x.toISOString().slice(0, 10);
}

export interface Vote { source: string; dir: number; weight: number; why: string }

export interface AnalysisState {
  version: string;
  generatedAt: string;
  asOf: string;
  dataHealth: Array<{ id: string; unit: string; fresh: string; w: number; ts: string | null; src: string | null; div: boolean; histN: number; note?: string }>;
  base: Record<string, { value: Traced | null; stats: SeriesStats | null }>;
  signals: SignalResult[];
  regimes: Regime[];
  graph: { tests: EdgeTest[]; elements: unknown[] };
  attribution: Attribution[];
  events: TaggedEvent[];
  eventCounts: Record<string, number>;
  forecasts: ForecastPoint[];
  scenarios: { target: string; h: number; lrSigma: number; items: Scenario[] } | null;
  trader: TraderMargin;
  traderForecast: Array<{ h: number; label: string; margin: Quantiles | null }>;
  traderDecomp: Array<ReturnType<typeof decomposeSpreadChange>>;
  backtests: BacktestResult[];
  trackRecord: ReturnType<ForecastStore['summary']>;
  votes: { target: string; votes: Vote[]; net: number; conflict: boolean; rule: string };
  rules: Array<Rule & { source: string }>;
  params: ReturnType<Params['all']>;
  licenseNotes: string[];
}

const LICENSED = /^(BBG|SMM|PLATTS|FASTMARKETS|CSV)/i;

export class InsightEngine {
  private cache: { key: string; at: number; state: AnalysisState } | null = null;
  private btCache = new Map<string, BacktestResult>();
  private prevVals = new Map<string, number>();
  private lastRegimes = new Map<string, string>();
  private regimeChangedAt = new Map<string, number>();
  private fired = new Map<string, number>();

  constructor(private ds: DataSource, private cfg: AnalysisConfig, private store: ForecastStore = new MemoryForecastStore(), private notify?: (text: string) => Promise<void> | void) {}

  private dataKey(): string {
    const ids = Object.keys(this.ds.instruments());
    return ids.map((id) => { const q = this.ds.latest(id); return `${id}:${q.map((x) => `${x.src}@${x.ts}=${x.v}`).join(',')}`; }).join('|') + `|n${this.ds.news(300).length}`;
  }

  state(force = false): AnalysisState {
    const key = this.dataKey();
    const minAge = (this.cfg.recompute_seconds ?? 60) * 1000;
    if (!force && this.cache && this.cache.key === key && Date.now() - this.cache.at < minAge * 10) return this.cache.state;
    if (!force && this.cache && Date.now() - this.cache.at < minAge) return this.cache.state;
    const st = this.compute();
    this.cache = { key, at: Date.now(), state: st };
    return st;
  }

  compute(): AnalysisState {
    const cfg = this.cfg;
    const da = new DataAccess(this.ds, cfg);
    const now = da.nowMs();
    const asOf = new Date(now).toISOString().slice(0, 10);
    const inst = this.ds.instruments();

    // ---- data health + base statistics
    const base: AnalysisState['base'] = {};
    const dataHealth: AnalysisState['dataHealth'] = [];
    const licenseNotes = new Set<string>();
    for (const id of Object.keys(inst)) {
      const v = da.val(id);
      const h = da.hist(id);
      base[id] = { value: v, stats: seriesStats(h.map((p) => [p.date, p.v]), cfg) };
      dataHealth.push({ id, unit: String(inst[id].unit || ''), fresh: v ? v.fresh : 'NA', w: v ? v.w : 0, ts: v ? v.ts : null, src: v ? v.src : null, div: !!v?.div, histN: h.length, note: v?.note });
      if (v && LICENSED.test(v.src)) licenseNotes.add(`${id} از منبع ${v.src} است؛ فقط روی همین ماشین قابل استفاده (P10)`);
    }

    // ---- signals, regimes, graph, attribution, events
    const se = new SignalEngine(da, cfg);
    const sig = se.run(SIGNALS);
    const regimes = computeRegimes(da, cfg, sig);
    for (const r of regimes) {
      const prev = this.lastRegimes.get(r.segment);
      if (prev !== undefined && prev !== r.label) this.regimeChangedAt.set(r.segment, now);
      this.lastRegimes.set(r.segment, r.label);
    }
    const graph = buildGraph(da, cfg, sig);
    const attribution = Object.entries(cfg.attribution_factors).map(([t, fs]) => attribute(t, fs, da, cfg, sig));
    const events = tagNews(this.ds.news(300), cfg, da, sig, attribution);

    // ---- forecasts
    const forecasts: ForecastPoint[] = [];
    const ens: Record<string, Record<number, EnsembleOut | null>> = {};
    const backtests: BacktestResult[] = [];
    for (const id of cfg.forecast_targets) {
      const s = sig.get(id) ? sig.get(id)!.history.map(([date, v]) => ({ date, v, src: 'CALC' })) : da.hist(id);
      const v = da.val(id) ?? sig.get(id)?.value ?? null;
      if (s.length < 60 || !v) continue;
      const lastDate = s[s.length - 1].date;
      const drvId = fundamentalDriver(cfg, id);
      const btKey = `${id}|${lastDate}|${s.length}`;
      let bt = this.btCache.get(btKey);
      if (!bt) { bt = backtest(id, s, cfg, drvId ? da.hist(drvId) : null, drvId || ''); this.btCache.set(btKey, bt); }
      backtests.push(bt);
      ens[id] = {};
      const stats = seriesStats(s.map((p) => [p.date, p.v]), cfg);
      for (const hz of cfg.horizons) {
        const skill = { stat: skillWeight(bt, hz.h), fundamental: skillWeight(bt, hz.h) };
        const e = ensemble(id, s, hz.h, da, cfg, skill);
        ens[id][hz.h] = e;
        if (!e) continue;
        const [p10, p50, p90] = quantilesOf(e);
        const btRow = bt.horizons.reduce<typeof bt.horizons[number] | null>((b, r) => (!b || Math.abs(r.h - hz.h) < Math.abs(b.h - hz.h) ? r : b), null);
        const regStable = !regimes.some((r) => (this.regimeChangedAt.get(r.segment) ?? 0) > now - 10 * 864e5);
        const conf = confidence(cfg, { quality: v.w, disagreement: e.disagreement, regimeStable: regStable, breakFlag: !!stats?.breakFlag, skill: btRow && btRow.n >= 10 ? btRow.skill : null, nObs: s.length, nLayers: Object.values(e.layers).filter(Boolean).length });
        const probUp = e.mode === 'log' ? 1 - normCdfSafe((Math.log(e.spot) - e.center) / e.sigma) : 1 - normCdfSafe((e.spot - e.center) / e.sigma);
        forecasts.push({ id, unit: v.unit, h: hz.h, horizon: hz.label, origin: lastDate, spot: e.spot, p10, p50, p90, layers: e.layers as ForecastPoint['layers'], confidence: conf, probUp });
        if (!this.store.exists(lastDate, id, hz.h)) {
          this.store.save({ made_at: new Date().toISOString(), origin: lastDate, target_id: id, h: hz.h, target_date: addTradingDays(lastDate, hz.h), p10, p50, p90, spot: e.spot });
        }
      }
    }
    // score matured forecasts
    for (const f of this.store.pending(asOf)) {
      const s = sig.get(f.target_id) ? sig.get(f.target_id)!.history.map(([date, v]) => ({ date, v })) : da.hist(f.target_id);
      const real = s.filter((p) => p.date <= f.target_date).pop();
      if (real && real.date >= addTradingDays(f.target_date, -2)) this.store.score(f.rowid, real.v, real.date);
    }

    // ---- Monte-Carlo (joint) → scenarios + trader margin distribution
    const P = new Params(cfg);
    const alpha = P.get('smelt_ao_t_per_t').v;
    const vat = P.get('cn_vat').v;
    const trader = traderMargin(da, cfg);
    const sellId = cfg.trader.sell_ref;
    const hS = 63;
    let scenarios: AnalysisState['scenarios'] = null;
    const traderForecast: AnalysisState['traderForecast'] = [];
    const bm = trader.buyModel;
    // purchase-price driver for the joint simulation; a fixed FOB has no driver (SHFE_AO kept only for scenario ranges)
    const refSell = !!bm && bm.mode !== 'fixed' && bm.ref === sellId;
    const aoId = bm && bm.mode !== 'fixed' && bm.ref && !refSell ? bm.ref : 'SHFE_AO';
    const aoSeries = bm?.refIsSignal && aoId === bm.ref ? (sig.get(aoId)?.history.map(([date, v]) => ({ date, v, src: 'CALC' })) ?? []) : da.hist(aoId);
    const mcAssets = [
      { id: sellId, series: da.hist(sellId), target: ens[sellId]?.[hS] ?? null },
      { id: aoId, series: aoSeries, target: ens[aoId]?.[hS] ?? null },
      { id: 'USDCNY', series: da.hist('USDCNY'), target: ens.USDCNY?.[hS] ?? null },
    ];
    if (mcAssets.every((a) => a.series.length >= 60) && alpha !== null && bm && (bm.toUsd === 'none' || vat !== null)) {
      const mc = monteCarlo(mcAssets, hS, cfg);
      if (mc) {
        const frt = cfg.trader.alumina_freight_usd_t ?? 0;
        const marginOf = (l: number, ao: number, fx: number) => l - alpha * (buyPriceUsd(bm, refSell ? l : ao, fx, vat ?? 0) + frt);
        const sc = buildScenarios(mc, hS, sellId, da.hist(sellId), sig, cfg, marginOf);
        if (sc) {
          scenarios = { target: sellId, h: hS, lrSigma: sc.lrSigma, items: sc.scenarios };
          const sl = da.hist(sellId);
          const last = sl[sl.length - 1];
          const probs: [number, number, number] = [
            sc.scenarios.filter((x) => x.band[1] <= -cfg.scenario_sigma_bands.inner).reduce((s, x) => s + x.probability, 0),
            sc.scenarios.find((x) => x.key === 'base')?.probability ?? 0,
            sc.scenarios.filter((x) => x.band[0] >= cfg.scenario_sigma_bands.inner).reduce((s, x) => s + x.probability, 0),
          ];
          const tq = q3(mc.terminal(0, hS));
          if (!this.store.exists(last.date, `SCEN:${sellId}`, hS)) this.store.save({ made_at: new Date().toISOString(), origin: last.date, target_id: `SCEN:${sellId}`, h: hS, target_date: addTradingDays(last.date, hS), ...tq, spot: last.v, probs, lr_sigma: sc.lrSigma });
        }
        for (const hz of cfg.horizons.filter((x) => x.h <= hS)) {
          const L = mc.terminal(0, hz.h); const A = mc.terminal(1, hz.h); const F = mc.terminal(2, hz.h);
          traderForecast.push({ h: hz.h, label: hz.label, margin: q3(L.map((l, i) => marginOf(l, A[i], F[i]))) });
        }
      }
    }
    const traderDecomp = [5, 21].map((d) => trader.decomp.find((x) => x.days === d) ?? null);

    // ---- conflict resolution (Phase 3.7): explicit weighted vote on 1M direction of the sell reference
    const votes: Vote[] = [];
    const edgeW = (from: string, to: string) => { const t = graph.tests.find((e) => e.from === from && e.to === to); return t ? ({ confirmed: 1, contemporaneous: 0.6, contradicted: 0, unconfirmed: 0.3, insufficient: 0.2, identity: 1 } as const)[t.status] : 0.2; };
    const lme = regimes.find((r) => r.segment === 'ساختار LME');
    if (lme && lme.label !== 'نامعین') votes.push({ source: 'رژیم ساختار LME', dir: lme.label === 'تنگ' ? 1 : lme.label === 'مازاد' ? -1 : 0, weight: lme.confidence === 'بالا' ? 1 : lme.confidence === 'متوسط' ? 0.6 : 0.3, why: lme.evidence.join('؛ ') });
    const f21 = forecasts.find((f) => f.id === sellId && f.h === 21);
    if (f21) votes.push({ source: 'آنسامبل آماری/بنیادی', dir: Math.sign(f21.p50 - f21.spot), weight: f21.confidence.score, why: `P50(1M)=${f21.p50.toFixed(1)} در برابر spot=${f21.spot.toFixed(1)}` });
    const c3 = sig.get('X_C3')?.value;
    if (c3) votes.push({ source: 'منحنی (بک‌وارِیشن → همگرایی Cash به 3M)', dir: -Math.sign(c3.v), weight: 0.6 * c3.w, why: `X_C3=${c3.v.toFixed(1)} USD/t` });
    const dxy = base.DXY?.stats;
    if (dxy && dxy.d21 !== null) votes.push({ source: 'دلار (DXY→LME)', dir: -Math.sign(dxy.d21), weight: 0.5 * edgeW('DXY', 'LME_3M'), why: `DXY Δ21=${dxy.d21.toFixed(2)}%` });
    const net = votes.reduce((s, v) => s + v.dir * v.weight, 0);
    const conflict = votes.some((v) => v.dir > 0 && v.weight > 0.2) && votes.some((v) => v.dir < 0 && v.weight > 0.2);

    // ---- falsification + threshold rules (P6) → alerts
    const rules: AnalysisState['rules'] = [];
    for (const s of scenarios?.items || []) for (const r of s.invalidation) rules.push({ ...r, source: `ابطال سناریوی ${s.name}` });
    for (const id of ['X_IMP_ARB', 'X_IMP_ARB_UB']) if (sig.get(id)?.value) { rules.push({ id, op: 'xa', x: 0, why: 'باز شدن پنجرهٔ واردات', source: 'آستانهٔ کلیدی' }); rules.push({ id, op: 'xb', x: 0, why: 'بسته شدن پنجرهٔ واردات', source: 'آستانهٔ کلیدی' }); }
    const cwr = sig.get('X_CWR');
    if (cwr?.value && cwr.history.length >= 60) { const p80 = [...cwr.history.slice(-250).map((x) => x[1])].sort((a, b) => a - b)[Math.floor(0.8 * Math.min(250, cwr.history.length))]; rules.push({ id: 'X_CWR', op: 'xa', x: p80, why: `صدک ۸۰ یک‌ساله CWR (${p80.toFixed(1)}٪)`, source: 'آستانهٔ کلیدی' }); }
    if (trader.ok) { rules.push({ id: 'TRADER_GROSS', op: 'xb', x: 0, why: 'منفی شدن اسپرد تبدیل ناخالص', source: 'حاشیهٔ معامله‌گر' }); }
    { const seen = new Set<string>(); for (let i = rules.length - 1; i >= 0; i--) { const k = `${rules[i].id}|${rules[i].op}|${rules[i].x.toFixed(4)}`; if (seen.has(k)) rules.splice(i, 1); else seen.add(k); } }
    void this.checkAlerts(rules, { ...Object.fromEntries([...sig.values()].filter((s) => s.value).map((s) => [s.id, (s.value as Traced).v])), ...Object.fromEntries(Object.entries(base).filter(([, b]) => b.value).map(([k, b]) => [k, (b.value as Traced).v])), TRADER_GROSS: trader.grossSpread ?? NaN });

    return {
      version: ENGINE_VERSION, generatedAt: new Date().toISOString(), asOf: new Date(now).toISOString(), dataHealth, base, signals: [...sig.values()], regimes, graph, attribution,
      events, eventCounts: categoryCounts(events), forecasts, scenarios, trader, traderForecast, traderDecomp, backtests, trackRecord: this.store.summary(),
      votes: { target: sellId, votes, net, conflict, rule: 'جمع وزنی جهت‌ها؛ وزن = کیفیت داده × تأیید تجربی × مهارت تاریخی. در صورت وجود رأی مخالف با وزن > ۰٫۲، تعارض اعلام می‌شود' },
      rules, params: P.all(), licenseNotes: [...licenseNotes],
    };
  }

  private async checkAlerts(rules: AnalysisState['rules'], vals: Record<string, number>): Promise<void> {
    if (!this.cfg.alerts?.enabled || !this.notify) { for (const [k, v] of Object.entries(vals)) this.prevVals.set(k, v); return; }
    const cool = (this.cfg.alerts.cooldown_minutes ?? 60) * 60e3;
    for (const r of rules) {
      const v = vals[r.id];
      if (!isNum(v)) continue;
      const prev = this.prevVals.get(r.id);
      const key = `${r.id}|${r.op}|${r.x.toFixed(4)}`;
      if (evalRule(r, v, prev) && Date.now() - (this.fired.get(key) ?? 0) > cool && prev !== undefined) {
        this.fired.set(key, Date.now());
        await this.notify(`ALX Insight · ${r.source}: ${r.id} ${r.op} ${r.x.toFixed(2)} (اکنون ${v.toFixed(2)}) — ${r.why}`);
      }
    }
    for (const [k, v] of Object.entries(vals)) this.prevVals.set(k, v);
  }
}

function normCdfSafe(x: number): number {
  if (!Number.isFinite(x)) return x > 0 ? 1 : 0;
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989423 * Math.exp((-x * x) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x > 0 ? 1 - p : p;
}
