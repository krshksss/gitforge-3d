import { motion } from 'framer-motion';
import { Globe, Swords } from 'lucide-react';
import type { AppExperienceMode, AtmosphereMode } from '../types/github';

interface ModeSwitcherProps {
  experience: AppExperienceMode;
  atmosphere: AtmosphereMode;
  onChange: (mode: AppExperienceMode) => void;
}

export function ModeSwitcher({ experience, atmosphere, onChange }: ModeSwitcherProps) {
  const isStudio = atmosphere === 'studio-model';
  const isTactical = atmosphere === 'tactical-cad';

  return (
    <div className="tactical-hud-scope pointer-events-auto fixed top-3.5 left-1/2 z-40 -translate-x-1/2 sm:top-5">
      <div
        className={`flex items-center gap-1 rounded-xl p-1 ${
          isStudio
            ? 'studio-panel'
            : isTactical
              ? 'tactical-panel'
              : 'glass-panel shadow-[0_12px_40px_rgba(0,0,0,0.65)]'
        }`}
      >
        <button
          type="button"
          onClick={() => onChange('solo')}
          className={`relative flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold tracking-wider uppercase transition ${
            experience === 'solo'
              ? 'text-white'
              : isStudio
                ? 'text-zinc-600 hover:text-zinc-900'
                : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          {experience === 'solo' && (
            <motion.span
              layoutId="experience-mode-pill"
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className={
                isStudio
                  ? 'absolute inset-0 rounded-lg bg-[#1C1E21]'
                  : isTactical
                    ? 'absolute inset-0 border border-[#FFB000]/80 bg-[#FFB000]/15'
                    : 'absolute inset-0 rounded-lg border border-white/15 bg-white/[0.12]'
              }
            />
          )}
          <Globe
            className={`relative z-10 h-3.5 w-3.5 ${
              experience === 'solo'
                ? isStudio
                  ? 'text-[#FF4D00]'
                  : 'text-cyan-300'
                : isStudio
                  ? 'text-zinc-500'
                  : 'text-cyan-300/70'
            }`}
          />
          <span className="relative z-10">SOLO WORLD</span>
        </button>

        <button
          type="button"
          onClick={() => onChange('battle')}
          className={`relative flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold tracking-wider uppercase transition ${
            experience === 'battle'
              ? 'text-white'
              : isStudio
                ? 'text-zinc-600 hover:text-zinc-900'
                : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          {experience === 'battle' && (
            <motion.span
              layoutId="experience-mode-pill"
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className={
                isStudio
                  ? 'absolute inset-0 rounded-lg bg-[#FF4D00]'
                  : isTactical
                    ? 'absolute inset-0 border border-[#FFB000]/80 bg-[#FFB000]/15'
                    : 'absolute inset-0 rounded-lg border border-orange-400/35 bg-gradient-to-r from-cyan-500/20 via-fuchsia-500/20 to-orange-500/20'
              }
            />
          )}
          <Swords
            className={`relative z-10 h-3.5 w-3.5 ${
              experience === 'battle'
                ? 'text-white'
                : isStudio
                  ? 'text-zinc-500'
                  : 'text-orange-300'
            }`}
          />
          <span className="relative z-10">VS BATTLE</span>
        </button>
      </div>
    </div>
  );
}
