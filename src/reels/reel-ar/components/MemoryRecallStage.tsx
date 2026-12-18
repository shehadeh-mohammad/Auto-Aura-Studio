import React from 'react';
import { BorderBeam } from '../../../components/ui';
import { ObsidianGlassCard } from './ObsidianGlassCard';
import {
  clamp01,
  cubicBezier,
  evalCubicBezier2D,
  evalGaussianImpact,
  evalSpring,
  lerp,
  smoothstep,
} from '../../../engine/math';
import { CrystalCoreOrb } from '../../../templates/autoaura/CrystalCoreOrb';
import autoAuraLogoUrl from '../../../assets/autoaura-logo.png';

const expoOut = cubicBezier(0.19, 1, 0.22, 1);

export interface MemoryRecallStageProps {
  globalTime: number;
  appear: number;
}

/**
 * Beat 3B (22.95s – 28.90s | F1377 – F1734): Camera-Chased SaaS Memory Tree
 * - Unbroken SVG Bezier paths tucked 20px flush behind exact node borders (`zIndex: 4 < 12`)
 *   so there are ZERO floating stubs or dead ends.
 * - Connection-arrival flash (~0.35s) on each child node when its branch connects, settling to
 *   a subtle resting state.
 * - Cohesive studio-lit 3D obsidian PNG icons (`icon-clock-3d.png`, `black-hoodie-3d.png`,
 *   `icon-size-3d.png`, `icon-chat-3d.png`, and AutoAura petal logo on Merge Node).
 * - Clean Merge Node with NO decorative `تلقائي` pill.
 */
export const MemoryRecallStage: React.FC<MemoryRecallStageProps> = ({
  globalTime,
  appear,
}) => {
  if (appear <= 0.005) return null;

  const local = Math.max(0, globalTime - 22.95);
  const rootSpring = evalSpring(local, { mass: 0.9, stiffness: 205, damping: 23 });

  // 1. Timeline status pill morph on Root Node: "اليوم" -> "بعد 7 أيام" (synced to "ولو الزبون اختفى ورجع بعد أسبوع")
  const morphSpring = evalSpring(Math.max(0, globalTime - 23.8), {
    mass: 0.9,
    stiffness: 185,
    damping: 20,
  });
  const dayCount = Math.round(lerp(1, 7, clamp01((globalTime - 23.8) / 0.72)));
  const isSevenDays = globalTime >= 24.12;

  // 2. Unbroken glowing cyan SVG Bezier branch draws synced to VO
  const b1Draw = expoOut(clamp01((globalTime - 24.5) / 0.55));  // arrives 25.05s ("ورجع بعد أسبوع")
  const b2Draw = expoOut(clamp01((globalTime - 25.6) / 0.55));  // arrives 26.15s ("الإيجنت لسه متذكر مقاسه")
  const b3Draw = expoOut(clamp01((globalTime - 26.75) / 0.5));  // arrives 27.25s ("بيقنعه")

  const n1Lock = evalSpring(Math.max(0, globalTime - 25.0), {
    mass: 0.85,
    stiffness: 245,
    damping: 20,
  });
  const n2Lock = evalSpring(Math.max(0, globalTime - 26.1), {
    mass: 0.85,
    stiffness: 245,
    damping: 20,
  });
  const n3Lock = evalSpring(Math.max(0, globalTime - 27.2), {
    mass: 0.85,
    stiffness: 245,
    damping: 20,
  });

  // 0.35s Connection Flash on arrival, settling down cleanly
  const calcArrivalFlash = (arrivalSec: number) => {
    const dt = globalTime - arrivalSec;
    if (dt < 0) return 0;
    return clamp01(evalGaussianImpact(dt, 9.5) * 1.15);
  };
  const n1Flash = calcArrivalFlash(25.05);
  const n2Flash = calcArrivalFlash(26.14);
  const n3Flash = calcArrivalFlash(27.24);

  // 3. Unbroken merge connectors ("وبيكمّل الحكي من وين وقف" 27.32s -> 27.92s)
  const mergeLock = evalSpring(Math.max(0, globalTime - 27.85), {
    mass: 0.88,
    stiffness: 220,
    damping: 22,
  });
  const m1Draw = expoOut(clamp01((globalTime - 27.32) / 0.56));
  const m2Draw = expoOut(clamp01((globalTime - 27.36) / 0.52));
  const m3Draw = expoOut(clamp01((globalTime - 27.4) / 0.48));
  const mergeFlash = calcArrivalFlash(27.9);

  // =========================================================================
  // EXACT FLUSH OUTER BORDER ENDPOINTS + ANCHOR DOTS (Stage: 860 x 840)
  // Terminates flush on each card's outer border so zero lines bleed behind glass.
  // =========================================================================
  const pRootX = 625;
  const pRootY = 110; // Flush on Root Node bottom outer border

  // Branch 1 -> Flush on Node 1 right outer border (485, 248)
  const b1Path = `M ${pRootX} ${pRootY} C ${pRootX} 196, 565 248, 485 248`;
  const b1Tip = evalCubicBezier2D([pRootX, pRootY], [pRootX, 196], [565, 248], [485, 248], b1Draw);

  // Branch 2 -> Flush on Node 2 right outer border (510, 385)
  const b2Path = `M ${pRootX} ${pRootY} C ${pRootX + 18} 252, 590 385, 510 385`;
  const b2Tip = evalCubicBezier2D([pRootX, pRootY], [pRootX + 18, 252], [590, 385], [510, 385], b2Draw);

  // Branch 3 -> Flush on Node 3 right outer border (615, 523)
  const b3Path = `M ${pRootX} ${pRootY} C ${pRootX + 68} 272, 700 465, 615 523`;
  const b3Tip = evalCubicBezier2D([pRootX, pRootY], [pRootX + 68, 272], [700, 465], [615, 523], b3Draw);

  // Flush Merge Paths -> Start on child outer borders, terminate flush on Merge Node border
  const m1Path = `M 45 248 C 4 430, 44 648, 140 722`;
  const m2Path = `M 120 385 C 68 510, 118 625, 220 676`;
  const m3Path = `M 405 564 C 412 608, 424 646, 430 676`;

  return (
    <div
      dir="rtl"
      style={{
        position: 'relative',
        direction: 'rtl',
        unicodeBidi: 'isolate',
        fontFamily: "'IBM Plex Sans Arabic', 'Cairo', sans-serif",
        width: 860,
        height: 840,
        isolation: 'isolate',
        opacity: appear,
      }}
    >
      {/* =================================================================== */}
      {/* SVG LAYER (zIndex: 16 — flush outer-border endpoints + anchor dots)  */}
      {/* =================================================================== */}
      <svg
        width={860}
        height={840}
        viewBox="0 0 860 840"
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'visible',
          pointerEvents: 'none',
          zIndex: 16,
        }}
      >
        <defs>
          <linearGradient id="tree-cyan-grad" gradientUnits="userSpaceOnUse" x1="140" y1="248" x2="430" y2="722">
            <stop offset="0%" stopColor="#00E5FF" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>

        {/* Root Anchor Dot */}
        {b1Draw > 0.01 && (
          <circle
            cx={pRootX}
            cy={pRootY}
            r={3.5}
            fill="#020617"
            stroke="#38BDF8"
            strokeWidth={1.8}
          />
        )}

        {/* Outgoing Branches */}
        {[
          { d: b1Path, len: 255, p: b1Draw, tip: b1Tip, flash: n1Flash, color: '#00E5FF', endX: 485, endY: 248 },
          { d: b2Path, len: 380, p: b2Draw, tip: b2Tip, flash: n2Flash, color: '#38BDF8', endX: 510, endY: 385 },
          { d: b3Path, len: 500, p: b3Draw, tip: b3Tip, flash: n3Flash, color: '#22D3EE', endX: 615, endY: 523 },
        ].map((br, i) => (
          <g key={i}>
            {br.p > 0.01 && (
              <>
                <path
                  d={br.d}
                  fill="none"
                  stroke={br.color}
                  strokeWidth={5.2}
                  strokeLinecap="round"
                  strokeDasharray={br.len}
                  strokeDashoffset={br.len * (1 - br.p)}
                  opacity={0.18 + br.flash * 0.35}
                  style={{ filter: 'blur(3.5px)' }}
                />
                <path
                  d={br.d}
                  fill="none"
                  stroke={br.color}
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeDasharray={br.len}
                  strokeDashoffset={br.len * (1 - br.p)}
                  opacity={0.72 + br.flash * 0.28}
                />
                {br.p > 0.04 && br.p < 0.96 && (
                  <circle
                    cx={br.tip.x}
                    cy={br.tip.y}
                    r={5}
                    fill="#FFFFFF"
                    style={{ filter: 'drop-shadow(0 0 8px #00E5FF)' }}
                  />
                )}
                {br.p >= 0.92 && (
                  <circle
                    cx={br.endX}
                    cy={br.endY}
                    r={3.5}
                    fill="#020617"
                    stroke={br.color}
                    strokeWidth={1.8}
                    opacity={clamp01((br.p - 0.92) / 0.08)}
                  />
                )}
              </>
            )}
          </g>
        ))}

        {/* Flush Merge Connectors + Anchor Dots */}
        {[
          { d: m1Path, len: 545, p: m1Draw, sx: 45, sy: 248, ex: 140, ey: 722 },
          { d: m2Path, len: 335, p: m2Draw, sx: 120, sy: 385, ex: 220, ey: 676 },
          { d: m3Path, len: 135, p: m3Draw, sx: 405, sy: 564, ex: 430, ey: 676 },
        ].map((mc, i) => (
          <g key={i}>
            {mc.p > 0.01 && (
              <>
                <path
                  d={mc.d}
                  fill="none"
                  stroke="url(#tree-cyan-grad)"
                  strokeWidth={4.6}
                  strokeLinecap="round"
                  strokeDasharray={mc.len}
                  strokeDashoffset={mc.len * (1 - mc.p)}
                  opacity={0.18 + mergeFlash * 0.32}
                  style={{ filter: 'blur(3px)' }}
                />
                <path
                  d={mc.d}
                  fill="none"
                  stroke="#34D399"
                  strokeWidth={2.0}
                  strokeLinecap="round"
                  strokeDasharray={mc.len}
                  strokeDashoffset={mc.len * (1 - mc.p)}
                  opacity={0.74 + mergeFlash * 0.26}
                />
                <circle
                  cx={mc.sx}
                  cy={mc.sy}
                  r={3.2}
                  fill="#020617"
                  stroke="#38BDF8"
                  strokeWidth={1.7}
                />
                {mc.p >= 0.92 && (
                  <circle
                    cx={mc.ex}
                    cy={mc.ey}
                    r={3.5}
                    fill="#020617"
                    stroke="#34D399"
                    strokeWidth={1.8}
                    opacity={clamp01((mc.p - 0.92) / 0.08)}
                  />
                )}
              </>
            )}
          </g>
        ))}
      </svg>

      {/* =================================================================== */}
      {/* ROOT NODE (TOP-RIGHT): طلب الزبون + 3D Obsidian Clock Icon          */}
      {/* =================================================================== */}
      <div
        style={{
          position: 'absolute',
          right: 20,
          top: 16,
          width: 430,
          opacity: clamp01(rootSpring * 1.4),
          transform: `translate3d(0px, ${lerp(18, 0, rootSpring).toFixed(1)}px, 0px)`,
          zIndex: 12,
        }}
      >
        <ObsidianGlassCard
          variant={isSevenDays ? 'amber' : 'obsidian'}
          borderRadius={24}
          padding="16px 22px"
          backdropBlur={22}
          sheenProgress={clamp01((globalTime - 23.55) / 1.3)}
          causticTime={globalTime}
          activeGlow={isSevenDays ? 0.55 : 0.35}
          overlay={
            <BorderBeam
              angleDeg={(globalTime * 110) % 360}
              borderRadius={24}
              borderWidth={1.4}
              colorFrom={isSevenDays ? '#FBBF24' : '#00E5FF'}
              colorMid="#2563EB"
              colorTo="#38BDF8"
              opacity={0.55}
            />
          }
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src="/nodes/icon-clock-3d.png"
                alt="طلب الزبون"
                decoding="sync"
                style={{
                  width: 48,
                  height: 48,
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 6px 12px rgba(0, 0, 0, 0.75))',
                  flexShrink: 0,
                }}
              />
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: '#94A3B8' }}>
                  بداية المحادثة
                </div>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2 }}>
                  طلب الزبون
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '6px 14px',
                borderRadius: 999,
                background: isSevenDays
                  ? 'rgba(251, 191, 36, 0.18)'
                  : 'rgba(56, 189, 248, 0.16)',
                border: `1.2px solid ${isSevenDays ? 'rgba(251, 191, 36, 0.72)' : 'rgba(56, 189, 248, 0.55)'}`,
                fontSize: 16.5,
                fontWeight: 700,
                color: isSevenDays ? '#FDE68A' : '#7DD3FC',
                whiteSpace: 'nowrap',
                transform: `scale(${lerp(0.95, 1, clamp01(morphSpring)).toFixed(3)})`,
              }}
            >
              {!isSevenDays ? 'اليوم' : `بعد ${dayCount} أيام`}
            </div>
          </div>
        </ObsidianGlassCard>
      </div>

      {/* =================================================================== */}
      {/* CHILD NODE 1: Dormant -> Connection-Triggered Ignite at 25.00s      */}
      {/* =================================================================== */}
      {globalTime >= 23.25 && (() => {
        const dormantOp = smoothstep(23.25, 23.55, globalTime) * 0.42;
        const n1Focus = clamp01(n1Lock * 1.4);
        const activeOp = lerp(dormantOp, 1, n1Focus);
        const n1Blur = lerp(8, 0, n1Focus);
        const n1Sat = lerp(0.55, 1, n1Focus);
        const wipePct = lerp(0, 112, clamp01(n1Lock * 1.25));
        return (
        <div
          style={{
            position: 'absolute',
            left: 45,
            top: 196,
            width: 440,
            opacity: activeOp,
            transform: `translate3d(${lerp(12, 0, n1Lock).toFixed(1)}px, 0px, 0px) scale(${(lerp(0.96, 1, n1Lock) * (1 + n1Flash * 0.025)).toFixed(3)})`,
            zIndex: 12,
          }}
        >
          <ObsidianGlassCard
            variant="obsidian"
            borderRadius={24}
            padding="14px 20px"
            backdropBlur={22}
            sheenProgress={clamp01((globalTime - 25.0) / 0.85)}
            causticTime={globalTime}
            surge={n1Flash}
            activeGlow={0.14 + clamp01(n1Lock) * 0.22 + n1Flash * 0.64}
            overlay={
              <>
                {n1Lock > 0.01 && wipePct < 108 && (
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 24,
                      background: `linear-gradient(to left, transparent ${Math.max(0, wipePct - 18).toFixed(1)}%, rgba(0, 229, 255, 0.26) ${wipePct.toFixed(1)}%, transparent ${(wipePct + 12).toFixed(1)}%)`,
                      mixBlendMode: 'screen',
                      pointerEvents: 'none',
                    }}
                  />
                )}
                <BorderBeam
                  angleDeg={(globalTime * 125) % 360}
                  borderRadius={24}
                  borderWidth={1.5}
                  colorFrom="#00E5FF"
                  colorMid="#2563EB"
                  colorTo="#38BDF8"
                  opacity={n1Lock > 0.01 ? 0.28 + n1Flash * 0.72 : 0.08}
                />
              </>
            }
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                filter: n1Blur > 0.15 ? `blur(${n1Blur.toFixed(2)}px) saturate(${n1Sat.toFixed(2)})` : 'none',
              }}
            >
              <div
                style={{
                  width: 68,
                  height: 76,
                  borderRadius: 16,
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(37, 99, 235, 0.28) 0%, rgba(4, 9, 20, 0.92) 78%)',
                  border: '1px solid rgba(56, 189, 248, 0.36)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  overflow: 'hidden',
                }}
              >
                <img
                  src="/nodes/black-hoodie-3d.png"
                  alt="هودي أسود أوفر سايز"
                  decoding="sync"
                  style={{
                    width: '88%',
                    height: '88%',
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.8))',
                  }}
                />
              </div>

              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#38BDF8' }}>
                  المنتج:
                </div>
                <div style={{ fontSize: 23.5, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.25, marginTop: 2 }}>
                  هودي أسود أوفر سايز
                </div>
              </div>
            </div>
          </ObsidianGlassCard>
        </div>
        );
      })()}

      {/* =================================================================== */}
      {/* CHILD NODE 2: Dormant -> Connection-Triggered Ignite at 25.66s      */}
      {/* =================================================================== */}
      {globalTime >= 23.25 && (() => {
        const dormantOp = smoothstep(23.25, 23.55, globalTime) * 0.42;
        const n2Focus = clamp01(n2Lock * 1.4);
        const activeOp = lerp(dormantOp, 1, n2Focus);
        const n2Blur = lerp(8, 0, n2Focus);
        const n2Sat = lerp(0.55, 1, n2Focus);
        const wipePct = lerp(0, 112, clamp01(n2Lock * 1.25));
        return (
        <div
          style={{
            position: 'absolute',
            left: 120,
            top: 344,
            width: 390,
            opacity: activeOp,
            transform: `translate3d(${lerp(12, 0, n2Lock).toFixed(1)}px, 0px, 0px) scale(${(lerp(0.96, 1, n2Lock) * (1 + n2Flash * 0.025)).toFixed(3)})`,
            zIndex: 12,
          }}
        >
          <ObsidianGlassCard
            variant="obsidian"
            borderRadius={24}
            padding="16px 22px"
            backdropBlur={22}
            sheenProgress={clamp01((globalTime - 25.66) / 0.85)}
            causticTime={globalTime}
            surge={n2Flash}
            activeGlow={0.14 + clamp01(n2Lock) * 0.22 + n2Flash * 0.64}
            overlay={
              <>
                {n2Lock > 0.01 && wipePct < 108 && (
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 24,
                      background: `linear-gradient(to left, transparent ${Math.max(0, wipePct - 18).toFixed(1)}%, rgba(56, 189, 248, 0.26) ${wipePct.toFixed(1)}%, transparent ${(wipePct + 12).toFixed(1)}%)`,
                      mixBlendMode: 'screen',
                      pointerEvents: 'none',
                    }}
                  />
                )}
                <BorderBeam
                  angleDeg={(globalTime * 125 + 90) % 360}
                  borderRadius={24}
                  borderWidth={1.5}
                  colorFrom="#38BDF8"
                  colorMid="#1D4ED8"
                  colorTo="#00E5FF"
                  opacity={n2Lock > 0.01 ? 0.28 + n2Flash * 0.72 : 0.08}
                />
              </>
            }
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                filter: n2Blur > 0.15 ? `blur(${n2Blur.toFixed(2)}px) saturate(${n2Sat.toFixed(2)})` : 'none',
              }}
            >
              <img
                src="/nodes/icon-size-3d.png"
                alt="المقاس"
                decoding="sync"
                style={{
                  width: 50,
                  height: 50,
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 6px 12px rgba(0, 0, 0, 0.75))',
                  flexShrink: 0,
                }}
              />

              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#38BDF8' }}>
                  المقاس:
                </div>
                <div style={{ fontSize: 25, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2 }}>
                  <span dir="ltr" style={{ display: 'inline-block', unicodeBidi: 'isolate', color: '#7DD3FC' }}>
                    L
                  </span>{' '}
                  · محفوظ
                </div>
              </div>
            </div>
          </ObsidianGlassCard>
        </div>
        );
      })()}

      {/* =================================================================== */}
      {/* CHILD NODE 3: Dormant -> Connection-Triggered Ignite at 26.26s      */}
      {/* =================================================================== */}
      {globalTime >= 23.25 && (() => {
        const dormantOp = smoothstep(23.25, 23.55, globalTime) * 0.42;
        const n3Focus = clamp01(n3Lock * 1.4);
        const activeOp = lerp(dormantOp, 1, n3Focus);
        const n3Blur = lerp(8, 0, n3Focus);
        const n3Sat = lerp(0.55, 1, n3Focus);
        const wipePct = lerp(0, 112, clamp01(n3Lock * 1.25));
        return (
        <div
          style={{
            position: 'absolute',
            left: 195,
            top: 482,
            width: 420,
            opacity: activeOp,
            transform: `translate3d(${lerp(12, 0, n3Lock).toFixed(1)}px, 0px, 0px) scale(${(lerp(0.96, 1, n3Lock) * (1 + n3Flash * 0.025)).toFixed(3)})`,
            zIndex: 12,
          }}
        >
          <ObsidianGlassCard
            variant="obsidian"
            borderRadius={24}
            padding="16px 22px"
            backdropBlur={22}
            sheenProgress={clamp01((globalTime - 26.26) / 0.85)}
            causticTime={globalTime}
            surge={n3Flash}
            activeGlow={0.14 + clamp01(n3Lock) * 0.22 + n3Flash * 0.64}
            overlay={
              <>
                {n3Lock > 0.01 && wipePct < 108 && (
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 24,
                      background: `linear-gradient(to left, transparent ${Math.max(0, wipePct - 18).toFixed(1)}%, rgba(16, 185, 129, 0.26) ${wipePct.toFixed(1)}%, transparent ${(wipePct + 12).toFixed(1)}%)`,
                      mixBlendMode: 'screen',
                      pointerEvents: 'none',
                    }}
                  />
                )}
                <BorderBeam
                  angleDeg={(globalTime * 125 + 180) % 360}
                  borderRadius={24}
                  borderWidth={1.5}
                  colorFrom="#00E5FF"
                  colorMid="#2563EB"
                  colorTo="#10B981"
                  opacity={n3Lock > 0.01 ? 0.28 + n3Flash * 0.72 : 0.08}
                />
              </>
            }
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                filter: n3Blur > 0.15 ? `blur(${n3Blur.toFixed(2)}px) saturate(${n3Sat.toFixed(2)})` : 'none',
              }}
            >
              <img
                src="/nodes/icon-chat-3d.png"
                alt="آخر رسالة"
                decoding="sync"
                style={{
                  width: 50,
                  height: 50,
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 6px 12px rgba(0, 0, 0, 0.75))',
                  flexShrink: 0,
                }}
              />

              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#FBBF24' }}>
                  آخر رسالة:
                </div>
                <div style={{ fontSize: 22.5, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.25 }}>
                  سأل عن التوفر · من أسبوع
                </div>
              </div>
            </div>
          </ObsidianGlassCard>
        </div>
        );
      })()}

      {/* =================================================================== */}
      {/* TERMINAL MERGE NODE: Dormant Rack-Focus -> Unlocked at 26.86s       */}
      {/* =================================================================== */}
      {globalTime >= 23.25 && (() => {
        const mergeFocus = clamp01((globalTime - 27.82) / 0.32);
        const mergeOp = lerp(smoothstep(23.25, 23.55, globalTime) * 0.42, 1, mergeFocus);
        const mergeBlur = lerp(8, 0, mergeFocus);
        const mergeSat = lerp(0.55, 1, mergeFocus);
        const mergeScale = lerp(0.96, 1, clamp01(mergeLock)) * (1 + mergeFlash * 0.03);
        return (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 676,
            width: 580,
            opacity: mergeOp,
            transform: `translate3d(-50%, ${lerp(12, 0, clamp01(mergeLock)).toFixed(1)}px, 0px) scale(${mergeScale.toFixed(3)})`,
            zIndex: 14,
          }}
        >
          <ObsidianGlassCard
            variant="emerald"
            borderRadius={28}
            padding="20px 28px"
            backdropBlur={24}
            sheenProgress={clamp01((globalTime - 26.86) / 1.0)}
            causticTime={globalTime}
            surge={mergeFlash}
            activeGlow={0.14 + mergeFocus * 0.28 + mergeFlash * 0.58}
            overlay={
              <BorderBeam
                angleDeg={(globalTime * 130) % 360}
                borderRadius={28}
                borderWidth={1.7}
                colorFrom="#10B981"
                colorMid="#00E5FF"
                colorTo="#34D399"
                opacity={mergeFocus > 0.05 ? 0.42 + mergeFlash * 0.58 : 0.08}
              />
            }
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                filter: mergeBlur > 0.15 ? `blur(${mergeBlur.toFixed(2)}px) saturate(${mergeSat.toFixed(2)})` : 'none',
              }}
            >
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 18,
                  background: 'rgba(10, 22, 42, 0.85)',
                  border: '1.2px solid rgba(52, 211, 153, 0.52)',
                  padding: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 18px rgba(16, 185, 129, 0.38)',
                  flexShrink: 0,
                }}
              >
                <img
                  src={autoAuraLogoUrl}
                  alt="AutoAura"
                  decoding="sync"
                  style={{ width: 48, height: 48, objectFit: 'contain' }}
                />
              </div>

              <div>
                <div style={{ fontSize: 14.5, fontWeight: 700, color: '#6EE7B7' }}>
                  ذاكرة نشطة · جاهز للإغلاق
                </div>
                <div style={{ fontSize: 27, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2 }}>
                  بيكمّل الحكي من وين وقف
                </div>
              </div>
            </div>
          </ObsidianGlassCard>
        </div>
        );
      })()}
      {/* Purpose-Driven CrystalCoreOrb riding active SVG Bezier tip -> Rack-Focus trigger */}
      {(() => {
        let activeTip = null;
        if (globalTime >= 24.5 && globalTime < 25.08) activeTip = b1Tip;
        else if (globalTime >= 25.6 && globalTime < 26.18) activeTip = b2Tip;
        else if (globalTime >= 26.75 && globalTime < 27.28) activeTip = b3Tip;
        if (!activeTip) return null;
        return (
          <CrystalCoreOrb
            x={activeTip.x}
            y={activeTip.y}
            size={28}
            glowIntensity={1.15}
            cyanIntensity={0.95}
            opacity={0.95}
            zIndex={24}
          />
        );
      })()}
    </div>
  );
};
