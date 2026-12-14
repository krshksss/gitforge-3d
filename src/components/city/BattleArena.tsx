import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Grid, Html, MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import type { AtmosphereMode, BattleResult, BuildingLayoutItem } from '../../types/github';
import { ARENA_PLATFORM_OFFSET } from '../../utils/battle';
import { tacticalRadarState } from '../../utils/tacticalRadar';

interface BattleArenaProps {
  atmosphere: AtmosphereMode;
  battle: BattleResult | null;
  showVerdict: boolean;
  hideTooltips: boolean;
}

const STREAM_PARTICLES = 128;

interface StreamSeed {
  phase: number;
  speed: number;
  zOffset: number;
  arcHeight: number;
  lane: number;
  scale: number;
}

/**
 * 3D Golden Holographic WINNER Crown floating above the champion's tallest skyscraper
 */
function WinnerCrown({
  building,
  winnerLogin,
  winnerColor,
  hideTooltips,
}: {
  building: BuildingLayoutItem;
  winnerLogin: string;
  winnerColor: string;
  hideTooltips: boolean;
}) {
  const crownGroupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const scaleRef = useRef(0.01);

  const upperTierHeight =
    building.archetype === 'spire'
      ? building.height * 0.28
      : building.archetype === 'halo-tower'
        ? building.height * 0.18
        : building.tierCount >= 2
          ? building.height * 0.16
          : 0;
  const crownTierHeight =
    building.archetype === 'spire'
      ? building.height * 0.2
      : building.tierCount >= 3
        ? building.height * 0.12
        : 0;
  const baseTopY = building.height + upperTierHeight + crownTierHeight + 2.6 + building.ringCount * 0.34;

  const spikes = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2;
      return {
        x: Math.cos(a) * 0.92,
        z: Math.sin(a) * 0.92,
        angle: -a,
      };
    });
  }, []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    scaleRef.current = THREE.MathUtils.lerp(scaleRef.current, 1, Math.min(1, dt * 4.5));

    if (crownGroupRef.current) {
      crownGroupRef.current.scale.setScalar(scaleRef.current);
      crownGroupRef.current.rotation.y = t * 0.85;
      crownGroupRef.current.position.y = baseTopY + Math.sin(t * 2.1) * 0.32;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = -t * 1.1;
      outerRingRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 1.4) * 0.18;
    }
  });

  return (
    <group position={[building.x, 0, building.z]}>
      {/* Vertical holographic victory beam */}
      <mesh position={[0, baseTopY * 0.5 + 3, 0]}>
        <cylinderGeometry args={[0.18, 0.95, baseTopY + 6, 24, 1, true]} />
        <meshBasicMaterial
          color="#fbbf24"
          transparent
          opacity={0.09}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* Sculpted 3D Golden Neon Crown */}
      <group ref={crownGroupRef} position={[0, baseTopY, 0]}>
        {/* Crown base band */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.92, 0.075, 14, 48]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#fbbf24"
            emissiveIntensity={2.6}
            toneMapped={false}
          />
        </mesh>

        {/* 6 Crown Spires */}
        {spikes.map((sp, i) => (
          <group key={i} position={[sp.x, 0.45, sp.z]} rotation={[0, sp.angle, 0]}>
            <mesh>
              <coneGeometry args={[0.18, 0.95, 4]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive="#f59e0b"
                emissiveIntensity={2.4}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 0.56, 0]}>
              <octahedronGeometry args={[0.11, 0]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive={winnerColor}
                emissiveIntensity={3.0}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}

        {/* Orbiting victory halo */}
        <mesh ref={outerRingRef} position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.55, 0.025, 10, 64]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#fbbf24"
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>

        {/* Floating Holographic WINNER Crest */}
        {!hideTooltips && (
          <Html position={[0, 1.9, 0]} center distanceFactor={28} style={{ pointerEvents: 'none' }}>
            <div className="flex flex-col items-center">
              <div className="font-display flex items-center gap-2 whitespace-nowrap rounded-full border border-amber-300/70 bg-black/80 px-4 py-1.5 text-xs font-black tracking-[0.2em] text-amber-200 uppercase shadow-[0_0_32px_rgba(251,191,36,0.55)] backdrop-blur-xl">
                <span className="text-amber-300">👑</span>
                <span>WINNER</span>
              </div>
              <div className="font-mono-tech mt-1 rounded-md border border-white/15 bg-black/75 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
                @{winnerLogin}
              </div>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}

/**
 * Dual-Platform 3D VS BATTLE Arena with Energy Rift Bridge & Tug-of-War Particle Streams
 */
export function BattleArena({
  atmosphere,
  battle,
  showVerdict,
  hideTooltips,
}: BattleArenaProps) {
  const streamsRef = useRef<THREE.InstancedMesh>(null);
  const clashCoreRef = useRef<THREE.Mesh>(null);
  const clashRingRef = useRef<THREE.Mesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorTemp = useMemo(() => new THREE.Color(), []);

  const isStudio = atmosphere === 'studio-model';
  const isTactical = atmosphere === 'tactical-cad';
  const isMatrix = atmosphere === 'matrix-wireframe';
  const leftAccent = isStudio ? '#0055FF' : isTactical ? '#38BDF8' : isMatrix ? '#00ff88' : '#22d3ee';
  const rightAccent = isStudio ? '#FF4D00' : isTactical ? '#FFB000' : isMatrix ? '#34d399' : '#f97316';
  const rightHot = isStudio ? '#FF4D00' : isTactical ? '#FFB000' : isMatrix ? '#10b981' : '#ec4899';

  const leftColorObj = useMemo(() => new THREE.Color(leftAccent), [leftAccent]);
  const rightColorObj = useMemo(() => new THREE.Color(rightHot), [rightHot]);

  // Dominance (-1 = P1 pulls energy Left, +1 = P2 pulls energy Right)
  const dominance = battle?.dominance ?? 0;

  const streamSeeds = useMemo<StreamSeed[]>(() => {
    return Array.from({ length: STREAM_PARTICLES }, (_, i) => {
      const r1 = ((i * 7919 + 13) % 997) / 997;
      const r2 = ((i * 3571 + 41) % 997) / 997;
      const r3 = ((i * 6131 + 29) % 997) / 997;
      return {
        phase: r1,
        speed: 0.24 + r2 * 0.42,
        zOffset: (r3 - 0.5) * 6.4,
        arcHeight: 0.9 + r2 * 3.4,
        lane: i % 2 === 0 ? 1 : -1,
        scale: 0.08 + r1 * 0.1,
      };
    });
  }, []);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (isTactical) {
      tacticalRadarState.angle =
        (tacticalRadarState.angle + Math.min(delta, 0.05) * tacticalRadarState.speed) %
        (Math.PI * 2);
    }

    // Energy Clash Core shifts visibly toward the leader along the bridge
    const clashX = dominance * 4.2;
    if (clashCoreRef.current) {
      clashCoreRef.current.position.x = THREE.MathUtils.lerp(
        clashCoreRef.current.position.x,
        clashX,
        0.04
      );
      clashCoreRef.current.position.y = 2.0 + Math.sin(t * 2.2) * 0.25;
      clashCoreRef.current.rotation.y = t * 1.4;
      clashCoreRef.current.rotation.x = t * 0.7;
    }
    if (clashRingRef.current) {
      clashRingRef.current.position.x = clashCoreRef.current?.position.x ?? clashX;
      clashRingRef.current.position.y = 2.0 + Math.sin(t * 2.2) * 0.25;
      clashRingRef.current.rotation.z = -t * 1.3;
      clashRingRef.current.rotation.y = Math.sin(t * 0.9) * 0.4;
    }

    // Tug-of-war particle streams pulling energy across the rift toward the leader
    if (streamsRef.current) {
      // Direction bias: if P1 leads (dominance < 0), majority of streams flow Right->Left (-1);
      // if P2 leads (dominance > 0), majority flow Left->Right (+1)
      const leaderDir = dominance < -0.04 ? -1 : dominance > 0.04 ? 1 : 0;
      const flowSpeedBoost = 1 + Math.abs(dominance) * 1.15;

      for (let i = 0; i < STREAM_PARTICLES; i++) {
        const s = streamSeeds[i];
        // 80% of particles flow toward leader, 20% counter-pulse from challenger for visual tension
        const dir =
          leaderDir === 0
            ? s.lane
            : i % 5 === 0
              ? -leaderDir
              : leaderDir;

        const progress = (s.phase + t * s.speed * flowSpeedBoost) % 1;
        const span = 18.5; // spans from platform edge across bridge to opposing platform
        const x = dir === 1 ? -span / 2 + progress * span : span / 2 - progress * span;
        const arc = Math.sin(progress * Math.PI) * s.arcHeight;
        const y = 0.65 + arc + Math.sin(t * 3 + i) * 0.12;
        const z = s.zOffset * (0.45 + 0.55 * Math.sin(progress * Math.PI));

        dummy.position.set(x, y, z);
        // Stretch particle horizontally along energy stream trajectory
        const slope = Math.cos(progress * Math.PI) * 0.35 * dir;
        dummy.rotation.set(0, 0, slope);
        dummy.scale.set(s.scale * 4.8, s.scale * 0.72, s.scale * 0.72);
        dummy.updateMatrix();
        streamsRef.current.setMatrixAt(i, dummy.matrix);

        // Blend color from Cyan (left) to Magenta/Orange (right) based on X position
        const colorMix = THREE.MathUtils.clamp((x + span / 2) / span, 0, 1);
        colorTemp.copy(leftColorObj).lerp(rightColorObj, colorMix);
        streamsRef.current.setColorAt(i, colorTemp);
      }

      streamsRef.current.instanceMatrix.needsUpdate = true;
      if (streamsRef.current.instanceColor) {
        streamsRef.current.instanceColor.needsUpdate = true;
      }
    }
  });

  const winnerBuilding =
    battle && showVerdict
      ? battle.winner === 'p1'
        ? battle.p1Tallest
        : battle.winner === 'p2'
          ? battle.p2Tallest
          : battle.p1Tallest
      : null;

  const winnerLogin =
    battle?.winner === 'p2'
      ? battle.p2.user.login
      : battle?.p1.user.login ?? '';

  const winnerColor = battle?.winner === 'p2' ? rightAccent : leftAccent;

  return (
    <group>
      {/* Studio matte drafting floor OR Stealth Tactical black floor OR wet obsidian mirror floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, 0]} receiveShadow={isStudio}>
        <planeGeometry args={[200, 200]} />
        {isStudio ? (
          <meshStandardMaterial color="#DFE2E6" roughness={0.85} metalness={0.05} />
        ) : isTactical ? (
          <meshStandardMaterial color="#050608" roughness={0.95} metalness={0.05} />
        ) : (
          <MeshReflectorMaterial
            blur={[320, 100]}
            resolution={512}
            mixBlur={0.9}
            mixStrength={2.1}
            roughness={0.34}
            depthScale={0.7}
            minDepthThreshold={0.45}
            maxDepthThreshold={1.35}
            color={isMatrix ? '#011007' : '#040710'}
            metalness={0.86}
            mirror={0.64}
          />
        )}
      </mesh>

      {/* === LEFT PLATFORM: PLAYER 1 === */}
      <group position={[-ARENA_PLATFORM_OFFSET, 0, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow={isStudio} receiveShadow={isStudio}>
          <boxGeometry args={[20.5, 0.4, 20.5]} />
          <meshStandardMaterial
            color={isStudio ? '#F8F9FA' : isMatrix ? '#02170b' : '#070d1b'}
            metalness={isStudio ? 0.08 : 0.88}
            roughness={isStudio ? 0.55 : 0.22}
            wireframe={isMatrix}
          />
        </mesh>

        {/* Glowing HDR Cyan Perimeter Frame */}
        {[
          { pos: [0, 0.02, 10.25] as [number, number, number], size: [20.6, 0.08, 0.14] as [number, number, number] },
          { pos: [0, 0.02, -10.25] as [number, number, number], size: [20.6, 0.08, 0.14] as [number, number, number] },
          { pos: [-10.25, 0.02, 0] as [number, number, number], size: [0.14, 0.08, 20.6] as [number, number, number] },
          { pos: [10.25, 0.02, 0] as [number, number, number], size: [0.14, 0.08, 20.6] as [number, number, number] },
        ].map((edge, idx) => (
          <mesh key={idx} position={edge.pos}>
            <boxGeometry args={edge.size} />
            <meshStandardMaterial
              color={leftAccent}
              emissive={leftAccent}
              emissiveIntensity={2.1}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* Player 1 Platform Grid */}
        <Grid
          position={[0, 0.015, 0]}
          args={[19.8, 19.8]}
          cellSize={2.2}
          cellThickness={0.5}
          cellColor={isMatrix ? '#065f46' : '#0c4a6e'}
          sectionSize={6.6}
          sectionThickness={0.95}
          sectionColor={leftAccent}
          fadeDistance={48}
          fadeStrength={1.2}
        />

        {/* Subtle ground aura label on front rim */}
        {battle && !hideTooltips && (
          <Html position={[0, 0.5, 11.4]} center distanceFactor={36} style={{ pointerEvents: 'none' }}>
            <div className="font-mono-tech whitespace-nowrap rounded-lg border border-cyan-400/40 bg-black/75 px-3 py-1 text-[11px] font-bold tracking-wider text-cyan-200 backdrop-blur-md">
              P1 // @{battle.p1.user.login}
            </div>
          </Html>
        )}
      </group>

      {/* === RIGHT PLATFORM: PLAYER 2 === */}
      <group position={[ARENA_PLATFORM_OFFSET, 0, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow={isStudio} receiveShadow={isStudio}>
          <boxGeometry args={[20.5, 0.4, 20.5]} />
          <meshStandardMaterial
            color={isStudio ? '#ECEFF3' : isMatrix ? '#02170b' : '#14090e'}
            metalness={isStudio ? 0.14 : 0.88}
            roughness={isStudio ? 0.52 : 0.22}
            wireframe={isMatrix}
          />
        </mesh>

        {/* Glowing HDR Magenta/Orange Perimeter Frame */}
        {[
          { pos: [0, 0.02, 10.25] as [number, number, number], size: [20.6, 0.08, 0.14] as [number, number, number] },
          { pos: [0, 0.02, -10.25] as [number, number, number], size: [20.6, 0.08, 0.14] as [number, number, number] },
          { pos: [-10.25, 0.02, 0] as [number, number, number], size: [0.14, 0.08, 20.6] as [number, number, number] },
          { pos: [10.25, 0.02, 0] as [number, number, number], size: [0.14, 0.08, 20.6] as [number, number, number] },
        ].map((edge, idx) => (
          <mesh key={idx} position={edge.pos}>
            <boxGeometry args={edge.size} />
            <meshStandardMaterial
              color={rightAccent}
              emissive={rightHot}
              emissiveIntensity={2.1}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* Player 2 Platform Grid */}
        <Grid
          position={[0, 0.015, 0]}
          args={[19.8, 19.8]}
          cellSize={2.2}
          cellThickness={0.5}
          cellColor={isMatrix ? '#065f46' : '#7c2d12'}
          sectionSize={6.6}
          sectionThickness={0.95}
          sectionColor={rightAccent}
          fadeDistance={48}
          fadeStrength={1.2}
        />

        {battle && !hideTooltips && (
          <Html position={[0, 0.5, 11.4]} center distanceFactor={36} style={{ pointerEvents: 'none' }}>
            <div className="font-mono-tech whitespace-nowrap rounded-lg border border-orange-400/40 bg-black/75 px-3 py-1 text-[11px] font-bold tracking-wider text-orange-200 backdrop-blur-md">
              P2 // @{battle.p2.user.login}
            </div>
          </Html>
        )}
      </group>

      {/* === CENTRAL ENERGY RIFT & HOLOGRAPHIC BRIDGE === */}
      <group position={[0, 0, 0]}>
        {/* Rift chasm glow trench along Z */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.36, 0]}>
          <planeGeometry args={[1.4, 24]} />
          <meshStandardMaterial
            color={dominance <= 0 ? leftAccent : rightHot}
            emissive={dominance <= 0 ? leftAccent : rightHot}
            emissiveIntensity={1.65}
            transparent
            opacity={0.42}
            toneMapped={false}
          />
        </mesh>

        {/* Energy Bridge Deck spanning between the two platforms */}
        <mesh position={[0, -0.14, 0]} castShadow={isStudio} receiveShadow={isStudio}>
          <boxGeometry args={[12.6, 0.14, 4.4]} />
          <meshStandardMaterial
            color={isStudio ? '#B8C0C8' : '#070a14'}
            metalness={isStudio ? 0.65 : 0.92}
            roughness={isStudio ? 0.34 : 0.18}
            transparent={!isStudio}
            opacity={isStudio ? 1 : 0.86}
            wireframe={isMatrix}
          />
        </mesh>

        {/* Bridge Twin Neon Rails */}
        {[-2.15, 2.15].map((rz, idx) => (
          <group key={idx}>
            <mesh position={[-3.15, -0.02, rz]}>
              <boxGeometry args={[6.3, 0.08, 0.09]} />
              <meshStandardMaterial
                color={leftAccent}
                emissive={leftAccent}
                emissiveIntensity={2.2}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[3.15, -0.02, rz]}>
              <boxGeometry args={[6.3, 0.08, 0.09]} />
              <meshStandardMaterial
                color={rightAccent}
                emissive={rightHot}
                emissiveIntensity={2.2}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}

        {/* Central Dynamic Energy Clash Core */}
        <mesh ref={clashCoreRef} position={[0, 2.0, 0]}>
          <octahedronGeometry args={[0.7, 0]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive={dominance < -0.05 ? leftAccent : dominance > 0.05 ? rightAccent : '#e879f9'}
            emissiveIntensity={2.8}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={clashRingRef} position={[0, 2.0, 0]}>
          <torusGeometry args={[1.45, 0.035, 12, 48]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive={dominance < -0.05 ? leftAccent : dominance > 0.05 ? rightHot : '#a855f7'}
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>

        {/* Tug-of-War HDR Energy Particle Streams */}
        <instancedMesh ref={streamsRef} args={[undefined, undefined, STREAM_PARTICLES]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
      </group>

      {/* Holographic WINNER Crown hovering above the champion's tallest skyscraper */}
      {winnerBuilding && (
        <WinnerCrown
          building={winnerBuilding}
          winnerLogin={winnerLogin}
          winnerColor={winnerColor}
          hideTooltips={hideTooltips}
        />
      )}
    </group>
  );
}
