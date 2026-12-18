import React, { useMemo } from 'react';
import gsap from 'gsap';
import { useTimeline } from '../../engine/TimelineController';
import {
  clamp01,
  cubicBezier,
  evalCubicBezier2D,
  evalGaussianImpact,
  lerp,
  seededRandom,
  smoothstep,
} from '../../engine/math';
import { LiquidGlassSvgProvider } from '../../components/liquid-glass';
import { BackgroundBeams, BorderBeam } from '../../components/ui';
import { CrystalCoreOrb } from '../../templates/autoaura/CrystalCoreOrb';
import { ObsidianGlassCard } from './components/ObsidianGlassCard';
import { ArabicKineticText } from './components/ArabicKineticText';
import { ArabicBotMenuCard } from './components/ArabicBotMenuCard';
import { ArabicSapphireNodeGraph } from './components/ArabicSapphireNodeGraph';
import { HoodieStoreGlassCard } from './components/HoodieStoreGlassCard';
import { MemoryRecallStage } from './components/MemoryRecallStage';
import { ArabicInstagramDmStage } from './components/ArabicInstagramDmStage';
import { sampleArabicVoiceEnvelope } from './arabicTimeline';

const expoOut = cubicBezier(0.22, 1, 0.36, 1);
const aeCameraEase = cubicBezier(0.22, 1, 0.36, 1);

interface CamKey {
  t: number;
  x: number;
  y: number;
  scale: number;
  rotZ: number;
}

/**
 * Critically damped, monotonic After Effects Bezier camera evaluator (ZERO Catmull-Rom overshoot,
 * ZERO L->R->L ping-pong reversals). Layers an independent +2% alive scale creep inside every beat
 * so reading holds never look frozen.
 */
function sampleMonotonicBeatCam(keys: CamKey[], t: number): { x: number; y: number; scale: number; rotZ: number } {
  const first = keys[0];
  const last = keys[keys.length - 1];
  const beatSpan = Math.max(0.001, last.t - first.t);
  const aliveCreep = clamp01((t - first.t) / beatSpan) * 0.022;

  if (t <= first.t) return first;
  if (t >= last.t) return { ...last, scale: last.scale + 0.022 };

  let i = 0;
  for (; i < keys.length - 1; i++) {
    if (t >= keys[i].t && t <= keys[i + 1].t) break;
  }
  const k1 = keys[i];
  const k2 = keys[i + 1];
  const span = Math.max(0.0001, k2.t - k1.t);
  const u = aeCameraEase(clamp01((t - k1.t) / span));

  return {
    x: lerp(k1.x, k2.x, u),
    y: lerp(k1.y, k2.y, u),
    scale: lerp(k1.scale, k2.scale, u) + aliveCreep,
    rotZ: lerp(k1.rotZ, k2.rotZ, u),
  };
}

// BEAT 1 (0.00s – 6.72s): Smooth R->L word glide -> calm vertical dolly drop -> cold bot card -> Orb strike
const BEAT1_CAM: CamKey[] = [
  { t: 0.0, x: -240, y: 120, scale: 1.46, rotZ: 0.45 },
  { t: 1.55, x: 95, y: 120, scale: 1.38, rotZ: 0.15 },
  { t: 2.68, x: -140, y: 105, scale: 1.4, rotZ: -0.2 },
  { t: 3.55, x: 85, y: 105, scale: 1.38, rotZ: 0.0 },
  { t: 4.25, x: 0, y: 45, scale: 1.24, rotZ: 0.0 },
  { t: 5.15, x: 0, y: 80, scale: 1.2, rotZ: 0.0 },
  { t: 6.18, x: 0, y: 42, scale: 1.3, rotZ: 0.0 },
  { t: 6.72, x: 0, y: 32, scale: 1.36, rotZ: 0.0 },
];

// BEAT 2 (6.68s – 14.88s): Continuous gentle dolly push-in (1.04x -> 1.18x) tracking IG->WA->MS -> Lens Portal
const BEAT2_CAM: CamKey[] = [
  { t: 6.68, x: 0, y: 155, scale: 1.04, rotZ: 0.0 },
  { t: 8.8, x: -18, y: 155, scale: 1.09, rotZ: 0.0 },
  { t: 11.3, x: 72, y: 150, scale: 1.14, rotZ: 0.0 },
  { t: 14.12, x: -38, y: 145, scale: 1.18, rotZ: 0.0 },
  { t: 14.92, x: 112, y: 262, scale: 3.05, rotZ: 0.0 },
];

// BEAT 3A (14.88s – 22.95s): SINGLE monotonic R->L glide -> steady Z dolly-out (ZERO L->R->L ping-pong!)
const BEAT3A_CAM: CamKey[] = [
  { t: 14.88, x: -220, y: 380, scale: 1.54, rotZ: 0.25 },
  { t: 19.35, x: 135, y: 180, scale: 1.4, rotZ: -0.15 },
  { t: 22.95, x: 0, y: 0, scale: 1.02, rotZ: 0.0 },
];

// BEAT 3B (22.95s – 28.90s): VO-Synced Top->Bottom glide -> close Merge (1.28x) -> final ~0.6s pullback (1.08x)
const BEAT3B_CAM: CamKey[] = [
  { t: 22.95, x: -195, y: 610, scale: 1.56, rotZ: 0.15 },
  { t: 24.45, x: -195, y: 610, scale: 1.56, rotZ: 0.1 },
  { t: 25.55, x: 185, y: 370, scale: 1.48, rotZ: -0.15 },
  { t: 26.65, x: 135, y: 190, scale: 1.48, rotZ: 0.08 },
  { t: 27.6, x: 25, y: 10, scale: 1.46, rotZ: -0.05 },
  { t: 28.25, x: 0, y: -190, scale: 1.28, rotZ: 0.0 },
  { t: 28.9, x: 0, y: -85, scale: 1.08, rotZ: 0.0 },
];

// BEAT 3C (28.90s – 37.55s): Balanced grounded framing tracking down as 3 cards & Orb strike -> 1.02x pullback
const BEAT3C_CAM: CamKey[] = [
  { t: 28.9, x: 0, y: 360, scale: 1.5, rotZ: 0.0 },
  { t: 29.75, x: 0, y: 310, scale: 1.48, rotZ: 0.0 },
  { t: 30.55, x: 0, y: 200, scale: 1.44, rotZ: 0.0 },
  { t: 31.35, x: 0, y: 120, scale: 1.42, rotZ: 0.0 },
  { t: 31.88, x: 0, y: -40, scale: 1.04, rotZ: 0.0 },
  { t: 32.3, x: 0, y: -55, scale: 1.12, rotZ: 0.0 },
  { t: 33.3, x: 0, y: -75, scale: 1.19, rotZ: 0.0 },
  { t: 34.38, x: 0, y: -95, scale: 1.26, rotZ: 0.0 },
  { t: 35.35, x: 0, y: -80, scale: 1.22, rotZ: 0.0 },
  { t: 36.35, x: 0, y: -32, scale: 1.02, rotZ: 0.0 },
  { t: 37.55, x: 0, y: -32, scale: 1.02, rotZ: 0.0 },
];

// BEAT 4 (37.55s – 42.84s): Breathing gentle push-in across CTA hold (1.00x -> 1.035x)
const BEAT4_CAM: CamKey[] = [
  { t: 37.55, x: 0, y: 0, scale: 1.0, rotZ: 0.0 },
  { t: 42.84, x: 0, y: -16, scale: 1.035, rotZ: 0.0 },
];

function sampleActiveBeatCam(time: number): { x: number; y: number; scale: number; rotZ: number } {
  if (time < 6.72) return sampleMonotonicBeatCam(BEAT1_CAM, time);
  if (time < 14.88) return sampleMonotonicBeatCam(BEAT2_CAM, time);
  if (time < 22.95) return sampleMonotonicBeatCam(BEAT3A_CAM, time);
  if (time < 28.9) return sampleMonotonicBeatCam(BEAT3B_CAM, time);
  if (time < 37.55) return sampleMonotonicBeatCam(BEAT3C_CAM, time);
  return sampleMonotonicBeatCam(BEAT4_CAM, time);
}

function getArabicCameraWithVelocity(time: number) {
  const c = sampleActiveBeatCam(time);
  const dt = 1 / 120;
  const beatEdges = [0, 6.72, 14.88, 22.95, 28.9, 37.55, 42.85];
  let bStart = 0;
  let bEnd = 42.85;
  for (let i = 0; i < beatEdges.length - 1; i++) {
    if (time >= beatEdges[i] && time < beatEdges[i + 1]) {
      bStart = beatEdges[i];
      bEnd = beatEdges[i + 1] - 0.001;
      break;
    }
  }
  const tPrev = Math.max(bStart, time - dt);
  const tNext = Math.min(bEnd, time + dt);
  const span = Math.max(0.0001, tNext - tPrev);
  const cPrev = sampleActiveBeatCam(tPrev);
  const cNext = sampleActiveBeatCam(tNext);

  const vx = (cNext.x - cPrev.x) / span;
  const vy = (cNext.y - cPrev.y) / span;
  const vScale = (cNext.scale - cPrev.scale) / span;
  const speed = Math.hypot(vx, vy);
  const scaleSpeed = Math.abs(vScale) * 900;
  const totalSpeed = speed + scaleSpeed;

  const THRESHOLD = 420;
  const blurMag = clamp01((totalSpeed - THRESHOLD) / 1400) * 5.2;
  const ux = speed > 1 ? Math.abs(vx) / speed : 0;
  const uy = speed > 1 ? Math.abs(vy) / speed : 0;
  const scaleRatio = totalSpeed > 1 ? scaleSpeed / totalSpeed : 0;
  const blurX = Number((ux * blurMag + scaleRatio * blurMag * 0.45).toFixed(2));
  const blurY = Number((uy * blurMag + scaleRatio * blurMag * 0.45).toFixed(2));

  return { ...c, vx, vy, vScale, speed, totalSpeed, blurX, blurY };
}

interface ArabicReelState {
  camScale: number;
  camX: number;
  camY: number;
  camRotateZ: number;
  speedStreakIntensity: number;
  bgSapphireShift: number;

  // Beat 1 (0.00s – 6.65s)
  beat1Opacity: number;
  botMenuAppear: number;
  botMenuFracture: number;

  // Beat 2 (6.65s – 14.88s)
  beat2Opacity: number;

  // Beat 3A (14.88s – 23.00s)
  beat3aOpacity: number;

  // Beat 3B (22.95s – 28.90s)
  beat3bOpacity: number;

  // Beat 3C (28.90s – 37.55s)
  beat3cOpacity: number;

  // Beat 4 (37.55s – 42.84s)
  beat4Opacity: number;
  emblemAppear: number;
}

function createInitialState(): ArabicReelState {
  return {
    camScale: 1.66,
    camX: -305,
    camY: 48,
    camRotateZ: 0.85,
    speedStreakIntensity: 0,
    bgSapphireShift: 0,

    beat1Opacity: 1,
    botMenuAppear: 0,
    botMenuFracture: 0,

    beat2Opacity: 0,
    beat3aOpacity: 0,
    beat3bOpacity: 0,
    beat3cOpacity: 0,

    beat4Opacity: 0,
    emblemAppear: 0,
  };
}

function buildArabicTimeline(s: ArabicReelState): gsap.core.Timeline {
  const tl = gsap.timeline({
    paused: true,
    defaults: { ease: expoOut },
  });

  // =========================================================================
  // BEAT 1 (0.00s – 6.65s | F0 – F399): CLEAN HOOK FIRST -> CURSOR DRAG -> COLD BOT CARD
  // 0.00s -> 4.65s: Clean 2-plane dot-grid ONLY (no cluttered menu card yet!)
  // 4.65s -> 6.65s: Cold muted-slate menu enters, sweeps R->L, brackets lock & shatters
  // =========================================================================
  tl.to(s, { bgSapphireShift: 1, duration: 6.0, ease: 'sine.inOut' }, 0);

  // =========================================================================
  // BEAT 1 (0.00s – 6.72s): CLEAN HOOK -> CURSOR DRAG -> COLD CARD -> SHATTER
  // =========================================================================
  tl.to(s, { bgSapphireShift: 1, duration: 6.0, ease: 'sine.inOut' }, 0);
  tl.to(s, { botMenuAppear: 1, duration: 0.4, ease: expoOut }, 5.15);

  // Voronoi cracks + 9-shard physical glass fracture triggered by CrystalCoreOrb strike at 6.18s
  tl.to(s, { botMenuFracture: 1, duration: 0.56, ease: 'none' }, 6.18);
  tl.to(s, { speedStreakIntensity: 0.78, duration: 0.28, ease: 'power2.in' }, 6.4);
  tl.to(s, { beat1Opacity: 0, duration: 0.2, ease: 'power2.in' }, 6.56);

  // =========================================================================
  // BEAT 2 (6.65s – 14.88s | F399 – F893): NODE GRAPH + OVERDRIVE PORTAL
  // =========================================================================
  tl.to(s, { beat2Opacity: 1, duration: 0.28, ease: 'power2.out' }, 6.66);
  tl.to(s, { speedStreakIntensity: 0, duration: 0.34, ease: 'power2.out' }, 6.68);
  tl.to(s, { speedStreakIntensity: 0.42, duration: 0.28 }, 14.15);
  tl.to(s, { speedStreakIntensity: 0, duration: 0.28 }, 14.78);
  tl.to(s, { beat2Opacity: 0, duration: 0.16, ease: 'power1.inOut' }, 14.8);

  // =========================================================================
  // BEAT 3A (14.88s – 23.00s): VOICE CLOSER + 3D HOODIE CARD
  // =========================================================================
  tl.to(s, { beat3aOpacity: 1, duration: 0.22, ease: 'power1.out' }, 14.86);
  tl.to(s, { beat3aOpacity: 0, duration: 0.22, ease: 'power2.in' }, 22.84);

  // =========================================================================
  // BEAT 3B (22.95s – 28.90s): CAMERA-CHASED MEMORY TREE
  // =========================================================================
  tl.to(s, { beat3bOpacity: 1, duration: 0.26, ease: 'power2.out' }, 22.94);
  tl.to(s, { beat3bOpacity: 0, duration: 0.22, ease: 'power2.in' }, 28.76);

  // =========================================================================
  // BEAT 3C (28.90s – 37.55s): MESSAGE-BY-MESSAGE IPHONE MACRO TRACKING
  // =========================================================================
  tl.to(s, { beat3cOpacity: 1, duration: 0.24, ease: 'power2.out' }, 28.88);
  tl.to(s, { beat3cOpacity: 0, duration: 0.26, ease: 'power2.in' }, 37.34);

  // =========================================================================
  // BEAT 4 (37.55s – 42.84s): ORBITAL PETAL LOCKUP & «أورا» CTA
  // =========================================================================
  tl.to(s, { beat4Opacity: 1, duration: 0.28, ease: 'power2.out' }, 37.52);
  tl.to(s, { emblemAppear: 1, duration: 0.56, ease: expoOut }, 37.56);

  return tl;
}

const WhipSpeedLines: React.FC<{ intensity: number }> = ({ intensity }) => {
  if (intensity <= 0.02) return null;
  const streaks = [
    { x: 140, h: 480, top: 200, color: '#00E5FF', w: 2.5 },
    { x: 270, h: 640, top: 520, color: '#2563EB', w: 3 },
    { x: 420, h: 520, top: 140, color: '#38BDF8', w: 2 },
    { x: 660, h: 600, top: 360, color: '#00E5FF', w: 2.5 },
    { x: 820, h: 560, top: 240, color: '#1D4ED8', w: 3 },
    { x: 940, h: 460, top: 680, color: '#38BDF8', w: 2 },
  ];
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        opacity: intensity * 0.8,
        zIndex: 96,
      }}
    >
      {streaks.map((st, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            left: st.x,
            top: st.top,
            width: st.w,
            height: st.h,
            borderRadius: 999,
            background: `linear-gradient(180deg, transparent 0%, ${st.color} 50%, transparent 100%)`,
            filter: 'blur(3px)',
          }}
        />
      ))}
    </div>
  );
};

/**
 * Optical Refractive Lens Portal (Beat 2 -> Beat 3A transition, 14.15s -> 15.10s):
 * Expanding concentric refractive glass distortion rings with subtle cyan/white
 * chromatic rim dispersion as the camera flies straight through Aura Flash V5 core.
 */
const RefractiveLensPortal: React.FC<{ time: number }> = ({ time }) => {
  if (time < 14.12 || time > 15.12) return null;
  const p = clamp01((time - 14.12) / 0.96);
  const peakOp = Math.sin(p * Math.PI);
  const ringSizes = [
    lerp(70, 1520, cubicBezier(0.3, 0, 0.2, 1)(p)),
    lerp(50, 1220, cubicBezier(0.25, 0, 0.2, 1)(clamp01(p - 0.06))),
    lerp(35, 920, cubicBezier(0.25, 0, 0.2, 1)(clamp01(p - 0.12))),
  ];

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 94,
        overflow: 'hidden',
      }}
    >
      {/* Core optical flare */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: lerp(140, 1080, p),
          height: lerp(140, 1080, p),
          transform: 'translate3d(-50%, -50%, 0)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255,255,255,0.62) 0%, rgba(0,229,255,0.34) 32%, rgba(37,99,235,0.12) 60%, transparent 78%)',
          filter: 'blur(26px)',
          opacity: peakOp * 0.78,
        }}
      />

      {/* Concentric Refractive Lens Rings with Subtle Chromatic Rim Dispersion */}
      {ringSizes.map((sz, idx) => {
        if (sz <= 40) return null;
        return (
          <React.Fragment key={idx}>
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: sz,
                height: sz,
                transform: 'translate3d(calc(-50% - 2px), -50%, 0)',
                borderRadius: '50%',
                border: `${(2.2 - idx * 0.4).toFixed(1)}px solid rgba(56, 189, 248, ${(peakOp * (0.68 - idx * 0.14)).toFixed(2)})`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: sz,
                height: sz,
                transform: 'translate3d(calc(-50% + 2px), -50%, 0)',
                borderRadius: '50%',
                border: `${(1.8 - idx * 0.3).toFixed(1)}px solid rgba(255, 255, 255, ${(peakOp * (0.72 - idx * 0.16)).toFixed(2)})`,
                boxShadow: `0 0 22px rgba(0, 229, 255, ${(peakOp * 0.42).toFixed(2)})`,
              }}
            />
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const AutoAuraArabicReel: React.FC = () => {
  const { frame, time } = useTimeline();

  const { state, timeline } = useMemo(() => {
    const initial = createInitialState();
    const tl = buildArabicTimeline(initial);
    return { state: initial, timeline: tl };
  }, []);

  timeline.time(time);
  const s = state;
  const cam = getArabicCameraWithVelocity(time);
  s.camX = cam.x;
  s.camY = cam.y;
  s.camScale = cam.scale;
  s.camRotateZ = cam.rotZ;
  const camBlurFilter =
    cam.blurX + cam.blurY > 0.08 ? 'url(#ae-ar-cam-motion-blur)' : 'none';
  const audioAmp = sampleArabicVoiceEnvelope(frame);

  // 2-Plane Spatial Parallax Dot-Grid mathematically coupled to camX, camY, camScale
  const gridSecondaryX = s.camX * 0.15;
  const gridSecondaryY = s.camY * 0.15;
  const gridSecondaryScale = 1.06 + (s.camScale - 1) * 0.16;

  const gridPrimaryX = s.camX * 0.3;
  const gridPrimaryY = s.camY * 0.3;
  const gridPrimaryScale = 1.12 + (s.camScale - 1) * 0.38;

  const dustParticles = useMemo(() => {
    const rand = seededRandom(4207);
    return Array.from({ length: 28 }).map(() => ({
      x: rand() * 1080,
      y: rand() * 1920,
      size: 1.5 + rand() * 2.6,
      speed: 8 + rand() * 16,
      opacity: 0.16 + rand() * 0.28,
    }));
  }, []);

  const bgTop = `rgb(${Math.round(lerp(2, 6, s.bgSapphireShift))}, ${Math.round(lerp(4, 14, s.bgSapphireShift))}, ${Math.round(lerp(10, 34, s.bgSapphireShift))})`;
  const bgMid = `rgb(${Math.round(lerp(4, 10, s.bgSapphireShift))}, ${Math.round(lerp(9, 24, s.bgSapphireShift))}, ${Math.round(lerp(22, 56, s.bgSapphireShift))})`;
  const glintPos = 50 + s.camX * 0.14 + s.camRotateZ * 9;

  return (
    <LiquidGlassSvgProvider>
      <div
        id="autoaura-arabic-stage"
        dir="rtl"
        style={{
          position: 'relative',
          width: 1080,
          height: 1920,
          overflow: 'hidden',
          background: `radial-gradient(ellipse 95% 65% at 50% 36%, ${bgMid} 0%, ${bgTop} 58%, #02040A 100%)`,
          fontFamily: "'IBM Plex Sans Arabic', 'Cairo', sans-serif",
          color: '#FFFFFF',
          userSelect: 'none',
        }}
      >
        {/* Velocity-Coupled Directional Motion Blur SVG Filter (non-backdrop foreground only) */}
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          style={{ position: 'absolute', pointerEvents: 'none' }}
        >
          <defs>
            <filter id="ae-ar-cam-motion-blur" x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur
                in="SourceGraphic"
                stdDeviation={`${cam.blurX} ${cam.blurY}`}
              />
            </filter>
          </defs>
        </svg>

        {/* Background Volumetric Sapphire Beams coupled to camera parallax */}
        <BackgroundBeams
          time={time}
          showDotGrid={false}
          camX={s.camX}
          camY={s.camY}
          camScale={s.camScale}
        />

        {/* ================================================================= */}
        {/* 2-PLANE SPATIAL PARALLAX DOT-GRID (0.15x Secondary + 0.35x Primary) */}
        {/* ================================================================= */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: -380,
            pointerEvents: 'none',
            zIndex: 1,
            backgroundImage:
              'radial-gradient(rgba(56, 189, 248, 0.9) 1.15px, transparent 1.15px)',
            backgroundSize: '54px 54px',
            opacity: 0.13,
            transformOrigin: '50% 50%',
            transform: `translate3d(${gridSecondaryX.toFixed(2)}px, ${gridSecondaryY.toFixed(2)}px, 0px) scale(${gridSecondaryScale.toFixed(4)})`,
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: -420,
            pointerEvents: 'none',
            zIndex: 2,
            backgroundImage:
              'radial-gradient(rgba(125, 211, 252, 0.95) 1.35px, transparent 1.35px)',
            backgroundSize: '34px 34px',
            maskImage:
              'radial-gradient(ellipse 78% 72% at 50% 50%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 70%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 78% 72% at 50% 50%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 70%, transparent 100%)',
            opacity: 0.28,
            transformOrigin: '50% 50%',
            transform: `translate3d(${gridPrimaryX.toFixed(2)}px, ${gridPrimaryY.toFixed(2)}px, 0px) scale(${gridPrimaryScale.toFixed(4)})`,
          }}
        />

        {/* Ambient Parallax Dust Particles */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 3,
          }}
        >
          {dustParticles.map((p, idx) => {
            const py = (p.y - time * p.speed + s.camY * 0.2 + 1920 * 4) % 1920;
            const px = (p.x + s.camX * 0.2 + 1080 * 4) % 1080;
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: px,
                  top: py,
                  width: p.size,
                  height: p.size,
                  borderRadius: '50%',
                  backgroundColor: idx % 3 === 0 ? '#38BDF8' : '#E0F2FE',
                  opacity: p.opacity,
                }}
              />
            );
          })}
        </div>

        {/* ================================================================= */}
        {/* MASTER 2.5D CAMERA RIG (ZERO STATIC DEAD FRAMES)                  */}
        {/* ================================================================= */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: '540px 960px',
            transform: `translate3d(${s.camX.toFixed(2)}px, ${s.camY.toFixed(2)}px, 0px) scale(${s.camScale.toFixed(4)}) rotate(${s.camRotateZ.toFixed(3)}deg)`,
            willChange: 'transform',
            zIndex: 10,
          }}
        >
          {/* =============================================================== */}
          {/* BEAT 1 (0.00s – 6.65s): CLEAN HOOK -> CURSOR DRAG -> COLD MENU  */}
          {/* =============================================================== */}
          {s.beat1Opacity > 0.005 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                opacity: s.beat1Opacity,
              }}
            >
              {/* Soft ambient spotlight glow tracking active Beat 1 text/subject in 3D space */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: 540 - s.camX * 0.35,
                  top: 840 - s.camY * 0.25,
                  width: 980,
                  height: 520,
                  transform: 'translate3d(-50%, -50%, 0px)',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(ellipse 68% 48% at 50% 50%, rgba(37, 99, 235, 0.24) 0%, rgba(0, 229, 255, 0.12) 44%, transparent 74%)',
                  filter: 'blur(42px)',
                  pointerEvents: 'none',
                  zIndex: 6,
                }}
              />

              {/* 0.00s – 4.30s: Comfortable R->L spaced hook -> soft vertical drift-up & fade */}
              {time < 4.3 && (() => {
                const handoffP = smoothstep(3.85, 4.28, time);
                const driftUpY = lerp(0, -44, handoffP);
                return (
                <div
                  style={{
                    position: 'absolute',
                    left: 60,
                    right: 60,
                    top: 810,
                    opacity: 1 - handoffP,
                    transform: `translate3d(0px, ${driftUpY.toFixed(1)}px, 0px)`,
                    filter: camBlurFilter,
                    zIndex: 15,
                  }}
                >
                  <ArabicKineticText
                    segments={[
                      { text: 'الردود التلقائية', tone: 'primary' },
                      { text: 'الباردة', tone: 'amber' },
                    ]}
                    time={time}
                    startSec={0.5}
                    phraseDuration={1.85}
                    fontSize={62}
                    fontWeight={700}
                    maxWidth={880}
                  />
                  <div style={{ marginTop: 28 }}>
                    <ArabicKineticText
                      segments={[
                        { text: 'بتخسرك', tone: 'amber' },
                        { text: 'مبيعاتك', tone: 'primary' },
                      ]}
                      time={time}
                      startSec={2.68}
                      phraseDuration={1.15}
                      fontSize={64}
                      fontWeight={700}
                      maxWidth={880}
                    />
                  </div>
                </div>
                );
              })()}

              {/* 3.98s – 6.72s: "ما حدا بيشتري من بوت." + R->L Mouse Drag Selection on "بوت." (max 1 active box!) */}
              {time >= 3.96 && (() => {
                const botsDragP =
                  expoOut(clamp01((time - 4.78) / 0.36)) *
                  (1 - smoothstep(5.2, 5.34, time));
                const cursorVis =
                  smoothstep(4.68, 4.78, time) * (1 - smoothstep(5.22, 5.36, time));
                const dimForCard = lerp(1, 0.42, smoothstep(5.15, 5.45, time));
                const headlineLift = lerp(810, 642, expoOut(clamp01((time - 5.05) / 0.36)));
                return (
                  <div
                    style={{
                      position: 'absolute',
                      left: 60,
                      right: 60,
                      top: headlineLift,
                      opacity: smoothstep(3.96, 4.16, time) * dimForCard,
                      filter: camBlurFilter,
                      zIndex: 15,
                    }}
                  >
                    <ArabicKineticText
                      segments={[
                        { text: 'ما حدا بيشتري من', tone: 'primary' },
                        { text: 'بوت.', tone: 'amber', dragSelectProgress: botsDragP },
                      ]}
                      time={time}
                      startSec={4.2}
                      phraseDuration={0.92}
                      fontSize={66}
                      fontWeight={700}
                    />
                    {cursorVis > 0.02 && (
                      <div
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          left: lerp(395, 290, botsDragP),
                          top: 72,
                          opacity: cursorVis,
                          pointerEvents: 'none',
                          filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.88))',
                          zIndex: 35,
                        }}
                      >
                        <svg width="36" height="44" viewBox="0 0 46 56" fill="none">
                          <path
                            d="M4.5 4.2L4.5 43.2L15.4 33.1L23.2 50.4C24.1 52.3 26.4 53.1 28.3 52.2C30.2 51.3 31.1 49.0 30.2 47.1L22.5 30.1L37.4 28.6L4.5 4.2Z"
                            fill="#02040A"
                            stroke="#FFFFFF"
                            strokeWidth="2.8"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Cold/Muted-Slate Automated Reply Card enters ONLY AFTER clean hook clears (4.65s) */}
              {s.botMenuAppear > 0.01 && (
                <div
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: 842,
                    transform: 'translate3d(-50%, 0px, 0px)',
                    zIndex: 12,
                  }}
                >
                  <ArabicBotMenuCard
                    globalTime={time}
                    appear={s.botMenuAppear}
                    fracture={s.botMenuFracture}
                  />
                </div>
              )}

              {/* Beat 1 -> 2 CrystalCoreOrb Anticipation & Strike (5.75s -> 6.18s strike -> 6.68s burst) */}
              {time >= 5.75 && time <= 6.72 && (() => {
                const epicenterX = 571;
                const epicenterY = 960;
                let ox = epicenterX;
                let oy = epicenterY;
                let oScale = 1;
                let oSx = 1;
                let oSy = 1;
                let oBlur = 0.25;
                let oOp = 1;

                if (time < 5.98) {
                  // 1. Orbital Anticipation arc
                  const p = expoOut(clamp01((time - 5.75) / 0.23));
                  ox = lerp(850, epicenterX + 46, p);
                  oy = lerp(720, epicenterY - 42, p) - Math.sin(p * Math.PI) * 44;
                  oScale = lerp(0.85, 1.05, p);
                  oOp = clamp01(p * 2.0);
                } else if (time < 6.1) {
                  // 2. Pull-back Charge (~45px recoil + tightening glow)
                  const p = clamp01((time - 5.98) / 0.12);
                  ox = lerp(epicenterX + 46, epicenterX + 68, p);
                  oy = lerp(epicenterY - 42, epicenterY - 56, p);
                  oScale = lerp(1.05, 1.24, p);
                } else if (time < 6.18) {
                  // 3. High-Velocity Strike (expoIn straight into Voronoi epicenter)
                  const p = Math.pow(clamp01((time - 6.1) / 0.08), 2.2);
                  ox = lerp(epicenterX + 68, epicenterX, p);
                  oy = lerp(epicenterY - 56, epicenterY, p);
                  oScale = lerp(1.24, 1.38, p);
                  oBlur = 0.9;
                } else {
                  // 4. Recoil & Squash -> dive into Beat 2
                  const p = clamp01((time - 6.18) / 0.52);
                  const squash = Math.sin(Math.min(1, p * 4) * Math.PI) * 0.24;
                  oSx = 1 + squash;
                  oSy = 1 - squash * 0.8;
                  ox = lerp(epicenterX, 540, p);
                  oy = lerp(epicenterY, 820, p);
                  oScale = lerp(1.38, 1.0, p);
                  oOp = 1 - smoothstep(0.68, 1.0, p);
                }

                return (
                  <div
                    style={{
                      position: 'absolute',
                      left: ox,
                      top: oy,
                      transform: `scale(${oSx.toFixed(3)}, ${oSy.toFixed(3)})`,
                      transformOrigin: 'center center',
                      pointerEvents: 'none',
                      zIndex: 26,
                    }}
                  >
                    <CrystalCoreOrb
                      x={0}
                      y={0}
                      size={48 * oScale}
                      motionBlur={oBlur}
                      glowIntensity={1.45}
                      cyanIntensity={0.92}
                      opacity={oOp}
                      zIndex={26}
                    />
                  </div>
                );
              })()}
            </div>
          )}

          {/* =============================================================== */}
          {/* BEAT 2 (6.65s – 14.88s): OMNICHANNEL SAPPHIRE NODE GRAPH        */}
          {/* =============================================================== */}
          {s.beat2Opacity > 0.005 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                opacity: s.beat2Opacity,
              }}
            >
              {/* Segment 2A (6.72s – 8.65s): "فشوف كيف الشغل الصح بيمشي." */}
              {time < 8.75 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 60,
                    right: 60,
                    top: 320,
                    opacity: 1 - smoothstep(8.42, 8.7, time),
                    zIndex: 20,
                  }}
                >
                  <ArabicKineticText
                    segments={[
                      { text: 'فشوف كيف', tone: 'primary' },
                      { text: 'الشغل الصح', tone: 'cyan' },
                      { text: 'بيمشي.', tone: 'primary' },
                    ]}
                    time={time}
                    startSec={6.72}
                    phraseDuration={1.5}
                    fontSize={60}
                    fontWeight={700}
                  />
                </div>
              )}

              {/* Segment 2B (8.70s – 11.40s): "على إنستغرام، واتساب أو ماسنجر" */}
              {time >= 8.68 && time < 11.45 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 60,
                    right: 60,
                    top: 315,
                    opacity:
                      smoothstep(8.68, 8.85, time) *
                      (1 - smoothstep(11.2, 11.42, time)),
                    zIndex: 20,
                  }}
                >
                  <ArabicKineticText
                    segments={[
                      { text: 'على', tone: 'primary' },
                      { text: 'إنستغرام،', tone: 'cyan' },
                      { text: 'واتساب', tone: 'emerald' },
                      { text: 'أو ماسنجر', tone: 'cyan' },
                    ]}
                    time={time}
                    startSec={8.75}
                    phraseDuration={2.1}
                    fontSize={56}
                    fontWeight={700}
                  />
                </div>
              )}

              {/* Segment 2C (11.40s – 14.25s): Safe top >= 120px margin, zero clipping on "مش فصحى جامدة." */}
              {time >= 11.38 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 60,
                    right: 60,
                    top: 345,
                    opacity:
                      smoothstep(11.38, 11.58, time) *
                      (1 - smoothstep(13.9, 14.22, time)),
                    zIndex: 20,
                  }}
                >
                  <ArabicKineticText
                    segments={[
                      { text: 'أوتو أورا بيجاوب', tone: 'primary' },
                      { text: 'بفويس طبيعي،', tone: 'cyan' },
                    ]}
                    time={time}
                    startSec={11.44}
                    phraseDuration={1.85}
                    fontSize={52}
                    fontWeight={700}
                  />
                  {time >= 13.45 && (
                    <div style={{ marginTop: 10 }}>
                      <ArabicKineticText
                        segments={[
                          { text: 'مش', tone: 'muted' },
                          { text: 'فصحى جامدة.', tone: 'amber' },
                        ]}
                        time={time}
                        startSec={13.5}
                        phraseDuration={0.7}
                        fontSize={54}
                        fontWeight={700}
                      />
                    </div>
                  )}
                </div>
              )}

              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: 785,
                  transform: 'translate3d(-50%, -50%, 0px)',
                  zIndex: 12,
                }}
              >
                <ArabicSapphireNodeGraph
                  globalTime={time}
                  audioAmplitude={audioAmp}
                  graphElapsed={Math.max(0, time - 6.65)}
                />
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* BEAT 3A (14.88s – 23.00s): VOICE CLOSER + 3D HOODIE STORE CARD  */}
          {/* =============================================================== */}
          {s.beat3aOpacity > 0.005 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                opacity: s.beat3aOpacity,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: 60,
                  right: 60,
                  top: 265,
                  filter: camBlurFilter,
                  zIndex: 20,
                }}
              >
                <ArabicKineticText
                  segments={[
                    { text: 'صوت بشري طبيعي', tone: 'cyan' },
                    { text: '· يفهم منتجك ومقاساتك', tone: 'primary' },
                  ]}
                  time={time}
                  startSec={14.92}
                  phraseDuration={1.45}
                  fontSize={44}
                  fontWeight={700}
                  maxWidth={800}
                />
              </div>

              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: 445,
                  transform: 'translate3d(-50%, 0px, 0px)',
                  zIndex: 14,
                }}
              >
                <HoodieStoreGlassCard
                  globalTime={time}
                  audioAmplitude={audioAmp}
                  appear={s.beat3aOpacity}
                  camX={s.camX}
                />
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* BEAT 3B (22.95s – 28.90s): SAAS BRANCHING MEMORY TREE           */}
          {/* =============================================================== */}
          {s.beat3bOpacity > 0.005 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                opacity: s.beat3bOpacity,
              }}
            >
              {/* Natural Headline 1: "فاكره من أسبوع…" */}
              {time < 25.85 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 60,
                    right: 60,
                    top: 295,
                    opacity: 1 - smoothstep(25.5, 25.8, time),
                    filter: camBlurFilter,
                    zIndex: 20,
                  }}
                >
                  <ArabicKineticText
                    segments={[
                      { text: 'فاكره', tone: 'primary' },
                      { text: 'من أسبوع…', tone: 'amber' },
                    ]}
                    time={time}
                    startSec={23.16}
                    phraseDuration={1.35}
                    fontSize={62}
                    fontWeight={700}
                  />
                </div>
              )}

              {/* Natural Headline 2: "وبيكمّل كأنه لسا بيحكي معه" (settles 100% crisp before end!) */}
              {time >= 25.72 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 60,
                    right: 60,
                    top: 295,
                    opacity: smoothstep(25.72, 25.9, time),
                    zIndex: 20,
                  }}
                >
                  <ArabicKineticText
                    segments={[
                      { text: 'وبيكمّل كأنه', tone: 'primary' },
                      { text: 'لسا بيحكي معه', tone: 'cyan' },
                    ]}
                    time={time}
                    startSec={25.78}
                    phraseDuration={1.38}
                    fontSize={58}
                    fontWeight={700}
                  />
                </div>
              )}

              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: 470,
                  transform: 'translate3d(-50%, 0px, 0px)',
                  zIndex: 14,
                }}
              >
                <MemoryRecallStage globalTime={time} appear={s.beat3bOpacity} />
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* BEAT 3C (28.90s – 37.55s): CONTAINED IPHONE + MILESTONE STACK   */}
          {/* =============================================================== */}
          {s.beat3cOpacity > 0.005 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                opacity: s.beat3cOpacity,
              }}
            >
              {time < 31.12 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 60,
                    right: 60,
                    top: 195,
                    opacity: 1 - smoothstep(30.82, 31.08, time),
                    zIndex: 30,
                  }}
                >
                  <ArabicKineticText
                    segments={[
                      { text: 'وأول ما يقول', tone: 'primary' },
                      { text: '«بدي إياها»', tone: 'amber' },
                    ]}
                    time={time}
                    startSec={29.0}
                    phraseDuration={1.55}
                    fontSize={58}
                    fontWeight={700}
                  />
                </div>
              )}

              {time >= 31.06 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 60,
                    right: 60,
                    top: 122,
                    opacity:
                      smoothstep(31.06, 31.26, time) *
                      (1 - smoothstep(35.62, 35.92, time)),
                    zIndex: 30,
                  }}
                >
                  <ArabicKineticText
                    segments={[
                      { text: 'بيحجز الطلب ويرتب التوصيل', tone: 'primary' },
                    ]}
                    time={time}
                    startSec={31.1}
                    phraseDuration={1.75}
                    fontSize={50}
                    fontWeight={700}
                  />
                  {time >= 33.25 && (
                    <div style={{ marginTop: 8 }}>
                      <ArabicKineticText
                        segments={[
                          { text: 'وبيبعتلك', tone: 'primary' },
                          { text: 'البيعة مؤكدة', tone: 'emerald' },
                          { text: 'على تليفونك', tone: 'cyan' },
                        ]}
                        time={time}
                        startSec={33.32}
                        phraseDuration={1.85}
                        fontSize={48}
                        fontWeight={700}
                      />
                    </div>
                  )}
                </div>
              )}

              <ArabicInstagramDmStage
                globalTime={time}
                audioAmplitude={audioAmp}
                appear={s.beat3cOpacity}
              />
            </div>
          )}

          {/* =============================================================== */}
          {/* BEAT 4 (37.55s – 42.84s): ORBITAL PETAL LOCKUP & «أورا» CTA     */}
          {/* =============================================================== */}
          {s.beat4Opacity > 0.005 && (() => {
            const dockU = clamp01((time - 37.55) / 0.5);
            const dockEased = expoOut(dockU);
            const dockPt = evalCubicBezier2D(
              [220, 180],
              [340, 320],
              [650, 520],
              [540, 708],
              dockEased
            );
            const orbLocked = time >= 38.05;

            const petalOrbitProgress = cubicBezier(0.32, 0.88, 0.32, 1)(
              clamp01((time - 38.05) / 0.53)
            );
            const petalsOrbitDeg = orbLocked ? lerp(-180, 0, petalOrbitProgress) : -180;

            const ignitionAge = time - 38.55;
            const radianceBurst = evalGaussianImpact(ignitionAge, 3.2);
            const postIgnition = smoothstep(38.5, 38.78, time);

            const breathA = Math.sin(Math.max(0, ignitionAge) * 2.2) * 0.032;
            const breathB = Math.cos(Math.max(0, ignitionAge) * 2.2) * 0.04;
            const petalsScale = lerp(0.9, 1, s.emblemAppear) * (1 + radianceBurst * 0.03);

            const petalsSize = 206;
            const coreSize = (petalsSize * 320) / 700;

            return (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  isolation: 'isolate',
                  opacity: s.beat4Opacity,
                }}
              >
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
                    opacity:
                      0.35 * s.emblemAppear +
                      postIgnition * (0.42 + radianceBurst * 0.45),
                    pointerEvents: 'none',
                  }}
                />

                {!orbLocked && time >= 37.55 && (
                  <CrystalCoreOrb
                    x={dockPt.x}
                    y={dockPt.y}
                    size={lerp(56, coreSize, dockEased)}
                    opacity={smoothstep(37.55, 37.66, time)}
                    vx={dockPt.dx * 0.08}
                    vy={dockPt.dy * 0.08}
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
                  <div
                    style={{
                      position: 'relative',
                      width: 286,
                      height: 286,
                      opacity: s.emblemAppear,
                      transform: `scale(${lerp(0.9, 1, s.emblemAppear).toFixed(3)})`,
                    }}
                  >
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

                    <ObsidianGlassCard
                      variant="obsidian"
                      borderRadius={78}
                      padding={0}
                      backdropBlur={28}
                      sheenProgress={ignitionAge >= 0 ? clamp01(ignitionAge / 1.15) : -1}
                      causticTime={time}
                      surge={radianceBurst}
                      activeGlow={0.6 + postIgnition * 0.4}
                      overlay={
                        <BorderBeam
                          angleDeg={(time * 105) % 360}
                          borderRadius={78}
                          borderWidth={2.2}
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

                          {postIgnition > 0.02 && (
                            <svg
                              width={petalsSize}
                              height={petalsSize}
                              viewBox="0 0 206 206"
                              style={{
                                position: 'absolute',
                                inset: 0,
                                opacity: clamp01(
                                  postIgnition * (0.78 + radianceBurst * 0.45)
                                ),
                                pointerEvents: 'none',
                                mixBlendMode: 'screen',
                              }}
                            >
                              <defs>
                                <radialGradient id="ar-petal-link-glow" cx="50%" cy="50%" r="50%">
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
                                  stroke="url(#ar-petal-link-glow)"
                                  strokeWidth={(2.2 + radianceBurst * 1.4).toFixed(2)}
                                  strokeLinecap="round"
                                />
                              ))}
                            </svg>
                          )}
                        </div>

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
                    </ObsidianGlassCard>
                  </div>

                  {/* Brand Wordmark */}
                  <div
                    dir="ltr"
                    style={{
                      marginTop: 48,
                      fontFamily: "'Inter', sans-serif",
                      fontSize: 74,
                      fontWeight: 700,
                      letterSpacing: '-0.03em',
                      backgroundImage:
                        'linear-gradient(180deg, #FFFFFF 0%, #E0F2FE 56%, #38BDF8 100%)',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      opacity: smoothstep(37.7, 38.25, time),
                      transform: `translate3d(0px, ${lerp(24, 0, expoOut(clamp01((time - 37.7) / 0.65))).toFixed(1)}px, 0px)`,
                    }}
                  >
                    AutoAura
                  </div>

                  {/* Arabic CTA Line 1: اكتب «أورا» بالتعليقات */}
                  <div style={{ marginTop: 34, maxWidth: 840 }}>
                    <ArabicKineticText
                      segments={[
                        { text: 'اكتب', tone: 'primary' },
                        { text: '«أورا»', tone: 'amber' },
                        { text: 'بالتعليقات', tone: 'primary' },
                      ]}
                      time={time}
                      startSec={38.94}
                      phraseDuration={1.25}
                      fontSize={52}
                      fontWeight={700}
                      maxWidth={840}
                      shimmerBoost={1.65}
                    />
                  </div>

                  {/* Arabic CTA Line 2 */}
                  <div style={{ marginTop: 14, maxWidth: 840 }}>
                    <ArabicKineticText
                      segments={[
                        { text: 'عشان تجربه', tone: 'primary' },
                        { text: 'لايف', tone: 'cyan' },
                        { text: 'على البزنس تبعك', tone: 'primary' },
                      ]}
                      time={time}
                      startSec={40.05}
                      phraseDuration={1.7}
                      fontSize={44}
                      fontWeight={600}
                      maxWidth={840}
                    />
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Optical Refractive Lens Portal (Beat 2 -> Beat 3A) */}
        <RefractiveLensPortal time={time} />

        {/* Whip-Pan Light-Streak Speed Lines */}
        <WhipSpeedLines intensity={s.speedStreakIntensity} />

        {/* Diagonal Specular Glass Glint Tied to Camera Motion */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(118deg, transparent ${(glintPos - 14).toFixed(1)}%, rgba(186, 230, 253, 0.04) ${glintPos.toFixed(1)}%, transparent ${(glintPos + 14).toFixed(1)}%)`,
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
          <filter id="ae-ar-35mm-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.82"
              numOctaves="3"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#ae-ar-35mm-grain)" />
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

export default AutoAuraArabicReel;
