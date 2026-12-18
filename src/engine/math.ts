/**
 * Deterministic math & physics utilities for frame-accurate 60fps rendering.
 * Never uses Date.now(), performance.now(), or unseeded Math.random().
 */

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function clamp01(val: number): number {
  return clamp(val, 0, 1);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutBack(t: number, overshoot = 1.70158): number {
  const x = clamp01(t);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
}

/**
 * Exact CSS cubic-bezier(x1, y1, x2, y2) solver (Newton-Raphson + bisection).
 * Compatible directly as a GSAP ease function: `ease: cubicBezier(0.16, 1, 0.3, 1)`.
 */
export function cubicBezier(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): (t: number) => number {
  const sampleCurveX = (t: number) =>
    (((1 - 3 * x2 + 3 * x1) * t + (3 * x2 - 6 * x1)) * t + 3 * x1) * t;
  const sampleCurveY = (t: number) =>
    (((1 - 3 * y2 + 3 * y1) * t + (3 * y2 - 6 * y1)) * t + 3 * y1) * t;
  const sampleCurveDerivativeX = (t: number) =>
    (3 * (1 - 3 * x2 + 3 * x1) * t + 2 * (3 * x2 - 6 * x1)) * t + 3 * x1;

  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;

    let t = x;
    for (let i = 0; i < 8; i++) {
      const currentX = sampleCurveX(t) - x;
      if (Math.abs(currentX) < 1e-6) return sampleCurveY(t);
      const derivative = sampleCurveDerivativeX(t);
      if (Math.abs(derivative) < 1e-6) break;
      t -= currentX / derivative;
    }

    let lo = 0;
    let hi = 1;
    t = x;
    for (let i = 0; i < 12; i++) {
      const currentX = sampleCurveX(t);
      if (Math.abs(currentX - x) < 1e-6) break;
      if (x > currentX) lo = t;
      else hi = t;
      t = 0.5 * (lo + hi);
    }
    return sampleCurveY(t);
  };
}

export const appleEase = cubicBezier(0.16, 1, 0.3, 1);
export const appleInOut = cubicBezier(0.65, 0, 0.15, 1);
export const macroZoomEase = cubicBezier(0.7, 0, 0.18, 1);

export interface SpringConfig {
  mass?: number;
  stiffness?: number;
  damping?: number;
}

/**
 * Analytical damped harmonic oscillator evaluated at exact elapsed seconds.
 * Default matches 3d-camera-kinematics skill: { mass: 1, stiffness: 180, damping: 20 }.
 */
export function evalSpring(
  elapsedSec: number,
  config: SpringConfig = {}
): number {
  if (elapsedSec <= 0) return 0;

  const m = config.mass ?? 1;
  const k = config.stiffness ?? 180;
  const c = config.damping ?? 20;

  const omega0 = Math.sqrt(k / m);
  const zeta = c / (2 * Math.sqrt(k * m));

  if (zeta < 1) {
    // Underdamped
    const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
    const envelope = Math.exp(-zeta * omega0 * elapsedSec);
    const cosTerm = Math.cos(omegaD * elapsedSec);
    const sinTerm = (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(omegaD * elapsedSec);
    return 1 - envelope * (cosTerm + sinTerm);
  } else if (Math.abs(zeta - 1) < 1e-4) {
    // Critically damped
    const envelope = Math.exp(-omega0 * elapsedSec);
    return 1 - envelope * (1 + omega0 * elapsedSec);
  } else {
    // Overdamped
    const s = Math.sqrt(zeta * zeta - 1);
    const r1 = -omega0 * (zeta - s);
    const r2 = -omega0 * (zeta + s);
    const c2 = r1 / (r1 - r2);
    const c1 = 1 - c2;
    return 1 - (c1 * Math.exp(r1 * elapsedSec) + c2 * Math.exp(r2 * elapsedSec));
  }
}

/**
 * Analytical damped micro-spring impact vibration (default stiffness: 380, damping: 16, ±3px).
 * Evaluates deterministically from elapsed seconds since impact.
 */
export function evalImpactVibration(
  elapsedSec: number,
  amplitudePx = 3,
  stiffness = 380,
  damping = 16
): number {
  if (elapsedSec <= 0 || elapsedSec > 1.2) return 0;
  const omega0 = Math.sqrt(stiffness);
  const zeta = damping / (2 * omega0);
  const omegaD = omega0 * Math.sqrt(Math.max(0.01, 1 - zeta * zeta));
  return (
    amplitudePx *
    Math.exp(-zeta * omega0 * elapsedSec) *
    Math.sin(omegaD * elapsedSec)
  );
}

/**
 * Smooth, single-crest Gaussian/alpha impact envelope: e * rate * t * exp(-t * rate).
 * Rises smoothly to peak 1.0 at t = 1/rate (~0.111s for rate=9) and decays cleanly
 * over ~12-16 frames with zero 60Hz oscillation or frame-to-frame flicker.
 */
export function evalGaussianImpact(elapsedSec: number, rate = 9): number {
  if (elapsedSec <= 0 || elapsedSec > 1.5) return 0;
  return Math.E * rate * elapsedSec * Math.exp(-elapsedSec * rate);
}

/**
 * Evaluate a 2D cubic Bezier curve point + tangent velocity at parameter u in [0, 1].
 */
export function evalCubicBezier2D(
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
  u: number
): { x: number; y: number; dx: number; dy: number } {
  const t = clamp01(u);
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  const x =
    mt2 * mt * p0[0] +
    3 * mt2 * t * p1[0] +
    3 * mt * t2 * p2[0] +
    t2 * t * p3[0];
  const y =
    mt2 * mt * p0[1] +
    3 * mt2 * t * p1[1] +
    3 * mt * t2 * p2[1] +
    t2 * t * p3[1];
  const dx =
    3 * mt2 * (p1[0] - p0[0]) +
    6 * mt * t * (p2[0] - p1[0]) +
    3 * t2 * (p3[0] - p2[0]);
  const dy =
    3 * mt2 * (p1[1] - p0[1]) +
    6 * mt * t * (p2[1] - p1[1]) +
    3 * t2 * (p3[1] - p2[1]);
  return { x, y, dx, dy };
}

/**
 * C2-continuous Centripetal/Uniform Catmull-Rom 2D Spline evaluator.
 * Guarantees smooth position AND continuous tangent velocity (dx/du, dy/du)
 * across multi-waypoint paths with zero sharp V-turn flips.
 */
export function evalCatmullRom2D(
  points: readonly [number, number][],
  u: number
): { x: number; y: number; dx: number; dy: number } {
  const n = points.length;
  if (n === 0) return { x: 0, y: 0, dx: 1, dy: 0 };
  if (n === 1) return { x: points[0][0], y: points[0][1], dx: 1, dy: 0 };

  const clampedU = clamp01(u);
  const segCount = n - 1;
  const scaled = clampedU * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const t = scaled - idx;

  const p0 = points[Math.max(0, idx - 1)];
  const p1 = points[idx];
  const p2 = points[Math.min(n - 1, idx + 1)];
  const p3 = points[Math.min(n - 1, idx + 2)];

  const t2 = t * t;
  const t3 = t2 * t;

  const x =
    0.5 *
    (2 * p1[0] +
      (-p0[0] + p2[0]) * t +
      (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
      (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
  const y =
    0.5 *
    (2 * p1[1] +
      (-p0[1] + p2[1]) * t +
      (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
      (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);

  const dx =
    0.5 *
    ((-p0[0] + p2[0]) +
      2 * (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t +
      3 * (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t2);
  const dy =
    0.5 *
    ((-p0[1] + p2[1]) +
      2 * (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t +
      3 * (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t2);

  return { x, y, dx, dy };
}

/**
 * Documentary Posterize-Time helper (12fps / 15fps step cadence).
 */
export function posterizeTime(timeSec: number, targetFps?: number): number {
  if (!targetFps || targetFps <= 0) return timeSec;
  return Math.floor(timeSec * targetFps) / targetFps;
}

/**
 * Deterministic pseudo-random generator (Mulberry32) for particles & grain.
 */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
