import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Vignette,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import type { AtmosphereMode } from '../../types/github';
import type { QualityConfig } from '../../utils/qualityPresets';

interface PostEffectsProps {
  atmosphere: AtmosphereMode;
  quality: QualityConfig;
}

export function PostEffects({ atmosphere, quality }: PostEffectsProps) {
  const { camera } = useThree();
  const prevCamPos = useRef(new THREE.Vector3().copy(camera.position));
  const smoothSpeed = useRef(0);
  const aberrationOffset = useMemo(() => new THREE.Vector2(0.00018, 0.00012), []);

  useFrame((_, delta) => {
    if (!quality.postProcessingEnabled || atmosphere === 'studio-model' || atmosphere === 'tactical-cad') {
      return;
    }
    const dt = Math.max(0.004, Math.min(delta, 0.05));
    const speed = camera.position.distanceTo(prevCamPos.current) / dt;
    prevCamPos.current.copy(camera.position);

    const targetSpeed = Math.min(speed, 42);
    smoothSpeed.current = THREE.MathUtils.lerp(
      smoothSpeed.current,
      targetSpeed,
      Math.min(1, dt * 7)
    );

    const normalized = Math.max(0, (smoothSpeed.current - 2.2) / 30);
    const amount = 0.00016 + Math.min(0.0032, normalized * normalized * 0.0042);
    aberrationOffset.set(amount, amount * 0.65);
  });

  // Disable EffectComposer completely in STUDIO MODEL or LITE quality preset
  if (atmosphere === 'studio-model' || !quality.postProcessingEnabled) {
    return null;
  }

  // In TACTICAL CAD: soft selective Bloom strictly for HDR vector edges (EdgesGeometry) & radar beam
  if (atmosphere === 'tactical-cad') {
    return (
      <EffectComposer multisampling={0}>
        <Bloom
          mipmapBlur
          luminanceThreshold={1.08}
          luminanceSmoothing={0.18}
          intensity={0.78}
          radius={0.56}
        />
        <Vignette eskil={false} offset={0.28} darkness={0.46} />
      </EffectComposer>
    );
  }

  const bloomIntensity =
    atmosphere === 'matrix-wireframe'
      ? 0.92
      : atmosphere === 'mars-sunset'
        ? 0.72
        : 0.82;

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        luminanceThreshold={1.08}
        luminanceSmoothing={0.22}
        intensity={bloomIntensity}
        radius={0.64}
      />
      <ChromaticAberration
        blendFunction={BlendFunction.NORMAL}
        offset={aberrationOffset}
        radialModulation
        modulationOffset={0.35}
      />
      <Vignette eskil={false} offset={0.24} darkness={0.62} />
    </EffectComposer>
  );
}
