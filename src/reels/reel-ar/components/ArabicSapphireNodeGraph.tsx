import React from 'react';
import { CheckCircle2, Mic, Sparkles } from 'lucide-react';
import { LiquidGlassCard } from '../../../components/liquid-glass';
import { AnimatedBeam, BorderBeam } from '../../../components/ui';
import {
  clamp01,
  cubicBezier,
  evalCatmullRom2D,
  evalGaussianImpact,
  evalSpring,
  lerp,
  smoothstep,
} from '../../../engine/math';
import { CrystalCoreOrb } from '../../../templates/autoaura/CrystalCoreOrb';
import { ARABIC_VOICE_NOTE_LABEL } from '../arabicTimeline';

const expoOut = cubicBezier(0.19, 1, 0.22, 1);

export interface ArabicSapphireNodeGraphProps {
  globalTime: number;
  audioAmplitude: number;
  graphElapsed: number;
}

/**
 * Beat 2 (6.65s – 14.88s | F399 – F893):
 * Omnichannel Sapphire Node Graph synced frame-for-frame with `voiceover-ar.mp3.mp3`:
 * - 6.72s – 8.65s ("فشوف كيف الشغل الصح بيمشي"): Core Reactor Turbine Spin-Up inside Aura Flash V5
 * - 8.75s – 9.65s ("على إنستغرام"): Instagram exact alpha-masked glass ignition + cable launch
 * - 9.78s – 10.45s ("واتساب"): WhatsApp exact alpha-masked glass ignition + cable sweep
 * - 10.45s – 11.20s ("أو ماسنجر"): Messenger exact alpha-masked glass ignition + cable sweep
 * - 11.45s – 14.88s ("أوتو أورا بيجاوب بفويس طبيعي، مش فصحى جامدة"): Aura Flash V5 ignition + RTL output pills
 *
 * STRICT GLASS ARCHITECTURE:
 * - Exact PNG alpha-masked glass (`maskImage: url(<png-src>)`, `mix-blend-mode: screen`)
 *   with Dormant -> Active -> Resting ignition. ZERO rectangular div boxes over PNGs!
 */
export const ArabicSapphireNodeGraph: React.FC<ArabicSapphireNodeGraphProps> = ({
  globalTime,
  audioAmplitude,
  graphElapsed,
}) => {
  const springCfg = { mass: 0.9, stiffness: 210, damping: 24 };

  const igSpring = evalSpring(Math.max(0, graphElapsed - 0.02), springCfg);
  const waSpring = evalSpring(Math.max(0, graphElapsed - 0.06), springCfg);
  const msSpring = evalSpring(Math.max(0, graphElapsed - 0.1), springCfg);
  const aiSpring = evalSpring(Math.max(0, graphElapsed - 0.04), {
    mass: 1.0,
    stiffness: 195,
    damping: 22,
  });

  const inBeamDraw1 = expoOut(clamp01((graphElapsed - 0.18) / 0.52));
  const inBeamDraw2 = expoOut(clamp01((graphElapsed - 0.34) / 0.52));
  const inBeamDraw3 = expoOut(clamp01((graphElapsed - 0.5) / 0.52));

  // Core Reactor spin-up window: 6.68s -> 8.65s (1.97s)
  const spinStart = 6.68;
  const spinEnd = 8.65;
  const spinDur = spinEnd - spinStart;
  const reactorU = clamp01((globalTime - spinStart) / spinDur);
  const chargeProgress = smoothstep(spinStart, spinEnd, globalTime);
  const inReactorSpinUp = globalTime >= spinStart && globalTime < spinEnd;

  // Exact Arabic spoken trigger timestamps (connections draw BEFORE channels ignite!)
  const igTriggerAge = globalTime - 8.82;
  const waTriggerAge = globalTime - 9.86;
  const msTriggerAge = globalTime - 10.38;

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

  const pulsePacket = (age: number, loopAfterSec: number) => {
    if (age < 0) return { active: false, phase: 0, opacity: 0 };
    if (age <= 0.85) {
      return { active: true, phase: clamp01(age / 0.8), opacity: 1 };
    }
    const post = age - 0.85;
    if (post > loopAfterSec) {
      return { active: true, phase: (post * 0.65) % 1, opacity: 0.72 };
    }
    return { active: false, phase: 0, opacity: 0 };
  };

  const igPkt = pulsePacket(igTriggerAge, 0.3);
  const waPkt = pulsePacket(waTriggerAge, 0.25);
  const msPkt = pulsePacket(msTriggerAge, 0.2);

  // "أوتو أورا بيجاوب بفويس طبيعي، مش فصحى جامدة" (11.46s -> 14.74s)
  const aiIgnite = smoothstep(11.42, 11.82, globalTime);
  const voiceNoteSpring = evalSpring(Math.max(0, globalTime - 11.65), springCfg);
  const smartTextSpring = evalSpring(Math.max(0, globalTime - 12.65), springCfg);

  const outBeamDraw1 = expoOut(clamp01((globalTime - 11.55) / 0.48));
  const outBeamDraw2 = expoOut(clamp01((globalTime - 12.52) / 0.48));

  const outPhase1 = (Math.max(0, globalTime - 12.0) * 0.75) % 1;
  const outPhase2 = (Math.max(0, globalTime - 13.1) * 0.75) % 1;

  // Smooth single-crest Gaussian impact envelopes (zero 60Hz strobing)
  const coreImpactSurge = clamp01(
    evalGaussianImpact(globalTime - 9.42, 9) * 0.62 +
      evalGaussianImpact(globalTime - 10.22, 9) * 0.74 +
      evalGaussianImpact(globalTime - 11.12, 9) * 0.88 +
      evalGaussianImpact(globalTime - 11.48, 7.2) * 1.0
  );

  const impactAtCore = clamp01(
    Math.max(
      igPkt.active && igPkt.phase > 0.78 ? smoothstep(0.78, 1.0, igPkt.phase) : 0,
      waPkt.active && waPkt.phase > 0.78 ? smoothstep(0.78, 1.0, waPkt.phase) : 0,
      msPkt.active && msPkt.phase > 0.78 ? smoothstep(0.78, 1.0, msPkt.phase) : 0
    )
  );

  // Exact PNG Bounding Coordinates (900x620 base -> 1.15x visual)
  const chW = 296;
  const chH = 222;
  const chLeft = 16;
  const chRightPortX = chLeft + chW * 0.873;

  const igCenterY = 122;
  const waCenterY = 310;
  const msCenterY = 498;

  const aiW = 410;
  const aiH = 307.5;
  const aiLeft = 242;
  const aiCenterY = 310;
  const aiLeftPortX = aiLeft + aiW * 0.271;
  const aiRightPortX = aiLeft + aiW * 0.729;

  const outLeft = 602;
  const outWidth = 258;
  const voiceCenterY = 218;
  const textCenterY = 408;

  const pathIgToAi = `M ${chRightPortX.toFixed(1)} ${igCenterY} C ${(chRightPortX + 54).toFixed(1)} ${igCenterY}, ${(aiLeftPortX - 52).toFixed(1)} ${aiCenterY - 22}, ${aiLeftPortX.toFixed(1)} ${aiCenterY - 18}`;
  const pathWaToAi = `M ${chRightPortX.toFixed(1)} ${waCenterY} C ${(chRightPortX + 34).toFixed(1)} ${waCenterY - 4}, ${(aiLeftPortX - 34).toFixed(1)} ${aiCenterY + 4}, ${aiLeftPortX.toFixed(1)} ${aiCenterY}`;
  const pathMsToAi = `M ${chRightPortX.toFixed(1)} ${msCenterY} C ${(chRightPortX + 54).toFixed(1)} ${msCenterY}, ${(aiLeftPortX - 52).toFixed(1)} ${aiCenterY + 22}, ${aiLeftPortX.toFixed(1)} ${aiCenterY + 18}`;

  const pathAiToVoice = `M ${aiRightPortX.toFixed(1)} ${aiCenterY - 14} C ${(aiRightPortX + 42).toFixed(1)} ${aiCenterY - 14}, ${(outLeft - 42).toFixed(1)} ${voiceCenterY}, ${outLeft} ${voiceCenterY}`;
  const pathAiToText = `M ${aiRightPortX.toFixed(1)} ${aiCenterY + 14} C ${(aiRightPortX + 42).toFixed(1)} ${aiCenterY + 14}, ${(outLeft - 42).toFixed(1)} ${textCenterY}, ${outLeft} ${textCenterY}`;

  const channelNodes = [
    {
      id: 'ig',
      src: '/nodes/insta-node.png',
      alt: 'Instagram Connected',
      centerY: igCenterY,
      spring: igSpring,
      highlight: igHighlight,
      win: [8.7, 9.65] as [number, number],
    },
    {
      id: 'wa',
      src: '/nodes/whatsapp-node.png',
      alt: 'WhatsApp Connected',
      centerY: waCenterY,
      spring: waSpring,
      highlight: waHighlight,
      win: [9.72, 10.48] as [number, number],
    },
    {
      id: 'ms',
      src: '/nodes/messenger-node.png',
      alt: 'Messenger Connected',
      centerY: msCenterY,
      spring: msSpring,
      highlight: msHighlight,
      win: [10.42, 11.28] as [number, number],
    },
  ];

  const aiCenterX = aiLeft + aiW * 0.5;
  const aiReactorY = aiCenterY - 36;

  // C2-Continuous Crystal Core Orb: Reactor Spin-Up (6.68s-8.65s) -> C2 Catmull-Rom 3-Channel Sweep -> Core Portal
  const orbState = (() => {
    const t = globalTime;
    const fadeIn = smoothstep(6.65, 6.82, t);
    const fadeOut = 1 - smoothstep(14.52, 14.88, t);
    const op = fadeIn * fadeOut;
    if (op <= 0.01) return null;

    if (t < spinEnd) {
      const tLocal = Math.max(0, t - spinStart);
      const turbineDeg = 45 * tLocal + 1120 * Math.pow(reactorU, 2.8);
      return {
        x: aiCenterX,
        y: aiReactorY,
        vx: 0,
        vy: 0,
        size: lerp(30, 42, chargeProgress),
        rotateDeg: turbineDeg,
        glowIntensity: lerp(0.58, 1.45, chargeProgress),
        cyanIntensity: lerp(0.55, 1.0, chargeProgress),
        motionBlur: 0,
        op,
      };
    }

    if (t <= 11.65) {
      const u = clamp01((t - spinEnd) / (11.65 - spinEnd));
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
      return {
        x: pt.x,
        y: pt.y,
        vx,
        vy,
        size: lerp(46, 42, smoothstep(0.15, 0.9, u)),
        rotateDeg: 1210 + (t - spinEnd) * 960,
        glowIntensity: 1.2 + coreImpactSurge * 0.35,
        cyanIntensity: 1.0,
        motionBlur: clamp01(speed / 24),
        op,
      };
    }

    // Core Overdrive Spin inside Aura Flash V5 while output pills illuminate & Refractive Lens Portal opens
    const holdLocal = t - 11.65;
    const overdriveU = smoothstep(13.65, 14.88, t);
    const overdriveSpin = 4090 + holdLocal * 780 + Math.pow(overdriveU, 2.2) * 1650;
    return {
      x: aiCenterX,
      y: aiReactorY,
      vx: 0,
      vy: 0,
      size: 42 + audioAmplitude * 7 + overdriveU * 26,
      rotateDeg: overdriveSpin,
      glowIntensity: 1.32 + audioAmplitude * 0.35 + overdriveU * 0.85,
      cyanIntensity: 1.0,
      motionBlur: 0,
      op,
    };
  })();

  const waveBarCount = 22;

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
          id="ar-ig-ai"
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
          id="ar-wa-ai"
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
          id="ar-ms-ai"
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
          id="ar-ai-voice"
          pathD={pathAiToVoice}
          x1={aiRightPortX}
          y1={aiCenterY - 14}
          x2={outLeft}
          y2={voiceCenterY}
          drawProgress={outBeamDraw1}
          packetPhase={outPhase1}
          packetOpacity={globalTime > 11.95 ? 1 : 0}
          gradientStartColor="#22D3EE"
          gradientStopColor="#38BDF8"
          approxLength={140}
        />
        <AnimatedBeam
          id="ar-ai-text"
          pathD={pathAiToText}
          x1={aiRightPortX}
          y1={aiCenterY + 14}
          x2={outLeft}
          y2={textCenterY}
          drawProgress={outBeamDraw2}
          packetPhase={outPhase2}
          packetOpacity={globalTime > 13.05 ? 1 : 0}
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

      {/* LAYER 2: Left Column — Exact PNG Alpha-Masked Dormant->Active->Resting Glass Ignition */}
      {channelNodes.map((node) => {
        const xOffset = lerp(-44, 0, node.spring);
        const scale = lerp(0.86, 1 + node.highlight * 0.024, node.spring);
        const u = clamp01((globalTime - node.win[0]) / (node.win[1] - node.win[0]));
        const rise = smoothstep(node.win[0], node.win[0] + 0.14, globalTime);
        const peakBell =
          globalTime >= node.win[0] && globalTime <= node.win[1]
            ? Math.sin(u * Math.PI)
            : 0;
        const postRest =
          smoothstep(node.win[1] - 0.15, node.win[1] + 0.18, globalTime) * 0.42;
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
              opacity: clamp01(node.spring * 1.4) * lerp(0.56, 1, rise),
              transform: `translate3d(${xOffset.toFixed(1)}px, 0px, 0px) scale(${scale.toFixed(3)})`,
              zIndex: 6,
            }}
          >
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
                filter: `drop-shadow(0 22px 46px rgba(0, 12, 36, 0.85)) drop-shadow(0 0 1px rgba(186, 230, 253, ${(0.15 + 0.85 * ig).toFixed(2)})) drop-shadow(0 0 12px rgba(56, 189, 248, ${(0.08 + 0.58 * ig).toFixed(2)})) brightness(${(lerp(0.68, 0.96, rise) + ig * 0.16).toFixed(2)}) saturate(${(lerp(0.5, 1.0, rise) + ig * 0.14).toFixed(2)})`,
                display: 'block',
              }}
            />

            {/* Exact Alpha-Masked Glass Overlay (ZERO rectangular box clipping) */}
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
                background: `linear-gradient(138deg, rgba(255,255,255,${(0.1 + 0.24 * ig).toFixed(2)}) 0%, rgba(125,211,252,${(0.04 + 0.14 * ig).toFixed(2)}) 42%, transparent 66%)`,
              }}
            >
              {peakBell > 0.01 && (
                <div
                  style={{
                    position: 'absolute',
                    inset: '-10% -30%',
                    background: `linear-gradient(110deg, transparent 18%, rgba(224, 242, 254, ${(0.72 * ig).toFixed(2)}) 50%, transparent 82%)`,
                    opacity: peakBell,
                    transform: `translate3d(${lerp(75, -75, u).toFixed(1)}%, 0, 0)`,
                  }}
                />
              )}
            </div>
          </div>
        );
      })}

      {/* LAYER 3: Center Hero Hub — Crisp Aura Flash V5 PNG + Alpha-Masked Glass Shader */}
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

        {/* Core Reactor Concentric Charging Ripples & Overdrive Conic Lens Shimmer */}
        {inReactorSpinUp &&
          [0, 0.5].map((phaseOff) => {
            const rp = ((globalTime - spinStart) * 1.2 + phaseOff) % 1;
            const rSize = lerp(34, 98, rp);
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

        {globalTime >= 13.7 && (() => {
          const odU = smoothstep(13.7, 14.88, globalTime);
          const conicRot = (globalTime - 13.7) * 520;
          return (
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: aiW * 0.5,
                top: aiH * 0.385,
                width: lerp(72, 220, odU),
                height: lerp(72, 220, odU),
                borderRadius: '50%',
                transform: `translate3d(-50%, -50%, 0) rotate(${conicRot.toFixed(1)}deg)`,
                background:
                  'conic-gradient(from 0deg, transparent 0deg, rgba(0,229,255,0.42) 55deg, rgba(255,255,255,0.58) 75deg, transparent 130deg, rgba(56,189,248,0.38) 235deg, rgba(255,255,255,0.48) 255deg, transparent 315deg)',
                filter: 'blur(3px)',
                mixBlendMode: 'screen',
                opacity: odU * 0.92,
                pointerEvents: 'none',
                zIndex: 13,
              }}
            />
          );
        })()}

        {(() => {
          const spinU = clamp01((globalTime - 7.7) / 0.95);
          const spinActive = globalTime >= 7.7 && globalTime <= 8.65;
          const spinPulse = spinActive ? Math.sin(spinU * Math.PI) * 0.85 : 0;
          const convU = clamp01((globalTime - 11.2) / 1.15);
          const convActive = globalTime >= 11.2 && globalTime <= 12.35;
          const convRise = smoothstep(11.2, 11.55, globalTime);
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
                  background: `linear-gradient(138deg, rgba(255,255,255,${(0.1 + 0.24 * aiIg).toFixed(2)}) 0%, rgba(125,211,252,${(0.04 + 0.14 * aiIg).toFixed(2)}) 42%, transparent 66%)`,
                }}
              >
                {sweepAlpha > 0.01 && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: '-10% -30%',
                      background: `linear-gradient(110deg, transparent 18%, rgba(224, 242, 254, ${(0.72 * aiIg).toFixed(2)}) 50%, transparent 82%)`,
                      opacity: sweepAlpha,
                      transform: `translate3d(${lerp(75, -75, sweepU).toFixed(1)}%, 0, 0)`,
                    }}
                  />
                )}
              </div>
            </>
          );
        })()}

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

      {/* LAYER 4: Right Column — Localized Arabic RTL Outcome Pills */}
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
          padding="16px 18px"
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
          <div
            dir="rtl"
            style={{
              direction: 'rtl',
              fontFamily: "'IBM Plex Sans Arabic', 'Cairo', sans-serif",
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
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
                <span style={{ fontSize: 15, fontWeight: 700, color: '#F8FAFC' }}>
                  فويس طبيعي
                </span>
              </div>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                  color: '#38BDF8',
                  direction: 'ltr',
                }}
              >
                {ARABIC_VOICE_NOTE_LABEL}
              </span>
            </div>

            <div
              style={{
                height: 36,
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
                const active = norm <= clamp01((globalTime - 12.0) / 2.6);

                return (
                  <div
                    key={bIdx}
                    style={{
                      width: 4.5,
                      height: `${Math.round(h * 34)}px`,
                      borderRadius: 999,
                      background: active
                        ? 'linear-gradient(180deg, #E0F2FE 0%, #22D3EE 60%, #2563EB 100%)'
                        : 'rgba(148, 163, 184, 0.32)',
                      boxShadow: active ? '0 0 8px rgba(34, 211, 238, 0.5)' : 'none',
                    }}
                  />
                );
              })}
            </div>
          </div>
        </LiquidGlassCard>
      </div>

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
          padding="16px 18px"
          backdropBlur={0}
          sheenOffset={Math.cos(globalTime * 1.2) * 0.6}
          overlay={
            <BorderBeam
              angleDeg={(globalTime * 120 + 180) % 360}
              borderRadius={26}
              borderWidth={1.8}
              colorFrom="#10B981"
              colorMid="#22D3EE"
              colorTo="#34D399"
              opacity={0.86}
            />
          }
        >
          <div
            dir="rtl"
            style={{
              direction: 'rtl',
              fontFamily: "'IBM Plex Sans Arabic', 'Cairo', sans-serif",
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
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
              <div style={{ fontSize: 12, fontWeight: 700, color: '#6EE7B7' }}>
                لهجة طبيعية
              </div>
              <div style={{ fontSize: 17, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.25 }}>
                مش فصحى جامدة
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  marginTop: 4,
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: 'rgba(226, 232, 240, 0.8)',
                }}
              >
                <CheckCircle2 size={13} color="#34D399" />
                أسلوب بيع بشري
              </div>
            </div>
          </div>
        </LiquidGlassCard>
      </div>

      {/* Crystal Core Orb */}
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
