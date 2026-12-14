import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { AtmosphereMode, BuildingLayoutItem } from '../../types/github';
import { STUDIO_ORANGE } from '../../utils/languages';
import { SHARED_GEOMETRIES } from '../../utils/shared3DResources';

interface CityDecorInstancesProps {
  atmosphere: AtmosphereMode;
  buildings: BuildingLayoutItem[];
  showContactShadows: boolean;
}

/**
 * Batches repetitive scene elements into minimal InstancedMesh draw calls:
 * 1. Sector calibration crosshairs / ticks across the engineering floor (1 draw call)
 * 2. Lightweight contact shadow planes under every building in LITE mode (1 draw call)
 */
export function CityDecorInstances({
  atmosphere,
  buildings,
  showContactShadows,
}: CityDecorInstancesProps) {
  const markersRef = useRef<THREE.InstancedMesh>(null);
  const contactRef = useRef<THREE.InstancedMesh>(null);

  const isStudio = atmosphere === 'studio-model';
  const isTactical = atmosphere === 'tactical-cad';

  // 16 calibration ticks (8 crosshairs = 16 bars) around the perimeter sectors
  const markerTransforms = useMemo(() => {
    const pts: Array<[number, number]> = [
      [-14.7, -14.7],
      [14.7, -14.7],
      [-14.7, 14.7],
      [14.7, 14.7],
      [0, -24.5],
      [0, 24.5],
      [-24.5, 0],
      [24.5, 0],
    ];
    const list: Array<{ x: number; z: number; rotY: number; len: number }> = [];
    for (const [x, z] of pts) {
      list.push({ x, z, rotY: 0, len: 1.15 });
      list.push({ x, z, rotY: Math.PI / 2, len: 1.15 });
    }
    return list;
  }, []);

  const markerMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: isStudio ? STUDIO_ORANGE : isTactical ? '#FFB000' : '#38BDF8',
        transparent: true,
        opacity: isStudio ? 0.9 : 0.55,
      }),
    [isStudio, isTactical]
  );

  const contactMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#1C1E21',
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => {
    return () => {
      markerMaterial.dispose();
      contactMaterial.dispose();
    };
  }, [markerMaterial, contactMaterial]);

  useEffect(() => {
    const mesh = markersRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    markerTransforms.forEach((m, i) => {
      dummy.position.set(m.x, 0.016, m.z);
      dummy.rotation.set(-Math.PI / 2, 0, m.rotY);
      dummy.scale.set(m.len, 0.075, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [markerTransforms]);

  useEffect(() => {
    const mesh = contactRef.current;
    if (!mesh || !showContactShadows) return;
    const dummy = new THREE.Object3D();
    buildings.forEach((b, i) => {
      // Soft offset contact shadow footprint simulating directional studio light
      dummy.position.set(b.x - 0.35, 0.011, b.z - 0.25);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(b.width + 0.75, b.depth + 0.75, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [buildings, showContactShadows]);

  return (
    <group>
      {/* Batched ground calibration ticks (1 draw call) */}
      <instancedMesh
        ref={markersRef}
        args={[SHARED_GEOMETRIES.unitPlane, markerMaterial, markerTransforms.length]}
      />

      {/* Batched lightweight contact shadows for LITE mode in STUDIO MODEL (1 draw call) */}
      {showContactShadows && isStudio && buildings.length > 0 && (
        <instancedMesh
          ref={contactRef}
          args={[SHARED_GEOMETRIES.unitPlane, contactMaterial, buildings.length]}
        />
      )}
    </group>
  );
}
