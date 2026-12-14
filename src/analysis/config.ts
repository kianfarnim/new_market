// Analysis configuration (config.yaml → analysis:). P9: every technical/policy coefficient lives in config
// with a verified_at date; the code holds NO numeric policy defaults. A missing parameter makes the dependent
// signal "not computable" instead of silently using a guess.

import type { ParamValue } from './types.ts';

export interface CausalEdgeCfg {
  from: string;
  to: string;
  sign: '+' | '-' | '?';
  lag_days?: number;
  mechanism: string;
  kind?: 'causal' | 'identity';
}

export interface AnalysisConfig {
  enabled?: boolean;
  recompute_seconds?: number;
  now_override?: string; // tests / sample reports only
  windows: {
    z_short: number;
    z_long: number;
    pct_days: number;
    vol: number;
    corr: number;
    attribution: number;
    granger_maxlag: number;
    min_obs: number;
    break_short: number;
    break_long: number;
    break_vol_ratio: number;
  };
  quality_weights: Record<string, number>;
  freshness_days: Record<string, number>;
  div_tolerance_pct: { rt: number; d: number };
  derived_tolerance_days: Record<string, number>;
  publication_lag_days?: Record<string, number>;
  params: Record<string, { v: number | null; unit?: string; verified_at?: string | null; note?: string; src?: string }>;
  trader: {
    sell_ref: string; // e.g. LME_CASH
    sell_qp: 'M+1_avg' | 'M_avg' | 'BL_date';
    buy_ref: string; // SMM_AO | SHFE_AO | WA_FOB
    buy_ref_fallback?: string;
    buy_qp: 'M_avg' | 'M-1_avg' | 'BL_date';
    buy_fob?: { mode?: 'series' | 'fixed' | 'formula'; fixed_usd_t?: number | null; formula?: { ref?: string | null; mult?: number | null; add_usd_t?: number | null } };
    tolling_fee_usd_t: number | null;
    logistics_usd_t_al: number | null;
    alumina_freight_usd_t: number | null;
    finance_rate?: { mode?: 'floating' | 'fixed'; fixed_pct?: number | null };
    finance_days: number | null;
    finance_spread_pct: number | null;
    hedge_cost_usd_t: number | null;
    volume_t: number | null;
  };
  horizons: Array<{ h: number; label: string }>;
  forecast_targets: string[];
  monte_carlo: { paths: number; seed: number };
  ensemble_prior: Record<string, number>;
  confidence_weights: { quality: number; agreement: number; regime: number; skill: number };
  confidence_cuts: { high: number; medium: number };
  backtest: { min_train: number; step: number; horizons: number[]; max_origins: number };
  scenario_sigma_bands: { inner: number; outer: number };
  attribution_factors: Record<string, string[]>;
  causal_prior: CausalEdgeCfg[];
  news_taxonomy: Array<{ id: string; label: string; re: string; nodes: string[] }>;
  alerts: { enabled: boolean; cooldown_minutes?: number };
}

export class Params {
  constructor(private cfg: AnalysisConfig) {}

  get(key: string): ParamValue {
    const p = this.cfg.params?.[key];
    if (!p) return { key, v: null, unit: '', verified_at: null, note: 'not defined in config.yaml → analysis.params' };
    return {
      key,
      v: typeof p.v === 'number' && Number.isFinite(p.v) ? p.v : null,
      unit: p.unit || '',
      verified_at: p.verified_at ?? null,
      note: p.note,
      src: p.src,
    };
  }

  /** list of params that are used but unverified (verified_at null) */
  unverified(keys: string[]): ParamValue[] {
    return keys.map((k) => this.get(k)).filter((p) => !p.verified_at);
  }

  all(): ParamValue[] {
    return Object.keys(this.cfg.params || {}).map((k) => this.get(k));
  }
}

export function requireAnalysisConfig(raw: unknown): AnalysisConfig | null {
  if (!raw || typeof raw !== 'object') return null;
  const c = raw as AnalysisConfig;
  if (!c.windows || !c.quality_weights || !c.horizons) return null;
  return c;
}
