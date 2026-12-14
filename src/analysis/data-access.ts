// Data access with point-in-time support (P7) and quality grading (P2).

import type { AnalysisConfig } from './config.ts';
import { bestQuote, exchangeOf, pointInTime, tradeDate } from './quality.ts';
import type { DailyPoint, DataSource, InstrumentMeta, Traced } from './types.ts';

export class DataAccess {
  private histCache = new Map<string, DailyPoint[]>();

  constructor(
    readonly ds: DataSource,
    readonly cfg: AnalysisConfig,
    /** when set, everything is evaluated as of the END of this date (walk-forward backtests) */
    readonly asOfDate: string | null = null,
  ) {}

  nowMs(): number {
    if (this.asOfDate) return Date.parse(`${this.asOfDate}T23:59:00Z`);
    if (this.cfg.now_override) return Date.parse(this.cfg.now_override);
    return this.ds.now();
  }

  meta(id: string): InstrumentMeta | undefined {
    return this.ds.instruments()[id];
  }

  /** Daily history keyed by trading date; SIM never enters; PIT-filtered in backtests. */
  hist(id: string, days = 1200): DailyPoint[] {
    const key = `${id}|${days}`;
    const c = this.histCache.get(key);
    if (c) return c;
    let s = this.ds
      .history(id, days)
      .filter((p) => Number.isFinite(p.v) && !String(p.src).toUpperCase().startsWith('SIM'))
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    if (this.asOfDate) s = pointInTime(s, this.asOfDate, this.cfg.publication_lag_days?.[id] ?? 0);
    this.histCache.set(key, s);
    return s;
  }

  /** Latest graded value. In backtest mode the last PIT history point is used. */
  val(id: string): Traced | null {
    const meta = this.meta(id);
    if (this.asOfDate) {
      const h = this.hist(id);
      const p = h[h.length - 1];
      if (!p) return null;
      return { id, v: p.v, unit: String(meta?.unit || ''), ts: `${p.date}T16:00:00Z`, src: p.src, fresh: 'EOD', w: this.cfg.quality_weights.EOD ?? 1, label: 'fact' };
    }
    const t = bestQuote(id, this.ds.latest(id), meta, this.nowMs(), this.cfg);
    if (!t) {
      // fall back to the last daily point (e.g. history only, no live quote)
      const h = this.hist(id);
      const p = h[h.length - 1];
      if (!p) return null;
      const q = { id, v: p.v, ts: `${p.date}T16:00:00Z`, src: p.src, cad: 'd' };
      return bestQuote(id, [q], meta, this.nowMs(), this.cfg);
    }
    return t;
  }

  tradeDateOf(t: Traced): string {
    return tradeDate(exchangeOf(t.id), t.ts);
  }
}
