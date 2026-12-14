import { useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type {
  AppExperienceMode,
  AtmosphereMode,
  BattleResult,
  BuildingLayoutItem,
  QualityPreset,
} from '../types/github';
import { QUALITY_CONFIGS } from '../utils/qualityPresets';
import { disposeFacadeTextureCaches } from '../utils/windowTextures';
import { AtmosphereRig } from './city/AtmosphereRig';
import { CityGround } from './city/CityGround';
import { BuildingTower } from './city/BuildingTower';
import { DataDrones } from './city/DataDrones';
import { SpawnWave } from './city/SpawnWave';
import { CameraController, type BattleCameraPhase } from './city/CameraController';
import { PostEffects } from './city/PostEffects';
import { BattleArena } from './city/BattleArena';
import { CityDecorInstances } from './city/CityDecorInstances';

interface CitySceneProps {
  experience: AppExperienceMode;
  mode: 'landing' | 'city';
  buildings: BuildingLayoutItem[];
  battle: BattleResult | null;
  battlePhase: BattleCameraPhase;
  showBattleVerdict: boolean;
  atmosphere: AtmosphereMode;
  quality: QualityPreset;
  accentColor: string;
  activityScore: number;
  generationId: number;
  selectedBuilding: BuildingLayoutItem | null;
  autopilot: boolean;
  hideTooltips: boolean;
  resetTrigger: number;
  onSelectBuilding: (building: BuildingLayoutItem | null) => void;
  onUserCameraInteract: () => void;
  onCanvasReady: (canvas: HTMLCanvasElement) => void;
}

function LandingPreviewMonoliths({ atmosphere }: { atmosphere: AtmosphereMode }) {
  const towers = useMemo(
    () => [
      { x: -11.5, z: -9.5, h: 8.2, c: '#38bdf8', sc: '#0055FF' },
      { x: -5.5, z: -13.5, h: 12.2, c: '#a855f7', sc: '#FF4D00' },
      { x: 6.2, z: -12.2, h: 9.8, c: '#fbbf24', sc: '#F5B800' },
      { x: 12.5, z: -7.2, h: 6.8, c: '#a3e635', sc: '#1C1E21' },
      { x: -13.2, z: 6.4, h: 8.6, c: '#fb7185', sc: '#FF4D00' },
      { x: 11.0, z: 8.8, h: 11.0, c: '#22d3ee', sc: '#0055FF' },
      { x: -5.2, z: 12.2, h: 6.0, c: '#f97316', sc: '#F5B800' },
      { x: 4.5, z: 11.4, h: 7.8, c: '#38bdf8', sc: '#1C1E21' },
    ],
    []
  );

  const isStudio = atmosphere === 'studio-model';
  const isTactical = atmosphere === 'tactical-cad';
  const isMatrix = atmosphere === 'matrix-wireframe';

  return (
    <group>
      {towers.map((t, idx) => (
        <group key={idx} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.h / 2, 0]} castShadow={isStudio} receiveShadow={isStudio}>
            <boxGeometry args={[2.1, t.h, 2.1]} />
            {isStudio ? (
              <meshStandardMaterial
                color={idx % 3 === 0 ? '#B8C0C8' : '#F8F9FA'}
                metalness={idx % 3 === 0 ? 0.65 : 0.05}
                roughness={idx % 3 === 0 ? 0.34 : 0.52}
              />
            ) : isTactical ? (
              <meshStandardMaterial
                color="#070A10"
                emissive={idx < 3 ? '#FFB000' : '#38BDF8'}
                emissiveIntensity={0.45}
                wireframe
                toneMapped={false}
              />
            ) : (
              <meshStandardMaterial
                color={isMatrix ? '#02170b' : '#080e1d'}
                emissive={isMatrix ? '#00ff88' : t.c}
                emissiveIntensity={0.22}
                metalness={0.86}
                roughness={0.22}
                wireframe={isMatrix}
              />
            )}
          </mesh>
          <mesh position={[0, t.h + 0.05, 0]} castShadow={isStudio}>
            <boxGeometry args={[2.16, 0.08, 2.16]} />
            {isStudio ? (
              <meshStandardMaterial color={t.sc} roughness={0.38} metalness={0.12} />
            ) : isTactical ? (
              <meshStandardMaterial
                color={idx < 3 ? '#FFB000' : '#E2E8F0'}
                emissive={idx < 3 ? '#FFB000' : '#38BDF8'}
                emissiveIntensity={1.9}
                toneMapped={false}
              />
            ) : (
              <meshStandardMaterial
                color={isMatrix ? '#00ff88' : t.c}
                emissive={isMatrix ? '#00ff88' : t.c}
                emissiveIntensity={1.9}
                toneMapped={false}
              />
            )}
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function CityScene({
  experience,
  mode,
  buildings,
  battle,
  battlePhase,
  showBattleVerdict,
  atmosphere,
  quality,
  accentColor,
  activityScore,
  generationId,
  selectedBuilding,
  autopilot,
  hideTooltips,
  resetTrigger,
  onSelectBuilding,
  onUserCameraInteract,
  onCanvasReady,
}: CitySceneProps) {
  const qualityConfig = QUALITY_CONFIGS[quality];

  // Clean up cached CanvasTextures on scene unmount to prevent GPU VRAM leaks
  useEffect(() => {
    return () => {
      disposeFacadeTextureCaches();
    };
  }, []);
  const allBattleBuildings = useMemo(() => {
    if (!battle) return [];
    return [...battle.p1Buildings, ...battle.p2Buildings];
  }, [battle]);

  const winnerHeight = useMemo(() => {
    if (!battle) return 10;
    if (battle.winner === 'p1') return battle.p1Tallest?.height ?? 10;
    if (battle.winner === 'p2') return battle.p2Tallest?.height ?? 10;
    return Math.max(battle.p1Tallest?.height ?? 10, battle.p2Tallest?.height ?? 10);
  }, [battle]);

  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        shadows="soft"
        dpr={qualityConfig.dpr}
        camera={{ position: [0, 26, 36], fov: 44, near: 0.2, far: 280 }}
        gl={{
          antialias: true,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: atmosphere === 'studio-model' ? 1.0 : 1.06,
        }}
        onCreated={({ gl }) => {
          onCanvasReady(gl.domElement);
        }}
        onPointerMissed={() => {
          if (selectedBuilding) onSelectBuilding(null);
        }}
      >
        <AtmosphereRig atmosphere={atmosphere} quality={qualityConfig} />

        {experience === 'solo' ? (
          <>
            <CityGround
              atmosphere={atmosphere}
              accentColor={accentColor}
              quality={qualityConfig}
            />
            <CityDecorInstances
              atmosphere={atmosphere}
              buildings={mode === 'city' ? buildings : []}
              showContactShadows={!qualityConfig.shadowsEnabled}
            />
            {mode === 'landing' ? (
              <LandingPreviewMonoliths atmosphere={atmosphere} />
            ) : (
              <group>
                {buildings.map((building) => {
                  const isSelected = selectedBuilding?.repo.id === building.repo.id;
                  const isDimmed = Boolean(selectedBuilding) && !isSelected;
                  return (
                    <BuildingTower
                      key={`${generationId}-${building.repo.id}`}
                      building={building}
                      atmosphere={atmosphere}
                      quality={qualityConfig}
                      isSelected={isSelected}
                      isDimmed={isDimmed}
                      hideTooltips={hideTooltips}
                      generationId={generationId}
                      onSelect={(b) => onSelectBuilding(b)}
                    />
                  );
                })}
              </group>
            )}
            {qualityConfig.animateEffects && (
              <SpawnWave
                generationId={generationId}
                atmosphere={atmosphere}
                accentColor={accentColor}
              />
            )}
          </>
        ) : (
          <>
            <BattleArena
              atmosphere={atmosphere}
              battle={battle}
              showVerdict={showBattleVerdict}
              hideTooltips={hideTooltips}
            />
            {battle && (
              <group>
                {allBattleBuildings.map((building) => {
                  const isSelected =
                    selectedBuilding?.repo.id === building.repo.id &&
                    selectedBuilding?.faction === building.faction;
                  const isDimmed = selectedBuilding
                    ? !isSelected
                    : showBattleVerdict &&
                      battle.winner !== 'draw' &&
                      building.faction !== battle.winner;
                  return (
                    <BuildingTower
                      key={`${generationId}-${building.faction}-${building.repo.id}`}
                      building={building}
                      atmosphere={atmosphere}
                      quality={qualityConfig}
                      isSelected={isSelected}
                      isDimmed={isDimmed}
                      hideTooltips={hideTooltips}
                      generationId={generationId}
                      onSelect={(b) => onSelectBuilding(b)}
                    />
                  );
                })}
              </group>
            )}
          </>
        )}

        <DataDrones
          activityScore={
            experience === 'battle'
              ? 0.85
              : mode === 'landing'
                ? 0.52
                : activityScore
          }
          atmosphere={atmosphere}
          accentColor={
            experience === 'battle'
              ? battle?.winner === 'p2'
                ? '#f97316'
                : '#22d3ee'
              : accentColor
          }
          quality={qualityConfig}
        />

        <CameraController
          experience={experience}
          mode={mode}
          generationId={generationId}
          selectedBuilding={selectedBuilding}
          autopilot={autopilot}
          resetTrigger={resetTrigger}
          battlePhase={battlePhase}
          battleWinner={battle?.winner ?? null}
          battleWinnerHeight={winnerHeight}
          onUserInteract={onUserCameraInteract}
        />

        <PostEffects atmosphere={atmosphere} quality={qualityConfig} />
      </Canvas>
    </div>
  );
}
