// Shared test fixtures: config from the real config.yaml + an in-memory DataSource.
import fs from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';
import type { AnalysisConfig } from '../../src/analysis/config.ts';
import type { DailyPoint, DataSource, InstrumentMeta, NewsLike, QuoteLike } from '../../src/analysis/types.ts';

export const NOW = '2026-12-14T19:30:00Z';

export function testCfg(patch: Partial<AnalysisConfig> = {}): AnalysisConfig {
  const raw = load(fs.readFileSync(path.join(process.cwd(), 'config.yaml'), 'utf-8')) as { analysis: AnalysisConfig };
  const a = JSON.parse(JSON.stringify(raw.analysis)) as AnalysisConfig;
  a.now_override = NOW;
  return Object.assign(a, patch);
}

export function memDS(opts: {
  inst: Record<string, InstrumentMeta>;
  hist?: Record<string, DailyPoint[]>;
  latest?: Record<string, QuoteLike[]>;
  news?: NewsLike[];
}): DataSource {
  return {
    instruments: () => opts.inst,
    latest: (id) => opts.latest?.[id] ?? [],
    history: (id) => opts.hist?.[id] ?? [],
    news: () => opts.news ?? [],
    now: () => Date.parse(NOW),
  };
}

/** business-day dates ending at `end` */
export function bdays(n: number, end = '2026-12-11'): string[] {
  const out: string[] = [];
  const d = new Date(`${end}T00:00:00Z`);
  while (out.length < n) {
    if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) out.unshift(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return out;
}

export const series = (dates: string[], f: (i: number) => number, src = 'TEST'): DailyPoint[] => dates.map((date, i) => ({ date, v: f(i), src }));
