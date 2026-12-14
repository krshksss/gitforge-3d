import * as THREE from 'three';

/**
 * Shared singleton unit geometries & static materials reused across all 30+ buildings
 * to drastically minimize WebGL buffer allocations and draw-call state switches.
 */
export const SHARED_GEOMETRIES = {
  unitBox: new THREE.BoxGeometry(1, 1, 1),
  unitPlane: new THREE.PlaneGeometry(1, 1),
  unitCylinder8: new THREE.CylinderGeometry(0.47, 0.54, 1, 8),
  unitCylinder16: new THREE.CylinderGeometry(0.5, 0.5, 1, 16),
  unitCylinder6: new THREE.CylinderGeometry(0.5, 0.5, 1, 6),
  unitSphere: new THREE.SphereGeometry(1, 10, 10),
  unitOctahedron: new THREE.OctahedronGeometry(1, 0),
  unitTorus: new THREE.TorusGeometry(1, 0.045, 10, 36),
};

export const SHARED_STUDIO_MATERIALS = {
  absWhite: new THREE.MeshStandardMaterial({
    color: '#F8F9FA',
    roughness: 0.52,
    metalness: 0.05,
  }),
  absDimmed: new THREE.MeshStandardMaterial({
    color: '#D5DAE0',
    roughness: 0.56,
    metalness: 0.05,
  }),
  anodizedAlu: new THREE.MeshStandardMaterial({
    color: '#B8C0C8',
    metalness: 0.66,
    roughness: 0.34,
  }),
  anodizedAluDimmed: new THREE.MeshStandardMaterial({
    color: '#A4ACB6',
    metalness: 0.62,
    roughness: 0.38,
  }),
  graphite: new THREE.MeshStandardMaterial({
    color: '#1C1E21',
    metalness: 0.45,
    roughness: 0.38,
  }),
  frostedAcrylic: new THREE.MeshPhysicalMaterial({
    color: '#FFFFFF',
    transparent: true,
    opacity: 0.54,
    roughness: 0.16,
    metalness: 0.04,
    clearcoat: 0.72,
    clearcoatRoughness: 0.14,
  }),
  tacticalMonolith: new THREE.MeshStandardMaterial({
    color: '#070A10',
    transparent: true,
    opacity: 0.62,
    roughness: 0.45,
    metalness: 0.2,
  }),
  darkPlinth: new THREE.MeshStandardMaterial({
    color: '#070c17',
    metalness: 0.88,
    roughness: 0.22,
  }),
  contactShadow: new THREE.MeshBasicMaterial({
    color: '#1C1E21',
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  }),
};
