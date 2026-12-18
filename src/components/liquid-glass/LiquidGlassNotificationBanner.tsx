import React from 'react';
import { LiquidGlassCard } from './LiquidGlassCard';

export interface LiquidGlassNotificationItem {
  id: string;
  channel: 'instagram' | 'whatsapp' | 'messenger';
  sender: string;
  message: string;
  badgeText: string;
  badgeTone?: 'amber' | 'red' | 'blue' | 'emerald';
}

export interface LiquidGlassNotificationBannerProps {
  item: LiquidGlassNotificationItem;
  style?: React.CSSProperties;
}

const CHANNEL_BADGE: Record<
  LiquidGlassNotificationItem['channel'],
  { label: string; bg: string; glow: string }
> = {
  instagram: {
    label: 'IG',
    bg: 'linear-gradient(135deg, #F58529 0%, #DD2A7B 55%, #8134AF 100%)',
    glow: 'rgba(221, 42, 123, 0.55)',
  },
  whatsapp: {
    label: 'WA',
    bg: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
    glow: 'rgba(37, 211, 102, 0.5)',
  },
  messenger: {
    label: 'MS',
    bg: 'linear-gradient(135deg, #00B2FF 0%, #006AFF 100%)',
    glow: 'rgba(0, 178, 255, 0.5)',
  },
};

const TONE_COLOR = {
  amber: { bg: 'rgba(255, 122, 0, 0.18)', border: 'rgba(255, 158, 74, 0.55)', text: '#FDBA74' },
  red: { bg: 'rgba(239, 68, 68, 0.22)', border: 'rgba(248, 113, 113, 0.55)', text: '#FCA5A5' },
  blue: { bg: 'rgba(59, 130, 246, 0.2)', border: 'rgba(96, 165, 250, 0.55)', text: '#93C5FD' },
  emerald: { bg: 'rgba(16, 185, 129, 0.2)', border: 'rgba(52, 211, 153, 0.55)', text: '#6EE7B7' },
};

/**
 * Liquid Glass notification banner adapted from
 * ObaidQatan/liquid-glass-component-library (`LiquidGlassNotificationDropdown`).
 */
export const LiquidGlassNotificationBanner: React.FC<
  LiquidGlassNotificationBannerProps
> = ({ item, style }) => {
  const ch = CHANNEL_BADGE[item.channel];
  const tone = TONE_COLOR[item.badgeTone ?? 'amber'];

  return (
    <LiquidGlassCard
      variant={item.badgeTone === 'amber' ? 'amber' : 'thick'}
      borderRadius={28}
      padding="22px 26px"
      backdropBlur={28}
      style={style}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 18,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, minWidth: 0 }}>
          {/* App Channel Icon */}
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 16,
              background: ch.bg,
              boxShadow: `0 8px 24px ${ch.glow}, inset 0 1px 1px rgba(255,255,255,0.45)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
              fontWeight: 800,
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            {ch.label}
          </div>

          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: 21,
                fontWeight: 600,
                color: 'rgba(255, 255, 255, 0.62)',
                letterSpacing: '-0.01em',
                marginBottom: 4,
              }}
            >
              {item.sender}
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 600,
                color: '#FFFFFF',
                letterSpacing: '-0.02em',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {item.message}
            </div>
          </div>
        </div>

        {/* Status Pill */}
        <div
          style={{
            padding: '8px 16px',
            borderRadius: 999,
            backgroundColor: tone.bg,
            border: `1px solid ${tone.border}`,
            color: tone.text,
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: '-0.01em',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          {item.badgeText}
        </div>
      </div>
    </LiquidGlassCard>
  );
};
