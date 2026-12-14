// Framework-independent handler for /api/analysis/* — shared by the Express gateway (src/analysis/index.ts)
// and the Cloudflare Worker (sites/app.ts). Returns {status, type, body}; the caller writes the response.

import type { Hub } from '../hub.ts';
import type { AnalysisConfig } from './config.ts';
import { DataAccess } from './data-access.ts';
import type { AnalysisState, InsightEngine } from './engine.ts';
import { attribute } from './causal-graph.ts';
import { SignalEngine, SIGNALS } from './signals.ts';
import { traderMargin } from './trader.ts';
import { buildEvidence, renderHtml, renderMarkdown, validateReport } from './report.ts';
import type { DataSource } from './types.ts';

export const ANALYSIS_ROUTES = ['state', 'signals', 'drivers', 'graph', 'forecast', 'scenarios', 'trader-margin', 'track-record', 'report', 'evidence'] as const;

export interface HttpOut {
  status: number;
  type: 'json' | 'text/markdown' | 'text/html';
  body: unknown;
}

export function hubDataSource(hub: Hub): DataSource {
  return {
    instruments: () => hub.instruments,
    latest: (id) => Array.from(hub.latest.get(id)?.values() || []).map((q) => ({ id: q.id, v: q.v, ts: q.ts, src: q.src, cad: q.cad, delayed: q.delayed, flags: q.flags, note: q.note })),
    history: (id, days) => hub.store.history(id, days).map(([date, v, src]) => ({ date, v, src })),
    news: (limit) => hub.store.news(limit),
    now: () => Date.now(),
  };
}

/** lighter payload for /state and WS: trims long histories */
export function slimState(s: AnalysisState, keep = 260) {
  return {
    ...s,
    signals: s.signals.map((x) => ({ ...x, history: x.history.slice(-keep) })),
    trader: { ...s.trader, history: s.trader.history.slice(-keep) },
  };
}

const json = (body: unknown, status = 200): HttpOut => ({ status, type: 'json', body });

export function handleAnalysis(route: string, q: Record<string, string | undefined>, engine: InsightEngine | null, cfg: AnalysisConfig | null, ds: DataSource): HttpOut {
  if (!engine || !cfg) return json({ detail: 'analysis section missing or disabled in config.yaml' }, 503);
  try {
    switch (route) {
      case 'state':
        return json(slimState(engine.state()));
      case 'signals': {
        const s = engine.state();
        return json({ asOf: s.asOf, base: s.base, signals: s.signals.map((x) => ({ ...x, history: x.history.slice(-260) })) });
      }
      case 'drivers': {
        const id = String(q.id || 'LME_3M');
        const s = engine.state();
        const da = new DataAccess(ds, cfg);
        const sig = new SignalEngine(da, cfg).run(SIGNALS);
        const factors = cfg.attribution_factors[id] || ['DXY', 'BRENT', 'USDCNY', 'SHFE_AL'].filter((f) => f !== id);
        return json({ id, attribution: attribute(id, factors, da, cfg, sig), edges: s.graph.tests.filter((t) => t.from === id || t.to === id), events: s.events.filter((x) => x.nodes.includes(id)).slice(0, 30) });
      }
      case 'graph':
        return json(engine.state().graph);
      case 'forecast': {
        const s = engine.state();
        const id = q.id ? String(q.id) : null;
        const h = q.h ? Number(q.h) : null;
        return json({ asOf: s.asOf, forecasts: s.forecasts.filter((f) => (!id || f.id === id) && (!h || f.h === h)), backtests: s.backtests.filter((b) => !id || b.id === id) });
      }
      case 'scenarios': {
        const s = engine.state();
        return json({ asOf: s.asOf, scenarios: s.scenarios, rules: s.rules });
      }
      case 'trader-margin': {
        const ov: Record<string, number> = {};
        for (const [k, v] of Object.entries(q)) { const n = Number(v); if (v !== undefined && v !== '' && Number.isFinite(n)) ov[k] = n; }
        return json(traderMargin(new DataAccess(ds, cfg), cfg, ov));
      }
      case 'track-record': {
        const s = engine.state();
        return json({ live: s.trackRecord, backtests: s.backtests });
      }
      case 'evidence':
        return json(buildEvidence(engine.state(), cfg as unknown as Record<string, unknown>));
      case 'report': {
        if (String(q.lang || 'fa') !== 'fa') return json({ detail: 'only lang=fa is supported' }, 400);
        const format = String(q.format || 'md');
        const pack = buildEvidence(engine.state(), cfg as unknown as Record<string, unknown>);
        const md = renderMarkdown(pack);
        const v = validateReport(md, pack);
        if (!v.ok) return json({ detail: 'report rejected by validator: numbers not in evidence pack', unmatched: v.unmatched.slice(0, 50) }, 500);
        if (format === 'md') return { status: 200, type: 'text/markdown', body: md };
        if (format === 'html') return { status: 200, type: 'text/html', body: renderHtml(md) };
        if (format === 'pdf') return json({ detail: 'PDF rendering is not bundled (no headless browser); open format=html and print to PDF' }, 501);
        return json({ detail: 'format must be md|html|pdf' }, 400);
      }
      default:
        return json({ detail: 'not found' }, 404);
    }
  } catch (e) {
    return json({ detail: e instanceof Error ? e.message : String(e) }, 500);
  }
}
