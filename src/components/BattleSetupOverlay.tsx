import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Github, Loader2, Swords, Zap } from 'lucide-react';

interface BattleSetupOverlayProps {
  initialP1?: string;
  initialP2?: string;
  loading: boolean;
  isStudio: boolean;
  onStartDuel: (p1: string, p2: string) => void;
}

const DUEL_PRESETS = [
  { p1: 'torvalds', p2: 'gvanrossum', subtitle: 'C Kernel vs Python' },
  { p1: 'shadcn', p2: 'gaearon', subtitle: 'Design Systems vs React' },
  { p1: 'torvalds', p2: 'shadcn', subtitle: 'Systems Titan vs UI Archmage' },
];

export function BattleSetupOverlay({
  initialP1 = 'torvalds',
  initialP2 = 'gvanrossum',
  loading,
  isStudio,
  onStartDuel,
}: BattleSetupOverlayProps) {
  const [p1, setP1] = useState(initialP1);
  const [p2, setP2] = useState(initialP2);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    const c1 = p1.trim();
    const c2 = p2.trim();
    if (!c1 || !c2) return;
    onStartDuel(c1, c2);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-20 flex flex-col items-center justify-center overflow-hidden px-4 pt-14"
    >
      {/* Dual faction atmospheric backdrop */}
      <div
        className={`pointer-events-none absolute inset-0 ${
          isStudio
            ? 'bg-[radial-gradient(circle_at_50%_45%,rgba(234,236,239,0.35),rgba(234,236,239,0.85)_72%)]'
            : 'bg-[radial-gradient(circle_at_25%_45%,rgba(34,211,238,0.14),transparent_45%),radial-gradient(circle_at_75%_45%,rgba(249,115,22,0.14),transparent_45%),rgba(3,5,10,0.7)]'
        }`}
      />

      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-2xl"
      >
        <div className="mb-6 text-center">
          <div
            className={`font-mono-tech mb-3 inline-flex items-center gap-2 rounded-md border px-3 py-1 text-[10px] font-semibold tracking-[0.2em] uppercase ${
              isStudio
                ? 'border-zinc-900/15 bg-white/80 text-zinc-700 backdrop-blur-md'
                : 'border-white/15 bg-black/50 text-zinc-300 backdrop-blur-xl'
            }`}
          >
            <Swords className={`h-3 w-3 ${isStudio ? 'text-[#FF4D00]' : 'text-orange-300'}`} />
            <span>3D Dual-Platform Arena</span>
          </div>
          <h1
            className={`font-mono-tech text-4xl font-bold tracking-tight sm:text-5xl ${
              isStudio
                ? 'text-[#1C1E21]'
                : 'font-display bg-gradient-to-r from-cyan-300 via-white to-orange-300 bg-clip-text text-transparent'
            }`}
          >
            VS BATTLE
          </h1>
          <p className={`mt-2 text-sm ${isStudio ? 'text-zinc-600' : 'text-zinc-400'}`}>
            Столкните два GitHub-профиля на 3D-арене со сравнением по 4 метрикам и вердиктом.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className={`rounded-2xl p-5 sm:p-6 ${isStudio ? 'studio-panel text-zinc-900' : 'glass-panel text-white'}`}
        >
          <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
            {/* Player 1 Input */}
            <div
              className={`rounded-xl border p-3.5 ${
                isStudio
                  ? 'border-[#0055FF]/30 bg-[#F4F6FA]'
                  : 'border-cyan-400/25 bg-cyan-950/15'
              }`}
            >
              <div
                className={`font-mono-tech mb-2 flex items-center justify-between text-[10px] font-bold tracking-widest uppercase ${
                  isStudio ? 'text-[#0055FF]' : 'text-cyan-300'
                }`}
              >
                <span>Player 1 // Left</span>
                <span
                  className={`h-2 w-2 rounded-full ${isStudio ? 'bg-[#0055FF]' : 'bg-cyan-400'}`}
                />
              </div>
              <div className="relative">
                <Github
                  className={`pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 ${
                    isStudio ? 'text-[#0055FF]' : 'text-cyan-400/75'
                  }`}
                />
                <input
                  type="text"
                  value={p1}
                  onChange={(e) => setP1(e.target.value)}
                  placeholder="torvalds"
                  disabled={loading}
                  aria-label="Player 1 GitHub username"
                  className={`font-mono-tech h-11 w-full rounded-lg border pr-3 pl-9 text-sm outline-none transition ${
                    isStudio
                      ? 'border-zinc-900/15 bg-white text-[#1C1E21] placeholder-zinc-400 focus:border-[#0055FF]'
                      : 'border-white/10 bg-black/60 text-white placeholder-zinc-500 focus:border-cyan-400/70'
                  }`}
                />
              </div>
            </div>

            {/* Center VS Badge */}
            <div className="flex justify-center">
              <div
                className={`font-mono-tech flex h-10 w-10 items-center justify-center rounded-full border text-xs font-bold ${
                  isStudio
                    ? 'border-zinc-900/15 bg-[#1C1E21] text-white'
                    : 'border-white/20 bg-black/75 text-white'
                }`}
              >
                VS
              </div>
            </div>

            {/* Player 2 Input */}
            <div
              className={`rounded-xl border p-3.5 ${
                isStudio
                  ? 'border-[#FF4D00]/30 bg-[#FAF5F3]'
                  : 'border-orange-400/25 bg-orange-950/15'
              }`}
            >
              <div
                className={`font-mono-tech mb-2 flex items-center justify-between text-[10px] font-bold tracking-widest uppercase ${
                  isStudio ? 'text-[#FF4D00]' : 'text-orange-300'
                }`}
              >
                <span>Player 2 // Right</span>
                <span
                  className={`h-2 w-2 rounded-full ${isStudio ? 'bg-[#FF4D00]' : 'bg-orange-400'}`}
                />
              </div>
              <div className="relative">
                <Github
                  className={`pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 ${
                    isStudio ? 'text-[#FF4D00]' : 'text-orange-400/75'
                  }`}
                />
                <input
                  type="text"
                  value={p2}
                  onChange={(e) => setP2(e.target.value)}
                  placeholder="gvanrossum"
                  disabled={loading}
                  aria-label="Player 2 GitHub username"
                  className={`font-mono-tech h-11 w-full rounded-lg border pr-3 pl-9 text-sm outline-none transition ${
                    isStudio
                      ? 'border-zinc-900/15 bg-white text-[#1C1E21] placeholder-zinc-400 focus:border-[#FF4D00]'
                      : 'border-white/10 bg-black/60 text-white placeholder-zinc-500 focus:border-orange-400/70'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Launch Duel CTA */}
          <motion.button
            type="submit"
            disabled={loading || !p1.trim() || !p2.trim()}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.985 }}
            className={`font-mono-tech mt-4 flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl text-xs font-bold tracking-[0.16em] uppercase transition disabled:cursor-not-allowed disabled:opacity-55 ${
              isStudio
                ? 'bg-[#FF4D00] text-white shadow-[0_2px_0_#B83700] hover:bg-[#E64500]'
                : 'bg-gradient-to-r from-cyan-400 via-white to-orange-400 text-black hover:brightness-105'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Построение арены...</span>
              </>
            ) : (
              <>
                <Swords className="h-4 w-4" />
                <span>ЗАПУСТИТЬ ДУЭЛЬ</span>
              </>
            )}
          </motion.button>

          {/* Quick Presets */}
          <div
            className={`mt-4 border-t pt-4 ${
              isStudio ? 'border-zinc-900/10' : 'border-white/10'
            }`}
          >
            <div className="font-mono-tech mb-2.5 text-[10px] font-semibold tracking-widest text-zinc-500 uppercase">
              Быстрые пресеты дуэлей
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {DUEL_PRESETS.map((preset) => (
                <button
                  key={`${preset.p1}-${preset.p2}`}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setP1(preset.p1);
                    setP2(preset.p2);
                    onStartDuel(preset.p1, preset.p2);
                  }}
                  className={`group flex cursor-pointer flex-col rounded-xl border px-3 py-2 text-left transition ${
                    isStudio
                      ? 'border-zinc-900/15 bg-[#F6F7F9] hover:border-zinc-900/40 hover:bg-white'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.08]'
                  }`}
                >
                  <div className="font-mono-tech flex items-center justify-between text-xs font-bold">
                    <span className="truncate">
                      <span className={isStudio ? 'text-[#0055FF]' : 'text-cyan-300'}>
                        {preset.p1}
                      </span>
                      <span className="mx-1 text-zinc-400">vs</span>
                      <span className={isStudio ? 'text-[#FF4D00]' : 'text-orange-300'}>
                        {preset.p2}
                      </span>
                    </span>
                    <Zap className="h-3 w-3 shrink-0 text-zinc-400 transition group-hover:text-[#FF4D00]" />
                  </div>
                  <span className="mt-0.5 text-[10px] text-zinc-500">{preset.subtitle}</span>
                </button>
              ))}
            </div>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
