import React from 'react';
import { MockFrame } from 'react-mockframe';
import 'react-mockframe/styles/mockframe-iphones.css';
import {
  BadgeCheck,
  Camera,
  ChevronRight,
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
} from '../../../engine/math';
import { BorderBeam } from '../../../components/ui';
import { CrystalCoreOrb } from '../../../templates/autoaura/CrystalCoreOrb';
import { ObsidianGlassCard } from './ObsidianGlassCard';
import { ArabicOrderBookedCard } from './ArabicOrderBookedCard';
import { FigmaSelectionBox } from './FigmaSelectionBox';
import { ArabicKineticText } from './ArabicKineticText';
import { ARABIC_VOICE_NOTE_LABEL } from '../arabicTimeline';
import autoAuraLogoUrl from '../../../assets/autoaura-logo.png';

const expoOut = cubicBezier(0.19, 1, 0.22, 1);
const aeSCurve = cubicBezier(0.22, 1, 0.36, 1);

export interface ArabicInstagramDmStageProps {
  globalTime: number;
  audioAmplitude: number;
  appear: number;
}

/**
 * Beat 3C (28.90s – 37.55s | F1734 – F2253):
 * - Memory-linked follow-up DM copy:
 *   «نفس مقاس L اللي سألتني عنه الأسبوع الماضي، أأكدلك الحجز والتوصيل لباب البيت بكرا؟»
 * - Real R->L mouse-cursor drag-selection highlight across «بدي إياها!» right when spoken (30.08s–30.52s).
 * - STRICT IN-PHONE CARD CONTAINMENT (`overflow: hidden` inside 390x844 iPhone viewport, `366px` card width)
 *   — ZERO overflow outside the iPhone bezel!
 * - Exclusive CrystalCoreOrb parabolic impact/rebound physics inside the 390x844 screen coordinates.
 * - Pure unboxed floating whispered typography («بدون ولا كبسة منك.») beneath the iPhone.
 */
export const ArabicInstagramDmStage: React.FC<ArabicInstagramDmStageProps> = ({
  globalTime,
  audioAmplitude,
  appear,
}) => {
  if (appear <= 0.005) return null;

  // 1. RTL Instagram DM Timings
  // 1. Readable RTL Instagram DM Message Cadence with typing... & Seen cues:
  const m1 = expoOut(clamp01((globalTime - 29.02) / 0.32));
  const m2Voice = expoOut(clamp01((globalTime - 29.55) / 0.34));
  const typingVis =
    smoothstep(29.95, 30.05, globalTime) * (1 - smoothstep(30.3, 30.4, globalTime));
  const m3FollowUp = expoOut(clamp01((globalTime - 30.35) / 0.36));
  const seenVis = expoOut(clamp01((globalTime - 30.88) / 0.28));
  const m4Close = expoOut(clamp01((globalTime - 31.18) / 0.34));

  // Real R->L mouse-cursor drag-selection across "بدي إياها!" (31.50s -> 31.92s)
  const biddiDragP = expoOut(clamp01((globalTime - 31.5) / 0.42));
  const biddiCursorVis =
    smoothstep(31.4, 31.48, globalTime) * (1 - smoothstep(31.94, 32.08, globalTime));
  const heartPop = expoOut(clamp01((globalTime - 30.98) / 0.28));

  // 2. Gentle settle ONLY (-14px) so top message NEVER clips and no dead black void forms
  const scrollP = aeSCurve(clamp01((globalTime - 31.85) / 1.5));
  const chatScrollY = lerp(0, -14, scrollP);

  // 3. Strictly Contained 3 In-Phone Milestone Cards (inside 390x844 screen, top: 422, height: 76 each)
  const card1Enter = aeSCurve(clamp01((globalTime - 31.75) / 0.48));
  const card2Enter = aeSCurve(clamp01((globalTime - 32.75) / 0.48));
  const card3Enter = aeSCurve(clamp01((globalTime - 33.8) / 0.5));

  const card1Impact = evalGaussianImpact(globalTime - 32.25, 7.0);
  const card2Impact = evalGaussianImpact(globalTime - 33.25, 7.0);
  const card3Impact = evalGaussianImpact(globalTime - 34.3, 5.8);

  // Exclusive CrystalCoreOrb Parabolic Gravity Rebound inside 390x844 iPhone Screen
  // Strikes inner-left zone (x ~ 156) cleanly to the right of the "مؤكد" badge
  // Card 1 center Y ~ 460 | Card 2 center Y ~ 546 | Card 3 center Y ~ 632
  const inPhoneOrb = (() => {
    const t = globalTime;
    if (t < 31.82 || t > 37.55) return null;

    const calcSquash = (impactTime: number) => {
      const dt = t - impactTime;
      if (Math.abs(dt) > 0.085) return { sx: 1, sy: 1 };
      const bell = Math.cos((dt / 0.085) * (Math.PI / 2));
      const amt = bell * bell * 0.14;
      return { sx: 1 + amt, sy: 1 - amt };
    };

    // Segment 1 (31.82s -> 32.25s): Drops onto Card 1 inner border (156, 460)
    if (t < 32.25) {
      const tau = t - 31.82;
      const dtMax = 0.43;
      const g = 1550;
      const v0y = (460 - 220 - 0.5 * g * dtMax * dtMax) / dtMax;
      const x = lerp(310, 156, tau / dtMax);
      const y = 220 + v0y * tau + 0.5 * g * tau * tau;
      const vx = (156 - 310) / dtMax;
      const vy = v0y + g * tau;
      const sq = calcSquash(32.25);
      const cyan = smoothstep(32.18, 32.25, t) * 0.42;
      return {
        x,
        y,
        vx: vx * 0.04,
        vy: vy * 0.04,
        cyan,
        glow: lerp(0.32, 0.72, cyan / 0.42),
        size: 32,
        sx: sq.sx,
        sy: sq.sy,
        blur: 0.65,
        op: smoothstep(31.82, 31.94, t),
      };
    }

    // Segment 2 (32.25s -> 33.25s): Rebounds off Card 1 -> drops onto Card 2 (150, 546)
    if (t < 33.25) {
      const tau = t - 32.25;
      const dtMax = 1.0;
      const u = tau / dtMax;
      const g = 840;
      const v0y = (546 - 460 - 0.5 * g * dtMax * dtMax) / dtMax;
      const x = lerp(156, 150, u) - Math.sin(u * Math.PI) * 18;
      const y = 460 + v0y * tau + 0.5 * g * tau * tau;
      const vx = (150 - 156) / dtMax - (Math.cos(u * Math.PI) * 18 * Math.PI) / dtMax;
      const vy = v0y + g * tau;
      const sq1 = calcSquash(32.25);
      const sq2 = calcSquash(33.25);
      const cyan = lerp(0.42, 0.76, smoothstep(33.17, 33.25, t));
      return {
        x,
        y,
        vx: vx * 0.04,
        vy: vy * 0.04,
        cyan,
        glow: lerp(0.72, 1.12, smoothstep(33.17, 33.25, t)),
        size: lerp(32, 36, smoothstep(33.17, 33.25, t)),
        sx: Math.max(sq1.sx, sq2.sx),
        sy: Math.min(sq1.sy, sq2.sy),
        blur: clamp01(Math.hypot(vx, vy) / 700) * 0.55,
        op: 1,
      };
    }

    // Segment 3 (33.25s -> 34.30s): Rebounds off Card 2 -> drops onto Card 3 (154, 632)
    if (t < 34.3) {
      const tau = t - 33.25;
      const dtMax = 1.05;
      const u = tau / dtMax;
      const g = 840;
      const v0y = (632 - 546 - 0.5 * g * dtMax * dtMax) / dtMax;
      const x = lerp(150, 154, u) - Math.sin(u * Math.PI) * 18;
      const y = 546 + v0y * tau + 0.5 * g * tau * tau;
      const vx = (154 - 150) / dtMax - (Math.cos(u * Math.PI) * 18 * Math.PI) / dtMax;
      const vy = v0y + g * tau;
      const sq2 = calcSquash(33.25);
      const sq3 = calcSquash(34.3);
      const cyan = lerp(0.76, 1.0, smoothstep(34.22, 34.3, t));
      return {
        x,
        y,
        vx: vx * 0.04,
        vy: vy * 0.04,
        cyan,
        glow: lerp(1.12, 1.55, smoothstep(34.22, 34.3, t)),
        size: lerp(36, 40, smoothstep(34.22, 34.3, t)),
        sx: Math.max(sq2.sx, sq3.sx),
        sy: Math.min(sq2.sy, sq3.sy),
        blur: clamp01(Math.hypot(vx, vy) / 700) * 0.6,
        op: 1,
      };
    }

    // Segment 4 (34.30s -> 36.85s): Gentle hover, then upward launch out of phone into Beat 4 petals
    if (t < 36.85) {
      const tau = t - 34.3;
      const u = clamp01(tau / 0.85);
      const sq3 = calcSquash(34.3);
      return {
        x: lerp(154, 168, aeSCurve(u)),
        y: lerp(632, 410, aeSCurve(u)) + Math.sin(tau * 2.2) * 6,
        vx: 0,
        vy: 0,
        cyan: 1.0,
        glow: 1.35,
        size: 38,
        sx: sq3.sx,
        sy: sq3.sy,
        blur: 0.15,
        op: 1,
      };
    }

    const launchU = clamp01((t - 36.85) / 0.7);
    const launchPt = evalCubicBezier2D(
      [168, 410],
      [182, 220],
      [190, 20],
      [195, -180],
      Math.pow(launchU, 1.4)
    );
    return {
      x: launchPt.x,
      y: launchPt.y,
      vx: launchPt.dx * 0.05,
      vy: launchPt.dy * 0.05,
      cyan: 1.0,
      glow: 1.45,
      size: 42,
      sx: 1,
      sy: 1,
      blur: 0.85,
      op: 1 - smoothstep(37.42, 37.55, t),
    };
  })();

  const voiceBarCount = 24;
  const tapAge = globalTime - 29.7;
  const isPlaying = tapAge >= 0 && globalTime < 30.72;
  const playProgress = clamp01((globalTime - 29.7) / 1.02);
  const pullbackP = smoothstep(34.5, 36.1, globalTime);
  const phoneScale = lerp(lerp(0.95, 1.0, appear), 0.94, pullbackP);
  const phoneTop = lerp(905, 845, pullbackP);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        isolation: 'isolate',
        opacity: appear,
      }}
    >
      {/* ===================================================================== */}
      {/* CRISP UNBLURRED IPHONE 18 PRO WITH STRICT IN-SCREEN CARD CONTAINMENT  */}
      {/* ===================================================================== */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: phoneTop,
          transform: `translate3d(-50%, -50%, 0px) scale(${phoneScale.toFixed(3)})`,
          opacity: appear,
          filter: 'drop-shadow(0 45px 95px rgba(0, 10, 35, 0.92))',
          zIndex: 6,
        }}
      >
        <MockFrame device="iPhone 18 Pro" color="black" zoom={1.34}>
          <div
            dir="rtl"
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              backgroundColor: '#000000',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              fontFamily: "'IBM Plex Sans Arabic', 'Cairo', sans-serif",
              color: '#FFFFFF',
              direction: 'rtl',
              unicodeBidi: 'isolate',
              overflow: 'hidden',
            }}
          >
            {/* Authentic Instagram Dark-Mode RTL Top Bar */}
            <div
              style={{
                position: 'relative',
                zIndex: 30,
                padding: '56px 16px 11px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                backgroundColor: '#000000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <ChevronRight size={24} color="#FFFFFF" strokeWidth={2.2} />

                <div style={{ position: 'relative', width: 44, height: 44 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      background: '#0A1020',
                      border: '1.2px solid rgba(56,189,248,0.28)',
                      padding: 5,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={autoAuraLogoUrl}
                      alt="AutoAura"
                      style={{ width: 32, height: 32, objectFit: 'contain' }}
                    />
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      left: -1,
                      bottom: -1,
                      width: 12,
                      height: 12,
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
                      gap: 5,
                      fontSize: 14,
                      fontWeight: 700,
                      color: '#FFFFFF',
                    }}
                  >
                    <span>AutoAura</span>
                    <BadgeCheck size={14} color="#3897F0" fill="#000000" />
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 500, color: '#A1A1AA' }}>
                    نشط الآن
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <Phone size={20} color="#FFFFFF" strokeWidth={1.9} />
                <Video size={22} color="#FFFFFF" strokeWidth={1.9} />
              </div>
            </div>

            {/* Scrolled-Up RTL Message Thread inside iPhone Viewport */}
            <div
              dir="rtl"
              style={{
                position: 'relative',
                flex: 1,
                overflow: 'hidden',
                zIndex: 5,
              }}
            >
              <div
                style={{
                  padding: '12px 14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 15,
                  transform: `translate3d(0px, ${chatScrollY.toFixed(1)}px, 0px)`,
                }}
              >
                <div
                  style={{
                    alignSelf: 'center',
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#71717A',
                  }}
                >
                  اليوم · 11:42 م
                </div>

                {/* 1. Incoming Customer Message */}
                {m1 > 0.01 && (
                  <div
                    style={{
                      alignSelf: 'flex-start',
                      maxWidth: '82%',
                      padding: '9px 12px',
                      borderRadius: '18px 18px 6px 18px',
                      backgroundColor: '#262626',
                      fontSize: 13.5,
                      fontWeight: 500,
                      lineHeight: 1.4,
                      color: '#F4F4F5',
                      opacity: m1,
                      transformOrigin: 'bottom right',
                      transform: `translateY(${lerp(14, 0, m1).toFixed(1)}px) scale(${lerp(0.94, 1, m1).toFixed(3)})`,
                    }}
                  >
                    متوفر الهودي الأسود أوفر سايز؟ وكم بوصل لباب البيت؟
                  </div>
                )}

                {/* 2. AutoAura Voice Note Reply (0:08) */}
                {m2Voice > 0.01 && (
                  <div
                    style={{
                      alignSelf: 'flex-end',
                      width: '80%',
                      padding: '8px 11px',
                      borderRadius: '18px 18px 18px 6px',
                      background:
                        'linear-gradient(135deg, #833AB4 0%, #5851DB 52%, #405DE6 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 9,
                      opacity: m2Voice,
                      transform: `translateY(${lerp(14, 0, m2Voice).toFixed(1)}px)`,
                      boxShadow: isPlaying
                        ? '0 0 16px rgba(139, 92, 246, 0.42)'
                        : 'none',
                    }}
                  >
                    <div
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        backgroundColor: 'rgba(255, 255, 255, 0.28)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {isPlaying ? (
                        <Pause size={11} color="#FFFFFF" fill="#FFFFFF" />
                      ) : (
                        <Play size={11} color="#FFFFFF" fill="#FFFFFF" />
                      )}
                    </div>

                    <div
                      style={{
                        flex: 1,
                        height: 20,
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
                              Math.sin(globalTime * 11 + idx * 0.65) *
                                Math.cos(norm * Math.PI - 0.25)
                            );
                        const h = clamp01(0.22 + (0.28 + audioAmplitude * 0.85) * wave);
                        const lit = norm <= playProgress;
                        return (
                          <div
                            key={idx}
                            style={{
                              width: 2.5,
                              height: `${Math.round(h * 18)}px`,
                              borderRadius: 999,
                              backgroundColor: lit
                                ? '#FFFFFF'
                                : 'rgba(255, 255, 255, 0.4)',
                            }}
                          />
                        );
                      })}
                    </div>

                    <span
                      style={{
                        fontSize: 11.5,
                        fontWeight: 700,
                        fontVariantNumeric: 'tabular-nums',
                        color: '#FFFFFF',
                        direction: 'ltr',
                        flexShrink: 0,
                      }}
                    >
                      {ARABIC_VOICE_NOTE_LABEL}
                    </span>
                  </div>
                )}

                {/* 2.5 Brief Typing Indicator before Agent Follow-Up */}
                {typingVis > 0.02 && (
                  <div
                    style={{
                      alignSelf: 'flex-end',
                      padding: '8px 14px',
                      borderRadius: '18px 18px 18px 6px',
                      backgroundColor: 'rgba(88, 81, 219, 0.28)',
                      border: '1px solid rgba(131, 58, 180, 0.45)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      opacity: typingVis,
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
                          opacity: 0.45 + 0.55 * Math.abs(Math.sin(globalTime * 7 + d * 1.1)),
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* 3. Memory-Linked AutoAura Follow-Up Text Message */}
                {m3FollowUp > 0.01 && (
                  <div
                    style={{
                      position: 'relative',
                      alignSelf: 'flex-end',
                      maxWidth: '86%',
                      padding: '9px 12px',
                      borderRadius: '18px 18px 18px 6px',
                      background:
                        'linear-gradient(135deg, #833AB4 0%, #5851DB 52%, #405DE6 100%)',
                      fontSize: 13.2,
                      fontWeight: 500,
                      lineHeight: 1.42,
                      color: '#FFFFFF',
                      opacity: m3FollowUp,
                      transform: `translateY(${lerp(12, 0, m3FollowUp).toFixed(1)}px)`,
                    }}
                  >
                    نفس مقاس{' '}
                    <span dir="ltr" style={{ display: 'inline-block', unicodeBidi: 'isolate', fontWeight: 700 }}>
                      L
                    </span>{' '}
                    اللي سألتني عنه الأسبوع الماضي، أأكدلك الحجز والتوصيل لباب البيت بكرا؟

                    {heartPop > 0.01 && (
                      <div
                        style={{
                          position: 'absolute',
                          left: 10,
                          bottom: -11,
                          padding: '2px 7px',
                          borderRadius: 999,
                          backgroundColor: '#18181B',
                          border: '1.5px solid #000000',
                          fontSize: 11.5,
                          transform: `scale(${lerp(0.2, 1, heartPop).toFixed(2)})`,
                        }}
                      >
                        ❤️
                      </div>
                    )}
                  </div>
                )}

                {/* 3.5 Subtle Seen / تمت القراءة Cue */}
                {seenVis > 0.02 && (
                  <div
                    style={{
                      alignSelf: 'flex-end',
                      fontSize: 10.5,
                      fontWeight: 600,
                      color: '#71717A',
                      marginTop: -8,
                      paddingLeft: 4,
                      opacity: seenVis,
                    }}
                  >
                    تمت القراءة
                  </div>
                )}

                {/* 4. Customer Closing Reply with R->L Mouse-Cursor Drag-Selection on "بدي إياها!" */}
                {m4Close > 0.01 && (
                  <div
                    style={{
                      position: 'relative',
                      alignSelf: 'flex-start',
                      maxWidth: '88%',
                      padding: '10px 13px',
                      borderRadius: '18px 18px 6px 18px',
                      backgroundColor: '#262626',
                      fontSize: 13.5,
                      fontWeight: 500,
                      lineHeight: 1.45,
                      color: '#F4F4F5',
                      opacity: m4Close,
                      marginTop: 4,
                      transformOrigin: 'bottom right',
                      transform: `translateY(${lerp(14, 0, m4Close).toFixed(1)}px) scale(${lerp(0.94, 1, m4Close).toFixed(3)})`,
                    }}
                  >
                    <span
                      style={{
                        position: 'relative',
                        display: 'inline-block',
                        padding: '1px 7px',
                        marginLeft: 8,
                        fontWeight: 700,
                        color: biddiDragP > 0.15 ? '#FDE68A' : '#FFFFFF',
                      }}
                    >
                      {/* Clean Figma/AE Vector Selection Box on "بدي إياها!" */}
                      {biddiDragP > 0.01 && (
                        <FigmaSelectionBox
                          progress={biddiDragP}
                          paddingX={4}
                          paddingY={2}
                          cornerSize={5}
                        />
                      )}
                      <span style={{ position: 'relative' }}>بدي إياها!</span>

                      {/* Desktop Pointer Cursor sweeping R->L across "بدي إياها!" */}
                      {biddiCursorVis > 0.02 && (
                        <span
                          aria-hidden="true"
                          style={{
                            position: 'absolute',
                            right: `${lerp(4, 98, biddiDragP).toFixed(1)}%`,
                            top: '72%',
                            opacity: biddiCursorVis,
                            zIndex: 40,
                            pointerEvents: 'none',
                            filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.85))',
                          }}
                        >
                          <svg width="20" height="24" viewBox="0 0 46 56" fill="none">
                            <path
                              d="M4.5 4.2L4.5 43.2L15.4 33.1L23.2 50.4C24.1 52.3 26.4 53.1 28.3 52.2C30.2 51.3 31.1 49.0 30.2 47.1L22.5 30.1L37.4 28.6L4.5 4.2Z"
                              fill="#02040A"
                              stroke="#FFFFFF"
                              strokeWidth="3.2"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      )}
                    </span>
                    أشكرك جداً، ما في أي أسئلة ثانية، يا ريت تأكدلي التوصيل بكرا.
                  </div>
                )}
              </div>
            </div>

            {/* =============================================================== */}
            {/* STRICTLY CONTAINED IN-PHONE MILESTONE CARDS (left: 12, right: 12 = 366px!) */}
            {/* Zero overflow outside iPhone bezel!                             */}
            {/* =============================================================== */}
            {card1Enter > 0.01 && (
              <div
                dir="rtl"
                style={{
                  position: 'absolute',
                  left: 12,
                  right: 12,
                  top: 422,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  pointerEvents: 'none',
                  zIndex: 20,
                  direction: 'rtl',
                  fontFamily: "'IBM Plex Sans Arabic', 'Cairo', sans-serif",
                }}
              >
                {/* Card 1: Arabic RTL Order Booked (Sapphire glint + squash/rebound) */}
                <div
                  style={{
                    opacity: card1Enter,
                    transform: `translate3d(0px, ${lerp(28, 0, card1Enter).toFixed(1)}px, 0px) scaleX(${(lerp(0.94, 1, card1Enter) * (1 + card1Impact * 0.028)).toFixed(3)}) scaleY(${(lerp(0.94, 1, card1Enter) * (1 - card1Impact * 0.035)).toFixed(3)})`,
                  }}
                >
                  <ArabicOrderBookedCard
                    globalTime={globalTime}
                    impactSurge={card1Impact}
                    sheenProgress={clamp01((globalTime - 31.2) / 0.95)}
                    height={76}
                  />
                </div>

                {/* Card 2: التوصيل بكرا لباب البيت (Cyan glint + squash/rebound) */}
                {card2Enter > 0.01 && (
                  <div
                    style={{
                      opacity: card2Enter,
                      transform: `translate3d(0px, ${lerp(28, 0, card2Enter).toFixed(1)}px, 0px) scaleX(${(lerp(0.94, 1, card2Enter) * (1 + card2Impact * 0.028)).toFixed(3)}) scaleY(${(lerp(0.94, 1, card2Enter) * (1 - card2Impact * 0.035)).toFixed(3)})`,
                    }}
                  >
                    <ObsidianGlassCard
                      variant="obsidian"
                      borderRadius={18}
                      padding="0 12px"
                      backdropBlur={18}
                      sheenProgress={clamp01((globalTime - 32.22) / 0.95)}
                      causticTime={globalTime}
                      surge={card2Impact}
                      activeGlow={0.85}
                      overlay={
                        <BorderBeam
                          angleDeg={(globalTime * 118 + 120) % 360}
                          borderRadius={18}
                          borderWidth={1.5}
                          colorFrom="#38BDF8"
                          colorMid="#1D4ED8"
                          colorTo="#00E5FF"
                          opacity={0.8 + card2Impact * 0.2}
                        />
                      }
                      style={{
                        width: '100%',
                        height: 76,
                        display: 'flex',
                        alignItems: 'center',
                        boxShadow: `0 12px 30px rgba(0, 6, 22, 0.9), 0 0 ${Math.round(10 + card2Impact * 22)}px rgba(0, 229, 255, ${(0.16 + card2Impact * 0.44).toFixed(2)})`,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          width: 342,
                          gap: 8,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div
                            style={{
                              width: 42,
                              height: 42,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <img
                              src="/nodes/speed.png.png"
                              alt="التوصيل بكرا لباب البيت"
                              decoding="sync"
                              style={{
                                width: 40,
                                height: 40,
                                objectFit: 'contain',
                                transform: 'scale(1.12)',
                                filter: 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.7))',
                              }}
                            />
                          </div>
                          <div>
                            <div style={{ fontSize: 9.5, fontWeight: 700, color: '#38BDF8' }}>
                              الخطوة 02 · ترتيب الشحن التلقائي
                            </div>
                            <div style={{ fontSize: 15, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2 }}>
                              التوصيل بكرا لباب البيت
                            </div>
                            <div style={{ fontSize: 9.5, fontWeight: 500, color: '#CBD5E1', marginTop: 1 }}>
                              تم إرسال العنوان ومسار المندوب
                            </div>
                          </div>
                        </div>

                        <span
                          style={{
                            padding: '3px 9px',
                            borderRadius: 999,
                            background: 'rgba(0, 229, 255, 0.14)',
                            border: '1px solid rgba(56, 189, 248, 0.65)',
                            fontSize: 10,
                            fontWeight: 700,
                            color: '#BAE6FD',
                            whiteSpace: 'nowrap',
                            flexShrink: 0,
                          }}
                        >
                          مجدول · بكرا
                        </span>
                      </div>
                    </ObsidianGlassCard>
                  </div>
                )}

                {/* Card 3: بيعة مؤكدة · الدفع عند الاستلام (`confirm.png.png`) */}
                {card3Enter > 0.01 && (
                  <div
                    style={{
                      opacity: card3Enter,
                      transform: `translate3d(0px, ${lerp(28, 0, card3Enter).toFixed(1)}px, 0px) scale(${(lerp(0.94, 1, card3Enter) * (1 - card3Impact * 0.025)).toFixed(3)})`,
                    }}
                  >
                    <ObsidianGlassCard
                      variant="emerald"
                      borderRadius={18}
                      padding="0 12px"
                      backdropBlur={18}
                      sheenProgress={clamp01((globalTime - 33.36) / 0.95)}
                      causticTime={globalTime}
                      surge={card3Impact}
                      activeGlow={0.92}
                      overlay={
                        <BorderBeam
                          angleDeg={(globalTime * 130) % 360}
                          borderRadius={18}
                          borderWidth={1.6}
                          colorFrom="#10B981"
                          colorMid="#00E5FF"
                          colorTo="#34D399"
                          opacity={0.86 + card3Impact * 0.14}
                        />
                      }
                      style={{
                        width: '100%',
                        height: 78,
                        display: 'flex',
                        alignItems: 'center',
                        boxShadow: `0 12px 32px rgba(0, 6, 22, 0.92), 0 0 ${Math.round(14 + card3Impact * 26)}px rgba(16, 185, 129, ${(0.22 + card3Impact * 0.46).toFixed(2)})`,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          width: 342,
                          gap: 8,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div
                            style={{
                              width: 42,
                              height: 42,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <img
                              src="/nodes/confirm.png.png"
                              alt="بيعة مؤكدة"
                              decoding="sync"
                              style={{
                                width: 40,
                                height: 40,
                                objectFit: 'contain',
                                transform: 'scale(1.12)',
                                filter: 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.7))',
                              }}
                            />
                          </div>
                          <div>
                            <div style={{ fontSize: 9.5, fontWeight: 700, color: '#6EE7B7' }}>
                              الخطوة 03 · إشعار فوري على تليفونك
                            </div>
                            <div style={{ fontSize: 14.5, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2 }}>
                              بيعة مؤكدة · الدفع عند الاستلام
                            </div>
                            <div style={{ fontSize: 9.5, fontWeight: 500, color: '#A7F3D0', marginTop: 1 }}>
                              هودي أسود أوفر سايز · جاهز للتسليم
                            </div>
                          </div>
                        </div>

                        <span
                          style={{
                            padding: '3px 9px',
                            borderRadius: 999,
                            background: 'rgba(16, 185, 129, 0.22)',
                            border: '1.1px solid rgba(52, 211, 153, 0.85)',
                            fontSize: 10,
                            fontWeight: 700,
                            color: '#6EE7B7',
                            whiteSpace: 'nowrap',
                            flexShrink: 0,
                          }}
                        >
                          ● مكتمل
                        </span>
                      </div>
                    </ObsidianGlassCard>
                  </div>
                )}
              </div>
            )}

            {/* Exclusive CrystalCoreOrb Parabolic Gravity Rebound inside iPhone Screen */}
            {inPhoneOrb && (
              <CrystalCoreOrb
                x={inPhoneOrb.x}
                y={inPhoneOrb.y}
                size={inPhoneOrb.size}
                opacity={inPhoneOrb.op}
                vx={inPhoneOrb.vx}
                vy={inPhoneOrb.vy}
                rotateDeg={globalTime * 190}
                glowIntensity={inPhoneOrb.glow}
                cyanIntensity={inPhoneOrb.cyan}
                squashX={inPhoneOrb.sx}
                squashY={inPhoneOrb.sy}
                motionBlur={inPhoneOrb.blur}
                zIndex={45}
              />
            )}

            {/* Authentic Instagram RTL Bottom Input Pill */}
            <div style={{ padding: '10px 14px 26px', backgroundColor: '#000000' }}>
              <div
                style={{
                  height: 44,
                  borderRadius: 999,
                  backgroundColor: '#18181B',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  padding: '0 6px 0 14px',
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
                      background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Camera size={16} color="#FFFFFF" />
                  </div>
                  <span style={{ fontSize: 13.5, color: '#71717A', fontWeight: 500 }}>
                    مراسلة...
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

      {/* ===================================================================== */}
      {/* FLOATING UNBOXED WHISPERED CLOSER BENEATH IPHONE ("بدون ولا كبسة منك.") */}
      {/* ===================================================================== */}
      {globalTime >= 35.75 && (
        <div
          style={{
            position: 'absolute',
            left: 60,
            right: 60,
            top: 1456,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 35,
          }}
        >
          <ArabicKineticText
            segments={[
              { text: 'بدون', tone: 'primary' },
              { text: 'ولا', tone: 'primary' },
              { text: 'كبسة', tone: 'cyan' },
              { text: 'منك.', tone: 'primary' },
            ]}
            time={globalTime}
            startSec={35.86}
            phraseDuration={1.18}
            fontSize={58}
            fontWeight={700}
            shimmerBoost={1.35}
          />
        </div>
      )}
    </div>
  );
};
