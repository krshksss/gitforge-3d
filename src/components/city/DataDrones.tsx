import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AtmosphereMode } from '../../types/github';
import type { QualityConfig } from '../../utils/qualityPresets';

interface DataDronesProps {
  activityScore: number; // 0.25..1.0
  atmosphere: AtmosphereMode;
  accentColor: string;
  quality: QualityConfig;
}

const MAX_PARTICLES = 140;
const MAX_DRONES = 24;

interface ParticleSeed {
  radius: number;
  angle: number;
  height: number;
  speed: number;
  bobSpeed: number;
  bobAmp: number;
  scale: number;
}

interface DroneSeed {
  radius: number;
  angle: number;
  height: number;
  speed: number;
  direction: 1 | -1;
  tilt: number;
}

export function DataDrones({ activityScore, atmosphere, accentColor, quality }: DataDronesProps) {
  const particleMeshRef = useRef<THREE.InstancedMesh>(null);
  const droneMeshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const activeParticleCount = Math.round(
    (50 + activityScore * (MAX_PARTICLES - 50)) * quality.particleScale
  );
  const activeDroneCount = Math.round(
    (10 + activityScore * (MAX_DRONES - 10)) * quality.particleScale
  );
  const speedMultiplier = 0.55 + activityScore * 1.35;

  const particleSeeds = useMemo<ParticleSeed[]>(() => {
    return Array.from({ length: MAX_PARTICLES }, (_, i) => {
      const f = (i * 9301 + 49297) % 233280;
      const r1 = f / 233280;
      const r2 = ((i * 4253 + 12345) % 9973) / 9973;
      const r3 = ((i * 7919 + 54321) % 104729) / 104729;
      return {
        radius: 4.5 + r1 * 26,
        angle: r2 * Math.PI * 2,
        height: 2.2 + r3 * 18.5,
        speed: (0.1 + r1 * 0.22) * (i % 2 === 0 ? 1 : -1),
        bobSpeed: 0.8 + r2 * 1.4,
        bobAmp: 0.3 + r3 * 0.85,
        scale: 0.055 + r2 * 0.095,
      };
    });
  }, []);

  const droneSeeds = useMemo<DroneSeed[]>(() => {
    return Array.from({ length: MAX_DRONES }, (_, i) => {
      const r1 = ((i * 3571 + 19) % 997) / 997;
      const r2 = ((i * 6131 + 41) % 997) / 997;
      return {
        radius: 6.5 + r1 * 19.5,
        angle: (i / MAX_DRONES) * Math.PI * 2,
        height: 5.5 + r2 * 13,
        speed: 0.22 + r1 * 0.34,
        direction: i % 2 === 0 ? 1 : -1,
        tilt: (r2 - 0.5) * 0.3,
      };
    });
  }, []);

  const isStudio = atmosphere === 'studio-model';
  const isTactical = atmosphere === 'tactical-cad';

  const particleColor = isStudio
    ? '#8B94A0'
    : isTactical
      ? '#38BDF8'
      : atmosphere === 'matrix-wireframe'
        ? '#00ff88'
        : atmosphere === 'mars-sunset'
          ? '#fcd34d'
          : '#7dd3fc';

  const droneColor = isStudio
    ? '#FF4D00'
    : isTactical
      ? '#FFB000'
      : atmosphere === 'matrix-wireframe'
        ? '#34d399'
        : atmosphere === 'mars-sunset'
          ? '#fb7185'
          : accentColor;

  useFrame(({ clock }) => {
    if (!quality.animateEffects) return;
    const t = clock.getElapsedTime();

    if (particleMeshRef.current) {
      for (let i = 0; i < MAX_PARTICLES; i++) {
        if (i >= activeParticleCount) {
          dummy.position.set(0, -100, 0);
          dummy.scale.setScalar(0.0001);
          dummy.updateMatrix();
          particleMeshRef.current.setMatrixAt(i, dummy.matrix);
          continue;
        }
        const s = particleSeeds[i];
        const a = s.angle + t * s.speed * speedMultiplier;
        dummy.position.set(
          Math.cos(a) * s.radius,
          s.height + Math.sin(t * s.bobSpeed + i) * s.bobAmp,
          Math.sin(a) * s.radius
        );
        dummy.rotation.set(t * 0.4, a, 0);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        particleMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      particleMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (droneMeshRef.current) {
      for (let i = 0; i < MAX_DRONES; i++) {
        if (i >= activeDroneCount) {
          dummy.position.set(0, -100, 0);
          dummy.scale.setScalar(0.0001);
          dummy.updateMatrix();
          droneMeshRef.current.setMatrixAt(i, dummy.matrix);
          continue;
        }
        const d = droneSeeds[i];
        const a = d.angle + t * d.speed * speedMultiplier * d.direction;
        const x = Math.cos(a) * d.radius;
        const z = Math.sin(a) * d.radius;
        const y = d.height + Math.sin(t * 1.25 + i * 1.3) * 0.75;

        dummy.position.set(x, y, z);
        const heading = -a + (d.direction === 1 ? 0 : Math.PI);
        dummy.rotation.set(d.tilt, heading, Math.sin(t * 1.8 + i) * 0.18);
        dummy.scale.set(0.16, 0.1, 0.72);
        dummy.updateMatrix();
        droneMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      droneMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Ambient micro-particles */}
      <instancedMesh ref={particleMeshRef} args={[undefined, undefined, MAX_PARTICLES]}>
        <octahedronGeometry args={[1, 0]} />
        {isStudio ? (
          <meshStandardMaterial color={particleColor} roughness={0.6} metalness={0.2} transparent opacity={0.45} />
        ) : (
          <meshStandardMaterial
            color={particleColor}
            emissive={particleColor}
            emissiveIntensity={1.65}
            transparent
            opacity={0.85}
            toneMapped={false}
          />
        )}
      </instancedMesh>

      {/* Sleek patrolling sky-drones */}
      <instancedMesh
        ref={droneMeshRef}
        args={[undefined, undefined, MAX_DRONES]}
        castShadow={isStudio && quality.shadowsEnabled}
      >
        <coneGeometry args={[0.85, 1.9, 4]} />
        {isStudio ? (
          <meshStandardMaterial color={droneColor} roughness={0.35} metalness={0.2} />
        ) : (
          <meshStandardMaterial
            color="#ffffff"
            emissive={droneColor}
            emissiveIntensity={2.6}
            roughness={0.18}
            metalness={0.5}
            wireframe={atmosphere === 'matrix-wireframe'}
            toneMapped={false}
          />
        )}
      </instancedMesh>
    </group>
  );
}
