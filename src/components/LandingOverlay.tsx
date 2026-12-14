import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Github, Loader2 } from 'lucide-react';

interface LandingOverlayProps {
  loading: boolean;
  isStudio: boolean;
  onGenerate: (username: string) => void;
}

const PRESETS = [
  { login: 'torvalds', role: 'C / Kernel Titan', darkDot: '#f43f5e', studioDot: '#FF4D00' },
  { login: 'gaearon', role: 'JS / Web Alchemist', darkDot: '#fbbf24', studioDot: '#F5B800' },
  { login: 'shadcn', role: 'TS / UI Archmage', darkDot: '#38bdf8', studioDot: '#0055FF' },
];

export function LandingOverlay({ loading, isStudio, onGenerate }: LandingOverlayProps) {
  const [username, setUsername] = useState('shadcn');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    const cleaned = username.trim();
    if (!cleaned) return;
    onGenerate(cleaned);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05, filter: 'blur(8px)' }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-20 flex flex-col items-center justify-center overflow-hidden px-4 pt-12"
    >
      {/* Background cyclorama scrim + perspective drafting grid */}
      <div
        className={`pointer-events-none absolute inset-0 ${
          isStudio
            ? 'bg-[radial-gradient(circle_at_50%_42%,rgba(234,236,239,0.28),rgba(234,236,239,0.72)_68%,rgba(223,226,230,0.92)_100%)]'
            : 'bg-[radial-gradient(circle_at_50%_42%,rgba(56,189,248,0.12),rgba(3,5,10,0.72)_64%,rgba(3,5,10,0.92)_100%)]'
        }`}
      />
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-80">
        <div className={isStudio ? 'studio-grid-plane' : 'cyber-grid-plane'} />
        {!isStudio && <div className="cyber-scanline" />}
      </div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.72, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-2xl"
      >
        {/* Header block */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div
            className={`font-mono-tech mb-3.5 inline-flex items-center gap-2 rounded-md border px-3 py-1 text-[10px] font-semibold tracking-[0.2em] uppercase ${
              isStudio
                ? 'border-zinc-900/15 bg-white/80 text-zinc-700 backdrop-blur-md'
                : 'border-white/15 bg-black/45 text-zinc-300 backdrop-blur-xl'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isStudio ? 'bg-[#FF4D00]' : 'bg-cyan-300'
              }`}
            />
            <span>MODEL GF-3D // INDUSTRIAL ARCHITECTURE VISUALIZER</span>
          </div>

          <h1
            className={`font-mono-tech text-4xl font-bold tracking-tight sm:text-6xl ${
              isStudio
                ? 'text-[#1C1E21]'
                : 'font-display bg-gradient-to-b from-white via-white to-zinc-400 bg-clip-text text-transparent'
            }`}
          >
            GitForge 3D
          </h1>

          <p
            className={`mt-2.5 max-w-lg text-sm leading-relaxed ${
              isStudio ? 'text-zinc-600' : 'text-zinc-400'
            }`}
          >
            Интерактивный 3D-макет GitHub-профиля из матового ABS-пластика, анодированного алюминия
            и тактильного технического паспорта разработчика.
          </p>
        </div>

        {/* Modular Hardware Console Input Box */}
        <div className={`rounded-2xl p-4 sm:p-5 ${isStudio ? 'studio-panel' : 'glass-panel'}`}>
          {/* Top console micro-header */}
          {isStudio && (
            <div className="font-mono-tech mb-3 flex items-center justify-between border-b border-zinc-900/10 pb-2 text-[10px] font-semibold tracking-widest text-zinc-500 uppercase">
              <span>INPUT // GITHUB TARGET HANDLE</span>
              <span className="flex items-center gap-1.5 text-zinc-700">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D00]" />
                STUDIO MODEL READY
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Github
                className={`pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 ${
                  isStudio ? 'text-zinc-500' : 'text-zinc-400'
                }`}
              />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="GitHub username..."
                disabled={loading}
                aria-label="GitHub username"
                className={`font-mono-tech h-12 w-full rounded-xl border pr-4 pl-10 text-sm outline-none transition ${
                  isStudio
                    ? 'border-zinc-900/15 bg-[#F4F5F7] text-zinc-900 placeholder-zinc-400 focus:border-[#1C1E21] focus:bg-white'
                    : 'border-white/10 bg-black/55 text-white placeholder-zinc-500 focus:border-white/30 focus:bg-black/75'
                }`}
              />
            </div>

            <motion.button
              type="submit"
              disabled={loading || !username.trim()}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.985 }}
              className={`font-mono-tech inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl px-6 text-xs font-bold tracking-wider uppercase transition disabled:cursor-not-allowed disabled:opacity-55 ${
                isStudio
                  ? 'bg-[#FF4D00] text-white shadow-[0_2px_0_#B83700] hover:bg-[#E64500] active:translate-y-[1px]'
                  : 'bg-white text-black shadow-[0_0_32px_rgba(255,255,255,0.22)] hover:bg-zinc-100'
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Генерация...</span>
                </>
              ) : (
                <>
                  <span>Сгенерировать мир</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </motion.button>
          </form>

          {/* Modular Preset Keys */}
          <div
            className={`mt-4 border-t pt-4 ${
              isStudio ? 'border-zinc-900/10' : 'border-white/10'
            }`}
          >
            <div className="font-mono-tech mb-2.5 flex items-center justify-between text-[10px] font-semibold tracking-widest text-zinc-500 uppercase">
              <span>Preset Modules</span>
              <span className="hidden sm:inline">Live GitHub API + Fallback</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {PRESETS.map((preset) => (
                <motion.button
                  key={preset.login}
                  type="button"
                  disabled={loading}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => {
                    setUsername(preset.login);
                    onGenerate(preset.login);
                  }}
                  className={`group flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                    isStudio
                      ? 'border-zinc-900/15 bg-[#F6F7F9] hover:border-zinc-900/40 hover:bg-white'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.07]'
                  }`}
                >
                  <div>
                    <div
                      className={`font-mono-tech flex items-center gap-2 text-xs font-bold ${
                        isStudio ? 'text-[#1C1E21]' : 'text-white'
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: isStudio ? preset.studioDot : preset.darkDot }}
                      />
                      @{preset.login}
                    </div>
                    <div className="font-mono-tech mt-0.5 text-[10px] text-zinc-500">
                      {preset.role}
                    </div>
                  </div>
                  <ArrowRight
                    className={`h-3.5 w-3.5 transition group-hover:translate-x-0.5 ${
                      isStudio
                        ? 'text-zinc-400 group-hover:text-[#FF4D00]'
                        : 'text-zinc-500 group-hover:text-white'
                    }`}
                  />
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        {/* Spec strip */}
        <div className="font-mono-tech mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[10px] font-medium tracking-widest text-zinc-500 uppercase">
          <span>ABS &amp; ANODIZED ALU</span>
          <span>/</span>
          <span>2048PX SOFT SHADOWS</span>
          <span>/</span>
          <span>WEB AUDIO SYNTH</span>
          <span>/</span>
          <span>VS BATTLE &amp; SVG BADGE</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
