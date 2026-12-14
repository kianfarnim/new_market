import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export type FxPairOption = 'IRR_FREE' | 'IRR_CEX' | 'USDCNY' | 'EURUSD' | 'DXY';

interface AlignedCorrelationPoint {
  date: string;
  label?: string;
  aluminiumPrice: number;
  fxRate: number;
  aluminiumSrc: string;
  fxSrc: string;
  impliedIrrPerKg: number | null;
}

interface FxCorrelationPayload {
  pair: FxPairOption;
  days: number;
  isIrrPair: boolean;
  pointsCount: number;
  series: AlignedCorrelationPoint[];
  metrics: {
    pearsonLevel: number | null;
    pearsonReturns: number | null;
    aluminiumChangePct: number | null;
    fxChangePct: number | null;
    latestAluminium: number | null;
    latestFx: number | null;
    impliedIrrPerKg: number | null;
  };
  secondarySource: {
    provider: string;
    state: string;
    lastUpdateUtc: string | null;
    nextUpdateUtc: string | null;
    fetchedAt: string | null;
    rates: {
      usdIrrGlobal: number | null;
      usdIrrFree: number | null;
      usdTomanFree: number | null;
      usdIrrCex: number | null;
      usdCny: number | null;
      eurUsd: number | null;
      usdAed: number | null;
      dxy: number | null;
    };
  };
}

const PAIR_META: Record<
  FxPairOption,
  { label: string; short: string; unit: string; dp: number; axisLabel: string }
> = {
  IRR_FREE: {
    label: 'USD/IRR (دلار بازار آزاد · TGJU)',
    short: 'USD/IRR آزاد',
    unit: 'IRR',
    dp: 0,
    axisLabel: 'USD/IRR (ریال)',
  },
  IRR_CEX: {
    label: 'USD/IRR (حواله مرکز مبادله / ER-API)',
    short: 'USD/IRR مبادله',
    unit: 'IRR',
    dp: 0,
    axisLabel: 'USD/IRR (ریال)',
  },
  USDCNY: {
    label: 'USD/CNY (دلار/یوان · ECB/Yahoo)',
    short: 'USD/CNY',
    unit: 'CNY',
    dp: 4,
    axisLabel: 'USD/CNY',
  },
  EURUSD: {
    label: 'EUR/USD (یورو/دلار · ECB/Yahoo)',
    short: 'EUR/USD',
    unit: 'USD',
    dp: 4,
    axisLabel: 'EUR/USD',
  },
  DXY: {
    label: 'DXY (شاخص دلار آمریکا · Yahoo)',
    short: 'DXY Index',
    unit: 'idx',
    dp: 2,
    axisLabel: 'DXY',
  },
};

function getThemeColors() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  return isDark
    ? {
        surface: '#111d19',
        panel2: '#192923',
        border: '#2e463c',
        text: '#e8f2ea',
        muted: '#9bb6a8',
        grid: '#233830',
        accent: '#39c095',
        accentFg: '#071a13',
        aluLine: '#31d088',
        fxLine: '#ff9f1c',
        up: '#31d088',
        dn: '#f06e62',
        amb: '#f2b84b',
        tooltipBg: '#0c1512',
      }
    : {
        surface: '#fffef9',
        panel2: '#f2f6ee',
        border: '#c7d6c5',
        text: '#1c3b32',
        muted: '#536d61',
        grid: '#dfe8dc',
        accent: '#155f4e',
        accentFg: '#ffffff',
        aluLine: '#155f4e',
        fxLine: '#c8640a',
        up: '#1b935b',
        dn: '#c23f36',
        amb: '#b56e08',
        tooltipBg: '#ffffff',
      };
}

function fmtNum(v: number | null | undefined, dp = 2): string {
  if (typeof v !== 'number' || !Number.isFinite(v)) return '—';
  return v.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
}

function fmtFxAxisTick(v: number, isIrr: boolean, dp: number): string {
  if (!Number.isFinite(v)) return '';
  if (isIrr) {
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)}M`;
    if (v >= 1_000) return `${Math.round(v / 1_000)}K`;
    return `${Math.round(v)}`;
  }
  return v.toFixed(dp > 2 ? 3 : dp);
}

function describePearson(r: number | null): { text: string; tone: 'pos' | 'neg' | 'flat' } {
  if (r === null || !Number.isFinite(r)) return { text: 'داده کافی نیست', tone: 'flat' };
  const abs = Math.abs(r);
  if (abs < 0.2) return { text: 'همبستگی خنثی / ضعیف', tone: 'flat' };
  if (r > 0) {
    return {
      text: abs >= 0.65 ? 'همبستگی مثبت قوی' : 'همبستگی مثبت متوسط',
      tone: 'pos',
    };
  }
  return {
    text: abs >= 0.65 ? 'همبستگی منفی قوی' : 'همبستگی منفی متوسط',
    tone: 'neg',
  };
}

interface CustomDualTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: AlignedCorrelationPoint }>;
  colors: ReturnType<typeof getThemeColors>;
  pairMeta: (typeof PAIR_META)[FxPairOption];
  isIrr: boolean;
}

const DualAxisTooltip: React.FC<CustomDualTooltipProps> = ({
  active,
  payload,
  colors,
  pairMeta,
  isIrr,
}) => {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0]?.payload;
  if (!pt) return null;

  return (
    <div
      dir="ltr"
      style={{
        background: colors.tooltipBg,
        border: `1px solid ${colors.border}`,
        borderRadius: 6,
        padding: '10px 12px',
        color: colors.text,
        fontSize: 12,
        minWidth: 235,
        boxShadow: '0 8px 24px rgba(0,0,0,0.28)',
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: 6, fontVariantNumeric: 'tabular-nums' }}>
        {pt.date}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, marginBottom: 4 }}>
        <span style={{ color: colors.aluLine, fontWeight: 600 }}>Aluminium (LME 3M)</span>
        <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
          ${fmtNum(pt.aluminiumPrice, 2)}/mt
        </span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, marginBottom: 4 }}>
        <span style={{ color: colors.fxLine, fontWeight: 600 }}>{pairMeta.short}</span>
        <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
          {fmtNum(pt.fxRate, pairMeta.dp)} {pairMeta.unit}
        </span>
      </div>

      {isIrr && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 14,
            fontSize: 11,
            color: colors.muted,
            marginBottom: 4,
          }}
        >
          <span>Toman Equivalent</span>
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>
            {fmtNum(Math.round(pt.fxRate / 10), 0)} IRT
          </span>
        </div>
      )}

      {pt.impliedIrrPerKg !== null && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 14,
            fontSize: 11.5,
            borderTop: `1px solid ${colors.border}`,
            paddingTop: 5,
            marginTop: 5,
          }}
        >
          <span style={{ color: colors.muted }}>Implied Ingot Parity</span>
          <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
            {fmtNum(Math.round(pt.impliedIrrPerKg / 10), 0)} IRT/kg
          </span>
        </div>
      )}

      <div style={{ marginTop: 6, fontSize: 10.5, color: colors.muted }}>
        Alu: {pt.aluminiumSrc} · FX: {pt.fxSrc}
      </div>
    </div>
  );
};

export const AluminiumFxCorrelationChart: React.FC = () => {
  const [pair, setPair] = useState<FxPairOption>('IRR_FREE');
  const [days, setDays] = useState<30 | 90>(30);
  const [data, setData] = useState<FxCorrelationPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [colors, setColors] = useState(getThemeColors);

  useEffect(() => {
    const updateTheme = () => setColors(getThemeColors());
    const obs = new MutationObserver(updateTheme);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-skin'],
    });
    window.addEventListener('alx-theme-change', updateTheme);
    return () => {
      obs.disconnect();
      window.removeEventListener('alx-theme-change', updateTheme);
    };
  }, []);

  const loadCorrelation = useCallback(
    async (forceRefresh = false) => {
      try {
        if (forceRefresh) setRefreshing(true);
        const url = `/api/fx/correlation?pair=${encodeURIComponent(pair)}&days=${days}${forceRefresh ? '&refresh=1' : ''}&_t=${Date.now()}`;
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as FxCorrelationPayload;
        setData(json);
        setError('');
      } catch (e) {
        setError(e instanceof Error ? e.message : 'خطا در دریافت داده‌های همبستگی ارز');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [pair, days],
  );

  useEffect(() => {
    void loadCorrelation(false);
  }, [loadCorrelation]);

  // Keep synchronized with the 60-second market polling cadence
  useEffect(() => {
    const timer = window.setInterval(() => {
      void loadCorrelation(false);
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [loadCorrelation]);

  const chartData = useMemo(() => {
    return (data?.series || []).map((p) => ({
      ...p,
      label: p.date.slice(5),
    }));
  }, [data]);

  const { leftDomain, rightDomain } = useMemo<{
    leftDomain: [number, number];
    rightDomain: [number, number];
  }>(() => {
    if (chartData.length === 0) {
      return { leftDomain: [2600, 3100], rightDomain: [0, 100] };
    }
    const alus = chartData.map((p) => p.aluminiumPrice).filter(Number.isFinite);
    const fxs = chartData.map((p) => p.fxRate).filter(Number.isFinite);
    const aMin = Math.min(...alus);
    const aMax = Math.max(...alus);
    const aPad = Math.max(5, (aMax - aMin) * 0.14);

    const fMin = Math.min(...fxs);
    const fMax = Math.max(...fxs);
    const fSpan = fMax - fMin;
    const fPad = fSpan > 0 ? fSpan * 0.14 : Math.max(0.01, fMax * 0.02);

    return {
      leftDomain: [Number((aMin - aPad).toFixed(2)), Number((aMax + aPad).toFixed(2))],
      rightDomain: [
        Number(Math.max(0, fMin - fPad).toFixed(4)),
        Number((fMax + fPad).toFixed(4)),
      ],
    };
  }, [chartData]);

  const pairMeta = PAIR_META[pair];
  const pearsonInfo = describePearson(data?.metrics.pearsonLevel ?? null);
  const pearsonColor =
    pearsonInfo.tone === 'pos'
      ? colors.up
      : pearsonInfo.tone === 'neg'
        ? colors.dn
        : colors.muted;
  const secRates = data?.secondarySource.rates;

  return (
    <div style={{ color: colors.text }}>
      <div className="t-head">
        <b>FX CORR ⟩ نمودار دومحوره همبستگی آلومینیوم و نرخ ارز (Recharts Dual-Axis)</b>
        <div className="t-tools">
          <select
            aria-label="جفت‌ارز همبستگی"
            value={pair}
            onChange={(e) => setPair(e.target.value as FxPairOption)}
          >
            {(Object.keys(PAIR_META) as FxPairOption[]).map((k) => (
              <option key={k} value={k}>
                {PAIR_META[k].label}
              </option>
            ))}
          </select>

          <span className="t-ranges" role="group" aria-label="بازه همبستگی">
            <button
              type="button"
              className={days === 30 ? 'on' : ''}
              onClick={() => setDays(30)}
            >
              ۳۰ روز (1M)
            </button>
            <button
              type="button"
              className={days === 90 ? 'on' : ''}
              onClick={() => setDays(90)}
            >
              ۹۰ روز (3M)
            </button>
          </span>

          <button
            type="button"
            className="primary"
            disabled={refreshing}
            onClick={() => void loadCorrelation(true)}
          >
            {refreshing ? 'در حال دریافت…' : 'بروزرسانی نرخ ارز'}
          </button>
        </div>
      </div>

      {/* Live secondary FX rates + Pearson correlation bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px 16px',
          padding: '10px 14px',
          borderBottom: `1px solid ${colors.border}`,
          background: colors.panel2,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '3px 9px',
              borderRadius: 4,
              border: `1px solid ${pearsonColor}`,
              background:
                pearsonInfo.tone === 'pos'
                  ? 'rgba(49, 208, 136, 0.12)'
                  : pearsonInfo.tone === 'neg'
                    ? 'rgba(240, 110, 98, 0.12)'
                    : 'rgba(142, 153, 164, 0.10)',
              color: pearsonColor,
              fontSize: 12.5,
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <span dir="ltr">
              Pearson r ={' '}
              {data?.metrics.pearsonLevel !== null && data?.metrics.pearsonLevel !== undefined
                ? `${data.metrics.pearsonLevel >= 0 ? '+' : ''}${data.metrics.pearsonLevel.toFixed(2)}`
                : '—'}
            </span>
            <span style={{ fontWeight: 500, fontSize: 11.5 }}>({pearsonInfo.text})</span>
          </span>

          {data?.metrics.pearsonReturns !== null && data?.metrics.pearsonReturns !== undefined && (
            <span className="num" style={{ fontSize: 11.5, color: colors.muted }}>
              همبستگی بازده روزانه:{' '}
              <b dir="ltr" style={{ color: colors.text }}>
                {data.metrics.pearsonReturns >= 0 ? '+' : ''}
                {data.metrics.pearsonReturns.toFixed(2)}
              </b>
            </span>
          )}

          {data?.metrics.impliedIrrPerKg !== null &&
            data?.metrics.impliedIrrPerKg !== undefined && (
              <span className="num" style={{ fontSize: 12, color: colors.text }}>
                برابری ریالی شمش:{' '}
                <b>{fmtNum(Math.round(data.metrics.impliedIrrPerKg / 10), 0)} تومان/kg</b>{' '}
                <span style={{ color: colors.muted, fontSize: 11 }}>
                  ({fmtNum(data.metrics.impliedIrrPerKg, 0)} ریال)
                </span>
              </span>
            )}
        </div>

        <div
          className="num"
          style={{
            display: 'flex',
            gap: 14,
            flexWrap: 'wrap',
            fontSize: 11.5,
            color: colors.muted,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <span>
            USD/IRR آزاد (TGJU):{' '}
            <b style={{ color: colors.fxLine }}>
              {secRates?.usdIrrFree ? `${fmtNum(secRates.usdIrrFree, 0)} ﷼` : '—'}
            </b>
            {secRates?.usdTomanFree ? ` (${fmtNum(secRates.usdTomanFree, 0)} ت)` : ''}
          </span>
          <span>
            USD/IRR (ER-API):{' '}
            <b style={{ color: colors.text }}>
              {secRates?.usdIrrGlobal ? `${fmtNum(secRates.usdIrrGlobal, 0)} ﷼` : '—'}
            </b>
          </span>
          <span>
            USD/CNY: <b style={{ color: colors.text }}>{fmtNum(secRates?.usdCny, 4)}</b>
          </span>
          <span>
            EUR/USD: <b style={{ color: colors.text }}>{fmtNum(secRates?.eurUsd, 4)}</b>
          </span>
          <span>
            نقاط هم‌تراز: <b style={{ color: colors.text }}>{chartData.length}</b>
          </span>
        </div>
      </div>

      {loading && chartData.length === 0 ? (
        <div className="t-empty">در حال دریافت نرخ ارز از منابع ثانویه و محاسبهٔ همبستگی…</div>
      ) : error && chartData.length === 0 ? (
        <div className="t-empty">
          خطا در دریافت داده‌های همبستگی: {error}{' '}
          <button type="button" onClick={() => void loadCorrelation(true)} style={{ marginInlineStart: 8 }}>
            تلاش مجدد
          </button>
        </div>
      ) : chartData.length === 0 ? (
        <div className="t-empty">دادهٔ تاریخ‌دار کافی برای رسم نمودار همبستگی یافت نشد.</div>
      ) : (
        <>
          <div dir="ltr" style={{ width: '100%', height: 310, padding: '12px 8px 4px 8px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 16, bottom: 4, left: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke={colors.muted}
                  tick={{ fill: colors.muted, fontSize: 11 }}
                  minTickGap={22}
                />
                <YAxis
                  yAxisId="left"
                  orientation="left"
                  domain={leftDomain}
                  stroke={colors.aluLine}
                  tick={{ fill: colors.aluLine, fontSize: 11 }}
                  tickFormatter={(v: number) => `$${v.toFixed(0)}`}
                  width={62}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={rightDomain}
                  stroke={colors.fxLine}
                  tick={{ fill: colors.fxLine, fontSize: 11 }}
                  tickFormatter={(v: number) => fmtFxAxisTick(v, Boolean(data?.isIrrPair), pairMeta.dp)}
                  width={64}
                />
                <Tooltip
                  cursor={{ stroke: colors.muted, strokeDasharray: '3 3', strokeOpacity: 0.55 }}
                  content={
                    <DualAxisTooltip
                      colors={colors}
                      pairMeta={pairMeta}
                      isIrr={Boolean(data?.isIrrPair)}
                    />
                  }
                />
                <Legend
                  verticalAlign="top"
                  height={28}
                  wrapperStyle={{ fontSize: 12, color: colors.text }}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="aluminiumPrice"
                  name="Aluminium LME 3M (USD/mt · Left)"
                  stroke={colors.aluLine}
                  strokeWidth={2.4}
                  dot={{ r: chartData.length > 45 ? 0 : 3, fill: colors.aluLine, strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="fxRate"
                  name={`${pairMeta.axisLabel} (Right)`}
                  stroke={colors.fxLine}
                  strokeWidth={2.2}
                  strokeDasharray="5 3"
                  dot={{ r: chartData.length > 45 ? 0 : 2.8, fill: colors.fxLine, strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="t-note">
            منبع قیمت آلومینیوم: MetalCharts (`ALI`) + Westmetall (`LME 3M`) · منبع ثانویه نرخ ارز:{' '}
            {data?.secondarySource.provider || 'ExchangeRate-API + TGJU + ECB'}. تغییر بازه یا جفت‌ارز، همبستگی
            پیرسون (Pearson r) و محور دوم را به‌صورت زنده بازمحاسبه می‌کند.
          </div>
        </>
      )}
    </div>
  );
};
