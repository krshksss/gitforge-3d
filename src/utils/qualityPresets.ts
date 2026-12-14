import type { QualityPreset } from '../types/github';

export interface QualityConfig {
  id: QualityPreset;
  label: string;
  dpr: [number, number] | number;
  shadowsEnabled: boolean;
  shadowMapSize: number;
  postProcessingEnabled: boolean;
  particleScale: number; // 0..1 multiplier for drones & particles
  animateEffects: boolean; // radar rotation, data streams, hover bobbing
  reflectorResolution: number;
}

export const QUALITY_CONFIGS: Record<QualityPreset, QualityConfig> = {
  ultra: {
    id: 'ultra',
    label: 'ULTRA',
    dpr: [1, 2],
    shadowsEnabled: true,
    shadowMapSize: 2048,
    postProcessingEnabled: true,
    particleScale: 1.0,
    animateEffects: true,
    reflectorResolution: 512,
  },
  medium: {
    id: 'medium',
    label: 'MEDIUM',
    dpr: [1, 1.5],
    shadowsEnabled: true,
    shadowMapSize: 1024,
    postProcessingEnabled: true,
    particleScale: 0.52,
    animateEffects: true,
    reflectorResolution: 256,
  },
  lite: {
    id: 'lite',
    label: 'LITE',
    dpr: 1,
    shadowsEnabled: false,
    shadowMapSize: 512,
    postProcessingEnabled: false,
    particleScale: 0.18,
    animateEffects: false,
    reflectorResolution: 128,
  },
};

/**
 * Auto-detects a sensible starting quality preset:
 * - Mobile / low-core devices -> LITE
 * - Standard desktop / laptop -> MEDIUM (smooth 60 FPS out of the box)
 */
export function detectDefaultQuality(): QualityPreset {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'medium';
  }
  const isSmallScreen = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency ?? 8;
  if (isSmallScreen && cores <= 4) {
    return 'lite';
  }
  return 'medium';
}
