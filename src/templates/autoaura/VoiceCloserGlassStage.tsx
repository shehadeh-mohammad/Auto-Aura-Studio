import React from 'react';
import { CheckCircle2, Zap } from 'lucide-react';
import { LiquidGlassCard } from '../../components/liquid-glass';
import { BorderBeam } from '../../components/ui';
import { CrystalCoreOrb } from './CrystalCoreOrb';
import {
  appleEase,
  clamp01,
  cubicBezier,
  evalCubicBezier2D,
  evalGaussianImpact,
  evalSpring,
  lerp,
  smoothstep,
} from '../../engine/math';

const expoIn = cubicBezier(0.7, 0, 0.84, 0);

export interface VoiceCloserGlassStageProps {
  globalTime: number;
  audioAmplitude: number;
  appear: number;
  camX?: number;
}

const TRANSCRIPT_WORDS: {
  text: string;
  accent?: boolean;
  sweepGroup?: number;
}[] = [
  { text: '“Hey!' },
  { text: 'So' },
  { text: 'this' },
  { text: 'piece' },
  { text: 'runs' },
  { text: 'true', accent: true, sweepGroup: 0 },
  { text: 'to', accent: true, sweepGroup: 0 },
  { text: 'size', accent: true, sweepGroup: 0 },
  { text: 'with' },
  { text: 'a' },
  { text: 'clean' },
  { text: 'tailored' },
  { text: 'drape' },
  { text: '—' },
  { text: 'if' },
  { text: 'you' },
  { text: 'want' },
  { text: 'a' },
  { text: 'slightly' },
  { text: 'looser' },
  { text: 'fit,' },
  { text: 'go' },
  { text: 'one', accent: true, sweepGroup: 1 },
  { text: 'size', accent: true, sweepGroup: 1 },
  { text: 'up.', accent: true, sweepGroup: 1 },
  { text: 'And' },
  { text: 'yeah,' },
  { text: 'our' },
  { text: 'courier' },
  { text: 'dispatches' },
  { text: 'tonight', accent: true, sweepGroup: 2 },
  { text: 'so' },
  { text: "it'll" },
  { text: 'be' },
  { text: 'at' },
  { text: 'your' },
  { text: 'door' },
  { text: 'tomorrow', accent: true, sweepGroup: 3 },
  { text: 'morning.”', accent: true, sweepGroup: 3 },
];

/**
 * Beat 3A (F712 – F1045 | 11.87s – 17.42s):
 * Unified Apple Bento Liquid Glass Console with docked syllable-pulsing
 * Crystal Core Orb, Live Telemetry count-ups (`Human Cadence · 99.4%`,
 * `Latency · 0.4s`), 36-bar 0:14 waveform, and crystalline swept transcript.
 */
export const VoiceCloserGlassStage: React.FC<VoiceCloserGlassStageProps> = ({
  globalTime,
  audioAmplitude,
  appear,
  camX = 0,
}) => {
  if (appear <= 0.005) return null;

  const springCfg = { mass: 0.9, stiffness: 205, damping: 23 };
  const local = Math.max(0, globalTime - 11.82);

  const heroWaveModule = evalSpring(Math.max(0, local - 0.06), springCfg);
  const intentBento = evalSpring(Math.max(0, local - 0.55), springCfg);
  const resolvedBento = evalSpring(Math.max(0, local - 0.85), springCfg);

  const barCount = 36;
  const playhead = clamp01((globalTime - 12.15) / 4.85);
  const sheen = lerp(-1.15, 1.25, clamp01((globalTime - 12.0) / 3.8));

  // Gentle smooth Gaussian settle
  const impactAge = globalTime - 12.7;
  const voiceImpactSurge =
    impactAge >= 0 && impactAge < 0.56
      ? evalGaussianImpact(impactAge, 6.5) * 0.72
      : 0;
  const waveVibeX = voiceImpactSurge * 0.8;
  const waveVibeY = -voiceImpactSurge * 0.6;

  // Live Telemetry count-ups: Human Cadence 0.0% -> 99.4% | Latency 1.2s -> 0.4s
  const cadencePct = lerp(84.2, 99.4, appleEase(clamp01((globalTime - 12.2) / 1.8)));
  const latencySec = lerp(1.2, 0.4, appleEase(clamp01((globalTime - 12.4) / 1.8)));

  // Crystal Core Orb emerges from center portal (11.82s -> 12.14s), morphs inside Mic Core Badge (12.14s -> 16.98s),
  // then breaks directly out of the mic circle (F1020 / 16.98s) accelerating sharply right (expoIn) off viewport edge
  const dockU = appleEase(clamp01((globalTime - 11.82) / 0.32));
  const orbDocked = globalTime >= 12.14 && globalTime < 16.98;
  const orbDepart = globalTime >= 16.98;
  const incomingOrbPt =
    globalTime < 12.14
      ? evalCubicBezier2D([375, 180], [220, 90], [90, 42], [59, 51], dockU)
      : null;

  // Hydrodynamic squash-and-stretch morphing synced to voiceover amplitude while driving voice engine
  const morphPhase = Math.sin(globalTime * 21.5);
  const hydroStretchX = orbDocked ? 1 + (0.06 + audioAmplitude * 0.16) * morphPhase : 1;
  const hydroStretchY = orbDocked ? 1 / hydroStretchX : 1;
  const dockedOrbRot = (globalTime - 12.14) * 680;

  const departU = orbDepart ? clamp01((globalTime - 16.98) / 0.42) : 0;
  const departEase = expoIn(departU);
  const departX = lerp(59, 1080, departEase);
  const departY = 51 + Math.sin(departEase * Math.PI * 0.7) * 24;
  // Instantaneous rightward dash speed & SVG directional blur multiplier
  const departVx = orbDepart ? lerp(18, 95, Math.pow(departU, 1.4)) : 0;
  const departVy = orbDepart ? Math.cos(departEase * Math.PI * 0.7) * 6 : 0;

  // Syllable-synced radial cyan energy ring intensity
  const ringExpand = (audioAmplitude * 0.85 + 0.15) * (orbDocked ? 1 : 0);

  // Word-by-word natural transcript timing synced to voiceover
  const transcriptStart = 12.12;
  const wordStagger = 0.088;

  return (
    <div
      style={{
        position: 'relative',
        isolation: 'isolate',
        backfaceVisibility: 'hidden',
        transformStyle: 'flat',
        willChange: 'transform, opacity',
        width: 760,
        maxWidth: 760,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        opacity: appear,
        transform: `translate3d(${waveVibeX.toFixed(2)}px, ${waveVibeY.toFixed(2)}px, 0px) scale(${lerp(0.95, 1, heroWaveModule).toFixed(3)})`,
      }}
    >
      {/* Incoming / Morphing-Generator / Right-Dashing Crystal Core Orb */}
      {incomingOrbPt && (
        <CrystalCoreOrb
          x={incomingOrbPt.x}
          y={incomingOrbPt.y}
          size={lerp(56, 38, dockU)}
          opacity={smoothstep(11.82, 11.94, globalTime)}
          vx={incomingOrbPt.dx * 0.14}
          vy={incomingOrbPt.dy * 0.14}
          glowIntensity={1.0}
          cyanIntensity={1.0}
          motionBlur={0.6}
          zIndex={32}
        />
      )}
      {orbDepart && (
        <CrystalCoreOrb
          x={departX}
          y={departY}
          size={lerp(40, 56, clamp01(departU * 2.2))}
          opacity={1 - smoothstep(17.34, 17.42, globalTime)}
          vx={departVx}
          vy={departVy}
          rotateDeg={dockedOrbRot + (globalTime - 16.98) * 1100}
          glowIntensity={1.25}
          cyanIntensity={1.0}
          motionBlur={1.0}
          zIndex={38}
        />
      )}

      {/* TOP HERO BENTO MODULE: 0:14 Voice Note + Telemetry Strip + 36-Bar Waveform + Swept Transcript */}
      <LiquidGlassCard
        variant="thick"
        borderRadius={34}
        padding="26px 34px"
        backdropBlur={34}
        sheenOffset={sheen}
        caustics="sapphire"
        causticTime={globalTime}
        causticParallaxX={camX}
        causticSurge={voiceImpactSurge}
        overlay={
          <BorderBeam
            angleDeg={(globalTime * 115) % 360}
            borderRadius={34}
            borderWidth={2.2}
            colorFrom="#00E5FF"
            colorMid="#1D4ED8"
            colorTo="#38BDF8"
            opacity={0.94}
          />
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Header Row (0:14 cleanly unclipped at top-right) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              {/* Core Badge Well where Crystal Core Orb docks & pulses with voiceover syllables */}
              <div
                style={{
                  position: 'relative',
                  width: 50,
                  height: 50,
                  borderRadius: 15,
                  background:
                    'linear-gradient(145deg, rgba(14, 165, 233, 0.28) 0%, rgba(15, 23, 42, 0.82) 100%)',
                  border: '1.2px solid rgba(56, 189, 248, 0.5)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: `0 0 ${Math.round(14 + ringExpand * 22)}px rgba(0, 229, 255, ${(0.35 + ringExpand * 0.45).toFixed(2)})`,
                  flexShrink: 0,
                }}
              >
                {/* Syllable-Synced Radial Cyan Energy Pulse Ring */}
                {orbDocked && (
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: -Math.round(4 + audioAmplitude * 11),
                      borderRadius: 20,
                      border: `1.5px solid rgba(0, 229, 255, ${(0.22 + audioAmplitude * 0.65).toFixed(2)})`,
                      opacity: clamp01(0.25 + audioAmplitude * 0.85),
                      pointerEvents: 'none',
                    }}
                  />
                )}
                {orbDocked && (
                  <img
                    src="/nodes/logo-core-orb.png"
                    alt="AutoAura Voice Core"
                    decoding="sync"
                    style={{
                      width: 38,
                      height: 38,
                      objectFit: 'contain',
                      mixBlendMode: 'screen',
                      transform: `scale(${((0.96 + audioAmplitude * 0.16) * hydroStretchX).toFixed(3)}, ${((0.96 + audioAmplitude * 0.16) * hydroStretchY).toFixed(3)}) rotate(${dockedOrbRot.toFixed(1)}deg)`,
                      filter: `drop-shadow(0 0 8px rgba(0, 229, 255, ${(0.65 + audioAmplitude * 0.35).toFixed(2)})) brightness(${(1.1 + audioAmplitude * 0.18).toFixed(2)})`,
                    }}
                  />
                )}
              </div>

              <div>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '0.09em',
                    color: '#38BDF8',
                    textTransform: 'uppercase',
                  }}
                >
                  Aura Flash V5 · Live Voice Engine
                </div>
                <div
                  style={{
                    fontSize: 25,
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                    color: '#FFFFFF',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Natural Human Voice Note
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '7px 16px',
                borderRadius: 999,
                background: 'rgba(0, 229, 255, 0.14)',
                border: '1px solid rgba(56, 189, 248, 0.42)',
                fontSize: 19,
                fontWeight: 700,
                fontVariantNumeric: 'tabular-nums',
                color: '#00E5FF',
                flexShrink: 0,
              }}
            >
              0:14
            </div>
          </div>

          {/* Dedicated Live Telemetry Strip (Human Cadence & Latency count-ups) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                padding: '5px 13px',
                borderRadius: 999,
                background: 'rgba(15, 23, 42, 0.56)',
                border: '1px solid rgba(56, 189, 248, 0.28)',
                fontSize: 13,
                fontWeight: 600,
                fontVariantNumeric: 'tabular-nums',
                color: '#BAE6FD',
                whiteSpace: 'nowrap',
              }}
            >
              Human Cadence · <span style={{ color: '#00E5FF' }}>{cadencePct.toFixed(1)}%</span>
            </div>
            <div
              style={{
                padding: '5px 13px',
                borderRadius: 999,
                background: 'rgba(15, 23, 42, 0.56)',
                border: '1px solid rgba(16, 185, 129, 0.34)',
                fontSize: 13,
                fontWeight: 600,
                fontVariantNumeric: 'tabular-nums',
                color: '#A7F3D0',
                whiteSpace: 'nowrap',
              }}
            >
              Latency · {latencySec.toFixed(1)}s
            </div>
          </div>

          {/* 36 Crystalline Cyan / Sapphire Waveform Bars + Generative Orb Energy Filaments */}
          <div
            style={{
              position: 'relative',
              height: 64,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 6,
              padding: '0 4px',
            }}
          >
            {/* Visible Cyan-Sapphire Energy Pulses & Traveling Rim Currents from Docked Crystal Orb */}
            {orbDocked && (
              <svg
                width={692}
                height={110}
                viewBox="0 0 692 110"
                style={{
                  position: 'absolute',
                  left: 0,
                  top: -38,
                  overflow: 'visible',
                  pointerEvents: 'none',
                  zIndex: 0,
                }}
              >
                <defs>
                  <linearGradient
                    id="orb-filament-grad"
                    gradientUnits="userSpaceOnUse"
                    x1="25"
                    y1="0"
                    x2={Math.max(80, Math.round(playhead * 688))}
                    y2="70"
                  >
                    <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.95" />
                    <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.72" />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity="0.22" />
                  </linearGradient>
                </defs>
                {/* Filament into waveform bars */}
                <path
                  d={`M 25 0 Q ${(25 + playhead * 340).toFixed(1)} 36 ${(25 + playhead * 660).toFixed(1)} 70`}
                  fill="none"
                  stroke="url(#orb-filament-grad)"
                  strokeWidth={2.0 + audioAmplitude * 1.8}
                  opacity={0.55 + audioAmplitude * 0.42}
                  style={{ filter: 'blur(1px)' }}
                />
                {/* Traveling rim current along top glass perimeter */}
                <path
                  d={`M 25 -18 L 692 -18`}
                  fill="none"
                  stroke="#00E5FF"
                  strokeWidth={1.6 + audioAmplitude * 1.2}
                  strokeDasharray="110 580"
                  strokeDashoffset={-((globalTime * 420) % 690)}
                  opacity={0.48 + audioAmplitude * 0.45}
                  style={{ filter: 'blur(0.8px)' }}
                />
                {/* Traveling rim current along bottom glass perimeter */}
                <path
                  d={`M 0 185 L 692 185`}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth={1.5 + audioAmplitude * 1.0}
                  strokeDasharray="130 560"
                  strokeDashoffset={((globalTime * 380) % 690)}
                  opacity={0.42 + audioAmplitude * 0.45}
                  style={{ filter: 'blur(0.8px)' }}
                />
              </svg>
            )}
            {Array.from({ length: barCount }).map((_, idx) => {
              const norm = idx / (barCount - 1);
              const waveProfile =
                0.32 +
                0.68 *
                  Math.abs(
                    Math.sin(globalTime * 10.2 + idx * 0.58) *
                      Math.cos(norm * Math.PI - 0.25)
                  );
              const h = clamp01(
                0.16 + (0.26 + audioAmplitude * 0.96) * waveProfile
              );
              const isLit = norm <= playhead;

              return (
                <div
                  key={idx}
                  style={{
                    width: 8,
                    height: `${Math.round(h * 60)}px`,
                    borderRadius: 999,
                    background: isLit
                      ? 'linear-gradient(180deg, #E0F2FE 0%, #00E5FF 48%, #1D4ED8 100%)'
                      : 'rgba(148, 163, 184, 0.26)',
                    boxShadow: isLit
                      ? '0 0 10px rgba(0, 229, 255, 0.56)'
                      : 'none',
                  }}
                />
              );
            })}
          </div>

          {/* Live Natural 0:14 Human Voice Transcript with Crystalline Glass Sweeps */}
          <div
            style={{
              paddingTop: 15,
              borderTop: '1px solid rgba(186, 230, 253, 0.14)',
              fontSize: 20.5,
              fontWeight: 500,
              lineHeight: 1.44,
              letterSpacing: '-0.015em',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '5px 7px',
            }}
          >
            {TRANSCRIPT_WORDS.map((w, idx) => {
              const wStart = transcriptStart + idx * wordStagger;
              const p = appleEase(clamp01((globalTime - wStart) / 0.26));
              if (p <= 0.01) return null;
              const sweepAge = globalTime - (wStart + 0.12);
              const sweepActive = w.accent && sweepAge > 0 && sweepAge < 0.7;
              const sweepGlint = sweepActive
                ? Math.sin(clamp01(sweepAge / 0.7) * Math.PI)
                : 0;

              return (
                <span
                  key={idx}
                  style={{
                    display: 'inline-block',
                    opacity: p,
                    transform: `translateY(${lerp(8, 0, p).toFixed(1)}px)`,
                    color: w.accent
                      ? sweepGlint > 0.25
                        ? '#FFFFFF'
                        : '#7DD3FC'
                      : '#E2E8F0',
                    fontWeight: w.accent ? 600 : 500,
                    textShadow:
                      sweepGlint > 0.1
                        ? `0 0 ${Math.round(12 * sweepGlint)}px rgba(0, 229, 255, ${(0.75 * sweepGlint).toFixed(2)})`
                        : 'none',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {w.text}
                </span>
              );
            })}
          </div>
        </div>
      </LiquidGlassCard>

      {/* BOTTOM DOCKED BENTO SUB-MODULES (2-Column Unified Grid) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 16,
        }}
      >
        <div
          style={{
            opacity: clamp01(intentBento * 1.4),
            transform: `translate3d(0, ${lerp(18, 0, intentBento).toFixed(1)}px, 0) scale(${lerp(0.94, 1, intentBento).toFixed(3)})`,
          }}
        >
          <LiquidGlassCard
            variant="thick"
            borderRadius={26}
            padding="18px 22px"
            backdropBlur={32}
            sheenOffset={sheen * 0.85}
            caustics="sapphire"
            causticTime={globalTime + 0.6}
            causticParallaxX={camX}
            overlay={
              <BorderBeam
                angleDeg={(globalTime * 95) % 360}
                borderRadius={26}
                borderWidth={1.8}
                colorFrom="#00E5FF"
                colorMid="#2563EB"
                colorTo="#38BDF8"
                opacity={0.86}
              />
            }
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, #00E5FF 0%, #1D4ED8 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Zap size={19} color="#FFFFFF" />
              </div>
              <div>
                <div
                  style={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    letterSpacing: '0.09em',
                    color: '#38BDF8',
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Live Signal
                </div>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                    color: '#FFFFFF',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Buyer Intent · 98% Ready
                </div>
              </div>
            </div>
          </LiquidGlassCard>
        </div>

        <div
          style={{
            opacity: clamp01(resolvedBento * 1.4),
            transform: `translate3d(0, ${lerp(18, 0, resolvedBento).toFixed(1)}px, 0) scale(${lerp(0.94, 1, resolvedBento).toFixed(3)})`,
          }}
        >
          <LiquidGlassCard
            variant="emerald"
            borderRadius={26}
            padding="18px 22px"
            backdropBlur={32}
            sheenOffset={-sheen * 0.85}
            caustics="emerald"
            causticTime={globalTime + 1.2}
            causticParallaxX={camX}
            overlay={
              <BorderBeam
                angleDeg={((globalTime * 105) + 180) % 360}
                borderRadius={26}
                borderWidth={1.8}
                colorFrom="#10B981"
                colorMid="#00E5FF"
                colorTo="#34D399"
                opacity={0.9}
              />
            }
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, #34D399 0%, #059669 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <CheckCircle2 size={20} color="#022C22" strokeWidth={2.5} />
              </div>
              <div>
                <div
                  style={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    letterSpacing: '0.09em',
                    color: '#6EE7B7',
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Smart Closer
                </div>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                    color: '#FFFFFF',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Objection Resolved
                </div>
              </div>
            </div>
          </LiquidGlassCard>
        </div>
      </div>
    </div>
  );
};
