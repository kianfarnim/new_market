// Phase 3.6 — event layer: classify RSS headlines into a configurable taxonomy, link them to graph nodes, and
// match them in time with anomalies (|z| of daily change ≥ 2) and with unexplained attribution residuals.
// Headlines are third-party claims → label "external" (needs verification).

import type { AnalysisConfig } from './config.ts';
import type { DataAccess } from './data-access.ts';
import type { Attribution } from './causal-graph.ts';
import { seriesFor } from './causal-graph.ts';
import { diffs, isNum, logReturns, std } from './stats.ts';
import type { NewsLike, SignalResult } from './types.ts';

export interface TaggedEvent {
  date: string;
  title: string;
  src: string;
  url: string;
  categories: string[];
  nodes: string[];
  anomalies: Array<{ id: string; date: string; z: number; change: number }>;
  explainsResidual: string[];
  label: 'external';
}

export function anomalies(id: string, da: DataAccess, sig: Map<string, SignalResult>, win = 60): Array<{ id: string; date: string; z: number; change: number }> {
  const s = seriesFor(id, da, sig);
  if (s.length < win + 2) return [];
  const v = s.map((p) => p.v);
  const r = v.every((x) => x > 0) ? logReturns(v) : diffs(v);
  const out: Array<{ id: string; date: string; z: number; change: number }> = [];
  for (let i = win; i < r.length; i++) {
    const w = r.slice(i - win, i).filter(isNum);
    const sd = std(w);
    if (sd > 0 && isNum(r[i]) && Math.abs(r[i] / sd) >= 2) out.push({ id, date: s[i + 1].date, z: r[i] / sd, change: r[i] });
  }
  return out;
}

const addDays = (d: string, k: number) => { const x = new Date(`${d}T00:00:00Z`); x.setUTCDate(x.getUTCDate() + k); return x.toISOString().slice(0, 10); };

export function tagNews(items: NewsLike[], cfg: AnalysisConfig, da: DataAccess, sig: Map<string, SignalResult>, attrs: Attribution[], days = 30): TaggedEvent[] {
  const tax = cfg.news_taxonomy.map((t) => ({ ...t, rx: new RegExp(t.re, 'i') }));
  const cutoff = new Date(da.nowMs() - days * 864e5).toISOString().slice(0, 10);
  const anomCache = new Map<string, ReturnType<typeof anomalies>>();
  const getAnom = (id: string) => { if (!anomCache.has(id)) anomCache.set(id, anomalies(id, da, sig)); return anomCache.get(id) || []; };
  const seen = new Set<string>();
  const out: TaggedEvent[] = [];
  for (const n of items) {
    const ms = Date.parse(n.t);
    if (!Number.isFinite(ms)) continue;
    const date = new Date(ms).toISOString().slice(0, 10);
    if (date < cutoff) continue;
    const key = n.title.toLowerCase().slice(0, 70);
    if (seen.has(key)) continue;
    seen.add(key);
    const txt = `${n.title} ${n.summary || ''}`;
    const cats = tax.filter((t) => t.rx.test(txt));
    if (!cats.length) continue;
    const nodes = [...new Set(cats.flatMap((c) => c.nodes))];
    const anoms = nodes.flatMap((id) => getAnom(id).filter((a) => a.date >= addDays(date, -1) && a.date <= addDays(date, 3)));
    const explains = attrs.filter((a) => nodes.includes(a.target) && a.residDays.some((r) => r.date >= addDays(date, -1) && r.date <= addDays(date, 2))).map((a) => a.target);
    out.push({ date, title: n.title, src: n.src, url: n.url, categories: cats.map((c) => c.label), nodes, anomalies: anoms, explainsResidual: explains, label: 'external' });
  }
  return out.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function categoryCounts(ev: TaggedEvent[]): Record<string, number> {
  const c: Record<string, number> = {};
  for (const e of ev) for (const k of e.categories) c[k] = (c[k] || 0) + 1;
  return c;
}
