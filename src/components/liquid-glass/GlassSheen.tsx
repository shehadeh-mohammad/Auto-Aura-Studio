import React from 'react';

export interface GlassSheenProps {
  opacity?: number;
  sweepOffset?: number;
  style?: React.CSSProperties;
}

/**
 * Diagonal specular sheen overlay adapted from
 * ObaidQatan/liquid-glass-component-library (`GlassSheen`), with optional
 * frame-driven `sweepOffset` (-1..1) for deterministic After Effects light sweeps.
 */
export const GlassSheen: React.FC<GlassSheenProps> = ({
  opacity = 0.16,
  sweepOffset = 0,
  style,
}) => {
  const shift = sweepOffset * 45;
  return (
    <div
      aria-hidden="true"
      style={{
        pointerEvents: 'none',
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        borderRadius: 'inherit',
        background: `linear-gradient(128deg, rgba(255,255,255,${(opacity * 1.4).toFixed(3)}) ${(8 + shift).toFixed(1)}%, rgba(56,189,248,${(opacity * 0.45).toFixed(3)}) ${(34 + shift).toFixed(1)}%, transparent ${(56 + shift).toFixed(1)}%)`,
        ...style,
      }}
    />
  );
};
