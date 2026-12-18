import React from 'react';
import { clamp01, cubicBezier } from '../../engine/math';

const tickerEase = cubicBezier(0.19, 1, 0.22, 1);

export interface NumberTickerProps {
  value: number;
  startValue?: number;
  progress: number;
  prefix?: string;
  suffix?: string;
  style?: React.CSSProperties;
}

/**
 * Deterministic Magic UI NumberTicker driven directly from frame progress (0..1).
 */
export const NumberTicker: React.FC<NumberTickerProps> = ({
  value,
  startValue = 0,
  progress,
  prefix = '',
  suffix = '',
  style,
}) => {
  const eased = tickerEase(clamp01(progress));
  const current = Math.round(startValue + (value - startValue) * eased);

  return (
    <span
      style={{
        fontVariantNumeric: 'tabular-nums',
        display: 'inline-block',
        ...style,
      }}
    >
      {prefix}
      {current.toLocaleString('en-US')}
      {suffix}
    </span>
  );
};
