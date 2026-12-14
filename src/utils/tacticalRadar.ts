/**
 * Zero-re-render shared telemetry store for TACTICAL CAD mode.
 * Mutated inside Three.js useFrame loops and sampled smoothly by buildings & the HUD telemetry ticker.
 */
export const tacticalRadarState = {
  /** Current sweep heading in radians [0, 2π) */
  angle: 0,
  /** Angular sweep speed in rad/s */
  speed: 0.72,
  /** Live camera telemetry coordinates updated in CameraController */
  cameraX: 21,
  cameraY: 15.5,
  cameraZ: 24,
  azimuthDeg: 45,
  elevationDeg: 28,
  distance: 35.4,
};

/**
 * Computes radar illumination pulse [0..1] for a world coordinate (x, z)
 * as the rotating sweep beam passes over it.
 */
export function getRadarPingBoost(x: number, z: number): number {
  const twoPi = Math.PI * 2;
  // Angle of building in [0, 2π)
  let bAngle = Math.atan2(z, x);
  if (bAngle < 0) bAngle += twoPi;

  // Sweep beam travels clockwise or counterclockwise along +angle
  const sweep = ((tacticalRadarState.angle % twoPi) + twoPi) % twoPi;
  let lag = sweep - bAngle;
  if (lag < 0) lag += twoPi;

  // Sharp flash at leading edge (lag ~ 0), smooth exponential persistence trail over ~0.68 rad
  const trailSpan = 0.68;
  if (lag > trailSpan) return 0;
  const normalized = 1 - lag / trailSpan;
  return normalized * normalized * normalized;
}
