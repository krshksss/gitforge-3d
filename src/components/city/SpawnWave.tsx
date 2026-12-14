import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AtmosphereMode } from '../../types/github';

interface SpawnWaveProps {
  generationId: number;
  atmosphere: AtmosphereMode;
  accentColor: string;
}

const PARTICLE_COUNT = 220;

export function SpawnWave({ generationId, atmosphere, accentColor }: SpawnWaveProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const pointsMatRef = useRef<THREE.PointsMaterial>(null);
  const elapsedRef = useRef(0);

  const waveColor =
    atmosphere === 'studio-model'
      ? '#FF4D00'
      : atmosphere === 'tactical-cad'
        ? '#38BDF8'
        : atmosphere === 'matrix-wireframe'
          ? '#00ff88'
          : atmosphere === 'mars-sunset'
            ? '#fb923c'
            : accentColor;

  const { basePositions, velocities } = useMemo(() => {
    const base = new Float32Array(PARTICLE_COUNT * 3);
    const vel = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const angle = (i / PARTICLE_COUNT) * Math.PI * 2 + (i % 7) * 0.13;
      const speed = 7 + (i % 13) * 1.15;
      base[i * 3] = Math.cos(angle) * 0.8;
      base[i * 3 + 1] = 0.25;
      base[i * 3 + 2] = Math.sin(angle) * 0.8;

      vel[i * 3] = Math.cos(angle) * speed;
      vel[i * 3 + 1] = 1.6 + (i % 9) * 0.55;
      vel[i * 3 + 2] = Math.sin(angle) * speed;
    }
    return { basePositions: base, velocities: vel };
  }, []);

  const positions = useMemo(() => new Float32Array(basePositions), [basePositions]);

  useEffect(() => {
    elapsedRef.current = 0;
  }, [generationId]);

  useEffect(() => {
    return () => {
      ringRef.current?.geometry.dispose();
      ringMatRef.current?.dispose();
      pointsRef.current?.geometry.dispose();
      pointsMatRef.current?.dispose();
    };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;
    const duration = 2.6;

    if (t > duration) {
      if (ringRef.current) ringRef.current.visible = false;
      if (pointsRef.current) pointsRef.current.visible = false;
      return;
    }

    const progress = t / duration;
    const eased = 1 - Math.pow(1 - progress, 3);

    if (ringRef.current && ringMatRef.current) {
      ringRef.current.visible = true;
      const scale = 1 + eased * 28;
      ringRef.current.scale.set(scale, scale, 1);
      ringMatRef.current.opacity = Math.max(0, (1 - progress) * 0.85);
    }

    if (pointsRef.current && pointsMatRef.current) {
      pointsRef.current.visible = true;
      const attr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const ix = i * 3;
        attr.array[ix] = basePositions[ix] + velocities[ix] * t * (1 - progress * 0.25);
        attr.array[ix + 1] = Math.max(
          0.1,
          basePositions[ix + 1] + velocities[ix + 1] * t - 1.1 * t * t
        );
        attr.array[ix + 2] = basePositions[ix + 2] + velocities[ix + 2] * t * (1 - progress * 0.25);
      }
      attr.needsUpdate = true;
      pointsMatRef.current.opacity = Math.max(0, 1 - progress * 1.1);
    }
  });

  if (generationId === 0) return null;

  return (
    <group>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.14, 0]}>
        <ringGeometry args={[0.82, 1.0, 64]} />
        <meshBasicMaterial
          ref={ringMatRef}
          color={waveColor}
          transparent
          opacity={0.8}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          ref={pointsMatRef}
          color={waveColor}
          size={0.34}
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
    </group>
  );
}
