import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Aperture,
  Binary,
  Box,
  Code2,
  Compass,
  Cpu,
  Flame,
  GitCommitHorizontal,
  Home,
  IdCard,
  KeyRound,
  Loader2,
  MoonStar,
  Orbit,
  Radar,
  Search,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AtmosphereMode, GitForgeProfile, QualityPreset, RpgStats } from '../types/github';
import { getLanguageTheme } from '../utils/languages';
import { RollingNumber } from './RollingNumber';

interface CityHUDProps {
  profile: GitForgeProfile;
  rpg: RpgStats;
  atmosphere: AtmosphereMode;
  quality: QualityPreset;
  loading: boolean;
  autopilot: boolean;
  muted: boolean;
  hasToken: boolean;
  buildingCount: number;
  hasSelectedBuilding: boolean;
  onAtmosphereChange: (mode: AtmosphereMode) => void;
  onQualityChange: (q: QualityPreset) => void;
  onToggleAutopilot: () => void;
  onToggleMute: () => void;
  onOpenTokenSettings: () => void;
  onOpenPassport: () => void;
  onOpenReadmeModal: () => void;
  onCaptureCinematic: () => void;
  onResetCamera: () => void;
  onSearchUser: (username: string) => void;
  onReturnHome: () => void;
}

const ATMOSPHERES: Array<{
  id: AtmosphereMode;
  label: string;
  short: string;
  icon: typeof Box;
  dotColor: string;
}> = [
  {
    id: 'studio-model',
    label: 'STUDIO MODEL',
    short: 'Studio',
    icon: Box,
    dotColor: '#FF4D00',
  },
  {
    id: 'tactical-cad',
    label: 'TACTICAL CAD',
    short: 'CAD',
    icon: Radar,
    dotColor: '#FFB000',
  },
  {
    id: 'cyber-night',
    label: 'Кибер-ночь',
    short: 'Неон',
    icon: MoonStar,
    dotColor: '#38bdf8',
  },
  {
    id: 'mars-sunset',
    label: 'Марс',
    short: 'Марс',
    icon: Flame,
    dotColor: '#fb923c',
  },
  {
    id: 'matrix-wireframe',
    label: 'Матрица',
    short: 'Матрица',
    icon: Binary,
    dotColor: '#00ff88',
  },
];

export function CityHUD({
  profile,
  rpg,
  atmosphere,
  quality,
  loading,
  autopilot,
  muted,
  hasToken,
  buildingCount,
  hasSelectedBuilding,
  onAtmosphereChange,
  onQualityChange,
  onToggleAutopilot,
  onToggleMute,
  onOpenTokenSettings,
  onOpenPassport,
  onOpenReadmeModal,
  onCaptureCinematic,
  onResetCamera,
  onSearchUser,
  onReturnHome,
}: CityHUDProps) {
  const [query, setQuery] = useState('');
  const isStudio = atmosphere === 'studio-model';
  const isTactical = atmosphere === 'tactical-cad';
  const panelCls = isStudio
    ? 'studio-panel text-zinc-900'
    : isTactical
      ? 'tactical-panel text-white'
      : 'glass-panel text-white';

  const handleQuickSearch = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (!cleaned || loading) return;
    onSearchUser(cleaned);
    setQuery('');
  };

  return (
    <div
      className={`tactical-hud-scope pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3.5 sm:p-5 ${
        isTactical ? 'pb-11 sm:pb-11' : ''
      }`}
    >
      {/* === TOP HARDWARE TELEMETRY BAR === */}
      <div className="flex flex-col gap-2.5 pt-12 xl:pt-0">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Developer Identity + Rolling Telemetry Instrument */}
          <motion.div
            initial={{ y: -18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className={`${panelCls} pointer-events-auto flex items-center gap-3 rounded-xl px-3 py-2`}
          >
            <button
              type="button"
              onClick={onReturnHome}
              title="На стартовый экран"
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border transition ${
                isStudio
                  ? 'border-zinc-900/15 bg-[#F2F4F7] text-zinc-600 hover:border-zinc-900/35 hover:text-[#1C1E21]'
                  : 'border-white/10 bg-white/[0.04] text-zinc-400 hover:border-white/25 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <Home className="h-4 w-4" />
            </button>

            <div className="relative">
              <img
                src={profile.user.avatar_url}
                alt={profile.user.login}
                className={`h-9 w-9 rounded-full object-cover ${
                  isStudio ? 'border border-zinc-900/20' : 'border border-white/20'
                }`}
              />
              <span
                className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border border-white"
                style={{
                  backgroundColor: isStudio
                    ? getLanguageTheme(rpg.topLanguage).studioColor
                    : rpg.primaryColor,
                }}
              />
            </div>

            <div className="min-w-0 pr-1">
              <div className="flex items-center gap-2">
                <span
                  className={`font-mono-tech max-w-[140px] truncate text-xs font-bold tracking-tight sm:max-w-[180px] ${
                    isStudio ? 'text-[#1C1E21]' : 'text-white'
                  }`}
                >
                  {profile.user.name}
                </span>
                <span
                  className={`font-mono-tech inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wider ${
                    isStudio
                      ? 'bg-[#1C1E21] text-white'
                      : 'border border-white/15 bg-white/[0.06] text-white'
                  }`}
                >
                  LVL&nbsp;<RollingNumber value={rpg.level} duration={1.0} />
                </span>
              </div>
              <div className="font-mono-tech text-[10px] text-zinc-500">
                @{profile.user.login}
                <span className="mx-1.5 opacity-50">/</span>
                <span className={isStudio ? 'font-medium text-zinc-700' : 'text-zinc-300'}>
                  {rpg.characterClass}
                </span>
              </div>
            </div>

            {/* Strict Modular KPI Columns */}
            <div
              className={`hidden items-center gap-4 border-l pl-4 lg:flex ${
                isStudio ? 'border-zinc-900/15' : 'border-white/10'
              }`}
            >
              <div className="flex flex-col">
                <span className="font-mono-tech flex items-center gap-1 text-[9px] font-semibold tracking-widest text-zinc-500 uppercase">
                  <Star
                    className={`h-2.5 w-2.5 ${isStudio ? 'text-[#FF4D00]' : 'text-amber-300'}`}
                  />
                  Stars
                </span>
                <RollingNumber
                  value={rpg.totalStars}
                  compact
                  className={`text-xs font-bold ${isStudio ? 'text-[#1C1E21]' : 'text-white'}`}
                />
              </div>

              <div className="flex flex-col">
                <span className="font-mono-tech flex items-center gap-1 text-[9px] font-semibold tracking-widest text-zinc-500 uppercase">
                  <GitCommitHorizontal
                    className={`h-2.5 w-2.5 ${isStudio ? 'text-[#0055FF]' : 'text-cyan-300'}`}
                  />
                  Commits
                </span>
                <RollingNumber
                  value={rpg.estimatedCommits}
                  compact
                  className={`text-xs font-bold ${isStudio ? 'text-[#1C1E21]' : 'text-white'}`}
                />
              </div>

              <div className="flex flex-col">
                <span className="font-mono-tech text-[9px] font-semibold tracking-widest text-zinc-500 uppercase">
                  Units
                </span>
                <RollingNumber
                  value={buildingCount}
                  className={`text-xs font-bold ${isStudio ? 'text-[#1C1E21]' : 'text-white'}`}
                />
              </div>
            </div>
          </motion.div>

          {/* Top-Right Controls: Search + Mute + README + Passport */}
          <motion.div
            initial={{ y: -18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex flex-wrap items-center gap-2"
          >
            <form
              onSubmit={handleQuickSearch}
              className={`${panelCls} flex h-10 items-center rounded-xl px-1.5`}
            >
              <Search className="ml-2 h-3.5 w-3.5 text-zinc-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="username..."
                disabled={loading}
                className={`font-mono-tech h-full w-28 bg-transparent px-2 text-xs outline-none sm:w-36 ${
                  isStudio
                    ? 'text-[#1C1E21] placeholder-zinc-400'
                    : 'text-white placeholder-zinc-500'
                }`}
              />
              <button
                type="submit"
                disabled={loading || !query.trim()}
                className={`font-mono-tech flex h-7 cursor-pointer items-center justify-center rounded-lg px-2 text-[11px] font-bold transition disabled:opacity-35 ${
                  isStudio
                    ? 'bg-[#1C1E21] text-white hover:bg-zinc-700'
                    : 'border border-white/10 bg-white/[0.08] text-white hover:bg-white/[0.16]'
                }`}
              >
                {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : '↵'}
              </button>
            </form>

            {/* GitHub API Token Settings Key Button */}
            <button
              type="button"
              onClick={onOpenTokenSettings}
              title={
                hasToken
                  ? 'GitHub API Token активен (5 000 req/h)'
                  : 'Указать персональный GitHub Token (обход лимита 60 req/h)'
              }
              aria-label="Настройки GitHub API Token"
              className={`${panelCls} relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl transition ${
                isStudio ? 'hover:border-zinc-900/35' : 'hover:border-white/25'
              }`}
            >
              <KeyRound
                className={`h-4 w-4 ${
                  hasToken
                    ? isStudio
                      ? 'text-emerald-600'
                      : 'text-emerald-400'
                    : isStudio
                      ? 'text-zinc-500'
                      : 'text-zinc-400'
                }`}
              />
              {hasToken && (
                <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500" />
              )}
            </button>

            {/* Mute Button */}
            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? 'Включить микро-звуки' : 'Отключить микро-звуки'}
              aria-label={muted ? 'Включить звук' : 'Выключить звук'}
              className={`${panelCls} flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl transition ${
                isStudio ? 'hover:border-zinc-900/35' : 'hover:border-white/25'
              }`}
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-zinc-400" />
              ) : (
                <Volume2
                  className={`h-4 w-4 ${isStudio ? 'text-[#FF4D00]' : 'text-cyan-300'}`}
                />
              )}
            </button>

            {/* Embed in GitHub README Button */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              onClick={onOpenReadmeModal}
              title="Встроить в GitHub README.md"
              className={`${panelCls} font-mono-tech inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition ${
                isStudio
                  ? 'hover:border-zinc-900/40 hover:bg-white'
                  : 'hover:border-cyan-300/50 hover:bg-white/[0.1]'
              }`}
            >
              <Code2 className={`h-3.5 w-3.5 ${isStudio ? 'text-[#0055FF]' : 'text-cyan-300'}`} />
              <span className="hidden sm:inline">README</span>
            </motion.button>

            {/* Primary Tactile CTA: Developer Passport */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              onClick={onOpenPassport}
              className={`font-mono-tech inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-bold tracking-tight transition ${
                isStudio
                  ? 'bg-[#FF4D00] text-white shadow-[0_2px_0_#B83700] hover:bg-[#E64500]'
                  : isTactical
                    ? 'border border-[#FFB000] bg-[#FFB000] text-black hover:bg-amber-300'
                    : 'border border-white/20 bg-white text-black shadow-[0_0_24px_rgba(255,255,255,0.22)] hover:bg-zinc-100'
              }`}
            >
              <IdCard className="h-3.5 w-3.5" />
              <span>Паспорт разработчика</span>
            </motion.button>
          </motion.div>
        </div>

        {/* Fallback / 403 / 404 HUD Notice */}
        <AnimatePresence>
          {profile.isFallback && (
            <motion.div
              initial={{ y: -8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -8, opacity: 0 }}
              className={`pointer-events-auto inline-flex max-w-2xl flex-wrap items-center gap-2.5 self-start rounded-xl px-3.5 py-2 text-[11px] ${
                isStudio
                  ? 'studio-panel border-[#F5B800]/70 text-zinc-800'
                  : isTactical
                    ? 'tactical-panel border-[#FFB000]/60 text-amber-200'
                    : 'glass-panel border-amber-400/25 text-amber-200/90'
              }`}
            >
              <AlertTriangle
                className={`h-3.5 w-3.5 shrink-0 ${
                  isStudio ? 'text-[#FF4D00]' : 'text-amber-400'
                }`}
              />
              <span className="font-mono-tech flex-1">{profile.fallbackReason}</span>
              {(profile.fallbackCode === 'rate-limit' ||
                profile.fallbackCode === 'invalid-token') && (
                <button
                  type="button"
                  onClick={onOpenTokenSettings}
                  className={`font-mono-tech inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase transition ${
                    isStudio
                      ? 'bg-[#FF4D00] text-white hover:bg-[#E64500]'
                      : 'bg-[#FFB000] text-black hover:bg-amber-300'
                  }`}
                >
                  <KeyRound className="h-3 w-3" />
                  <span>Указать токен</span>
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* === BOTTOM MODULAR INSTRUMENT DOCK === */}
      <div className="flex flex-wrap items-end justify-between gap-2.5">
        {/* Bottom-Left: Language Color Index + Atmosphere Selector */}
        <motion.div
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto flex flex-col gap-2"
        >
          {rpg.uniqueLanguages.length > 0 && (
            <div className="hidden flex-wrap items-center gap-1.5 sm:flex">
              {rpg.uniqueLanguages.slice(0, 6).map((lang) => {
                const theme = getLanguageTheme(lang);
                const dot = isStudio ? theme.studioColor : theme.color;
                return (
                  <span
                    key={lang}
                    className={`font-mono-tech inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10px] font-medium backdrop-blur-md ${
                      isStudio
                        ? 'border-zinc-900/15 bg-white/80 text-zinc-700'
                        : 'border-white/10 bg-black/45 text-zinc-300'
                    }`}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: dot }}
                    />
                    {lang}
                  </span>
                );
              })}
            </div>
          )}

          {/* Atmosphere Selector + Compact Tactile Quality Preset Switcher (ULTRA / MEDIUM / LITE) */}
          <div className="flex flex-wrap items-center gap-2">
            <div className={`${panelCls} flex items-center gap-1 rounded-xl p-1`}>
              {ATMOSPHERES.map((item) => {
                const Icon = item.icon;
                const active = atmosphere === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onAtmosphereChange(item.id)}
                    className={`relative flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono-tech text-[11px] font-semibold transition ${
                      active
                        ? 'text-white'
                        : isStudio
                          ? 'text-zinc-600 hover:text-[#1C1E21]'
                          : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="atmosphere-active-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className={
                          isStudio
                            ? 'absolute inset-0 rounded-lg bg-[#1C1E21]'
                            : isTactical
                              ? 'absolute inset-0 border border-[#FFB000]/80 bg-[#FFB000]/15'
                              : 'absolute inset-0 rounded-lg border border-white/15 bg-white/[0.1]'
                        }
                      />
                    )}
                    <Icon
                      className="relative z-10 h-3.5 w-3.5"
                      style={active ? { color: item.dotColor } : undefined}
                    />
                    <span className="relative z-10 hidden md:inline">{item.label}</span>
                    <span className="relative z-10 md:hidden">{item.short}</span>
                  </button>
                );
              })}
            </div>

            {/* Compact Tactile Quality Preset Switcher */}
            <div
              className={`${panelCls} flex items-center gap-0.5 rounded-xl p-1`}
              title="Качество графики (ULTRA / MEDIUM / LITE)"
            >
              <Cpu
                className={`mx-1.5 h-3.5 w-3.5 shrink-0 ${
                  isStudio ? 'text-zinc-500' : isTactical ? 'text-[#FFB000]' : 'text-zinc-400'
                }`}
              />
              {(['ultra', 'medium', 'lite'] as const).map((q) => {
                const active = quality === q;
                return (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onQualityChange(q)}
                    className={`relative cursor-pointer rounded-lg px-2 py-1.5 font-mono-tech text-[10px] font-bold tracking-wider uppercase transition ${
                      active
                        ? isTactical
                          ? 'bg-[#FFB000] text-black'
                          : isStudio
                            ? 'bg-[#FF4D00] text-white'
                            : 'bg-white text-black'
                        : isStudio
                          ? 'text-zinc-600 hover:text-[#1C1E21]'
                          : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {q}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Bottom-Right: Autopilot + Overview + Cinematic Frame */}
        <motion.div
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto flex flex-wrap items-center gap-2"
        >
          <span
            className={`font-mono-tech hidden rounded-xl border px-3 py-2 text-[10px] font-medium tracking-wider uppercase backdrop-blur-md xl:inline-block ${
              isStudio
                ? 'border-zinc-900/15 bg-white/80 text-zinc-500'
                : 'border-white/10 bg-black/40 text-zinc-400'
            }`}
          >
            {autopilot
              ? 'AUTOPILOT ACTIVE'
              : hasSelectedBuilding
                ? 'FOCUS MODE // ESC EXIT'
                : 'DRAG ORBIT • SCROLL ZOOM • CLICK MODULE'}
          </span>

          <button
            type="button"
            onClick={onToggleAutopilot}
            title="Включить кинематографичный автопилот-облёт"
            className={`font-mono-tech inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-3 text-xs font-semibold transition ${
              autopilot
                ? isStudio
                  ? 'border border-[#FF4D00] bg-[#FF4D00] text-white'
                  : 'glass-panel border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                : `${panelCls} ${isStudio ? 'hover:border-zinc-900/40' : 'hover:border-white/25'}`
            }`}
          >
            <Orbit className={`h-3.5 w-3.5 ${autopilot ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Кино-облёт</span>
          </button>

          <button
            type="button"
            onClick={onResetCamera}
            title="Вернуть камеру к общему обзору"
            className={`${panelCls} font-mono-tech inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition ${
              isStudio ? 'hover:border-zinc-900/40' : 'hover:border-white/25'
            }`}
          >
            <Compass className="h-3.5 w-3.5 opacity-70" />
            <span className="hidden md:inline">Обзор</span>
          </button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            onClick={onOpenReadmeModal}
            title="Встроить информативную карточку в GitHub README.md"
            className={`${panelCls} font-mono-tech inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition ${
              isStudio
                ? 'hover:border-[#FF4D00] hover:bg-white'
                : isTactical
                  ? 'hover:border-[#FFB000]'
                  : 'hover:border-cyan-300/50 hover:bg-white/[0.12]'
            }`}
          >
            <Code2
              className={`h-3.5 w-3.5 ${
                isStudio ? 'text-[#0055FF]' : isTactical ? 'text-[#FFB000]' : 'text-cyan-300'
              }`}
            />
            <span>README &amp; Share</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            onClick={onCaptureCinematic}
            title="Скрыть HUD и сохранить кинематографичный кадр с QR-кодом (PNG)"
            className={`font-mono-tech inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-3.5 text-xs font-bold transition ${
              isStudio
                ? 'bg-[#1C1E21] text-white hover:bg-zinc-800'
                : 'glass-panel border-white/20 bg-white/[0.08] text-white hover:border-cyan-300/50 hover:bg-white/[0.14]'
            }`}
          >
            <Aperture
              className={`h-3.5 w-3.5 ${isStudio ? 'text-[#FF4D00]' : 'text-cyan-300'}`}
            />
            <span className="hidden sm:inline">Снять кадр</span>
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
