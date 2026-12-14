import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { AtmosphereMode } from '../../types/github';
import type { QualityConfig } from '../../utils/qualityPresets';

interface AtmosphereRigProps {
  atmosphere: AtmosphereMode;
  quality: QualityConfig;
}

const DARK_THEME_CONFIG: Record<
  Exclude<AtmosphereMode, 'studio-model' | 'tactical-cad'>,
  {
    bg: string;
    fogColor: string;
    fogNear: number;
    fogFar: number;
    ambientColor: string;
    ambientIntensity: number;
    keyColor: string;
    keyIntensity: number;
    fillColor: string;
    fillIntensity: number;
    rimColor: string;
    rimIntensity: number;
    horizonColor: string;
  }
> = {
  'cyber-night': {
    bg: '#030712',
    fogColor: '#050b1f',
    fogNear: 28,
    fogFar: 98,
    ambientColor: '#4f6bff',
    ambientIntensity: 0.65,
    keyColor: '#38bdf8',
    keyIntensity: 1.85,
    fillColor: '#c084fc',
    fillIntensity: 1.15,
    rimColor: '#22d3ee',
    rimIntensity: 1.2,
    horizonColor: '#38bdf8',
  },
  'mars-sunset': {
    bg: '#160706',
    fogColor: '#32100a',
    fogNear: 24,
    fogFar: 88,
    ambientColor: '#fb923c',
    ambientIntensity: 0.78,
    keyColor: '#ffb74d',
    keyIntensity: 2.3,
    fillColor: '#f43f5e',
    fillIntensity: 1.15,
    rimColor: '#fb7185',
    rimIntensity: 1.4,
    horizonColor: '#fb923c',
  },
  'matrix-wireframe': {
    bg: '#010804',
    fogColor: '#021208',
    fogNear: 24,
    fogFar: 86,
    ambientColor: '#10b981',
    ambientIntensity: 0.55,
    keyColor: '#00ff88',
    keyIntensity: 1.9,
    fillColor: '#059669',
    fillIntensity: 1.0,
    rimColor: '#34d399',
    rimIntensity: 1.3,
    horizonColor: '#00ff88',
  },
};

export function AtmosphereRig({ atmosphere, quality }: AtmosphereRigProps) {
  const { gl } = useThree();
  const sunRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);

  // Live toggle & resize shadow map without reloading WebGL canvas!
  useEffect(() => {
    gl.shadowMap.enabled = quality.shadowsEnabled;
    if (keyLightRef.current) {
      keyLightRef.current.castShadow = quality.shadowsEnabled;
      keyLightRef.current.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
      if (keyLightRef.current.shadow.map) {
        keyLightRef.current.shadow.map.dispose();
        keyLightRef.current.shadow.map = null;
      }
      keyLightRef.current.shadow.needsUpdate = true;
    }
    gl.shadowMap.needsUpdate = true;
  }, [gl, quality.shadowsEnabled, quality.shadowMapSize, atmosphere]);

  useFrame(({ clock }) => {
    if (!quality.animateEffects) return;
    const t = clock.getElapsedTime();
    if (haloRef.current) {
      haloRef.current.rotation.z = t * 0.04;
    }
    if (sunRef.current) {
      const s = 1 + Math.sin(t * 0.8) * 0.025;
      sunRef.current.scale.setScalar(s);
    }
  });

  // === STUDIO MODEL: Braun / Teenage Engineering Industrial Cyclorama ===
  if (atmosphere === 'studio-model') {
    return (
      <>
        <color attach="background" args={['#EAECEF']} />
        <fog attach="fog" args={['#EAECEF', 25, 75]} />

        <ambientLight color="#ffffff" intensity={0.68} />
        <hemisphereLight args={['#ffffff', '#CFD5DC', 0.72]} />

        <directionalLight
          ref={keyLightRef}
          position={[22, 34, 18]}
          color="#FFFDF8"
          intensity={1.65}
          castShadow={quality.shadowsEnabled}
          shadow-mapSize={[quality.shadowMapSize, quality.shadowMapSize]}
          shadow-bias={-0.00035}
          shadow-normalBias={0.03}
          shadow-camera-left={-42}
          shadow-camera-right={42}
          shadow-camera-top={42}
          shadow-camera-bottom={-42}
          shadow-camera-near={2}
          shadow-camera-far={120}
        />

        <directionalLight position={[-26, 20, -18]} color="#DCE6F5" intensity={0.58} />
        <directionalLight position={[0, 14, -28]} color="#FFFFFF" intensity={0.35} />
      </>
    );
  }

  // === TACTICAL CAD: Nocturnal Radar / Engineering Telemetry Void ===
  if (atmosphere === 'tactical-cad') {
    return (
      <>
        <color attach="background" args={['#050608']} />
        <fog attach="fog" args={['#050608', 32, 92]} />

        {/* Low-key engineering lighting so glowing vector edges & radar sweep dominate */}
        <ambientLight color="#94a3b8" intensity={0.36} />
        <directionalLight position={[18, 30, 16]} color="#E2E8F0" intensity={0.62} />
        <directionalLight position={[-20, 16, -20]} color="#38BDF8" intensity={0.38} />
      </>
    );
  }

  const cfg = DARK_THEME_CONFIG[atmosphere];

  return (
    <>
      <color attach="background" args={[cfg.bg]} />
      <fog attach="fog" args={[cfg.fogColor, cfg.fogNear, cfg.fogFar]} />

      <ambientLight color={cfg.ambientColor} intensity={cfg.ambientIntensity} />
      <hemisphereLight
        args={[cfg.keyColor, atmosphere === 'mars-sunset' ? '#2c0b07' : '#050816', 0.55]}
      />
      <directionalLight position={[24, 34, 20]} color={cfg.keyColor} intensity={cfg.keyIntensity} />
      <directionalLight position={[-26, 18, -22]} color={cfg.fillColor} intensity={cfg.fillIntensity} />
      <pointLight position={[0, 12, 0]} color={cfg.rimColor} intensity={cfg.rimIntensity} distance={45} />

      <Stars
        radius={72}
        depth={45}
        count={atmosphere === 'matrix-wireframe' ? 1400 : 2800}
        factor={3.4}
        saturation={atmosphere === 'cyber-night' ? 0.6 : 0.25}
        fade
        speed={atmosphere === 'matrix-wireframe' ? 1.6 : 0.65}
      />

      {atmosphere === 'mars-sunset' && (
        <group position={[-32, 13, -48]}>
          <mesh ref={sunRef}>
            <sphereGeometry args={[9.5, 32, 32]} />
            <meshBasicMaterial color="#ff7a33" toneMapped={false} />
          </mesh>
          <mesh>
            <sphereGeometry args={[12.5, 32, 32]} />
            <meshBasicMaterial
              color="#f43f5e"
              transparent
              opacity={0.22}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      <mesh ref={haloRef} position={[0, -0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[36, 36.4, 96]} />
        <meshBasicMaterial
          color={cfg.horizonColor}
          transparent
          opacity={atmosphere === 'matrix-wireframe' ? 0.45 : 0.28}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </>
  );
}
