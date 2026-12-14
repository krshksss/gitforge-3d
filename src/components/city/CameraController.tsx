import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import type { AppExperienceMode, BuildingLayoutItem } from '../../types/github';
import { ARENA_PLATFORM_OFFSET } from '../../utils/battle';
import { tacticalRadarState } from '../../utils/tacticalRadar';

export type BattleCameraPhase = 'setup' | 'intro' | 'verdict' | 'overview';

interface CameraControllerProps {
  experience: AppExperienceMode;
  mode: 'landing' | 'city';
  generationId: number;
  selectedBuilding: BuildingLayoutItem | null;
  autopilot: boolean;
  resetTrigger: number;
  battlePhase: BattleCameraPhase;
  battleWinner: 'p1' | 'p2' | 'draw' | null;
  battleWinnerHeight: number;
  onUserInteract?: () => void;
}

const OVERVIEW_POS = new THREE.Vector3(21, 15.5, 24);
const OVERVIEW_TARGET = new THREE.Vector3(0, 2.8, 0);
const BATTLE_OVERVIEW_POS = new THREE.Vector3(0, 21.5, 42);
const BATTLE_OVERVIEW_TARGET = new THREE.Vector3(0, 3.0, 0);

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function CameraController({
  experience,
  mode,
  generationId,
  selectedBuilding,
  autopilot,
  resetTrigger,
  battlePhase,
  battleWinner,
  battleWinnerHeight,
  onUserInteract,
}: CameraControllerProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const diveProgressRef = useRef(1);
  const isDivingRef = useRef(false);
  const resetAnimRef = useRef(false);
  const userDraggingRef = useRef(false);

  // Smooth quadratic Bezier arc flight state (used for building focus AND battle winner zoom!)
  const arcActiveRef = useRef(false);
  const arcProgressRef = useRef(0);
  const arcStartPos = useRef(new THREE.Vector3());
  const arcControlPos = useRef(new THREE.Vector3());
  const arcEndPos = useRef(new THREE.Vector3());
  const arcStartTarget = useRef(new THREE.Vector3());
  const arcEndTarget = useRef(new THREE.Vector3());

  const focusOrbitAngleRef = useRef(0);
  const winnerOrbitAngleRef = useRef(0.55);
  const autopilotAngleRef = useRef(Math.atan2(OVERVIEW_POS.z, OVERVIEW_POS.x));

  const diveStartPos = useRef(new THREE.Vector3(5, 50, 48));
  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());
  const bezierTemp = useRef(new THREE.Vector3());

  // Solo dive-in OR Battle wide establishing dive on new generation
  useEffect(() => {
    if (experience === 'solo' && mode === 'city' && generationId > 0) {
      diveStartPos.current.set(5, 50, 48);
      camera.position.copy(diveStartPos.current);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 0.5, 0);
        controlsRef.current.update();
      }
      diveProgressRef.current = 0;
      isDivingRef.current = true;
      arcActiveRef.current = false;
      resetAnimRef.current = false;
    } else if (experience === 'battle' && battlePhase === 'intro' && generationId > 0) {
      diveStartPos.current.set(0, 46, 62);
      camera.position.copy(diveStartPos.current);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 1.5, 0);
        controlsRef.current.update();
      }
      diveProgressRef.current = 0;
      isDivingRef.current = true;
      arcActiveRef.current = false;
      resetAnimRef.current = false;
    }
  }, [experience, mode, battlePhase, generationId, camera]);

  // Smooth Bezier swoop onto the Winner's platform when duel verdict triggers!
  useEffect(() => {
    if (experience !== 'battle' || battlePhase !== 'verdict' || !battleWinner || selectedBuilding) {
      return;
    }

    isDivingRef.current = false;
    resetAnimRef.current = false;

    const winnerX =
      battleWinner === 'p1'
        ? -ARENA_PLATFORM_OFFSET
        : battleWinner === 'p2'
          ? ARENA_PLATFORM_OFFSET
          : 0;
    const entryAngle = battleWinner === 'p1' ? 0.92 : Math.PI - 0.92;
    winnerOrbitAngleRef.current = entryAngle;

    const dist = battleWinner === 'draw' ? 38 : 22.5;
    const targetY = Math.max(5.0, battleWinnerHeight * 0.52);

    arcStartPos.current.copy(camera.position);
    arcEndPos.current.set(
      winnerX + Math.cos(entryAngle) * dist,
      Math.max(12.5, battleWinnerHeight * 0.8 + 4.5),
      Math.sin(entryAngle) * dist
    );
    arcControlPos.current
      .addVectors(arcStartPos.current, arcEndPos.current)
      .multiplyScalar(0.5);
    arcControlPos.current.y += 7.5;

    if (controlsRef.current) {
      arcStartTarget.current.copy(controlsRef.current.target);
    } else {
      arcStartTarget.current.copy(BATTLE_OVERVIEW_TARGET);
    }
    arcEndTarget.current.set(winnerX, targetY, 0);

    arcProgressRef.current = 0;
    arcActiveRef.current = true;
  }, [experience, battlePhase, battleWinner, battleWinnerHeight, selectedBuilding, camera]);

  // Bezier arc flight when clicking a specific building
  useEffect(() => {
    if (!selectedBuilding) {
      if (experience === 'solo') arcActiveRef.current = false;
      return;
    }

    isDivingRef.current = false;
    resetAnimRef.current = false;

    const currentAngle = Math.atan2(
      camera.position.z - selectedBuilding.z,
      camera.position.x - selectedBuilding.x
    );
    const entryAngle = currentAngle + 0.42;
    focusOrbitAngleRef.current = entryAngle;

    const orbitDist = Math.max(7.6, selectedBuilding.height * 0.72 + 4.8);
    const targetY = selectedBuilding.height * 0.56 + 0.6;
    const camY = Math.max(4.8, selectedBuilding.height * 0.85 + 2.5);

    arcStartPos.current.copy(camera.position);
    arcEndPos.current.set(
      selectedBuilding.x + Math.cos(entryAngle) * orbitDist,
      camY,
      selectedBuilding.z + Math.sin(entryAngle) * orbitDist
    );

    arcControlPos.current
      .addVectors(arcStartPos.current, arcEndPos.current)
      .multiplyScalar(0.5);
    const dist = arcStartPos.current.distanceTo(arcEndPos.current);
    arcControlPos.current.y += Math.min(9.5, Math.max(2.5, dist * 0.24));

    if (controlsRef.current) {
      arcStartTarget.current.copy(controlsRef.current.target);
    } else {
      arcStartTarget.current.copy(OVERVIEW_TARGET);
    }
    arcEndTarget.current.set(selectedBuilding.x, targetY, selectedBuilding.z);

    arcProgressRef.current = 0;
    arcActiveRef.current = true;
  }, [selectedBuilding, experience, camera]);

  useEffect(() => {
    if (autopilot) {
      autopilotAngleRef.current = Math.atan2(camera.position.z, camera.position.x);
      isDivingRef.current = false;
      arcActiveRef.current = false;
      resetAnimRef.current = false;
    }
  }, [autopilot, camera]);

  useEffect(() => {
    if (resetTrigger > 0) {
      isDivingRef.current = false;
      arcActiveRef.current = false;
      resetAnimRef.current = true;
    }
  }, [resetTrigger]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const controls = controlsRef.current;

    // Publish live camera coordinates to zero-re-render telemetry ref for TACTICAL CAD HUD
    tacticalRadarState.cameraX = camera.position.x;
    tacticalRadarState.cameraY = camera.position.y;
    tacticalRadarState.cameraZ = camera.position.z;
    const horizDist = Math.hypot(camera.position.x, camera.position.z);
    const fullDist = camera.position.length();
    let azim = (Math.atan2(camera.position.z, camera.position.x) * 180) / Math.PI;
    if (azim < 0) azim += 360;
    tacticalRadarState.azimuthDeg = azim;
    tacticalRadarState.elevationDeg = (Math.atan2(camera.position.y, Math.max(0.001, horizDist)) * 180) / Math.PI;
    tacticalRadarState.distance = fullDist;

    if (!controls) return;

    // 1. Landing OR Battle setup ambient orbit
    if (
      (experience === 'solo' && mode === 'landing') ||
      (experience === 'battle' && battlePhase === 'setup')
    ) {
      const t = clock.getElapsedTime();
      const angle = t * 0.11;
      const r = experience === 'battle' ? 44 : 34;
      const h = experience === 'battle' ? 22 : 22;
      desiredPos.current.set(
        Math.cos(angle) * r,
        h + Math.sin(t * 0.3) * 2.2,
        Math.sin(angle) * r
      );
      camera.position.lerp(desiredPos.current, Math.min(1, dt * 2.4));
      controls.target.lerp(OVERVIEW_TARGET, Math.min(1, dt * 2.8));
      controls.update();
      return;
    }

    // 2. Plunge dive on world / duel generation
    if (isDivingRef.current) {
      const targetPos = experience === 'battle' ? BATTLE_OVERVIEW_POS : OVERVIEW_POS;
      const targetLook = experience === 'battle' ? BATTLE_OVERVIEW_TARGET : OVERVIEW_TARGET;
      diveProgressRef.current = Math.min(1, diveProgressRef.current + dt / 2.2);
      const p = diveProgressRef.current;
      const ease = 1 - Math.pow(1 - p, 4);
      camera.position.lerpVectors(diveStartPos.current, targetPos, ease);
      controls.target.lerp(targetLook, Math.min(1, dt * 5));
      controls.update();
      if (p >= 1) isDivingRef.current = false;
      return;
    }

    // 3. Sweeping Quadratic Bezier Arc Flight (building click OR winner focus)
    if (arcActiveRef.current && !userDraggingRef.current) {
      const duration = selectedBuilding ? 1.3 : 1.65;
      arcProgressRef.current = Math.min(1, arcProgressRef.current + dt / duration);
      const u = easeInOutCubic(arcProgressRef.current);
      const inv = 1 - u;

      bezierTemp.current.set(
        inv * inv * arcStartPos.current.x +
          2 * inv * u * arcControlPos.current.x +
          u * u * arcEndPos.current.x,
        inv * inv * arcStartPos.current.y +
          2 * inv * u * arcControlPos.current.y +
          u * u * arcEndPos.current.y,
        inv * inv * arcStartPos.current.z +
          2 * inv * u * arcControlPos.current.z +
          u * u * arcEndPos.current.z
      );

      camera.position.lerp(bezierTemp.current, Math.min(1, dt * 9));
      desiredTarget.current.lerpVectors(arcStartTarget.current, arcEndTarget.current, u);
      controls.target.lerp(desiredTarget.current, Math.min(1, dt * 9));
      controls.update();

      if (arcProgressRef.current >= 1) {
        arcActiveRef.current = false;
      }
      return;
    }

    // 4. Gentle orbit around selected building
    if (selectedBuilding && !userDraggingRef.current) {
      focusOrbitAngleRef.current += dt * 0.24;
      const orbitDist = Math.max(7.6, selectedBuilding.height * 0.72 + 4.8);
      const targetY = selectedBuilding.height * 0.56 + 0.6;
      const camY = Math.max(4.8, selectedBuilding.height * 0.85 + 2.5);

      desiredPos.current.set(
        selectedBuilding.x + Math.cos(focusOrbitAngleRef.current) * orbitDist,
        camY,
        selectedBuilding.z + Math.sin(focusOrbitAngleRef.current) * orbitDist
      );
      desiredTarget.current.set(selectedBuilding.x, targetY, selectedBuilding.z);

      camera.position.lerp(desiredPos.current, Math.min(1, dt * 2.8));
      controls.target.lerp(desiredTarget.current, Math.min(1, dt * 3.8));
      controls.update();
      return;
    }

    // 5. Cinema Autopilot Mode (works in both Solo & VS Battle!)
    if (autopilot && !userDraggingRef.current) {
      const t = clock.getElapsedTime();
      autopilotAngleRef.current += dt * 0.15;
      const baseR = experience === 'battle' ? 43 : 27.5;
      const radius = baseR + Math.sin(t * 0.22) * 4.5;
      const height = (experience === 'battle' ? 18.5 : 13.5) + Math.sin(t * 0.31) * 4.0;

      desiredPos.current.set(
        Math.cos(autopilotAngleRef.current) * radius,
        height,
        Math.sin(autopilotAngleRef.current) * radius
      );
      desiredTarget.current.set(
        Math.sin(t * 0.19) * 1.4,
        3.2 + Math.cos(t * 0.24) * 0.7,
        Math.cos(t * 0.19) * 1.4
      );

      camera.position.lerp(desiredPos.current, Math.min(1, dt * 1.8));
      controls.target.lerp(desiredTarget.current, Math.min(1, dt * 2.2));
      controls.update();
      return;
    }

    // 6. Smooth glide back to panoramic overview (Solo or Full Battle Arena)
    if (resetAnimRef.current && !userDraggingRef.current) {
      const targetPos = experience === 'battle' ? BATTLE_OVERVIEW_POS : OVERVIEW_POS;
      const targetLook = experience === 'battle' ? BATTLE_OVERVIEW_TARGET : OVERVIEW_TARGET;
      camera.position.lerp(targetPos, Math.min(1, dt * 3.6));
      controls.target.lerp(targetLook, Math.min(1, dt * 4.0));
      controls.update();
      if (camera.position.distanceTo(targetPos) < 0.25) {
        resetAnimRef.current = false;
      }
      return;
    }

    // 7. Battle verdict gentle hero showcase orbit around Winner platform
    if (
      experience === 'battle' &&
      battlePhase === 'verdict' &&
      battleWinner &&
      !userDraggingRef.current
    ) {
      winnerOrbitAngleRef.current += dt * 0.14;
      const winnerX =
        battleWinner === 'p1'
          ? -ARENA_PLATFORM_OFFSET
          : battleWinner === 'p2'
            ? ARENA_PLATFORM_OFFSET
            : 0;
      const dist = battleWinner === 'draw' ? 38 : 22.5;
      const targetY = Math.max(5.0, battleWinnerHeight * 0.52);

      desiredPos.current.set(
        winnerX + Math.cos(winnerOrbitAngleRef.current) * dist,
        Math.max(12.5, battleWinnerHeight * 0.8 + 4.5),
        Math.sin(winnerOrbitAngleRef.current) * dist
      );
      desiredTarget.current.set(winnerX, targetY, 0);

      camera.position.lerp(desiredPos.current, Math.min(1, dt * 2.2));
      controls.target.lerp(desiredTarget.current, Math.min(1, dt * 2.8));
      controls.update();
      return;
    }

    controls.update();
  });

  const interactiveEnabled =
    (experience === 'solo' && mode === 'city') ||
    (experience === 'battle' && battlePhase !== 'setup');

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={interactiveEnabled}
      enableDamping
      dampingFactor={0.04}
      rotateSpeed={0.62}
      zoomSpeed={0.8}
      panSpeed={0.65}
      minDistance={5.5}
      maxDistance={85}
      maxPolarAngle={Math.PI / 2 - 0.04}
      onStart={() => {
        userDraggingRef.current = true;
        isDivingRef.current = false;
        arcActiveRef.current = false;
        resetAnimRef.current = false;
        if (onUserInteract) {
          onUserInteract();
        }
      }}
      onEnd={() => {
        userDraggingRef.current = false;
      }}
    />
  );
}
