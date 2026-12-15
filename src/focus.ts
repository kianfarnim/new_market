// Shared market focus payload for the terminal page (Node gateway and Cloudflare Worker).
// Exactly the instruments requested for the terminal page, each with its 7-day and
// 30-day series, latest quote, and trend change over both windows.

import { verifiedChinaRow } from './china-prices.ts';

export interface FocusHub {
  instruments?: Record<string, { id?: string; unit?: string; [key: string]: unknown }>;
  snapshot?: () => Record<string, Record<string, Record<string, unknown>>>;
  store?: {
    history?: (id: string, days?: number) => Array<[string, number, string]>;
  };
}

// --------------------------------------------------------------------------- market focus (terminal page)
// Exactly the instruments the user asked to watch on the terminal page, each with its
// 7-day and 30-day series and the trend change over both windows.
interface FocusDef {
  key: string;
  label: string;
  sub: string;
  unit: string;
  ids: string[];
  extraIds?: string[];
  extraLabel?: string;
  extraUnit?: string;
  unavailable?: string;
}

const FOCUS_DEFS: FocusDef[] = [
  { key: 'us_rate', label: 'نرخ بهرهٔ آمریکا', sub: 'FRED DFF · نرخ مؤثر فدرال رزرو', unit: '%', ids: ['US_FFR'] },
  { key: 'ust10', label: 'بازده اوراق ۱۰سالهٔ آمریکا', sub: 'US Treasury · 10 Yr', unit: '%', ids: ['UST10'] },
  { key: 'shfe_ao', label: 'فیوچرز آلومینای شانگهای', sub: 'SHFE AO · Sina', unit: 'CNY/t', ids: ['SHFE_AO'] },
  {
    key: 'shfe_ao_offer',
    label: 'قیمت عرضه و حجم عرضهٔ روز آلومینا (شانگهای)',
    sub: 'SHFE AO عرضه/تقاضا + وارانت روزانه',
    unit: 'CNY/t',
    ids: ['SHFE_AO'],
    extraIds: ['AO_WARRANT'],
    extraLabel: 'حجم عرضهٔ روز (وارانت)',
    extraUnit: 't',
  },
  { key: 'lme_3m', label: 'فیوچرز آلومینیوم لندن (۳ماهه)', sub: 'LME 3M · Sina / Westmetall', unit: 'USD/t', ids: ['LME_3M'] },
  { key: 'lme_cash', label: 'قیمت روز آلومینیوم لندن (نقدی)', sub: 'LME cash · Westmetall', unit: 'USD/t', ids: ['LME_CASH'] },
  { key: 'lme_stock', label: 'حجم آلومینیوم عرضه‌شدهٔ روز (LME)', sub: 'LME ثبت‌شده در انبار', unit: 't', ids: ['LME_STOCK'] },
  { key: 'smm_ao', label: 'آلومینا — SMM', sub: 'SMM', unit: 'CNY/t', ids: [], unavailable: 'SMM بدون اشتراک سازمانی و کلید API داده نمی‌دهد' },
  { key: 'smm_al', label: 'آلومینیوم — SMM', sub: 'SMM', unit: 'CNY/t', ids: [], unavailable: 'SMM بدون اشتراک سازمانی و کلید API داده نمی‌دهد' },
  { key: 'mysteel_ao', label: 'آلومینا — Mysteel', sub: 'Mysteel', unit: 'CNY/t', ids: [], unavailable: 'Mysteel اشتراک پولی دارد و نسخهٔ رایگان و بدون کلید ندارد' },
  { key: 'mysteel_al', label: 'آلومینیوم — Mysteel', sub: 'Mysteel', unit: 'CNY/t', ids: [], unavailable: 'Mysteel اشتراک پولی دارد و نسخهٔ رایگان و بدون کلید ندارد' },
  { key: 'alibaba_ao', label: 'آلومینا — Alibaba', sub: '1688 / Alibaba', unit: 'CNY/t', ids: [], unavailable: 'Alibaba/1688 پشت ورود و ضد‌ربات است و قیمت شاخص منتشر نمی‌کند' },
  { key: 'alibaba_al', label: 'آلومینیوم — Alibaba', sub: '1688 / Alibaba', unit: 'CNY/t', ids: [], unavailable: 'Alibaba/1688 پشت ورود و ضد‌ربات است و قیمت شاخص منتشر نمی‌کند' },
];

interface FocusQuote {
  v: number;
  src: string;
  ts: string;
  bid?: number;
  ask?: number;
  note?: string;
  delayed?: boolean;
}

function bestQuote(snap: Record<string, Record<string, Record<string, unknown>>>, id: string): FocusQuote | null {
  const per = snap[id];
  if (!per) return null;
  let best: (FocusQuote & { t: number }) | null = null;
  for (const [src, q] of Object.entries(per || {})) {
    const v = Number((q as Record<string, unknown>).v);
    if (!Number.isFinite(v)) continue;
    const rawTs = String((q as Record<string, unknown>).ts ?? '');
    const ms = Number((q as Record<string, unknown>).ts_epoch) * 1000 || Date.parse(rawTs) || 0;
    if (!best || ms > best.t) {
      best = {
        v,
        src,
        ts: rawTs,
        t: ms,
        bid: typeof (q as Record<string, unknown>).bid === 'number' ? ((q as Record<string, unknown>).bid as number) : undefined,
        ask: typeof (q as Record<string, unknown>).ask === 'number' ? ((q as Record<string, unknown>).ask as number) : undefined,
        note: typeof (q as Record<string, unknown>).note === 'string' ? ((q as Record<string, unknown>).note as string) : undefined,
        delayed: Boolean((q as Record<string, unknown>).delayed),
      };
    }
  }
  return best;
}

export function focusPayload(hub: FocusHub, sources: Record<string, unknown> = {}) {
  const snap = (hub.snapshot ? hub.snapshot() : {}) as unknown as Record<
    string,
    Record<string, Record<string, unknown>>
  >;
  const dayAgo = (n: number) => new Date(Date.now() - n * 86400_000).toISOString().slice(0, 10);
  const t7 = dayAgo(7);
  const t30 = dayAgo(30);

  const changeOf = (pts: Array<[string, number, string]>, target: string) => {
    if (pts.length < 2) return { pct: null as number | null, delta: null as number | null };
    const last = pts[pts.length - 1][1];
    let base = pts[0][1];
    for (const p of pts) {
      if (p[0] <= target) base = p[1];
    }
    if (!(base > 0)) return { pct: null, delta: null };
    return {
      pct: Number((((last - base) / base) * 100).toFixed(2)),
      delta: Number((last - base).toFixed(3)),
    };
  };

  const seriesOf = (ids: string[]) => {
    for (const id of ids) {
      const historyFn = hub.store?.history;
      const pts = historyFn && hub.store ? historyFn.call(hub.store, id, 40) : [];
      if (pts.length > 0) return { id, pts };
    }
    return { id: ids[0] ?? '', pts: [] as Array<[string, number, string]> };
  };

  const rows = FOCUS_DEFS.map((def) => {
    if (def.ids.length === 0) {
      const verified = verifiedChinaRow(def.key);
      if (verified && verified.value !== null) {
        return {
          key: def.key,
          label: def.label,
          sub: def.sub,
          unit: def.unit,
          id: def.key,
          status: 'ok',
          note: verified.note || 'با حداقل دو منبع معتبر تأیید شده است',
          latest: verified.value,
          src: verified.sources.filter((s) => s.agrees).map((s) => s.domain).join(' + '),
          asOf: verified.date,
          delayed: false,
          bid: null,
          ask: null,
          series7: [],
          series30: [],
          change7: null,
          change30: null,
          delta7: null,
          delta30: null,
          points: 0,
          verifiedBy: verified.verifiedBy,
        };
      }
      return {
        key: def.key,
        label: def.label,
        sub: def.sub,
        unit: def.unit,
        status: 'off',
        note: def.unavailable ?? 'منبع متصل نیست',
        latest: null,
        src: null,
        asOf: null,
        series7: [],
        series30: [],
        change7: null,
        change30: null,
        delta7: null,
        delta30: null,
        points: 0,
      };
    }
    const { id, pts } = seriesOf(def.ids);
    const q = bestQuote(snap, id);
    const lastPoint = pts.length > 0 ? pts[pts.length - 1] : null;
    const latest = q?.v ?? (lastPoint ? lastPoint[1] : null);
    const asOf = q?.ts ?? (lastPoint ? lastPoint[0] : null);
    const c7 = changeOf(pts, t7);
    const c30 = changeOf(pts, t30);
    let extra = null;
    if (def.extraIds && def.extraIds.length > 0) {
      const ex = seriesOf(def.extraIds);
      const exq = bestQuote(snap, ex.id);
      const exLast = ex.pts.length > 0 ? ex.pts[ex.pts.length - 1] : null;
      const e7 = changeOf(ex.pts, t7);
      const e30 = changeOf(ex.pts, t30);
      extra = {
        label: def.extraLabel ?? '',
        unit: def.extraUnit ?? '',
        id: ex.id,
        latest: exq?.v ?? (exLast ? exLast[1] : null),
        src: exq?.src ?? (exLast ? exLast[2] : null),
        asOf: exq?.ts ?? (exLast ? exLast[0] : null),
        change7: e7.pct,
        change30: e30.pct,
        delta7: e7.delta,
        delta30: e30.delta,
        series30: ex.pts.map((p) => [p[0], p[1]] as [string, number]),
      };
    }
    return {
      key: def.key,
      label: def.label,
      sub: def.sub,
      unit: def.unit,
      id,
      status: latest === null ? 'off' : 'ok',
      note: latest === null ? 'دادهٔ این منبع در ۳۰ روز گذشته ثبت نشده است' : '',
      latest,
      src: q?.src ?? (lastPoint ? lastPoint[2] : null),
      asOf,
      delayed: q?.delayed ?? false,
      bid: q?.bid ?? null,
      ask: q?.ask ?? null,
      series7: pts.filter((p) => p[0] >= t7).map((p) => [p[0], p[1]] as [string, number]),
      series30: pts.map((p) => [p[0], p[1]] as [string, number]),
      change7: c7.pct,
      change30: c30.pct,
      delta7: c7.delta,
      delta30: c30.delta,
      points: pts.length,
      extra,
    };
  });

  const ranking = rows
    .filter((r) => r.status === 'ok' && r.change30 !== null)
    .sort((a, b) => Math.abs(b.change30 as number) - Math.abs(a.change30 as number))
    .map((r) => ({ key: r.key, label: r.label, unit: r.unit, change7: r.change7, change30: r.change30 }));

  return {
    generatedAt: new Date().toISOString(),
    window: { from: t30, to: dayAgo(0) },
    rows,
    ranking,
    sources,
  };
}
