import React, { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { computeRollingSentiment } from '../utils/sentiment.ts';
import type { CorrelatedNewsEvent } from './CustomTooltip.tsx';

interface SentimentGaugeChartProps {
  events: CorrelatedNewsEvent[];
  volatilitySpikeHits: number;
  totalVolatilitySpikes: number;
  colors: {
    surface: string;
    panel2: string;
    border: string;
    text: string;
    muted: string;
    up: string;
    dn: string;
    amb: string;
    bid: string;
  };
}

const GAUGE_ZONES = [
  { name: 'Strong Pessimism', value: 22, color: '#d94841' },
  { name: 'Pessimism', value: 18, color: '#f07b62' },
  { name: 'Neutral', value: 20, color: '#7a8f85' },
  { name: 'Optimism', value: 18, color: '#45b884' },
  { name: 'Strong Optimism', value: 22, color: '#1ea968' },
];

export const SentimentGaugeChart: React.FC<SentimentGaugeChartProps> = ({
  events,
  volatilitySpikeHits,
  totalVolatilitySpikes,
  colors,
}) => {
  const [windowSize, setWindowSize] = useState<10 | 20 | 40>(20);

  const stats = useMemo(
    () => computeRollingSentiment(events, windowSize),
    [events, windowSize],
  );

  // Map rollingScore [-1, +1] -> needle rotation [-90deg, +90deg]
  const clampedScore = Math.max(-1, Math.min(1, stats.rollingScore));
  const needleAngleDeg = clampedScore * 90;

  const toneColor =
    stats.regime === 'extreme_optimism' || stats.regime === 'optimism'
      ? colors.up
      : stats.regime === 'extreme_pessimism' || stats.regime === 'pessimism'
        ? colors.dn
        : colors.muted;

  const total = Math.max(1, stats.sampleSize);
  const bullPct = Math.round((stats.bullCount / total) * 100);
  const bearPct = Math.round((stats.bearCount / total) * 100);
  const neutPct = Math.max(0, 100 - bullPct - bearPct);

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(220px, 270px) minmax(0, 1fr)',
        gap: 14,
        alignItems: 'center',
        padding: '10px 14px',
        borderTop: `1px solid ${colors.border}`,
        background: colors.surface,
      }}
    >
      {/* Semi-circular Recharts PieChart Gauge with smooth SVG needle */}
      <div
        dir="ltr"
        style={{
          position: 'relative',
          width: '100%',
          height: 128,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div style={{ width: '100%', height: 112 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={GAUGE_ZONES}
                dataKey="value"
                cx="50%"
                cy="88%"
                startAngle={180}
                endAngle={0}
                innerRadius={52}
                outerRadius={76}
                paddingAngle={2}
                stroke="none"
                isAnimationActive={false}
              >
                {GAUGE_ZONES.map((z) => (
                  <Cell key={z.name} fill={z.color} fillOpacity={0.88} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Animated Needle Overlay */}
        <svg
          viewBox="0 0 200 112"
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: 112,
            pointerEvents: 'none',
          }}
        >
          <g
            style={{
              transformOrigin: '100px 98px',
              transform: `rotate(${needleAngleDeg.toFixed(1)}deg)`,
              transition: 'transform 580ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <polygon points="97.5,98 102.5,98 100,32" fill={colors.text} />
          </g>
          <circle cx="100" cy="98" r="6" fill={toneColor} stroke={colors.surface} strokeWidth="2" />
          <text x="16" y="106" fontSize="8.5" fill={colors.dn} fontFamily="var(--mono)">
            -100
          </text>
          <text x="95" y="16" fontSize="8.5" fill={colors.muted} fontFamily="var(--mono)">
            0
          </text>
          <text x="162" y="106" fontSize="8.5" fill={colors.up} fontFamily="var(--mono)">
            +100
          </text>
        </svg>

        <div
          style={{
            marginTop: -6,
            fontSize: 10.5,
            fontFamily: 'var(--mono)',
            color: colors.muted,
            display: 'flex',
            gap: 10,
          }}
        >
          <span style={{ color: colors.dn }}>Pessimism</span>
          <span>·</span>
          <span style={{ color: colors.up }}>Optimism</span>
        </div>
      </div>

      {/* Right side: Rolling average summary, window selector, breakdown & 14D trend */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
            <b style={{ fontSize: 12.5, color: colors.text }}>
              شاخص میانگین متحرک احساسات اخبار
            </b>
            <span
              className="num"
              dir="ltr"
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: toneColor,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {stats.rollingIndex > 0 ? '+' : ''}
              {stats.rollingIndex}
            </span>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                color: toneColor,
                border: `1px solid ${toneColor}`,
                borderRadius: 3,
                padding: '1px 7px',
              }}
            >
              {stats.regimeLabelFa} ({stats.regimeLabelEn})
            </span>
            {stats.deltaIndex !== null && (
              <span
                className="num"
                dir="ltr"
                style={{
                  fontSize: 11,
                  color: stats.deltaIndex >= 0 ? colors.up : colors.dn,
                }}
                title="تغییر نسبت به پنجرهٔ خبری قبلی"
              >
                {stats.deltaIndex >= 0 ? '▲ +' : '▼ '}
                {stats.deltaIndex} pts vs prev {windowSize}
              </span>
            )}
          </div>

          <span className="t-ranges" role="group" aria-label="پنجره میانگین متحرک اخبار">
            {([10, 20, 40] as const).map((w) => (
              <button
                key={w}
                type="button"
                className={windowSize === w ? 'on' : ''}
                onClick={() => setWindowSize(w)}
              >
                {w} خبر
              </button>
            ))}
          </span>
        </div>

        {/* Polarity distribution bar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div
            style={{
              display: 'flex',
              height: 7,
              borderRadius: 4,
              overflow: 'hidden',
              background: colors.panel2,
              border: `1px solid ${colors.border}`,
            }}
          >
            <div
              style={{
                width: `${bullPct}%`,
                background: colors.up,
                transition: 'width 400ms ease',
              }}
              title={`خوش‌بین: ${stats.bullCount} (${bullPct}%)`}
            />
            <div
              style={{
                width: `${neutPct}%`,
                background: colors.muted,
                opacity: 0.45,
                transition: 'width 400ms ease',
              }}
              title={`خنثی: ${stats.neutralCount} (${neutPct}%)`}
            />
            <div
              style={{
                width: `${bearPct}%`,
                background: colors.dn,
                transition: 'width 400ms ease',
              }}
              title={`بدبین: ${stats.bearCount} (${bearPct}%)`}
            />
          </div>
          <div
            className="num"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: 10,
              fontSize: 10.5,
              color: colors.muted,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <span>
              <b style={{ color: colors.up }}>خوش‌بین {bullPct}%</b> ({stats.bullCount}) · خنثی{' '}
              {neutPct}% ({stats.neutralCount}) ·{' '}
              <b style={{ color: colors.dn }}>بدبین {bearPct}%</b> ({stats.bearCount})
            </span>
            <span>
              هم‌زمانی اخبار با جهش نوسان قیمت:{' '}
              <b style={{ color: colors.amb }}>
                {volatilitySpikeHits} از {totalVolatilitySpikes} جهش
              </b>
            </span>
          </div>
        </div>

        {/* Compact 14-day rolling sentiment micro-bars */}
        {stats.dailyTrend.length >= 2 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 10, color: colors.muted, flexShrink: 0 }}>
              روند روزانه ({stats.dailyTrend.length}D):
            </span>
            <div
              dir="ltr"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 3,
                height: 24,
                flex: 1,
                maxWidth: 340,
              }}
            >
              {stats.dailyTrend.map((d) => {
                const h = Math.max(3, Math.round(Math.abs(d.avgScore) * 18));
                const barColor =
                  d.avgScore >= 0.12
                    ? colors.up
                    : d.avgScore <= -0.12
                      ? colors.dn
                      : colors.muted;
                return (
                  <div
                    key={d.date}
                    title={`${d.date}: avg ${(d.avgScore * 100).toFixed(0)} (${d.count} headlines)`}
                    style={{
                      flex: 1,
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: h,
                        borderRadius: 1.5,
                        background: barColor,
                        opacity: Math.abs(d.avgScore) < 0.12 ? 0.45 : 0.9,
                        transform:
                          d.avgScore > 0
                            ? `translateY(-${Math.round(h / 2)}px)`
                            : d.avgScore < 0
                              ? `translateY(${Math.round(h / 2)}px)`
                              : 'none',
                        transition: 'height 300ms ease',
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
