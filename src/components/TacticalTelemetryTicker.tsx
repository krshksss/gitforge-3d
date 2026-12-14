import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Radar } from 'lucide-react';
import { tacticalRadarState } from '../utils/tacticalRadar';

interface TacticalTelemetryTickerProps {
  activeHandle?: string;
  towerCount?: number;
}

function fmtSigned(n: number): string {
  const s = n >= 0 ? '+' : '-';
  return `${s}${Math.abs(n).toFixed(1).padStart(4, '0')}`;
}

export function TacticalTelemetryTicker({
  activeHandle,
  towerCount = 0,
}: TacticalTelemetryTickerProps) {
  const [snap, setSnap] = useState({
    x: 21,
    y: 15.5,
    z: 24,
    azim: 45,
    elev: 28,
    dist: 35.4,
    radarDeg: 0,
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      const deg = Math.round(((tacticalRadarState.angle * 180) / Math.PI) % 360);
      setSnap({
        x: tacticalRadarState.cameraX,
        y: tacticalRadarState.cameraY,
        z: tacticalRadarState.cameraZ,
        azim: Math.round(tacticalRadarState.azimuthDeg) % 360,
        elev: Math.round(tacticalRadarState.elevationDeg),
        dist: tacticalRadarState.distance,
        radarDeg: deg < 0 ? deg + 360 : deg,
      });
    }, 90);
    return () => window.clearInterval(id);
  }, []);

  const tickerText = `TACTICAL CAD // POLAR TELEMETRY ONLINE  ///  TARGET: @${(
    activeHandle || 'STANDBY'
  ).toUpperCase()}  ///  OBJECTS TRACKED: ${String(towerCount).padStart(
    2,
    '0'
  )}  ///  PRIORITY TOP-3: AMBER #FFB000  ///  CAM [${fmtSigned(snap.x)}, ${fmtSigned(
    snap.y
  )}, ${fmtSigned(snap.z)}]  ///  RADAR SWEEP: ${String(snap.radarDeg).padStart(
    3,
    '0'
  )}°  ///  VECTOR EDGES: ACTIVE  ///  `;

  return (
    <motion.div
      initial={{ y: 28, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 28, opacity: 0 }}
      transition={{ duration: 0.28 }}
      className="pointer-events-none fixed right-0 bottom-0 left-0 z-30 flex h-7 items-center border-t border-white/15 bg-black/85 font-mono-tech text-[10px] tracking-[0.14em] text-zinc-300 uppercase backdrop-blur-md"
    >
      {/* Fixed Live Camera Coordinate Readout */}
      <div className="flex h-full shrink-0 items-center gap-3 border-r border-white/15 bg-black px-3 tabular-nums">
        <span className="flex items-center gap-1.5 font-bold text-[#FFB000]">
          <Radar className="h-3 w-3 animate-spin" style={{ animationDuration: '5s' }} />
          <span>CAD</span>
        </span>
        <span>
          X:<strong className="text-white">{fmtSigned(snap.x)}</strong>
        </span>
        <span>
          Y:<strong className="text-white">{fmtSigned(snap.y)}</strong>
        </span>
        <span>
          Z:<strong className="text-white">{fmtSigned(snap.z)}</strong>
        </span>
        <span className="hidden border-l border-white/15 pl-3 text-[#38BDF8] sm:inline">
          AZM {String(snap.azim).padStart(3, '0')}° · ELV {String(snap.elev).padStart(2, '0')}° · RNG{' '}
          {snap.dist.toFixed(1)}m
        </span>
        <span className="hidden border-l border-white/15 pl-3 text-[#FFB000] md:inline">
          HDG {String(snap.radarDeg).padStart(3, '0')}°
        </span>
      </div>

      {/* Smooth Running Telemetry Marquee */}
      <div className="relative flex-1 overflow-hidden whitespace-nowrap">
        <div className="tactical-marquee inline-flex items-center text-zinc-400">
          <span className="pr-8">{tickerText}</span>
          <span className="pr-8">{tickerText}</span>
        </div>
      </div>
    </motion.div>
  );
}
