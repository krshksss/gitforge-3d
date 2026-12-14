import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { AtmosphereMode, BuildingLayoutItem } from '../../types/github';
import type { QualityConfig } from '../../utils/qualityPresets';
import {
  formatCompactNumber,
  getStudioLanguageColor,
  STUDIO_COBALT,
  STUDIO_ORANGE,
} from '../../utils/languages';
import { getFacadeTextures, getStudioFacadeTexture } from '../../utils/windowTextures';
import { soundEngine } from '../../utils/soundEngine';
import { getRadarPingBoost } from '../../utils/tacticalRadar';
import { SHARED_GEOMETRIES, SHARED_STUDIO_MATERIALS } from '../../utils/shared3DResources';

interface BuildingTowerProps {
  building: BuildingLayoutItem;
  atmosphere: AtmosphereMode;
  quality: QualityConfig;
  isSelected: boolean;
  isDimmed: boolean;
  hideTooltips: boolean;
  generationId: number;
  onSelect: (building: BuildingLayoutItem) => void;
}

const ARCHETYPE_LABELS: Record<BuildingLayoutItem['archetype'], string> = {
  spire: 'SPIRE',
  datacenter: 'DATACENTER',
  'halo-tower': 'ACRYLIC CORE',
  'glass-monolith': 'MONOLITH',
};

export function BuildingTower({
  building,
  atmosphere,
  quality,
  isSelected,
  isDimmed,
  hideTooltips,
  generationId,
  onSelect,
}: BuildingTowerProps) {
  const [hovered, setHovered] = useState(false);

  const rootRef = useRef<THREE.Group>(null);
  const riseGroupRef = useRef<THREE.Group>(null);
  const ringsGroupRef = useRef<THREE.Group>(null);
  const selectRingRef = useRef<THREE.Mesh>(null);
  const spawnPulseRef = useRef<THREE.Mesh>(null);
  const spawnPulseMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const mainBodyMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const neonEdgeMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const serverBayMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const cadEdgeMatRef = useRef<THREE.LineBasicMaterial>(null);
  const cadInnerMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const streamARef = useRef<THREE.Mesh>(null);
  const streamBRef = useRef<THREE.Mesh>(null);

  const springPosRef = useRef(0.001);
  const springVelRef = useRef(0);
  const elapsedRef = useRef(0);
  const hoverLiftRef = useRef(0);
  const dimFactorRef = useRef(1);

  useEffect(() => {
    springPosRef.current = 0.001;
    springVelRef.current = 0;
    elapsedRef.current = 0;
  }, [generationId, building.repo.id]);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = 'pointer';
    }
    return () => {
      if (hovered) {
        document.body.style.cursor = 'auto';
      }
    };
  }, [hovered]);

  const isStudio = atmosphere === 'studio-model';
  const isTactical = atmosphere === 'tactical-cad';
  const isMatrix = atmosphere === 'matrix-wireframe';
  const isMars = atmosphere === 'mars-sunset';

  // Tactical CAD color assignment: Top-3 starred repos = Amber (#FFB000), others = Cold White (#E2E8F0) & Cyan (#38BDF8)
  const tacticalColorHex = building.isTop3Stars
    ? '#FFB000'
    : building.index % 2 === 0
      ? '#E2E8F0'
      : '#38BDF8';
  const tacticalBaseColor = useMemo(() => new THREE.Color(tacticalColorHex), [tacticalColorHex]);

  // Precomputed crisp vector EdgesGeometry for TACTICAL CAD mode
  const cadEdges = useMemo(() => {
    const mainGeom =
      building.archetype === 'halo-tower'
        ? new THREE.CylinderGeometry(
            building.width * 0.47,
            building.width * 0.54,
            building.height,
            8
          )
        : new THREE.BoxGeometry(building.width, building.height, building.depth);
    const mainEdges = new THREE.EdgesGeometry(mainGeom, 12);
    mainGeom.dispose();

    const upH =
      building.archetype === 'spire'
        ? building.height * 0.28
        : building.archetype === 'halo-tower'
          ? building.height * 0.18
          : building.tierCount >= 2
            ? building.height * 0.16
            : 0;
    let upperEdges: THREE.EdgesGeometry | null = null;
    if (upH > 0) {
      const uGeom =
        building.archetype === 'halo-tower'
          ? new THREE.CylinderGeometry(building.width * 0.34, building.width * 0.42, upH, 8)
          : new THREE.BoxGeometry(building.width * 0.72, upH, building.depth * 0.72);
      upperEdges = new THREE.EdgesGeometry(uGeom, 12);
      uGeom.dispose();
    }

    const crH =
      building.archetype === 'spire'
        ? building.height * 0.2
        : building.tierCount >= 3
          ? building.height * 0.12
          : 0;
    let crownEdges: THREE.EdgesGeometry | null = null;
    if (crH > 0) {
      const cGeom = new THREE.BoxGeometry(building.width * 0.42, crH, building.depth * 0.42);
      crownEdges = new THREE.EdgesGeometry(cGeom, 12);
      cGeom.dispose();
    }

    return { mainEdges, upperEdges, crownEdges };
  }, [building.archetype, building.width, building.depth, building.height, building.tierCount]);

  useEffect(() => {
    return () => {
      cadEdges.mainEdges.dispose();
      cadEdges.upperEdges?.dispose();
      cadEdges.crownEdges?.dispose();
    };
  }, [cadEdges]);

  // Studio tactile accent color: faction-locked in VS Battle, or Braun language palette in Solo!
  const studioAccent =
    building.faction === 'p1'
      ? STUDIO_COBALT
      : building.faction === 'p2'
        ? STUDIO_ORANGE
        : getStudioLanguageColor(building.repo.language);

  const neonColor = isStudio ? studioAccent : isMatrix ? '#00ff88' : building.color;
  const bodyColor = isMatrix ? '#031c0e' : isMars ? '#1a0f10' : '#090f1e';
  const rimAccent = isStudio ? studioAccent : isMatrix ? '#00ff88' : isMars ? '#fb923c' : building.color;

  // Procedural CanvasTextures (Dark cyber facades vs Industrial Braun ABS/Aluminum models)
  const darkFacadeTex = useMemo(
    () => getFacadeTextures(building.archetype, building.color, building.index),
    [building.archetype, building.color, building.index]
  );

  const studioFacadeTex = useMemo(
    () => getStudioFacadeTexture(building.archetype, studioAccent, building.index),
    [building.archetype, studioAccent, building.index]
  );

  const antennaOffsets = useMemo(() => {
    const w = building.width * 0.24;
    const d = building.depth * 0.24;
    if (building.archetype === 'spire') {
      return [
        [0, 0, 2.35],
        [w * 0.85, d * 0.85, 0.95],
        [-w * 0.85, -d * 0.85, 0.95],
      ].slice(0, Math.max(1, building.antennaCount)) as Array<[number, number, number]>;
    }
    if (building.archetype === 'datacenter') {
      return [
        [w, d, 1.05],
        [-w, -d, 1.05],
      ] as Array<[number, number, number]>;
    }
    const standard: Array<[number, number, number]> = [
      [0, 0, 1.45],
      [w, -d, 0.85],
      [-w, d, 0.85],
    ];
    return standard.slice(0, Math.max(1, building.antennaCount));
  }, [building.width, building.depth, building.archetype, building.antennaCount]);

  const serverBayHeights = useMemo(() => {
    if (building.archetype !== 'datacenter') return [];
    const count = Math.max(3, Math.min(7, Math.floor(building.height * 0.8)));
    return Array.from({ length: count }, (_, i) => ((i + 1) / (count + 1)) * building.height);
  }, [building.archetype, building.height]);

  const ringIndices = useMemo(
    () => Array.from({ length: building.ringCount }, (_, i) => i),
    [building.ringCount]
  );

  const upperTierHeight =
    building.archetype === 'spire'
      ? building.height * 0.28
      : building.archetype === 'halo-tower'
        ? building.height * 0.18
        : building.tierCount >= 2
          ? building.height * 0.16
          : 0;

  const crownHeight =
    building.archetype === 'spire'
      ? building.height * 0.2
      : building.tierCount >= 3
        ? building.height * 0.12
        : 0;

  const totalTopY = building.height + upperTierHeight + crownHeight;

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = clock.getElapsedTime();

    if (elapsedRef.current >= building.delay) {
      const stiffness = 122;
      const damping = 11.4;
      const force = (1 - springPosRef.current) * stiffness;
      springVelRef.current = (springVelRef.current + force * dt) * Math.max(0, 1 - damping * dt);
      springPosRef.current = Math.max(0.001, springPosRef.current + springVelRef.current * dt);

      const localAge = elapsedRef.current - building.delay;
      if (spawnPulseRef.current && spawnPulseMatRef.current) {
        if (localAge < 0.85) {
          spawnPulseRef.current.visible = true;
          const p = localAge / 0.85;
          const s = 1 + p * 2.2;
          spawnPulseRef.current.scale.set(s, s, 1);
          spawnPulseMatRef.current.opacity = (1 - p) * (isStudio ? 0.4 : 0.65);
        } else {
          spawnPulseRef.current.visible = false;
        }
      }
    } else if (spawnPulseRef.current) {
      spawnPulseRef.current.visible = false;
    }

    const targetLift = isSelected ? 0.62 : hovered ? 0.36 : 0;
    hoverLiftRef.current = THREE.MathUtils.lerp(hoverLiftRef.current, targetLift, Math.min(1, dt * 8.5));

    if (riseGroupRef.current) {
      riseGroupRef.current.scale.set(1, springPosRef.current, 1);
      riseGroupRef.current.position.y = hoverLiftRef.current;
    }

    // Focus mode subtle dimming
    const targetDim = isDimmed ? 0.26 : isSelected ? 1.45 : hovered ? 1.25 : 1.0;
    dimFactorRef.current = THREE.MathUtils.lerp(dimFactorRef.current, targetDim, Math.min(1, dt * 6.5));
    const df = dimFactorRef.current;

    if (isTactical) {
      // Radar sweep briefly illuminates this building's crisp vector edges!
      const ping = getRadarPingBoost(building.x, building.z);
      const baseScalar = isDimmed ? 0.42 : isSelected ? 2.5 : hovered ? 2.1 : building.isTop3Stars ? 1.55 : 1.2;
      const radarFlare = isDimmed ? ping * 0.4 : ping * 2.25;
      if (cadEdgeMatRef.current) {
        cadEdgeMatRef.current.color.copy(tacticalBaseColor).multiplyScalar(baseScalar + radarFlare);
      }
      if (cadInnerMatRef.current) {
        cadInnerMatRef.current.opacity = isDimmed ? 0.08 : 0.18 + ping * 0.34;
      }
    } else if (!isStudio) {
      if (mainBodyMatRef.current) {
        mainBodyMatRef.current.emissiveIntensity = (isMatrix ? 0.35 : 0.72) * df;
      }
      if (neonEdgeMatRef.current) {
        neonEdgeMatRef.current.emissiveIntensity = 1.65 * df;
      }
      if (serverBayMatRef.current) {
        const pulse = 0.72 + Math.sin(t * 2.8 + building.index * 1.1) * 0.35;
        serverBayMatRef.current.emissiveIntensity = 1.55 * pulse * df;
      }
    }

    if (ringsGroupRef.current && quality.animateEffects) {
      ringsGroupRef.current.children.forEach((child, idx) => {
        child.rotation.z = t * (0.55 + idx * 0.2) * (idx % 2 === 0 ? 1 : -1);
        child.rotation.x = Math.PI / 2 + (isStudio ? 0.14 : Math.sin(t * 0.95 + idx + building.index) * 0.26);
      });
    }

    if (building.hasDataStreams) {
      if (!quality.animateEffects) {
        if (streamARef.current) streamARef.current.visible = false;
        if (streamBRef.current) streamBRef.current.visible = false;
      } else {
        const speed = 0.32 + building.activityLevel * 0.42;
        if (streamARef.current) {
          const cycleA = (t * speed + building.index * 0.37) % 1.45;
          if (cycleA <= 1.0) {
            streamARef.current.visible = !isDimmed;
            streamARef.current.position.y = 0.4 + cycleA * (building.height - 0.8);
          } else {
            streamARef.current.visible = false;
          }
        }
        if (streamBRef.current) {
          const cycleB = (t * speed + building.index * 0.37 + 0.72) % 1.45;
          if (cycleB <= 1.0) {
            streamBRef.current.visible = !isDimmed;
            streamBRef.current.position.y = 0.4 + cycleB * (building.height - 0.8);
          } else {
            streamBRef.current.visible = false;
          }
        }
      }
    }

    if (selectRingRef.current) {
      selectRingRef.current.rotation.z = t * 0.8;
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    soundEngine.playSelectLock();
    onSelect(building);
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    soundEngine.playHoverTick();
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(false);
  };

  const halfW = building.width / 2;
  const halfD = building.depth / 2;
  const edgeGlowIntensity = isDimmed ? 0.45 : isSelected ? 2.5 : hovered ? 2.1 : 1.65;

  // === TACTICAL CAD: Semi-transparent Dark Monolith + Glowing EdgesGeometry + Internal Wireframe ===
  if (isTactical) {
    return (
      <group ref={rootRef} position={[building.x, 0, building.z]}>
        {/* Sharp tactical ground footprint */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry
            args={[
              Math.max(building.width, building.depth) * 0.68,
              Math.max(building.width, building.depth) * 0.73,
              4,
            ]}
          />
          <meshBasicMaterial
            color={tacticalColorHex}
            transparent
            opacity={isSelected ? 0.95 : hovered ? 0.75 : building.isTop3Stars ? 0.55 : 0.22}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>

        {/* Emergence calibration ring */}
        <mesh ref={spawnPulseRef} position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[building.width * 0.54, building.width * 0.6, 4]} />
          <meshBasicMaterial
            ref={spawnPulseMatRef}
            color={tacticalColorHex}
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>

        <group
          ref={riseGroupRef}
          onClick={handleClick}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        >
          {/* Semi-transparent dark stealth monolith volume */}
          <mesh position={[0, building.height / 2, 0]}>
            {building.archetype === 'halo-tower' ? (
              <cylinderGeometry
                args={[building.width * 0.47, building.width * 0.54, building.height, 8]}
              />
            ) : (
              <boxGeometry args={[building.width, building.height, building.depth]} />
            )}
            <meshStandardMaterial
              color="#070A10"
              transparent
              opacity={0.62}
              roughness={0.45}
              metalness={0.2}
            />
          </mesh>

          {/* Crisp HDR Vector Edges (EdgesGeometry + LineSegments) illuminated by radar sweep */}
          <lineSegments geometry={cadEdges.mainEdges} position={[0, building.height / 2, 0]}>
            <lineBasicMaterial ref={cadEdgeMatRef} color={tacticalColorHex} toneMapped={false} />
          </lineSegments>

          {/* Internal structural wireframe core visible through the translucent monolith */}
          <mesh position={[0, building.height / 2, 0]}>
            <boxGeometry
              args={[building.width * 0.68, building.height * 0.92, building.depth * 0.68]}
            />
            <meshBasicMaterial
              ref={cadInnerMatRef}
              color={tacticalColorHex}
              wireframe
              transparent
              opacity={0.22}
            />
          </mesh>

          {/* Upper Stepped Tier + Vector Edges */}
          {upperTierHeight > 0 && cadEdges.upperEdges && (
            <group position={[0, building.height + upperTierHeight / 2, 0]}>
              <mesh>
                {building.archetype === 'halo-tower' ? (
                  <cylinderGeometry
                    args={[building.width * 0.34, building.width * 0.42, upperTierHeight, 8]}
                  />
                ) : (
                  <boxGeometry
                    args={[building.width * 0.72, upperTierHeight, building.depth * 0.72]}
                  />
                )}
                <meshStandardMaterial color="#070A10" transparent opacity={0.62} />
              </mesh>
              <lineSegments geometry={cadEdges.upperEdges}>
                <lineBasicMaterial color={tacticalColorHex} toneMapped={false} />
              </lineSegments>
            </group>
          )}

          {/* Crown Tier + Vector Edges */}
          {crownHeight > 0 && cadEdges.crownEdges && (
            <group position={[0, building.height + upperTierHeight + crownHeight / 2, 0]}>
              <mesh>
                <boxGeometry args={[building.width * 0.42, crownHeight, building.depth * 0.42]} />
                <meshStandardMaterial color="#070A10" transparent opacity={0.62} />
              </mesh>
              <lineSegments geometry={cadEdges.crownEdges}>
                <lineBasicMaterial color={tacticalColorHex} toneMapped={false} />
              </lineSegments>
            </group>
          )}

          {/* Tactical Roof Antenna Vectors */}
          {antennaOffsets.map(([ax, az, aHeight], idx) => (
            <group key={idx} position={[ax, totalTopY, az]}>
              <mesh position={[0, aHeight / 2, 0]}>
                <cylinderGeometry args={[0.014, 0.02, aHeight, 6]} />
                <meshBasicMaterial color={tacticalColorHex} toneMapped={false} />
              </mesh>
              <mesh position={[0, aHeight + 0.08, 0]}>
                <octahedronGeometry args={[0.09, 0]} />
                <meshStandardMaterial
                  color="#FFFFFF"
                  emissive={tacticalColorHex}
                  emissiveIntensity={building.isTop3Stars ? 2.8 : 1.9}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}

          {/* Orbiting Tactical Vector Rings */}
          {ringIndices.length > 0 && (
            <group ref={ringsGroupRef} position={[0, totalTopY + 0.65, 0]}>
              {ringIndices.map((idx) => (
                <mesh key={idx} position={[0, idx * 0.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.52 + idx * 0.18, 0.018, 8, 32]} />
                  <meshStandardMaterial
                    color={tacticalColorHex}
                    emissive={tacticalColorHex}
                    emissiveIntensity={isDimmed ? 0.4 : building.isTop3Stars ? 2.4 : 1.7}
                    toneMapped={false}
                  />
                </mesh>
              ))}
            </group>
          )}

          {/* Sharp Avionics CAD Hover Readout */}
          {hovered && !hideTooltips && (
            <Html
              position={[0, totalTopY + 1.85 + ringIndices.length * 0.34, 0]}
              center
              distanceFactor={23}
              style={{ pointerEvents: 'none' }}
            >
              <div
                className={`whitespace-nowrap border bg-black/90 px-3 py-2 font-mono-tech text-white backdrop-blur-md ${
                  building.isTop3Stars ? 'border-[#FFB000]/80' : 'border-white/25'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-2 w-2"
                    style={{ backgroundColor: tacticalColorHex }}
                  />
                  <span className="text-xs font-bold tracking-wider uppercase">
                    {building.repo.name}
                  </span>
                  {building.isTop3Stars && (
                    <span className="bg-[#FFB000] px-1.5 py-0.5 text-[9px] font-black text-black">
                      TOP-3
                    </span>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-3 text-[10px] tracking-wider tabular-nums text-zinc-300">
                  <span className="text-[#FFB000]">
                    ★ {formatCompactNumber(building.repo.stargazers_count)}
                  </span>
                  <span className="text-[#38BDF8]">{building.repo.language ?? 'MULTI'}</span>
                  <span className="text-zinc-500">LOCK TARGET</span>
                </div>
              </div>
            </Html>
          )}
        </group>
      </group>
    );
  }

  // === STUDIO MODEL: Braun / Teenage Engineering Physical Scale Prototypes ===
  if (isStudio) {
    const absTint = isDimmed ? '#D5DAE0' : '#F8F9FA';
    const aluTint = isDimmed ? '#A4ACB6' : '#B8C0C8';
    const graphiteTint = '#1C1E21';

    return (
      <group ref={rootRef} position={[building.x, 0, building.z]}>
        {/* Clean drafted engineering footprint outline */}
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[building.width + 0.34, building.depth + 0.34]} />
          <meshBasicMaterial
            color={isSelected ? studioAccent : '#1C1E21'}
            transparent
            opacity={isSelected ? 0.2 : hovered ? 0.14 : 0.05}
          />
        </mesh>

        {/* Calibration emergence ring */}
        <mesh ref={spawnPulseRef} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[building.width * 0.54, building.width * 0.61, 40]} />
          <meshBasicMaterial
            ref={spawnPulseMatRef}
            color={studioAccent}
            transparent
            opacity={0}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Precision technical reticle on hover/select */}
        {(hovered || isSelected) && (
          <mesh ref={selectRingRef} position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry
              args={[
                Math.max(building.width, building.depth) * 0.72,
                Math.max(building.width, building.depth) * 0.78,
                48,
              ]}
            />
            <meshBasicMaterial color={studioAccent} side={THREE.DoubleSide} />
          </mesh>
        )}

        <group
          ref={riseGroupRef}
          onClick={handleClick}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        >
          {/* Anodized aluminum base plinth (uses shared unitBox + shared material) */}
          <mesh
            position={[0, 0.15, 0]}
            scale={[building.width + 0.2, 0.3, building.depth + 0.2]}
            geometry={SHARED_GEOMETRIES.unitBox}
            material={isDimmed ? SHARED_STUDIO_MATERIALS.anodizedAluDimmed : SHARED_STUDIO_MATERIALS.anodizedAlu}
            castShadow={quality.shadowsEnabled}
            receiveShadow={quality.shadowsEnabled}
          />

          {/* === 4 INDUSTRIAL DESIGN ARCHITECTURAL PROTOTYPES === */}
          {building.archetype === 'halo-tower' ? (
            // Frosted Translucent Acrylic Shell with Tactile Illuminated Inner Core!
            <group>
              {/* Luminous tinted inner engineering core */}
              <mesh position={[0, building.height / 2, 0]} castShadow>
                <cylinderGeometry
                  args={[building.width * 0.24, building.width * 0.27, building.height * 0.92, 16]}
                />
                <meshStandardMaterial
                  color={studioAccent}
                  emissive={studioAccent}
                  emissiveIntensity={isDimmed ? 0.12 : 0.45}
                  roughness={0.35}
                  metalness={0.15}
                />
              </mesh>
              {/* Outer frosted translucent acrylic diffuser shell */}
              <mesh position={[0, building.height / 2, 0]} castShadow receiveShadow>
                <cylinderGeometry
                  args={[building.width * 0.46, building.width * 0.52, building.height, 8]}
                />
                <meshPhysicalMaterial
                  color="#FFFFFF"
                  transparent
                  opacity={0.54}
                  roughness={0.16}
                  metalness={0.04}
                  clearcoat={0.75}
                  clearcoatRoughness={0.14}
                />
              </mesh>
              {/* Top & bottom brushed aluminum mechanical caps */}
              <mesh position={[0, building.height - 0.1, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[building.width * 0.48, building.width * 0.48, 0.22, 8]} />
                <meshStandardMaterial color={aluTint} metalness={0.72} roughness={0.3} />
              </mesh>
            </group>
          ) : building.archetype === 'glass-monolith' ? (
            // Matte White ABS Slab + Translucent Frosted Acrylic Side Wing with Colored Core
            <group>
              <mesh position={[0, building.height / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[building.width, building.height, building.depth * 0.78]} />
                <meshStandardMaterial
                  color={absTint}
                  map={studioFacadeTex}
                  roughness={0.54}
                  metalness={0.05}
                />
              </mesh>
              {/* Translucent acrylic side module */}
              <mesh
                position={[building.width * 0.2, building.height * 0.38, building.depth * 0.2]}
                castShadow
                receiveShadow
              >
                <boxGeometry
                  args={[building.width * 0.52, building.height * 0.76, building.depth * 0.42]}
                />
                <meshPhysicalMaterial
                  color="#F2F5F8"
                  transparent
                  opacity={0.52}
                  roughness={0.18}
                  metalness={0.05}
                  clearcoat={0.7}
                />
              </mesh>
              {/* Glowing core strip inside acrylic wing */}
              <mesh position={[building.width * 0.2, building.height * 0.38, building.depth * 0.2]}>
                <boxGeometry
                  args={[building.width * 0.14, building.height * 0.68, building.depth * 0.14]}
                />
                <meshStandardMaterial
                  color={studioAccent}
                  emissive={studioAccent}
                  emissiveIntensity={isDimmed ? 0.1 : 0.4}
                  roughness={0.3}
                />
              </mesh>
            </group>
          ) : building.archetype === 'datacenter' ? (
            // Brushed Anodized Aluminum Hardware Chassis + Graphite Vent Grilles
            <group>
              <mesh position={[0, building.height / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[building.width, building.height, building.depth]} />
                <meshStandardMaterial
                  color={aluTint}
                  map={studioFacadeTex}
                  metalness={0.62}
                  roughness={0.34}
                />
              </mesh>
              {/* Machined graphite ventilation louver fins */}
              {serverBayHeights.map((bayY, idx) => (
                <mesh key={idx} position={[0, bayY, 0]} castShadow>
                  <boxGeometry args={[building.width + 0.05, 0.06, building.depth + 0.05]} />
                  <meshStandardMaterial
                    color={idx === 0 ? studioAccent : graphiteTint}
                    roughness={0.45}
                    metalness={0.25}
                  />
                </mesh>
              ))}
            </group>
          ) : (
            // Spire: Matte White ABS Architectural Prototype with Aluminum Setbacks
            <mesh position={[0, building.height / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[building.width, building.height, building.depth]} />
              <meshStandardMaterial
                color={absTint}
                map={studioFacadeTex}
                roughness={0.52}
                metalness={0.05}
              />
            </mesh>
          )}

          {/* Sliding tactile indicator runner along aluminum track (active repos) */}
          {building.hasDataStreams && (
            <>
              <mesh ref={streamARef} position={[halfW + 0.04, 1, -halfD - 0.01]} castShadow>
                <boxGeometry args={[0.07, 0.72, 0.07]} />
                <meshStandardMaterial
                  color={studioAccent}
                  emissive={studioAccent}
                  emissiveIntensity={0.45}
                  roughness={0.3}
                />
              </mesh>
              <mesh ref={streamBRef} position={[-halfW - 0.04, 1, halfD + 0.01]} castShadow>
                <boxGeometry args={[0.06, 0.52, 0.06]} />
                <meshStandardMaterial color={graphiteTint} roughness={0.4} metalness={0.3} />
              </mesh>
            </>
          )}

          {/* Upper Stepped Prototype Tier */}
          {upperTierHeight > 0 && (
            <mesh
              position={[0, building.height + upperTierHeight / 2, 0]}
              castShadow
              receiveShadow
            >
              {building.archetype === 'halo-tower' ? (
                <cylinderGeometry
                  args={[building.width * 0.32, building.width * 0.39, upperTierHeight, 8]}
                />
              ) : (
                <boxGeometry
                  args={[building.width * 0.72, upperTierHeight, building.depth * 0.72]}
                />
              )}
              <meshStandardMaterial
                color={building.archetype === 'spire' ? aluTint : absTint}
                metalness={building.archetype === 'spire' ? 0.65 : 0.06}
                roughness={building.archetype === 'spire' ? 0.32 : 0.5}
              />
            </mesh>
          )}

          {/* Crown Setback Tier */}
          {crownHeight > 0 && (
            <mesh
              position={[0, building.height + upperTierHeight + crownHeight / 2, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[building.width * 0.42, crownHeight, building.depth * 0.42]} />
              <meshStandardMaterial color={absTint} roughness={0.48} metalness={0.05} />
            </mesh>
          )}

          {/* Tactile colored collar rim on rooftop */}
          <mesh position={[0, totalTopY + 0.035, 0]} castShadow>
            {building.archetype === 'halo-tower' ? (
              <cylinderGeometry args={[building.width * 0.35, building.width * 0.35, 0.07, 8]} />
            ) : (
              <boxGeometry
                args={[
                  building.width * (crownHeight > 0 ? 0.44 : upperTierHeight > 0 ? 0.74 : 0.96),
                  0.07,
                  building.depth * (crownHeight > 0 ? 0.44 : upperTierHeight > 0 ? 0.74 : 0.96),
                ]}
              />
            )}
            <meshStandardMaterial color={studioAccent} roughness={0.38} metalness={0.12} />
          </mesh>

          {/* Machined Graphite Spires + Signal Accent Tip Beads (shared unit geometries) */}
          {antennaOffsets.map(([ax, az, aHeight], idx) => (
            <group key={idx} position={[ax, totalTopY, az]}>
              <mesh
                position={[0, aHeight / 2, 0]}
                scale={[0.06, aHeight, 0.06]}
                geometry={SHARED_GEOMETRIES.unitCylinder6}
                material={SHARED_STUDIO_MATERIALS.graphite}
                castShadow={quality.shadowsEnabled}
              />
              <mesh
                position={[0, aHeight + 0.06, 0]}
                scale={[0.085, 0.085, 0.085]}
                geometry={SHARED_GEOMETRIES.unitSphere}
                castShadow={quality.shadowsEnabled}
              >
                <meshStandardMaterial
                  color={idx === 0 ? studioAccent : graphiteTint}
                  roughness={0.32}
                  metalness={0.15}
                />
              </mesh>
            </group>
          ))}

          {/* Precision Indicator Rings on Spires (for repos with > 10 stars) */}
          {ringIndices.length > 0 && (
            <group ref={ringsGroupRef} position={[0, totalTopY + 0.62, 0]}>
              {ringIndices.map((idx) => (
                <mesh key={idx} position={[0, idx * 0.36, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <torusGeometry args={[0.5 + idx * 0.17, 0.028, 12, 48]} />
                  <meshStandardMaterial
                    color={idx === 0 ? studioAccent : idx % 2 === 1 ? graphiteTint : aluTint}
                    metalness={idx === 0 ? 0.15 : 0.72}
                    roughness={0.32}
                  />
                </mesh>
              ))}
            </group>
          )}

          {/* Crisp Dieter Rams Studio Instrument Tooltip on Hover */}
          {hovered && !hideTooltips && (
            <Html
              position={[0, totalTopY + 1.85 + ringIndices.length * 0.34, 0]}
              center
              distanceFactor={23}
              style={{ pointerEvents: 'none' }}
            >
              <div className="whitespace-nowrap rounded-lg border border-zinc-900/15 bg-white/92 px-3 py-2 text-zinc-900 shadow-[0_12px_30px_rgba(15,23,42,0.14)] backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: studioAccent }}
                  />
                  <span className="font-mono-tech text-xs font-bold tracking-tight text-zinc-900">
                    {building.repo.name}
                  </span>
                  <span className="font-mono-tech rounded border border-zinc-900/10 bg-zinc-100 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-zinc-600">
                    {ARCHETYPE_LABELS[building.archetype]}
                  </span>
                </div>
                <div className="font-mono-tech mt-1 flex items-center gap-3 text-[11px] tabular-nums text-zinc-600">
                  <span className="font-semibold text-[#FF4D00]">
                    ★ {formatCompactNumber(building.repo.stargazers_count)}
                  </span>
                  <span>{building.repo.language ?? 'Multi'}</span>
                  <span className="text-zinc-400">CLICK → INSPECT</span>
                </div>
              </div>
            </Html>
          )}
        </group>
      </group>
    );
  }

  // === DARK CYBER / MARS / MATRIX MODES (Preserved) ===
  return (
    <group ref={rootRef} position={[building.x, 0, building.z]}>
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[building.width + 0.46, building.depth + 0.46]} />
        <meshBasicMaterial
          color={neonColor}
          transparent
          opacity={isDimmed ? 0.04 : isSelected ? 0.38 : hovered ? 0.24 : 0.09}
        />
      </mesh>

      <mesh ref={spawnPulseRef} position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[building.width * 0.54, building.width * 0.64, 40]} />
        <meshBasicMaterial
          ref={spawnPulseMatRef}
          color={neonColor}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {(hovered || isSelected) && (
        <mesh ref={selectRingRef} position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry
            args={[
              Math.max(building.width, building.depth) * 0.74,
              Math.max(building.width, building.depth) * 0.81,
              48,
            ]}
          />
          <meshStandardMaterial
            color={isSelected ? '#ffffff' : neonColor}
            emissive={isSelected ? '#ffffff' : neonColor}
            emissiveIntensity={2.2}
            transparent
            opacity={0.95}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      )}

      <group
        ref={riseGroupRef}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <mesh position={[0, 0.16, 0]}>
          <boxGeometry args={[building.width + 0.22, 0.32, building.depth + 0.22]} />
          <meshStandardMaterial
            color="#070c17"
            metalness={0.88}
            roughness={0.22}
            wireframe={isMatrix}
          />
        </mesh>

        {building.archetype === 'halo-tower' ? (
          <mesh position={[0, building.height / 2, 0]}>
            <cylinderGeometry
              args={[building.width * 0.47, building.width * 0.54, building.height, 8]}
            />
            <meshStandardMaterial
              ref={mainBodyMatRef}
              color={bodyColor}
              map={isMatrix ? null : darkFacadeTex.map}
              emissive={isMatrix ? '#00ff88' : '#ffffff'}
              emissiveMap={isMatrix ? null : darkFacadeTex.emissiveMap}
              emissiveIntensity={0.72}
              metalness={0.86}
              roughness={0.18}
              transparent={isMatrix}
              opacity={isMatrix ? 0.5 : 1}
            />
          </mesh>
        ) : building.archetype === 'glass-monolith' ? (
          <group>
            <mesh position={[0, building.height / 2, 0]}>
              <boxGeometry args={[building.width, building.height, building.depth * 0.78]} />
              <meshStandardMaterial
                ref={mainBodyMatRef}
                color={bodyColor}
                map={isMatrix ? null : darkFacadeTex.map}
                emissive={isMatrix ? '#00ff88' : '#ffffff'}
                emissiveMap={isMatrix ? null : darkFacadeTex.emissiveMap}
                emissiveIntensity={0.76}
                metalness={0.92}
                roughness={0.12}
                transparent={isMatrix}
                opacity={isMatrix ? 0.48 : 1}
              />
            </mesh>
            <mesh position={[building.width * 0.18, building.height * 0.38, building.depth * 0.18]}>
              <boxGeometry
                args={[building.width * 0.58, building.height * 0.76, building.depth * 0.44]}
              />
              <meshStandardMaterial
                color={bodyColor}
                map={isMatrix ? null : darkFacadeTex.map}
                emissive={isMatrix ? '#00ff88' : '#ffffff'}
                emissiveMap={isMatrix ? null : darkFacadeTex.emissiveMap}
                emissiveIntensity={isDimmed ? 0.2 : 0.65}
                metalness={0.92}
                roughness={0.14}
                wireframe={isMatrix}
              />
            </mesh>
          </group>
        ) : (
          <mesh position={[0, building.height / 2, 0]}>
            <boxGeometry args={[building.width, building.height, building.depth]} />
            <meshStandardMaterial
              ref={mainBodyMatRef}
              color={bodyColor}
              map={isMatrix ? null : darkFacadeTex.map}
              emissive={isMatrix ? '#00ff88' : '#ffffff'}
              emissiveMap={isMatrix ? null : darkFacadeTex.emissiveMap}
              emissiveIntensity={0.72}
              metalness={building.archetype === 'datacenter' ? 0.76 : 0.88}
              roughness={building.archetype === 'datacenter' ? 0.28 : 0.16}
              transparent={isMatrix}
              opacity={isMatrix ? 0.48 : 1}
            />
          </mesh>
        )}

        {isMatrix && (
          <mesh position={[0, building.height / 2, 0]}>
            {building.archetype === 'halo-tower' ? (
              <cylinderGeometry
                args={[building.width * 0.48, building.width * 0.55, building.height + 0.02, 8]}
              />
            ) : (
              <boxGeometry
                args={[building.width + 0.03, building.height + 0.03, building.depth + 0.03]}
              />
            )}
            <meshStandardMaterial
              color="#00ff88"
              emissive="#00ff88"
              emissiveIntensity={isDimmed ? 0.35 : 1.55}
              wireframe
              toneMapped={false}
            />
          </mesh>
        )}

        {building.archetype === 'datacenter' &&
          !isMatrix &&
          serverBayHeights.map((bayY, idx) => (
            <mesh key={idx} position={[0, bayY, 0]}>
              <boxGeometry args={[building.width + 0.06, 0.065, building.depth + 0.06]} />
              <meshStandardMaterial
                ref={idx === 0 ? serverBayMatRef : undefined}
                color={neonColor}
                emissive={neonColor}
                emissiveIntensity={isDimmed ? 0.35 : 1.55}
                toneMapped={false}
              />
            </mesh>
          ))}

        {!isMatrix && building.archetype !== 'halo-tower' && (
          <>
            <mesh position={[halfW + 0.012, building.height / 2, halfD + 0.012]}>
              <boxGeometry args={[0.042, building.height, 0.042]} />
              <meshStandardMaterial
                ref={neonEdgeMatRef}
                color={rimAccent}
                emissive={rimAccent}
                emissiveIntensity={edgeGlowIntensity}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[-halfW - 0.012, building.height / 2, -halfD - 0.012]}>
              <boxGeometry args={[0.042, building.height, 0.042]} />
              <meshStandardMaterial
                color={rimAccent}
                emissive={rimAccent}
                emissiveIntensity={edgeGlowIntensity}
                toneMapped={false}
              />
            </mesh>
          </>
        )}

        {building.hasDataStreams && (
          <>
            <mesh ref={streamARef} position={[halfW + 0.055, 1, -halfD - 0.02]}>
              <boxGeometry args={[0.055, 1.15, 0.055]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive={neonColor}
                emissiveIntensity={2.8}
                toneMapped={false}
              />
            </mesh>
            <mesh ref={streamBRef} position={[-halfW - 0.055, 1, halfD + 0.02]}>
              <boxGeometry args={[0.055, 0.85, 0.055]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive={neonColor}
                emissiveIntensity={2.4}
                toneMapped={false}
              />
            </mesh>
          </>
        )}

        {upperTierHeight > 0 && (
          <mesh position={[0, building.height + upperTierHeight / 2, 0]}>
            {building.archetype === 'halo-tower' ? (
              <cylinderGeometry
                args={[building.width * 0.34, building.width * 0.42, upperTierHeight, 8]}
              />
            ) : (
              <boxGeometry
                args={[building.width * 0.72, upperTierHeight, building.depth * 0.72]}
              />
            )}
            <meshStandardMaterial
              color={bodyColor}
              map={isMatrix ? null : darkFacadeTex.map}
              emissive={isMatrix ? '#00ff88' : '#ffffff'}
              emissiveMap={isMatrix ? null : darkFacadeTex.emissiveMap}
              emissiveIntensity={isDimmed ? 0.2 : 0.7}
              metalness={0.9}
              roughness={0.16}
              wireframe={isMatrix}
            />
          </mesh>
        )}

        {crownHeight > 0 && (
          <mesh position={[0, building.height + upperTierHeight + crownHeight / 2, 0]}>
            <boxGeometry args={[building.width * 0.42, crownHeight, building.depth * 0.42]} />
            <meshStandardMaterial
              color={bodyColor}
              emissive={neonColor}
              emissiveIntensity={isDimmed ? 0.15 : 0.5}
              metalness={0.92}
              roughness={0.14}
              wireframe={isMatrix}
            />
          </mesh>
        )}

        <mesh position={[0, totalTopY + 0.035, 0]}>
          {building.archetype === 'halo-tower' ? (
            <cylinderGeometry
              args={[building.width * 0.36, building.width * 0.36, 0.07, 8]}
            />
          ) : (
            <boxGeometry
              args={[
                building.width * (crownHeight > 0 ? 0.45 : upperTierHeight > 0 ? 0.74 : 0.96),
                0.065,
                building.depth * (crownHeight > 0 ? 0.45 : upperTierHeight > 0 ? 0.74 : 0.96),
              ]}
            />
          )}
          <meshStandardMaterial
            color={neonColor}
            emissive={neonColor}
            emissiveIntensity={isDimmed ? 0.4 : isSelected ? 2.8 : 1.95}
            toneMapped={false}
          />
        </mesh>

        {antennaOffsets.map(([ax, az, aHeight], idx) => (
          <group key={idx} position={[ax, totalTopY, az]}>
            <mesh position={[0, aHeight / 2, 0]}>
              <cylinderGeometry args={[0.018, 0.044, aHeight, 8]} />
              <meshStandardMaterial
                color="#94a3b8"
                emissive={neonColor}
                emissiveIntensity={isDimmed ? 0.3 : 1.4}
                metalness={0.9}
                roughness={0.2}
                wireframe={isMatrix}
              />
            </mesh>
            <mesh position={[0, aHeight + 0.06, 0]}>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive={isSelected ? '#ffffff' : neonColor}
                emissiveIntensity={isDimmed ? 0.4 : 2.9}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}

        {ringIndices.length > 0 && (
          <group ref={ringsGroupRef} position={[0, totalTopY + 0.65, 0]}>
            {ringIndices.map((idx) => (
              <mesh key={idx} position={[0, idx * 0.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.52 + idx * 0.18, 0.024, 12, 48]} />
                <meshStandardMaterial
                  color={idx % 2 === 0 ? neonColor : isMatrix ? '#34d399' : '#f8fafc'}
                  emissive={idx % 2 === 0 ? neonColor : isMatrix ? '#34d399' : '#e2e8f0'}
                  emissiveIntensity={isDimmed ? 0.4 : 2.25}
                  transparent
                  opacity={0.92}
                  toneMapped={false}
                />
              </mesh>
            ))}
          </group>
        )}

        {hovered && !hideTooltips && (
          <Html
            position={[0, totalTopY + 1.85 + ringIndices.length * 0.34, 0]}
            center
            distanceFactor={23}
            style={{ pointerEvents: 'none' }}
          >
            <div className="whitespace-nowrap rounded-xl border border-white/15 bg-black/75 px-3.5 py-2 shadow-[0_12px_36px_rgba(0,0,0,0.75)] backdrop-blur-xl">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: neonColor,
                    boxShadow: `0 0 10px ${neonColor}`,
                  }}
                />
                <span className="font-mono-tech text-xs font-semibold tracking-tight text-white">
                  {building.repo.name}
                </span>
                <span className="font-mono-tech rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[9px] tracking-widest text-zinc-400">
                  {ARCHETYPE_LABELS[building.archetype]}
                </span>
              </div>
              <div className="font-mono-tech mt-1 flex items-center gap-3 text-[11px] tabular-nums text-zinc-300">
                <span className="text-amber-300">
                  ★ {formatCompactNumber(building.repo.stargazers_count)}
                </span>
                <span className="text-zinc-400">{building.repo.language ?? 'Multi'}</span>
                <span className="text-zinc-500">Click → Focus</span>
              </div>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
