import React from 'react';
import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Noise,
  Vignette,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';

interface AEPostProcessingProps {
  bloomIntensity?: number;
  luminanceThreshold?: number;
  chromaticOffset?: [number, number];
  grainOpacity?: number;
  vignetteDarkness?: number;
}

/**
 * Unified After Effects-style post-processing stack for 3D WebGL scenes.
 * Implements Deep Glow, Optical Chromatic Aberration, Film Grain, and Vignette.
 */
export const AEPostProcessing: React.FC<AEPostProcessingProps> = ({
  bloomIntensity = 0.6,
  luminanceThreshold = 0.85,
  chromaticOffset = [0.0012, 0.0012],
  grainOpacity = 0.045,
  vignetteDarkness = 0.55,
}) => {
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        luminanceThreshold={luminanceThreshold}
        intensity={bloomIntensity}
        radius={0.75}
      />
      <ChromaticAberration
        offset={new THREE.Vector2(chromaticOffset[0], chromaticOffset[1])}
        radialModulation
        modulationOffset={0.15}
      />
      <Noise opacity={grainOpacity} blendFunction={BlendFunction.SOFT_LIGHT} />
      <Vignette eskil={false} offset={0.22} darkness={vignetteDarkness} />
    </EffectComposer>
  );
};

/**
 * 2D DOM Film Grain + Radial Vignette overlay for non-WebGL scenes.
 */
export const FilmGrainOverlay: React.FC<{ opacity?: number }> = ({
  opacity = 0.045,
}) => {
  return (
    <>
      <svg
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          opacity,
          mixBlendMode: 'overlay',
          zIndex: 50,
        }}
      >
        <filter id="ae-film-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#ae-film-grain)" />
      </svg>
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(circle at 50% 45%, transparent 52%, rgba(4, 6, 11, 0.72) 100%)',
          zIndex: 51,
        }}
      />
    </>
  );
};
