import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  MeshTransmissionMaterial,
  PerspectiveCamera,
  RoundedBox,
} from '@react-three/drei';
import * as THREE from 'three';
import { AEPostProcessing } from '../../engine/AEPostProcessing';
import { useTimeline } from '../../engine/TimelineController';
import {
  clamp01,
  easeOutExpo,
  evalSpring,
  lerp,
  seededRandom,
  smoothstep,
} from '../../engine/math';

export interface AutoAuraOutro3DProps {
  localTime: number;
  duration?: number;
  brandName?: string;
  tagline?: string;
  ctaText?: string;
}

const AmbientParticles: React.FC<{ time: number }> = ({ time }) => {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, phases } = useMemo(() => {
    const rand = seededRandom(42099);
    const count = 140;
    const pos = new Float32Array(count * 3);
    const ph = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 9;
      pos[i * 3 + 1] = (rand() - 0.5) * 12;
      pos[i * 3 + 2] = (rand() - 0.5) * 5 - 1;
      ph[i] = rand() * Math.PI * 2;
    }
    return { positions: pos, phases: ph };
  }, []);

  useFrame(() => {
    if (!pointsRef.current) return;
    const attr = pointsRef.current.geometry.attributes
      .position as THREE.BufferAttribute;
    for (let i = 0; i < phases.length; i++) {
      const baseY = positions[i * 3 + 1];
      attr.setY(i, baseY + Math.sin(time * 0.9 + phases[i]) * 0.25);
    }
    attr.needsUpdate = true;
    pointsRef.current.rotation.y = time * 0.06;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.045}
        color="#38BDF8"
        transparent
        opacity={0.75}
        sizeAttenuation
      />
    </points>
  );
};

const BrandLockup3D: React.FC<{ time: number; duration: number }> = ({
  time,
  duration,
}) => {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const emblemRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const pushProgress = smoothstep(0, duration, time);
    if (cameraRef.current) {
      cameraRef.current.position.z = lerp(5.8, 4.7, pushProgress);
      cameraRef.current.position.y = Math.sin(time * 0.6) * 0.08;
      cameraRef.current.lookAt(0, 0.15, 0);
    }

    const enterSpring = evalSpring(time, {
      mass: 1.3,
      stiffness: 140,
      damping: 18,
    });

    if (emblemRef.current) {
      emblemRef.current.scale.setScalar(lerp(0.6, 1, enterSpring));
      emblemRef.current.rotation.y =
        lerp(-0.8, 0, enterSpring) + Math.sin(time * 0.8) * 0.18;
      emblemRef.current.rotation.x = Math.cos(time * 0.7) * 0.1;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = time * 0.45;
      ringRef.current.rotation.x = Math.PI * 0.36 + Math.sin(time * 0.6) * 0.1;
    }
  });

  return (
    <>
      <color attach="background" args={['#04060B']} />
      <PerspectiveCamera ref={cameraRef} makeDefault position={[0, 0, 5.8]} fov={38} />

      <ambientLight intensity={0.35} color="#0F172A" />
      <directionalLight position={[4, 5, 4]} intensity={2.6} color="#E0F2FE" />
      <pointLight position={[-3.5, 1.5, 2]} intensity={4.0} color="#2563EB" />
      <pointLight position={[3.5, -1.5, 2]} intensity={3.8} color="#38BDF8" />

      <AmbientParticles time={time} />

      <group ref={emblemRef} position={[0, 0.55, 0]}>
        {/* Dark Obsidian Metallic Core */}
        <RoundedBox args={[1.35, 1.35, 0.36]} radius={0.28} smoothness={6}>
          <meshStandardMaterial
            color="#0F172A"
            metalness={0.92}
            roughness={0.14}
          />
        </RoundedBox>

        {/* Refractive Liquid Glass Outer Shield */}
        <RoundedBox args={[1.56, 1.56, 0.52]} radius={0.34} smoothness={6}>
          <MeshTransmissionMaterial
            backside
            samples={8}
            resolution={512}
            transmission={1}
            roughness={0.08}
            ior={1.45}
            thickness={0.45}
            chromaticAberration={0.04}
            distortion={0.2}
            clearcoat={1}
            attenuationColor="#38BDF8"
            attenuationDistance={1.6}
          />
        </RoundedBox>

        {/* Emissive Core Aura */}
        <mesh position={[0, 0, 0.22]}>
          <octahedronGeometry args={[0.32, 0]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#38BDF8"
            emissiveIntensity={2.4}
            roughness={0.1}
          />
        </mesh>

        {/* Volumetric Rim Ring */}
        <mesh ref={ringRef}>
          <torusGeometry args={[1.38, 0.028, 24, 96]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#2563EB"
            emissiveIntensity={2.2}
          />
        </mesh>
      </group>

      <AEPostProcessing bloomIntensity={0.7} />
    </>
  );
};

const FrameInvalidator: React.FC<{ time: number }> = ({ time }) => {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    invalidate();
  }, [time, invalidate]);
  return null;
};

export const AutoAuraOutro3D: React.FC<AutoAuraOutro3DProps> = ({
  localTime,
  duration = 2.0,
  brandName = 'AUTOAURA',
  tagline = 'AUTONOMOUS REVENUE ENGINE',
  ctaText = 'DEPLOY IN 48 HOURS',
}) => {
  const { isHeadlessRender } = useTimeline();
  const brandReveal = easeOutExpo(clamp01((localTime - 0.15) / 0.45));
  const tagReveal = easeOutExpo(clamp01((localTime - 0.38) / 0.45));
  const ctaSpring = evalSpring(Math.max(0, localTime - 0.6), {
    mass: 1,
    stiffness: 180,
    damping: 20,
  });

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: '#04060B',
        overflow: 'hidden',
      }}
    >
      <Canvas
        frameloop={isHeadlessRender ? 'demand' : 'always'}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: true,
        }}
      >
        <FrameInvalidator time={localTime} />
        <BrandLockup3D time={localTime} duration={duration} />
      </Canvas>

      {/* Staggered Brand Lockup Typography */}
      <div
        style={{
          position: 'absolute',
          left: 80,
          right: 80,
          bottom: 240,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            fontSize: 92,
            fontWeight: 900,
            letterSpacing: '-0.04em',
            color: '#FFFFFF',
            lineHeight: 0.95,
            clipPath: `inset(${(1 - brandReveal) * 100}% 0% 0% 0%)`,
            transform: `translateY(${lerp(40, 0, brandReveal)}px)`,
            textShadow: '0 0 42px rgba(56, 189, 248, 0.35)',
          }}
        >
          {brandName}
        </div>

        <div
          className="font-mono-badge"
          style={{
            marginTop: 22,
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: '0.22em',
            color: '#38BDF8',
            opacity: tagReveal,
            transform: `translateY(${lerp(20, 0, tagReveal)}px)`,
          }}
        >
          {tagline}
        </div>

        <div
          className="liquid-glass-card"
          style={{
            marginTop: 46,
            padding: '20px 44px',
            borderRadius: 999,
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: '0.06em',
            color: '#F8FAFC',
            opacity: clamp01(ctaSpring * 1.4),
            transform: `translateY(${lerp(30, 0, ctaSpring)}px) scale(${lerp(0.92, 1, ctaSpring)})`,
          }}
        >
          {ctaText}
        </div>
      </div>
    </div>
  );
};
