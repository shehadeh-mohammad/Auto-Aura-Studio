import React from 'react';
import { clamp01 } from '../../../engine/math';

export interface FigmaSelectionBoxProps {
  /** 0..1 R->L drag expansion progress */
  progress: number;
  /** Optional subtle padding around the wrapped element (px) */
  paddingX?: number;
  paddingY?: number;
  /** Corner anchor square size in px (default 6) */
  cornerSize?: number;
  /** Dashed border color (default #FBBF24) */
  color?: string;
}

/**
 * Clean Figma / After-Effects vector selection box:
 * - ZERO filled background wash
 * - ZERO rounded corners (borderRadius: 0)
 * - ZERO fuzzy outer box-shadow glow
 * - Crisp 1.5px 4-sided dashed golden border + 4 sharp solid corner anchor squares
 */
export const FigmaSelectionBox: React.FC<FigmaSelectionBoxProps> = ({
  progress,
  paddingX = 6,
  paddingY = 2,
  cornerSize = 6,
  color = '#FBBF24',
}) => {
  const p = clamp01(progress);
  if (p <= 0.01) return null;

  const half = cornerSize / 2;
  const anchorStyle: React.CSSProperties = {
    position: 'absolute',
    width: cornerSize,
    height: cornerSize,
    backgroundColor: color,
    borderRadius: 0,
    pointerEvents: 'none',
  };

  return (
    <span
      aria-hidden="true"
      style={{
        position: 'absolute',
        right: -paddingX,
        top: -paddingY,
        bottom: -paddingY,
        width: `calc(${(p * 100).toFixed(1)}% + ${paddingX * 2}px)`,
        border: `1.5px dashed ${color}`,
        borderRadius: 0,
        background: 'transparent',
        boxShadow: 'none',
        pointerEvents: 'none',
        zIndex: 25,
      }}
    >
      <span style={{ ...anchorStyle, top: -half, right: -half }} />
      <span style={{ ...anchorStyle, top: -half, left: -half }} />
      <span style={{ ...anchorStyle, bottom: -half, right: -half }} />
      <span style={{ ...anchorStyle, bottom: -half, left: -half }} />
    </span>
  );
};
