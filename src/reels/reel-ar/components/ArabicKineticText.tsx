import React from 'react';
import { clamp01, cubicBezier, lerp } from '../../../engine/math';
import { FigmaSelectionBox } from './FigmaSelectionBox';

const aeRiseOut = cubicBezier(0.16, 1, 0.3, 1);

export type ArabicTextTone = 'primary' | 'cyan' | 'amber' | 'emerald' | 'muted';

export interface ArabicWordSegment {
  /** One or more space-separated Arabic words (NEVER split per character!) */
  text: string;
  tone?: ArabicTextTone;
  /** Optional explicit weight override */
  weight?: number;
  /** Optional R->L mouse-cursor drag-selection highlight progress (0..1) */
  dragSelectProgress?: number;
}

export interface ArabicKineticTextProps {
  segments: ArabicWordSegment[];
  time: number;
  startSec: number;
  /** Total phrase duration in seconds matched to voiceover cadence */
  phraseDuration: number;
  fontSize?: number;
  fontWeight?: number;
  lineHeight?: number;
  maxWidth?: number;
  align?: 'center' | 'right' | 'left';
  /** Optional specular shimmer boost */
  shimmerBoost?: number;
  /** Width (in %) of feathered R->L progressive mask wipe (0 disables mask, default 22) */
  wipeFeatherPct?: number;
}

/**
 * Strict Word-by-Word Arabic RTL Kinetic Typography Engine:
 * - NEVER splits Arabic characters or inserts tatweel (`\u0640`).
 * - Pairs smooth `R->L` feathered `mask-image` wipe with word-level masked rise
 *   (`+28px -> -3.5px -> 0px`) AND elastic `scaleX: 1.14 -> 1.00` (`transform-origin: right center`)
 *   so Arabic words organically stretch/pull into place at silky 60fps.
 * - Supports optional R->L mouse-cursor drag-selection highlight box (`dragSelectProgress`).
 */
export const ArabicKineticText: React.FC<ArabicKineticTextProps> = ({
  segments,
  time,
  startSec,
  phraseDuration,
  fontSize = 56,
  fontWeight = 700,
  lineHeight = 1.32,
  maxWidth = 920,
  align = 'center',
  shimmerBoost = 1,
  wipeFeatherPct = 22,
}) => {
  const words: {
    word: string;
    tone: ArabicTextTone;
    weight: number;
    dragSelectProgress?: number;
  }[] = [];

  for (const seg of segments) {
    const parts = seg.text.trim().split(/\s+/).filter(Boolean);
    for (const part of parts) {
      words.push({
        word: part,
        tone: seg.tone ?? 'primary',
        weight: seg.weight ?? fontWeight,
        dragSelectProgress: seg.dragSelectProgress,
      });
    }
  }

  const totalWords = Math.max(1, words.length);
  const wordRiseDur = Math.min(0.36, Math.max(0.22, phraseDuration * 0.34));
  const staggerSpan = Math.max(0.04, phraseDuration - wordRiseDur);
  const stepSec = totalWords > 1 ? staggerSpan / (totalWords - 1) : 0;

  const wipeRaw = clamp01((time - startSec) / Math.max(0.25, phraseDuration));
  const wipeEased = aeRiseOut(wipeRaw);
  const maskEnd = lerp(-wipeFeatherPct, 100 + wipeFeatherPct, wipeEased);
  const maskStart = maskEnd - wipeFeatherPct;
  const wipeMask =
    wipeFeatherPct > 0 && wipeRaw < 0.999
      ? `linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,1) ${maskStart.toFixed(1)}%, rgba(0,0,0,0) ${maskEnd.toFixed(1)}%)`
      : undefined;

  const shimmerAge = time - startSec;
  const shimmerP = clamp01(shimmerAge / Math.max(0.85, phraseDuration * 1.15));
  const shimmerPos = lerp(135, -35, shimmerP);
  const shimmerAlpha =
    shimmerAge > 0 && shimmerP < 1
      ? Math.sin(shimmerP * Math.PI) * 0.95 * shimmerBoost
      : 0;

  const getWordBackground = (tone: ArabicTextTone): string => {
    const p = shimmerPos.toFixed(1);
    const pPrev = (shimmerPos - 18).toFixed(1);
    const pNext = (shimmerPos + 18).toFixed(1);

    if (tone === 'amber') {
      return shimmerAlpha > 0.02
        ? `linear-gradient(112deg, #FBBF24 0%, #F59E0B ${pPrev}%, #FFFFFF ${p}%, #FDE68A ${pNext}%, #FBBF24 100%)`
        : 'linear-gradient(180deg, #FFFFFF 0%, #FDE68A 35%, #FBBF24 100%)';
    }
    if (tone === 'cyan') {
      return shimmerAlpha > 0.02
        ? `linear-gradient(112deg, #38BDF8 0%, #00E5FF ${pPrev}%, #FFFFFF ${p}%, #7DD3FC ${pNext}%, #38BDF8 100%)`
        : 'linear-gradient(180deg, #FFFFFF 0%, #7DD3FC 42%, #00E5FF 100%)';
    }
    if (tone === 'emerald') {
      return shimmerAlpha > 0.02
        ? `linear-gradient(112deg, #34D399 0%, #10B981 ${pPrev}%, #FFFFFF ${p}%, #A7F3D0 ${pNext}%, #34D399 100%)`
        : 'linear-gradient(180deg, #FFFFFF 0%, #A7F3D0 44%, #10B981 100%)';
    }
    if (tone === 'muted') {
      return 'linear-gradient(180deg, #CBD5E1 0%, #94A3B8 100%)';
    }
    return shimmerAlpha > 0.02
      ? `linear-gradient(112deg, #FFFFFF 0%, #E0F2FE ${pPrev}%, #38BDF8 ${p}%, #FFFFFF ${pNext}%, #BAE6FD 100%)`
      : 'linear-gradient(180deg, #FFFFFF 0%, #E0F2FE 56%, #38BDF8 100%)';
  };

  const justify =
    align === 'right' ? 'flex-start' : align === 'left' ? 'flex-end' : 'center';

  return (
    <div
      dir="rtl"
      style={{
        direction: 'rtl',
        unicodeBidi: 'isolate',
        fontFamily: "'IBM Plex Sans Arabic', 'Cairo', sans-serif",
        fontSize,
        lineHeight,
        maxWidth,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: justify,
        alignItems: 'baseline',
        columnGap: `${Math.round(fontSize * 0.24)}px`,
        rowGap: `${Math.round(fontSize * 0.06)}px`,
        textAlign: align,
        margin: align === 'center' ? '0 auto' : undefined,
        paddingTop: 8,
        paddingBottom: 10,
        maskImage: wipeMask,
        WebkitMaskImage: wipeMask,
      }}
    >
      {words.map((item, idx) => {
        const wStart = startSec + idx * stepSec;
        const raw = clamp01((time - wStart) / wordRiseDur);
        const eased = aeRiseOut(raw);

        const overshoot =
          raw > 0 && raw < 1 ? Math.sin(raw * Math.PI) * -3.5 : 0;
        const yPx = lerp(28, 0, eased) + overshoot;
        // Elastic horizontal pull: scaleX 1.14 -> 1.00 anchored on right edge (RTL origin)
        const scaleX = lerp(1.14, 1.0, eased);
        const blurPx = lerp(4.5, 0, clamp01(raw * 1.55));
        const opacity = clamp01(raw * 2.4);
        const dragP = item.dragSelectProgress ?? 0;

        return (
          <span
            key={`${idx}-${item.word}`}
            style={{
              position: 'relative',
              display: 'inline-block',
              overflow: dragP > 0.01 ? 'visible' : 'hidden',
              padding: '4px 5px 10px',
              margin: '-4px -5px -10px',
              verticalAlign: 'bottom',
            }}
          >
            {/* Clean Figma/AE Vector Selection Box (zero fill, zero radius, 4 sharp corner anchors) */}
            {dragP > 0.01 && (
              <FigmaSelectionBox
                progress={dragP}
                paddingX={6}
                paddingY={0}
                cornerSize={6}
              />
            )}

            <span
              style={{
                position: 'relative',
                display: 'inline-block',
                fontWeight: item.weight,
                letterSpacing: '0em',
                backgroundImage: getWordBackground(item.tone),
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                color: 'transparent',
                opacity,
                transformOrigin: 'right center',
                transform: `translate3d(0px, ${yPx.toFixed(2)}px, 0px) scaleX(${scaleX.toFixed(3)})`,
                filter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
                willChange: 'transform, opacity',
              }}
            >
              {item.word}
            </span>
          </span>
        );
      })}
    </div>
  );
};
