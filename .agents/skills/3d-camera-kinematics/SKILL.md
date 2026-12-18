---
name: 3d-camera-kinematics
description: Deterministic 3D camera rigs, continuous micro dolly push-ins, damped spring physics, and zero-static-frame rules.
---

# 3D Camera Kinematics & Deterministic Motion

Every frame in `autoaura-motion-studio` is driven by the deterministic frame clock (`time = frame / fps`). Never use wall-clock `Date.now()`, `performance.now()`, or unseeded `Math.random()` inside animation loops.

## 1. Zero Static Frames Rule
Nothing in a SaaS motion video may sit completely still:
- **Continuous Micro Dolly Push-In**: The `<PerspectiveCamera>` must always have subtle forward Z-travel (e.g. `z: 5.2 -> 4.65` over a 2-second beat) or gentle orbital breathing (`Math.sin(time * 0.8) * 0.08`).
- **3D Perspective Card Tilts**: UI cards and glass planes should enter with a damped 3D tilt (`rotateX`, `rotateY`) and settle into an active micro-float rather than snapping to `0deg` and freezing.

## 2. Damped Spring Physics Standard
For UI entrances, card flips, and message bubbles (via `motion` or deterministic spring evaluation):
- **Standard SaaS Spring**: `mass: 1, stiffness: 180, damping: 20`
- **Snappy Micro-Interaction**: `mass: 0.8, stiffness: 260, damping: 22`
- **Heavy Luxury Glass**: `mass: 1.4, stiffness: 120, damping: 18`

When evaluating springs deterministically from `frame / fps` (for headless Chromium frame-stepping), use analytical damped harmonic oscillator math or GSAP timelines scrubbed via `.seek(localTime, false)` instead of async CSS transitions.

## 3. GSAP Deterministic Scrubbing
Every GSAP timeline must be created `paused: true` and scrubbed explicitly from the frame clock:
```ts
const tl = gsap.timeline({ paused: true });
tl.to(camera.position, { z: 4.5, y: 0.15, duration: 2.5, ease: "power2.inOut" }, 0);
// On every frame update:
tl.seek(localTime, false);
```
Never rely on `gsap.ticker` for headless rendering; `TimelineController` drives all timelines synchronously via `window.__SET_FRAME__(frame, fps)`.

## 4. Parabolic Gravity Rebound, Turbine Spin & Directional Blur
- **Turbine Spin-Up:** Exponentially ramp angular velocity (`40°/s -> 1,440°/s`) by integrating $\theta(t) = \int \omega(\tau)\,d\tau$ deterministically so rotation starts heavy and accelerates smoothly without sudden jumps.
- **Parabolic Gravity Rebounds:** For physical object drops onto stacked UI cards, compute $y(t) = y_0 + v_0 t + \frac{1}{2}g t^2$ across each impact segment, applying impact compression (`scaleY: 0.86`) at zero-crossing contact frames (`stiffness/damping` elastic squash) before parabolic upward rebound.
- **Directional Velocity Motion Blur:** Align SVG directional blur (or velocity-stretched trail orientation $\theta = \text{atan2}(dy/dt, dx/dt)$) strictly along the analytical C2 tangent vector, never applying uncoupled full-screen `camBlur` over `backdrop-filter`.
- **Orbital Petal Assembly:** Lock the center core steady (`0°` rotation) as anchor while orbiting surrounding petals smoothly (`-180deg -> 0deg`, `cubic-bezier(0.16, 1, 0.3, 1)`).
