import React, { useMemo } from 'react';
import gsap from 'gsap';
import { useTimeline } from '../engine/TimelineController';
import {
  appleEase,
  clamp,
  clamp01,
  cubicBezier,
  evalCubicBezier2D,
  evalGaussianImpact,
  lerp,
  seededRandom,
  smoothstep,
} from '../engine/math';
import {
  LiquidGlassSvgProvider,
  LiquidGlassCard,
} from '../components/liquid-glass';
import {
  BackgroundBeams,
  BorderBeam,
} from '../components/ui';
import { AuraSapphireNodeGraph } from '../templates/autoaura/AuraSapphireNodeGraph';
import { RefractiveGenericBotCard } from '../templates/autoaura/RefractiveGenericBotCard';
import { VoiceCloserGlassStage } from '../templates/autoaura/VoiceCloserGlassStage';
import { InstagramDMFlowPhone } from '../templates/autoaura/InstagramDMFlowPhone';
import { CrystalCoreOrb } from '../templates/autoaura/CrystalCoreOrb';
import { VOICEOVER_ENVELOPE } from '../assets/voiceoverEnvelope';
import autoAuraLogoUrl from '../assets/autoaura-logo.png';

// After Effects Speed Graph Easing Curves
const expoOut = cubicBezier(0.22, 1, 0.36, 1);
const sCurve = cubicBezier(0.65, 0, 0.35, 1);

interface AudioSyncedReelState {
  // Master 2.5D Perspective Camera Rig
  camScale: number;
  camRotateX: number;
  camRotateY: number;
  camRotateZ: number;
  camX: number;
  camY: number;
  camBlur: number;
  speedStreakIntensity: number;

  // Background volumetric shift (#02040A -> #08142E)
  bgSapphireShift: number;

  // Outlined pointer cursor
  cursorX: number;
  cursorY: number;
  cursorScale: number;
  cursorOpacity: number;
  cursorRotate: number;
  clickRipple: number;

  // Beat 1 (0.00s - 5.58s | F0 - F335): 3D Spatial Hook & Refractive Glass Fracture
  beat1Opacity: number;
  hookGroupFade: number;
  fakeFocus: number;
  botsFocus: number;
  botsBoxDraw: number;
  killFocus: number;
  botCardAppear: number;
  botFracture: number;

  // Beat 2 & 3A (5.58s - 17.42s | F335 - F1045)
  beat2Opacity: number;
  nodeGraphOpacity: number;
  voiceStageOpacity: number;
  siriWaveDraw: number;
  siriWaveAmp: number;

  // Beat 3B (17.42s - 26.92s | F1045 - F1615): In-Phone Pan + Hero Card Glide
  beat3bOpacity: number;
  beat3bExitScale: number;
  phoneAppear: number;
  phoneRecess: number;
  bookedPillAppear: number;
  deliveryPillAppear: number;
  confirmedPillAppear: number;
  confirmedTicker: number;

  // Beat 4 (26.92s - 32.33s | F1615 - F1940): Brand Lockup & CTA
  beat4Opacity: number;
  tracksSweep: number;
  tracksFade: number;
  convergeBloom: number;
  emblemAppear: number;
  emblemSettle: number;
}

function createInitialState(): AudioSyncedReelState {
  return {
    camScale: 1.84,
    camRotateX: 0,
    camRotateY: 0,
    camRotateZ: -1.4,
    camX: 128,
    camY: 165,
    camBlur: 0,
    speedStreakIntensity: 0,

    bgSapphireShift: 0,

    cursorX: 520,
    cursorY: 1080,
    cursorScale: 1,
    cursorOpacity: 0,
    cursorRotate: -5,
    clickRipple: 0,

    beat1Opacity: 1,
    hookGroupFade: 1,
    fakeFocus: 1,
    botsFocus: 0,
    botsBoxDraw: 0,
    killFocus: 0,
    botCardAppear: 0,
    botFracture: 0,

    beat2Opacity: 0,
    nodeGraphOpacity: 1,
    voiceStageOpacity: 0,
    siriWaveDraw: 0,
    siriWaveAmp: 0,

    beat3bOpacity: 0,
    beat3bExitScale: 1,
    phoneAppear: 0,
    phoneRecess: 0,
    bookedPillAppear: 0,
    deliveryPillAppear: 0,
    confirmedPillAppear: 0,
    confirmedTicker: 0,

    beat4Opacity: 0,
    tracksSweep: 0,
    tracksFade: 1,
    convergeBloom: 0,
    emblemAppear: 0,
    emblemSettle: 0,
  };
}

function buildAudioSyncedTimeline(
  s: AudioSyncedReelState
): gsap.core.Timeline {
  const tl = gsap.timeline({
    paused: true,
    defaults: { ease: expoOut },
  });

  // =========================================================================
  // BEAT 1 (0.00s – 5.58s | F0–F335): CLOSER ROTATING HOOK + MACRO GLASS SCAN
  // =========================================================================
  tl.to(s, { bgSapphireShift: 1, duration: 5.2, ease: 'sine.inOut' }, 0);

  // Macro lock on "Fake-sounding" (410, 840) — closer 1.84x with -1.4deg camera roll
  tl.to(
    s,
    {
      camScale: 1.84,
      camX: 128,
      camY: 165,
      camRotateZ: -1.4,
      duration: 0.98,
      ease: 'sine.inOut',
    },
    0
  );

  // Crisp 2D horizontal/diagonal tracking pan onto "bots" (685, 960) with +1.2deg camera tilt
  tl.to(
    s,
    {
      camScale: 1.72,
      camX: -145,
      camY: 0,
      camRotateZ: 1.2,
      fakeFocus: 0.28,
      botsFocus: 1,
      duration: 0.46,
      ease: expoOut,
    },
    1.04
  );
  tl.set(s, { cursorX: 585, cursorY: 902, cursorRotate: -4 }, 1.0);
  tl.to(s, { cursorOpacity: 1, duration: 0.16 }, 1.05);
  tl.to(
    s,
    {
      cursorX: 785,
      cursorY: 1010,
      cursorRotate: 2,
      botsBoxDraw: 1,
      duration: 0.48,
      ease: expoOut,
    },
    1.12
  );

  // Smooth vertical whip-pan down & pull back (1.72 -> 1.38, rotateZ +1.2 -> 0deg) to "kill your sales."
  tl.to(s, { cursorOpacity: 0, duration: 0.18 }, 1.66);
  tl.to(
    s,
    {
      camScale: 1.38,
      camX: 0,
      camY: -165,
      camRotateZ: 0,
      botsFocus: 0.35,
      killFocus: 1,
      duration: 0.56,
      ease: sCurve,
    },
    1.68
  );

  // F195-F335 (3.25s - 5.58s): "Nobody buys from a robot." above 920px Glass Card + smooth L-to-R scan -> F308 Shatter
  tl.to(s, { hookGroupFade: 0, duration: 0.22, ease: 'power2.in' }, 3.12);
  tl.to(
    s,
    {
      camScale: 1.44,
      camX: 115,
      camY: -55,
      duration: 0.34,
      ease: expoOut,
    },
    3.18
  );
  tl.to(s, { botCardAppear: 1, duration: 0.38, ease: expoOut }, 3.2);

  // Smooth unhurried L-to-R macro scan (F200 - F285: closer 1.44 -> 1.36, camX +115 -> -115)
  tl.to(
    s,
    {
      camScale: 1.36,
      camX: -115,
      camY: -55,
      duration: 1.42,
      ease: sCurve,
    },
    3.33
  );

  // Pull back smoothly (1.18 -> 1.02, F285 - F305)
  tl.to(
    s,
    {
      camScale: 1.02,
      camX: 0,
      camY: 20,
      duration: 0.34,
      ease: sCurve,
    },
    4.75
  );

  // Cursor glides cleanly onto capsule-free Reject trigger & clicks right at F308 (5.13s)
  tl.set(s, { cursorX: 660, cursorY: 1255, cursorRotate: -4 }, 4.55);
  tl.to(s, { cursorOpacity: 1, duration: 0.16 }, 4.56);
  tl.to(
    s,
    {
      cursorX: 910,
      cursorY: 1135,
      cursorRotate: 0,
      duration: 0.44,
      ease: expoOut,
    },
    4.6
  );
  tl.to(s, { cursorScale: 0.82, duration: 0.06, ease: 'power2.in' }, 5.07);
  tl.to(s, { cursorScale: 1, duration: 0.14, ease: expoOut }, 5.13);
  tl.to(s, { clickRipple: 1, duration: 0.36, ease: expoOut }, 5.13);
  tl.to(s, { botFracture: 1, duration: 0.44, ease: sCurve }, 5.13);
  tl.to(s, { cursorOpacity: 0, duration: 0.16 }, 5.34);

  // Crisp transition into Beat 2 (light streaks, zero muddy 1s dead hold)
  tl.to(
    s,
    {
      camScale: 1.36,
      speedStreakIntensity: 0.85,
      duration: 0.24,
      ease: 'power2.in',
    },
    5.34
  );
  tl.to(s, { beat1Opacity: 0, duration: 0.2, ease: 'power2.in' }, 5.38);

  // =========================================================================
  // BEAT 2 (5.58s – 11.88s | F335–F713): FULL-GRAPH REACTOR SPIN-UP & CABLES
  // =========================================================================
  // Full node graph centered (1.08 -> 1.24, camX 0 -> -40, camY +190) so BOTH channels & AI Core stay 100% visible
  tl.set(
    s,
    {
      camScale: 1.08,
      camX: 0,
      camY: 190,
      camRotateX: 0,
      camRotateY: 0,
      camRotateZ: 0,
      camBlur: 0,
      nodeGraphOpacity: 1,
      voiceStageOpacity: 0,
    },
    5.52
  );
  tl.to(s, { beat2Opacity: 1, duration: 0.28, ease: 'power2.out' }, 5.56);
  tl.to(
    s,
    { camBlur: 0, speedStreakIntensity: 0, duration: 0.34, ease: 'power2.out' },
    5.58
  );

  // Full-graph push-in (1.08 -> 1.24, camX 0 -> -40, camY 190) while Orb spins inside visible Aura Flash V5
  tl.to(
    s,
    {
      camScale: 1.24,
      camX: -40,
      camY: 190,
      duration: 3.0,
      ease: sCurve,
    },
    5.58
  );
  // Smooth channel sweep (8.58s - 11.15s: 1.24 -> 1.48, camX -40 -> +20) keeping left channel cards 100% unclipped
  tl.to(
    s,
    {
      camScale: 1.48,
      camX: 20,
      camY: 190,
      duration: 2.57,
      ease: sCurve,
    },
    8.58
  );

  // Smooth forward portal dive straight into Aura Flash V5 core (1.48 -> 2.75, 8-frame dissolve into Beat 3A)
  tl.to(s, { speedStreakIntensity: 0.42, duration: 0.24 }, 11.15);
  tl.to(s, { speedStreakIntensity: 0, duration: 0.24 }, 11.58);
  tl.to(
    s,
    {
      camScale: 2.75,
      camX: -444,
      camY: 609,
      camBlur: 0,
      duration: 0.73,
      ease: sCurve,
    },
    11.15
  );
  tl.to(s, { nodeGraphOpacity: 0, duration: 0.13, ease: 'power2.inOut' }, 11.75);

  // =========================================================================
  // BEAT 3A (11.78s – 17.42s | F707–F1045): CLOSER VOICE STAGE & MIC-DASH EXIT
  // =========================================================================
  tl.set(
    s,
    {
      camScale: 1.22,
      camX: 42,
      camY: 42,
      camRotateZ: -0.35,
      speedStreakIntensity: 0,
    },
    11.78
  );
  tl.to(s, { voiceStageOpacity: 1, duration: 0.22, ease: 'power2.out' }, 11.78);
  tl.to(
    s,
    {
      camScale: 1.28,
      camX: 20,
      camY: 48,
      camRotateZ: -0.18,
      duration: 1.15,
      ease: sCurve,
    },
    11.88
  );
  tl.to(s, { siriWaveDraw: 1, duration: 0.65, ease: expoOut }, 12.1);
  tl.to(s, { siriWaveAmp: 1, duration: 0.85, ease: expoOut }, 12.3);

  // Silky left-to-right tracking sweep across Voice Closer console (1.28 -> 1.24, camX +20 -> -42, rotateZ -0.18 -> +0.35deg)
  tl.to(
    s,
    {
      camScale: 1.24,
      camX: -42,
      camY: 42,
      camRotateZ: 0.35,
      duration: 2.4,
      ease: sCurve,
    },
    13.03
  );

  // Smooth settle for Mic-Circle Dash Exit & Beat 3B handoff (1.24 -> 1.20, rotateZ 0deg)
  tl.to(
    s,
    {
      camScale: 1.20,
      camX: 0,
      camY: 18,
      camRotateZ: 0,
      duration: 1.85,
      ease: sCurve,
    },
    15.43
  );

  // Clean GPU transition into Beat 3B (zero full-rig blur over backdrop-filter)
  tl.to(
    s,
    { speedStreakIntensity: 0.8, duration: 0.24, ease: 'power2.in' },
    17.16
  );
  tl.to(s, { beat2Opacity: 0, duration: 0.24, ease: 'power2.in' }, 17.18);

  // =========================================================================
  // BEAT 3B (17.42s – 26.92s | F1045–F1615): ESTABLISHING ZOOM -> IG DM PAN
  // =========================================================================
  // 1. Establishing Zoom (0.94 -> 1.04) so "The second they say 'I want it'" fits 100% unclipped (F1045 - F1105)
  tl.set(
    s,
    {
      camScale: 0.94,
      camX: 0,
      camY: 145,
      camRotateX: 0,
      camRotateY: 0,
      camRotateZ: 0,
      phoneRecess: 0,
    },
    17.38
  );
  tl.to(s, { beat3bOpacity: 1, duration: 0.28, ease: 'power2.out' }, 17.42);
  tl.to(
    s,
    { camBlur: 0, speedStreakIntensity: 0, duration: 0.28, ease: 'power2.out' },
    17.44
  );
  tl.to(s, { phoneAppear: 1, duration: 0.45, ease: expoOut }, 17.42);
  tl.to(
    s,
    {
      camScale: 1.04,
      camY: 130,
      duration: 0.85,
      ease: expoOut,
    },
    17.42
  );

  // Smooth zoom-in & pan downward inside IG DM thread (F1105 - F1195 -> 18.42s - 19.92s)
  tl.to(
    s,
    {
      camScale: 1.78,
      camY: 225,
      duration: 1.05,
      ease: sCurve,
    },
    18.38
  );
  // Pan downward to buyer ❤️ + "oh perfect, lock it in for me! cod works right?" + Deal-Close Micro-Punch (1.78 -> 1.88)
  tl.to(
    s,
    {
      camScale: 1.78,
      camY: 75,
      duration: 0.75,
      ease: sCurve,
    },
    19.85
  );
  tl.to(
    s,
    {
      camScale: 1.88,
      camY: 64,
      duration: 0.42,
      ease: expoOut,
    },
    20.42
  );
  tl.to(
    s,
    {
      camScale: 1.78,
      camY: 72,
      duration: 0.55,
      ease: sCurve,
    },
    21.25
  );

  // 2. F1318 - F1615: Slow, luxurious AE Speed-Graph camera tracking In-Phone Stacked Milestone Cards
  tl.to(
    s,
    {
      camScale: 1.48,
      camX: 0,
      camY: -120,
      camRotateZ: 0,
      duration: 0.82,
      ease: appleEase,
    },
    21.95
  );
  tl.to(
    s,
    {
      camScale: 1.42,
      camX: 0,
      camY: -165,
      duration: 1.1,
      ease: sCurve,
    },
    22.85
  );
  tl.to(
    s,
    {
      camScale: 1.38,
      camX: 0,
      camY: -220,
      duration: 0.9,
      ease: sCurve,
    },
    23.95
  );
  // Pull back smoothly (1.38 -> 1.00, sCurve) centering "Without touching a single key." directly under phone
  tl.to(
    s,
    {
      camScale: 1.0,
      camX: 0,
      camY: -55,
      duration: 1.35,
      ease: sCurve,
    },
    25.15
  );

  // Lag-Free Exit (F1603 - F1615): 12-frame GPU-composited Z-pull + dissolve
  tl.to(
    s,
    {
      beat3bExitScale: 0.86,
      beat3bOpacity: 0,
      duration: 0.2,
      ease: 'power2.inOut',
    },
    26.71
  );

  // =========================================================================
  // BEAT 4 (26.92s – 32.33s | F1615–F1940): ORB ASSEMBLY + 360° SPIN + CTA PUNCH-IN
  // =========================================================================
  tl.set(
    s,
    {
      camScale: 1.0,
      camX: 0,
      camY: 14,
      camRotateX: 0,
      camRotateY: 0,
      camRotateZ: 0,
      camBlur: 0,
      speedStreakIntensity: 0,
    },
    26.79
  );
  tl.to(s, { beat4Opacity: 1, duration: 0.2, ease: 'power2.out' }, 26.8);

  // Micro breathe before F1715 (28.58s) CTA Punch-In -> Speed-Graph 1.00 -> 1.15
  tl.to(
    s,
    {
      camScale: 1.15,
      camY: 6,
      duration: 0.62,
      ease: appleEase,
    },
    28.58
  );
  tl.to(
    s,
    {
      camScale: 1.18,
      camY: -4,
      duration: 3.1,
      ease: 'sine.inOut',
    },
    29.22
  );

  tl.to(s, { convergeBloom: 1, duration: 0.52, ease: 'power2.out' }, 26.82);
  tl.to(s, { convergeBloom: 0.72, duration: 1.1, ease: 'sine.out' }, 27.83);

  tl.to(s, { emblemAppear: 1, duration: 0.42, ease: appleEase }, 26.8);
  tl.to(s, { emblemSettle: 1, duration: 0.65, ease: appleEase }, 27.83);

  tl.set({}, {}, 32.333);
  return tl;
}

// ============================================================================
// METALLIC BASELINE-MASKED KINETIC TYPOGRAPHY (`white-space: nowrap` ENFORCED)
// ============================================================================

type MetallicTone = 'silver' | 'cyan' | 'amber' | 'emerald';

const TONE_GRADIENTS: Record<MetallicTone, string> = {
  silver: 'linear-gradient(180deg, #FFFFFF 0%, #E2E8F0 66%, #94A3B8 100%)',
  cyan: 'linear-gradient(180deg, #F0F9FF 0%, #BAE6FD 58%, #38BDF8 100%)',
  amber: 'linear-gradient(180deg, #FFFBEB 0%, #FDE68A 58%, #F59E0B 100%)',
  emerald: 'linear-gradient(180deg, #ECFDF5 0%, #A7F3D0 58%, #10B981 100%)',
};

interface MaskedSegment {
  text: string;
  tone?: MetallicTone;
}

interface MaskedKineticLineProps {
  segments: MaskedSegment[];
  time: number;
  startSec: number;
  endSec?: number;
  fontSize: number;
  fontWeight?: number;
  charStagger?: number;
  charDuration?: number;
  /** Dynamic vocal-duration reveal target (1.00s - 1.85s for full phrases) */
  phraseDuration?: number;
  letterSpacing?: string;
  allowWrap?: boolean;
}

const MaskedKineticLine: React.FC<MaskedKineticLineProps> = ({
  segments,
  time,
  startSec,
  endSec,
  fontSize,
  fontWeight = 700,
  charStagger,
  charDuration,
  phraseDuration = 1.25,
  letterSpacing = '-0.03em',
  allowWrap = false,
}) => {
  if (time < startSec - 0.02) return null;
  if (endSec !== undefined && time > endSec + 0.34) return null;

  const exitProgress =
    endSec !== undefined ? clamp01((time - endSec) / 0.24) : 0;
  const exitEased = appleEase(exitProgress);

  const totalChars = Math.max(
    1,
    segments.reduce((acc, s) => acc + s.text.replace(/ /g, '').length, 0)
  );
  const clampedPhrase = clamp(phraseDuration, 0.55, 2.2);
  const resolvedCharDur = charDuration ?? clamp(clampedPhrase * 0.42, 0.36, 0.56);
  const resolvedStagger =
    charStagger ??
    (totalChars > 1
      ? Math.max(0.015, (clampedPhrase - resolvedCharDur) / (totalChars - 1))
      : 0);

  // Internal color-matched specular sweep across settled characters (zero outer halo)
  const shimmerCenter = lerp(
    -0.25,
    1.25,
    clamp01((time - (startSec + clampedPhrase * 0.58)) / 0.85)
  );

  let globalCharIdx = 0;

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexWrap: allowWrap ? 'wrap' : 'nowrap',
        justifyContent: 'center',
        alignItems: 'baseline',
        fontSize,
        fontWeight,
        letterSpacing,
        lineHeight: 1.08,
        textAlign: 'center',
      }}
    >
      {segments.map((seg, sIdx) => {
        const words = seg.text.split(' ');
        const grad = TONE_GRADIENTS[seg.tone ?? 'silver'];

        return (
          <React.Fragment key={sIdx}>
            {words.map((word, wIdx) => {
              const chars = Array.from(word);
              const needsSpace = !(
                sIdx === segments.length - 1 && wIdx === words.length - 1
              );

              return (
                <span
                  key={`${sIdx}-${wIdx}`}
                  style={{
                    display: 'inline-flex',
                    flexWrap: 'nowrap',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    overflow: 'hidden',
                    paddingTop: '0.14em',
                    paddingBottom: '0.16em',
                    marginRight: needsSpace ? '0.26em' : 0,
                  }}
                >
                  {chars.map((ch, cIdx) => {
                    const idx = globalCharIdx++;
                    const charElapsed = time - (startSec + idx * resolvedStagger);
                    const rawT = clamp01(charElapsed / resolvedCharDur);
                    const enterP = appleEase(rawT);
                    // True AE Character Motion Curve: +28px -> -4px spring overshoot -> 0px settle
                    const overshoot = -4.5 * Math.sin(Math.pow(rawT, 1.35) * Math.PI);
                    const yPx = lerp(28, 0, enterP) + overshoot - exitEased * 30;
                    const blurPx = (1 - enterP) * 6 + exitEased * 4;
                    const alpha = enterP * (1 - exitEased);
                    const charRatio = totalChars > 1 ? idx / (totalChars - 1) : 0.5;
                    const specProx = Math.max(0, 1 - Math.abs(charRatio - shimmerCenter) / 0.28);
                    const specOn = enterP > 0.7 && specProx > 0.02;
                    const charBg = specOn
                      ? seg.tone === 'amber'
                        ? `linear-gradient(115deg, #FBBF24 0%, #FFFFFF ${Math.round(50 + specProx * 18)}%, #F59E0B 100%)`
                        : seg.tone === 'emerald'
                          ? `linear-gradient(115deg, #10B981 0%, #FFFFFF ${Math.round(50 + specProx * 18)}%, #34D399 100%)`
                          : `linear-gradient(115deg, #FFFFFF 0%, #38BDF8 ${Math.round(45 + specProx * 22)}%, #E2E8F0 100%)`
                      : grad;

                    return (
                      <span
                        key={cIdx}
                        style={{
                          display: 'inline-block',
                          whiteSpace: 'pre',
                          transform: `translate3d(0, ${yPx.toFixed(2)}px, 0)`,
                          opacity: alpha,
                          filter: blurPx > 0.12 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
                          backgroundImage: charBg,
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          backgroundClip: 'text',
                        }}
                      >
                        {ch}
                      </span>
                    );
                  })}
                </span>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ============================================================================
// VOLUMETRIC DUST, WHIP-PAN LIGHT-STREAK SPEED LINES & SIRI SPECTRUM WAVE
// ============================================================================

const VolumetricDustLayer: React.FC<{ time: number }> = ({ time }) => {
  const motes = useMemo(() => {
    const rand = seededRandom(7731);
    return Array.from({ length: 38 }, (_, i) => ({
      id: i,
      x: rand() * 1160 - 40,
      y: rand() * 2040 - 60,
      size: 2.2 + rand() * 4.2,
      speedX: (rand() - 0.5) * 14,
      speedY: -8 - rand() * 18,
      phase: rand() * Math.PI * 2,
      alpha: 0.16 + rand() * 0.38,
      isCyan: rand() > 0.35,
    }));
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        transform: 'translateZ(-220px) scale(1.2)',
        pointerEvents: 'none',
      }}
    >
      {motes.map((m) => {
        const px = (m.x + time * m.speedX + 1200) % 1160;
        const py = (m.y + time * m.speedY + 2100) % 2040;
        const twinkle = 0.6 + 0.4 * Math.sin(time * 2.1 + m.phase);
        return (
          <div
            key={m.id}
            style={{
              position: 'absolute',
              left: px,
              top: py,
              width: m.size,
              height: m.size,
              borderRadius: '50%',
              backgroundColor: m.isCyan ? '#38BDF8' : '#93C5FD',
              opacity: m.alpha * twinkle,
              boxShadow: `0 0 ${Math.round(m.size * 3)}px ${m.isCyan ? '#22D3EE' : '#3B82F6'}`,
            }}
          />
        );
      })}
    </div>
  );
};

const WhipSpeedLines: React.FC<{ intensity: number }> = ({ intensity }) => {
  if (intensity <= 0.02) return null;
  const streaks = [
    { y: 310, w: 420, x: 180, c: '#38BDF8' },
    { y: 640, w: 560, x: 420, c: '#00E5FF' },
    { y: 980, w: 620, x: 120, c: '#2563EB' },
    { y: 1290, w: 480, x: 460, c: '#00E5FF' },
    { y: 1580, w: 510, x: 240, c: '#38BDF8' },
  ];

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        opacity: intensity * 0.52,
        pointerEvents: 'none',
        zIndex: 102,
      }}
    >
      {streaks.map((st, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            left: st.x,
            top: st.y,
            width: st.w,
            height: 2,
            borderRadius: 99,
            background: `linear-gradient(90deg, transparent 0%, ${st.c} 50%, transparent 100%)`,
            filter: 'blur(1.5px)',
          }}
        />
      ))}
    </div>
  );
};

const SiriSpectrumWave: React.FC<{
  time: number;
  lineDraw: number;
  amplitude: number;
  voiceEnergy: number;
}> = ({ time, lineDraw, amplitude, voiceEnergy }) => {
  if (lineDraw <= 0.002) return null;

  const width = 940;
  const height = 180;
  const cy = height / 2;
  const samples = 72;
  const liveAmp = amplitude * (0.45 + voiceEnergy * 0.95);

  const buildWavePath = (
    freq: number,
    speed: number,
    phaseOffset: number,
    maxAmp: number,
    harmonicFreq: number
  ) => {
    const pts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const x = u * width;
      const norm = (u - 0.5) * 2;
      const envelope = Math.pow(Math.max(0, 1 - norm * norm), 2.1);
      const yWave =
        Math.sin(u * freq + time * speed + phaseOffset) * 0.72 +
        Math.sin(u * harmonicFreq - time * (speed * 0.65) + phaseOffset * 1.6) *
          0.28;
      const y = cy + yWave * maxAmp * liveAmp * envelope;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const buildRibbon = (
    freq: number,
    speed: number,
    phaseOffset: number,
    maxAmp: number,
    harmonicFreq: number
  ) => {
    const top = buildWavePath(freq, speed, phaseOffset, maxAmp, harmonicFreq);
    const bot: string[] = [];
    for (let i = samples; i >= 0; i--) {
      const u = i / samples;
      const x = u * width;
      const norm = (u - 0.5) * 2;
      const envelope = Math.pow(Math.max(0, 1 - norm * norm), 2.1);
      const yWave =
        Math.sin(u * freq + time * speed + phaseOffset + 0.55) * 0.5 +
        Math.cos(u * harmonicFreq - time * (speed * 0.5) + phaseOffset) * 0.25;
      const y = cy - yWave * (maxAmp * 0.65) * liveAmp * envelope;
      bot.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return `${top} ${bot.join(' ')} Z`;
  };

  const layers = [
    { id: 'cyan', a: '#00E5FF', b: '#1D4ED8', f: 8.5, sp: 3.4, ph: 0.0, amp: 60, hf: 14.0 },
    { id: 'sapphire', a: '#2563EB', b: '#38BDF8', f: 7.2, sp: -2.9, ph: 1.6, amp: 52, hf: 12.2 },
    { id: 'ice', a: '#BAE6FD', b: '#0EA5E9', f: 9.6, sp: 2.6, ph: 3.1, amp: 44, hf: 15.5 },
    { id: 'emerald', a: '#10B981', b: '#00E5FF', f: 6.4, sp: 3.9, ph: 4.5, amp: 40, hf: 11.4 },
  ];

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        transform: `scaleX(${lineDraw})`,
        opacity: clamp01(lineDraw * 1.35),
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: '12%',
          right: '12%',
          top: '28%',
          bottom: '28%',
          background:
            'linear-gradient(90deg, transparent 0%, rgba(34,211,238,0.28) 25%, rgba(29,78,216,0.3) 50%, rgba(16,185,129,0.28) 75%, transparent 100%)',
          filter: 'blur(30px)',
          opacity: 0.45 + liveAmp * 0.45,
          pointerEvents: 'none',
        }}
      />
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ overflow: 'visible' }}
      >
        <defs>
          {layers.map((l) => (
            <linearGradient
              key={l.id}
              id={`siri-v5-${l.id}`}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1={cy}
              x2={width}
              y2={cy}
            >
              <stop offset="0%" stopColor={l.a} stopOpacity="0" />
              <stop offset="22%" stopColor={l.a} stopOpacity="0.92" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="78%" stopColor={l.b} stopOpacity="0.92" />
              <stop offset="100%" stopColor={l.b} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>

        <g style={{ filter: 'blur(5px)', mixBlendMode: 'screen' }}>
          {layers.map((l) => (
            <path
              key={`f-${l.id}`}
              d={buildRibbon(l.f, l.sp, l.ph, l.amp, l.hf)}
              fill={`url(#siri-v5-${l.id})`}
              opacity={0.38 * amplitude}
            />
          ))}
        </g>

        <g style={{ mixBlendMode: 'screen' }}>
          {layers.map((l) => (
            <path
              key={`s-${l.id}`}
              d={buildWavePath(l.f, l.sp, l.ph, l.amp, l.hf)}
              fill="none"
              stroke={`url(#siri-v5-${l.id})`}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          ))}
        </g>

        <line
          x1={24}
          y1={cy}
          x2={width - 24}
          y2={cy}
          stroke="url(#siri-v5-cyan)"
          strokeWidth={lerp(2.0, 1.2, amplitude)}
          opacity={lerp(0.95, 0.65, amplitude)}
        />
      </svg>
    </div>
  );
};

// ============================================================================
// MAIN COMPOSITION: AUTOAURA KINETIC REEL (1,940 FRAMES @ 60FPS)
// ============================================================================

export const AutoAuraKineticReel: React.FC = () => {
  const { frame, time } = useTimeline();

  const { state, timeline } = useMemo(() => {
    const initial = createInitialState();
    const master = buildAudioSyncedTimeline(initial);
    return { state: initial, timeline: master };
  }, []);

  timeline.seek(time, false);
  const s = state;

  const audioAmp =
    VOICEOVER_ENVELOPE[
      Math.min(VOICEOVER_ENVELOPE.length - 1, Math.max(0, frame))
    ] ?? 0;

  const bgStyle = `radial-gradient(circle at 50% ${lerp(36, 48, s.bgSapphireShift).toFixed(1)}%, rgba(8, 20, 46, ${(0.45 + s.bgSapphireShift * 0.55).toFixed(2)}) 0%, #02040A 78%)`;

  const emeraldEnv =
    smoothstep(13.2, 15.0, time) * (1 - smoothstep(21.5, 22.1, time));
  const amberEnv =
    time < 5.6 ? 0.68 : time >= 21.8 && time < 26.9 ? 0.08 : time > 27.0 ? 0.38 : 0.2;

  const glintPos = 35 - s.camX * 0.04 + Math.sin(time * 0.85) * 12;
  const botsBoxW = Math.max(8, lerp(8, 200, s.botsBoxDraw));
  const botsBoxH = Math.max(8, lerp(8, 108, s.botsBoxDraw));

  // Smooth velocity-coupled camera roll (zero preserve-3d backdrop-filter tile invalidation)
  const bankRotateZ = clamp(s.camRotateZ - s.camX * 0.0008, -1.6, 1.6);

  // After Effects Rack-Focus Depth-of-Field on backdrop during macro camera locks
  const rackBeat1 = smoothstep(0.05, 0.35, time) * (1 - smoothstep(2.9, 3.25, time));
  const rackBeat3a = smoothstep(12.6, 13.0, time) * (1 - smoothstep(15.0, 15.45, time));
  const rackBeat3b = smoothstep(22.0, 22.35, time) * (1 - smoothstep(25.0, 25.4, time));
  const rackFocusBlur = clamp(Math.max(rackBeat1 * 2.0, rackBeat3a * 2.2, rackBeat3b * 2.0), 0, 2.2);

  // Beat 1B exit Crystal Core Orb trajectory (F308 - F338 | 5.13s - 5.63s)
  const beat1OrbU = clamp01((time - 5.13) / 0.48);
  const beat1OrbActive = time >= 5.13 && time <= 5.64;
  const beat1OrbPt = beat1OrbActive
    ? evalCubicBezier2D([810, 1135], [900, 960], [1020, 760], [1110, 560], appleEase(beat1OrbU))
    : null;

  return (
    <LiquidGlassSvgProvider>
      <div
        style={{
          position: 'relative',
          width: 1080,
          height: 1920,
          background: bgStyle,
          backgroundColor: '#02040A',
          overflow: 'hidden',
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
          color: '#FFFFFF',
        }}
      >
        {/* Pre-decode all 11 production PNG assets on Frame 0 */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            width: 1,
            height: 1,
            opacity: 0.001,
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          <img src={autoAuraLogoUrl} alt="" decoding="sync" loading="eager" />
          <img src="/nodes/logo-core-orb.png" alt="" decoding="sync" loading="eager" />
          <img src="/nodes/logo-petals-only.png" alt="" decoding="sync" loading="eager" />
          <img src="/nodes/ai-node.png" alt="" decoding="sync" loading="eager" />
          <img src="/nodes/insta-node.png" alt="" decoding="sync" loading="eager" />
          <img src="/nodes/messenger-node.png" alt="" decoding="sync" loading="eager" />
          <img src="/nodes/whatsapp-node.png" alt="" decoding="sync" loading="eager" />
          <img src="/nodes/generic-bot-icon.png.png" alt="" decoding="sync" loading="eager" />
          <img src="/nodes/order-booked-card.png.png" alt="" decoding="sync" loading="eager" />
          <img src="/nodes/speed.png.png" alt="" decoding="sync" loading="eager" />
          <img src="/nodes/confirm.png.png" alt="" decoding="sync" loading="eager" />
        </div>

        {/* ================================================================= */}
        {/* TRUE MULTI-PLANE PARALLAX BACKDROP (0.35x shift + 0.45x scale)    */}
        {/* ================================================================= */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: '540px 960px',
            transform: `translate3d(${(s.camX * 0.35).toFixed(1)}px, ${(s.camY * 0.35).toFixed(1)}px, 0px) scale(${(1.14 + (s.camScale - 1) * 0.45).toFixed(4)})`,
            filter: rackFocusBlur > 0.1 ? `blur(${rackFocusBlur.toFixed(2)}px)` : 'none',
            backfaceVisibility: 'hidden',
            willChange: 'transform',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          <VolumetricDustLayer time={time} />
          <BackgroundBeams
            time={time}
            sapphireIntensity={1}
            amberIntensity={amberEnv}
            emeraldIntensity={emeraldEnv}
            showDotGrid
            camX={s.camX}
            camY={s.camY}
            camScale={s.camScale}
          />
        </div>

        {/* ================================================================= */}
        {/* MASTER CAMERA RIG (Isolated Compositor Plane — Zero Tile Flicker) */}
        {/* ================================================================= */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            isolation: 'isolate',
            backfaceVisibility: 'hidden',
            transformStyle: 'flat',
            willChange: 'transform',
            transformOrigin: '540px 960px',
            transform: `translate3d(${s.camX.toFixed(1)}px, ${s.camY.toFixed(1)}px, 0px) rotateZ(${bankRotateZ.toFixed(2)}deg) scale(${s.camScale.toFixed(4)})`,
            zIndex: 2,
          }}
        >

          {/* =============================================================== */}
          {/* BEAT 1 (0.00s – 5.58s): 3D SPATIAL HOOK + REFRACTIVE GLASS CARD */}
          {/* =============================================================== */}
          {s.beat1Opacity > 0.002 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                isolation: 'isolate',
                opacity: s.beat1Opacity,
              }}
            >
              {s.hookGroupFade > 0.01 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    opacity: s.hookGroupFade,
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: 410,
                      top: 840,
                      transform: 'translate3d(-50%, -50%, 0px)',
                      opacity: lerp(0.45, 1, s.fakeFocus),
                      filter:
                        s.fakeFocus < 0.9
                          ? `blur(${((1 - s.fakeFocus) * 3.5).toFixed(2)}px)`
                          : 'none',
                    }}
                  >
                    <MaskedKineticLine
                      segments={[{ text: 'Fake-sounding', tone: 'silver' }]}
                      time={time}
                      startSec={0.05}
                      phraseDuration={1.0}
                      fontSize={48}
                      fontWeight={700}
                    />
                  </div>

                  <div
                    style={{
                      position: 'absolute',
                      left: 685,
                      top: 960,
                      transform: 'translate3d(-50%, -50%, 0px)',
                      opacity: lerp(0.45, 1, s.botsFocus),
                      filter:
                        s.botsFocus < 0.85 && s.botsFocus > 0.05
                          ? `blur(${((1 - s.botsFocus) * 3.0).toFixed(2)}px)`
                          : 'none',
                    }}
                  >
                    <MaskedKineticLine
                      segments={[{ text: 'bots', tone: 'amber' }]}
                      time={time}
                      startSec={1.05}
                      phraseDuration={0.6}
                      fontSize={64}
                      fontWeight={800}
                    />
                  </div>

                  {s.botsBoxDraw > 0.01 && (
                    <div
                      style={{
                        position: 'absolute',
                        left: 585,
                        top: 902,
                        width: botsBoxW,
                        height: botsBoxH,
                        border: '1.8px dashed rgba(245, 158, 11, 0.88)',
                        backgroundColor: 'rgba(245, 158, 11, 0.08)',
                        pointerEvents: 'none',
                      }}
                    >
                      {[
                        { left: -4, top: -4 },
                        { right: -4, top: -4 },
                        { left: -4, bottom: -4 },
                        { right: -4, bottom: -4 },
                      ].map((pos, idx) => (
                        <div
                          key={idx}
                          style={{
                            position: 'absolute',
                            width: 8,
                            height: 8,
                            backgroundColor: '#FDE68A',
                            boxShadow: '0 0 8px rgba(245, 158, 11, 0.8)',
                            ...pos,
                          }}
                        />
                      ))}
                    </div>
                  )}

                  <div
                    style={{
                      position: 'absolute',
                      left: 540,
                      top: 1125,
                      transform: 'translate3d(-50%, -50%, 0px)',
                      opacity: s.killFocus,
                    }}
                  >
                    <MaskedKineticLine
                      segments={[{ text: 'kill your sales.', tone: 'amber' }]}
                      time={time}
                      startSec={1.7}
                      phraseDuration={1.4}
                      fontSize={60}
                      fontWeight={700}
                    />
                  </div>
                </div>
              )}

              {/* "Nobody buys from a robot." revealed cleanly above 920px Glass Card (F200-F255) */}
              <div
                style={{
                  position: 'absolute',
                  left: 60,
                  right: 60,
                  top: 760,
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <MaskedKineticLine
                  segments={[
                    { text: 'Nobody buys from a', tone: 'silver' },
                    { text: 'robot.', tone: 'amber' },
                  ]}
                  time={time}
                  startSec={3.3}
                  endSec={5.42}
                  phraseDuration={1.55}
                  fontSize={52}
                  fontWeight={700}
                  allowWrap
                />
              </div>

              {/* Enlarged 920px Refractive Apple Liquid Glass Generic Bot Card + Shard Fracture */}
              <RefractiveGenericBotCard
                time={time}
                appear={s.botCardAppear}
                fracture={s.botFracture}
                rejectActive={s.clickRipple > 0}
              />

              {/* Crystal Core Orb bursting from shattering glass shards at F308-F338 */}
              {beat1OrbPt && (
                <CrystalCoreOrb
                  x={beat1OrbPt.x}
                  y={beat1OrbPt.y}
                  size={lerp(36, 56, beat1OrbU)}
                  opacity={smoothstep(0.0, 0.16, beat1OrbU) * (1 - smoothstep(0.75, 1.0, beat1OrbU))}
                  vx={beat1OrbPt.dx * 0.14}
                  vy={beat1OrbPt.dy * 0.14}
                  rotateDeg={beat1OrbU * 240}
                  glowIntensity={1.0}
                  zIndex={80}
                />
              )}
            </div>
          )}

          {/* =============================================================== */}
          {/* BEAT 2 & 3A (5.58s – 17.42s): NODE GRAPH -> VOICE CLOSER STAGE  */}
          {/* =============================================================== */}
          {s.beat2Opacity > 0.002 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                isolation: 'isolate',
                opacity: s.beat2Opacity,
              }}
            >
              {/* BEAT 2 (5.58s - 11.90s): Channel Ingestion Node Graph */}
              {s.nodeGraphOpacity > 0.005 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    isolation: 'isolate',
                    opacity: s.nodeGraphOpacity,
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: 255,
                      top: 470,
                      width: 900,
                      height: 620,
                      zIndex: 12,
                    }}
                  >
                    <AuraSapphireNodeGraph
                      globalTime={time}
                      audioAmplitude={audioAmp}
                      graphElapsed={Math.max(0, time - 5.58)}
                    />
                  </div>

                  {/* World-Space Typography dead-centered above the entire Channel + AI node graph */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 540,
                      top: 385,
                      width: 680,
                      transform: 'translate3d(-50%, -50%, 0px)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      pointerEvents: 'none',
                      zIndex: 20,
                    }}
                  >
                    <MaskedKineticLine
                      segments={[
                        { text: 'So watch how', tone: 'silver' },
                        { text: 'this works.', tone: 'cyan' },
                      ]}
                      time={time}
                      startSec={5.78}
                      endSec={7.08}
                      phraseDuration={1.08}
                      fontSize={36}
                    />
                  </div>

                  <div
                    style={{
                      position: 'absolute',
                      left: 540,
                      top: 385,
                      width: 680,
                      transform: 'translate3d(-50%, -50%, 0px)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                      pointerEvents: 'none',
                      zIndex: 20,
                    }}
                  >
                    <MaskedKineticLine
                      segments={[{ text: 'Every message on', tone: 'silver' }]}
                      time={time}
                      startSec={7.25}
                      endSec={11.15}
                      phraseDuration={1.35}
                      fontSize={26}
                      fontWeight={600}
                    />
                    <MaskedKineticLine
                      segments={[
                        { text: 'Instagram,', tone: time >= 8.85 ? 'cyan' : 'silver' },
                        { text: 'WhatsApp,', tone: time >= 9.75 ? 'emerald' : 'silver' },
                        { text: 'or Messenger', tone: time >= 10.45 ? 'cyan' : 'silver' },
                      ]}
                      time={time}
                      startSec={8.65}
                      endSec={11.18}
                      phraseDuration={1.85}
                      fontSize={25}
                      allowWrap
                    />
                  </div>
                </div>
              )}

              {/* BEAT 3A (11.92s - 17.42s): Live Code-Engineered Liquid Glass Voice Closer Stage */}
              {s.voiceStageOpacity > 0.005 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    isolation: 'isolate',
                    opacity: s.voiceStageOpacity,
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: 540,
                      top: 865,
                      transform: 'translate3d(-50%, -50%, 0px)',
                      zIndex: 14,
                    }}
                  >
                    <VoiceCloserGlassStage
                      globalTime={time}
                      audioAmplitude={audioAmp}
                      appear={s.voiceStageOpacity}
                      camX={s.camX}
                    />
                  </div>

                  {/* World-Space Headline above Bento Console */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 540,
                      top: 430,
                      width: 750,
                      transform: 'translate3d(-50%, -50%, 0px)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 8,
                      pointerEvents: 'none',
                      zIndex: 20,
                    }}
                  >
                    <div style={{ position: 'absolute', width: '100%' }}>
                      <MaskedKineticLine
                        segments={[{ text: 'AutoAura replies with', tone: 'silver' }]}
                        time={time}
                        startSec={11.82}
                        endSec={14.85}
                        phraseDuration={1.05}
                        fontSize={36}
                        fontWeight={600}
                      />
                      <MaskedKineticLine
                        segments={[
                          { text: 'real human voice notes', tone: 'cyan' },
                          { text: '& smart texts', tone: 'emerald' },
                        ]}
                        time={time}
                        startSec={12.6}
                        endSec={14.9}
                        phraseDuration={1.85}
                        fontSize={38}
                        allowWrap
                      />
                    </div>

                    <div style={{ position: 'absolute', width: '100%' }}>
                      <MaskedKineticLine
                        segments={[{ text: 'Answering their doubts', tone: 'silver' }]}
                        time={time}
                        startSec={15.05}
                        endSec={17.15}
                        phraseDuration={1.15}
                        fontSize={42}
                        fontWeight={600}
                      />
                      <MaskedKineticLine
                        segments={[
                          { text: 'like your', tone: 'silver' },
                          { text: 'best closer.', tone: 'cyan' },
                        ]}
                        time={time}
                        startSec={15.65}
                        endSec={17.15}
                        phraseDuration={1.45}
                        fontSize={48}
                      />
                    </div>
                  </div>

                  {/* Unified Sapphire-Cyan-Emerald Siri Wave Breathing Below */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: 1215,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    <SiriSpectrumWave
                      time={time}
                      lineDraw={s.siriWaveDraw}
                      amplitude={s.siriWaveAmp}
                      voiceEnergy={audioAmp}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =============================================================== */}
          {/* BEAT 3B (17.42s – 26.92s): IG DM + NEUTRAL FROSTED END CARDS    */}
          {/* =============================================================== */}
          {s.beat3bOpacity > 0.002 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                isolation: 'isolate',
                opacity: s.beat3bOpacity,
                transform: `scale(${s.beat3bExitScale.toFixed(4)})`,
                transformOrigin: '540px 960px',
              }}
            >
              {/* Pixel-Authentic Dark-Mode Instagram DM Flow inside iPhone 18 Pro */}
              <InstagramDMFlowPhone
                globalTime={time}
                audioAmplitude={audioAmp}
                appear={s.phoneAppear}
                recessProgress={s.phoneRecess}
              />

              {/* World-Space Hook above Phone before Pan Down */}
              <div
                style={{
                  position: 'absolute',
                  left: 540,
                  top: 300,
                  width: 880,
                  maxWidth: 880,
                  transform: 'translate3d(-50%, -50%, 0px)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  pointerEvents: 'none',
                  zIndex: 20,
                }}
              >
                <MaskedKineticLine
                  segments={[
                    { text: 'The second they say', tone: 'silver' },
                    { text: '“I want it”', tone: 'cyan' },
                  ]}
                  time={time}
                  startSec={17.55}
                  endSec={19.05}
                  phraseDuration={1.65}
                  fontSize={42}
                  allowWrap
                />
              </div>

              {/* "Without touching a single key." dead-centered horizontally beneath iPhone bezel */}
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: 1585,
                  width: 920,
                  transform: 'translate3d(-50%, -50%, 0px)',
                  display: 'flex',
                  justifyContent: 'center',
                  textAlign: 'center',
                  pointerEvents: 'none',
                  zIndex: 20,
                }}
              >
                <MaskedKineticLine
                  segments={[
                    { text: 'Without touching', tone: 'silver' },
                    { text: 'a single key.', tone: 'cyan' },
                  ]}
                  time={time}
                  startSec={24.55}
                  endSec={26.68}
                  phraseDuration={1.25}
                  fontSize={46}
                />
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* BEAT 4 (26.92s – 32.33s): ORBITAL PETALS AROUND STEADY CORE     */}
          {/* =============================================================== */}
          {s.beat4Opacity > 0.002 && (() => {
            // Step A (F1615-F1643 | 26.92s-27.38s): Top-down drop of blazing ignited Crystal Core Orb into steady center lock (0°)
            const dockProgress = clamp01((time - 26.92) / 0.46);
            const dockEased = cubicBezier(0.25, 0.85, 0.35, 1)(dockProgress);
            const orbLocked = time >= 27.38;

            // Step B (F1643-F1680 | 27.38s-28.00s): Outer 4 petals execute orbital spin (-180deg -> 0deg, expoOut) around steady 0° center core
            const petalOrbitProgress = cubicBezier(0.32, 0.88, 0.32, 1)(clamp01((time - 27.38) / 0.62));
            const petalsOrbitDeg = orbLocked ? lerp(-180, 0, petalOrbitProgress) : -180;

            // Step C (F1680-F1940 | 27.98s-32.33s): Petals lock -> inner energy-link filaments & specular edge highlights ignite inside dark petals
            const ignitionAge = time - 27.98;
            const radianceBurst = evalGaussianImpact(ignitionAge, 3.2);
            const postIgnition = smoothstep(27.94, 28.2, time);
            const sheenSwipe =
              ignitionAge >= 0
                ? lerp(-1.15, 1.25, clamp01(ignitionAge / 1.1))
                : -1.2;

            // 2 concentric breathing Apple Liquid Glass squircle layers
            const breathA = Math.sin(Math.max(0, ignitionAge) * 2.2) * 0.032;
            const breathB = Math.cos(Math.max(0, ignitionAge) * 2.2) * 0.04;
            const petalsScale = lerp(0.9, 1, s.emblemAppear) * (1 + radianceBurst * 0.03);

            // Pixel-exact registration: logo-petals-only (700x700) @ 206px => logo-core-orb (320x320) @ 94.17px
            const petalsSize = 206;
            const coreSize = (petalsSize * 320) / 700; // 94.17px

            return (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  isolation: 'isolate',
                  opacity: s.beat4Opacity,
                }}
              >
                {/* Ambient Core Radiance Halo */}
                <div
                  style={{
                    position: 'absolute',
                    left: 540,
                    top: 708,
                    width: 660,
                    height: 660,
                    transform: `translate3d(-50%, -50%, 0px) scale(${(1 + radianceBurst * 0.28).toFixed(3)})`,
                    borderRadius: '50%',
                    background:
                      'radial-gradient(circle, rgba(0, 229, 255, 0.42) 0%, rgba(29, 78, 216, 0.26) 42%, rgba(37, 99, 235, 0.1) 66%, transparent 78%)',
                    filter: 'blur(44px)',
                    opacity: 0.35 * s.emblemAppear + postIgnition * (0.42 + radianceBurst * 0.45),
                    pointerEvents: 'none',
                  }}
                />

                {/* Top-Down Blazing Crystal Core Orb dropping smoothly straight into steady center lock (F1643) */}
                {!orbLocked && time >= 26.88 && (
                  <CrystalCoreOrb
                    x={540}
                    y={lerp(130, 708, dockEased)}
                    size={lerp(56, coreSize, dockEased)}
                    opacity={smoothstep(26.88, 27.0, time)}
                    vx={0}
                    vy={(1 - dockEased) * 48}
                    rotateDeg={0}
                    glowIntensity={1.35}
                    cyanIntensity={1.0}
                    motionBlur={(1 - dockEased) * 0.75}
                    zIndex={32}
                  />
                )}

                <div
                  style={{
                    position: 'absolute',
                    left: 60,
                    right: 60,
                    top: 565,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  {/* Glass Squircle Anchor Wrapper (286x286 centered @ Y=708) */}
                  <div
                    style={{
                      position: 'relative',
                      width: 286,
                      height: 286,
                      opacity: s.emblemAppear,
                      transform: `scale(${lerp(0.9, 1, s.emblemAppear).toFixed(3)})`,
                    }}
                  >
                    {/* Concentric Pulsing Liquid Glass Squircle Layer 2 (Outer) */}
                    {postIgnition > 0.01 && (
                      <div
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          left: '50%',
                          top: '50%',
                          width: 392,
                          height: 392,
                          borderRadius: 102,
                          transform: `translate3d(-50%, -50%, 0px) scale(${(lerp(0.84, 1.0, postIgnition) + breathB).toFixed(3)})`,
                          background: 'rgba(15, 23, 42, 0.18)',
                          border: '1.2px solid rgba(56, 189, 248, 0.28)',
                          boxShadow:
                            'inset 0 1px 1px rgba(255, 255, 255, 0.24), 0 0 36px rgba(0, 229, 255, 0.14)',
                          opacity: postIgnition * (0.48 + radianceBurst * 0.35),
                          pointerEvents: 'none',
                        }}
                      />
                    )}

                    {/* Concentric Pulsing Liquid Glass Squircle Layer 1 (Inner) */}
                    {postIgnition > 0.01 && (
                      <div
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          left: '50%',
                          top: '50%',
                          width: 338,
                          height: 338,
                          borderRadius: 90,
                          transform: `translate3d(-50%, -50%, 0px) scale(${(lerp(0.88, 1.0, postIgnition) + breathA).toFixed(3)})`,
                          background: 'rgba(15, 23, 42, 0.26)',
                          border: '1.4px solid rgba(186, 230, 253, 0.38)',
                          boxShadow:
                            'inset 0 1px 1.5px rgba(255, 255, 255, 0.34), 0 0 44px rgba(0, 229, 255, 0.22)',
                          opacity: postIgnition * (0.68 + radianceBurst * 0.28),
                          pointerEvents: 'none',
                        }}
                      />
                    )}

                    <LiquidGlassCard
                      variant="thick"
                      borderRadius={78}
                      padding={0}
                      backdropBlur={34}
                      sheenOffset={sheenSwipe}
                      caustics="sapphire"
                      causticTime={time}
                      causticParallaxX={s.camX}
                      causticSurge={radianceBurst}
                      overlay={
                        <BorderBeam
                          angleDeg={(time * 105) % 360}
                          borderRadius={78}
                          borderWidth={2.5}
                          colorFrom="#00E5FF"
                          colorMid="#1D4ED8"
                          colorTo="#38BDF8"
                          opacity={0.96}
                        />
                      }
                      style={{
                        width: 286,
                        height: 286,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: `0 0 ${Math.round(52 + radianceBurst * 46)}px rgba(0, 229, 255, ${(0.24 + postIgnition * 0.2 + radianceBurst * 0.25).toFixed(2)}), 0 38px 80px rgba(0, 8, 28, 0.94)`,
                      }}
                    >
                      <div
                        style={{
                          position: 'relative',
                          width: petalsSize,
                          height: petalsSize,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transform: `scale(${petalsScale.toFixed(3)})`,
                        }}
                      >
                        {/* Internal Outward Energy Flash on F1680 Lockup Ignition */}
                        {ignitionAge >= 0 && (
                          <div
                            aria-hidden="true"
                            style={{
                              position: 'absolute',
                              left: '50%',
                              top: '50%',
                              width: lerp(90, 260, clamp01(ignitionAge / 0.55)),
                              height: lerp(90, 260, clamp01(ignitionAge / 0.55)),
                              transform: 'translate3d(-50%, -50%, 0px)',
                              borderRadius: '50%',
                              background:
                                'radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(0,229,255,0.68) 38%, rgba(37,99,235,0.22) 70%, transparent 100%)',
                              filter: 'blur(14px)',
                              opacity: radianceBurst * 0.92,
                              pointerEvents: 'none',
                            }}
                          />
                        )}

                        {/* ORBITING 4 Outer Petals (-180° -> 0° around stationary center orb) */}
                        <div
                          style={{
                            position: 'absolute',
                            inset: 0,
                            transform: `rotate(${petalsOrbitDeg.toFixed(2)}deg)`,
                            transformOrigin: 'center center',
                          }}
                        >
                          <img
                            src="/nodes/logo-petals-only.png"
                            alt="AutoAura Petals"
                            decoding="sync"
                            style={{
                              position: 'absolute',
                              inset: 0,
                              width: petalsSize,
                              height: petalsSize,
                              objectFit: 'contain',
                              filter: `brightness(${(0.92 + postIgnition * 0.28 + radianceBurst * 0.25).toFixed(2)}) drop-shadow(0 0 ${Math.round(14 + postIgnition * 18)}px rgba(0, 229, 255, ${(0.45 + postIgnition * 0.35).toFixed(2)}))`,
                            }}
                          />

                          {/* Luminous Cyan-Sapphire Inner Energy Filaments linking Petals to Core */}
                          {postIgnition > 0.02 && (
                            <svg
                              width={petalsSize}
                              height={petalsSize}
                              viewBox="0 0 206 206"
                              style={{
                                position: 'absolute',
                                inset: 0,
                                opacity: clamp01(postIgnition * (0.78 + radianceBurst * 0.45)),
                                pointerEvents: 'none',
                                mixBlendMode: 'screen',
                              }}
                            >
                              <defs>
                                <radialGradient id="petal-link-glow" cx="50%" cy="50%" r="50%">
                                  <stop offset="16%" stopColor="#FFFFFF" stopOpacity="0.95" />
                                  <stop offset="38%" stopColor="#00E5FF" stopOpacity="0.88" />
                                  <stop offset="74%" stopColor="#2563EB" stopOpacity="0.45" />
                                  <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
                                </radialGradient>
                              </defs>
                              {[
                                [103, 103, 46, 46],
                                [103, 103, 160, 46],
                                [103, 103, 46, 160],
                                [103, 103, 160, 160],
                              ].map(([x1, y1, x2, y2], fIdx) => (
                                <line
                                  key={fIdx}
                                  x1={x1}
                                  y1={y1}
                                  x2={x2}
                                  y2={y2}
                                  stroke="url(#petal-link-glow)"
                                  strokeWidth={(2.2 + radianceBurst * 1.4).toFixed(2)}
                                  strokeLinecap="round"
                                />
                              ))}
                            </svg>
                          )}
                        </div>

                        {/* STEADY Rock-Solid Center Crystal Core Orb (0° rotation — Blaze Anchor) */}
                        {orbLocked && (
                          <img
                            src="/nodes/logo-core-orb.png"
                            alt="AutoAura Core Orb"
                            decoding="sync"
                            style={{
                              position: 'absolute',
                              left: '50%',
                              top: '50%',
                              width: coreSize,
                              height: coreSize,
                              transform: 'translate3d(-50%, -50%, 0px) rotate(0deg)',
                              objectFit: 'contain',
                              mixBlendMode: 'screen',
                              filter: `brightness(${(1.12 + postIgnition * 0.25 + radianceBurst * 0.4).toFixed(2)}) drop-shadow(0 0 9px rgba(0, 229, 255, 0.85))`,
                            }}
                          />
                        )}
                      </div>
                    </LiquidGlassCard>
                  </div>

                  <div style={{ marginTop: 46 }}>
                    <MaskedKineticLine
                      segments={[{ text: 'AutoAura', tone: 'silver' }]}
                      time={time}
                      startSec={27.15}
                      phraseDuration={1.0}
                      fontSize={72}
                      fontWeight={700}
                    />
                  </div>

                  <div style={{ marginTop: 32 }}>
                    <MaskedKineticLine
                      segments={[
                        { text: 'Comment', tone: 'silver' },
                        { text: '“AURA”', tone: 'amber' },
                        { text: 'below', tone: 'silver' },
                      ]}
                      time={time}
                      startSec={28.6}
                      phraseDuration={1.25}
                      fontSize={42}
                      fontWeight={600}
                    />
                  </div>

                  <div style={{ marginTop: 10 }}>
                    <MaskedKineticLine
                      segments={[
                        { text: 'to test it live in your business.', tone: 'silver' },
                      ]}
                      time={time}
                      startSec={29.68}
                      phraseDuration={2.1}
                      fontSize={38}
                      fontWeight={500}
                    />
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Foreground Pointer Cursor & Click Ripple */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              zIndex: 90,
            }}
          >
            {s.clickRipple > 0.005 && s.clickRipple < 0.995 && (
              <div
                style={{
                  position: 'absolute',
                  left: 910 - lerp(12, 84, s.clickRipple),
                  top: 1135 - lerp(12, 84, s.clickRipple),
                  width: lerp(24, 168, s.clickRipple),
                  height: lerp(24, 168, s.clickRipple),
                  borderRadius: '50%',
                  border: '2px solid #38BDF8',
                  boxShadow: '0 0 22px #00E5FF',
                  opacity: (1 - s.clickRipple) * 0.85,
                }}
              />
            )}

            {s.cursorOpacity > 0.005 && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  transform: `translate3d(${s.cursorX.toFixed(1)}px, ${s.cursorY.toFixed(1)}px, 0) rotate(${s.cursorRotate.toFixed(1)}deg) scale(${s.cursorScale.toFixed(3)})`,
                  transformOrigin: '4px 4px',
                  opacity: s.cursorOpacity,
                  filter:
                    'drop-shadow(0 0 12px rgba(255,255,255,0.35)) drop-shadow(0 8px 18px rgba(0,0,0,0.9))',
                }}
              >
                <svg width="44" height="54" viewBox="0 0 46 56" fill="none">
                  <path
                    d="M4.5 4.2L4.5 43.2L15.4 33.1L23.2 50.4C24.1 52.3 26.4 53.1 28.3 52.2C30.2 51.3 31.1 49.0 30.2 47.1L22.5 30.1L37.4 28.6L4.5 4.2Z"
                    fill="#02040A"
                    stroke="#FFFFFF"
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}
          </div>
        </div>

        {/* Whip-Pan Light-Streak Speed Lines */}
        <WhipSpeedLines intensity={s.speedStreakIntensity} />

        {/* Diagonal Specular Glass Glint Tied to Camera Tilt */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(118deg, transparent ${(glintPos - 14).toFixed(1)}%, rgba(186, 230, 253, 0.045) ${glintPos.toFixed(1)}%, transparent ${(glintPos + 14).toFixed(1)}%)`,
            pointerEvents: 'none',
            zIndex: 105,
          }}
        />

        {/* Optical Finish: 0.03 35mm Film Grain + Radial Vignette */}
        <svg
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            opacity: 0.03,
            mixBlendMode: 'overlay',
            zIndex: 110,
          }}
        >
          <filter id="ae-35mm-grain-v5">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.82"
              numOctaves="3"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#ae-35mm-grain-v5)" />
        </svg>

        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background:
              'radial-gradient(circle at 50% 48%, transparent 56%, rgba(2, 4, 10, 0.72) 100%)',
            zIndex: 111,
          }}
        />
      </div>
    </LiquidGlassSvgProvider>
  );
};

export default AutoAuraKineticReel;
