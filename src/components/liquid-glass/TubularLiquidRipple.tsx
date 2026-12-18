import React from 'react';
import { clamp01, easeOutExpo, lerp } from '../../engine/math';

export interface TubularLiquidRippleProps {
  /** Unique filter ID per instance */
  id: string;
  /** 0..1 normalized progress over ~0.45s-0.65s */
  progress: number;
  /** Origin X (px or CSS string) relative to positioned parent */
  centerX: number | string;
  /** Origin Y (px or CSS string) relative to positioned parent */
  centerY: number | string;
  /** Maximum ring radius in px */
  maxRadius?: number;
  /** Width of the tubular refractive band in px */
  tubeThickness?: number;
  /** Optical dispersion color theme */
  tone?: 'cyan' | 'emerald';
  /** Strength multiplier (default 1) */
  intensity?: number;
}

/**
 * Reusable refractive Apple Liquid Glass Tubular Water-Bubble Ripple:
 * Combines an animated SVG `feDisplacementMap` ring mask with a chromatic
 * specular caustic crest (`cyan` or `emerald`) that bends underlying pixels
 * deterministically from frame time.
 */
export const TubularLiquidRipple: React.FC<TubularLiquidRippleProps> = ({
  id,
  progress,
  centerX,
  centerY,
  maxRadius = 320,
  tubeThickness = 26,
  tone = 'cyan',
  intensity = 1,
}) => {
  if (progress <= 0.002 || progress >= 0.998) return null;

  const p = clamp01(progress);
  const eased = easeOutExpo(p);
  const r = lerp(14, maxRadius, eased);
  const band = lerp(tubeThickness * 1.15, tubeThickness * 0.65, p);
  const fade = (1 - Math.pow(p, 1.45)) * intensity;
  const dispScale = (28 * (1 - p * 0.75) * intensity).toFixed(1);
  const filterId = `tubular-ripple-${id}`;

  const outerHex = tone === 'emerald' ? 'rgba(16, 185, 129,' : 'rgba(0, 229, 255,';
  const innerHex = tone === 'emerald' ? 'rgba(52, 211, 153,' : 'rgba(56, 189, 248,';
  const size = Math.ceil((maxRadius + band) * 2 + 24);
  const half = size / 2;

  const innerR = Math.max(0, r - band);
  const outerR = r + band;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: centerX,
        top: centerY,
        width: size,
        height: size,
        transform: 'translate3d(-50%, -50%, 0)',
        pointerEvents: 'none',
        zIndex: 28,
      }}
    >
      <svg
        width="0"
        height="0"
        style={{ position: 'absolute', pointerEvents: 'none' }}
      >
        <defs>
          <filter id={filterId} x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.028 0.028"
              numOctaves={2}
              seed={11}
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={dispScale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* 1. Refractive Tubular Displacement Ring */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          backdropFilter: `url(#${filterId}) blur(2px) saturate(165%)`,
          WebkitBackdropFilter: `url(#${filterId}) blur(2px) saturate(165%)`,
          WebkitMaskImage: `radial-gradient(circle at ${half}px ${half}px, transparent ${innerR.toFixed(1)}px, rgba(0,0,0,0.95) ${r.toFixed(1)}px, transparent ${outerR.toFixed(1)}px)`,
          maskImage: `radial-gradient(circle at ${half}px ${half}px, transparent ${innerR.toFixed(1)}px, rgba(0,0,0,0.95) ${r.toFixed(1)}px, transparent ${outerR.toFixed(1)}px)`,
          opacity: clamp01(fade * 1.1),
        }}
      />

      {/* 2. Chromatic Specular Caustic Crest */}
      <div
        style={{
          position: 'absolute',
          left: half - r,
          top: half - r,
          width: r * 2,
          height: r * 2,
          borderRadius: '50%',
          border: `2px solid rgba(255, 255, 255, ${(0.72 * fade).toFixed(3)})`,
          boxShadow: `0 0 ${Math.round(band * 0.85)}px ${outerHex} ${(0.58 * fade).toFixed(3)}), inset 0 0 ${Math.round(band * 0.7)}px ${innerHex} ${(0.52 * fade).toFixed(3)})`,
        }}
      />
    </div>
  );
};
