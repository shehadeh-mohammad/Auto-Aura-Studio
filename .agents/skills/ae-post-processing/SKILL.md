---
name: ae-post-processing
description: After Effects-grade post-processing pipeline using @react-three/postprocessing and procedural film/optical passes.
---

# After Effects Post-Processing Pipeline

Raw WebGL renders look sterile and digital. Every 3D composition in `autoaura-motion-studio` must pass through a unified optical post-processing stack modeled after After Effects (`Deep Glow`, `Optics Compensation`, `Noise`, `Posterize Time`).

## 1. Standard `@react-three/postprocessing` Stack
Wrap `<EffectComposer multisampling={4}>` around scene post-effects:

1. **Dual-Stage Deep Glow (`<Bloom>`)**:
   - `mipmapBlur` enabled for wide, dreamy optical falloff
   - `luminanceThreshold={0.85}` (only true specular highlights & emissives bloom)
   - `intensity={0.6}`
   - `radius={0.75}`
2. **Optical Chromatic Aberration (`<ChromaticAberration>`)**:
   - `offset={[0.0012, 0.0012]}` (subtle lens fringing, never cartoonish)
   - `radialModulation={true}`
   - `modulationOffset={0.15}`
3. **Procedural Film Grain (`<Noise>`)**:
   - `opacity={0.045}`
   - `blendFunction={BlendFunction.SOFT_LIGHT}` (or `OVERLAY`) to break up dark-mode gradient banding
4. **Radial Vignette (`<Vignette>`)**:
   - `eskil={false}`
   - `offset={0.22}`
   - `darkness={0.55}`

```tsx
<EffectComposer multisampling={4}>
  <Bloom
    mipmapBlur
    luminanceThreshold={0.85}
    intensity={0.6}
    radius={0.75}
  />
  <ChromaticAberration
    offset={[0.0012, 0.0012]}
    radialModulation
    modulationOffset={0.15}
  />
  <Noise opacity={0.045} />
  <Vignette eskil={false} offset={0.22} darkness={0.55} />
</EffectComposer>
```

## 2. 2D / DOM Film Grain & Vignette Fallback
For pure 2D scenes (e.g., `DarkSaaSChatEngine`), apply an SVG `<feTurbulence>` noise overlay at `opacity: 0.045` with `mix-blend-mode: overlay` and a radial vignette `radial-gradient(circle at 50% 45%, transparent 55%, rgba(4, 6, 11, 0.65) 100%)`.

## 3. Documentary Posterize-Time Mode
For Iman Gadzhi / documentary grit segments (hand-drawn sketches, archival overlays, kinetic callouts):
- Support an optional `posterizeFps` prop (`12` or `15` fps step cadence while the master render stays at `60` fps).
- Quantize time via `const steppedTime = Math.floor(time * posterizeFps) / posterizeFps;` so motion holds crisp stepped keyframes without sacrificing 60fps video container compatibility.
