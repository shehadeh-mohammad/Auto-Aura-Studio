import React from 'react';

export interface GlassTopHighlightProps {
  opacity?: number;
  accentColor?: string;
  style?: React.CSSProperties;
}

/**
 * Crisp 1px top specular light-catch edge highlight adapted from
 * ObaidQatan/liquid-glass-component-library (`GlassTopHighlight`).
 */
export const GlassTopHighlight: React.FC<GlassTopHighlightProps> = ({
  opacity = 0.42,
  accentColor = 'rgba(255, 255, 255, 1)',
  style,
}) => {
  return (
    <div
      aria-hidden="true"
      style={{
        pointerEvents: 'none',
        position: 'absolute',
        left: 16,
        right: 16,
        top: 0,
        height: 1.5,
        borderRadius: 999,
        opacity,
        background: `linear-gradient(90deg, transparent 0%, ${accentColor} 30%, rgba(186, 230, 253, 0.95) 55%, transparent 100%)`,
        ...style,
      }}
    />
  );
};
