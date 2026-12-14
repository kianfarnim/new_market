// Wiring for the Node gateway: Hub → DataSource, REST /api/analysis/* (via the shared handler in http.ts),
// WebSocket "analysis" push, server-side alerts. Purely additive: no existing route, message type or field changes.

import type { Express, Request, Response } from 'express';
import type { GatewayConfig, Hub } from '../hub.ts';
import { requireAnalysisConfig, type AnalysisConfig } from './config.ts';
import { InsightEngine, MemoryForecastStore, type ForecastStore } from './engine.ts';
import { ANALYSIS_ROUTES, handleAnalysis, hubDataSource, slimState } from './http.ts';

export { hubDataSource, slimState };

export interface AnalysisHandle {
  readonly engine: InsightEngine | null;
  cfg: AnalysisConfig | null;
  start(): void;
  stop(): void;
  setStore(s: ForecastStore): void;
}

export function attachAnalysis(app: Express, hub: Hub, gcfg: GatewayConfig): AnalysisHandle {
  const cfg = requireAnalysisConfig((gcfg as unknown as { analysis?: unknown }).analysis);
  const ds = hubDataSource(hub);
  let engine: InsightEngine | null = null;
  let timer: NodeJS.Timeout | null = null;
  let lastPushed = '';
  const make = (store: ForecastStore) => (cfg && cfg.enabled !== false ? new InsightEngine(ds, cfg, store, (t) => hub.alerts.notify(t)) : null);
  engine = make(new MemoryForecastStore());

  for (const route of ANALYSIS_ROUTES) {
    app.get(`/api/analysis/${route}`, (req: Request, res: Response) => {
      const q: Record<string, string | undefined> = {};
      for (const [k, v] of Object.entries(req.query)) q[k] = typeof v === 'string' ? v : Array.isArray(v) ? String(v[0]) : undefined;
      const out = handleAnalysis(route, q, engine, cfg, ds);
      if (out.type === 'json') res.status(out.status).json(out.body);
      else res.status(out.status).type(`${out.type}; charset=utf-8`).send(String(out.body));
    });
  }

  return {
    get engine() { return engine; },
    cfg,
    setStore(s) { engine = make(s); },
    start() {
      if (!engine || !cfg) return;
      const every = Math.max(15, cfg.recompute_seconds ?? 60) * 1000;
      const tick = () => {
        try {
          const s = engine!.state();
          if (s.generatedAt !== lastPushed) {
            lastPushed = s.generatedAt;
            void hub.broadcast({
              type: 'analysis', asOf: s.asOf, generatedAt: s.generatedAt, regimes: s.regimes,
              forecasts: s.forecasts.filter((f) => f.h <= 63).map(({ layers: _l, ...rest }) => rest),
              trader: { ok: s.trader.ok, grossSpread: s.trader.grossSpread, netSpread: s.trader.netSpread, partial: s.trader.partial.length > 0 },
              conflict: s.votes.conflict, net: s.votes.net,
            });
          }
        } catch (e) { hub.note('err', `analysis: ${e instanceof Error ? e.message : String(e)}`); }
      };
      setTimeout(tick, 5000);
      timer = setInterval(tick, every);
    },
    stop() { if (timer) clearInterval(timer); timer = null; },
  };
}
