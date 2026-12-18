import React, { useId } from 'react';
import { clamp, clamp01, lerp } from '../../engine/math';

export interface CrystalCoreOrbProps {
  /** Center X position inside parent coordinate system */
  x: number;
  /** Center Y position inside parent coordinate system */
  y: number;
  /** Displayed orb size in px */
  size?: number;
  /** Opacity 0..1 */
  opacity?: number;
  /** Instantaneous velocity X (px/frame equivalent) for aerodynamic stretch & 7-tap trail */
  vx?: number;
  /** Instantaneous velocity Y (px/frame equivalent) for aerodynamic stretch & 7-tap trail */
  vy?: number;
  /** Subtle or turbine internal rotation angle in degrees */
  rotateDeg?: number;
  /** Tight Fresnel rim intensity multiplier (0..1+) */
  glowIntensity?: number;
  /** Progressive cyan ignition level (0.0 = neutral silver-slate glass, 1.0 = blazing electric cyan) */
  cyanIntensity?: number;
  /** SVG directional motion blur multiplier along velocity vector (0..1+) */
  motionBlur?: number;
  /** Elastic squash-and-stretch X multiplier (e.g. 1.14 on impact) */
  squashX?: number;
  /** Elastic squash-and-stretch Y multiplier (e.g. 0.86 on impact) */
  squashY?: number;
  zIndex?: number;
}

/**
 * Velocity-Coupled Aerodynamic AutoAura Crystal Core Orb (`/nodes/logo-core-orb.png`):
 * - Supports neutral silver-slate glass -> progressive electric cyan ignition (`cyanIntensity: 0..1`)
 * - 7-tap tapered chromatic light trail scaled dynamically from 18px (rest) to 140px (peak speed)
 * - True SVG directional motion blur aligned strictly along velocity tangent θ
 * - Elastic squash-and-stretch + hydrodynamic morphing support
 */
export const CrystalCoreOrb: React.FC<CrystalCoreOrbProps> = ({
  x,
  y,
  size = 54,
  opacity = 1,
  vx = 0,
  vy = 0,
  rotateDeg = 0,
  glowIntensity = 0.85,
  cyanIntensity = 1.0,
  motionBlur = 0,
  squashX = 1,
  squashY = 1,
  zIndex = 24,
}) => {
  const rawId = useId().replace(/:/g, '');
  if (opacity <= 0.01) return null;

  const cyan = clamp01(cyanIntensity);
  const v = Math.hypot(vx, vy);
  const nx = v > 0.001 ? vx / v : 1;
  const ny = v > 0.001 ? vy / v : 0;
  const thetaDeg = (Math.atan2(ny, nx) * 180) / Math.PI;

  // Dynamic 7-tap trail length: 18px at rest -> 140px at peak analytical speed v(t)
  const speedNorm = clamp01(v / 45);
  const trailLength = lerp(18, 140, speedNorm);
  const trailVisibleScale = clamp01(v / 4);

  // Aerodynamic stretch along velocity tangent θ combined with elastic squash
  const stretchX = 1 + clamp(v * 0.004, 0, 0.18);
  const stretchY = 1 - clamp(v * 0.002, 0, 0.08);
  const dirBlurStd = clamp(motionBlur * speedNorm * 8.5, 0, 12);
  const blurFilterId = `orb-dir-blur-${rawId}`;

  const grayAmt = (1 - cyan) * 0.92;
  const satAmt = lerp(0.18, 1.28, cyan);
  const brightAmt = lerp(0.94, 1.12 + clamp01(glowIntensity) * 0.14, cyan);
  const rimAlpha = lerp(0.28, 0.65 * clamp01(glowIntensity), cyan);
  const rimColor =
    cyan < 0.25
      ? `rgba(203, 213, 225, ${rimAlpha.toFixed(2)})`
      : `rgba(0, 229, 255, ${rimAlpha.toFixed(2)})`;

  const taps = [0.14, 0.28, 0.43, 0.57, 0.71, 0.86, 1.0];

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        transform: `translate3d(-50%, -50%, 0) scale(${squashX.toFixed(3)}, ${squashY.toFixed(3)})`,
        opacity,
        mixBlendMode: 'screen',
        pointerEvents: 'none',
        isolation: 'isolate',
        backfaceVisibility: 'hidden',
        transformStyle: 'flat',
        willChange: 'transform, opacity',
        zIndex,
      }}
    >
      {dirBlurStd > 0.35 && (
        <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }}>
          <defs>
            <filter id={blurFilterId} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation={`${dirBlurStd.toFixed(2)} 0.2`} />
            </filter>
          </defs>
        </svg>
      )}

      {/* 7-Tap Tapered Light Ribbon scaled to speed & progressive cyan intensity */}
      {taps.map((t, idx) => {
        const tapDist = trailLength * t * trailVisibleScale;
        const tapScale = lerp(0.92, 0.22, t);
        const tapAlpha = (1 - t * 0.85) * (0.12 + speedNorm * 0.42) * lerp(0.55, 1, cyan);
        const hueTint =
          cyan < 0.25
            ? 'rgba(203, 213, 225, 0.65)'
            : idx % 2 === 0
              ? `rgba(0, 229, 255, ${(0.5 + 0.3 * cyan).toFixed(2)})`
              : `rgba(37, 99, 235, ${(0.55 + 0.3 * cyan).toFixed(2)})`;

        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: size * tapScale,
              height: size * tapScale * 0.74,
              borderRadius: '50%',
              transform: `translate3d(calc(-50% - ${(nx * tapDist).toFixed(1)}px), calc(-50% - ${(ny * tapDist).toFixed(1)}px), 0) rotate(${thetaDeg.toFixed(1)}deg)`,
              background: `radial-gradient(circle, rgba(224, 242, 254, ${(0.35 + 0.35 * cyan).toFixed(2)}) 0%, ${hueTint} 48%, transparent 78%)`,
              opacity: tapAlpha,
              filter: `blur(${(1.2 + t * 3.0).toFixed(1)}px)`,
            }}
          />
        );
      })}

      {/* Aerodynamically Stretched + Vector-Aligned Directional Motion Blur Wrapper */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          transform: `rotate(${thetaDeg.toFixed(1)}deg) scale(${stretchX.toFixed(3)}, ${stretchY.toFixed(3)})`,
          transformOrigin: 'center center',
          filter: dirBlurStd > 0.35 ? `url(#${blurFilterId})` : 'none',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            transform: `rotate(${(-thetaDeg + rotateDeg).toFixed(1)}deg)`,
            transformOrigin: 'center center',
          }}
        >
          <img
            src="/nodes/logo-core-orb.png"
            alt="AutoAura Crystal Core"
            decoding="sync"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              filter: `grayscale(${grayAmt.toFixed(2)}) saturate(${satAmt.toFixed(2)}) brightness(${brightAmt.toFixed(2)}) drop-shadow(0 0 ${Math.round(5 + cyan * 5)}px ${rimColor})`,
              display: 'block',
            }}
          />
        </div>

        {/* Crisp Diagonal Glass Specular Highlight on Orb */}
        <div
          style={{
            position: 'absolute',
            inset: '14%',
            borderRadius: '34%',
            transform: `rotate(${(45 - thetaDeg).toFixed(1)}deg)`,
            background:
              'linear-gradient(128deg, rgba(255, 255, 255, 0.44) 0%, rgba(186, 230, 253, 0.2) 28%, transparent 56%)',
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
};

export const AutoAuraCrystalOrb = CrystalCoreOrb;
