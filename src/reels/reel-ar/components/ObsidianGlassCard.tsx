import React from 'react';
import { clamp01, lerp } from '../../../engine/math';

export interface ObsidianGlassCardProps {
  children: React.ReactNode;
  overlay?: React.ReactNode;
  variant?: 'obsidian' | 'emerald' | 'amber';
  borderRadius?: number;
  padding?: string | number;
  backdropBlur?: number;
  /** Narrow traveling specular sheen (-1.2 -> 1.2). Never fills card with washed-out grey. */
  sheenProgress?: number;
  /** Living internal caustic time */
  causticTime?: number;
  /** 0..1 impact glow surge */
  surge?: number;
  /** Explicit rim accent intensity (0..1) */
  activeGlow?: number;
  style?: React.CSSProperties;
}

/**
 * Luxury Dark Obsidian Liquid Glass Card (Arabic Reel Exclusive):
 * - Eliminates any washed-out grey full-width gradient glare over Arabic text.
 * - Deep high-contrast obsidian backdrop (`rgba(7, 14, 28, 0.90)`), crisp 1.25px top-left
 *   specular bevel rim, restrained living sapphire/emerald internal caustics, and a
 *   razor-thin traveling diagonal light glint.
 */
export const ObsidianGlassCard: React.FC<ObsidianGlassCardProps> = ({
  children,
  overlay,
  variant = 'obsidian',
  borderRadius = 28,
  padding = '22px 28px',
  backdropBlur = 24,
  sheenProgress = -1,
  causticTime = 0,
  surge = 0,
  activeGlow = 0.5,
  style,
}) => {
  const s = clamp01(surge);
  const g = clamp01(activeGlow);

  const bgGradient =
    variant === 'emerald'
      ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(6, 18, 28, 0.62) 52%, rgba(0, 229, 255, 0.10) 100%)'
      : variant === 'amber'
        ? 'linear-gradient(135deg, rgba(251, 191, 36, 0.12) 0%, rgba(16, 14, 24, 0.64) 52%, rgba(245, 158, 11, 0.10) 100%)'
        : 'linear-gradient(135deg, rgba(255, 255, 255, 0.09) 0%, rgba(10, 20, 44, 0.62) 54%, rgba(0, 229, 255, 0.09) 100%)';

  const rimGradient =
    variant === 'emerald'
      ? `linear-gradient(135deg, rgba(167, 243, 208, ${(0.36 + 0.42 * g).toFixed(2)}) 0%, rgba(56, 189, 248, 0.16) 40%, rgba(255, 255, 255, 0.04) 70%, rgba(16, 185, 129, ${(0.36 + 0.44 * g).toFixed(2)}) 100%)`
      : variant === 'amber'
        ? `linear-gradient(135deg, rgba(253, 230, 138, ${(0.38 + 0.42 * g).toFixed(2)}) 0%, rgba(251, 191, 36, 0.18) 42%, rgba(255, 255, 255, 0.04) 70%, rgba(245, 158, 11, 0.42) 100%)`
        : `linear-gradient(135deg, rgba(224, 242, 254, ${(0.34 + 0.42 * g).toFixed(2)}) 0%, rgba(56, 189, 248, 0.16) 40%, rgba(255, 255, 255, 0.04) 70%, rgba(0, 229, 255, ${(0.28 + 0.45 * g).toFixed(2)}) 100%)`;

  const sheenShift = lerp(135, -135, clamp01(sheenProgress));
  const showSheen = sheenProgress > 0.01 && sheenProgress < 0.99;

  const figX = Math.sin(causticTime * 1.1) * 32;
  const figY = Math.cos(causticTime * 1.7) * 12;

  return (
    <div
      style={{
        position: 'relative',
        isolation: 'isolate',
        backfaceVisibility: 'hidden',
        transformStyle: 'flat',
        willChange: 'transform, opacity',
        borderRadius,
        padding,
        background: bgGradient,
        backdropFilter:
          backdropBlur > 0 ? `blur(${backdropBlur}px) saturate(185%)` : undefined,
        WebkitBackdropFilter:
          backdropBlur > 0 ? `blur(${backdropBlur}px) saturate(185%)` : undefined,
        boxShadow:
          'inset 0 1px 2px rgba(255, 255, 255, 0.36), inset 0 -10px 24px rgba(2, 6, 23, 0.68), 0 32px 78px rgba(0, 6, 22, 0.88)',
        overflow: 'hidden',
        ...style,
      }}
    >
      {/* Contained Volumetric Liquid Glass Refraction Caustics (overflow: hidden) */}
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
        <div
          style={{
            position: 'absolute',
            right: `${20 + figX}px`,
            top: `${-40 + figY}px`,
            width: 290,
            height: 200,
            borderRadius: '50%',
            background:
              variant === 'emerald'
                ? `radial-gradient(circle, rgba(16, 185, 129, ${(0.34 + s * 0.24).toFixed(2)}) 0%, rgba(0, 229, 255, 0.12) 50%, transparent 74%)`
                : `radial-gradient(circle, rgba(37, 99, 235, ${(0.38 + s * 0.24).toFixed(2)}) 0%, rgba(0, 229, 255, 0.14) 48%, transparent 76%)`,
            filter: 'blur(30px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: `${30 - figX * 0.8}px`,
            bottom: `${-45 - figY}px`,
            width: 270,
            height: 190,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(0, 229, 255, ${(0.26 + s * 0.24).toFixed(2)}) 0%, rgba(56, 189, 248, 0.10) 52%, transparent 74%)`,
            filter: 'blur(30px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: '36%',
            top: `${-24 - figY * 0.6}px`,
            width: 220,
            height: 160,
            borderRadius: '50%',
            background:
              variant === 'amber'
                ? 'radial-gradient(circle, rgba(251, 191, 36, 0.18) 0%, transparent 72%)'
                : 'radial-gradient(circle, rgba(186, 230, 253, 0.16) 0%, transparent 72%)',
            filter: 'blur(26px)',
          }}
        />
      </div>

      {/* Narrow Traveling Specular Rim Glint (Zero Full-Card Grey Washout) */}
      {showSheen && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: '-10% -30%',
            background:
              'linear-gradient(112deg, transparent 38%, rgba(224, 242, 254, 0.16) 50%, transparent 62%)',
            transform: `translate3d(${sheenShift.toFixed(1)}%, 0, 0)`,
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />
      )}

      {/* Top Specular Edge Catch Hairline */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: '16%',
          right: '16%',
          height: 1.5,
          background:
            'linear-gradient(90deg, transparent 0%, rgba(224, 242, 254, 0.55) 50%, transparent 100%)',
          pointerEvents: 'none',
          zIndex: 4,
        }}
      />

      {/* 1.3px Top-Left Specular Bevel Border */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 'inherit',
          padding: 1.3,
          background: rimGradient,
          WebkitMask:
            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          pointerEvents: 'none',
          zIndex: 5,
        }}
      />

      {overlay}

      <div style={{ position: 'relative', zIndex: 2 }}>{children}</div>
    </div>
  );
};
