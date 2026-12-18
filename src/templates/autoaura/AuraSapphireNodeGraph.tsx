import React from 'react';
import { CheckCircle2, Mic, Sparkles } from 'lucide-react';
import {
  LiquidGlassCard,
} from '../../components/liquid-glass';
import { AnimatedBeam, BorderBeam } from '../../components/ui';
import {
  clamp01,
  cubicBezier,
  evalCatmullRom2D,
  evalGaussianImpact,
  evalSpring,
  lerp,
  smoothstep,
} from '../../engine/math';
import { CrystalCoreOrb } from './CrystalCoreOrb';

const expoOut = cubicBezier(0.19, 1, 0.22, 1);

export interface AuraSapphireNodeGraphProps {
  /** Global timeline time in seconds (0.0 -> 32.33s) */
  globalTime: number;
  /** Instantaneous normalized voiceover RMS amplitude (0..1) */
  audioAmplitude: number;
  /** Graph entrance local elapsed time (starts at ~5.65s) */
  graphElapsed: number;
}

/**
 * Enlarged (+15% visual scale) 2.5D Sapphire Node Graph synchronized frame-for-frame
 * with `public/audio/voiceover.mp3`:
 * - 8.85s (F531): Instagram specular sweep + AnimatedBeam pulse
 * - 9.78s (F587): WhatsApp specular sweep + AnimatedBeam pulse
 * - 10.38s (F623): Messenger specular sweep + AnimatedBeam pulse
 * - 11.45s (F687): Aura Flash V5 core ignition
 * - 12.35s (F741): "Human like Voice" highlight + Liquid Glass Voice Note Waveform Pill (0:08)
 * - 13.80s (F828): Smart Texts outcome pill ignition
 */
export const AuraSapphireNodeGraph: React.FC<AuraSapphireNodeGraphProps> = ({
  globalTime,
  audioAmplitude,
  graphElapsed,
}) => {
  const springCfg = { mass: 0.9, stiffness: 210, damping: 24 };

  // Staggered node entrances immediate at Beat 2 entry (5.58s -> all 3 channels & AI Core ready by F365 / 6.08s)
  const igSpring = evalSpring(Math.max(0, graphElapsed - 0.02), springCfg);
  const waSpring = evalSpring(Math.max(0, graphElapsed - 0.06), springCfg);
  const msSpring = evalSpring(Math.max(0, graphElapsed - 0.10), springCfg);
  const aiSpring = evalSpring(Math.max(0, graphElapsed - 0.04), {
    mass: 1.0,
    stiffness: 195,
    damping: 22,
  });

  // Base Bezier conduits draw in softly before spoken triggers fire
  const inBeamDraw1 = expoOut(clamp01((graphElapsed - 0.75) / 0.75));
  const inBeamDraw2 = expoOut(clamp01((graphElapsed - 0.9) / 0.75));
  const inBeamDraw3 = expoOut(clamp01((graphElapsed - 1.05) / 0.75));

  // Spoken trigger bursts matching voiceover.mp3 timestamps!
  // Spin-up reactor phase: F335–F515 (5.58s–8.58s inside Aura Flash V5)
  // Ignited launch -> Cable traversal: 8.65s IG | 9.55s WA | 10.35s MS -> back into AI Core 11.20s
  const reactorU = clamp01((globalTime - 5.58) / 3.0);
  const chargeProgress = smoothstep(5.58, 8.58, globalTime);
  const inReactorSpinUp = globalTime >= 5.58 && globalTime < 8.58;

  const igPowerUp = smoothstep(8.55, 8.85, globalTime);
  const waPowerUp = smoothstep(9.42, 9.75, globalTime);
  const msPowerUp = smoothstep(10.22, 10.52, globalTime);

  const igTriggerAge = globalTime - 8.75;
  const waTriggerAge = globalTime - 9.65;
  const msTriggerAge = globalTime - 10.45;

  const triggerHighlight = (age: number) =>
    age < 0
      ? 0
      : clamp01(
          evalGaussianImpact(age, 4.2) * 0.9 +
            smoothstep(0.0, 0.14, age) * (1 - smoothstep(0.45, 1.35, age)) * 0.45
        );

  const igHighlight = clamp01(triggerHighlight(igTriggerAge));
  const waHighlight = clamp01(triggerHighlight(waTriggerAge));
  const msHighlight = clamp01(triggerHighlight(msTriggerAge));

  // Traveling energy packets triggered at exact spoken word timestamps (0..1 over 0.85s)
  const pulsePacket = (age: number, loopAfterSec: number) => {
    if (age < 0) return { active: false, phase: 0, opacity: 0 };
    if (age <= 0.95) {
      return {
        active: true,
        phase: clamp01(age / 0.9),
        opacity: 1,
      };
    }
    const post = age - 0.95;
    if (post > loopAfterSec) {
      return {
        active: true,
        phase: (post * 0.62) % 1,
        opacity: 0.72,
      };
    }
    return { active: false, phase: 0, opacity: 0 };
  };

  const igPkt = pulsePacket(igTriggerAge, 0.35);
  const waPkt = pulsePacket(waTriggerAge, 0.25);
  const msPkt = pulsePacket(msTriggerAge, 0.2);

  // Beat 3A: AI Core ("AutoAura replies..." ~11.45s) & Voice Notes (~12.35s) & Smart Texts (~13.80s)
  const aiIgnite = smoothstep(11.35, 11.75, globalTime);
  const voiceNoteSpring = evalSpring(Math.max(0, globalTime - 12.25), springCfg);
  const smartTextSpring = evalSpring(Math.max(0, globalTime - 13.75), springCfg);

  const outBeamDraw1 = expoOut(clamp01((globalTime - 12.15) / 0.55));
  const outBeamDraw2 = expoOut(clamp01((globalTime - 13.65) / 0.55));

  const outPhase1 = (Math.max(0, globalTime - 12.35) * 0.72) % 1;
  const outPhase2 = (Math.max(0, globalTime - 13.85) * 0.72) % 1;

  // Smooth single-crest Gaussian impact envelopes (rate = 9 -> t * exp(-t * 9), peak at ~6.7 frames, 0 strobing)
  const coreImpactSurge = clamp01(
    evalGaussianImpact(globalTime - 9.48, 9) * 0.62 +
      evalGaussianImpact(globalTime - 10.25, 9) * 0.74 +
      evalGaussianImpact(globalTime - 11.08, 9) * 0.88 +
      evalGaussianImpact(globalTime - 11.42, 7.5) * 1.0
  );

  const impactAtCore = clamp01(
    Math.max(
      igPkt.active && igPkt.phase > 0.78 ? smoothstep(0.78, 1.0, igPkt.phase) : 0,
      waPkt.active && waPkt.phase > 0.78 ? smoothstep(0.78, 1.0, waPkt.phase) : 0,
      msPkt.active && msPkt.phase > 0.78 ? smoothstep(0.78, 1.0, msPkt.phase) : 0
    )
  );

  // --------------------------------------------------------------------------
  // ENLARGED (+15% SCALE) GRAPH COORDINATES (900px x 620px base -> 1035 x 713 visual)
  // Exact bounding boxes measured from 2336x1752 PNGs:
  // - Channel PNGs: X[0.127..0.873], Y[0.292..0.708]
  // - AI Core PNG:  X[0.271..0.729], Y[0.205..0.790]
  // --------------------------------------------------------------------------
  const chW = 296;
  const chH = 222;
  const chLeft = 16; // Visible card spans X: 53.6 -> 274.4
  const chRightPortX = chLeft + chW * 0.873; // 274.4

  const igCenterY = 122;
  const waCenterY = 310;
  const msCenterY = 498;

  const aiW = 410;
  const aiH = 307.5;
  const aiLeft = 242; // Visible card spans X: 353.1 -> 540.9
  const aiCenterY = 310;
  const aiLeftPortX = aiLeft + aiW * 0.271; // 353.1
  const aiRightPortX = aiLeft + aiW * 0.729; // 540.9

  const outLeft = 602;
  const outWidth = 258; // Visible cards span X: 602 -> 860 (safe inside 1080px even at 1.15x * 1.08x!)
  const voiceCenterY = 218;
  const textCenterY = 408;

  // Cubic-Bezier cables connecting exact PNG card edges (including 4px S-curve on middle WhatsApp conduit)
  const pathIgToAi = `M ${chRightPortX.toFixed(1)} ${igCenterY} C ${(chRightPortX + 54).toFixed(1)} ${igCenterY}, ${(aiLeftPortX - 52).toFixed(1)} ${aiCenterY - 22}, ${aiLeftPortX.toFixed(1)} ${aiCenterY - 18}`;
  const pathWaToAi = `M ${chRightPortX.toFixed(1)} ${waCenterY} C ${(chRightPortX + 34).toFixed(1)} ${waCenterY - 4}, ${(aiLeftPortX - 34).toFixed(1)} ${aiCenterY + 4}, ${aiLeftPortX.toFixed(1)} ${aiCenterY}`;
  const pathMsToAi = `M ${chRightPortX.toFixed(1)} ${msCenterY} C ${(chRightPortX + 54).toFixed(1)} ${msCenterY}, ${(aiLeftPortX - 52).toFixed(1)} ${aiCenterY + 22}, ${aiLeftPortX.toFixed(1)} ${aiCenterY + 18}`;

  const pathAiToVoice = `M ${aiRightPortX.toFixed(1)} ${aiCenterY - 14} C ${(aiRightPortX + 42).toFixed(1)} ${aiCenterY - 14}, ${(outLeft - 42).toFixed(1)} ${voiceCenterY}, ${outLeft} ${voiceCenterY}`;
  const pathAiToText = `M ${aiRightPortX.toFixed(1)} ${aiCenterY + 14} C ${(aiRightPortX + 42).toFixed(1)} ${aiCenterY + 14}, ${(outLeft - 42).toFixed(1)} ${textCenterY}, ${outLeft} ${textCenterY}`;

  // Order matches spoken voiceover sequence: Instagram -> WhatsApp -> Messenger
  const channelNodes = [
    {
      id: 'ig',
      src: '/nodes/insta-node.png',
      alt: 'Instagram Connected',
      centerY: igCenterY,
      spring: igSpring,
      highlight: igHighlight,
      powerUp: igPowerUp,
      triggerAge: igTriggerAge,
      glow: 'rgba(56, 189, 248, 0.45)',
    },
    {
      id: 'wa',
      src: '/nodes/whatsapp-node.png',
      alt: 'WhatsApp Connected',
      centerY: waCenterY,
      spring: waSpring,
      highlight: waHighlight,
      powerUp: waPowerUp,
      triggerAge: waTriggerAge,
      glow: 'rgba(16, 185, 129, 0.48)',
    },
    {
      id: 'ms',
      src: '/nodes/messenger-node.png',
      alt: 'Messenger Connected',
      centerY: msCenterY,
      spring: msSpring,
      highlight: msHighlight,
      powerUp: msPowerUp,
      triggerAge: msTriggerAge,
      glow: 'rgba(59, 130, 246, 0.48)',
    },
  ];

  // 28 Voice Note Waveform Bars driven by actual voiceover RMS amplitude
  const waveBarCount = 24;

  const aiCenterX = aiLeft + aiW * 0.5; // 447
  const aiReactorY = aiCenterY - 36; // 274 — exact center of Aura Flash V5 emblem well

  // Beat 2 Core Reactor Spin-Up (5.58s-8.58s) -> Ignited Launch onto IG -> WA -> MS Cables -> Portal
  const orbState = (() => {
    const t = globalTime;
    const fadeIn = smoothstep(5.56, 5.72, t);
    const fadeOut = 1 - smoothstep(11.42, 11.62, t);
    const op = fadeIn * fadeOut;
    if (op <= 0.01) return null;

    // Phase 1 (5.58s - 8.58s | F335 - F515): Core Reactor Turbine Spin-Up locked inside Aura Flash V5
    // Angular velocity ramps exponentially from 40 deg/s -> 1,440 deg/s:
    // θ(t) = ∫(40 + 1400 * u^2.4) dt = 40*tLocal + (1400 * 3.0 / 3.4) * u^3.4
    // Crisp 28px->38px size keeps the 4 outer AutoAura petals clearly visible around the spinning core
    if (t < 8.58) {
      const tLocal = t - 5.58;
      const turbineDeg = 40 * tLocal + 1235.29 * Math.pow(reactorU, 3.4);
      return {
        x: aiCenterX,
        y: aiReactorY,
        vx: 0,
        vy: 0,
        size: lerp(30, 40, chargeProgress),
        rotateDeg: turbineDeg,
        glowIntensity: lerp(0.55, 1.45, chargeProgress),
        cyanIntensity: lerp(0.52, 1.0, chargeProgress),
        motionBlur: 0,
        op,
      };
    }

    // Phase 2 (8.58s - 11.55s | F515 - F693): Ignited launch onto IG cable -> WA -> MS -> AI Core
    const u = clamp01((t - 8.58) / 2.97);
    const cablePts: [number, number][] = [
      [aiCenterX, aiReactorY],
      [355, 145],
      [chRightPortX, igCenterY],
      [318, 175],
      [aiLeftPortX, aiCenterY - 18],
      [318, 260],
      [chRightPortX, waCenterY],
      [316, waCenterY],
      [aiLeftPortX, aiCenterY],
      [322, 390],
      [chRightPortX, msCenterY],
      [320, 425],
      [aiLeftPortX, aiCenterY + 18],
      [aiCenterX, aiReactorY],
    ];
    const pt = evalCatmullRom2D(cablePts, u);
    const vx = pt.dx * 0.04;
    const vy = pt.dy * 0.04;
    const speed = Math.hypot(vx, vy);
    const postLaunchDeg = 1355.29 + (t - 8.58) * 980;
    return {
      x: pt.x,
      y: pt.y,
      vx,
      vy,
      size: lerp(46, 40, smoothstep(0.15, 0.9, u)),
      rotateDeg: postLaunchDeg,
      glowIntensity: 1.18 + coreImpactSurge * 0.35,
      cyanIntensity: 1.0,
      motionBlur: clamp01(speed / 24),
      op,
    };
  })();

  return (
    <div
      style={{
        position: 'relative',
        isolation: 'isolate',
        backfaceVisibility: 'hidden',
        transformStyle: 'flat',
        willChange: 'transform, opacity',
        width: 900,
        height: 620,
        transform: 'scale(1.15)',
        transformOrigin: 'center center',
      }}
    >
      {/* LAYER 1: SVG Cubic-Bezier Energy Cables */}
      <svg
        width={900}
        height={620}
        viewBox="0 0 900 620"
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'visible',
          pointerEvents: 'none',
          zIndex: 4,
        }}
      >
        <AnimatedBeam
          id="ig-ai-v3"
          pathD={pathIgToAi}
          x1={chRightPortX}
          y1={igCenterY}
          x2={aiLeftPortX}
          y2={aiCenterY - 18}
          drawProgress={inBeamDraw1}
          packetPhase={igPkt.phase}
          packetOpacity={igPkt.active ? igPkt.opacity : 0}
          gradientStartColor="#2563EB"
          gradientStopColor="#00E5FF"
          approxLength={240}
        />
        <AnimatedBeam
          id="wa-ai-v3"
          pathD={pathWaToAi}
          x1={chRightPortX}
          y1={waCenterY}
          x2={aiLeftPortX}
          y2={aiCenterY}
          drawProgress={inBeamDraw2}
          packetPhase={waPkt.phase}
          packetOpacity={waPkt.active ? waPkt.opacity : 0}
          gradientStartColor="#10B981"
          gradientStopColor="#22D3EE"
          approxLength={150}
        />
        <AnimatedBeam
          id="ms-ai-v3"
          pathD={pathMsToAi}
          x1={chRightPortX}
          y1={msCenterY}
          x2={aiLeftPortX}
          y2={aiCenterY + 18}
          drawProgress={inBeamDraw3}
          packetPhase={msPkt.phase}
          packetOpacity={msPkt.active ? msPkt.opacity : 0}
          gradientStartColor="#3B82F6"
          gradientStopColor="#22D3EE"
          approxLength={240}
        />

        <AnimatedBeam
          id="ai-voice-v3"
          pathD={pathAiToVoice}
          x1={aiRightPortX}
          y1={aiCenterY - 14}
          x2={outLeft}
          y2={voiceCenterY}
          drawProgress={outBeamDraw1}
          packetPhase={outPhase1}
          packetOpacity={globalTime > 12.25 ? 1 : 0}
          gradientStartColor="#22D3EE"
          gradientStopColor="#38BDF8"
          approxLength={140}
        />
        <AnimatedBeam
          id="ai-text-v3"
          pathD={pathAiToText}
          x1={aiRightPortX}
          y1={aiCenterY + 14}
          x2={outLeft}
          y2={textCenterY}
          drawProgress={outBeamDraw2}
          packetPhase={outPhase2}
          packetOpacity={globalTime > 13.75 ? 1 : 0}
          gradientStartColor="#38BDF8"
          gradientStopColor="#10B981"
          approxLength={140}
        />

        {inBeamDraw2 > 0.35 && (
          <circle
            cx={aiLeftPortX}
            cy={aiCenterY}
            r={4.5 + (impactAtCore + aiIgnite) * 2.5}
            fill="#22D3EE"
            opacity={0.72 + impactAtCore * 0.28}
          />
        )}
        {outBeamDraw1 > 0.35 && (
          <circle
            cx={aiRightPortX}
            cy={aiCenterY}
            r={4.5 + aiIgnite * 2}
            fill="#38BDF8"
            opacity={0.85}
          />
        )}
      </svg>

      {/* LAYER 2: Left Column — Interactive Dormant-to-Active Liquid Glass PNG Nodes */}
      {channelNodes.map((node) => {
        const xOffset = lerp(-44, 0, node.spring);
        const scale = lerp(0.86, 1 + node.highlight * 0.024, node.spring);
        const win: [number, number] =
          node.id === 'ig'
            ? [8.55, 9.35]
            : node.id === 'wa'
              ? [9.25, 10.15]
              : [9.95, 10.85];
        const u = clamp01((globalTime - win[0]) / (win[1] - win[0]));
        const rise = smoothstep(win[0], win[0] + 0.16, globalTime);
        const peakBell =
          globalTime >= win[0] && globalTime <= win[1] ? Math.sin(u * Math.PI) : 0;
        const postRest = smoothstep(win[1] - 0.15, win[1] + 0.18, globalTime) * 0.42;
        const ig = clamp01(Math.max(peakBell, postRest) * rise);
        const maskUrl = `url(${node.src})`;

        return (
          <div
            key={node.id}
            style={{
              position: 'absolute',
              left: chLeft,
              top: node.centerY - chH / 2,
              width: chW,
              height: chH,
              isolation: 'isolate',
              backfaceVisibility: 'hidden',
              transformStyle: 'flat',
              willChange: 'transform, opacity',
              opacity: clamp01(node.spring * 1.4),
              transform: `translate3d(${xOffset.toFixed(1)}px, 0px, 0px) scale(${scale.toFixed(3)})`,
              zIndex: 6,
            }}
          >
            {/* Base Layer (z-index: 1): Crisp Original PNG + Luminous Contour Rim */}
            <img
              src={node.src}
              alt={node.alt}
              decoding="sync"
              style={{
                position: 'relative',
                zIndex: 1,
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                mixBlendMode: 'normal',
                opacity: 1,
                filter: `drop-shadow(0 22px 46px rgba(0, 12, 36, 0.85)) drop-shadow(0 0 1px rgba(186, 230, 253, ${(0.25 + 0.75 * ig).toFixed(2)})) drop-shadow(0 0 12px rgba(56, 189, 248, ${(0.12 + 0.55 * ig).toFixed(2)})) brightness(${(0.94 + ig * 0.16).toFixed(2)}) saturate(${(1.0 + ig * 0.14).toFixed(2)})`,
                display: 'block',
              }}
            />

            {/* Exact Alpha-Masked Interactive Glass Shader Overlay (z-index: 2, zero rectangular boxes) */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 2,
                pointerEvents: 'none',
                overflow: 'hidden',
                mixBlendMode: 'screen',
                maskImage: maskUrl,
                WebkitMaskImage: maskUrl,
                maskSize: '100% 100%',
                WebkitMaskSize: '100% 100%',
                maskRepeat: 'no-repeat',
                WebkitMaskRepeat: 'no-repeat',
                background: `linear-gradient(138deg, rgba(255,255,255,${(0.10 + 0.24 * ig).toFixed(2)}) 0%, rgba(125,211,252,${(0.04 + 0.14 * ig).toFixed(2)}) 42%, transparent 66%)`,
              }}
            >
              {peakBell > 0.01 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: '-10% -30%',
                    background: `linear-gradient(110deg, transparent 18%, rgba(224, 242, 254, ${(0.72 * ig).toFixed(2)}) 50%, transparent 82%)`,
                    opacity: peakBell,
                    transform: `translate3d(${lerp(-75, 75, u).toFixed(1)}%, 0, 0)`,
                  }}
                />
              )}
            </div>
          </div>
        );
      })}

      {/* LAYER 3: Center Hero Hub — Crisp Original Aura Flash V5 PNG + Tight BorderBeam Laser */}
      <div
        style={{
          position: 'absolute',
          left: aiLeft,
          top: aiCenterY - aiH / 2,
          width: aiW,
          height: aiH,
          isolation: 'isolate',
          backfaceVisibility: 'hidden',
          transformStyle: 'flat',
          willChange: 'transform, opacity',
          opacity: clamp01(aiSpring * 1.35),
          transform: `scale(${(lerp(0.82, 1, aiSpring) * (1 + aiIgnite * 0.025 + coreImpactSurge * 0.025)).toFixed(3)})`,
          zIndex: 9,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '18%',
            right: '18%',
            top: '12%',
            bottom: '18%',
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(34, 211, 238, 0.58) 0%, rgba(29, 78, 216, 0.36) 46%, transparent 74%)',
            filter: 'blur(34px)',
            opacity:
              0.38 +
              clamp01(
                chargeProgress * 0.42 +
                  impactAtCore * 0.4 +
                  coreImpactSurge * 0.5 +
                  aiIgnite * 0.6
              ) *
                0.5,
            pointerEvents: 'none',
          }}
        />

        {/* Core Reactor Concentric Charging Ripples (mixBlendMode screen — keeps petals 100% visible) */}
        {inReactorSpinUp && (
          <>
            {[0, 0.5].map((phaseOff) => {
              const rp = ((globalTime - 5.58) * 1.15 + phaseOff) % 1;
              const rSize = lerp(34, 96, rp);
              return (
                <div
                  key={phaseOff}
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: aiW * 0.5,
                    top: aiH * 0.385,
                    width: rSize,
                    height: rSize,
                    borderRadius: '50%',
                    transform: 'translate3d(-50%, -50%, 0)',
                    mixBlendMode: 'screen',
                    border: `${lerp(1.1, 2.0, chargeProgress).toFixed(1)}px solid rgba(0, 229, 255, ${(Math.sin(rp * Math.PI) * (0.28 + chargeProgress * 0.58)).toFixed(2)})`,
                    boxShadow: `0 0 ${Math.round(6 + chargeProgress * 16)}px rgba(0, 229, 255, ${(Math.sin(rp * Math.PI) * chargeProgress * 0.45).toFixed(2)})`,
                    pointerEvents: 'none',
                    zIndex: 12,
                  }}
                />
              );
            })}
          </>
        )}

        {/* Base Layer + Interactive Alpha-Masked Glass Shader for Aura Flash V5 */}
        {(() => {
          const spinU = clamp01((globalTime - 7.6) / 0.98);
          const spinActive = globalTime >= 7.6 && globalTime <= 8.58;
          const spinPulse = spinActive ? Math.sin(spinU * Math.PI) * 0.85 : 0;
          const convU = clamp01((globalTime - 10.95) / 0.93);
          const convActive = globalTime >= 10.95 && globalTime <= 11.88;
          const convRise = smoothstep(10.95, 11.2, globalTime);
          const aiIg = clamp01(Math.max(spinPulse, convRise, coreImpactSurge * 0.85));
          const sweepU = convActive ? convU : spinU;
          const sweepAlpha = convActive
            ? Math.sin(convU * Math.PI)
            : spinActive
              ? Math.sin(spinU * Math.PI)
              : 0;
          const aiMask = 'url(/nodes/ai-node.png)';

          return (
            <>
              <img
                src="/nodes/ai-node.png"
                alt="Aura Flash V5"
                decoding="sync"
                style={{
                  position: 'relative',
                  zIndex: 1,
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  mixBlendMode: 'normal',
                  opacity: 1,
                  filter: `drop-shadow(0 28px 60px rgba(0, 12, 36, 0.88)) drop-shadow(0 0 1px rgba(186, 230, 253, ${(0.25 + 0.75 * aiIg).toFixed(2)})) drop-shadow(0 0 12px rgba(56, 189, 248, ${(0.12 + 0.55 * aiIg).toFixed(2)})) brightness(${(0.96 + aiIg * 0.16).toFixed(2)})`,
                  display: 'block',
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: 2,
                  pointerEvents: 'none',
                  overflow: 'hidden',
                  mixBlendMode: 'screen',
                  maskImage: aiMask,
                  WebkitMaskImage: aiMask,
                  maskSize: '100% 100%',
                  WebkitMaskSize: '100% 100%',
                  maskRepeat: 'no-repeat',
                  WebkitMaskRepeat: 'no-repeat',
                  background: `linear-gradient(138deg, rgba(255,255,255,${(0.10 + 0.24 * aiIg).toFixed(2)}) 0%, rgba(125,211,252,${(0.04 + 0.14 * aiIg).toFixed(2)}) 42%, transparent 66%)`,
                }}
              >
                {sweepAlpha > 0.01 && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: '-10% -30%',
                      background: `linear-gradient(110deg, transparent 18%, rgba(224, 242, 254, ${(0.72 * aiIg).toFixed(2)}) 50%, transparent 82%)`,
                      opacity: sweepAlpha,
                      transform: `translate3d(${lerp(-75, 75, sweepU).toFixed(1)}%, 0, 0)`,
                    }}
                  />
                )}
              </div>
            </>
          );
        })()}

        {/* Focus Rim Spotlight around the "Human like Voice" pill at bottom of ai-node.png */}
        {aiIgnite > 0.02 && (
          <div
            style={{
              position: 'absolute',
              left: '35.5%',
              right: '35.5%',
              bottom: '20.5%',
              height: '9.5%',
              borderRadius: 999,
              border: `1.5px solid rgba(34, 211, 238, ${(0.45 + audioAmplitude * 0.55).toFixed(2)})`,
              boxShadow: `0 0 ${(14 + audioAmplitude * 16).toFixed(0)}px rgba(34, 211, 238, 0.65)`,
              opacity: aiIgnite,
              pointerEvents: 'none',
            }}
          />
        )}
      </div>

      {/* LAYER 4: Right Column — Voice Note Waveform Pill (0:08) + Smart Texts Pill */}
      {/* Pill 1: Liquid Glass Voice Note Waveform Pill (0:08) pulsing with voiceover.mp3 */}
      <div
        style={{
          position: 'absolute',
          left: outLeft,
          top: voiceCenterY - 66,
          width: outWidth,
          opacity: clamp01(voiceNoteSpring * 1.4),
          transform: `translate3d(${lerp(42, 0, voiceNoteSpring).toFixed(1)}px, 0, 28px) scale(${lerp(0.9, 1, voiceNoteSpring).toFixed(3)})`,
          zIndex: 8,
        }}
      >
        <LiquidGlassCard
          variant="thick"
          borderRadius={26}
          padding="18px 20px"
          backdropBlur={0}
          sheenOffset={Math.sin(globalTime * 1.3) * 0.6}
          overlay={
            <BorderBeam
              angleDeg={(globalTime * 120) % 360}
              borderRadius={26}
              borderWidth={1.8}
              colorFrom="#00E5FF"
              colorMid="#2563EB"
              colorTo="#38BDF8"
              opacity={0.85}
            />
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 9,
                    background: 'linear-gradient(135deg, #22D3EE 0%, #2563EB 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Mic size={15} color="#FFFFFF" />
                </div>
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                    color: '#F8FAFC',
                  }}
                >
                  Human Voice Note
                </span>
              </div>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  fontVariantNumeric: 'tabular-nums',
                  color: '#38BDF8',
                }}
              >
                0:14
              </span>
            </div>

            {/* 24 Audio-Synced Waveform Bars */}
            <div
              style={{
                height: 38,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 3,
                padding: '0 4px',
              }}
            >
              {Array.from({ length: waveBarCount }).map((_, bIdx) => {
                const norm = bIdx / (waveBarCount - 1);
                const waveProfile =
                  0.35 +
                  0.65 *
                    Math.abs(
                      Math.sin(globalTime * 9.5 + bIdx * 0.65) *
                        Math.cos(norm * Math.PI - 0.3)
                    );
                const h = clamp01(0.18 + (0.28 + audioAmplitude * 0.95) * waveProfile);
                const active = norm <= clamp01((globalTime - 12.3) / 4.8);

                return (
                  <div
                    key={bIdx}
                    style={{
                      width: 4.5,
                      height: `${Math.round(h * 36)}px`,
                      borderRadius: 999,
                      background: active
                        ? 'linear-gradient(180deg, #E0F2FE 0%, #22D3EE 60%, #2563EB 100%)'
                        : 'rgba(148, 163, 184, 0.32)',
                      boxShadow: active
                        ? '0 0 8px rgba(34, 211, 238, 0.5)'
                        : 'none',
                    }}
                  />
                );
              })}
            </div>
          </div>
        </LiquidGlassCard>
      </div>

      {/* Pill 2: Smart Texts & Closer Reply Pill */}
      <div
        style={{
          position: 'absolute',
          left: outLeft,
          top: textCenterY - 56,
          width: outWidth,
          opacity: clamp01(smartTextSpring * 1.4),
          transform: `translate3d(${lerp(42, 0, smartTextSpring).toFixed(1)}px, 0, 28px) scale(${lerp(0.9, 1, smartTextSpring).toFixed(3)})`,
          zIndex: 8,
        }}
      >
        <LiquidGlassCard
          variant="emerald"
          borderRadius={26}
          padding="18px 20px"
          backdropBlur={0}
          sheenOffset={Math.cos(globalTime * 1.2) * 0.6}
          overlay={
            <BorderBeam
              angleDeg={((globalTime * 120) + 180) % 360}
              borderRadius={26}
              borderWidth={1.8}
              colorFrom="#10B981"
              colorMid="#22D3EE"
              colorTo="#34D399"
              opacity={0.86}
            />
          }
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 11,
                background: 'linear-gradient(135deg, #34D399 0%, #059669 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Sparkles size={17} color="#022C22" />
            </div>
            <div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: '0.07em',
                  color: '#6EE7B7',
                  textTransform: 'uppercase',
                }}
              >
                Smart Texts
              </div>
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  color: '#FFFFFF',
                  lineHeight: 1.2,
                  marginTop: 2,
                }}
              >
                Closer-Level Replies
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  marginTop: 5,
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'rgba(226, 232, 240, 0.78)',
                }}
              >
                <CheckCircle2 size={13} color="#34D399" />
                Zero Robotic Scripts
              </div>
            </div>
          </div>
        </LiquidGlassCard>
      </div>

      {/* Spinning Reactor / Directional-Blurred AutoAura Crystal Core Orb */}
      {orbState && (
        <CrystalCoreOrb
          x={orbState.x}
          y={orbState.y}
          size={orbState.size}
          opacity={orbState.op}
          vx={orbState.vx}
          vy={orbState.vy}
          rotateDeg={orbState.rotateDeg}
          glowIntensity={orbState.glowIntensity}
          cyanIntensity={orbState.cyanIntensity}
          motionBlur={orbState.motionBlur}
          zIndex={14}
        />
      )}
    </div>
  );
};
