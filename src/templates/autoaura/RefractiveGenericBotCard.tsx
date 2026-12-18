import React from 'react';
import { X } from 'lucide-react';
import { clamp01, evalImpactVibration, lerp, smoothstep } from '../../engine/math';
import { TubularLiquidRipple } from '../../components/liquid-glass';

export interface RefractiveGenericBotCardProps {
  /** Global time in seconds */
  time: number;
  /** 0..1 entrance progress */
  appear: number;
  /** 0..1 diagonal fracture progress */
  fracture: number;
  /** True when cursor has clicked Reject */
  rejectActive: boolean;
}

const BOT_TYPED_TEXT = 'Hello. Please select option 1-5...';

const BotGlassFace: React.FC<{
  time: number;
  typedCount: number;
  sheenPct: number;
  rejectGlow: number;
  rejectActive: boolean;
  rippleProgress: number;
  chromaticEdge?: 'left' | 'right' | 'none';
}> = ({
  time,
  typedCount,
  sheenPct,
  rejectGlow,
  rejectActive,
  rippleProgress,
  chromaticEdge = 'none',
}) => {
  const visibleText = BOT_TYPED_TEXT.slice(0, typedCount);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        borderRadius: 36,
        background:
          'linear-gradient(135deg, rgba(255, 255, 255, 0.13) 0%, rgba(10, 20, 44, 0.56) 54%, rgba(0, 229, 255, 0.10) 100%)',
        backdropFilter: 'url(#lg-liquid-glass-filter) blur(36px) saturate(210%)',
        WebkitBackdropFilter:
          'url(#lg-liquid-glass-filter) blur(36px) saturate(210%)',
        boxShadow:
          chromaticEdge === 'left'
            ? '-4px 0 18px rgba(0, 229, 255, 0.55), inset 0 1px 2px rgba(255,255,255,0.45), inset 0 -10px 24px rgba(2,6,23,0.65), 0 38px 86px rgba(0, 8, 28, 0.88)'
            : chromaticEdge === 'right'
              ? '4px 0 18px rgba(37, 99, 235, 0.55), inset 0 1px 2px rgba(255,255,255,0.45), inset 0 -10px 24px rgba(2,6,23,0.65), 0 38px 86px rgba(0, 8, 28, 0.88)'
              : '0 0 8px rgba(0, 229, 255, 0.14), inset 0 1px 2px rgba(255,255,255,0.45), inset 0 -10px 24px rgba(2,6,23,0.65), 0 38px 86px rgba(0, 8, 28, 0.88)',
        overflow: 'hidden',
        padding: '36px 44px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 24,
      }}
    >
      {/* Strictly Contained Internal Volumetric Refraction Caustics (overflow: hidden) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 'inherit',
          overflow: 'hidden',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        {/* Deep Sapphire Internal Blob */}
        <div
          style={{
            position: 'absolute',
            left: 52 + Math.sin(time * 1.3) * 48,
            top: -28 + Math.cos(time * 1.1) * 22,
            width: 310,
            height: 240,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(37, 99, 235, 0.62) 0%, rgba(29, 78, 216, 0.2) 55%, transparent 78%)',
            filter: 'blur(34px)',
          }}
        />
        {/* Electric Cyan Internal Caustic */}
        <div
          style={{
            position: 'absolute',
            left: 340 + Math.cos(time * 1.2) * 58,
            bottom: -36 + Math.sin(time * 1.4) * 24,
            width: 340,
            height: 240,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(0, 229, 255, 0.46) 0%, rgba(56, 189, 248, 0.16) 55%, transparent 78%)',
            filter: 'blur(34px)',
          }}
        />
        {/* Deep-Ice Internal Counter-Light */}
        <div
          style={{
            position: 'absolute',
            right: 40 + Math.sin(time * 1.25 + 1.5) * 42,
            top: -18 + Math.cos(time * 1.35) * 20,
            width: 280,
            height: 220,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(186, 230, 253, 0.28) 0%, rgba(37, 99, 235, 0.18) 55%, transparent 78%)',
            filter: 'blur(30px)',
          }}
        />
      </div>

      {/* 1.5px Top-Left Specular Bevel Highlight */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 'inherit',
          padding: 1.5,
          background:
            'linear-gradient(135deg, rgba(255,255,255,0.75) 0%, rgba(186,230,253,0.28) 38%, rgba(255,255,255,0.05) 65%, rgba(56,189,248,0.35) 100%)',
          WebkitMask:
            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          pointerEvents: 'none',
          zIndex: 6,
        }}
      />

      {/* Continuous Diagonal Glass Specular Shimmer */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(118deg, transparent ${(sheenPct - 18).toFixed(1)}%, rgba(255, 255, 255, 0.26) ${sheenPct.toFixed(1)}%, rgba(0, 229, 255, 0.16) ${(sheenPct + 7).toFixed(1)}%, transparent ${(sheenPct + 22).toFixed(1)}%)`,
          pointerEvents: 'none',
          zIndex: 4,
        }}
      />

      {/* Contained Tubular Water-Bubble Ripple Radiating from Reject Cursor Tip */}
      <TubularLiquidRipple
        id="bot-reject-ripple"
        progress={rippleProgress}
        centerX={824}
        centerY={115}
        maxRadius={520}
        tubeThickness={28}
        tone="cyan"
      />

      {/* Content */}
      <div
        style={{
          position: 'relative',
          zIndex: 3,
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          minWidth: 0,
        }}
      >
        {/* 76x76px Beveled Glass Icon Well with Custom 3D Robot Asset */}
        <div
          style={{
            width: 76,
            height: 76,
            borderRadius: 20,
            background:
              'linear-gradient(145deg, rgba(255,255,255,0.18), rgba(15,23,42,0.62))',
            border: '1px solid rgba(186, 230, 253, 0.36)',
            boxShadow:
              'inset 0 1px 1px rgba(255,255,255,0.45), 0 12px 28px rgba(0, 8, 28, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            flexShrink: 0,
          }}
        >
          <img
            src="/nodes/generic-bot-icon.png.png"
            alt="Generic Bot"
            decoding="sync"
            style={{
              width: 72,
              height: 72,
              objectFit: 'contain',
              transform: 'scale(1.36)',
              filter: 'drop-shadow(0 4px 12px rgba(0, 229, 255, 0.35))',
            }}
          />
        </div>

        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: '0.11em',
              color: 'rgba(186, 230, 253, 0.84)',
              textTransform: 'uppercase',
            }}
          >
            Generic Auto-Responder
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 600,
              letterSpacing: '-0.025em',
              color: '#FFFFFF',
              marginTop: 6,
              whiteSpace: 'nowrap',
            }}
          >
            “{visibleText}
            <span
              style={{
                display: 'inline-block',
                width: 3,
                height: 30,
                backgroundColor: '#38BDF8',
                marginLeft: 3,
                verticalAlign: 'middle',
                opacity: typedCount < BOT_TYPED_TEXT.length ? 1 : 0,
              }}
            />
            {typedCount >= BOT_TYPED_TEXT.length ? '”' : ''}
          </div>
        </div>
      </div>

      {/* Capsule-Free Sleek Frosted Typography Reject Trigger */}
      <div
        style={{
          position: 'relative',
          zIndex: 3,
          padding: '8px 6px',
          color: rejectActive
            ? '#FEF3C7'
            : rejectGlow > 0.1
              ? '#E0F2FE'
              : 'rgba(226, 232, 240, 0.45)',
          fontSize: 20,
          fontWeight: 600,
          letterSpacing: '-0.01em',
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          flexShrink: 0,
          textShadow:
            rejectActive
              ? '0 0 18px rgba(245, 158, 11, 0.9), 0 0 8px rgba(0, 229, 255, 0.75)'
              : rejectGlow > 0.05
                ? `0 0 ${Math.round(16 * rejectGlow)}px rgba(0, 229, 255, ${(0.82 * rejectGlow).toFixed(2)})`
                : 'none',
          borderBottom:
            rejectGlow > 0.1 || rejectActive
              ? `1.5px solid ${rejectActive ? 'rgba(251, 191, 36, 0.85)' : `rgba(56, 189, 248, ${(0.65 * rejectGlow).toFixed(2)})`}`
              : '1.5px solid transparent',
        }}
      >
        <X size={19} strokeWidth={2.2} />
        Reject
      </div>
    </div>
  );
};

/**
 * Enlarged 920x230 Apple Liquid Glass "Generic Bot" card with strictly contained internal
 * volumetric caustics, custom 3D robot asset, capsule-free Reject trigger, and
 * TubularLiquidRipple + micro-spring impact vibration at F233 (3.88s).
 */
export const RefractiveGenericBotCard: React.FC<RefractiveGenericBotCardProps> = ({
  time,
  appear,
  fracture,
  rejectActive,
}) => {
  if (appear <= 0.005) return null;

  const typeProgress = clamp01((time - 3.24) / 0.85);
  const typedCount = Math.floor(typeProgress * BOT_TYPED_TEXT.length);
  // Diagonal Glass Specular Shimmer sweeps smoothly across F200 - F290 (3.33s -> 4.83s)
  const sheenPct = lerp(-15, 118, clamp01((time - 3.33) / 1.5));

  // Capsule-free Reject illuminates as cursor approaches (F295 = 4.92s -> F308 = 5.13s)
  const rejectGlow = smoothstep(4.85, 5.12, time);
  // Tubular ripple + micro-spring vibration fire right on Reject click at F308 (5.13s)
  const rippleProgress = clamp01((time - 5.13) / 0.44);
  const impactVibeX = evalImpactVibration(time - 5.13, 3.0, 380, 16);
  const impactVibeY = evalImpactVibration(time - 5.13, -2.2, 380, 16);

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: 1020,
        width: 920,
        height: 230,
        transform: `translate3d(calc(-50% + ${impactVibeX.toFixed(2)}px), ${(lerp(36, 0, appear) + impactVibeY).toFixed(2)}px, ${lerp(24, -340, fracture).toFixed(1)}px) scale(${(lerp(0.92, 1, appear) * lerp(1, 0.74, fracture)).toFixed(3)})`,
        opacity: appear * (1 - clamp01((fracture - 0.35) / 0.65)),
        isolation: 'isolate',
        backfaceVisibility: 'hidden',
        transformStyle: 'flat',
        willChange: 'transform, opacity',
      }}
    >
      {/* Diagonal Glass Shard A */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath:
            fracture > 0.01
              ? 'polygon(0% 0%, 60% 0%, 40% 100%, 0% 100%)'
              : 'none',
          transform: `translate3d(${lerp(0, -76, fracture).toFixed(1)}px, ${lerp(0, -44, fracture).toFixed(1)}px, ${lerp(0, -40, fracture).toFixed(1)}px) rotateZ(${lerp(0, -10, fracture).toFixed(1)}deg)`,
        }}
      >
        <BotGlassFace
          time={time}
          typedCount={typedCount}
          sheenPct={sheenPct}
          rejectGlow={rejectGlow}
          rejectActive={rejectActive}
          rippleProgress={rippleProgress}
          chromaticEdge={fracture > 0.02 ? 'left' : 'none'}
        />
      </div>

      {/* Diagonal Glass Shard B */}
      {fracture > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: 'polygon(60% 0%, 100% 0%, 100% 100%, 40% 100%)',
            transform: `translate3d(${lerp(0, 82, fracture).toFixed(1)}px, ${lerp(0, 52, fracture).toFixed(1)}px, ${lerp(0, -95, fracture).toFixed(1)}px) rotateZ(${lerp(0, 11, fracture).toFixed(1)}deg)`,
          }}
        >
          <BotGlassFace
            time={time}
            typedCount={typedCount}
            sheenPct={sheenPct}
            rejectGlow={rejectGlow}
            rejectActive={rejectActive}
            rippleProgress={0}
            chromaticEdge="right"
          />
        </div>
      )}
    </div>
  );
};
