import React from 'react';

export type PriceInterval = '1H' | '24H' | '7D' | '30D' | '90D';

export interface IntervalOption {
  value: PriceInterval;
  label: string;
  title: string;
}

export const INTERVAL_OPTIONS: IntervalOption[] = [
  { value: '1H', label: '1H', title: 'نوسان ۱ ساعت اخیر' },
  { value: '24H', label: '24H', title: 'روند ۲۴ ساعت اخیر' },
  { value: '7D', label: '7D', title: 'روند ۷ روز اخیر' },
  { value: '30D', label: '30D', title: 'روند ۳۰ روز اخیر' },
  { value: '90D', label: '90D', title: 'روند ۹۰ روز اخیر' },
];

interface IntervalSelectorProps {
  value: PriceInterval;
  onChange: (next: PriceInterval) => void;
  borderColor: string;
  surfaceColor: string;
  accentColor: string;
  activeTextColor: string;
  textColor: string;
  mutedColor: string;
}

export const IntervalSelector: React.FC<IntervalSelectorProps> = ({
  value,
  onChange,
  borderColor,
  surfaceColor,
  accentColor,
  activeTextColor,
  textColor,
  mutedColor,
}) => {
  return (
    <div
      role="radiogroup"
      aria-label="فیلتر بازه زمانی روند قیمت"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 2,
        padding: 2,
        borderRadius: 4,
        border: `1px solid ${borderColor}`,
        background: surfaceColor,
      }}
    >
      {INTERVAL_OPTIONS.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            title={opt.title}
            data-interval={opt.value}
            onClick={() => onChange(opt.value)}
            style={{
              padding: '3px 9px',
              minHeight: 24,
              borderRadius: 3,
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'var(--mono)',
              fontSize: 11,
              fontWeight: active ? 700 : 500,
              whiteSpace: 'nowrap',
              background: active ? accentColor : 'transparent',
              color: active ? activeTextColor : mutedColor || textColor,
              transition: 'background-color 140ms ease, color 140ms ease',
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};
