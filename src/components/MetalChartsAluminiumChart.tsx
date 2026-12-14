import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CustomTooltip,
  type CorrelatedNewsEvent,
  type TooltipChartPoint,
} from './CustomTooltip.tsx';
import { IntervalSelector, type PriceInterval } from './IntervalSelector.tsx';
import {
  NewsEventsStrip,
  type NewsEventsMeta,
  type SentimentFilter,
} from './NewsEventsStrip.tsx';
import { SentimentGaugeChart } from './SentimentGaugeChart.tsx';
import {
  AlertToastNotification,
  PriceAlertBar,
  type PriceAlertToast,
} from './PriceAlertBar.tsx';

export interface MetalChartsLatest {
  symbol: string;
  price: number;
  change24h?: number;
  changePercent24h?: number;
  high24h?: number;
  low24h?: number;
  open24h?: number;
  bid?: number;
  ask?: number;
  exchange: string;
  currency: string;
  unit: string;
  stale: boolean;
  timestamp: string;
  fetchedAt: string;
  rateLimitRemaining?: string;
}

export interface MetalChartsTickPoint {
  ts: string;
  tsMs: number;
  price: number;
  bid?: number;
  ask?: number;
}

export interface DailyPoint {
  date: string;
  price: number;
  src: string;
}

export interface MetalChartsApiPayload {
  configured: boolean;
  state: string;
  msg: string;
  latest: MetalChartsLatest | null;
  ticks: MetalChartsTickPoint[];
  dailyHistory: DailyPoint[];
}

type ChartMode = 'realtime' | 'historical';
type TrendDirection = 'up' | 'down' | 'flat';

interface PollTrend {
  direction: TrendDirection;
  prevPrice: number;
  currPrice: number;
  diff: number;
  pct: number;
  prevTime: string;
  currTime: string;
}

interface HistoryApiResponse {
  id: string;
  points: Array<[string, number, string]>;
}

interface NewsEventsApiResponse {
  days: number;
  fetchedAt: string;
  meta: NewsEventsMeta;
  summary: { total: number; bull: number; bear: number; neutral: number; highImpact: number };
  events: CorrelatedNewsEvent[];
}

const POLL_INTERVAL_MS = 60_000;
const ALERT_STORAGE_KEY = 'alx.mc.thresholdAlert.v1';

interface StoredAlertCfg {
  enabled: boolean;
  threshold: number | null;
}

function loadAlertCfg(): StoredAlertCfg {
  try {
    const raw = localStorage.getItem(ALERT_STORAGE_KEY);
    if (!raw) return { enabled: false, threshold: null };
    const parsed = JSON.parse(raw) as Partial<StoredAlertCfg>;
    const th =
      typeof parsed.threshold === 'number' && Number.isFinite(parsed.threshold) && parsed.threshold > 0
        ? parsed.threshold
        : null;
    return {
      enabled: Boolean(parsed.enabled) && th !== null,
      threshold: th,
    };
  } catch {
    return { enabled: false, threshold: null };
  }
}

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
        up: '#31d088',
        dn: '#f06e62',
        amb: '#f2b84b',
        bid: '#57a6ff',
        ask: '#b38ef5',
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
        up: '#1b935b',
        dn: '#c23f36',
        amb: '#b56e08',
        bid: '#1b6fc2',
        ask: '#6d44b8',
        tooltipBg: '#ffffff',
      };
}

function fmtUsd(v: number | undefined, dp = 2): string {
  if (typeof v !== 'number' || !Number.isFinite(v)) return '—';
  return v.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
}

function fmtShortTime(isoStr: string): string {
  const ms = Date.parse(isoStr);
  if (!Number.isFinite(ms)) return isoStr;
  return new Date(ms).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function fmtFullTime(isoStr: string): string {
  const ms = Date.parse(isoStr);
  if (!Number.isFinite(ms)) return isoStr;
  return new Date(ms).toLocaleString('en-GB', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export const MetalChartsAluminiumChart: React.FC = () => {
  const [data, setData] = useState<MetalChartsApiPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const [mode, setMode] = useState<ChartMode>('realtime');
  const [interval, setIntervalRange] = useState<PriceInterval>('24H');
  const [showSpread, setShowSpread] = useState<boolean>(true);
  const [autoPoll, setAutoPoll] = useState<boolean>(true);
  const [pollSec, setPollSec] = useState<number>(POLL_INTERVAL_MS / 1000);
  const [nextPollIn, setNextPollIn] = useState<number>(60);
  const [colors, setColors] = useState(getThemeColors);

  // Past-month (30-day) dedicated historical fetch state
  const [histDays, setHistDays] = useState<30 | 90>(30);
  const [histLoading, setHistLoading] = useState<boolean>(false);
  const [histError, setHistError] = useState<string>('');
  const [histPoints, setHistPoints] = useState<DailyPoint[]>([]);
  const [cashMap, setCashMap] = useState<Record<string, number>>({});
  const [showCashLine, setShowCashLine] = useState<boolean>(true);

  const initialAlert = useMemo(() => loadAlertCfg(), []);
  const [alertEnabled, setAlertEnabled] = useState<boolean>(initialAlert.enabled);
  const [alertThreshold, setAlertThreshold] = useState<number | null>(initialAlert.threshold);
  const [activeToast, setActiveToast] = useState<PriceAlertToast | null>(null);
  const [pollTrend, setPollTrend] = useState<PollTrend | null>(null);

  // Live correlated financial news, scatter overlay & CSS ripple animation state
  const [showNewsRipples, setShowNewsRipples] = useState<boolean>(true);
  const [showScatterOverlay, setShowScatterOverlay] = useState<boolean>(true);
  const [newsEvents, setNewsEvents] = useState<CorrelatedNewsEvent[]>([]);
  const [newsMeta, setNewsMeta] = useState<NewsEventsMeta | null>(null);
  const [newsSummary, setNewsSummary] = useState<{
    total: number;
    bull: number;
    bear: number;
    neutral: number;
    highImpact: number;
  } | null>(null);
  const [sentimentFilter, setSentimentFilter] = useState<SentimentFilter>('all');
  const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);
  const [freshEventIds, setFreshEventIds] = useState<Set<string>>(() => new Set());
  const [rippleBurstSeq, setRippleBurstSeq] = useState<number>(1);
  const [burstActive, setBurstActive] = useState<boolean>(false);

  const seenNewsIdsRef = useRef<Set<string>>(new Set());
  const burstTimerRef = useRef<number | null>(null);
  const lastPolledRef = useRef<{ price: number; time: string } | null>(null);
  const lastNotifiedKeyRef = useRef<string>('');
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        ALERT_STORAGE_KEY,
        JSON.stringify({ enabled: alertEnabled, threshold: alertThreshold }),
      );
    } catch {
      // ignore storage quota errors
    }
  }, [alertEnabled, alertThreshold]);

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

  const triggerAlertToast = useCallback((price: number, threshold: number, timestamp: string) => {
    const dedupeKey = `${timestamp}|${price}|${threshold}`;
    if (lastNotifiedKeyRef.current === dedupeKey) return;
    lastNotifiedKeyRef.current = dedupeKey;

    const triggeredAt = fmtShortTime(timestamp);
    setActiveToast({
      id: dedupeKey,
      price,
      threshold,
      timestamp,
      triggeredAt,
    });

    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setActiveToast(null);
      toastTimerRef.current = null;
    }, 10_000);

    const win = window as unknown as {
      ALX_UI?: {
        fireAlert?: (a: {
          sev: string;
          inst?: string;
          title: string;
          msg: string;
          src?: string;
        }) => void;
      };
    };
    if (win.ALX_UI && typeof win.ALX_UI.fireAlert === 'function') {
      win.ALX_UI.fireAlert({
        sev: 'yellow',
        inst: 'LME_3M',
        title: `هشدار آستانه قیمت آلومینیوم (> $${threshold.toFixed(2)})`,
        msg: `قیمت لحظه‌ای MetalCharts به $${price.toFixed(2)} USD/mt رسید.`,
        src: 'METALCHARTS',
      });
    }
  }, []);

  useEffect(() => {
    const price = data?.latest?.price;
    const ts = data?.latest?.timestamp || data?.latest?.fetchedAt || new Date().toISOString();
    if (!alertEnabled || alertThreshold === null || typeof price !== 'number' || !Number.isFinite(price)) {
      return;
    }
    if (price > alertThreshold) {
      triggerAlertToast(price, alertThreshold, ts);
    } else {
      lastNotifiedKeyRef.current = '';
    }
  }, [data?.latest?.price, data?.latest?.timestamp, data?.latest?.fetchedAt, alertEnabled, alertThreshold, triggerAlertToast]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const loadData = useCallback(async (forceRefresh = false) => {
    try {
      if (forceRefresh) setRefreshing(true);
      const url = forceRefresh
        ? `/api/metalcharts/aluminium?refresh=1&_t=${Date.now()}`
        : `/api/metalcharts/aluminium?_t=${Date.now()}`;
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as MetalChartsApiPayload;

      const latestQuote = json.latest;
      if (latestQuote && Number.isFinite(latestQuote.price)) {
        const currPrice = latestQuote.price;
        const currTime = latestQuote.fetchedAt || latestQuote.timestamp || new Date().toISOString();
        const prevPoll = lastPolledRef.current;

        if (prevPoll !== null) {
          const diff = currPrice - prevPoll.price;
          const pct = prevPoll.price > 0 ? (diff / prevPoll.price) * 100 : 0;
          const direction: TrendDirection =
            Math.abs(diff) < 1e-6 ? 'flat' : diff > 0 ? 'up' : 'down';
          setPollTrend({
            direction,
            prevPrice: prevPoll.price,
            currPrice,
            diff,
            pct,
            prevTime: prevPoll.time,
            currTime,
          });
        } else {
          const sortedTicks = [...(json.ticks || [])].sort((a, b) => a.tsMs - b.tsMs);
          if (sortedTicks.length >= 2) {
            const prevTick = sortedTicks[sortedTicks.length - 2];
            const diff = currPrice - prevTick.price;
            const pct = prevTick.price > 0 ? (diff / prevTick.price) * 100 : 0;
            const direction: TrendDirection =
              Math.abs(diff) < 1e-6 ? 'flat' : diff > 0 ? 'up' : 'down';
            setPollTrend({
              direction,
              prevPrice: prevTick.price,
              currPrice,
              diff,
              pct,
              prevTime: prevTick.ts,
              currTime,
            });
          }
        }
        lastPolledRef.current = { price: currPrice, time: currTime };
      }

      setData(json);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'خطا در دریافت داده از MetalCharts');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchPastMonthHistory = useCallback(async (days: 30 | 90) => {
    setHistLoading(true);
    setHistError('');
    try {
      const [m3Res, cashRes] = await Promise.all([
        fetch(`/api/history?id=LME_3M&days=${days}&_t=${Date.now()}`, { cache: 'no-store' }),
        fetch(`/api/history?id=LME_CASH&days=${days}&_t=${Date.now()}`, { cache: 'no-store' }),
      ]);
      if (!m3Res.ok) throw new Error(`HTTP ${m3Res.status}`);
      const m3Json = (await m3Res.json()) as HistoryApiResponse;
      const pts: DailyPoint[] = (m3Json.points || []).map(([date, price, src]) => ({
        date,
        price,
        src,
      }));
      setHistPoints(pts);

      if (cashRes.ok) {
        const cashJson = (await cashRes.json()) as HistoryApiResponse;
        const cmap: Record<string, number> = {};
        for (const [date, price] of cashJson.points || []) {
          cmap[date] = price;
        }
        setCashMap(cmap);
      }
    } catch (e) {
      setHistError(e instanceof Error ? e.message : 'خطا در دریافت تاریخچهٔ یک‌ماهه');
    } finally {
      setHistLoading(false);
    }
  }, []);

  const triggerRippleBurst = useCallback(() => {
    setRippleBurstSeq((s) => s + 1);
    setBurstActive(true);
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
    }
    burstTimerRef.current = window.setTimeout(() => {
      setBurstActive(false);
      burstTimerRef.current = null;
    }, 4600);
  }, []);

  const loadNewsEvents = useCallback(
    async (forceRefresh = false, spanDays = 30) => {
      try {
        const url = `/api/news/events?days=${spanDays}&limit=45${forceRefresh ? '&refresh=1' : ''}&_t=${Date.now()}`;
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) return;
        const json = (await res.json()) as NewsEventsApiResponse;
        const incoming = Array.isArray(json.events) ? json.events : [];

        const prevSeen = seenNewsIdsRef.current;
        const newlyArrived = new Set<string>();
        if (prevSeen.size > 0) {
          for (const ev of incoming) {
            if (!prevSeen.has(ev.id)) {
              newlyArrived.add(ev.id);
            }
          }
        } else if (incoming.length > 0) {
          // Subtle initial entrance ripple on mount
          triggerRippleBurst();
        }
        for (const ev of incoming) {
          prevSeen.add(ev.id);
        }

        setNewsEvents(incoming);
        setNewsMeta(json.meta || null);
        setNewsSummary(json.summary || null);

        if (newlyArrived.size > 0) {
          setFreshEventIds(newlyArrived);
          triggerRippleBurst();
        }
      } catch {
        // non-fatal: keep price chart responsive if news provider times out
      }
    },
    [triggerRippleBurst],
  );

  useEffect(() => {
    return () => {
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
    };
  }, []);

  const activeNewsDays = mode === 'historical' ? histDays : interval === '90D' ? 90 : 30;

  // Initial real-time price + financial news fetch on mount
  useEffect(() => {
    void loadData(false);
  }, [loadData]);

  useEffect(() => {
    void loadNewsEvents(false, activeNewsDays);
  }, [loadNewsEvents, activeNewsDays]);

  // Fetch past-month historical trend when user switches to historical mode or changes span
  useEffect(() => {
    if (mode === 'historical') {
      void fetchPastMonthHistory(histDays);
    }
  }, [mode, histDays, fetchPastMonthHistory]);

  // Automatic 60-second polling via setInterval without page reload (prices + financial news events)
  useEffect(() => {
    if (!autoPoll || pollSec <= 0) return;
    setNextPollIn(pollSec);

    const pollTimer = window.setInterval(() => {
      void loadData(true);
      void loadNewsEvents(true, activeNewsDays);
      setNextPollIn(pollSec);
    }, pollSec * 1000);

    const countdownTimer = window.setInterval(() => {
      setNextPollIn((s) => (s <= 1 ? pollSec : s - 1));
    }, 1000);

    return () => {
      window.clearInterval(pollTimer);
      window.clearInterval(countdownTimer);
    };
  }, [autoPoll, pollSec, loadData, loadNewsEvents, activeNewsDays]);

  // Real-time WebSocket tick listener
  useEffect(() => {
    const onWsTick = (ev: Event) => {
      const detail = (ev as CustomEvent<{
        id?: string;
        src?: string;
        v?: number;
        bid?: number;
        ask?: number;
        high?: number;
        low?: number;
        prev?: number;
        ts?: number | string;
      }>).detail;
      if (!detail || detail.id !== 'LME_3M') return;
      const srcBase = String(detail.src || '').split(':')[0].toUpperCase();
      if (srcBase !== 'METALCHARTS') return;
      const price = Number(detail.v);
      if (!Number.isFinite(price)) return;

      const tsMs =
        typeof detail.ts === 'number'
          ? detail.ts > 1e12
            ? detail.ts
            : detail.ts * 1000
          : Date.parse(String(detail.ts || '')) || Date.now();
      const tsIso = new Date(tsMs).toISOString();

      const fetchedIso = new Date().toISOString();
      const prevPoll = lastPolledRef.current;
      if (prevPoll !== null && (tsIso !== prevPoll.time || price !== prevPoll.price)) {
        const diff = price - prevPoll.price;
        const pct = prevPoll.price > 0 ? (diff / prevPoll.price) * 100 : 0;
        const direction: TrendDirection =
          Math.abs(diff) < 1e-6 ? 'flat' : diff > 0 ? 'up' : 'down';
        setPollTrend({
          direction,
          prevPrice: prevPoll.price,
          currPrice: price,
          diff,
          pct,
          prevTime: prevPoll.time,
          currTime: fetchedIso,
        });
      }
      lastPolledRef.current = { price, time: fetchedIso };

      setData((prev) => {
        if (!prev) return prev;
        const prevTicks = prev.ticks || [];
        const lastTick = prevTicks[prevTicks.length - 1];
        const cutoffMs = Date.now() - 7 * 86400_000;
        const nextTicks =
          !lastTick || tsMs > lastTick.tsMs || price !== lastTick.price
            ? [...prevTicks, { ts: tsIso, tsMs, price, bid: detail.bid, ask: detail.ask }]
                .filter((t, i, arr) => i === arr.length - 1 || t.tsMs >= cutoffMs)
                .slice(-2000)
            : prevTicks;

        const change24h =
          typeof detail.prev === 'number' && Number.isFinite(detail.prev)
            ? Number((price - detail.prev).toFixed(4))
            : prev.latest?.change24h;
        const changePercent24h =
          typeof detail.prev === 'number' && detail.prev > 0
            ? Number((((price - detail.prev) / detail.prev) * 100).toFixed(4))
            : prev.latest?.changePercent24h;

        return {
          ...prev,
          latest: {
            symbol: prev.latest?.symbol || 'ALI',
            price,
            change24h,
            changePercent24h,
            high24h: detail.high ?? prev.latest?.high24h,
            low24h: detail.low ?? prev.latest?.low24h,
            open24h: detail.prev ?? prev.latest?.open24h,
            bid: detail.bid ?? prev.latest?.bid,
            ask: detail.ask ?? prev.latest?.ask,
            exchange: prev.latest?.exchange || 'LME',
            currency: prev.latest?.currency || 'USD',
            unit: prev.latest?.unit || 'mt',
            stale: false,
            timestamp: tsIso,
            fetchedAt: fetchedIso,
            rateLimitRemaining: prev.latest?.rateLimitRemaining,
          },
          ticks: nextTicks,
        };
      });
    };

    window.addEventListener('alx-metalcharts-tick', onWsTick);
    return () => window.removeEventListener('alx-metalcharts-tick', onWsTick);
  }, []);

  const handleModeSwitch = (nextMode: ChartMode) => {
    setMode(nextMode);
    if (nextMode === 'historical') {
      setHistDays(30);
    }
  };

  const { chartSeries, fallbackNotice } = useMemo<{
    chartSeries: TooltipChartPoint[];
    fallbackNotice: string;
  }>(() => {
    if (!data) return { chartSeries: [], fallbackNotice: '' };
    const latest = data.latest;
    const ticks = [...(data.ticks || [])].sort((a, b) => a.tsMs - b.tsMs);
    const nowMs = Date.now();
    const rawPts: TooltipChartPoint[] = [];
    let notice = '';

    if (mode === 'historical') {
      const sourceDaily = histPoints.length > 0 ? histPoints : data.dailyHistory || [];
      const cutoffDate = new Date(nowMs - histDays * 86400_000).toISOString().slice(0, 10);
      const filtered = sourceDaily.filter((d) => d.date >= cutoffDate);

      filtered.forEach((d) => {
        rawPts.push({
          key: `hist-${d.date}`,
          label: d.date.slice(5),
          fullTime: d.date,
          price: d.price,
          cashPrice: cashMap[d.date],
          source: d.src || 'WESTMETALL',
        });
      });

      if (latest && Number.isFinite(latest.price)) {
        const liveDate = latest.timestamp.slice(0, 10);
        const last = rawPts[rawPts.length - 1];
        if (last && last.fullTime === liveDate) {
          rawPts[rawPts.length - 1] = {
            ...last,
            key: 'hist-live-now',
            label: `${liveDate.slice(5)} (Live)`,
            fullTime: fmtFullTime(latest.timestamp),
            isoTs: latest.timestamp,
            price: latest.price,
            bid: latest.bid,
            ask: latest.ask,
            source: 'METALCHARTS (Live)',
          };
        } else {
          rawPts.push({
            key: 'hist-live-now',
            label: `${liveDate.slice(5)} (Live)`,
            fullTime: fmtFullTime(latest.timestamp),
            isoTs: latest.timestamp,
            price: latest.price,
            bid: latest.bid,
            ask: latest.ask,
            source: 'METALCHARTS (Live)',
          });
        }
      }
    } else if (interval === '1H') {
      const cutoff = nowMs - 3600_000;
      const inWindow = ticks.filter((t) => t.tsMs >= cutoff);
      const chosen = inWindow.length > 0 ? inWindow : ticks.slice(-1);
      if (inWindow.length === 0 && chosen.length > 0) {
        notice = 'در ۶۰ دقیقهٔ گذشته تیک جدیدی ثبت نشده؛ آخرین قیمت لحظه‌ای نمایش داده شده است.';
      }
      chosen.forEach((t, idx) => {
        rawPts.push({
          key: `1h-${t.tsMs}-${idx}`,
          label: fmtShortTime(t.ts),
          fullTime: fmtFullTime(t.ts),
          isoTs: t.ts,
          price: t.price,
          bid: t.bid,
          ask: t.ask,
          source: 'METALCHARTS',
        });
      });
    } else if (interval === '24H') {
      const cutoff = nowMs - 86400_000;
      const inWindow = ticks.filter((t) => t.tsMs >= cutoff);
      if (
        latest &&
        typeof latest.open24h === 'number' &&
        (inWindow.length === 0 || inWindow[0].tsMs > cutoff + 3600_000)
      ) {
        const latestMs = Date.parse(latest.timestamp) || nowMs;
        const baseMs = Math.max(0, latestMs - 86400_000);
        const baseIso = new Date(baseMs).toISOString();
        rawPts.push({
          key: 'base-24h',
          label: '24h Open',
          fullTime: fmtFullTime(baseIso),
          isoTs: baseIso,
          price: latest.open24h,
          source: 'METALCHARTS (24h Open)',
        });
      }
      const chosen = inWindow.length > 0 ? inWindow : ticks.slice(-1);
      chosen.forEach((t, idx) => {
        rawPts.push({
          key: `24h-${t.tsMs}-${idx}`,
          label: fmtShortTime(t.ts),
          fullTime: fmtFullTime(t.ts),
          isoTs: t.ts,
          price: t.price,
          bid: t.bid,
          ask: t.ask,
          source: 'METALCHARTS',
        });
      });
    } else {
      const days = interval === '7D' ? 7 : interval === '30D' ? 30 : 90;
      const cutoffMs = nowMs - days * 86400_000;
      const cutoffDate = new Date(cutoffMs).toISOString().slice(0, 10);
      const dailySlice = (data.dailyHistory || []).filter((d) => d.date >= cutoffDate);

      dailySlice.forEach((d) => {
        rawPts.push({
          key: `d-${d.date}`,
          label: d.date.slice(5),
          fullTime: d.date,
          price: d.price,
          source: d.src || 'LME_3M',
        });
      });

      const lastDailyDate = rawPts.length > 0 ? rawPts[rawPts.length - 1].fullTime : '';
      const recentTicks = ticks.filter((t) => t.tsMs >= cutoffMs);

      if (interval === '7D' && recentTicks.length > 1) {
        const intraday = recentTicks.filter((t) => t.ts.slice(0, 10) >= lastDailyDate);
        if (rawPts.length > 0 && intraday.some((t) => t.ts.slice(0, 10) === lastDailyDate)) {
          rawPts.pop();
        }
        intraday.forEach((t, idx) => {
          rawPts.push({
            key: `7d-rt-${t.tsMs}-${idx}`,
            label: `${t.ts.slice(5, 10)} ${fmtShortTime(t.ts).slice(0, 5)}`,
            fullTime: fmtFullTime(t.ts),
            isoTs: t.ts,
            price: t.price,
            bid: t.bid,
            ask: t.ask,
            source: 'METALCHARTS',
          });
        });
      } else if (latest && Number.isFinite(latest.price)) {
        const liveDate = latest.timestamp.slice(0, 10);
        const last = rawPts[rawPts.length - 1];
        if (last && last.fullTime === liveDate) {
          rawPts[rawPts.length - 1] = {
            key: 'live-now',
            label: `${liveDate.slice(5)} (Live)`,
            fullTime: fmtFullTime(latest.timestamp),
            isoTs: latest.timestamp,
            price: latest.price,
            bid: latest.bid,
            ask: latest.ask,
            source: 'METALCHARTS',
          };
        } else {
          rawPts.push({
            key: 'live-now',
            label: `Live ${fmtShortTime(latest.timestamp).slice(0, 5)}`,
            fullTime: fmtFullTime(latest.timestamp),
            isoTs: latest.timestamp,
            price: latest.price,
            bid: latest.bid,
            ask: latest.ask,
            source: 'METALCHARTS',
          });
        }
      }
    }

    // Correlate filtered financial news events to chart data points
    const filteredNews =
      sentimentFilter === 'all'
        ? newsEvents
        : newsEvents.filter((e) => e.sentiment === sentimentFilter);

    const bucketByIdx = new Map<number, CorrelatedNewsEvent[]>();
    if ((showNewsRipples || showScatterOverlay) && filteredNews.length > 0 && rawPts.length > 0) {
      const isIntraday = mode === 'realtime' && (interval === '1H' || interval === '24H');
      if (isIntraday) {
        const windowMs = interval === '1H' ? 3600_000 : 86400_000;
        const recent = filteredNews.filter((ev) => nowMs - ev.tsMs <= Math.max(windowMs, 86400_000));
        const ptTimes = rawPts.map((pt) => (pt.isoTs ? Date.parse(pt.isoTs) : Date.parse(pt.fullTime)));
        for (const ev of recent.slice(0, 10)) {
          let bestIdx = rawPts.length - 1;
          let bestDist = Infinity;
          for (let i = 0; i < ptTimes.length; i++) {
            const tMs = ptTimes[i];
            if (!Number.isFinite(tMs)) continue;
            const dist = Math.abs(ev.tsMs - tMs);
            if (dist < bestDist) {
              bestDist = dist;
              bestIdx = i;
            }
          }
          const arr = bucketByIdx.get(bestIdx) || [];
          arr.push(ev);
          bucketByIdx.set(bestIdx, arr);
        }
      } else {
        const ptDates = rawPts.map((pt) =>
          pt.isoTs ? pt.isoTs.slice(0, 10) : pt.fullTime.slice(0, 10),
        );
        const dateToIdx = new Map<string, number>();
        ptDates.forEach((d, i) => {
          if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
            dateToIdx.set(d, i);
          }
        });
        for (const ev of filteredNews) {
          const exact = dateToIdx.get(ev.date);
          if (exact !== undefined) {
            const arr = bucketByIdx.get(exact) || [];
            arr.push(ev);
            bucketByIdx.set(exact, arr);
            continue;
          }
          // Map weekend / holiday news to nearest previous visible trading point within 3 days
          const evMs = Date.parse(ev.date);
          if (!Number.isFinite(evMs)) continue;
          let nearestIdx = -1;
          let nearestDiff = 4 * 86400_000;
          for (let i = 0; i < ptDates.length; i++) {
            const pMs = Date.parse(ptDates[i]);
            if (!Number.isFinite(pMs)) continue;
            const diff = Math.abs(evMs - pMs);
            if (diff < nearestDiff) {
              nearestDiff = diff;
              nearestIdx = i;
            }
          }
          if (nearestIdx >= 0) {
            const arr = bucketByIdx.get(nearestIdx) || [];
            arr.push(ev);
            bucketByIdx.set(nearestIdx, arr);
          }
        }
      }
    }

    // Compute point-to-point price volatility |Δ%| and identify volatility spikes
    const isIntradaySeries = mode === 'realtime' && (interval === '1H' || interval === '24H');
    const vols: number[] = rawPts.map((pt, idx) => {
      if (idx === 0) return 0;
      const prev = rawPts[idx - 1].price;
      if (!Number.isFinite(prev) || prev <= 0 || !Number.isFinite(pt.price)) return 0;
      return Math.abs(((pt.price - prev) / prev) * 100);
    });
    const nonZeroVols = vols.filter((v) => v > 0);
    const meanVol = nonZeroVols.length
      ? nonZeroVols.reduce((s, v) => s + v, 0) / nonZeroVols.length
      : 0;
    const stdVol = nonZeroVols.length
      ? Math.sqrt(
          nonZeroVols.reduce((s, v) => s + (v - meanVol) ** 2, 0) / nonZeroVols.length,
        )
      : 0;
    const floorThreshold = isIntradaySeries ? 0.12 : 0.85;
    const spikeThreshold = Math.max(floorThreshold, meanVol + stdVol * 0.85);

    const withPrev = rawPts.map((pt, idx) => {
      const evs = bucketByIdx.get(idx);
      const volPct = Number(vols[idx].toFixed(3));
      const isSpike = idx > 0 && volPct >= spikeThreshold;
      return {
        ...pt,
        prevPrice: idx > 0 ? rawPts[idx - 1].price : undefined,
        newsEvents: evs,
        volatilityPct: volPct,
        isVolatilitySpike: isSpike,
        newsScatterY: evs && evs.length > 0 ? pt.price : null,
      };
    });

    return { chartSeries: withPrev, fallbackNotice: notice };
  }, [
    data,
    mode,
    interval,
    histPoints,
    histDays,
    cashMap,
    newsEvents,
    sentimentFilter,
    showNewsRipples,
    showScatterOverlay,
  ]);

  const volatilityStats = useMemo(() => {
    let totalSpikes = 0;
    let newsAlignedSpikes = 0;
    for (const pt of chartSeries) {
      if (pt.isVolatilitySpike) {
        totalSpikes++;
        if (pt.newsEvents && pt.newsEvents.length > 0) {
          newsAlignedSpikes++;
        }
      }
    }
    return { totalSpikes, newsAlignedSpikes };
  }, [chartSeries]);

  const focusedNewsPoint = useMemo(() => {
    if (!selectedNewsId) return null;
    return (
      chartSeries.find((pt) => pt.newsEvents?.some((ev) => ev.id === selectedNewsId)) || null
    );
  }, [chartSeries, selectedNewsId]);

  const handleSelectNewsEvent = useCallback(
    (ev: CorrelatedNewsEvent) => {
      setSelectedNewsId((prev) => (prev === ev.id ? null : ev.id));
      if (!showNewsRipples) setShowNewsRipples(true);
      // If event is older than 1 day and user is on narrow intraday view, switch to historical context
      if (mode === 'realtime' && (interval === '1H' || interval === '24H')) {
        const ageDays = (Date.now() - ev.tsMs) / 86400_000;
        if (ageDays > 1.2) {
          setMode('historical');
          setHistDays(ageDays > 30 ? 90 : 30);
        }
      }
      triggerRippleBurst();
    },
    [mode, interval, showNewsRipples, triggerRippleBurst],
  );

  const historicalStats = useMemo(() => {
    if (mode !== 'historical' || chartSeries.length === 0) return null;
    const prices = chartSeries.map((p) => p.price).filter(Number.isFinite);
    if (prices.length === 0) return null;
    const high = Math.max(...prices);
    const low = Math.min(...prices);
    const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
    const hasCash = chartSeries.some((p) => typeof p.cashPrice === 'number');
    return { high, low, avg, hasCash };
  }, [mode, chartSeries]);

  const isIntradayView = mode === 'realtime' && (interval === '1H' || interval === '24H');

  const yDomain = useMemo<[number, number]>(() => {
    const vals: number[] = [];
    for (const p of chartSeries) {
      if (Number.isFinite(p.price)) vals.push(p.price);
      if (isIntradayView && showSpread) {
        if (typeof p.bid === 'number' && Number.isFinite(p.bid)) vals.push(p.bid);
        if (typeof p.ask === 'number' && Number.isFinite(p.ask)) vals.push(p.ask);
      }
      if (mode === 'historical' && showCashLine && typeof p.cashPrice === 'number') {
        vals.push(p.cashPrice);
      }
    }
    if (mode === 'realtime' && interval === '24H' && data?.latest) {
      if (typeof data.latest.high24h === 'number') vals.push(data.latest.high24h);
      if (typeof data.latest.low24h === 'number') vals.push(data.latest.low24h);
    }
    if (
      alertEnabled &&
      alertThreshold !== null &&
      data?.latest?.price &&
      Math.abs(alertThreshold - data.latest.price) / data.latest.price < 0.08
    ) {
      vals.push(alertThreshold);
    }
    if (vals.length === 0) return [2500, 3000];
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const pad = Math.max(2, (max - min) * 0.14);
    return [Number((min - pad).toFixed(2)), Number((max + pad).toFixed(2))];
  }, [chartSeries, isIntradayView, mode, interval, showSpread, showCashLine, data, alertEnabled, alertThreshold]);

  const periodDelta = useMemo(() => {
    if (chartSeries.length < 2) return null;
    const first = chartSeries[0].price;
    const last = chartSeries[chartSeries.length - 1].price;
    if (!Number.isFinite(first) || !Number.isFinite(last) || first === 0) return null;
    const diff = last - first;
    const pct = (diff / first) * 100;
    return { diff, pct };
  }, [chartSeries]);

  const latest = data?.latest || null;
  const displayDelta =
    mode === 'realtime' && interval === '24H' && typeof latest?.change24h === 'number'
      ? { diff: latest.change24h, pct: latest.changePercent24h }
      : periodDelta;
  const isUp = displayDelta ? displayDelta.diff >= 0 : (latest?.change24h ?? 0) >= 0;
  const lineColor = isUp ? colors.up : colors.dn;
  const periodLabel = mode === 'historical' ? `${histDays}D` : interval;
  const pollTrendColor =
    pollTrend?.direction === 'up'
      ? colors.up
      : pollTrend?.direction === 'down'
        ? colors.dn
        : colors.muted;

  return (
    <div style={{ color: colors.text }}>
      <div className="t-head">
        <b>METALCHARTS ⟩ نمودار قیمت آلومینیوم (لحظه‌ای و روند تاریخی یک‌ماهه · Recharts)</b>
        <div className="t-tools">
          <div
            role="tablist"
            aria-label="حالت نمایش داده‌های نمودار"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 2,
              padding: 2,
              borderRadius: 4,
              border: `1px solid ${colors.border}`,
              background: colors.surface,
            }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'realtime'}
              onClick={() => handleModeSwitch('realtime')}
              style={{
                padding: '3px 10px',
                minHeight: 24,
                borderRadius: 3,
                border: 'none',
                cursor: 'pointer',
                fontSize: 11.5,
                fontWeight: mode === 'realtime' ? 700 : 500,
                background: mode === 'realtime' ? colors.accent : 'transparent',
                color: mode === 'realtime' ? colors.accentFg : colors.muted,
              }}
            >
              داده‌های لحظه‌ای
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'historical'}
              onClick={() => handleModeSwitch('historical')}
              style={{
                padding: '3px 10px',
                minHeight: 24,
                borderRadius: 3,
                border: 'none',
                cursor: 'pointer',
                fontSize: 11.5,
                fontWeight: mode === 'historical' ? 700 : 500,
                background: mode === 'historical' ? colors.accent : 'transparent',
                color: mode === 'historical' ? colors.accentFg : colors.muted,
              }}
            >
              روند تاریخی ۱ ماه گذشته
            </button>
          </div>

          {mode === 'realtime' ? (
            <IntervalSelector
              value={interval}
              onChange={setIntervalRange}
              borderColor={colors.border}
              surfaceColor={colors.surface}
              accentColor={colors.accent}
              activeTextColor={colors.accentFg}
              textColor={colors.text}
              mutedColor={colors.muted}
            />
          ) : (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span className="t-ranges" role="group" aria-label="بازه تاریخی">
                <button
                  type="button"
                  className={histDays === 30 ? 'on' : ''}
                  onClick={() => setHistDays(30)}
                >
                  ۱ ماه گذشته (30D)
                </button>
                <button
                  type="button"
                  className={histDays === 90 ? 'on' : ''}
                  onClick={() => setHistDays(90)}
                >
                  ۳ ماه گذشته (90D)
                </button>
              </span>
              {historicalStats?.hasCash && (
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <input
                    type="checkbox"
                    checked={showCashLine}
                    onChange={(e) => setShowCashLine(e.target.checked)}
                  />
                  مقایسه با LME Cash
                </label>
              )}
            </div>
          )}

          {isIntradayView && (
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <input
                type="checkbox"
                checked={showSpread}
                onChange={(e) => setShowSpread(e.target.checked)}
              />
              Bid / Ask
            </label>
          )}

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <input
              type="checkbox"
              checked={showNewsRipples}
              onChange={(e) => {
                setShowNewsRipples(e.target.checked);
                if (e.target.checked) triggerRippleBurst();
              }}
            />
            موج اخبار
          </label>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <input
              type="checkbox"
              checked={showScatterOverlay}
              onChange={(e) => setShowScatterOverlay(e.target.checked)}
            />
            Scatter نوسان/خبر
          </label>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <input
              type="checkbox"
              checked={autoPoll}
              onChange={(e) => setAutoPoll(e.target.checked)}
            />
            بروزرسانی خودکار
            <select
              aria-label="بازه بروزرسانی خودکار"
              value={pollSec}
              disabled={!autoPoll}
              onChange={(e) => setPollSec(Number(e.target.value))}
            >
              <option value={60}>۶۰ ثانیه</option>
              <option value={180}>۳ دقیقه</option>
              <option value={360}>۶ دقیقه</option>
            </select>
          </label>
          <button
            type="button"
            className="primary"
            disabled={refreshing || histLoading}
            onClick={() => {
              setNextPollIn(pollSec);
              void loadData(true);
              void loadNewsEvents(true, activeNewsDays);
              if (mode === 'historical') {
                void fetchPastMonthHistory(histDays);
              }
            }}
          >
            {refreshing || histLoading ? 'در حال دریافت…' : 'بروزرسانی زنده'}
          </button>
        </div>
      </div>

      <PriceAlertBar
        enabled={alertEnabled}
        threshold={alertThreshold}
        currentPrice={latest?.price}
        onToggle={(en) => {
          lastNotifiedKeyRef.current = '';
          setAlertEnabled(en);
        }}
        onThresholdChange={(th) => {
          lastNotifiedKeyRef.current = '';
          setAlertThreshold(th);
        }}
        borderColor={colors.border}
        surfaceColor={colors.surface}
        panelBg={colors.panel2}
        textColor={colors.text}
        mutedColor={colors.muted}
        upColor={colors.up}
        dnColor={colors.dn}
        ambColor={colors.amb}
        accentColor={colors.accent}
        activeTextColor={colors.accentFg}
      />

      {loading || (mode === 'historical' && histLoading && chartSeries.length === 0) ? (
        <div className="t-empty">
          {mode === 'historical'
            ? 'در حال دریافت داده‌های تاریخی ماه گذشته…'
            : 'در حال دریافت دادهٔ لحظه‌ای آلومینیوم از MetalCharts API…'}
        </div>
      ) : error || (mode === 'historical' && histError) ? (
        <div className="t-empty">
          خطا در دریافت داده: {error || histError}{' '}
          <button
            type="button"
            onClick={() => {
              void loadData(true);
              if (mode === 'historical') void fetchPastMonthHistory(histDays);
            }}
            style={{ marginInlineStart: 8 }}
          >
            تلاش مجدد
          </button>
        </div>
      ) : !data?.configured && mode === 'realtime' ? (
        <div className="t-empty">
          کلید MetalCharts API روی سرور تنظیم نشده است (`ALX_METALCHARTS_KEY`).
        </div>
      ) : !latest && chartSeries.length === 0 ? (
        <div className="t-empty">
          هنوز قیمتی دریافت نشده است.{' '}
          <button type="button" onClick={() => void loadData(true)}>
            دریافت اکنون
          </button>
        </div>
      ) : (
        <>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: '8px 18px',
              padding: '10px 14px',
              borderBottom: `1px solid ${colors.border}`,
              background: colors.panel2,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span
                className="num"
                style={{ fontSize: 24, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
              >
                ${fmtUsd(latest?.price)}
              </span>

              {pollTrend ? (
                <span
                  aria-label={
                    pollTrend.direction === 'up'
                      ? 'روند صعودی نسبت به پایش قبلی'
                      : pollTrend.direction === 'down'
                        ? 'روند نزولی نسبت به پایش قبلی'
                        : 'بدون تغییر نسبت به پایش قبلی'
                  }
                  title={`مقایسه با پایش قبلی ($${fmtUsd(pollTrend.prevPrice)} در ${fmtShortTime(pollTrend.prevTime)})`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '3px 8px',
                    borderRadius: 4,
                    border: `1px solid ${pollTrendColor}`,
                    background:
                      pollTrend.direction === 'up'
                        ? 'rgba(49, 208, 136, 0.13)'
                        : pollTrend.direction === 'down'
                          ? 'rgba(240, 110, 98, 0.14)'
                          : 'rgba(142, 153, 164, 0.12)',
                    color: pollTrendColor,
                    fontSize: 12,
                    fontWeight: 700,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {pollTrend.direction === 'up' ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                      <path d="M12 4l7.5 8.5h-4.75V20h-5.5v-7.5H4.5L12 4z" />
                    </svg>
                  ) : pollTrend.direction === 'down' ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                      <path d="M12 20l-7.5-8.5h4.75V4h5.5v7.5h4.75L12 20z" />
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="2.6" fill="none">
                      <path d="M5 12h14" strokeLinecap="round" />
                    </svg>
                  )}
                  <span className="num" dir="ltr">
                    {pollTrend.direction === 'flat'
                      ? '0.00 (0.00%)'
                      : `${pollTrend.diff >= 0 ? '+' : ''}${fmtUsd(pollTrend.diff)} (${pollTrend.pct >= 0 ? '+' : ''}${pollTrend.pct.toFixed(3)}%)`}
                  </span>
                  <span style={{ fontWeight: 500, fontSize: 11, opacity: 0.9 }}>
                    نسبت به پایش قبلی
                  </span>
                </span>
              ) : (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '2px 7px',
                    borderRadius: 4,
                    border: `1px solid ${colors.border}`,
                    color: colors.muted,
                    fontSize: 11,
                  }}
                >
                  پایش مبنا (در انتظار مقایسه بعدی)
                </span>
              )}

              <span style={{ fontSize: 12, color: colors.muted }}>
                {latest?.currency || 'USD'}/{latest?.unit || 'mt'} · {latest?.exchange || 'LME'} ({latest?.symbol || 'ALI'})
              </span>
              {displayDelta && (
                <span
                  className="num"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 13,
                    fontWeight: 700,
                    color: lineColor,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  <span aria-hidden="true" style={{ fontSize: 11 }}>
                    {displayDelta.diff >= 0 ? '▲' : '▼'}
                  </span>
                  {displayDelta.diff >= 0 ? '+' : ''}
                  {fmtUsd(displayDelta.diff)} (
                  {typeof displayDelta.pct === 'number'
                    ? `${displayDelta.pct >= 0 ? '+' : ''}${displayDelta.pct.toFixed(2)}%`
                    : '—'}
                  ) {periodLabel}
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
              {mode === 'historical' && historicalStats ? (
                <>
                  <span>میانگین ({histDays}D): ${fmtUsd(historicalStats.avg)}</span>
                  <span>کف/سقف ({histDays}D): ${fmtUsd(historicalStats.low)} – ${fmtUsd(historicalStats.high)}</span>
                  <span>تعداد روزها: {chartSeries.length}</span>
                </>
              ) : (
                <>
                  <span>Bid/Ask: ${fmtUsd(latest?.bid)} / ${fmtUsd(latest?.ask)}</span>
                  <span>کف/سقف ۲۴ساعت: ${fmtUsd(latest?.low24h)} – ${fmtUsd(latest?.high24h)}</span>
                  <span>نقاط بازه ({interval}): {chartSeries.length}</span>
                </>
              )}
              <span>
                آخرین دریافت: {latest ? fmtShortTime(latest.fetchedAt || latest.timestamp) : '—'}
                {autoPoll ? ` · بعدی ${nextPollIn}s` : ' · دستی'}
              </span>
            </div>
          </div>

          <div dir="ltr" style={{ width: '100%', height: 300, padding: '10px 10px 4px 4px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartSeries} margin={{ top: 10, right: 24, bottom: 4, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke={colors.muted}
                  tick={{ fill: colors.muted, fontSize: 11 }}
                  minTickGap={24}
                />
                <YAxis
                  domain={yDomain}
                  stroke={colors.muted}
                  tick={{ fill: colors.muted, fontSize: 11 }}
                  tickFormatter={(v: number) => `$${v.toFixed(0)}`}
                  width={62}
                />
                <Tooltip
                  cursor={{ stroke: colors.muted, strokeDasharray: '3 3', strokeOpacity: 0.55 }}
                  content={<CustomTooltip colors={colors} lineColor={lineColor} />}
                />
                {alertEnabled && alertThreshold !== null && (
                  <ReferenceLine
                    y={alertThreshold}
                    stroke={colors.amb}
                    strokeWidth={1.6}
                    strokeDasharray="6 3"
                    label={{
                      value: `Alert > $${alertThreshold.toFixed(2)}`,
                      position: 'insideTopLeft',
                      fill: colors.amb,
                      fontSize: 10.5,
                    }}
                  />
                )}
                {mode === 'historical' && historicalStats && (
                  <ReferenceLine
                    y={historicalStats.avg}
                    stroke={colors.muted}
                    strokeDasharray="5 4"
                    strokeOpacity={0.75}
                    label={{
                      value: `${histDays}D Mean $${historicalStats.avg.toFixed(1)}`,
                      position: 'insideTopRight',
                      fill: colors.muted,
                      fontSize: 10.5,
                    }}
                  />
                )}
                {mode === 'realtime' && interval === '24H' && typeof latest?.high24h === 'number' && (
                  <ReferenceLine
                    y={latest.high24h}
                    stroke={colors.up}
                    strokeDasharray="4 4"
                    strokeOpacity={0.65}
                    label={{
                      value: `24h High $${latest.high24h.toFixed(1)}`,
                      position: 'insideTopRight',
                      fill: colors.up,
                      fontSize: 10,
                    }}
                  />
                )}
                {mode === 'realtime' && interval === '24H' && typeof latest?.low24h === 'number' && (
                  <ReferenceLine
                    y={latest.low24h}
                    stroke={colors.dn}
                    strokeDasharray="4 4"
                    strokeOpacity={0.65}
                    label={{
                      value: `24h Low $${latest.low24h.toFixed(1)}`,
                      position: 'insideBottomRight',
                      fill: colors.dn,
                      fontSize: 10,
                    }}
                  />
                )}
                {isIntradayView && showSpread && (
                  <Line
                    type="monotone"
                    dataKey="ask"
                    name="Ask"
                    stroke={colors.ask}
                    strokeWidth={1.3}
                    strokeDasharray="4 3"
                    dot={false}
                    isAnimationActive={false}
                    connectNulls
                  />
                )}
                {showNewsRipples && focusedNewsPoint && (
                  <ReferenceLine
                    x={focusedNewsPoint.label}
                    stroke={colors.amb}
                    strokeWidth={1.5}
                    strokeDasharray="3 3"
                    strokeOpacity={0.85}
                  />
                )}
                <Line
                  type="monotone"
                  dataKey="price"
                  name={mode === 'historical' ? 'LME 3M' : 'ALI Price'}
                  stroke={lineColor}
                  strokeWidth={2.4}
                  dot={(dotProps: {
                    cx?: number;
                    cy?: number;
                    index?: number;
                    payload?: TooltipChartPoint;
                  }) => {
                    const { cx, cy, index, payload } = dotProps;
                    if (typeof cx !== 'number' || typeof cy !== 'number' || !payload) {
                      return <g key={`empty-${index ?? 0}`} />;
                    }
                    const evs = showNewsRipples ? payload.newsEvents : undefined;
                    const hasNews = Boolean(evs && evs.length > 0);

                    if (!hasNews) {
                      const baseR = chartSeries.length > 40 ? 0 : 3.2;
                      return (
                        <circle
                          key={`dot-${payload.key}`}
                          cx={cx}
                          cy={cy}
                          r={baseR}
                          fill={lineColor}
                          className="mc-dot-core"
                        />
                      );
                    }

                    const bullCount = evs!.filter((e) => e.sentiment === 'bull').length;
                    const bearCount = evs!.filter((e) => e.sentiment === 'bear').length;
                    const rippleColor =
                      bullCount > bearCount
                        ? colors.up
                        : bearCount > bullCount
                          ? colors.dn
                          : colors.bid;
                    const isFocused = Boolean(
                      selectedNewsId && evs!.some((e) => e.id === selectedNewsId),
                    );
                    const hasFresh = evs!.some((e) => freshEventIds.has(e.id));
                    const isHighImpact = evs!.some((e) => e.impact === 'high');
                    const showBurst =
                      isFocused ||
                      hasFresh ||
                      (burstActive && (isHighImpact || index === chartSeries.length - 1));

                    return (
                      <g
                        key={`news-dot-${payload.key}`}
                        className="mc-dot-news"
                        onClick={() => handleSelectNewsEvent(evs![0])}
                      >
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isFocused ? 7.5 : isHighImpact ? 6.2 : 5.2}
                          fill="none"
                          stroke={rippleColor}
                          className="mc-ripple-ring"
                        />
                        {showBurst && (
                          <g key={`burst-${payload.key}-${rippleBurstSeq}`}>
                            <circle
                              cx={cx}
                              cy={cy}
                              r={5.5}
                              fill="none"
                              stroke={rippleColor}
                              className="mc-ripple-burst mc-ripple-burst-d1"
                            />
                            <circle
                              cx={cx}
                              cy={cy}
                              r={5.5}
                              fill="none"
                              stroke={rippleColor}
                              className="mc-ripple-burst mc-ripple-burst-d2"
                            />
                            <circle
                              cx={cx}
                              cy={cy}
                              r={5.5}
                              fill="none"
                              stroke={rippleColor}
                              className="mc-ripple-burst mc-ripple-burst-d3"
                            />
                          </g>
                        )}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isFocused ? 6.2 : isHighImpact ? 5.1 : 4.4}
                          fill={rippleColor}
                          stroke={colors.surface}
                          strokeWidth={1.8}
                          className="mc-dot-core"
                        />
                      </g>
                    );
                  }}
                  activeDot={{ r: 6, strokeWidth: 2, stroke: colors.surface }}
                  isAnimationActive={false}
                />
                {mode === 'historical' && showCashLine && historicalStats?.hasCash && (
                  <Line
                    type="monotone"
                    dataKey="cashPrice"
                    name="LME Cash"
                    stroke={colors.bid}
                    strokeWidth={1.7}
                    strokeDasharray="4 3"
                    dot={false}
                    isAnimationActive={false}
                    connectNulls
                  />
                )}
                {isIntradayView && showSpread && (
                  <Line
                    type="monotone"
                    dataKey="bid"
                    name="Bid"
                    stroke={colors.bid}
                    strokeWidth={1.3}
                    strokeDasharray="4 3"
                    dot={false}
                    isAnimationActive={false}
                    connectNulls
                  />
                )}
                {showScatterOverlay && (
                  <Scatter
                    dataKey="newsScatterY"
                    name="News Volatility Markers"
                    isAnimationActive={false}
                    shape={(sProps: unknown) => {
                      const p = sProps as {
                        cx?: number;
                        cy?: number;
                        payload?: TooltipChartPoint;
                      };
                      const cx = p.cx;
                      const cy = p.cy;
                      const pt = p.payload;
                      if (
                        typeof cx !== 'number' ||
                        typeof cy !== 'number' ||
                        !pt ||
                        !pt.newsEvents ||
                        pt.newsEvents.length === 0
                      ) {
                        return <g />;
                      }
                      const evs = pt.newsEvents;
                      const avgScore =
                        evs.reduce(
                          (acc, e) =>
                            acc +
                            (typeof e.sentimentScore === 'number'
                              ? e.sentimentScore
                              : e.sentiment === 'bull'
                                ? 0.4
                                : e.sentiment === 'bear'
                                  ? -0.4
                                  : 0),
                          0,
                        ) / evs.length;
                      const fill =
                        avgScore >= 0.14
                          ? colors.up
                          : avgScore <= -0.14
                            ? colors.dn
                            : colors.bid;
                      const vol = pt.volatilityPct ?? 0;
                      const isSpike = Boolean(pt.isVolatilitySpike);
                      const isFocused = Boolean(
                        selectedNewsId && evs.some((e) => e.id === selectedNewsId),
                      );
                      // Diamond radius scales with price volatility spike & event cluster count
                      const size = Math.min(
                        13,
                        Math.max(5.5, 5.5 + vol * 2.1 + Math.min(evs.length, 4) * 0.75 + (isSpike ? 1.8 : 0)),
                      );
                      const pts = `${cx},${cy - size} ${cx + size},${cy} ${cx},${cy + size} ${cx - size},${cy}`;

                      return (
                        <g
                          style={{ cursor: 'pointer' }}
                          onClick={() => handleSelectNewsEvent(evs[0])}
                        >
                          {isSpike && (
                            <circle
                              cx={cx}
                              cy={cy}
                              r={size + 5.5}
                              fill="none"
                              stroke={colors.amb}
                              strokeWidth={1.6}
                              strokeDasharray="3 2"
                              opacity={0.9}
                            />
                          )}
                          <polygon
                            points={pts}
                            fill={fill}
                            fillOpacity={isSpike || isFocused ? 0.96 : 0.78}
                            stroke={isSpike ? colors.amb : colors.surface}
                            strokeWidth={isSpike || isFocused ? 2 : 1.4}
                            className="mc-dot-core"
                          />
                          {evs.length > 1 && (
                            <text
                              x={cx}
                              y={cy - size - 3}
                              textAnchor="middle"
                              fontSize="8.5"
                              fontWeight="700"
                              fontFamily="var(--mono)"
                              fill={isSpike ? colors.amb : colors.muted}
                              pointerEvents="none"
                            >
                              {evs.length}
                            </text>
                          )}
                        </g>
                      );
                    }}
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          {newsEvents.length > 0 && (
            <SentimentGaugeChart
              events={newsEvents}
              volatilitySpikeHits={volatilityStats.newsAlignedSpikes}
              totalVolatilitySpikes={volatilityStats.totalSpikes}
              colors={colors}
            />
          )}
          {showNewsRipples && (
            <NewsEventsStrip
              events={newsEvents}
              meta={newsMeta}
              summary={newsSummary}
              sentimentFilter={sentimentFilter}
              onSentimentFilterChange={setSentimentFilter}
              selectedEventId={selectedNewsId}
              freshEventIds={freshEventIds}
              onSelectEvent={handleSelectNewsEvent}
              onReplayRipples={triggerRippleBurst}
              colors={colors}
            />
          )}
          <div className="t-note">
            {fallbackNotice ? `${fallbackNotice} ` : ''}
            {mode === 'historical'
              ? `در نمای تاریخی، داده‌های تسویهٔ روزانهٔ LME (منبع Westmetall) از ${histDays} روز گذشته همراه با خط میانگین دوره، قیمت لحظه‌ای MetalCharts و حلقه‌های موج اخبار مالی نمایش داده می‌شود.`
              : 'دادهٔ قیمت و اخبار مالی هر ۶۰ ثانیه به‌صورت خودکار (بدون نیاز به بارگذاری مجدد صفحه) دریافت شده و با ورود خبر جدید، موج حلقه‌ای روی نقطهٔ متناظر نمودار پخش می‌شود.'}
          </div>
        </>
      )}

      <AlertToastNotification
        toast={activeToast}
        onDismiss={() => setActiveToast(null)}
        bgColor={colors.tooltipBg}
        borderColor={colors.border}
        textColor={colors.text}
        mutedColor={colors.muted}
        ambColor={colors.amb}
        upColor={colors.up}
      />
    </div>
  );
};
