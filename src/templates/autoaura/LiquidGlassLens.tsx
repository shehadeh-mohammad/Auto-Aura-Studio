import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  MeshTransmissionMaterial,
  PerspectiveCamera,
  RoundedBox,
  Float,
} from '@react-three/drei';
import * as THREE from 'three';
import { AEPostProcessing } from '../../engine/AEPostProcessing';
import { useTimeline } from '../../engine/TimelineController';
import { evalSpring, lerp, smoothstep } from '../../engine/math';

export interface LiquidGlassLensProps {
  localTime: number;
  duration?: number;
  title?: string;
  subtitle?: string;
  badge?: string;
}

const VolumetricRibbons: React.FC<{ time: number }> = ({ time }) => {
  const ribbon1Ref = useRef<THREE.Mesh>(null);
  const ribbon2Ref = useRef<THREE.Mesh>(null);
  const cardRef = useRef<THREE.Group>(null);

  const curve1 = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.2, -2.4, -1.8),
      new THREE.Vector3(-1.4, 0.5, -1.0),
      new THREE.Vector3(1.6, -0.4, -1.2),
      new THREE.Vector3(4.2, 2.2, -2.0),
    ]);
  }, []);

  const curve2 = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.8, 2.6, -2.4),
      new THREE.Vector3(-0.8, -0.8, -1.4),
      new THREE.Vector3(1.8, 0.9, -1.5),
      new THREE.Vector3(4.0, -2.1, -2.2),
    ]);
  }, []);

  useFrame(() => {
    if (ribbon1Ref.current) {
      ribbon1Ref.current.position.y = Math.sin(time * 1.1) * 0.18;
      ribbon1Ref.current.rotation.z = Math.sin(time * 0.5) * 0.08;
    }
    if (ribbon2Ref.current) {
      ribbon2Ref.current.position.y = Math.cos(time * 0.9) * 0.22;
      ribbon2Ref.current.rotation.z = Math.cos(time * 0.4) * 0.06;
    }
    if (cardRef.current) {
      const enter = evalSpring(time, { mass: 1, stiffness: 180, damping: 20 });
      cardRef.current.position.y = lerp(-0.6, 0, enter) + Math.sin(time * 1.4) * 0.05;
      cardRef.current.rotation.y = Math.sin(time * 0.7) * 0.14;
      cardRef.current.rotation.x = Math.cos(time * 0.6) * 0.08;
    }
  });

  return (
    <>
      {/* Volumetric Cobalt Ribbon */}
      <mesh ref={ribbon1Ref}>
        <tubeGeometry args={[curve1, 96, 0.36, 24, false]} />
        <meshStandardMaterial
          color="#2563EB"
          emissive="#2563EB"
          emissiveIntensity={1.6}
          roughness={0.2}
          metalness={0.3}
        />
      </mesh>

      {/* Volumetric Cyan Accent Ribbon */}
      <mesh ref={ribbon2Ref}>
        <tubeGeometry args={[curve2, 96, 0.22, 20, false]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#0EA5E9"
          emissiveIntensity={1.9}
          roughness={0.15}
          metalness={0.4}
        />
      </mesh>

      {/* Background Dark Slate SaaS Plane */}
      <group ref={cardRef} position={[0, 0, -0.9]}>
        <RoundedBox args={[3.4, 2.1, 0.12]} radius={0.18} smoothness={6}>
          <meshStandardMaterial
            color="#0F172A"
            roughness={0.28}
            metalness={0.75}
          />
        </RoundedBox>
        {/* Emissive Accent Bar on Card */}
        <mesh position={[-0.7, 0.55, 0.07]}>
          <planeGeometry args={[1.4, 0.14]} />
          <meshBasicMaterial color="#38BDF8" />
        </mesh>
        <mesh position={[0, -0.15, 0.07]}>
          <planeGeometry args={[2.6, 0.52]} />
          <meshBasicMaterial color="#1E293B" />
        </mesh>
      </group>
    </>
  );
};

const RefractiveLensScene: React.FC<{ time: number; duration: number }> = ({
  time,
  duration,
}) => {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const lensRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    // Continuous micro dolly push-in (zero static frames)
    const dollyProgress = smoothstep(0, duration, time);
    if (cameraRef.current) {
      cameraRef.current.position.z = lerp(5.4, 4.55, dollyProgress);
      cameraRef.current.position.x = Math.sin(time * 0.7) * 0.1;
      cameraRef.current.position.y = Math.cos(time * 0.6) * 0.06;
      cameraRef.current.lookAt(0, 0, 0);
    }

    if (lensRef.current) {
      const spring = evalSpring(time, { mass: 1.2, stiffness: 150, damping: 18 });
      lensRef.current.scale.setScalar(lerp(0.65, 1, spring));
      lensRef.current.rotation.x = Math.sin(time * 0.9) * 0.18 + 0.12;
      lensRef.current.rotation.y = Math.cos(time * 0.75) * 0.25 - 0.1;
      lensRef.current.position.x = Math.sin(time * 1.1) * 0.22;
      lensRef.current.position.y = Math.cos(time * 1.3) * 0.14;
    }
  });

  return (
    <>
      <color attach="background" args={['#04060B']} />
      <PerspectiveCamera ref={cameraRef} makeDefault position={[0, 0, 5.4]} fov={38} />

      <ambientLight intensity={0.45} color="#0F172A" />
      <directionalLight position={[4, 6, 5]} intensity={2.4} color="#E0F2FE" />
      <pointLight position={[-3.5, -2.5, 2]} intensity={3.2} color="#2563EB" />
      <pointLight position={[3, 2.5, 2]} intensity={2.8} color="#38BDF8" />

      <VolumetricRibbons time={time} />

      {/* True Refractive Liquid Glass Pill/Lens */}
      <Float speed={0} floatIntensity={0} rotationIntensity={0}>
        <mesh ref={lensRef} position={[0, 0, 0.65]}>
          <capsuleGeometry args={[0.78, 1.35, 32, 64]} />
          <MeshTransmissionMaterial
            backside
            samples={8}
            resolution={512}
            transmission={1}
            roughness={0.07}
            ior={1.45}
            thickness={0.45}
            chromaticAberration={0.04}
            distortion={0.25}
            distortionScale={0.35}
            temporalDistortion={0.08}
            clearcoat={1}
            clearcoatRoughness={0.05}
            attenuationDistance={1.8}
            attenuationColor="#93C5FD"
          />
        </mesh>
      </Float>

      <AEPostProcessing />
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

export const LiquidGlassLens: React.FC<LiquidGlassLensProps> = ({
  localTime,
  duration = 2.5,
  title = 'LIQUID GLASS ENGINE',
  subtitle = 'IOR 1.45 • CHROMATIC REFRACTION',
  badge = 'OPTICAL_CORE_V2',
}) => {
  const { isHeadlessRender } = useTimeline();
  const hudSpring = evalSpring(Math.max(0, localTime - 0.15), {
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
        <RefractiveLensScene time={localTime} duration={duration} />
      </Canvas>

      {/* 2D Specular Glass HUD Overlay */}
      <div
        className="liquid-glass-card"
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          bottom: 140,
          padding: '28px 34px',
          borderRadius: 28,
          transform: `translateY(${lerp(48, 0, hudSpring)}px) scale(${lerp(0.95, 1, hudSpring)})`,
          opacity: Math.min(1, hudSpring * 1.4),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div
            className="font-mono-badge"
            style={{
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: '0.12em',
              color: '#38BDF8',
              marginBottom: 8,
            }}
          >
            {badge}
          </div>
          <div
            style={{
              fontSize: 32,
              fontWeight: 900,
              letterSpacing: '-0.03em',
              color: '#F8FAFC',
              lineHeight: 1.05,
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 17,
              fontWeight: 600,
              color: 'rgba(248, 250, 252, 0.65)',
              marginTop: 6,
            }}
          >
            {subtitle}
          </div>
        </div>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background:
              'radial-gradient(circle at 30% 30%, #38BDF8, #2563EB 70%)',
            boxShadow: '0 0 28px rgba(56, 189, 248, 0.55)',
          }}
        />
      </div>
    </div>
  );
};
