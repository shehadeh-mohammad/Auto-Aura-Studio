import React from 'react';

export interface BackgroundBeamsProps {
  time: number;
  sapphireIntensity?: number;
  amberIntensity?: number;
  emeraldIntensity?: number;
  showDotGrid?: boolean;
  /** Master camera coordinates for true multi-plane depth parallax */
  camX?: number;
  camY?: number;
  camScale?: number;
}

/**
 * Aceternity UI-inspired Volumetric Sapphire Background Beams + Dot Matrix
 * operating on the deep Z-plane behind Liquid Glass cards with true 0.35x/0.45x
 * camera depth parallax.
 */
export const BackgroundBeams: React.FC<BackgroundBeamsProps> = ({
  time,
  sapphireIntensity = 1,
  amberIntensity = 0.65,
  emeraldIntensity = 0,
  showDotGrid = true,
  camX = 0,
  camY = 0,
  camScale = 1,
}) => {
  const driftX = Math.sin(time * 0.45) * 44;
  const driftY = Math.cos(time * 0.38) * 36;
  const parallaxX = camX * 0.35;
  const parallaxY = camY * 0.35;
  const parallaxScale = 1.16 + (camScale - 1) * 0.45;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: -240,
        pointerEvents: 'none',
        overflow: 'hidden',
        transform: `translate3d(${parallaxX.toFixed(1)}px, ${parallaxY.toFixed(1)}px, 0px) scale(${parallaxScale.toFixed(4)})`,
        transformOrigin: '50% 50%',
      }}
    >
      {/* Subtle Sapphire Dot-Grid */}
      {showDotGrid && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'radial-gradient(rgba(56, 189, 248, 0.22) 1.25px, transparent 1.25px)',
            backgroundSize: '36px 36px',
            maskImage:
              'radial-gradient(ellipse 72% 62% at 50% 48%, rgba(0,0,0,0.88) 0%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 72% 62% at 50% 48%, rgba(0,0,0,0.88) 0%, transparent 100%)',
            opacity: 0.48 * sapphireIntensity,
          }}
        />
      )}

      {/* Deep Sapphire Core Orb */}
      <div
        style={{
          position: 'absolute',
          left: 160 + driftX,
          top: 320 + driftY,
          width: 780,
          height: 780,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(29, 78, 216, 0.42) 0%, rgba(10, 30, 70, 0.28) 45%, transparent 74%)',
          filter: 'blur(48px)',
          opacity: sapphireIntensity,
        }}
      />

      {/* Cyan / Electric Blue Rim Accent Orb */}
      <div
        style={{
          position: 'absolute',
          right: 120 - driftX * 0.8,
          top: 660 - driftY * 0.7,
          width: 640,
          height: 640,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(34, 211, 238, 0.24) 0%, rgba(37, 99, 235, 0.16) 46%, transparent 72%)',
          filter: 'blur(52px)',
          opacity: sapphireIntensity,
        }}
      />

      {/* Cyan / Sapphire Counter-Orb for Liquid Glass Refraction */}
      {amberIntensity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            right: 140 + driftX * 0.6,
            bottom: 340 + driftY * 0.8,
            width: 620,
            height: 620,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(0, 229, 255, 0.24) 0%, rgba(37, 99, 235, 0.18) 48%, transparent 74%)',
            filter: 'blur(54px)',
            opacity: amberIntensity,
          }}
        />
      )}

      {/* Emerald Confirmation Orb */}
      {emeraldIntensity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 240 - driftX * 0.5,
            bottom: 420 - driftY * 0.6,
            width: 640,
            height: 640,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(16, 185, 129, 0.30) 0%, rgba(34, 211, 238, 0.14) 50%, transparent 74%)',
            filter: 'blur(50px)',
            opacity: emeraldIntensity,
          }}
        />
      )}

      {/* Diagonal Aceternity Light Beams */}
      <svg
        width="1400"
        height="2240"
        viewBox="0 0 1400 2240"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.34 * sapphireIntensity,
        }}
      >
        <defs>
          <linearGradient id="aceternity-beam-a" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0" />
            <stop offset="48%" stopColor="#3B82F6" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="aceternity-beam-b" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FF7A00" stopOpacity="0" />
            <stop offset="50%" stopColor="#22D3EE" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d={`M -80 ${380 + driftY} Q 540 ${720 - driftX} 1460 ${1220 + driftY}`}
          fill="none"
          stroke="url(#aceternity-beam-a)"
          strokeWidth="2"
        />
        <path
          d={`M 1460 ${440 - driftY} Q 680 ${980 + driftX} -80 ${1580 - driftY}`}
          fill="none"
          stroke="url(#aceternity-beam-b)"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
};
