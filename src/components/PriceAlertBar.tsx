import React, { useState } from 'react';

export interface PriceAlertToast {
  id: string;
  price: number;
  threshold: number;
  timestamp: string;
  triggeredAt: string;
}

interface PriceAlertBarProps {
  enabled: boolean;
  threshold: number | null;
  currentPrice?: number;
  onToggle: (enabled: boolean) => void;
  onThresholdChange: (next: number | null) => void;
  borderColor: string;
  surfaceColor: string;
  panelBg: string;
  textColor: string;
  mutedColor: string;
  upColor: string;
  dnColor: string;
  ambColor: string;
  accentColor: string;
  activeTextColor: string;
}

export const PriceAlertBar: React.FC<PriceAlertBarProps> = ({
  enabled,
  threshold,
  currentPrice,
  onToggle,
  onThresholdChange,
  borderColor,
  surfaceColor,
  panelBg,
  textColor,
  mutedColor,
  upColor,
  dnColor,
  ambColor,
  accentColor,
  activeTextColor,
}) => {
  const [draft, setDraft] = useState<string>(threshold !== null ? String(threshold) : '');

  const applyThreshold = () => {
    const cleaned = draft.trim().replace(/,/g, '');
    if (!cleaned) {
      onThresholdChange(null);
      onToggle(false);
      return;
    }
    const num = Number(cleaned);
    if (!Number.isFinite(num) || num <= 0) return;
    onThresholdChange(Number(num.toFixed(2)));
    onToggle(true);
  };

  const isExceeded =
    enabled &&
    threshold !== null &&
    typeof currentPrice === 'number' &&
    Number.isFinite(currentPrice) &&
    currentPrice > threshold;

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px 14px',
        padding: '8px 14px',
        borderBottom: `1px solid ${borderColor}`,
        background: panelBg,
        fontSize: 12,
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          applyThreshold();
        }}
        style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}
      >
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600 }}>
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => {
              const next = e.target.checked;
              if (next && threshold === null && draft.trim()) {
                applyThreshold();
              } else {
                onToggle(next);
              }
            }}
          />
          هشدار عبور قیمت (USD/mt &gt;)
        </label>

        <input
          type="number"
          step="any"
          min="0"
          dir="ltr"
          aria-label="آستانه قیمت آلومینیوم (USD/mt)"
          placeholder={currentPrice ? `مثلاً ${(currentPrice + 5).toFixed(0)}` : 'مثلاً 2855'}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          style={{
            width: 118,
            minHeight: 26,
            padding: '2px 7px',
            borderRadius: 3,
            border: `1px solid ${borderColor}`,
            background: surfaceColor,
            color: textColor,
            fontFamily: 'var(--mono)',
            fontSize: 12,
          }}
        />

        <button
          type="submit"
          style={{
            minHeight: 26,
            padding: '2px 10px',
            borderRadius: 3,
            border: `1px solid ${accentColor}`,
            background: accentColor,
            color: activeTextColor,
            fontSize: 11.5,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          تنظیم آستانه
        </button>

        {threshold !== null && (
          <button
            type="button"
            onClick={() => {
              setDraft('');
              onThresholdChange(null);
              onToggle(false);
            }}
            style={{
              minHeight: 26,
              padding: '2px 8px',
              borderRadius: 3,
              border: `1px solid ${borderColor}`,
              background: 'transparent',
              color: mutedColor,
              fontSize: 11,
              cursor: 'pointer',
            }}
          >
            حذف
          </button>
        )}
      </form>

      <div
        className="num"
        style={{
          fontSize: 11.5,
          color: isExceeded ? dnColor : enabled && threshold !== null ? upColor : mutedColor,
          fontWeight: isExceeded ? 700 : 500,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {enabled && threshold !== null ? (
          isExceeded ? (
            <span style={{ color: ambColor }}>
              هشدار فعال: قیمت لحظه‌ای (${currentPrice?.toFixed(2)}) از آستانه ${threshold.toFixed(2)} فراتر رفت
            </span>
          ) : (
            <span>
              پایش فعال · آستانه: &gt; ${threshold.toFixed(2)} USD/mt
            </span>
          )
        ) : (
          <span>آستانه‌ای فعال نیست</span>
        )}
      </div>
    </div>
  );
};

interface AlertToastContainerProps {
  toast: PriceAlertToast | null;
  onDismiss: () => void;
  bgColor: string;
  borderColor: string;
  textColor: string;
  mutedColor: string;
  ambColor: string;
  upColor: string;
}

export const AlertToastNotification: React.FC<AlertToastContainerProps> = ({
  toast,
  onDismiss,
  bgColor,
  borderColor,
  textColor,
  mutedColor,
  ambColor,
  upColor,
}) => {
  if (!toast) return null;
  const excess = toast.price - toast.threshold;
  const excessPct = toast.threshold > 0 ? (excess / toast.threshold) * 100 : 0;

  return (
    <div
      role="alert"
      aria-live="assertive"
      style={{
        position: 'fixed',
        bottom: 24,
        left: 24,
        zIndex: 9999,
        width: 'min(390px, calc(100vw - 32px))',
        background: bgColor,
        color: textColor,
        border: `1.5px solid ${ambColor}`,
        borderRadius: 6,
        padding: '12px 14px',
        boxShadow: '0 10px 28px rgba(0, 0, 0, 0.35)',
        fontFamily: 'Vazirmatn, Tahoma, sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          marginBottom: 6,
          paddingBottom: 6,
          borderBottom: `1px solid ${borderColor}`,
        }}
      >
        <strong style={{ fontSize: 13, color: ambColor }}>
          هشدار عبور قیمت آلومینیوم (LME ALI)
        </strong>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="بستن اعلان"
          style={{
            border: `1px solid ${borderColor}`,
            background: 'transparent',
            color: mutedColor,
            borderRadius: 3,
            padding: '1px 7px',
            fontSize: 11.5,
            cursor: 'pointer',
          }}
        >
          بستن ×
        </button>
      </div>

      <div style={{ fontSize: 12.5, lineHeight: 1.65 }}>
        <div>
          قیمت لحظه‌ای به{' '}
          <strong className="num" dir="ltr" style={{ color: upColor, fontVariantNumeric: 'tabular-nums' }}>
            ${toast.price.toFixed(2)} USD/mt
          </strong>{' '}
          رسید و از آستانهٔ{' '}
          <strong className="num" dir="ltr" style={{ fontVariantNumeric: 'tabular-nums' }}>
            ${toast.threshold.toFixed(2)}
          </strong>{' '}
          عبور کرد.
        </div>
        <div
          className="num"
          style={{
            marginTop: 5,
            fontSize: 11,
            color: mutedColor,
            display: 'flex',
            justifyContent: 'space-between',
            gap: 8,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <span>
            اختلاف: +${excess.toFixed(2)} (+{excessPct.toFixed(2)}%)
          </span>
          <span>{toast.triggeredAt}</span>
        </div>
      </div>
    </div>
  );
};
