---
name: kinetic-typography
description: High-impact kinetic typography rules using Inter Black/ExtraBold, tight optical tracking, masked clip-path reveals, and timestamp sync.
---

# Kinetic Typography & Audio Sync Standard

Typography in `autoaura-motion-studio` is a primary visual instrument—sharp, high-contrast, and locked to exact audio timestamps.

## 1. Typeface & Optical Hierarchy
- **Primary Display Font**: `'Inter', sans-serif`
  - **Power Words / Hero Headlines**: Weight `900` (Black) or `800` (ExtraBold)
  - **Optical Tracking**: `-0.03em` (`letter-spacing: -0.03em`) on all headlines >= 36px
  - **Line Height**: `0.95` – `1.05` for tight vertical lockups
  - **Case**: Uppercase for 1–3 word punchlines; Sentence case for conversational SaaS UI
- **Metadata / Telemetry Badges**: `'JetBrains Mono', monospace`, Weight `500`/`600`, `letter-spacing: 0.08em`, uppercase, `12px–14px`.

## 2. Masked Vertical Clip-Path Reveals
Never fade-in hero text plainly. Use masked vertical clip-path or overflow-hidden baseline slides:
- **Clip Reveal**: `clipPath: inset(${(1 - progress) * 100}% 0% 0% 0%)` paired with `translateY(${(1 - progress) * 36}px)`
- **Easing**: `cubic-bezier(0.16, 1, 0.3, 1)` (exponential out) or damped spring (`mass: 1, stiffness: 180, damping: 20`)
- **Subtle Motion Blur**: Apply vertical `filter: blur(${velocity * 2}px)` only during the first 120ms of a fast whip-in, settling to `0px`.

## 3. Timestamp-Accurate Audio Synchronization
Caption cues use a structured timeline array:
```ts
export interface CaptionCue {
  word: string;
  startSec: number;
  endSec: number;
  highlightColor?: string;
  style?: 'impact' | 'glass-pill' | 'mono-tag' | 'clean';
}
```
- Active words enter at `time >= startSec` and exit or dim at `time > endSec`.
- Highlighted power words receive a subtle `text-shadow` glow (`0 0 28px ${highlightColor}66`) and scale pop (`1.08 -> 1.0`).
- Safe zone for 9:16 Reels/TikTok/Shorts (`1080x1920`): keep primary captions within `y: 260px` to `y: 1520px`, `x: 80px` padding on both sides.
