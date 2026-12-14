import React from 'react';

export interface CorrelatedNewsEvent {
  id: string;
  title: string;
  src: string;
  url: string;
  publishedAt: string;
  date: string;
  tsMs: number;
  sentiment: 'bull' | 'bear' | 'neutral';
  sentimentScore?: number;
  sentimentIndex?: number;
  matchedTerms?: string[];
  impact: 'high' | 'medium' | 'low';
  category: string;
  priceOnDate: number | null;
  priceDeltaPct: number | null;
}

export interface TooltipChartPoint {
  key: string;
  label: string;
  fullTime: string;
  isoTs?: string;
  price: number;
  prevPrice?: number;
  bid?: number;
  ask?: number;
  cashPrice?: number;
  source: string;
  newsEvents?: CorrelatedNewsEvent[];
  volatilityPct?: number;
  isVolatilitySpike?: boolean;
  newsScatterY?: number | null;
}

export interface TooltipThemeColors {
  tooltipBg: string;
  border: string;
  text: string;
  muted: string;
  up: string;
  dn: string;
  amb?: string;
  bid: string;
  ask: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: TooltipChartPoint }>;
  colors: TooltipThemeColors;
  lineColor: string;
}

function fmtExactPrice(v: number | undefined, dp = 4): string {
  if (typeof v !== 'number' || !Number.isFinite(v)) return '—';
  return v.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: dp,
  });
}

export const CustomTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  colors,
  lineColor,
}) => {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0]?.payload;
  if (!pt || !Number.isFinite(pt.price)) return null;

  const hasPrev = typeof pt.prevPrice === 'number' && Number.isFinite(pt.prevPrice) && pt.prevPrice !== 0;
  const delta = hasPrev ? pt.price - (pt.prevPrice as number) : null;
  const deltaPct = hasPrev && delta !== null ? (delta / (pt.prevPrice as number)) * 100 : null;
  const hasSpread = typeof pt.bid === 'number' && typeof pt.ask === 'number';
  const spread = hasSpread ? (pt.ask as number) - (pt.bid as number) : null;
  const hasCash = typeof pt.cashPrice === 'number' && Number.isFinite(pt.cashPrice);
  const newsEvents = pt.newsEvents && pt.newsEvents.length > 0 ? pt.newsEvents : null;

  return (
    <div
      style={{
        background: colors.tooltipBg,
        border: `1px solid ${colors.border}`,
        borderRadius: 4,
        padding: '9px 12px',
        fontSize: 12,
        color: colors.text,
        fontFamily: 'var(--mono)',
        fontVariantNumeric: 'tabular-nums',
        boxShadow: '0 6px 16px rgba(0,0,0,0.22)',
        minWidth: 215,
        maxWidth: 340,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 10,
          color: colors.muted,
          fontSize: 10.5,
          marginBottom: 5,
          borderBottom: `1px dashed ${colors.border}`,
          paddingBottom: 4,
        }}
      >
        <span>{pt.fullTime}</span>
        <span>{pt.source}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 }}>
        <span style={{ color: colors.muted, fontSize: 11 }}>LME 3M / ALI</span>
        <span style={{ fontWeight: 700, fontSize: 15, color: lineColor }}>
          ${fmtExactPrice(pt.price, 4)} <small style={{ fontSize: 10, color: colors.muted }}>USD/mt</small>
        </span>
      </div>

      {hasCash && (
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginTop: 3 }}>
          <span style={{ color: colors.bid }}>LME Cash</span>
          <span>
            ${fmtExactPrice(pt.cashPrice, 2)} (C−3M:{' '}
            {(pt.cashPrice as number) - pt.price >= 0 ? '+' : ''}
            {((pt.cashPrice as number) - pt.price).toFixed(2)})
          </span>
        </div>
      )}

      {delta !== null && deltaPct !== null && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 11,
            marginTop: 3,
            color: delta >= 0 ? colors.up : colors.dn,
          }}
        >
          <span style={{ color: colors.muted }}>Δ vs prev point</span>
          <span>
            {delta >= 0 ? '+' : ''}
            {fmtExactPrice(delta, 4)} ({deltaPct >= 0 ? '+' : ''}
            {deltaPct.toFixed(3)}%)
          </span>
        </div>
      )}

      {typeof pt.volatilityPct === 'number' && Number.isFinite(pt.volatilityPct) && pt.volatilityPct > 0 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 10.5,
            marginTop: 3,
          }}
        >
          <span style={{ color: colors.muted }}>Volatility |Δ%|</span>
          <span
            style={{
              fontWeight: pt.isVolatilitySpike ? 700 : 500,
              color: pt.isVolatilitySpike ? (colors.amb || colors.dn) : colors.text,
            }}
          >
            {pt.volatilityPct.toFixed(2)}%
            {pt.isVolatilitySpike ? ' · SPIKE' : ''}
          </span>
        </div>
      )}

      {hasSpread && (
        <div
          style={{
            marginTop: 5,
            paddingTop: 4,
            borderTop: `1px dashed ${colors.border}`,
            fontSize: 11,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: colors.bid }}>Bid</span>
            <span>${fmtExactPrice(pt.bid, 4)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: colors.ask }}>Ask</span>
            <span>${fmtExactPrice(pt.ask, 4)}</span>
          </div>
          {spread !== null && (
            <div style={{ display: 'flex', justifyContent: 'space-between', color: colors.muted }}>
              <span>Spread</span>
              <span>${fmtExactPrice(spread, 2)}</span>
            </div>
          )}
        </div>
      )}

      {newsEvents && (
        <div
          style={{
            marginTop: 6,
            paddingTop: 5,
            borderTop: `1px solid ${colors.border}`,
            fontFamily: 'Vazirmatn, system-ui, sans-serif',
            fontSize: 11,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', color: colors.muted, fontSize: 10, fontWeight: 700, letterSpacing: '0.02em' }}>
            <span>NEWS MARKERS ({newsEvents.length})</span>
            {pt.isVolatilitySpike && (
              <span style={{ color: colors.amb || colors.dn }}>VOLATILITY CORRELATED</span>
            )}
          </div>
          {newsEvents.slice(0, 3).map((ev) => {
            const dotColor =
              ev.sentiment === 'bull'
                ? colors.up
                : ev.sentiment === 'bear'
                  ? colors.dn
                  : colors.bid;
            const shortTitle =
              ev.title.length > 84 ? `${ev.title.slice(0, 83)}…` : ev.title;
            const scoreIdx =
              typeof ev.sentimentIndex === 'number'
                ? ev.sentimentIndex
                : typeof ev.sentimentScore === 'number'
                  ? Math.round(ev.sentimentScore * 100)
                  : null;
            return (
              <div
                key={ev.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 6,
                  lineHeight: 1.35,
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: dotColor,
                    marginTop: 4,
                    flexShrink: 0,
                  }}
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ color: colors.text, fontWeight: 600, wordBreak: 'break-word' }}>
                    {shortTitle}
                  </div>
                  <div style={{ color: colors.muted, fontSize: 9.5, fontFamily: 'var(--mono)' }}>
                    {ev.src} ·{' '}
                    <span style={{ color: dotColor, fontWeight: 700 }}>
                      {ev.sentiment === 'bull' ? 'Bullish' : ev.sentiment === 'bear' ? 'Bearish' : 'Neutral'}
                      {scoreIdx !== null ? ` (${scoreIdx > 0 ? '+' : ''}${scoreIdx})` : ''}
                    </span>
                    {ev.impact === 'high' ? ' · HIGH' : ''}
                  </div>
                  {ev.matchedTerms && ev.matchedTerms.length > 0 && (
                    <div style={{ color: colors.muted, fontSize: 9, opacity: 0.85 }}>
                      signals: {ev.matchedTerms.slice(0, 4).join(', ')}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          {newsEvents.length > 3 && (
            <div style={{ color: colors.muted, fontSize: 9.5 }}>
              +{newsEvents.length - 3} more headline(s) on this marker
            </div>
          )}
        </div>
      )}
    </div>
  );
};
