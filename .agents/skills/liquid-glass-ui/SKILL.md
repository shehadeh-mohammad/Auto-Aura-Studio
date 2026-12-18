---
name: liquid-glass-ui
description: Standards for true refractive Liquid Glass (iOS 26 / visionOS style) in 3D and 2D overlays over volumetric dark obsidian gradients.
---

# Liquid Glass UI Architecture (iOS 26 / visionOS Standard)

Every glass surface in `autoaura-motion-studio` must feel physically refractive, specular, and layered over deep volumetric lighting — never flat `rgba()` translucent boxes.

## 1. 3D Refractive Glass (`@react-three/drei`)
Use `<MeshTransmissionMaterial>` for all 3D glass pills, lenses, cards, and brand lockups:
- **IOR (`ior`)**: `1.45` (optical crown glass refraction)
- **Thickness (`thickness`)**: `0.45` (minimum `0.35`, up to `0.8` for thick lenses)
- **Chromatic Aberration (`chromaticAberration`)**: `0.04` (subtle spectral dispersion on edges)
- **Distortion (`distortion`)**: `0.25` with `distortionScale={0.3}` and `temporalDistortion={0.1}`
- **Roughness (`roughness`)**: `0.06` – `0.12`
- **Samples & Resolution**: `samples={8}`, `resolution={512}` (or `1024` for hero lenses)
- **Clearcoat**: `clearcoat={1}`, `clearcoatRoughness={0.05}`

```tsx
<MeshTransmissionMaterial
  backside
  samples={8}
  resolution={512}
  transmission={1}
  roughness={0.08}
  ior={1.45}
  thickness={0.45}
  chromaticAberration={0.04}
  distortion={0.25}
  distortionScale={0.3}
  temporalDistortion={0.08}
  clearcoat={1}
  clearcoatRoughness={0.05}
  attenuationDistance={1.5}
  attenuationColor="#93C5FD"
/>
```

## 2. Volumetric Dark Obsidian Backdrop
Glass only reads as premium when refracting high-contrast volumetric light behind it:
- **Base Obsidian**: `#04060B` (never pure `#000000` flat void)
- **Deep Slate Midtone**: `#0F172A`
- **Electric Cobalt Accent**: `#2563EB`
- **Specular Cyan Highlight**: `#38BDF8`
- **Emerald Success / Payout Glow**: `#10B981`

Always place soft, moving 3D ribbons, emissive light orbs, or radial mesh gradients behind `<MeshTransmissionMaterial>` so refraction is visibly alive on every frame.

## 3. 2D Specular Glass Overlays (DOM / CSS)
When rendering HUD cards, chat bubbles, or payout badges in 2D HTML/SVG over WebGL:
- **Backdrop Blur**: `backdrop-filter: blur(24px) saturate(160%)`
- **1px Specular Gradient Rim Border**: Use a pseudo-element or `border` mask with a directional top-left-to-bottom-right linear gradient (`rgba(255,255,255,0.28)` at 0% -> `rgba(255,255,255,0.06)` at 45% -> `rgba(56,189,248,0.18)` at 100%).
- **Inner Top Highlight**: `box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.22), 0 24px 48px -12px rgba(0, 0, 0, 0.65)`.

## 4. Progressive Cyan Ignition & Hydrodynamic Morphing
- **Progressive `cyanIntensity` (`0.0 -> 1.0`):** Energy cores can enter as neutral silver-slate translucent glass (`cyanIntensity: 0.0`), step up across physical impacts (`0.38` soft awakening cyan -> `0.72` electric cyan -> `1.00` blazing refractive core & luminous rim), and stay color-neutral without leaking chromatic halos over neutral cards.
- **Render-Safe Layer Isolation:** Never animate high-frequency vibrations on elements with `backdrop-filter` inside rotating 3D transforms; isolate `isolation: isolate` + `backface-visibility: hidden` and couple internal caustics strictly inside `overflow: hidden` clipped glass bodies.
