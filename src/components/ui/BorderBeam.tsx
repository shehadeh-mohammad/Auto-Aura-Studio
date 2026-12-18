import React from 'react';

export interface BorderBeamProps {
  /** Frame-synced angle in degrees */
  angleDeg: number;
  borderRadius?: number;
  borderWidth?: number;
  colorFrom?: string;
  colorMid?: string;
  colorTo?: string;
  opacity?: number;
}

/**
 * Dual-Layer Luminous After Effects Neon Laser BorderBeam:
 * 1. Outer ambient laser bloom halo (`blur(6px) drop-shadow(0 0 10px ...)`)
 * 2. Razor-sharp hot white-to-cyan/emerald core arc (`2.6px+`)
 */
export const BorderBeam: React.FC<BorderBeamProps> = ({
  angleDeg,
  borderRadius = 28,
  borderWidth = 2.6,
  colorFrom = '#00E5FF',
  colorMid = '#2563EB',
  colorTo = '#38BDF8',
  opacity = 0.95,
}) => {
  const coreWidth = Math.max(2.6, borderWidth);
  const isEmerald =
    colorFrom.toLowerCase() === '#10b981' ||
    colorTo.toLowerCase() === '#34d399';
  const glowColor = isEmerald
    ? 'rgba(16, 185, 129, 0.9)'
    : 'rgba(0, 229, 255, 0.85)';

  const maskStyle: React.CSSProperties = {
    WebkitMask:
      'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
    WebkitMaskComposite: 'xor',
    maskComposite: 'exclude',
  };

  const gradient = `conic-gradient(from ${angleDeg.toFixed(1)}deg at 50% 50%, transparent 0deg, ${colorFrom} 24deg, #FFFFFF 46deg, ${colorMid} 68deg, ${colorTo} 94deg, transparent 136deg, transparent 360deg)`;

  return (
    <>
      {/* Layer 1: Outer Ambient Laser Bloom Halo */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: -2,
          borderRadius: borderRadius + 2,
          padding: coreWidth + 4,
          opacity: opacity * 0.85,
          background: gradient,
          filter: `blur(6px) drop-shadow(0 0 10px ${glowColor})`,
          pointerEvents: 'none',
          zIndex: 7,
          ...maskStyle,
        }}
      />

      {/* Layer 2: Razor-Sharp Hot Core Arc */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius,
          padding: coreWidth,
          opacity,
          background: gradient,
          filter: `drop-shadow(0 0 6px ${glowColor})`,
          pointerEvents: 'none',
          zIndex: 8,
          ...maskStyle,
        }}
      />
    </>
  );
};
