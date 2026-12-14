// ALX Insight Engine — shared types.
// Every number that leaves the engine is a `Traced` value (P1): id + v + unit + ts + src + freshness.

export type Freshness = 'LIVE' | 'EOD' | 'LAST' | 'DLY' | 'MAN' | 'STALE' | 'SNAP' | 'SIM' | 'MIS' | 'NA';

/** P4 epistemic label: fact = observed data, inference = computed/derived, assumption = parameter, external = outside knowledge (needs verification). */
export type Epistemic = 'fact' | 'inference' | 'assumption' | 'external';

export interface QuoteLike {
  id: string;
  v: number;
  ts: string;
  src: string;
  cad?: string;
  delayed?: boolean;
  flags?: string[];
  note?: string;
}

export interface DailyPoint {
  date: string; // trading date YYYY-MM-DD
  v: number;
  src: string;
}

export interface NewsLike {
  t: string;
  title: string;
  src: string;
  url: string;
  summary?: string;
}

export interface InstrumentMeta {
  id: string;
  unit?: string;
  freq?: string;
  [k: string]: unknown;
}

/** Abstraction over Hub/Store (server) or any fixture (tests, sample report). */
export interface DataSource {
  instruments(): Record<string, InstrumentMeta>;
  /** latest quote per source for an instrument */
  latest(id: string): QuoteLike[];
  /** best-source daily history, ascending */
  history(id: string, days: number): DailyPoint[];
  news(limit: number): NewsLike[];
  /** epoch ms */
  now(): number;
}

export interface Traced {
  id: string;
  v: number;
  unit: string;
  ts: string;
  src: string;
  fresh: Freshness;
  /** quality weight in [0,1] (P2) */
  w: number;
  label: Epistemic;
  formula?: string;
  inputs?: Traced[];
  div?: Array<{ src: string; v: number; ts: string }>;
  note?: string;
}

export interface ParamValue {
  key: string;
  v: number | null;
  unit: string;
  verified_at: string | null;
  note?: string;
  src?: string;
}

export interface Missing {
  id: string;
  reason: string;
}

export interface SignalResult {
  id: string;
  group: string;
  label: string;
  unit: string;
  formula: string;
  value: Traced | null;
  missing: Missing[];
  history: Array<[string, number]>;
  stats: SeriesStats | null;
  interp: string;
}

export interface SeriesStats {
  n: number;
  last: number;
  d1: number | null;
  d5: number | null;
  d21: number | null;
  z60: number | null;
  z250: number | null;
  pct1y: number | null;
  vol20: number | null;
  regime: 'trend-up' | 'trend-down' | 'range' | 'high-vol' | 'insufficient';
  breakFlag: boolean;
  levelBreak: 'above-1y-high' | 'below-1y-low' | null;
}

export interface Quantiles {
  p10: number;
  p50: number;
  p90: number;
}

export interface ForecastPoint extends Quantiles {
  id: string;
  unit: string;
  h: number; // trading days
  horizon: string; // label
  origin: string; // date of last observation used
  spot: number;
  layers: Record<string, { center: number; sigma: number; weight: number } | null>;
  confidence: ConfidenceResult;
  probUp: number;
}

export interface ConfidenceResult {
  score: number;
  level: 'بالا' | 'متوسط' | 'پایین';
  parts: { quality: number; agreement: number; regime: number; skill: number };
  reasons: string[];
}
