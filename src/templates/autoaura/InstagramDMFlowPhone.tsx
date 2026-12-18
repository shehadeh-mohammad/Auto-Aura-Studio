import React from 'react';
import { MockFrame } from 'react-mockframe';
import 'react-mockframe/styles/mockframe-iphones.css';
import {
  BadgeCheck,
  Camera,
  ChevronLeft,
  Image as ImageIcon,
  Mic,
  Pause,
  Phone,
  Play,
  Smile,
  Video,
} from 'lucide-react';
import {
  clamp01,
  cubicBezier,
  evalCubicBezier2D,
  evalGaussianImpact,
  lerp,
  smoothstep,
} from '../../engine/math';
import { LiquidGlassCard } from '../../components/liquid-glass';
import { BorderBeam, NumberTicker } from '../../components/ui';
import { CrystalCoreOrb } from './CrystalCoreOrb';
import autoAuraLogoUrl from '../../assets/autoaura-logo.png';

const expoOut = cubicBezier(0.19, 1, 0.22, 1);
const aeSCurve = cubicBezier(0.22, 1, 0.36, 1);

export interface InstagramDMFlowPhoneProps {
  globalTime: number;
  audioAmplitude: number;
  appear: number;
  /** 0..1 recess downward into soft lower background depth during card-to-card glide */
  recessProgress?: number;
}

/**
 * Pixel-authentic Instagram Dark-Mode DM Persuasion Flow inside `react-mockframe`
 * iPhone 18 Pro (`#000000` OLED chat canvas, verified badge, inline 0:14 voice note,
 * casual human closer text, ❤️ reaction pop, and $200 COD tracking reply).
 */
export const InstagramDMFlowPhone: React.FC<InstagramDMFlowPhoneProps> = ({
  globalTime,
  audioAmplitude,
  appear,
}) => {
  // Live typing indicator + streaming text helper
  const renderTypingDots = (t: number, start: number, end: number) => {
    if (t < start || t >= end) return null;
    const fade = clamp01((t - start) / 0.12) * (1 - clamp01((t - (end - 0.06)) / 0.06));
    return fade;
  };

  const renderStreamedText = (fullText: string, t: number, start: number, dur: number) => {
    const p = clamp01((t - start) / dur);
    const charCount = Math.max(1, Math.floor(p * fullText.length));
    return { text: fullText.slice(0, charCount), done: p >= 1 };
  };

  // 4-step live e-commerce conversion DM timings:
  // 1. Buyer Doubt: typing 17.48s-17.74s -> bubble 17.74s -> streams 17.74s-18.24s
  const t1Alpha = renderTypingDots(globalTime, 17.48, 17.74);
  const m1 = expoOut(clamp01((globalTime - 17.74) / 0.28));
  const m1Text = 'hey, does this fit oversized or true to size? need it by tomorrow';
  const m1Stream = renderStreamedText(m1Text, globalTime, 17.74, 0.50);

  // 2A. F1115 (18.58s): AI inline 0:14 Voice Note (zero typing SFX overlap)
  const m2Voice = expoOut(clamp01((globalTime - 18.58) / 0.42));

  // 2B. AI Fit Reply: typing 19.05s-19.22s -> bubble 19.22s -> streams 19.22s-19.72s
  const t2Alpha = renderTypingDots(globalTime, 19.05, 19.22);
  const m2TextAppear = expoOut(clamp01((globalTime - 19.22) / 0.28));
  const m2Full =
    "quick voice note above on the sizing — if you lock it in now, we'll get it on tonight's dispatch for morning delivery";
  const m2Stream = renderStreamedText(m2Full, globalTime, 19.22, 0.54);

  // 3. Buyer Convinced + ❤️: typing 20.14s-20.40s -> bubble 20.40s -> streams 20.40s-20.86s
  const t3Alpha = renderTypingDots(globalTime, 20.14, 20.40);
  const m3 = expoOut(clamp01((globalTime - 20.40) / 0.28));
  const m3Full = 'oh perfect, lock it in for me! cod works right?';
  const m3Stream = renderStreamedText(m3Full, globalTime, 20.40, 0.46);
  const heartPop = expoOut(clamp01((globalTime - 20.72) / 0.34));

  // 4. Autonomous Closing Reply ($200 COD): finishes streaming by 21.65s so it's 100% readable before Card 1
  const t4Alpha = renderTypingDots(globalTime, 20.98, 21.22);
  const m4 = expoOut(clamp01((globalTime - 21.22) / 0.24));
  const m4Full = 'all set, $200 cod locked in — sending your tracking now';
  const m4Stream = renderStreamedText(m4Full, globalTime, 21.22, 0.43);

  const voiceBarCount = 28;
  const phoneScale = lerp(0.92, 1, appear);
  // Keep iPhone completely razor-sharp (0px blur, 100% crisp)
  const phoneOpacity = appear;

  // Smoothly ease chat messages up slightly once stacked cards begin entering (21.95s -> 24.85s)
  const chatStackShiftY = lerp(0, -148, aeSCurve(clamp01((globalTime - 21.95) / 2.65)));

  // In-Phone Sequential Milestone Card Entrances (slow, luxurious AE cubic-bezier(0.22, 1, 0.36, 1))
  const card1Enter = aeSCurve(clamp01((globalTime - 22.15) / 0.62));
  const card2Enter = aeSCurve(clamp01((globalTime - 23.22) / 0.62));
  const card3Enter = aeSCurve(clamp01((globalTime - 24.35) / 0.66));
  const codTicker = clamp01((globalTime - 24.35) / 0.72);

  // Impact-driven glow surges for the 3 stacked cards when the Crystal Core Orb lands
  const card1Impact = evalGaussianImpact(globalTime - 22.75, 7.5);
  const card2Impact = evalGaussianImpact(globalTime - 23.92, 7.5);
  const card3Impact = evalGaussianImpact(globalTime - 25.08, 6.2);

  // Parabolic Gravity Rebound & Progressive Cyan Color Ignition (F1340 - F1595 | 22.33s - 26.58s)
  // y(t) = y0 + v0*tau + 0.5*g*tau^2 inside the 390x844 OLED screen coordinates
  const inPhoneOrb = (() => {
    const t = globalTime;
    if (t < 22.33 || t > 26.62) return null;

    // Helper for elastic impact squash (scaleY: 0.86 at exact impact contact)
    const calcSquash = (impactTime: number) => {
      const dt = t - impactTime;
      if (Math.abs(dt) > 0.085) return { sx: 1, sy: 1 };
      const bell = Math.cos((dt / 0.085) * (Math.PI / 2));
      const amt = bell * bell * 0.14;
      return { sx: 1 + amt, sy: 1 - amt };
    };

    // Segment 1 (22.33s -> 22.75s): Neutral silver-slate orb drops onto Card 1 (312, 442)
    if (t < 22.75) {
      const tau = t - 22.33;
      const dtMax = 0.42;
      const g = 1650;
      const v0y = (442 - 190 - 0.5 * g * dtMax * dtMax) / dtMax;
      const x = lerp(52, 312, tau / dtMax);
      const y = 190 + v0y * tau + 0.5 * g * tau * tau;
      const vx = (312 - 52) / dtMax;
      const vy = v0y + g * tau;
      const sq = calcSquash(22.75);
      const preImpactCyan = smoothstep(22.71, 22.75, t) * 0.38;
      return {
        x,
        y,
        vx: vx * 0.04,
        vy: vy * 0.04,
        cyan: preImpactCyan,
        glow: lerp(0.28, 0.65, preImpactCyan / 0.38),
        size: 38,
        sx: sq.sx,
        sy: sq.sy,
        blur: 0.65,
        op: smoothstep(22.33, 22.46, t),
      };
    }

    // Segment 2 (22.75s -> 23.92s): Rebounds off Card 1 -> soft awakening cyan (0.38) -> drops on Card 2 (324, 540)
    if (t < 23.92) {
      const tau = t - 22.75;
      const dtMax = 1.17;
      const u = tau / dtMax;
      const g = 820;
      const v0y = (540 - 442 - 0.5 * g * dtMax * dtMax) / dtMax;
      const x = lerp(312, 324, u) + Math.sin(u * Math.PI) * 22;
      const y = 442 + v0y * tau + 0.5 * g * tau * tau;
      const vx = (324 - 312) / dtMax + (Math.cos(u * Math.PI) * 22 * Math.PI) / dtMax;
      const vy = v0y + g * tau;
      const sq1 = calcSquash(22.75);
      const sq2 = calcSquash(23.92);
      const sx = Math.max(sq1.sx, sq2.sx);
      const sy = Math.min(sq1.sy, sq2.sy);
      const cyan = lerp(0.38, 0.72, smoothstep(23.86, 23.92, t));
      return {
        x,
        y,
        vx: vx * 0.04,
        vy: vy * 0.04,
        cyan,
        glow: lerp(0.65, 1.05, smoothstep(23.86, 23.92, t)),
        size: lerp(38, 41, smoothstep(23.86, 23.92, t)),
        sx,
        sy,
        blur: clamp01(Math.hypot(vx, vy) / 700) * 0.55,
        op: 1,
      };
    }

    // Segment 3 (23.92s -> 25.08s): Rebounds off Card 2 -> electric cyan (0.72) -> drops on Card 3 (318, 636)
    if (t < 25.08) {
      const tau = t - 23.92;
      const dtMax = 1.16;
      const u = tau / dtMax;
      const g = 820;
      const v0y = (636 - 540 - 0.5 * g * dtMax * dtMax) / dtMax;
      const x = lerp(324, 318, u) + Math.sin(u * Math.PI) * 24;
      const y = 540 + v0y * tau + 0.5 * g * tau * tau;
      const vx = (318 - 324) / dtMax + (Math.cos(u * Math.PI) * 24 * Math.PI) / dtMax;
      const vy = v0y + g * tau;
      const sq2 = calcSquash(23.92);
      const sq3 = calcSquash(25.08);
      const sx = Math.max(sq2.sx, sq3.sx);
      const sy = Math.min(sq2.sy, sq3.sy);
      const cyan = lerp(0.72, 1.0, smoothstep(25.02, 25.08, t));
      return {
        x,
        y,
        vx: vx * 0.04,
        vy: vy * 0.04,
        cyan,
        glow: lerp(1.05, 1.55, smoothstep(25.02, 25.08, t)),
        size: lerp(41, 46, smoothstep(25.02, 25.08, t)),
        sx,
        sy,
        blur: clamp01(Math.hypot(vx, vy) / 700) * 0.6,
        op: 1,
      };
    }

    // Segment 4 (25.08s -> 26.62s): Blazing Cyan Ignition rebound -> upward exit launch at 25.95s
    if (t < 25.95) {
      const tau = t - 25.08;
      const dtMax = 0.87;
      const u = clamp01(tau / dtMax);
      const g = 420;
      const v0y = (420 - 636 - 0.5 * g * dtMax * dtMax) / dtMax;
      const x = lerp(318, 285, aeSCurve(u));
      const y = 636 + v0y * tau + 0.5 * g * tau * tau;
      const sq3 = calcSquash(25.08);
      return {
        x,
        y,
        vx: -2,
        vy: (v0y + g * tau) * 0.03,
        cyan: 1.0,
        glow: 1.5 - u * 0.25,
        size: 46,
        sx: sq3.sx,
        sy: sq3.sy,
        blur: 0.35,
        op: 1,
      };
    }

    const launchU = clamp01((t - 25.95) / 0.65);
    const launchPt = evalCubicBezier2D(
      [285, 420],
      [260, 220],
      [210, 10],
      [195, -180],
      Math.pow(launchU, 1.5)
    );
    return {
      x: launchPt.x,
      y: launchPt.y,
      vx: launchPt.dx * 0.06,
      vy: launchPt.dy * 0.06,
      cyan: 1.0,
      glow: 1.35,
      size: 46,
      sx: 1,
      sy: 1,
      blur: 0.9,
      op: 1 - smoothstep(26.45, 26.62, t),
    };
  })();

  // Subtle keyboard composition preview synced with active typing windows
  const isComposingFit = globalTime >= 19.05 && globalTime < 19.72;
  const isComposingCod = globalTime >= 20.98 && globalTime < 21.65;
  const draftText = isComposingFit
    ? m2Stream.text
    : isComposingCod
      ? m4Stream.text
      : '';

  return (
    <div
      dir="ltr"
      style={{
        position: 'absolute',
        left: '50%',
        top: 950,
        transform: `translate3d(-50%, -50%, 0px) scale(${phoneScale.toFixed(3)})`,
        opacity: phoneOpacity,
        filter: 'drop-shadow(0 45px 95px rgba(0, 10, 35, 0.92))',
        direction: 'ltr',
        zIndex: 6,
      }}
    >
      <MockFrame device="iPhone 18 Pro" color="black" zoom={1.34}>
        <div
          dir="ltr"
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            backgroundColor: '#000000',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            fontFamily:
              "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
            color: '#FFFFFF',
            direction: 'ltr',
          }}
        >
          {/* Authentic Instagram DM Top Chrome (solid #000000 above scrolled thread) */}
          <div
            style={{
              position: 'relative',
              zIndex: 30,
              padding: '58px 16px 12px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              backgroundColor: '#000000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ChevronLeft size={24} color="#FFFFFF" strokeWidth={2.2} />

              <div style={{ position: 'relative', width: 34, height: 34 }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    background: '#0A1020',
                    border: '1px solid rgba(255,255,255,0.16)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={autoAuraLogoUrl}
                    alt="AutoAura"
                    style={{ width: 24, height: 24, objectFit: 'contain' }}
                  />
                </div>
                {/* Online green dot */}
                <div
                  style={{
                    position: 'absolute',
                    right: -1,
                    bottom: -1,
                    width: 11,
                    height: 11,
                    borderRadius: '50%',
                    backgroundColor: '#22C55E',
                    border: '2px solid #000000',
                    boxShadow: '0 0 8px rgba(34, 197, 94, 0.7)',
                  }}
                />
              </div>

              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 14,
                    fontWeight: 700,
                    letterSpacing: '-0.01em',
                    color: '#FFFFFF',
                  }}
                >
                  <span>AutoAura</span>
                  <BadgeCheck size={14} color="#3897F0" fill="#000000" />
                </div>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 500,
                    color: '#A1A1AA',
                    marginTop: 1,
                  }}
                >
                  Active now
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <Phone size={20} color="#FFFFFF" strokeWidth={1.9} />
              <Video size={22} color="#FFFFFF" strokeWidth={1.9} />
            </div>
          </div>

          {/* Instagram Dark-Mode Message Thread (#000000 OLED) — Strict LTR, cleanly clipped under header */}
          <div
            dir="ltr"
            style={{
              position: 'relative',
              flex: 1,
              overflow: 'hidden',
              zIndex: 5,
            }}
          >
            <div
              dir="ltr"
              style={{
                padding: '16px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: 11,
                transform: `translate3d(0px, ${chatStackShiftY.toFixed(1)}px, 0px)`,
              }}
            >
            <div
              style={{
                alignSelf: 'center',
                fontSize: 11,
                fontWeight: 600,
                color: '#71717A',
                marginBottom: 4,
              }}
            >
              Today 11:42 PM
            </div>

            {/* 1. Buyer Doubt Typing Indicator + Streaming Bubble */}
            {t1Alpha !== null && t1Alpha > 0.01 && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  padding: '10px 14px',
                  borderRadius: '20px 20px 20px 6px',
                  backgroundColor: '#262626',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  opacity: t1Alpha,
                }}
              >
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: '#A1A1AA',
                      transform: `translateY(${(Math.sin(globalTime * 14 + d * 1.4) * 2.5).toFixed(1)}px)`,
                    }}
                  />
                ))}
              </div>
            )}
            {m1 > 0.01 && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  maxWidth: '78%',
                  padding: '11px 14px',
                  borderRadius: '20px 20px 20px 6px',
                  backgroundColor: '#262626',
                  fontSize: 14.5,
                  fontWeight: 500,
                  lineHeight: 1.32,
                  color: '#F4F4F5',
                  opacity: m1,
                  transform: `translateY(${lerp(14, 0, m1).toFixed(1)}px)`,
                }}
              >
                {m1Stream.text}
              </div>
            )}

            {/* 2A. F1115 (18.58s) — Continuous Voice Note Dancing Until Buyer Sends Reply (20.86s) */}
            {m2Voice > 0.01 && (() => {
              const tapAge = globalTime - 18.67; // F1120 tap activation
              const isPlaying = tapAge >= 0 && globalTime < 20.86;
              const tapPulse = tapAge >= 0 && tapAge < 0.32 ? clamp01(tapAge / 0.32) : 0;
              // Continuous scrub across entire playback window until buyer sends reply at 20.86s
              const playProgress = clamp01((globalTime - 18.67) / 2.19);
              // Smooth settle factor once buyer sends reply at 20.86s
              const settleMult = isPlaying
                ? 1
                : 1 - clamp01((globalTime - 20.86) / 0.25);

              return (
                <div
                  style={{
                    alignSelf: 'flex-end',
                    width: '78%',
                    padding: '10px 13px',
                    borderRadius: '20px 20px 6px 20px',
                    background:
                      'linear-gradient(135deg, #833AB4 0%, #5851DB 52%, #405DE6 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    opacity: m2Voice,
                    transform: `translateY(${lerp(16, 0, m2Voice).toFixed(1)}px)`,
                    boxShadow: isPlaying
                      ? '0 0 18px rgba(139, 92, 246, 0.42)'
                      : 'none',
                  }}
                >
                  <div
                    style={{
                      position: 'relative',
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      backgroundColor: isPlaying
                        ? 'rgba(255, 255, 255, 0.32)'
                        : 'rgba(255, 255, 255, 0.22)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      transform: `scale(${tapPulse > 0 ? lerp(0.86, 1.08, Math.sin(tapPulse * Math.PI)).toFixed(2) : '1'})`,
                    }}
                  >
                    {tapPulse > 0.02 && (
                      <div
                        style={{
                          position: 'absolute',
                          inset: -lerp(2, 10, tapPulse),
                          borderRadius: '50%',
                          border: '1.5px solid rgba(224, 242, 254, 0.85)',
                          opacity: 1 - tapPulse,
                        }}
                      />
                    )}
                    {isPlaying ? (
                      <Pause size={13} color="#FFFFFF" fill="#FFFFFF" />
                    ) : (
                      <Play size={13} color="#FFFFFF" fill="#FFFFFF" />
                    )}
                  </div>

                  <div
                    style={{
                      position: 'relative',
                      flex: 1,
                      height: 24,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 2,
                    }}
                  >
                    {Array.from({ length: voiceBarCount }).map((_, idx) => {
                      const norm = idx / (voiceBarCount - 1);
                      const wave =
                        0.32 +
                        0.68 *
                          Math.abs(
                            Math.sin(globalTime * 12.5 + idx * 0.72) *
                              Math.cos(norm * Math.PI - 0.2)
                          );
                      const activeDance = 0.22 + (0.34 + audioAmplitude * 0.92) * wave;
                      const restHeight = 0.22 + (idx % 3) * 0.08;
                      const h = clamp01(lerp(restHeight, activeDance, settleMult));
                      const played = norm <= playProgress;

                      return (
                        <div
                          key={idx}
                          style={{
                            width: 2.5,
                            height: `${Math.round(h * 22)}px`,
                            borderRadius: 99,
                            backgroundColor: played ? '#FFFFFF' : '#BAE6FD',
                            opacity: played ? 1 : 0.42,
                            boxShadow: played
                              ? '0 0 6px rgba(0, 229, 255, 0.85)'
                              : 'none',
                          }}
                        />
                      );
                    })}
                    {isPlaying && playProgress > 0.02 && playProgress < 0.99 && (
                      <div
                        style={{
                          position: 'absolute',
                          left: `${(playProgress * 100).toFixed(1)}%`,
                          top: 1,
                          bottom: 1,
                          width: 2,
                          borderRadius: 99,
                          backgroundColor: '#FFFFFF',
                          boxShadow: '0 0 8px #00E5FF',
                          pointerEvents: 'none',
                        }}
                      />
                    )}
                  </div>

                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 600,
                      fontVariantNumeric: 'tabular-nums',
                      color: 'rgba(255,255,255,0.95)',
                      flexShrink: 0,
                    }}
                  >
                    0:14
                  </span>
                </div>
              );
            })()}

            {/* 2B. Casual Closer Reply Typing Indicator + Streaming Bubble + ❤️ Reaction Badge */}
            {t2Alpha !== null && t2Alpha > 0.01 && (
              <div
                style={{
                  alignSelf: 'flex-end',
                  padding: '10px 14px',
                  borderRadius: '20px 20px 6px 20px',
                  background: 'linear-gradient(135deg, #833AB4 0%, #5851DB 52%, #405DE6 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  opacity: t2Alpha,
                }}
              >
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: '#E0E7FF',
                      transform: `translateY(${(Math.sin(globalTime * 14 + d * 1.4) * 2.5).toFixed(1)}px)`,
                    }}
                  />
                ))}
              </div>
            )}
            {m2TextAppear > 0.01 && (
              <div
                style={{
                  position: 'relative',
                  alignSelf: 'flex-end',
                  maxWidth: '80%',
                  padding: '11px 14px',
                  borderRadius: '20px 20px 6px 20px',
                  background:
                    'linear-gradient(135deg, #833AB4 0%, #5851DB 52%, #405DE6 100%)',
                  fontSize: 14.2,
                  fontWeight: 500,
                  lineHeight: 1.32,
                  color: '#FFFFFF',
                  opacity: m2TextAppear,
                  transform: `translateY(${lerp(14, 0, m2TextAppear).toFixed(1)}px)`,
                  marginBottom: heartPop > 0.05 ? 8 : 0,
                }}
              >
                {m2Stream.text}

                {/* ❤️ Reaction Badge Pop */}
                {heartPop > 0.01 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 10,
                      bottom: -14,
                      padding: '2px 7px',
                      borderRadius: 999,
                      backgroundColor: '#262626',
                      border: '1.5px solid #000000',
                      fontSize: 12,
                      transform: `scale(${lerp(0.3, 1, heartPop).toFixed(2)})`,
                      boxShadow: '0 4px 10px rgba(0,0,0,0.6)',
                    }}
                  >
                    ❤️
                  </div>
                )}
              </div>
            )}

            {/* 3. Customer Convinced Typing Indicator + Streaming Bubble */}
            {t3Alpha !== null && t3Alpha > 0.01 && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  padding: '10px 14px',
                  borderRadius: '20px 20px 20px 6px',
                  backgroundColor: '#262626',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  opacity: t3Alpha,
                }}
              >
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: '#A1A1AA',
                      transform: `translateY(${(Math.sin(globalTime * 14 + d * 1.4) * 2.5).toFixed(1)}px)`,
                    }}
                  />
                ))}
              </div>
            )}
            {m3 > 0.01 && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  maxWidth: '78%',
                  padding: '11px 14px',
                  borderRadius: '20px 20px 20px 6px',
                  backgroundColor: '#262626',
                  fontSize: 14.5,
                  fontWeight: 500,
                  lineHeight: 1.32,
                  color: '#F4F4F5',
                  opacity: m3,
                  transform: `translateY(${lerp(14, 0, m3).toFixed(1)}px)`,
                }}
              >
                {m3Stream.text}
              </div>
            )}

            {/* 4. Autonomous Closing Reply Typing Indicator + Streaming Bubble */}
            {t4Alpha !== null && t4Alpha > 0.01 && (
              <div
                style={{
                  alignSelf: 'flex-end',
                  padding: '10px 14px',
                  borderRadius: '20px 20px 6px 20px',
                  background: 'linear-gradient(135deg, #833AB4 0%, #5851DB 52%, #405DE6 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  opacity: t4Alpha,
                }}
              >
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: '#E0E7FF',
                      transform: `translateY(${(Math.sin(globalTime * 14 + d * 1.4) * 2.5).toFixed(1)}px)`,
                    }}
                  />
                ))}
              </div>
            )}
            {m4 > 0.01 && (
              <div
                style={{
                  alignSelf: 'flex-end',
                  maxWidth: '80%',
                  padding: '11px 14px',
                  borderRadius: '20px 20px 6px 20px',
                  background:
                    'linear-gradient(135deg, #833AB4 0%, #5851DB 52%, #405DE6 100%)',
                  fontSize: 14.2,
                  fontWeight: 500,
                  lineHeight: 1.32,
                  color: '#FFFFFF',
                  opacity: m4,
                  transform: `translateY(${lerp(14, 0, m4).toFixed(1)}px)`,
                }}
              >
                {m4Stream.text}
              </div>
            )}
            </div>
          </div>

          {/* IN-PHONE STACKED MILESTONE CARDS (Custom 3D PNGs + Neutral Frosted LiquidGlassCard + BorderBeam) */}
          <div
            dir="ltr"
            style={{
              position: 'absolute',
              left: 14,
              right: 14,
              top: 444,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              pointerEvents: 'none',
              zIndex: 18,
            }}
          >
            {/* Card 1: Custom 3D PNG `order-booked-card.png.png` inside Neutral LiquidGlassCard + Sapphire BorderBeam */}
            {card1Enter > 0.01 && (
              <div
                style={{
                  height: 86,
                  opacity: card1Enter,
                  transform: `translate3d(0px, ${lerp(28, 0, card1Enter).toFixed(1)}px, 0px) scale(${(lerp(0.94, 1, card1Enter) * (1 - card1Impact * 0.025)).toFixed(3)})`,
                }}
              >
                <LiquidGlassCard
                  variant="neutral"
                  caustics="none"
                  borderRadius={20}
                  padding={0}
                  backdropBlur={24}
                  sheenOffset={lerp(-1.1, 1.2, clamp01((globalTime - 22.15) / 0.85))}
                  overlay={
                    <BorderBeam
                      angleDeg={(globalTime * 115) % 360}
                      borderRadius={20}
                      borderWidth={2.0}
                      colorFrom="#00E5FF"
                      colorMid="#2563EB"
                      colorTo="#38BDF8"
                      opacity={0.72 + card1Impact * 0.28}
                    />
                  }
                  style={{
                    width: '100%',
                    height: '100%',
                    boxShadow: `0 0 ${Math.round(14 + card1Impact * 22)}px rgba(0, 229, 255, ${(0.12 + card1Impact * 0.38).toFixed(2)})`,
                  }}
                >
                  <div style={{ position: 'relative', width: 362, height: 86 }}>
                    <img
                      src="/nodes/order-booked-card.png.png"
                      alt="Order Booked"
                      decoding="sync"
                      style={{
                        position: 'absolute',
                        left: '-16.67%',
                        top: '-111%',
                        width: '133.33%',
                        height: '322.5%',
                        objectFit: 'contain',
                        mixBlendMode: 'lighten',
                        filter: `brightness(${(1.08 + card1Impact * 0.16).toFixed(2)})`,
                        display: 'block',
                      }}
                    />
                  </div>
                </LiquidGlassCard>
              </div>
            )}

            {/* Card 2: Custom 3D PNG `speed.png.png` inside Neutral LiquidGlassCard + Cyan BorderBeam */}
            {card2Enter > 0.01 && (
              <div
                style={{
                  height: 86,
                  opacity: card2Enter,
                  transform: `translate3d(0px, ${lerp(28, 0, card2Enter).toFixed(1)}px, 0px) scale(${(lerp(0.94, 1, card2Enter) * (1 - card2Impact * 0.025)).toFixed(3)})`,
                }}
              >
                <LiquidGlassCard
                  variant="neutral"
                  caustics="none"
                  borderRadius={20}
                  padding="10px 14px"
                  backdropBlur={24}
                  sheenOffset={lerp(-1.1, 1.2, clamp01((globalTime - 23.22) / 0.85))}
                  overlay={
                    <BorderBeam
                      angleDeg={((globalTime * 115) + 120) % 360}
                      borderRadius={20}
                      borderWidth={2.0}
                      colorFrom="#38BDF8"
                      colorMid="#1D4ED8"
                      colorTo="#00E5FF"
                      opacity={0.74 + card2Impact * 0.26}
                    />
                  }
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    boxShadow: `0 0 ${Math.round(14 + card2Impact * 26)}px rgba(0, 229, 255, ${(0.14 + card2Impact * 0.42).toFixed(2)})`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <img
                        src="/nodes/speed.png.png"
                        alt="Delivery Scheduled"
                        decoding="sync"
                        style={{
                          width: 50,
                          height: 50,
                          objectFit: 'contain',
                          transform: 'scale(1.16)',
                          filter: 'drop-shadow(0 6px 14px rgba(0, 0, 0, 0.6))',
                        }}
                      />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 9.5,
                          fontWeight: 700,
                          letterSpacing: '0.09em',
                          color: '#38BDF8',
                          textTransform: 'uppercase',
                        }}
                      >
                        02 · Automated Dispatch
                      </div>
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 800,
                          letterSpacing: '-0.02em',
                          color: '#FFFFFF',
                          lineHeight: 1.15,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Delivery Scheduled · Morning
                      </div>
                      <div style={{ fontSize: 11, color: '#CBD5E1', fontWeight: 500 }}>
                        Courier route & tracking sent
                      </div>
                    </div>
                  </div>
                </LiquidGlassCard>
              </div>
            )}

            {/* Card 3: Custom 3D PNG `confirm.png.png` inside Neutral LiquidGlassCard + Emerald Laser BorderBeam */}
            {card3Enter > 0.01 && (
              <div
                style={{
                  height: 90,
                  opacity: card3Enter,
                  transform: `translate3d(0px, ${lerp(28, 0, card3Enter).toFixed(1)}px, 0px) scale(${(lerp(0.94, 1, card3Enter) * (1 - card3Impact * 0.028)).toFixed(3)})`,
                }}
              >
                <LiquidGlassCard
                  variant="neutral"
                  caustics="none"
                  borderRadius={20}
                  padding="10px 14px"
                  backdropBlur={24}
                  sheenOffset={lerp(-1.1, 1.2, clamp01((globalTime - 24.35) / 0.95))}
                  overlay={
                    <BorderBeam
                      angleDeg={(globalTime * 130) % 360}
                      borderRadius={20}
                      borderWidth={2.2}
                      colorFrom="#10B981"
                      colorMid="#00E5FF"
                      colorTo="#34D399"
                      opacity={0.86 + card3Impact * 0.14}
                    />
                  }
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    boxShadow: `0 0 ${Math.round(18 + card3Impact * 30)}px rgba(16, 185, 129, ${(0.18 + card3Impact * 0.48).toFixed(2)})`,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      width: '100%',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                      <div
                        style={{
                          width: 54,
                          height: 54,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <img
                          src="/nodes/confirm.png.png"
                          alt="Confirmed Sale"
                          decoding="sync"
                          style={{
                            width: 52,
                            height: 52,
                            objectFit: 'contain',
                            transform: 'scale(1.16)',
                            filter: 'drop-shadow(0 6px 14px rgba(0, 0, 0, 0.6))',
                          }}
                        />
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: 9.5,
                            fontWeight: 700,
                            letterSpacing: '0.09em',
                            color: '#6EE7B7',
                            textTransform: 'uppercase',
                          }}
                        >
                          03 · Confirmed Sale
                        </div>
                        <div
                          style={{
                            fontSize: 22,
                            fontWeight: 800,
                            letterSpacing: '-0.03em',
                            color: '#FFFFFF',
                            lineHeight: 1.08,
                          }}
                        >
                          <NumberTicker
                            value={200}
                            startValue={0}
                            progress={codTicker}
                            prefix="$"
                            suffix=" COD"
                          />
                        </div>
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        color: '#A7F3D0',
                        padding: '5px 10px',
                        borderRadius: 999,
                        background: 'rgba(15, 23, 42, 0.52)',
                        border: '1px solid rgba(52, 211, 153, 0.52)',
                        boxShadow: card3Impact > 0.05 ? '0 0 14px rgba(16, 185, 129, 0.55)' : 'none',
                        flexShrink: 0,
                      }}
                    >
                      VERIFIED
                    </span>
                  </div>
                </LiquidGlassCard>
              </div>
            )}
          </div>

          {/* Parabolic Gravity Rebound Crystal Core Orb interacting physically inside Phone Chat */}
          {inPhoneOrb && (
            <CrystalCoreOrb
              x={inPhoneOrb.x}
              y={inPhoneOrb.y}
              size={inPhoneOrb.size}
              opacity={inPhoneOrb.op}
              vx={inPhoneOrb.vx}
              vy={inPhoneOrb.vy}
              rotateDeg={globalTime * 160}
              glowIntensity={inPhoneOrb.glow}
              cyanIntensity={inPhoneOrb.cyan}
              squashX={inPhoneOrb.sx}
              squashY={inPhoneOrb.sy}
              motionBlur={inPhoneOrb.blur}
              zIndex={45}
            />
          )}

          {/* Authentic Instagram DM Bottom Input Pill */}
          <div
            style={{
              padding: '10px 14px 26px',
              backgroundColor: '#000000',
            }}
          >
            <div
              style={{
                height: 44,
                borderRadius: 999,
                backgroundColor: '#18181B',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                padding: '0 14px 0 6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background:
                      'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Camera size={16} color="#FFFFFF" />
                </div>
                <span
                  style={{
                    fontSize: 13.5,
                    color: draftText ? '#E2E8F0' : '#71717A',
                    fontWeight: 500,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: 210,
                  }}
                >
                  {draftText || 'Message...'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Mic size={18} color="#E4E4E7" />
                <ImageIcon size={18} color="#E4E4E7" />
                <Smile size={18} color="#E4E4E7" />
              </div>
            </div>
          </div>
        </div>
      </MockFrame>
    </div>
  );
};
