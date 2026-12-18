import React from 'react';
import { clamp01, easeOutExpo, evalSpring, lerp } from '../../engine/math';

export type CaptionStyleVariant = 'impact' | 'glass-pill' | 'mono-tag' | 'clean';

export interface CaptionCue {
  word: string;
  startSec: number;
  endSec: number;
  highlightColor?: string;
  style?: CaptionStyleVariant;
}

export interface KineticCaptionEngineProps {
  currentTime: number;
  cues: CaptionCue[];
  position?: 'center' | 'lower' | 'upper';
}

export const KineticCaptionEngine: React.FC<KineticCaptionEngineProps> = ({
  currentTime,
  cues,
  position = 'lower',
}) => {
  const activeCues = cues.filter(
    (cue) => currentTime >= cue.startSec && currentTime <= cue.endSec
  );

  if (activeCues.length === 0) return null;

  const verticalStyle: React.CSSProperties =
    position === 'center'
      ? { top: '50%', transform: 'translateY(-50%)' }
      : position === 'upper'
        ? { top: 240 }
        : { bottom: 340 };

  return (
    <div
      style={{
        position: 'absolute',
        left: 80,
        right: 80,
        zIndex: 60,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 18,
        pointerEvents: 'none',
        ...verticalStyle,
      }}
    >
      {activeCues.map((cue, idx) => {
        const elapsed = currentTime - cue.startSec;
        const duration = Math.max(0.1, cue.endSec - cue.startSec);
        const exitStart = duration - 0.14;

        const enterReveal = easeOutExpo(clamp01(elapsed / 0.18));
        const enterSpring = evalSpring(elapsed, {
          mass: 0.8,
          stiffness: 260,
          damping: 22,
        });
        const exitFade =
          elapsed > exitStart
            ? 1 - clamp01((elapsed - exitStart) / 0.14)
            : 1;

        // Subtle vertical motion blur during the first 120ms whip-in
        const blurPx = elapsed < 0.12 ? (1 - elapsed / 0.12) * 4.5 : 0;

        const variant = cue.style ?? 'impact';
        const glowColor = cue.highlightColor ?? '#38BDF8';

        if (variant === 'mono-tag') {
          return (
            <div
              key={`${cue.word}-${idx}`}
              className="font-mono-badge"
              style={{
                padding: '10px 22px',
                borderRadius: 999,
                backgroundColor: 'rgba(15, 23, 42, 0.85)',
                border: `1px solid ${glowColor}55`,
                color: glowColor,
                fontSize: 20,
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                opacity: enterReveal * exitFade,
                transform: `translateY(${lerp(20, 0, enterSpring)}px)`,
                filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
              }}
            >
              {cue.word}
            </div>
          );
        }

        if (variant === 'glass-pill') {
          return (
            <div
              key={`${cue.word}-${idx}`}
              className="liquid-glass-card"
              style={{
                padding: '18px 38px',
                borderRadius: 999,
                fontSize: 48,
                fontWeight: 900,
                letterSpacing: '-0.03em',
                textTransform: 'uppercase',
                color: '#FFFFFF',
                textShadow: `0 0 28px ${glowColor}88`,
                opacity: exitFade,
                clipPath: `inset(${(1 - enterReveal) * 100}% 0% 0% 0%)`,
                transform: `translateY(${lerp(28, 0, enterSpring)}px) scale(${lerp(1.08, 1, enterSpring)})`,
                filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
              }}
            >
              {cue.word}
            </div>
          );
        }

        return (
          <div
            key={`${cue.word}-${idx}`}
            style={{
              fontSize: variant === 'impact' ? 76 : 56,
              fontWeight: variant === 'impact' ? 900 : 800,
              letterSpacing: '-0.03em',
              lineHeight: 0.98,
              textAlign: 'center',
              textTransform: variant === 'impact' ? 'uppercase' : 'none',
              color: cue.highlightColor ?? '#F8FAFC',
              textShadow: cue.highlightColor
                ? `0 0 36px ${cue.highlightColor}77, 0 10px 28px rgba(0,0,0,0.85)`
                : '0 10px 28px rgba(0,0,0,0.85)',
              opacity: exitFade,
              clipPath: `inset(${(1 - enterReveal) * 100}% 0% 0% 0%)`,
              transform: `translateY(${lerp(36, 0, enterSpring)}px) scale(${lerp(1.08, 1, enterSpring)})`,
              filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
            }}
          >
            {cue.word}
          </div>
        );
      })}
    </div>
  );
};
