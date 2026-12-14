import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Grid, MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import type { AtmosphereMode } from '../../types/github';
import { STUDIO_ORANGE } from '../../utils/languages';
import { tacticalRadarState } from '../../utils/tacticalRadar';
import type { QualityConfig } from '../../utils/qualityPresets';

interface CityGroundProps {
  atmosphere: AtmosphereMode;
  accentColor: string;
  quality: QualityConfig;
}

const RADAR_RADIUS = 36;

/**
 * Polar coordinate radar grid + rotating ground sweep beam for TACTICAL CAD mode.
 */
function TacticalPolarFloor({ animateEffects }: { animateEffects: boolean }) {
  const sweepGroupRef = useRef<THREE.Group>(null);

  // Build concentric distance circles + 12 azimuthal rays as crisp LineSegments
  const { minorGridGeo, majorGridGeo, leadRayGeo } = useMemo(() => {
    const minorPts: number[] = [];
    const majorPts: number[] = [];

    // Concentric rings every 5 units up to 35
    const radii = [5, 10, 15, 20, 25, 30, 35];
    const segs = 96;
    for (const r of radii) {
      const target = r % 10 === 0 ? majorPts : minorPts;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        target.push(
          Math.cos(a0) * r,
          0.02,
          Math.sin(a0) * r,
          Math.cos(a1) * r,
          0.02,
          Math.sin(a1) * r
        );
      }
    }

    // 12 Azimuthal rays (every 30 deg)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const isCardinal = i % 3 === 0;
      const target = isCardinal ? majorPts : minorPts;
      target.push(
        Math.cos(a) * 1.8,
        0.02,
        Math.sin(a) * 1.8,
        Math.cos(a) * RADAR_RADIUS,
        0.02,
        Math.sin(a) * RADAR_RADIUS
      );
    }

    // Precision outer compass ticks every 5 degrees
    for (let deg = 0; deg < 360; deg += 5) {
      const a = (deg * Math.PI) / 180;
      const inner = deg % 30 === 0 ? RADAR_RADIUS - 1.2 : RADAR_RADIUS - 0.55;
      minorPts.push(
        Math.cos(a) * inner,
        0.022,
        Math.sin(a) * inner,
        Math.cos(a) * RADAR_RADIUS,
        0.022,
        Math.sin(a) * RADAR_RADIUS
      );
    }

    const minorGeo = new THREE.BufferGeometry();
    minorGeo.setAttribute('position', new THREE.Float32BufferAttribute(minorPts, 3));

    const majorGeo = new THREE.BufferGeometry();
    majorGeo.setAttribute('position', new THREE.Float32BufferAttribute(majorPts, 3));

    // Leading radar edge vector line along +X
    const rayGeo = new THREE.BufferGeometry();
    rayGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([0.6, 0.05, 0, RADAR_RADIUS, 0.05, 0], 3)
    );

    return { minorGridGeo: minorGeo, majorGridGeo: majorGeo, leadRayGeo: rayGeo };
  }, []);

  // Layered translucent trailing fan slices behind the leading sweep ray
  const fanSlices = useMemo(
    () => [
      { start: 0.0, len: 0.07, opacity: 0.24 },
      { start: 0.07, len: 0.1, opacity: 0.16 },
      { start: 0.17, len: 0.12, opacity: 0.1 },
      { start: 0.29, len: 0.15, opacity: 0.06 },
      { start: 0.44, len: 0.18, opacity: 0.03 },
    ],
    []
  );

  useEffect(() => {
    return () => {
      minorGridGeo.dispose();
      majorGridGeo.dispose();
      leadRayGeo.dispose();
    };
  }, [minorGridGeo, majorGridGeo, leadRayGeo]);

  useFrame((_, delta) => {
    if (!animateEffects) return;
    const dt = Math.min(delta, 0.05);
    tacticalRadarState.angle =
      (tacticalRadarState.angle + dt * tacticalRadarState.speed) % (Math.PI * 2);

    if (sweepGroupRef.current) {
      // Negative Y rotation aligns local +X ray with world atan2(z, x) === tacticalRadarState.angle
      sweepGroupRef.current.rotation.y = -tacticalRadarState.angle;
    }
  });

  return (
    <group>
      {/* Matte stealth black radar floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#050608" roughness={0.95} metalness={0.05} />
      </mesh>

      {/* Thin dark-grey polar coordinate rings & azimuth rays */}
      <lineSegments geometry={minorGridGeo}>
        <lineBasicMaterial color="#232932" transparent opacity={0.78} />
      </lineSegments>
      <lineSegments geometry={majorGridGeo}>
        <lineBasicMaterial color="#3A4452" transparent opacity={0.85} />
      </lineSegments>

      {/* Central CAD origin reticle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[1.45, 1.52, 48]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.8} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 4]} position={[0, 0.035, 0]}>
        <ringGeometry args={[0.42, 0.48, 4]} />
        <meshBasicMaterial color="#FFB000" toneMapped={false} />
      </mesh>

      {/* Rotating Translucent Radar Sweep Beam (hidden in static LITE mode) */}
      {animateEffects && (
        <group ref={sweepGroupRef}>
          {fanSlices.map((slice, idx) => (
            <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.038, 0]}>
              <circleGeometry args={[RADAR_RADIUS, 36, slice.start, slice.len]} />
              <meshBasicMaterial
                color="#38BDF8"
                transparent
                opacity={slice.opacity}
                side={THREE.DoubleSide}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          ))}

          <lineSegments geometry={leadRayGeo}>
            <lineBasicMaterial color="#7DD3FC" toneMapped={false} />
          </lineSegments>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[RADAR_RADIUS / 2 + 0.3, 0.045, 0]}>
            <planeGeometry args={[RADAR_RADIUS - 0.6, 0.12]} />
            <meshStandardMaterial
              color="#FFFFFF"
              emissive="#38BDF8"
              emissiveIntensity={2.6}
              transparent
              opacity={0.95}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function CityGround({ atmosphere, accentColor, quality }: CityGroundProps) {
  const coreRingRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const beaconRef = useRef<THREE.Mesh>(null);

  const isStudio = atmosphere === 'studio-model';
  const isTactical = atmosphere === 'tactical-cad';
  const isMatrix = atmosphere === 'matrix-wireframe';
  const isMars = atmosphere === 'mars-sunset';

  const coreColor = isStudio
    ? STUDIO_ORANGE
    : isMatrix
      ? '#00ff88'
      : isMars
        ? '#fb923c'
        : accentColor;
  const gridCellColor = isMatrix ? '#064e3b' : isMars ? '#6c2410' : '#172554';
  const gridSectionColor = isMatrix ? '#00ff88' : isMars ? '#ea580c' : '#38bdf8';
  const floorTint = isMatrix ? '#021208' : isMars ? '#180907' : '#060a14';

  useFrame(({ clock }) => {
    if (!quality.animateEffects) return;
    const t = clock.getElapsedTime();
    if (coreRingRef.current) {
      coreRingRef.current.rotation.z = t * 0.35;
      if (!isStudio) {
        coreRingRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.7) * 0.14;
        coreRingRef.current.position.y = 1.65 + Math.sin(t * 1.4) * 0.14;
      }
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = -t * 0.18;
    }
    if (beaconRef.current) {
      beaconRef.current.rotation.y = t * 0.25;
    }
  });

  if (isTactical) {
    return <TacticalPolarFloor animateEffects={quality.animateEffects} />;
  }

  // === STUDIO MODEL: Matte light-grey engineering drafting surface (#DFE2E6) ===
  if (isStudio) {
    return (
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
          <planeGeometry args={[190, 190]} />
          <meshStandardMaterial color="#DFE2E6" roughness={0.85} metalness={0.05} />
        </mesh>

        <Grid
          position={[0, 0.008, 0]}
          args={[110, 110]}
          cellSize={2.45}
          cellThickness={0.5}
          cellColor="#C6CCD4"
          sectionSize={9.8}
          sectionThickness={0.95}
          sectionColor="#98A2AE"
          fadeDistance={58}
          fadeStrength={1.65}
          infiniteGrid
        />

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <planeGeometry args={[58, 0.06]} />
          <meshBasicMaterial color="#1C1E21" transparent opacity={0.28} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.012, 0]}>
          <planeGeometry args={[58, 0.06]} />
          <meshBasicMaterial color="#1C1E21" transparent opacity={0.28} />
        </mesh>

        <group position={[0, 0, 0]}>
          <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.8, 2.0, 0.2, 48]} />
            <meshStandardMaterial color="#B8C0C8" metalness={0.65} roughness={0.34} />
          </mesh>

          <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.38, 1.48, 0.1, 48]} />
            <meshStandardMaterial color="#F8F9FA" metalness={0.05} roughness={0.5} />
          </mesh>

          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.3, 0]}>
            <ringGeometry args={[1.18, 1.28, 48]} />
            <meshStandardMaterial color={STUDIO_ORANGE} roughness={0.4} metalness={0.1} />
          </mesh>

          <mesh ref={beaconRef} position={[0, 0.95, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.16, 0.34, 1.45, 24]} />
            <meshStandardMaterial color="#1C1E21" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[0, 1.72, 0]} castShadow>
            <sphereGeometry args={[0.14, 16, 16]} />
            <meshStandardMaterial color={STUDIO_ORANGE} roughness={0.3} metalness={0.1} />
          </mesh>
        </group>
      </group>
    );
  }

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[170, 170]} />
        {quality.id === 'lite' ? (
          <meshStandardMaterial color={floorTint} roughness={0.65} metalness={0.35} />
        ) : (
          <MeshReflectorMaterial
            blur={[360, 120]}
            resolution={quality.reflectorResolution}
            mixBlur={0.92}
            mixStrength={isMatrix ? 1.8 : 2.35}
            roughness={isMatrix ? 0.45 : 0.32}
            depthScale={0.75}
            minDepthThreshold={0.45}
            maxDepthThreshold={1.35}
            color={floorTint}
            metalness={0.86}
            mirror={0.68}
          />
        )}
      </mesh>

      <Grid
        position={[0, 0.012, 0]}
        args={[110, 110]}
        cellSize={2.45}
        cellThickness={0.5}
        cellColor={gridCellColor}
        sectionSize={9.8}
        sectionThickness={0.95}
        sectionColor={gridSectionColor}
        fadeDistance={56}
        fadeStrength={1.85}
        infiniteGrid
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0]}>
        <planeGeometry args={[56, 0.14]} />
        <meshStandardMaterial
          color={gridSectionColor}
          emissive={gridSectionColor}
          emissiveIntensity={1.25}
          transparent
          opacity={0.55}
          toneMapped={false}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.018, 0]}>
        <planeGeometry args={[56, 0.14]} />
        <meshStandardMaterial
          color={gridSectionColor}
          emissive={gridSectionColor}
          emissiveIntensity={1.25}
          transparent
          opacity={0.55}
          toneMapped={false}
        />
      </mesh>

      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[1.85, 2.15, 0.18, 48]} />
          <meshStandardMaterial
            color={isMatrix ? '#021a0d' : '#090e1c'}
            metalness={0.9}
            roughness={0.2}
            wireframe={isMatrix}
          />
        </mesh>

        <mesh ref={beaconRef} position={[0, 1.35, 0]}>
          <cylinderGeometry args={[0.14, 0.42, 2.4, 6]} />
          <meshStandardMaterial
            color="#0b1224"
            emissive={coreColor}
            emissiveIntensity={0.35}
            metalness={0.92}
            roughness={0.14}
            wireframe={isMatrix}
          />
        </mesh>

        <mesh ref={coreRingRef} position={[0, 1.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.05, 0.028, 12, 64]} />
          <meshStandardMaterial
            color={coreColor}
            emissive={coreColor}
            emissiveIntensity={2.1}
            toneMapped={false}
          />
        </mesh>

        <mesh ref={outerRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2, 0]}>
          <ringGeometry args={[1.88, 1.94, 64]} />
          <meshStandardMaterial
            color={coreColor}
            emissive={coreColor}
            emissiveIntensity={1.45}
            transparent
            opacity={0.78}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
