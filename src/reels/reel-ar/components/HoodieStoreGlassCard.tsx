import React from 'react';
import { CheckCircle2, Truck } from 'lucide-react';
import { BorderBeam } from '../../../components/ui';
import { CrystalCoreOrb } from '../../../templates/autoaura/CrystalCoreOrb';
import { ObsidianGlassCard } from './ObsidianGlassCard';
import { FigmaSelectionBox } from './FigmaSelectionBox';
import {
  appleEase,
  clamp01,
  cubicBezier,
  evalCubicBezier2D,
  evalGaussianImpact,
  evalSpring,
  lerp,
  smoothstep,
} from '../../../engine/math';
import {
  ARABIC_VOICE_NOTE_DURATION_SEC,
  ARABIC_VOICE_NOTE_LABEL,
  ARABIC_VOICE_NOTE_START_SEC,
} from '../arabicTimeline';

const expoOut = cubicBezier(0.19, 1, 0.22, 1);
const expoIn = cubicBezier(0.7, 0, 0.84, 0);

export interface HoodieStoreGlassCardProps {
  globalTime: number;
  audioAmplitude: number;
  appear: number;
  camX?: number;
}

interface ArabicTranscriptWord {
  text: string;
  /** Exact spoken timestamp in seconds from voiceover-ar.mp3.mp3 */
  atSec: number;
  accent?: 'cyan' | 'amber' | 'emerald';
}

// Exact male AI voice-note transcript (15.033s -> 22.800s = 7.77s -> "0:08")
// Ends at 21.85s so 100% of "«والدفع عند الاستلام.»" illuminates at crisp full opacity before Beat 3B!
const ARABIC_VOICE_TRANSCRIPT: ArabicTranscriptWord[] = [
  { text: '«يا', atSec: 15.02 },
  { text: 'أهلين،', atSec: 15.18 },
  { text: 'ولا', atSec: 15.72 },
  { text: 'يهمك.', atSec: 16.02 },
  { text: 'الهودي', atSec: 16.82, accent: 'cyan' },
  { text: 'الأسود', atSec: 17.24, accent: 'cyan' },
  { text: 'أوفر', atSec: 17.68, accent: 'amber' },
  { text: 'سايز', atSec: 18.02, accent: 'amber' },
  { text: 'متوفر', atSec: 18.48, accent: 'emerald' },
  { text: 'بمقاسك،', atSec: 18.92, accent: 'emerald' },
  { text: 'وبنوصله', atSec: 19.65 },
  { text: 'لباب', atSec: 20.08 },
  { text: 'البيت', atSec: 20.42 },
  { text: 'بكرة', atSec: 20.78, accent: 'cyan' },
  { text: 'والدفع', atSec: 21.18, accent: 'emerald' },
  { text: 'عند', atSec: 21.52, accent: 'emerald' },
  { text: 'الاستلام.»', atSec: 21.82, accent: 'emerald' },
];

/**
 * Beat 3A (14.88s – 23.00s | F893 – F1380):
 * Golden-ratio vertical composition combining:
 * 1) Arabic RTL Voice Closer Console (active 36-bar 0:08 waveform driven by ARABIC_VOICEOVER_ENVELOPE
 *    + progressive word-by-word RTL transcript lighting strictly as spoken).
 * 2) Dark-Glass Hoodie Store Card (`public/nodes/black-hoodie-3d.png`, `هودي أسود أوفر سايز`,
 *    pills `متوفر بمقاسك` and `الدفع عند الاستلام`) with animated laser corner-bracket scan
 *    snapping cleanly around the hoodie card & "أوفر سايز" right at 17.05s ("الهودي الأسود أوفر سايز").
 */
/**
 * Multi-layered Siri-style translucent cyan/white silk vocal wave ribbon
 * driven directly by ARABIC_VOICEOVER_ENVELOPE (`audioAmplitude`).
 */
const ArabicSilkVocalRibbon: React.FC<{
  time: number;
  lineDraw: number;
  voiceEnergy: number;
}> = ({ time, lineDraw, voiceEnergy }) => {
  if (lineDraw <= 0.005) return null;

  const width = 840;
  const height = 148;
  const cy = height / 2;
  const samples = 72;
  const liveAmp = lineDraw * (0.42 + voiceEnergy * 1.05);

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
      const envelope = Math.pow(Math.max(0, 1 - norm * norm), 2.15);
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
      const envelope = Math.pow(Math.max(0, 1 - norm * norm), 2.15);
      const yWave =
        Math.sin(u * freq + time * speed + phaseOffset + 0.55) * 0.5 +
        Math.cos(u * harmonicFreq - time * (speed * 0.5) + phaseOffset) * 0.25;
      const y = cy - yWave * (maxAmp * 0.65) * liveAmp * envelope;
      bot.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return `${top} ${bot.join(' ')} Z`;
  };

  const layers = [
    { id: 'cyan', a: '#00E5FF', b: '#1D4ED8', f: 8.5, sp: 3.6, ph: 0.0, amp: 52, hf: 14.0 },
    { id: 'sapphire', a: '#2563EB', b: '#38BDF8', f: 7.2, sp: -3.0, ph: 1.6, amp: 45, hf: 12.2 },
    { id: 'ice', a: '#E0F2FE', b: '#0EA5E9', f: 9.6, sp: 2.8, ph: 3.1, amp: 38, hf: 15.5 },
    { id: 'emerald', a: '#10B981', b: '#00E5FF', f: 6.4, sp: 4.1, ph: 4.5, amp: 34, hf: 11.4 },
  ];

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        marginTop: 14,
        transform: `scaleX(${lineDraw.toFixed(3)})`,
        opacity: clamp01(lineDraw * 1.35),
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: '14%',
          right: '14%',
          top: '28%',
          bottom: '28%',
          background:
            'linear-gradient(90deg, transparent 0%, rgba(34,211,238,0.26) 25%, rgba(14,165,233,0.28) 50%, rgba(56,189,248,0.24) 75%, transparent 100%)',
          filter: 'blur(28px)',
          opacity: 0.4 + liveAmp * 0.48,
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
              id={`ar-silk-${l.id}`}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1={cy}
              x2={width}
              y2={cy}
            >
              <stop offset="0%" stopColor={l.a} stopOpacity="0" />
              <stop offset="22%" stopColor={l.a} stopOpacity="0.9" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="78%" stopColor={l.b} stopOpacity="0.9" />
              <stop offset="100%" stopColor={l.b} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>

        <g style={{ filter: 'blur(4.5px)', mixBlendMode: 'screen' }}>
          {layers.map((l) => (
            <path
              key={`f-${l.id}`}
              d={buildRibbon(l.f, l.sp, l.ph, l.amp, l.hf)}
              fill={`url(#ar-silk-${l.id})`}
              opacity={0.38 * lineDraw}
            />
          ))}
        </g>

        <g style={{ mixBlendMode: 'screen' }}>
          {layers.map((l) => (
            <path
              key={`s-${l.id}`}
              d={buildWavePath(l.f, l.sp, l.ph, l.amp, l.hf)}
              fill="none"
              stroke={`url(#ar-silk-${l.id})`}
              strokeWidth={2.0}
              strokeLinecap="round"
            />
          ))}
        </g>

        <line
          x1={24}
          y1={cy}
          x2={width - 24}
          y2={cy}
          stroke="url(#ar-silk-ice)"
          strokeWidth={1.6}
          opacity={0.72}
        />
      </svg>
    </div>
  );
};

export const HoodieStoreGlassCard: React.FC<HoodieStoreGlassCardProps> = ({
  globalTime,
  audioAmplitude,
  appear,
}) => {
  if (appear <= 0.005) return null;

  const springCfg = { mass: 0.9, stiffness: 205, damping: 23 };
  const local = Math.max(0, globalTime - 14.88);
  const voiceSpring = evalSpring(Math.max(0, local - 0.04), springCfg);

  const barCount = 34;
  const playhead = clamp01(
    (globalTime - ARABIC_VOICE_NOTE_START_SEC) / (ARABIC_VOICE_NOTE_DURATION_SEC * 0.92)
  );
  const voiceSheenP = clamp01((globalTime - 15.2) / 3.8);
  const hoodieSheenP = clamp01((globalTime - 16.9) / 3.4);

  // Precision laser corner-bracket selection scan right at 17.05s ("الهودي الأسود أوفر سايز")
  const bracketSnapP = expoOut(clamp01((globalTime - 17.05) / 0.28));
  const bracketFadeOut = 1 - smoothstep(19.55, 20.1, globalTime);
  const bracketVis = bracketSnapP * bracketFadeOut;
  const scanLineP = clamp01((globalTime - 17.12) / 1.45);
  const hoodieImpact = evalGaussianImpact(globalTime - 17.1, 6.2);

  // Pills illumination synced strictly to exact male VO timestamps:
  // "متوفر بمقاسك" (18.65s -> 19.55s) | "والدفع عند الاستلام" (21.65s -> 22.76s)
  const sizePillActive = smoothstep(18.65, 19.1, globalTime);
  const codPillActive = smoothstep(21.65, 22.15, globalTime);

  // Crystal Core Orb enters from Beat 2 Match-Cut portal (14.88s -> 15.20s), docks inside RTL Mic Well (right side!),
  // pulses hydrodynamically during the 0:08 male voice note, then dashes cleanly out at 22.62s -> 23.00s into Beat 3B
  const dockU = appleEase(clamp01((globalTime - 14.88) / 0.32));
  const orbDocked = globalTime >= 15.2 && globalTime < 22.62;
  const orbDepart = globalTime >= 22.62;

  // RTL Mic Well center inside 840px stage: paddingRight 34px + half of 52px badge = 840 - 60 = 780, top = 54
  const micX = 780;
  const micY = 54;

  const incomingOrbPt =
    globalTime < 15.2
      ? evalCubicBezier2D([420, 210], [600, 110], [720, 50], [micX, micY], dockU)
      : null;

  const morphPhase = Math.sin(globalTime * 21.5);
  const hydroStretchX = orbDocked ? 1 + (0.06 + audioAmplitude * 0.16) * morphPhase : 1;
  const hydroStretchY = orbDocked ? 1 / hydroStretchX : 1;
  const dockedOrbRot = (globalTime - 15.2) * 640;

  const departU = orbDepart ? clamp01((globalTime - 22.62) / 0.38) : 0;
  const departEase = expoIn(departU);
  const departX = lerp(micX, -140, departEase);
  const departY = lerp(micY, 340, departEase) - Math.sin(departEase * Math.PI) * 55;
  const departVx = orbDepart ? -lerp(20, 92, Math.pow(departU, 1.35)) : 0;
  const departVy = orbDepart ? 18 : 0;

  const ringExpand = (audioAmplitude * 0.85 + 0.15) * (orbDocked ? 1 : 0);

  return (
    <div
      dir="rtl"
      style={{
        position: 'relative',
        direction: 'rtl',
        unicodeBidi: 'isolate',
        fontFamily: "'IBM Plex Sans Arabic', 'Cairo', sans-serif",
        isolation: 'isolate',
        backfaceVisibility: 'hidden',
        transformStyle: 'flat',
        willChange: 'transform, opacity',
        width: 840,
        maxWidth: 840,
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        opacity: appear,
      }}
    >
      {/* Incoming / Departing Crystal Core Orb */}
      {incomingOrbPt && (
        <CrystalCoreOrb
          x={incomingOrbPt.x}
          y={incomingOrbPt.y}
          size={lerp(58, 40, dockU)}
          opacity={smoothstep(14.88, 15.0, globalTime)}
          vx={incomingOrbPt.dx * 0.14}
          vy={incomingOrbPt.dy * 0.14}
          glowIntensity={1.05}
          cyanIntensity={1.0}
          motionBlur={0.55}
          zIndex={34}
        />
      )}
      {orbDepart && (
        <CrystalCoreOrb
          x={departX}
          y={departY}
          size={lerp(40, 54, clamp01(departU * 2.2))}
          opacity={1 - smoothstep(22.92, 23.02, globalTime)}
          vx={departVx}
          vy={departVy}
          rotateDeg={dockedOrbRot + (globalTime - 22.62) * 1100}
          glowIntensity={1.25}
          cyanIntensity={1.0}
          motionBlur={0.95}
          zIndex={38}
        />
      )}

      {/* ===================================================================== */}
      {/* TOP GOLDEN MODULE (38%): Arabic RTL Voice Closer Console (0:08)       */}
      {/* ===================================================================== */}
      <div
        style={{
          opacity: clamp01(voiceSpring * 1.4),
          transform: `translate3d(0px, ${lerp(24, 0, voiceSpring).toFixed(1)}px, 0px) scale(${lerp(0.95, 1, voiceSpring).toFixed(3)})`,
        }}
      >
        <ObsidianGlassCard
          variant="obsidian"
          borderRadius={34}
          padding="26px 34px"
          backdropBlur={28}
          sheenProgress={voiceSheenP}
          causticTime={globalTime}
          surge={audioAmplitude * 0.45}
          activeGlow={0.85}
          overlay={
            <BorderBeam
              angleDeg={(globalTime * 112) % 360}
              borderRadius={34}
              borderWidth={1.6}
              colorFrom="#00E5FF"
              colorMid="#1D4ED8"
              colorTo="#38BDF8"
              opacity={0.88}
            />
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Header Row (RTL: Orb Mic Well on RIGHT, 0:08 Badge on LEFT) */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    position: 'relative',
                    width: 52,
                    height: 52,
                    borderRadius: 16,
                    background:
                      'linear-gradient(145deg, rgba(14, 165, 233, 0.3) 0%, rgba(15, 23, 42, 0.84) 100%)',
                    border: '1.2px solid rgba(56, 189, 248, 0.55)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: `0 0 ${Math.round(14 + ringExpand * 22)}px rgba(0, 229, 255, ${(0.35 + ringExpand * 0.45).toFixed(2)})`,
                    flexShrink: 0,
                  }}
                >
                  {orbDocked && (
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        inset: -Math.round(4 + audioAmplitude * 10),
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
                        filter: `drop-shadow(0 0 8px rgba(0, 229, 255, ${(0.65 + audioAmplitude * 0.35).toFixed(2)})) brightness(${(1.12 + audioAmplitude * 0.16).toFixed(2)})`,
                      }}
                    />
                  )}
                </div>

                <div>
                  <div
                    style={{
                      fontSize: 13.5,
                      fontWeight: 700,
                      color: '#38BDF8',
                    }}
                  >
                    Aura Flash V5 · صوت بشري طبيعي
                  </div>
                  <div
                    style={{
                      fontSize: 25,
                      fontWeight: 700,
                      color: '#FFFFFF',
                      lineHeight: 1.25,
                    }}
                  >
                    رسالة صوتية فورية للزبون
                  </div>
                </div>
              </div>

              <div
                style={{
                  padding: '7px 18px',
                  borderRadius: 999,
                  background: 'rgba(0, 229, 255, 0.14)',
                  border: '1px solid rgba(56, 189, 248, 0.45)',
                  fontSize: 20,
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                  color: '#00E5FF',
                  direction: 'ltr',
                  flexShrink: 0,
                }}
              >
                {ARABIC_VOICE_NOTE_LABEL}
              </div>
            </div>

            {/* 34-Bar Crystalline Waveform (sweeps R->L for RTL reading!) */}
            <div
              style={{
                position: 'relative',
                height: 58,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 6,
                padding: '0 4px',
              }}
            >
              {Array.from({ length: barCount }).map((_, idx) => {
                // In RTL flex, index 0 is on the RIGHT and index barCount-1 is on the LEFT
                const norm = idx / (barCount - 1);
                const waveProfile =
                  0.32 +
                  0.68 *
                    Math.abs(
                      Math.sin(globalTime * 10.4 + idx * 0.56) *
                        Math.cos(norm * Math.PI - 0.25)
                    );
                const h = clamp01(
                  0.18 + (0.24 + audioAmplitude * 0.96) * waveProfile
                );
                const isLit = norm <= playhead;

                return (
                  <div
                    key={idx}
                    style={{
                      width: 8.5,
                      height: `${Math.round(h * 54)}px`,
                      borderRadius: 999,
                      background: isLit
                        ? 'linear-gradient(180deg, #E0F2FE 0%, #00E5FF 48%, #1D4ED8 100%)'
                        : 'rgba(148, 163, 184, 0.26)',
                      boxShadow: isLit
                        ? '0 0 10px rgba(0, 229, 255, 0.55)'
                        : 'none',
                    }}
                  />
                );
              })}
            </div>

            {/* Progressive Live RTL Transcript (Word-by-Word illumination strictly as spoken) */}
            <div
              dir="rtl"
              style={{
                direction: 'rtl',
                unicodeBidi: 'isolate',
                fontSize: 25,
                fontWeight: 600,
                lineHeight: 1.62,
                display: 'flex',
                flexWrap: 'wrap',
                columnGap: 8,
                rowGap: 4,
              }}
            >
              {ARABIC_VOICE_TRANSCRIPT.map((w, idx) => {
                const spokenP = clamp01((globalTime - w.atSec) / 0.16);
                const isSpoken = spokenP > 0.01;
                const color = !isSpoken
                  ? 'rgba(148, 163, 184, 0.36)'
                  : w.accent === 'amber'
                    ? '#FDE68A'
                    : w.accent === 'emerald'
                      ? '#6EE7B7'
                      : w.accent === 'cyan'
                        ? '#7DD3FC'
                        : '#FFFFFF';

                return (
                  <span
                    key={idx}
                    style={{
                      color,
                      fontWeight: isSpoken && w.accent ? 700 : 600,
                      transform: isSpoken
                        ? `translate3d(0px, ${lerp(5, 0, expoOut(spokenP)).toFixed(1)}px, 0px)`
                        : 'translate3d(0px, 5px, 0px)',
                      opacity: lerp(0.38, 1, spokenP),
                    }}
                  >
                    {w.text}
                  </span>
                );
              })}
            </div>
          </div>
        </ObsidianGlassCard>
      </div>

      {/* ===================================================================== */}
      {/* BOTTOM GOLDEN MODULE (62%): Dark-Glass 3D Black Oversized Hoodie Card */}
      {/* ===================================================================== */}
      {(() => {
        const hoodieLocal = Math.max(0, globalTime - 15.25);
        const hoodieReveal = expoOut(clamp01(hoodieLocal / 0.62));
        const revealPct = lerp(0, 108, hoodieReveal);
        const fastToCalmAngle =
          (hoodieLocal < 0.42
            ? hoodieLocal * 440
            : 0.42 * 440 + (hoodieLocal - 0.42) * 56) % 360;
        const lockSheen = clamp01((globalTime - 15.32) / 0.72);
        const hoodieImgSheen = clamp01((globalTime - 15.48) / 0.68);
        return (
      <div
        style={{
          position: 'relative',
          opacity: hoodieReveal,
          transform: `translate3d(0px, ${lerp(28, 0, hoodieReveal).toFixed(1)}px, 0px) scale(${(lerp(0.92, 1, hoodieReveal) * (1 + hoodieImpact * 0.018)).toFixed(3)})`,
          maskImage:
            hoodieReveal < 0.99
              ? `linear-gradient(to left, #000 ${revealPct.toFixed(1)}%, transparent ${(revealPct + 14).toFixed(1)}%)`
              : 'none',
          WebkitMaskImage:
            hoodieReveal < 0.99
              ? `linear-gradient(to left, #000 ${revealPct.toFixed(1)}%, transparent ${(revealPct + 14).toFixed(1)}%)`
              : 'none',
        }}
      >
        {/* Precision Laser Corner-Bracket Selection Scan around the Hoodie Card at 17.05s */}
        {bracketVis > 0.01 && (() => {
          const inset = -10 - lerp(18, 0, bracketSnapP);
          const cornerLen = 28;
          const color = '#00E5FF';
          const cornerGlow = '0 0 14px rgba(0, 229, 255, 0.85), 0 0 4px #FFFFFF';
          return (
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset,
                opacity: bracketVis,
                pointerEvents: 'none',
                zIndex: 28,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  width: cornerLen,
                  height: cornerLen,
                  borderTop: `3px solid ${color}`,
                  borderRight: `3px solid ${color}`,
                  borderTopRightRadius: 10,
                  boxShadow: cornerGlow,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: cornerLen,
                  height: cornerLen,
                  borderTop: `3px solid ${color}`,
                  borderLeft: `3px solid ${color}`,
                  borderTopLeftRadius: 10,
                  boxShadow: cornerGlow,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: cornerLen,
                  height: cornerLen,
                  borderBottom: `3px solid ${color}`,
                  borderRight: `3px solid ${color}`,
                  borderBottomRightRadius: 10,
                  boxShadow: cornerGlow,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  width: cornerLen,
                  height: cornerLen,
                  borderBottom: `3px solid ${color}`,
                  borderLeft: `3px solid ${color}`,
                  borderBottomLeftRadius: 10,
                  boxShadow: cornerGlow,
                }}
              />
            </div>
          );
        })()}

        <ObsidianGlassCard
          variant="obsidian"
          borderRadius={36}
          padding="26px 32px"
          backdropBlur={28}
          sheenProgress={lockSheen > 0 && lockSheen < 1 ? lockSheen : hoodieSheenP}
          causticTime={globalTime + 1.2}
          surge={hoodieImpact}
          activeGlow={0.78 + hoodieImpact * 0.22}
          overlay={
            <BorderBeam
              angleDeg={fastToCalmAngle}
              borderRadius={36}
              borderWidth={1.6}
              colorFrom="#00E5FF"
              colorMid="#2563EB"
              colorTo="#10B981"
              opacity={0.82 + hoodieImpact * 0.18}
            />
          }
        >
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 28,
            }}
          >
            {/* RIGHT (RTL): 3D Black Oversized Hoodie Studio Render Showcase */}
            <div
              style={{
                position: 'relative',
                width: 286,
                height: 320,
                borderRadius: 26,
                background:
                  'radial-gradient(circle at 50% 42%, rgba(37, 99, 235, 0.28) 0%, rgba(15, 23, 42, 0.72) 62%, rgba(2, 6, 23, 0.9) 100%)',
                border: '1px solid rgba(56, 189, 248, 0.28)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              {/* Subtle cyan rim backlight behind hoodie */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  width: 210,
                  height: 210,
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle, rgba(0, 229, 255, 0.34) 0%, rgba(37, 99, 235, 0.14) 55%, transparent 78%)',
                  filter: 'blur(22px)',
                  opacity: 0.55 + hoodieImpact * 0.45,
                }}
              />

              <img
                src="/nodes/black-hoodie-3d.png"
                alt="هودي أسود أوفر سايز"
                decoding="sync"
                style={{
                  position: 'relative',
                  zIndex: 2,
                  width: '86%',
                  height: '88%',
                  objectFit: 'contain',
                  transform: `translate3d(0px, ${(Math.sin(globalTime * 2.2) * 4).toFixed(1)}px, 0px) scale(${(1 + hoodieImpact * 0.03).toFixed(3)})`,
                  filter:
                    'drop-shadow(0 20px 30px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 12px rgba(56, 189, 248, 0.24))',
                }}
              />

              {/* Crisp diagonal Glass Shimmer sweep across 3D hoodie on lock-in */}
              {hoodieImgSheen > 0.01 && hoodieImgSheen < 0.99 && (
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: -20,
                    background:
                      'linear-gradient(115deg, transparent 36%, rgba(186, 230, 253, 0.36) 50%, transparent 64%)',
                    transform: `translate3d(${lerp(-140, 140, hoodieImgSheen).toFixed(1)}%, 0px, 0px)`,
                    mixBlendMode: 'screen',
                    pointerEvents: 'none',
                    zIndex: 5,
                  }}
                />
              )}

              {/* Precision Horizontal Optical Laser Scanline during 17.12s -> 18.57s */}
              {scanLineP > 0.01 && scanLineP < 0.99 && (
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: `${lerp(4, 94, scanLineP).toFixed(1)}%`,
                    height: 3,
                    background:
                      'linear-gradient(90deg, transparent 0%, #00E5FF 25%, #FFFFFF 50%, #00E5FF 75%, transparent 100%)',
                    boxShadow: '0 0 18px rgba(0, 229, 255, 0.95)',
                    opacity: Math.sin(scanLineP * Math.PI),
                    zIndex: 6,
                    pointerEvents: 'none',
                  }}
                />
              )}
            </div>

            {/* LEFT (RTL): Product Details + "أوفر سايز" Bracketed Pill + Stock & COD Pills */}
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
                minWidth: 0,
              }}
            >
              {/* Minimal Eyebrow (capsule removed) */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: '#7DD3FC',
                    letterSpacing: '0.02em',
                  }}
                >
                  كتالوج المتجر
                </span>

                {/* "أوفر سايز" with Clean Figma Selection Box on Spoken Timestamp */}
                <span
                  style={{
                    position: 'relative',
                    padding: '3px 10px',
                    fontSize: 14,
                    fontWeight: 700,
                    color: bracketVis > 0.1 ? '#FDE68A' : '#CBD5E1',
                  }}
                >
                  أوفر سايز
                  {bracketVis > 0.08 && (
                    <FigmaSelectionBox
                      progress={clamp01(bracketVis)}
                      paddingX={3}
                      paddingY={1}
                      cornerSize={5}
                    />
                  )}
                </span>
              </div>

              {/* Product Title */}
              <div
                style={{
                  fontSize: 38,
                  fontWeight: 700,
                  color: '#FFFFFF',
                  lineHeight: 1.2,
                }}
              >
                هودي أسود أوفر سايز
              </div>

              <div
                style={{
                  fontSize: 19,
                  fontWeight: 500,
                  color: '#94A3B8',
                  lineHeight: 1.45,
                }}
              >
                قطن ثقيل فاخر · جاهز للشحن السريع لباب البيت بكرة
              </div>

              {/* Status Pills Row: متوفر بمقاسك + الدفع عند الاستلام */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 12,
                  marginTop: 6,
                }}
              >
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '10px 18px',
                    borderRadius: 16,
                    background:
                      sizePillActive > 0.1
                        ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.22) 0%, rgba(15, 23, 42, 0.72) 100%)'
                        : 'rgba(15, 23, 42, 0.56)',
                    border: `1.3px solid rgba(52, 211, 153, ${(0.28 + sizePillActive * 0.58).toFixed(2)})`,
                    boxShadow:
                      sizePillActive > 0.1
                        ? `0 0 ${Math.round(18 * sizePillActive)}px rgba(16, 185, 129, 0.35)`
                        : 'none',
                    fontSize: 18,
                    fontWeight: 700,
                    color: '#A7F3D0',
                  }}
                >
                  <CheckCircle2 size={18} color="#34D399" />
                  متوفر بمقاسك
                </div>

                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '10px 18px',
                    borderRadius: 16,
                    background:
                      codPillActive > 0.1
                        ? 'linear-gradient(135deg, rgba(0, 229, 255, 0.2) 0%, rgba(37, 99, 235, 0.24) 100%)'
                        : 'rgba(15, 23, 42, 0.56)',
                    border: `1.3px solid rgba(56, 189, 248, ${(0.28 + codPillActive * 0.62).toFixed(2)})`,
                    boxShadow:
                      codPillActive > 0.1
                        ? `0 0 ${Math.round(20 * codPillActive)}px rgba(0, 229, 255, 0.38)`
                        : 'none',
                    fontSize: 18,
                    fontWeight: 700,
                    color: '#BAE6FD',
                  }}
                >
                  <Truck size={18} color="#38BDF8" />
                  الدفع عند الاستلام
                </div>
              </div>
            </div>
          </div>
        </ObsidianGlassCard>
      </div>
        );
      })()}

      {/* RESTORED BOTTOM AMBIENT VOCAL RIBBON (Siri-Style Silk Wave driven by ARABIC_VOICEOVER_ENVELOPE) */}
      <ArabicSilkVocalRibbon
        time={globalTime}
        lineDraw={expoOut(clamp01((globalTime - 15.05) / 0.65))}
        voiceEnergy={audioAmplitude}
      />
    </div>
  );
};
