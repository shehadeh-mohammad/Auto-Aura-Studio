import React from 'react';
import { BorderBeam } from '../../../components/ui';
import { ObsidianGlassCard } from './ObsidianGlassCard';
import { FigmaSelectionBox } from './FigmaSelectionBox';
import {
  clamp01,
  cubicBezier,
  evalGaussianImpact,
  lerp,
  smoothstep,
} from '../../../engine/math';

const expoOut = cubicBezier(0.19, 1, 0.22, 1);

export interface ArabicBotMenuCardProps {
  globalTime: number;
  appear: number;
  /** 0 -> 1 real physics shatter sequence (0..0.28 hairline cracks + flash, 0.28..1.0 polygonal gravity tumble) */
  fracture: number;
}

interface PolygonalShard {
  clip: string;
  /** Radial impulse velocity (px/s) from impact center (54%, 68%) */
  vx: number;
  vy: number;
  /** 3D angular spin velocities (deg/s) */
  rx: number;
  ry: number;
  rz: number;
  /** Specular hue shift (deg) as shard tilts in light */
  hueShift: number;
}

// 9 Irregular Polygonal Shards (NO boxy rectangles!) radiating from impact point (54%, 68%)
const POLY_SHARDS: PolygonalShard[] = [
  { clip: 'polygon(0% 0%, 31% 0%, 38% 36%, 18% 58%, 0% 42%)', vx: -360, vy: -290, rx: 48, ry: -62, rz: -42, hueShift: 14 },
  { clip: 'polygon(31% 0%, 62% 0%, 54% 68%, 38% 36%)', vx: -95, vy: -340, rx: -56, ry: 34, rz: -22, hueShift: -12 },
  { clip: 'polygon(62% 0%, 100% 0%, 100% 34%, 72% 46%, 54% 68%)', vx: 320, vy: -270, rx: 52, ry: 58, rz: 36, hueShift: 20 },
  { clip: 'polygon(0% 42%, 18% 58%, 32% 100%, 0% 100%)', vx: -390, vy: 85, rx: -42, ry: -54, rz: -55, hueShift: -18 },
  { clip: 'polygon(18% 58%, 38% 36%, 54% 68%, 32% 100%)', vx: -210, vy: 110, rx: 64, ry: -38, rz: -28, hueShift: 16 },
  { clip: 'polygon(54% 68%, 72% 46%, 84% 78%, 64% 100%)', vx: 190, vy: 140, rx: -62, ry: 44, rz: 32, hueShift: -20 },
  { clip: 'polygon(54% 68%, 64% 100%, 32% 100%)', vx: -30, vy: 220, rx: 70, ry: 22, rz: 18, hueShift: 12 },
  { clip: 'polygon(72% 46%, 100% 34%, 100% 76%, 84% 78%)', vx: 380, vy: -40, rx: -46, ry: 68, rz: 48, hueShift: 24 },
  { clip: 'polygon(84% 78%, 100% 76%, 100% 100%, 64% 100%)', vx: 340, vy: 195, rx: 54, ry: 48, rz: 52, hueShift: -14 },
];

// Radiating Voronoi / hairline crack SVG paths emanating from impact center (421, 118) inside 780x174 card
const HAIRLINE_CRACKS = [
  'M 421 118 L 368 74 L 296 62 L 242 0',
  'M 421 118 L 456 58 L 484 0',
  'M 421 118 L 562 80 L 664 46 L 780 59',
  'M 421 118 L 296 62 L 140 101 L 0 73',
  'M 421 118 L 250 174',
  'M 421 118 L 500 174',
  'M 421 118 L 655 136 L 780 132',
  'M 562 80 L 655 136 L 500 174',
  'M 140 101 L 250 174',
];

/**
 * Beat 1 (4.65s – 6.65s): Simplified 2-Line Cold/Muted-Slate Automated Reply Card
 * - Line 1: `[آلي] مرحباً بك في متجرنا`
 * - Line 2: `اضغط 1 للأسعار  ·  2 للتوصيل`
 * - Soft sapphire/slate backlight glow + synchronized diagonal Glass Shimmer sheen sweep
 * - Real physics-driven shatter: 0.14s hairline cracks + impact flash -> 9 irregular polygonal
 *   shards with radial impulse, downward gravity (+g*t^2), 3D spin, and specular color shift.
 */
export const ArabicBotMenuCard: React.FC<ArabicBotMenuCardProps> = ({
  globalTime,
  appear,
  fracture,
}) => {
  if (appear <= 0.005) return null;

  const scanP = cubicBezier(0.25, 0.9, 0.35, 1)(clamp01(appear));
  // Strict max 1 active selection focus at a time: [آلي] activates 5.38s->5.65s, then 1 للأسعار 5.66s->6.05s
  const autoBracketP =
    expoOut(clamp01((globalTime - 5.36) / 0.22)) * (1 - smoothstep(5.62, 5.72, globalTime));
  const priceBracketP = expoOut(clamp01((globalTime - 5.68) / 0.24));
  const priceCursorVis =
    smoothstep(5.62, 5.68, globalTime) * (1 - smoothstep(6.02, 6.14, globalTime));
  const bracketLockActive = globalTime >= 5.36;
  const priceImpact = evalGaussianImpact(globalTime - 5.72, 7.0);
  const sheenProgress = clamp01((globalTime - 5.18) / 1.0);

  // Fracture split: 0..0.28 = hairline crack propagation + stress flash; 0.28..1.0 = polygonal gravity tumble
  const crackPhase = clamp01(fracture / 0.28);
  const burstPhase = clamp01((fracture - 0.28) / 0.72);
  const burstSec = burstPhase * 0.44;
  const gravity = 2500;

  const renderCardInterior = (isShard = false) => (
    <ObsidianGlassCard
      variant="obsidian"
      borderRadius={28}
      padding="24px 32px"
      backdropBlur={isShard ? 0 : 24}
      sheenProgress={sheenProgress}
      causticTime={globalTime}
      surge={priceImpact * 0.75}
      activeGlow={bracketLockActive ? 0.9 : 0.48}
      overlay={
        <BorderBeam
          angleDeg={(globalTime * 92) % 360}
          borderRadius={28}
          borderWidth={1.5}
          colorFrom={bracketLockActive ? '#F59E0B' : '#64748B'}
          colorMid={bracketLockActive ? '#EF4444' : '#38BDF8'}
          colorTo={bracketLockActive ? '#FBBF24' : '#94A3B8'}
          opacity={bracketLockActive ? 0.9 : 0.58}
        />
      }
      style={{
        width: 780,
        background:
          'linear-gradient(135deg, rgba(255, 255, 255, 0.13) 0%, rgba(10, 20, 44, 0.56) 54%, rgba(0, 229, 255, 0.11) 100%)',
        boxShadow: isShard
          ? 'inset 0 1px 1.5px rgba(255, 255, 255, 0.45), 0 16px 36px rgba(0, 6, 20, 0.85)'
          : '0 0 10px rgba(0, 229, 255, 0.14), inset 0 1px 2px rgba(255, 255, 255, 0.52), inset 0 -10px 24px rgba(2, 6, 23, 0.65), 0 38px 86px rgba(0, 8, 28, 0.88)',
      }}
    >
      <div
        dir="rtl"
        style={{
          direction: 'rtl',
          unicodeBidi: 'isolate',
          fontFamily: "'IBM Plex Sans Arabic', 'Cairo', sans-serif",
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        {/* Line 1: [آلي] مرحباً بك في متجرنا */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <img
            src="/nodes/generic-bot-icon.png.png"
            alt="Auto-Responder Bot"
            decoding="sync"
            style={{
              width: 60,
              height: 60,
              objectFit: 'contain',
              filter: 'drop-shadow(0 8px 16px rgba(0, 0, 0, 0.78))',
              flexShrink: 0,
            }}
          />

          <div
            style={{
              position: 'relative',
              padding: '2px 8px',
              fontSize: 21,
              fontWeight: 700,
              color: autoBracketP > 0.05 ? '#FDE68A' : '#94A3B8',
            }}
          >
            [آلي]
            <FigmaSelectionBox
              progress={autoBracketP}
              paddingX={4}
              paddingY={2}
              cornerSize={6}
            />
          </div>

          <span style={{ fontSize: 31, fontWeight: 700, color: '#F1F5F9' }}>
            مرحباً بك في متجرنا
          </span>
        </div>

        {/* Line 2: اضغط 1 للأسعار · 2 للتوصيل */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            fontSize: 25,
            fontWeight: 600,
            color: '#CBD5E1',
          }}
        >
          <span>اضغط</span>
          <span
            style={{
              position: 'relative',
              display: 'inline-block',
              padding: '2px 10px',
              color: priceBracketP > 0.05 ? '#FDE68A' : '#E2E8F0',
              fontWeight: 700,
            }}
          >
            1 للأسعار
            <FigmaSelectionBox
              progress={priceBracketP}
              paddingX={4}
              paddingY={2}
              cornerSize={6}
            />
            {priceCursorVis > 0.02 && !isShard && (
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  right: `${lerp(4, 96, priceBracketP).toFixed(1)}%`,
                  top: '76%',
                  opacity: priceCursorVis,
                  pointerEvents: 'none',
                  filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.85))',
                  zIndex: 35,
                }}
              >
                <svg width="26" height="32" viewBox="0 0 46 56" fill="none">
                  <path
                    d="M4.5 4.2L4.5 43.2L15.4 33.1L23.2 50.4C24.1 52.3 26.4 53.1 28.3 52.2C30.2 51.3 31.1 49.0 30.2 47.1L22.5 30.1L37.4 28.6L4.5 4.2Z"
                    fill="#02040A"
                    stroke="#FFFFFF"
                    strokeWidth="3.0"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            )}
          </span>
          <span style={{ color: '#64748B' }}>·</span>
          <span style={{ color: '#94A3B8' }}>2 للتوصيل</span>
        </div>
      </div>
    </ObsidianGlassCard>
  );

  // Soft sapphire/slate backlight glow behind the card
  const Backlight = () => (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: 860,
        height: 270,
        transform: 'translate3d(-50%, -50%, 0px)',
        borderRadius: '50%',
        background:
          'radial-gradient(ellipse, rgba(56, 189, 248, 0.22) 0%, rgba(100, 116, 139, 0.18) 45%, transparent 74%)',
        filter: 'blur(34px)',
        opacity: burstPhase > 0 ? 1 - burstPhase : 0.85,
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );

  // Intact or Crack-Propagation Phase (0 <= fracture <= 0.28)
  if (burstPhase <= 0.005) {
    const clipLeftPct = ((1 - scanP) * 100).toFixed(1);
    const scanLineX = `${((1 - scanP) * 100).toFixed(1)}%`;
    const strikeShakeX =
      crackPhase > 0.01 ? Math.sin(crackPhase * 28) * (1 - crackPhase) * 1.8 : 0;
    const strikeShakeY =
      crackPhase > 0.01 ? Math.cos(crackPhase * 22) * (1 - crackPhase) * 1.2 : 0;
    return (
      <div
        style={{
          position: 'relative',
          width: 780,
          opacity: clamp01(appear * 2.2),
          transform: `translate3d(${strikeShakeX.toFixed(2)}px, ${strikeShakeY.toFixed(2)}px, 0px)`,
        }}
      >
        <Backlight />
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            clipPath: `inset(0px 0px 0px ${clipLeftPct}%)`,
            WebkitClipPath: `inset(0px 0px 0px ${clipLeftPct}%)`,
          }}
        >
          {renderCardInterior(false)}

          {/* Sterile mechanical scanline sweeping R->L during entrance */}
          {scanP > 0.02 && scanP < 0.98 && (
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: scanLineX,
                width: 2.5,
                background:
                  'linear-gradient(180deg, transparent 0%, #38BDF8 50%, transparent 100%)',
                boxShadow: '0 0 12px rgba(56, 189, 248, 0.85)',
                pointerEvents: 'none',
                zIndex: 28,
              }}
            />
          )}

          {/* Clipped Hairline Voronoi Crack Propagation + Tight Specular Impact Flash */}
          {crackPhase > 0.01 && (
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                width: 780,
                height: 174,
                borderRadius: 28,
                overflow: 'hidden',
                pointerEvents: 'none',
                zIndex: 30,
              }}
            >
              <svg
                width={780}
                height={174}
                viewBox="0 0 780 174"
                style={{
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                }}
              >
                <circle
                  cx={421}
                  cy={118}
                  r={lerp(6, 54, crackPhase)}
                  fill="rgba(186, 230, 253, 0.34)"
                  opacity={Math.sin(crackPhase * Math.PI) * 0.55}
                  style={{ mixBlendMode: 'screen', filter: 'blur(4px)' }}
                />
                {HAIRLINE_CRACKS.map((d, idx) => (
                  <path
                    key={idx}
                    d={d}
                    fill="none"
                    stroke={idx % 2 === 0 ? '#E0F2FE' : '#FDE68A'}
                    strokeWidth={1.6}
                    strokeLinecap="round"
                    strokeDasharray={380}
                    strokeDashoffset={380 * (1 - crackPhase)}
                    style={{ filter: 'drop-shadow(0 0 3px #00E5FF)' }}
                  />
                ))}
              </svg>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Phase B: 9 Irregular Polygonal Shards with Radial Impulse, Downward Gravity (+g*t^2), 3D Spin & Specular Shift
  const shardOpacity = clamp01(1 - smoothstep(0.45, 1.0, burstPhase));

  return (
    <div
      style={{
        position: 'relative',
        width: 780,
        height: 174,
        perspective: 900,
      }}
    >
      <Backlight />

      {/* Tight, crisp specular impact flash (screen blend, zero muddy blur blob) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 421,
          top: 118,
          width: lerp(48, 190, burstPhase),
          height: lerp(48, 190, burstPhase),
          transform: 'translate3d(-50%, -50%, 0px)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(224,242,254,0.42) 0%, rgba(0,229,255,0.22) 44%, transparent 100%)',
          mixBlendMode: 'screen',
          filter: 'blur(6px)',
          opacity: (1 - burstPhase) * 0.65,
          pointerEvents: 'none',
          zIndex: 18,
        }}
      />

      {POLY_SHARDS.map((shard, idx) => {
        const dx = shard.vx * burstSec;
        const dy = shard.vy * burstSec + 0.5 * gravity * burstSec * burstSec;
        const rx = shard.rx * burstSec;
        const ry = shard.ry * burstSec;
        const rz = shard.rz * burstSec;
        const bright = 1 + Math.abs(Math.sin(burstPhase * Math.PI + idx)) * 0.25;

        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              inset: 0,
              clipPath: shard.clip,
              WebkitClipPath: shard.clip,
              opacity: shardOpacity,
              transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg)`,
              filter: `hue-rotate(${(shard.hueShift * burstPhase).toFixed(1)}deg) brightness(${bright.toFixed(2)}) drop-shadow(0 0 2px rgba(125, 211, 252, 0.7))`,
              willChange: 'transform, opacity',
            }}
          >
            {renderCardInterior(true)}
          </div>
        );
      })}
    </div>
  );
};
