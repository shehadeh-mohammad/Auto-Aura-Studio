import React from 'react';
import { BorderBeam } from '../../../components/ui';
import { clamp01, lerp } from '../../../engine/math';

export interface ArabicOrderBookedCardProps {
  globalTime: number;
  /** 0..1 impact glow surge when CrystalCoreOrb rebounds off Card 1 */
  impactSurge?: number;
  sheenProgress?: number;
  height?: number;
}

/**
 * Pure React/CSS Arabic RTL Twin of `order-booked-card.png.png`, proportioned
 * strictly to fit INSIDE the 390px iPhone 18 Pro inner viewport (`366px` card width):
 * - Eyebrow:  الخطوة 01 · تم تأمين الطلب
 * - Title:    تم حجز الطلب
 * - Subtitle: تأكيد الزبون · سلة #AA-8492
 * - Left Emerald Status Pill: `● مؤكد` + `الدفع عند الاستلام`
 */
export const ArabicOrderBookedCard: React.FC<ArabicOrderBookedCardProps> = ({
  globalTime,
  impactSurge = 0,
  sheenProgress = 0,
  height = 76,
}) => {
  const sheenX = lerp(125, -125, clamp01(sheenProgress));

  return (
    <div
      dir="rtl"
      style={{
        position: 'relative',
        width: '100%',
        height,
        borderRadius: 18,
        overflow: 'hidden',
        direction: 'rtl',
        unicodeBidi: 'isolate',
        fontFamily: "'IBM Plex Sans Arabic', 'Cairo', sans-serif",
        background:
          'linear-gradient(135deg, rgba(10, 22, 46, 0.94) 0%, rgba(5, 11, 24, 0.97) 54%, rgba(12, 29, 58, 0.94) 100%)',
        border: '1.1px solid rgba(56, 189, 248, 0.36)',
        boxShadow: `0 12px 30px rgba(0, 6, 22, 0.9), inset 0 1px 1px rgba(255, 255, 255, 0.22), 0 0 ${Math.round(10 + impactSurge * 22)}px rgba(0, 229, 255, ${(0.16 + impactSurge * 0.44).toFixed(2)})`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 12px',
        gap: 8,
      }}
    >
      {/* Top & Bottom Cyan Specular Rim Glints */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: '26%',
          right: '26%',
          height: 1.5,
          background:
            'linear-gradient(90deg, transparent 0%, rgba(0, 229, 255, 0.9) 50%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: 0,
          left: '28%',
          right: '28%',
          height: 1.5,
          background:
            'linear-gradient(90deg, transparent 0%, rgba(56, 189, 248, 0.78) 50%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />

      {sheenProgress > 0.01 && sheenProgress < 0.99 && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: '-15% -30%',
            background:
              'linear-gradient(112deg, transparent 36%, rgba(224, 242, 254, 0.18) 50%, transparent 64%)',
            transform: `translate3d(${sheenX.toFixed(1)}%, 0, 0)`,
            pointerEvents: 'none',
          }}
        />
      )}

      <BorderBeam
        angleDeg={(globalTime * 115) % 360}
        borderRadius={18}
        borderWidth={1.5}
        colorFrom="#00E5FF"
        colorMid="#2563EB"
        colorTo="#38BDF8"
        opacity={0.78 + impactSurge * 0.22}
      />

      {/* RIGHT (RTL): Glowing Blue Shopping-Bag Squircle Badge + Copy */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, zIndex: 2 }}>
        <div
          style={{
            position: 'relative',
            width: 42,
            height: 42,
            borderRadius: 12,
            padding: 3,
            background:
              'linear-gradient(145deg, rgba(56, 189, 248, 0.28) 0%, rgba(29, 78, 216, 0.18) 100%)',
            border: '1px solid rgba(56, 189, 248, 0.6)',
            boxShadow: `0 0 ${Math.round(12 + impactSurge * 12)}px rgba(37, 99, 235, 0.6)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 9,
              background:
                'linear-gradient(145deg, #22D3EE 0%, #2563EB 54%, #1D4ED8 100%)',
              boxShadow: 'inset 0 1px 2px rgba(255, 255, 255, 0.42)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 36 36" fill="none">
              <path
                d="M12.5 13V10.2C12.5 7.3 14.9 5 18 5C21.1 5 23.5 7.3 23.5 10.2V13"
                stroke="#E0F2FE"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M8.5 13H27.5L29 27.6C29.2 29.5 27.7 31 25.8 31H10.2C8.3 31 6.8 29.5 7 27.6L8.5 13Z"
                fill="rgba(224, 242, 254, 0.16)"
                stroke="#E0F2FE"
                strokeWidth="2.3"
                strokeLinejoin="round"
              />
              <path
                d="M14 21.8L16.9 24.7L22.5 18.8"
                stroke="#FFFFFF"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 9.5, fontWeight: 700, color: '#22D3EE', lineHeight: 1.2 }}>
            الخطوة 01 · تم تأمين الطلب
          </div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2 }}>
            تم حجز الطلب
          </div>
          <div
            style={{
              fontSize: 9.5,
              fontWeight: 500,
              color: '#94A3B8',
              marginTop: 1,
              whiteSpace: 'nowrap',
            }}
          >
            تأكيد الزبون · سلة <bdi dir="ltr">#AA-8492</bdi>
          </div>
        </div>
      </div>

      {/* LEFT (RTL): Glowing Emerald Status Pill (`● مؤكد`) + COD Caption */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 3,
          flexShrink: 0,
          zIndex: 2,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '3px 10px',
            borderRadius: 999,
            background:
              'linear-gradient(135deg, rgba(16, 185, 129, 0.24) 0%, rgba(5, 150, 105, 0.16) 100%)',
            border: '1.1px solid rgba(52, 211, 153, 0.85)',
            boxShadow: `0 0 ${Math.round(10 + impactSurge * 12)}px rgba(16, 185, 129, 0.5)`,
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              backgroundColor: '#34D399',
            }}
          />
          <span style={{ fontSize: 11, fontWeight: 700, color: '#6EE7B7' }}>
            مؤكد
          </span>
        </div>

        <span style={{ fontSize: 9, fontWeight: 600, color: '#38BDF8', whiteSpace: 'nowrap' }}>
          الدفع عند الاستلام
        </span>
      </div>
    </div>
  );
};
