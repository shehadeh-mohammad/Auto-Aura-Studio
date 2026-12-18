import React from 'react';
import { GlassTopHighlight } from './GlassTopHighlight';
import { GlassSheen } from './GlassSheen';
import { clamp01 } from '../../engine/math';

export interface LiquidGlassCardProps {
  children: React.ReactNode;
  overlay?: React.ReactNode;
  variant?: 'default' | 'thick' | 'chrome' | 'emerald' | 'amber' | 'neutral';
  borderRadius?: number;
  padding?: string | number;
  rimGradient?: string;
  backdropBlur?: number;
  sheenOffset?: number;
  useRefractionFilter?: boolean;
  /** Living internal volumetric caustics ('sapphire' | 'emerald' | 'none') */
  caustics?: 'sapphire' | 'emerald' | 'none';
  /** Continuous global time for smooth figure-eight / orbital caustic drift */
  causticTime?: number;
  /** Camera-coupled subtle parallax shift inside internal caustics */
  causticParallaxX?: number;
  /** 0..1 internal caustic surge intensity on impact */
  causticSurge?: number;
  /** 0..1 localized internal fluid displacement warp (feTurbulence + feDisplacementMap) */
  fluidWarp?: number;
  /** Unique filter ID suffix when fluidWarp is used */
  fluidId?: string;
  style?: React.CSSProperties;
  className?: string;
}

const VARIANT_BG: Record<NonNullable<LiquidGlassCardProps['variant']>, string> = {
  default:
    'linear-gradient(135deg, rgba(255, 255, 255, 0.11) 0%, rgba(10, 20, 44, 0.58) 54%, rgba(0, 229, 255, 0.08) 100%)',
  thick:
    'linear-gradient(135deg, rgba(255, 255, 255, 0.13) 0%, rgba(10, 20, 44, 0.56) 54%, rgba(0, 229, 255, 0.10) 100%)',
  chrome:
    'linear-gradient(145deg, rgba(8, 11, 20, 0.78) 0%, rgba(4, 6, 12, 0.86) 100%)',
  emerald:
    'linear-gradient(135deg, rgba(255, 255, 255, 0.11) 0%, rgba(6, 30, 34, 0.58) 54%, rgba(16, 185, 129, 0.14) 100%)',
  amber:
    'linear-gradient(145deg, rgba(38, 22, 10, 0.64) 0%, rgba(10, 14, 24, 0.76) 60%, rgba(255, 122, 0, 0.14) 100%)',
  neutral: 'rgba(15, 23, 42, 0.38)',
};

const VARIANT_RIM: Record<NonNullable<LiquidGlassCardProps['variant']>, string> = {
  default:
    'linear-gradient(135deg, rgba(255,255,255,0.72) 0%, rgba(186,230,253,0.26) 38%, rgba(255,255,255,0.05) 65%, rgba(56,189,248,0.34) 100%)',
  thick:
    'linear-gradient(135deg, rgba(255,255,255,0.75) 0%, rgba(186,230,253,0.28) 38%, rgba(255,255,255,0.05) 65%, rgba(56,189,248,0.35) 100%)',
  chrome:
    'linear-gradient(135deg, rgba(255, 255, 255, 0.38) 0%, rgba(255, 255, 255, 0.04) 50%, rgba(59, 130, 246, 0.28) 100%)',
  emerald:
    'linear-gradient(135deg, rgba(255,255,255,0.74) 0%, rgba(110,231,183,0.32) 38%, rgba(255,255,255,0.06) 65%, rgba(16,185,129,0.52) 100%)',
  amber:
    'linear-gradient(135deg, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.05) 48%, rgba(255, 122, 0, 0.55) 100%)',
  neutral:
    'linear-gradient(135deg, rgba(255,255,255,0.78) 0%, rgba(226,232,240,0.28) 38%, rgba(255,255,255,0.06) 65%, rgba(255,255,255,0.34) 100%)',
};

/**
 * Thick multi-layered Apple Liquid Glass card matching `RefractiveGenericBotCard`
 * optics: contained living figure-eight internal caustics, 1.5px top-left specular
 * bevel, thickness inner shadows, and optional localized internal fluid warp.
 */
export const LiquidGlassCard: React.FC<LiquidGlassCardProps> = ({
  children,
  overlay,
  variant = 'thick',
  borderRadius = 34,
  padding = '28px 34px',
  rimGradient,
  backdropBlur = 34,
  sheenOffset = 0,
  useRefractionFilter = false,
  caustics,
  causticTime = 0,
  causticParallaxX = 0,
  causticSurge = 0,
  fluidWarp = 0,
  fluidId = 'card',
  style,
  className,
}) => {
  const activeCaustics =
    caustics ??
    (variant === 'emerald'
      ? 'emerald'
      : variant === 'neutral'
        ? 'none'
        : 'sapphire');

  // Figure-eight / Lissajous orbital drift for living internal caustics
  const t = causticTime;
  const figX1 = Math.sin(t * 1.15) * 46 + causticParallaxX * 0.08;
  const figY1 = Math.sin(t * 2.3) * 18;
  const figX2 = Math.cos(t * 1.05) * 54 - causticParallaxX * 0.06;
  const figY2 = Math.sin(t * 2.1 + 0.9) * 20;
  const figX3 = Math.sin(t * 1.3 + 1.8) * 38 + causticParallaxX * 0.05;
  const figY3 = Math.cos(t * 1.9) * 16;

  const surgeAlpha = clamp01(causticSurge);
  const warpScale = fluidWarp > 0.01 ? fluidWarp * 16 : 0;
  const warpFilterId = `lg-fluid-warp-${fluidId}`;

  const blurStr =
    backdropBlur <= 0
      ? undefined
      : useRefractionFilter
        ? `url(#lg-liquid-glass-filter) blur(${backdropBlur}px) saturate(210%)`
        : `blur(${backdropBlur}px) saturate(200%)`;

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        isolation: 'isolate',
        backfaceVisibility: 'hidden',
        transformStyle: 'flat',
        willChange: 'transform, opacity',
        borderRadius,
        padding,
        background: VARIANT_BG[variant],
        backdropFilter: blurStr,
        WebkitBackdropFilter: blurStr,
        boxShadow:
          variant === 'neutral'
            ? 'inset 0 1px 1.5px rgba(255, 255, 255, 0.42), inset 0 -8px 20px rgba(2, 6, 23, 0.45), 0 28px 68px rgba(0, 4, 16, 0.72)'
            : '0 0 8px rgba(0, 229, 255, 0.12), inset 0 1px 2px rgba(255, 255, 255, 0.45), inset 0 -10px 24px rgba(2, 6, 23, 0.65), 0 38px 86px rgba(0, 8, 28, 0.88)',
        overflow: 'hidden',
        ...style,
      }}
    >
      {warpScale > 0.2 && (
        <svg
          width="0"
          height="0"
          style={{ position: 'absolute', pointerEvents: 'none' }}
        >
          <defs>
            <filter
              id={warpFilterId}
              x="-5%"
              y="-5%"
              width="110%"
              height="110%"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.024 0.036"
                numOctaves={2}
                seed={7}
                result="warpNoise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="warpNoise"
                scale={warpScale.toFixed(1)}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}

      {/* Strictly Contained Living Internal Volumetric Caustics (skipped cleanly when caustics='none') */}
      {activeCaustics !== 'none' && (
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          borderRadius: 'inherit',
          overflow: 'hidden',
          filter: warpScale > 0.2 ? `url(#${warpFilterId})` : undefined,
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        {/* Blob 1: Deep Sapphire / Emerald Core */}
        <div
          style={{
            position: 'absolute',
            left: `${48 + figX1}px`,
            top: `${-26 + figY1}px`,
            width: 320,
            height: 230,
            borderRadius: '50%',
            background:
              activeCaustics === 'emerald'
                ? `radial-gradient(circle, rgba(16, 185, 129, ${(0.52 + surgeAlpha * 0.32).toFixed(2)}) 0%, rgba(0, 229, 255, 0.2) 55%, transparent 78%)`
                : `radial-gradient(circle, rgba(37, 99, 235, ${(0.58 + surgeAlpha * 0.28).toFixed(2)}) 0%, rgba(29, 78, 216, 0.2) 55%, transparent 78%)`,
            filter: 'blur(34px)',
          }}
        />
        {/* Blob 2: Electric Cyan Caustic */}
        <div
          style={{
            position: 'absolute',
            left: `${320 + figX2}px`,
            bottom: `${-34 + figY2}px`,
            width: 340,
            height: 230,
            borderRadius: '50%',
            background:
              activeCaustics === 'emerald'
                ? `radial-gradient(circle, rgba(0, 229, 255, ${(0.42 + surgeAlpha * 0.34).toFixed(2)}) 0%, rgba(52, 211, 153, 0.18) 55%, transparent 78%)`
                : `radial-gradient(circle, rgba(0, 229, 255, ${(0.44 + surgeAlpha * 0.32).toFixed(2)}) 0%, rgba(56, 189, 248, 0.16) 55%, transparent 78%)`,
            filter: 'blur(34px)',
          }}
        />
        {/* Blob 3: Deep-Ice Counter-Light */}
        <div
          style={{
            position: 'absolute',
            right: `${36 - figX3}px`,
            top: `${-16 + figY3}px`,
            width: 280,
            height: 210,
            borderRadius: '50%',
            background:
              activeCaustics === 'emerald'
                ? `radial-gradient(circle, rgba(167, 243, 208, ${(0.28 + surgeAlpha * 0.26).toFixed(2)}) 0%, rgba(16, 185, 129, 0.16) 55%, transparent 78%)`
                : `radial-gradient(circle, rgba(186, 230, 253, ${(0.26 + surgeAlpha * 0.26).toFixed(2)}) 0%, rgba(37, 99, 235, 0.18) 55%, transparent 78%)`,
            filter: 'blur(30px)',
          }}
        />
      </div>
      )}

      {/* 1.5px Top-Left Specular Bevel Highlight */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 'inherit',
          padding: 1.5,
          background: rimGradient ?? VARIANT_RIM[variant],
          WebkitMask:
            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          pointerEvents: 'none',
          zIndex: 5,
        }}
      />

      {overlay}
      <GlassTopHighlight />
      <GlassSheen opacity={0.14 + surgeAlpha * 0.14} sweepOffset={sheenOffset} />

      <div style={{ position: 'relative', zIndex: 2 }}>{children}</div>
    </div>
  );
};
