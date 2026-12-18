import React from 'react';
import { clamp01 } from '../../engine/math';

export interface AnimatedBeamProps {
  id: string;
  pathD: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** 0..1 progress of cable draw-in */
  drawProgress: number;
  /** 0..1 phase of traveling energy packet along the path */
  packetPhase: number;
  /** 0..1 visibility of energy packets */
  packetOpacity?: number;
  gradientStartColor?: string;
  gradientStopColor?: string;
  basePathOpacity?: number;
  strokeWidth?: number;
  approxLength?: number;
}

/**
 * Deterministic Magic UI AnimatedBeam primitive for SVG cubic-Bezier energy cables.
 * Uses `gradientUnits="userSpaceOnUse"` with explicit `(x1, y1, x2, y2)` so
 * near-horizontal paths (like the center WhatsApp conduit) never collapse to 0-height
 * objectBoundingBox gradients.
 */
export const AnimatedBeam: React.FC<AnimatedBeamProps> = ({
  id,
  pathD,
  x1,
  y1,
  x2,
  y2,
  drawProgress,
  packetPhase,
  packetOpacity = 1,
  gradientStartColor = '#22D3EE',
  gradientStopColor = '#10B981',
  basePathOpacity = 0.42,
  strokeWidth = 3.2,
  approxLength = 520,
}) => {
  const draw = clamp01(drawProgress);
  if (draw <= 0.005) return null;

  const dashOffset = approxLength * (1 - draw);
  const pulseLen = 88;
  const normalizedPhase = ((packetPhase % 1) + 1) % 1;
  const pulseOffset = approxLength * (1 - normalizedPhase) - pulseLen * 0.5;

  return (
    <g>
      <defs>
        <linearGradient
          id={`beam-grad-${id}`}
          gradientUnits="userSpaceOnUse"
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
        >
          <stop offset="0%" stopColor={gradientStartColor} stopOpacity="0.92" />
          <stop offset="55%" stopColor="#38BDF8" stopOpacity="1" />
          <stop offset="100%" stopColor={gradientStopColor} stopOpacity="0.98" />
        </linearGradient>

        <linearGradient
          id={`pulse-grad-${id}`}
          gradientUnits="userSpaceOnUse"
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
        >
          <stop offset="0%" stopColor={gradientStartColor} stopOpacity="0.18" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="100%" stopColor={gradientStopColor} stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Volumetric sapphire/channel under-glow */}
      <path
        d={pathD}
        fill="none"
        stroke={`url(#beam-grad-${id})`}
        strokeWidth={strokeWidth * 4.0}
        strokeLinecap="round"
        strokeDasharray={approxLength}
        strokeDashoffset={dashOffset}
        opacity={basePathOpacity * 0.46}
        style={{ filter: 'blur(6px)' }}
      />

      {/* Crisp base Bezier conduit */}
      <path
        d={pathD}
        fill="none"
        stroke={`url(#beam-grad-${id})`}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={approxLength}
        strokeDashoffset={dashOffset}
        opacity={basePathOpacity + 0.34}
      />

      {/* Traveling luminous energy dash packet */}
      {draw > 0.65 && packetOpacity > 0.01 && (
        <>
          <path
            d={pathD}
            fill="none"
            stroke={`url(#pulse-grad-${id})`}
            strokeWidth={strokeWidth * 2.4}
            strokeLinecap="round"
            strokeDasharray={`${pulseLen} ${approxLength * 2}`}
            strokeDashoffset={pulseOffset}
            opacity={packetOpacity * 0.95}
            style={{ filter: 'blur(2.5px)' }}
          />
          <path
            d={pathD}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={strokeWidth * 1.2}
            strokeLinecap="round"
            strokeDasharray={`${pulseLen * 0.45} ${approxLength * 2}`}
            strokeDashoffset={pulseOffset - 8}
            opacity={packetOpacity}
          />
        </>
      )}
    </g>
  );
};
