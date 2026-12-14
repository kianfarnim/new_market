import React from 'react';
import type { CorrelatedNewsEvent } from './CustomTooltip.tsx';

export type SentimentFilter = 'all' | 'bull' | 'bear' | 'neutral';

export interface NewsEventsMeta {
  newsApiConfigured: boolean;
  providers: string[];
  lastFetchAt: string | null;
  fetchedCount: number;
}

interface NewsEventsStripProps {
  events: CorrelatedNewsEvent[];
  meta: NewsEventsMeta | null;
  summary: { total: number; bull: number; bear: number; neutral: number; highImpact: number } | null;
  sentimentFilter: SentimentFilter;
  onSentimentFilterChange: (next: SentimentFilter) => void;
  selectedEventId: string | null;
  freshEventIds: ReadonlySet<string>;
  onSelectEvent: (ev: CorrelatedNewsEvent) => void;
  onReplayRipples: () => void;
  colors: {
    surface: string;
    panel2: string;
    border: string;
    text: string;
    muted: string;
    accent: string;
    accentFg: string;
    up: string;
    dn: string;
    bid: string;
    amb: string;
  };
}

function isSafeHttpUrl(url: string): boolean {
  return url.startsWith('https://') || url.startsWith('http://');
}

function fmtEventTime(iso: string): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return iso.slice(0, 10);
  const d = new Date(ms);
  return `${d.toISOString().slice(5, 10)} ${d.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })}`;
}

export const NewsEventsStrip: React.FC<NewsEventsStripProps> = ({
  events,
  meta,
  summary,
  sentimentFilter,
  onSentimentFilterChange,
  selectedEventId,
  freshEventIds,
  onSelectEvent,
  onReplayRipples,
  colors,
}) => {
  const visible =
    sentimentFilter === 'all'
      ? events
      : events.filter((e) => e.sentiment === sentimentFilter);

  const providersText = meta?.providers?.length
    ? meta.providers.join(' · ')
    : 'Yahoo Finance · RSS';

  return (
    <div
      style={{
        borderTop: `1px solid ${colors.border}`,
        background: colors.panel2,
        padding: '10px 14px',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          marginBottom: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <b style={{ fontSize: 12, color: colors.text }}>
            رویدادهای خبری همبسته با قیمت آلومینیوم
          </b>
          <span style={{ fontSize: 10.5, color: colors.muted }}>
            ({providersText}
            {meta?.newsApiConfigured ? ' · NewsAPI متصل' : ''})
          </span>
          {freshEventIds.size > 0 && (
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                color: colors.amb,
                border: `1px solid ${colors.amb}`,
                borderRadius: 3,
                padding: '1px 6px',
              }}
            >
              +{freshEventIds.size} خبر جدید در پایش اخیر
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span className="t-ranges" role="group" aria-label="فیلتر احساسات اخبار">
            {(
              [
                ['all', `همه (${summary?.total ?? events.length})`],
                ['bull', `صعودی (${summary?.bull ?? 0})`],
                ['bear', `نزولی (${summary?.bear ?? 0})`],
                ['neutral', `خنثی (${summary?.neutral ?? 0})`],
              ] as Array<[SentimentFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={sentimentFilter === key ? 'on' : ''}
                onClick={() => onSentimentFilterChange(key)}
              >
                {label}
              </button>
            ))}
          </span>
          <button
            type="button"
            onClick={onReplayRipples}
            title="پخش مجدد انیمیشن موج اخبار روی نقاط نمودار"
            style={{ fontSize: 11 }}
          >
            پخش موج خبر
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <div style={{ fontSize: 11.5, color: colors.muted, padding: '6px 0' }}>
          رویدادی با این فیلتر در بازهٔ انتخاب‌شده یافت نشد.
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: 8,
            maxHeight: 196,
            overflowY: 'auto',
            paddingInlineEnd: 2,
          }}
        >
          {visible.slice(0, 12).map((ev) => {
            const isSelected = selectedEventId === ev.id;
            const isFresh = freshEventIds.has(ev.id);
            const toneColor =
              ev.sentiment === 'bull'
                ? colors.up
                : ev.sentiment === 'bear'
                  ? colors.dn
                  : colors.bid;
            const toneLabel =
              ev.sentiment === 'bull'
                ? 'صعودی'
                : ev.sentiment === 'bear'
                  ? 'نزولی'
                  : 'خنثی';

            return (
              <div
                key={ev.id}
                role="button"
                tabIndex={0}
                className={`mc-news-card${isFresh ? ' mc-news-card-fresh' : ''}`}
                onClick={() => onSelectEvent(ev)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectEvent(ev);
                  }
                }}
                style={{
                  background: colors.surface,
                  border: `1px solid ${isSelected ? toneColor : colors.border}`,
                  borderInlineStart: `3px solid ${toneColor}`,
                  borderRadius: 4,
                  padding: '7px 9px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 5,
                }}
              >
                <div
                  style={{
                    fontSize: 11.5,
                    fontWeight: 600,
                    color: colors.text,
                    lineHeight: 1.4,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {ev.title}
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                    fontSize: 10,
                    color: colors.muted,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    <b style={{ color: toneColor }}>
                      {toneLabel}
                      {typeof ev.sentimentIndex === 'number'
                        ? ` ${ev.sentimentIndex > 0 ? '+' : ''}${ev.sentimentIndex}`
                        : ''}
                    </b>
                    {ev.impact === 'high' ? ' · اثر بالا' : ''} · {ev.src}
                  </span>
                  <span dir="ltr" style={{ flexShrink: 0, display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                    {ev.priceDeltaPct !== null && (
                      <b style={{ color: ev.priceDeltaPct >= 0 ? colors.up : colors.dn }}>
                        LME {ev.priceDeltaPct >= 0 ? '+' : ''}
                        {ev.priceDeltaPct.toFixed(2)}%
                      </b>
                    )}
                    <span>{fmtEventTime(ev.publishedAt)}</span>
                    {isSafeHttpUrl(ev.url) && (
                      <a
                        href={ev.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{ color: colors.accent, textDecoration: 'none', fontWeight: 700 }}
                        title="مشاهده منبع خبر"
                      >
                        ↗
                      </a>
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
