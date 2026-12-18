import React from 'react';
import {
  BadgeCheck,
  CheckCheck,
  ArrowUpRight,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { FilmGrainOverlay } from '../../engine/AEPostProcessing';
import { clamp01, evalSpring, lerp } from '../../engine/math';

export interface ChatMessageItem {
  id: string;
  sender: 'client' | 'ai';
  text: string;
  appearAtSec: number;
  timeLabel?: string;
}

export interface DarkSaaSChatEngineProps {
  localTime: number;
  handle?: string;
  roleLabel?: string;
  messages?: ChatMessageItem[];
  typingWindow?: [number, number];
  payoutAppearSec?: number;
  payoutTitle?: string;
  payoutAmount?: string;
  payoutStatus?: string;
}

const DEFAULT_MESSAGES: ChatMessageItem[] = [
  {
    id: 'm1',
    sender: 'client',
    text: 'Hey! Can we book a full ceramic + tint package for my Porsche 911 this Friday?',
    appearAtSec: 0.15,
    timeLabel: '10:41 AM',
  },
  {
    id: 'm2',
    sender: 'ai',
    text: 'Locked in for Friday 2:00 PM. Deposit link + bay assignment dispatched below.',
    appearAtSec: 0.95,
    timeLabel: '10:41 AM',
  },
];

export const DarkSaaSChatEngine: React.FC<DarkSaaSChatEngineProps> = ({
  localTime,
  handle = 'autoaura.ai',
  roleLabel = 'AUTONOMOUS CONCIERGE • ONLINE',
  messages = DEFAULT_MESSAGES,
  typingWindow = [0.45, 0.95],
  payoutAppearSec = 1.35,
  payoutTitle = 'INSTANT BOOKING + PAYOUT',
  payoutAmount = '+$1,450.00',
  payoutStatus = 'STRIPE ESCROW VERIFIED • BAY 02',
}) => {
  const showTyping =
    localTime >= typingWindow[0] && localTime < typingWindow[1];
  const payoutSpring = evalSpring(Math.max(0, localTime - payoutAppearSec), {
    mass: 1,
    stiffness: 180,
    damping: 20,
  });

  // Subtle 3D perspective camera tilt across the phone frame (zero static frames)
  const tiltY = Math.sin(localTime * 0.9) * 2.2;
  const tiltX = Math.cos(localTime * 0.7) * 1.4;
  const scaleBreath = 1 + Math.sin(localTime * 0.8) * 0.008;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background:
          'radial-gradient(circle at 50% 18%, rgba(37, 99, 235, 0.22) 0%, #0F172A 42%, #04060B 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '120px 64px',
        perspective: 1400,
        overflow: 'hidden',
      }}
    >
      {/* Ambient Emerald Glow behind Payout */}
      <div
        style={{
          position: 'absolute',
          width: 740,
          height: 740,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(16, 185, 129, 0.18) 0%, transparent 70%)',
          bottom: 180,
          opacity: payoutSpring,
          filter: 'blur(40px)',
          pointerEvents: 'none',
        }}
      />

      {/* Full-bleed Dark SaaS DM Container */}
      <div
        className="liquid-glass-card"
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 48,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          transform: `rotateY(${tiltY}deg) rotateX(${tiltX}deg) scale(${scaleBreath})`,
        }}
      >
        {/* Verified DM Header */}
        <div
          style={{
            padding: '38px 42px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(4, 6, 11, 0.55)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <div
              style={{
                width: 74,
                height: 74,
                borderRadius: '50%',
                background:
                  'linear-gradient(135deg, #38BDF8 0%, #2563EB 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 28px rgba(37, 99, 235, 0.5)',
              }}
            >
              <Sparkles size={34} color="#FFFFFF" />
            </div>
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontSize: 30,
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  color: '#F8FAFC',
                }}
              >
                <span>{handle}</span>
                <BadgeCheck size={28} color="#38BDF8" fill="#0F172A" />
              </div>
              <div
                className="font-mono-badge"
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  color: '#10B981',
                  marginTop: 4,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: '#10B981',
                    boxShadow: '0 0 12px #10B981',
                  }}
                />
                {roleLabel}
              </div>
            </div>
          </div>

          <div
            className="font-mono-badge"
            style={{
              padding: '10px 18px',
              borderRadius: 999,
              backgroundColor: 'rgba(56, 189, 248, 0.12)',
              border: '1px solid rgba(56, 189, 248, 0.28)',
              color: '#38BDF8',
              fontSize: 15,
              fontWeight: 600,
            }}
          >
            LIVE_DM
          </div>
        </div>

        {/* Message Stream */}
        <div
          style={{
            flex: 1,
            padding: '44px 42px',
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
            justifyContent: 'flex-start',
          }}
        >
          {messages.map((msg) => {
            const elapsed = localTime - msg.appearAtSec;
            if (elapsed < 0) return null;

            const s = evalSpring(elapsed, {
              mass: 1,
              stiffness: 180,
              damping: 20,
            });
            const isAI = msg.sender === 'ai';

            return (
              <div
                key={msg.id}
                style={{
                  alignSelf: isAI ? 'flex-end' : 'flex-start',
                  maxWidth: '84%',
                  transform: `translateY(${lerp(36, 0, s)}px) scale(${lerp(0.92, 1, s)})`,
                  opacity: clamp01(s * 1.5),
                }}
              >
                <div
                  style={{
                    padding: '26px 32px',
                    borderRadius: isAI
                      ? '30px 30px 8px 30px'
                      : '30px 30px 30px 8px',
                    background: isAI
                      ? 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)'
                      : 'rgba(30, 41, 59, 0.78)',
                    border: isAI
                      ? '1px solid rgba(147, 197, 253, 0.35)'
                      : '1px solid rgba(255, 255, 255, 0.1)',
                    boxShadow: isAI
                      ? '0 18px 38px -10px rgba(37, 99, 235, 0.5)'
                      : '0 14px 30px -12px rgba(0, 0, 0, 0.5)',
                    fontSize: 29,
                    fontWeight: 600,
                    lineHeight: 1.38,
                    color: '#F8FAFC',
                  }}
                >
                  {msg.text}
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isAI ? 'flex-end' : 'flex-start',
                    gap: 8,
                    marginTop: 10,
                    fontSize: 16,
                    color: 'rgba(248, 250, 252, 0.45)',
                    fontWeight: 600,
                  }}
                >
                  <span>{msg.timeLabel ?? 'NOW'}</span>
                  {isAI && <CheckCheck size={18} color="#38BDF8" />}
                </div>
              </div>
            );
          })}

          {/* Animated Typing Indicator Dots */}
          {showTyping && (
            <div
              style={{
                alignSelf: 'flex-end',
                padding: '22px 30px',
                borderRadius: '26px 26px 8px 26px',
                background: 'rgba(30, 41, 59, 0.85)',
                border: '1px solid rgba(56, 189, 248, 0.25)',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              {[0, 1, 2].map((idx) => {
                const wave = Math.sin(localTime * 11 - idx * 1.1);
                return (
                  <div
                    key={idx}
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      backgroundColor: '#38BDF8',
                      opacity: 0.45 + Math.max(0, wave) * 0.55,
                      transform: `translateY(${Math.max(0, wave) * -8}px)`,
                    }}
                  />
                );
              })}
            </div>
          )}

          {/* In-chat Morphing Dispatch / Payout Glass Card (#10B981 Emerald Glow) */}
          {localTime >= payoutAppearSec && (
            <div
              className="liquid-glass-card"
              style={{
                marginTop: 'auto',
                padding: '34px 36px',
                borderRadius: 32,
                background:
                  'linear-gradient(145deg, rgba(16, 185, 129, 0.16) 0%, rgba(15, 23, 42, 0.82) 100%)',
                boxShadow:
                  'inset 0 1px 0 0 rgba(16, 185, 129, 0.45), 0 0 64px -12px rgba(16, 185, 129, 0.45)',
                transform: `translateY(${lerp(56, 0, payoutSpring)}px) scale(${lerp(0.9, 1, payoutSpring)})`,
                opacity: clamp01(payoutSpring * 1.4),
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 16,
                }}
              >
                <div
                  className="font-mono-badge"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    fontSize: 16,
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    color: '#10B981',
                  }}
                >
                  <ShieldCheck size={22} color="#10B981" />
                  {payoutTitle}
                </div>
                <ArrowUpRight size={26} color="#10B981" />
              </div>

              <div
                style={{
                  fontSize: 64,
                  fontWeight: 900,
                  letterSpacing: '-0.03em',
                  color: '#FFFFFF',
                  lineHeight: 1.05,
                  textShadow: '0 0 36px rgba(16, 185, 129, 0.45)',
                }}
              >
                {payoutAmount}
              </div>

              <div
                className="font-mono-badge"
                style={{
                  marginTop: 14,
                  fontSize: 16,
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  color: 'rgba(248, 250, 252, 0.72)',
                }}
              >
                {payoutStatus}
              </div>
            </div>
          )}
        </div>
      </div>

      <FilmGrainOverlay opacity={0.045} />
    </div>
  );
};
