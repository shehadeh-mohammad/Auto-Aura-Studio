import React from 'react';
import { Zap, TrendingUp, Layers } from 'lucide-react';
import { FilmGrainOverlay } from '../../engine/AEPostProcessing';
import {
  clamp01,
  evalSpring,
  lerp,
  posterizeTime,
  smoothstep,
} from '../../engine/math';

export interface SketchToUIMorphProps {
  localTime: number;
  morphStartSec?: number;
  posterizeSketchFps?: number;
}

export const SketchToUIMorph: React.FC<SketchToUIMorphProps> = ({
  localTime,
  morphStartSec = 0.85,
  posterizeSketchFps = 12,
}) => {
  // Documentary 12fps stepped time for hand-drawn pen lines
  const steppedTime = posterizeTime(localTime, posterizeSketchFps);
  const drawProgress = clamp01(steppedTime / (morphStartSec * 0.85));

  // Smooth spring morph into glossy dark-mode SaaS UI
  const morphElapsed = Math.max(0, localTime - morphStartSec);
  const morphSpring = evalSpring(morphElapsed, {
    mass: 1,
    stiffness: 180,
    damping: 20,
  });

  const sketchOpacity = 1 - smoothstep(0, 0.45, morphElapsed);
  const uiOpacity = clamp01(morphSpring * 1.25);

  const rotateY = lerp(-12, Math.sin(localTime * 0.9) * 3, morphSpring);
  const rotateX = lerp(8, Math.cos(localTime * 0.7) * 2, morphSpring);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background:
          'radial-gradient(circle at 50% 45%, #0F172A 0%, #04060B 78%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '120px 72px',
        perspective: 1400,
        overflow: 'hidden',
      }}
    >
      {/* Top Stage Telemetry Badge */}
      <div
        className="font-mono-badge"
        style={{
          position: 'absolute',
          top: 120,
          padding: '12px 24px',
          borderRadius: 999,
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          border: '1px solid rgba(56, 189, 248, 0.3)',
          color: morphElapsed > 0.2 ? '#38BDF8' : '#94A3B8',
          fontSize: 16,
          fontWeight: 600,
          letterSpacing: '0.12em',
        }}
      >
        {morphElapsed > 0.2
          ? 'STAGE_02 // PRODUCTION LIQUID UI'
          : 'STAGE_01 // WIREFRAME BLUEPRINT (12FPS)'}
      </div>

      {/* Morphing Card Container */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 820,
          transform: `rotateY(${rotateY}deg) rotateX(${rotateX}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* LAYER A: Hand-Drawn Wireframe SVG (stroke-dasharray animated) */}
        <svg
          viewBox="0 0 900 780"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            opacity: sketchOpacity,
            transform: `scale(${lerp(0.96, 1.04, morphSpring)})`,
          }}
        >
          {/* Outer rough frame */}
          <rect
            x="24"
            y="24"
            width="852"
            height="732"
            rx="42"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="4"
            strokeDasharray="3200"
            strokeDashoffset={3200 * (1 - drawProgress)}
            strokeLinecap="round"
          />
          {/* Header wireframe box */}
          <rect
            x="72"
            y="78"
            width="420"
            height="58"
            rx="14"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3.5"
            strokeDasharray="1000"
            strokeDashoffset={1000 * (1 - clamp01(drawProgress * 1.2))}
          />
          {/* Big KPI metric outline */}
          <rect
            x="72"
            y="180"
            width="756"
            height="190"
            rx="24"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="3.5"
            strokeDasharray="1900"
            strokeDashoffset={1900 * (1 - clamp01(drawProgress * 1.15))}
          />
          {/* Chart trend line */}
          <path
            d="M 105 630 L 245 555 L 385 585 L 545 470 L 705 500 L 795 415"
            fill="none"
            stroke="#10B981"
            strokeWidth="5"
            strokeDasharray="1100"
            strokeDashoffset={1100 * (1 - clamp01((drawProgress - 0.2) * 1.4))}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Crosshair guide lines */}
          <line
            x1="72"
            y1="410"
            x2="828"
            y2="410"
            stroke="rgba(148,163,184,0.35)"
            strokeWidth="2"
            strokeDasharray="12 12"
          />
        </svg>

        {/* LAYER B: Glossy Dark-Mode SaaS Interface */}
        <div
          className="liquid-glass-card"
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 44,
            padding: 52,
            opacity: uiOpacity,
            transform: `scale(${lerp(0.92, 1, morphSpring)})`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {/* Top Row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background:
                    'linear-gradient(135deg, #2563EB 0%, #38BDF8 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 28px rgba(56, 189, 248, 0.45)',
                }}
              >
                <Layers size={28} color="#FFFFFF" />
              </div>
              <div>
                <div
                  style={{
                    fontSize: 28,
                    fontWeight: 800,
                    letterSpacing: '-0.02em',
                    color: '#F8FAFC',
                  }}
                >
                  AutoAura Pipeline
                </div>
                <div
                  className="font-mono-badge"
                  style={{ fontSize: 15, color: '#38BDF8' }}
                >
                  CONVERSION_RATE // LIVE
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '10px 20px',
                borderRadius: 999,
                backgroundColor: 'rgba(16, 185, 129, 0.16)',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                color: '#10B981',
                fontSize: 18,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <TrendingUp size={20} />
              +312%
            </div>
          </div>

          {/* Primary KPI Block */}
          <div
            style={{
              padding: '36px 40px',
              borderRadius: 28,
              background: 'rgba(4, 6, 11, 0.55)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <div
              className="font-mono-badge"
              style={{
                fontSize: 16,
                color: 'rgba(248, 250, 252, 0.55)',
                letterSpacing: '0.1em',
              }}
            >
              MONTHLY AUTOMATED REVENUE
            </div>
            <div
              style={{
                fontSize: 78,
                fontWeight: 900,
                letterSpacing: '-0.04em',
                color: '#FFFFFF',
                marginTop: 8,
              }}
            >
              $48,920
            </div>
          </div>

          {/* Glossy SVG Sparkline */}
          <div
            style={{
              height: 250,
              borderRadius: 28,
              background: 'rgba(15, 23, 42, 0.55)',
              border: '1px solid rgba(56, 189, 248, 0.16)',
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontSize: 18,
                fontWeight: 700,
                color: '#E2E8F0',
              }}
            >
              <Zap size={20} color="#38BDF8" />
              Zero Manual Follow-Ups
            </div>
            <svg viewBox="0 0 760 150" style={{ width: '100%', height: 150 }}>
              <defs>
                <linearGradient id="uiArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M 10 130 L 150 95 L 290 108 L 445 54 L 595 66 L 745 18 L 745 150 L 10 150 Z"
                fill="url(#uiArea)"
              />
              <path
                d="M 10 130 L 150 95 L 290 108 L 445 54 L 595 66 L 745 18"
                fill="none"
                stroke="#10B981"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      <FilmGrainOverlay opacity={0.045} />
    </div>
  );
};
