import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Aperture,
  Binary,
  Box,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Cpu,
  Crown,
  Flame,
  KeyRound,
  Link2,
  MoonStar,
  Orbit,
  Radar,
  RotateCcw,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AtmosphereMode, BattleResult, QualityPreset } from '../types/github';
import { RollingNumber } from './RollingNumber';

interface BattleHUDProps {
  battle: BattleResult;
  showVerdict: boolean;
  atmosphere: AtmosphereMode;
  quality: QualityPreset;
  autopilot: boolean;
  muted: boolean;
  hasToken: boolean;
  onAtmosphereChange: (mode: AtmosphereMode) => void;
  onQualityChange: (q: QualityPreset) => void;
  onToggleAutopilot: () => void;
  onToggleMute: () => void;
  onOpenTokenSettings: () => void;
  onFocusWinner: () => void;
  onOverviewArena: () => void;
  onNewDuel: () => void;
  onCopyDuelLink: () => void;
  onCaptureArena: () => void;
}

const ATMOSPHERES: Array<{
  id: AtmosphereMode;
  label: string;
  short: string;
  icon: typeof Box;
  dotColor: string;
}> = [
  { id: 'studio-model', label: 'STUDIO MODEL', short: 'Studio', icon: Box, dotColor: '#FF4D00' },
  { id: 'tactical-cad', label: 'TACTICAL CAD', short: 'CAD', icon: Radar, dotColor: '#FFB000' },
  { id: 'cyber-night', label: 'Кибер-ночь', short: 'Неон', icon: MoonStar, dotColor: '#38bdf8' },
  { id: 'mars-sunset', label: 'Марс', short: 'Марс', icon: Flame, dotColor: '#fb923c' },
  { id: 'matrix-wireframe', label: 'Матрица', short: 'Матрица', icon: Binary, dotColor: '#00ff88' },
];

export function BattleHUD({
  battle,
  showVerdict,
  atmosphere,
  quality,
  autopilot,
  muted,
  hasToken,
  onAtmosphereChange,
  onQualityChange,
  onToggleAutopilot,
  onToggleMute,
  onOpenTokenSettings,
  onFocusWinner,
  onOverviewArena,
  onNewDuel,
  onCopyDuelLink,
  onCaptureArena,
}: BattleHUDProps) {
  const [verdictCollapsed, setVerdictCollapsed] = useState(false);
  const [copied, setCopied] = useState(false);
  const isStudio = atmosphere === 'studio-model';
  const isTactical = atmosphere === 'tactical-cad';
  const panelCls = isStudio
    ? 'studio-panel text-zinc-900'
    : isTactical
      ? 'tactical-panel text-white'
      : 'glass-panel text-white';

  const handleCopy = () => {
    onCopyDuelLink();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  const hasFallback = battle.p1.isFallback || battle.p2.isFallback;

  return (
    <div
      className={`tactical-hud-scope pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3.5 sm:p-5 ${
        isTactical ? 'pb-11 sm:pb-11' : ''
      }`}
    >
      {/* === TOP BAR === */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 pt-12 lg:pt-0">
          {/* Top-Left Compact Live Duel Scoreboard */}
          <motion.div
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className={`${panelCls} pointer-events-auto flex items-center gap-3 rounded-xl px-3.5 py-2`}
          >
            <div className="flex items-center gap-2">
              <img
                src={battle.p1.user.avatar_url}
                alt={battle.p1.user.login}
                className={`h-7 w-7 rounded-full border object-cover ${
                  isStudio ? 'border-[#0055FF]' : 'border-cyan-400/70'
                }`}
              />
              <div>
                <div
                  className={`font-mono-tech text-xs font-bold ${
                    isStudio ? 'text-[#0055FF]' : 'text-cyan-200'
                  }`}
                >
                  @{battle.p1.user.login}
                </div>
                <RollingNumber
                  value={battle.p1TotalScore}
                  suffix=" pts"
                  className="text-[11px] font-bold"
                />
              </div>
            </div>

            <div
              className={`font-mono-tech rounded border px-2 py-0.5 text-[10px] font-bold ${
                isStudio
                  ? 'border-zinc-900/15 bg-[#F2F4F7] text-zinc-600'
                  : 'border-white/10 bg-white/[0.05] text-zinc-400'
              }`}
            >
              VS
            </div>

            <div className="flex items-center gap-2">
              <div className="text-right">
                <div
                  className={`font-mono-tech text-xs font-bold ${
                    isStudio ? 'text-[#FF4D00]' : 'text-orange-200'
                  }`}
                >
                  @{battle.p2.user.login}
                </div>
                <RollingNumber
                  value={battle.p2TotalScore}
                  suffix=" pts"
                  className="text-[11px] font-bold"
                />
              </div>
              <img
                src={battle.p2.user.avatar_url}
                alt={battle.p2.user.login}
                className={`h-7 w-7 rounded-full border object-cover ${
                  isStudio ? 'border-[#FF4D00]' : 'border-orange-400/70'
                }`}
              />
            </div>
          </motion.div>

          {/* Top-Right Controls */}
          <motion.div
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="pointer-events-auto flex items-center gap-2"
          >
            <button
              type="button"
              onClick={onOpenTokenSettings}
              title={
                hasToken
                  ? 'GitHub API Token активен (5 000 req/h)'
                  : 'Указать персональный GitHub Token'
              }
              className={`${panelCls} relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl transition`}
            >
              <KeyRound
                className={`h-4 w-4 ${
                  hasToken
                    ? isStudio
                      ? 'text-emerald-600'
                      : 'text-emerald-400'
                    : 'text-zinc-400'
                }`}
              />
              {hasToken && (
                <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? 'Включить микро-звуки' : 'Отключить микро-звуки'}
              className={`${panelCls} flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl transition`}
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-zinc-400" />
              ) : (
                <Volume2 className={`h-4 w-4 ${isStudio ? 'text-[#FF4D00]' : 'text-cyan-300'}`} />
              )}
            </button>

            <button
              type="button"
              onClick={onNewDuel}
              className={`font-mono-tech inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-3.5 text-xs font-bold transition ${
                isStudio
                  ? 'bg-[#FF4D00] text-white shadow-[0_2px_0_#B83700] hover:bg-[#E64500]'
                  : 'glass-panel text-white hover:border-white/25 hover:bg-white/[0.1]'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Новая дуэль</span>
            </button>
          </motion.div>
        </div>

        {hasFallback && (
          <div
            className={`pointer-events-auto inline-flex max-w-2xl flex-wrap items-center gap-2 self-start rounded-xl px-3 py-1.5 text-[10px] ${
              isStudio
                ? 'studio-panel border-[#F5B800]/70 text-zinc-800'
                : 'glass-panel border-amber-400/25 text-amber-200/90'
            }`}
          >
            <AlertTriangle
              className={`h-3.5 w-3.5 shrink-0 ${isStudio ? 'text-[#FF4D00]' : 'text-amber-400'}`}
            />
            <span className="font-mono-tech">
              {battle.p1.fallbackReason ||
                battle.p2.fallbackReason ||
                'Один из профилей загружен из резервного симулятора.'}
            </span>
            {(battle.p1.fallbackCode === 'rate-limit' ||
              battle.p2.fallbackCode === 'rate-limit') && (
              <button
                type="button"
                onClick={onOpenTokenSettings}
                className={`font-mono-tech cursor-pointer rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                  isStudio ? 'bg-[#FF4D00] text-white' : 'bg-[#FFB000] text-black'
                }`}
              >
                Указать токен
              </button>
            )}
          </div>
        )}
      </div>

      {/* === LEFT VERDICT COMPARISON DRAWER === */}
      <AnimatePresence>
        {showVerdict && (
          <motion.section
            initial={{ x: -420, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -420, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            className={`${panelCls} pointer-events-auto my-auto w-full max-w-[390px] overflow-hidden rounded-2xl`}
          >
            {/* Header */}
            <div
              className={`flex items-center justify-between border-b px-4 py-3 ${
                isStudio ? 'border-zinc-900/15' : 'border-white/10'
              }`}
            >
              <div className="flex items-center gap-2">
                <Crown className={`h-4 w-4 ${isStudio ? 'text-[#FF4D00]' : 'text-amber-300'}`} />
                <span
                  className={`font-mono-tech text-xs font-bold tracking-wider uppercase ${
                    isStudio ? 'text-[#1C1E21]' : 'text-white'
                  }`}
                >
                  {battle.winner === 'draw'
                    ? 'Ничья на арене'
                    : `Победитель: @${
                        battle.winner === 'p1' ? battle.p1.user.login : battle.p2.user.login
                      }`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setVerdictCollapsed((v) => !v)}
                className={`cursor-pointer rounded-lg border p-1 transition ${
                  isStudio
                    ? 'border-zinc-900/15 bg-[#F4F5F7] text-zinc-500 hover:text-zinc-900'
                    : 'border-white/10 bg-white/[0.04] text-zinc-400 hover:text-white'
                }`}
                aria-label="Свернуть или развернуть таблицу дуэли"
              >
                {verdictCollapsed ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronUp className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            {!verdictCollapsed && (
              <div className="space-y-3.5 p-4">
                {/* Score Head-to-Head Banner */}
                <div
                  className={`grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl p-3 ${
                    isStudio ? 'studio-recess' : 'border border-white/10 bg-black/45'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isStudio ? 'bg-[#0055FF]' : 'bg-cyan-400 shadow-[0_0_8px_#22d3ee]'
                        }`}
                      />
                      <span className="font-mono-tech truncate text-xs font-bold">
                        @{battle.p1.user.login}
                      </span>
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <RollingNumber
                        value={battle.p1TotalScore}
                        className={`text-xl font-black ${
                          isStudio ? 'text-[#0055FF]' : 'text-cyan-300'
                        }`}
                      />
                      {battle.winner === 'p1' && (
                        <span
                          className={`font-mono-tech rounded px-1.5 py-0.5 text-[9px] font-bold ${
                            isStudio
                              ? 'bg-[#1C1E21] text-white'
                              : 'bg-amber-400/20 text-amber-200'
                          }`}
                        >
                          WINNER
                        </span>
                      )}
                    </div>
                  </div>

                  <Swords className="h-4 w-4 text-zinc-400" />

                  <div className="min-w-0 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <span className="font-mono-tech truncate text-xs font-bold">
                        @{battle.p2.user.login}
                      </span>
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isStudio ? 'bg-[#FF4D00]' : 'bg-orange-400 shadow-[0_0_8px_#f97316]'
                        }`}
                      />
                    </div>
                    <div className="mt-1 flex items-baseline justify-end gap-1.5">
                      {battle.winner === 'p2' && (
                        <span
                          className={`font-mono-tech rounded px-1.5 py-0.5 text-[9px] font-bold ${
                            isStudio
                              ? 'bg-[#1C1E21] text-white'
                              : 'bg-amber-400/20 text-amber-200'
                          }`}
                        >
                          WINNER
                        </span>
                      )}
                      <RollingNumber
                        value={battle.p2TotalScore}
                        className={`text-xl font-black ${
                          isStudio ? 'text-[#FF4D00]' : 'text-orange-300'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* 4 Metric Comparison Bars */}
                <div className="space-y-2.5">
                  {battle.metrics.map((metric, idx) => (
                    <div key={metric.key} className="space-y-1">
                      <div className="font-mono-tech flex items-center justify-between text-[11px]">
                        <span
                          className={`font-bold ${
                            metric.winner === 'p1'
                              ? isStudio
                                ? 'text-[#0055FF]'
                                : 'text-cyan-300'
                              : 'text-zinc-500'
                          }`}
                        >
                          {metric.p1Display}
                        </span>
                        <span
                          className={`text-[10px] font-medium tracking-wide ${
                            isStudio ? 'text-zinc-600' : 'text-zinc-300'
                          }`}
                        >
                          {metric.label}
                        </span>
                        <span
                          className={`font-bold ${
                            metric.winner === 'p2'
                              ? isStudio
                                ? 'text-[#FF4D00]'
                                : 'text-orange-300'
                              : 'text-zinc-500'
                          }`}
                        >
                          {metric.p2Display}
                        </span>
                      </div>

                      {/* Mirrored center-out comparison bars */}
                      <div className="grid grid-cols-2 gap-1">
                        <div
                          className={`flex h-1.5 justify-end overflow-hidden rounded-l-full ${
                            isStudio ? 'bg-zinc-900/10' : 'bg-white/[0.07]'
                          }`}
                        >
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${metric.p1Points}%` }}
                            transition={{
                              duration: 0.85,
                              delay: 0.12 + idx * 0.08,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className={`h-full rounded-l-full ${
                              isStudio
                                ? metric.winner === 'p1'
                                  ? 'bg-[#0055FF]'
                                  : 'bg-[#0055FF]/40'
                                : metric.winner === 'p1'
                                  ? 'bg-gradient-to-l from-cyan-300 to-sky-500'
                                  : 'bg-cyan-500/45'
                            }`}
                          />
                        </div>
                        <div
                          className={`flex h-1.5 justify-start overflow-hidden rounded-r-full ${
                            isStudio ? 'bg-zinc-900/10' : 'bg-white/[0.07]'
                          }`}
                        >
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${metric.p2Points}%` }}
                            transition={{
                              duration: 0.85,
                              delay: 0.12 + idx * 0.08,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className={`h-full rounded-r-full ${
                              isStudio
                                ? metric.winner === 'p2'
                                  ? 'bg-[#FF4D00]'
                                  : 'bg-[#FF4D00]/40'
                                : metric.winner === 'p2'
                                  ? 'bg-gradient-to-r from-orange-400 to-pink-500'
                                  : 'bg-orange-500/45'
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Copy Share Link CTA */}
                <div className="flex items-center gap-2 pt-1">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={handleCopy}
                    className={`font-mono-tech inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                      isStudio
                        ? 'bg-[#1C1E21] text-white hover:bg-zinc-800'
                        : 'bg-white text-black hover:bg-zinc-200'
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Ссылка скопирована!</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="h-3.5 w-3.5" />
                        <span>Скопировать ссылку на дуэль</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* === BOTTOM DOCK === */}
      <div className="flex flex-wrap items-end justify-between gap-2.5">
        {/* Atmosphere Switcher */}
        {/* Atmosphere + Quality Switcher */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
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
                        ? 'text-zinc-600 hover:text-zinc-900'
                        : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="battle-atmosphere-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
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
                  <span className="relative z-10 hidden sm:inline">{item.label}</span>
                  <span className="relative z-10 sm:hidden">{item.short}</span>
                </button>
              );
            })}
          </div>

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
                  className={`cursor-pointer rounded-lg px-2 py-1.5 font-mono-tech text-[10px] font-bold tracking-wider uppercase transition ${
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

        {/* Arena Camera & Capture Actions */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onFocusWinner}
            className={`${panelCls} font-mono-tech inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition`}
          >
            <Crown className={`h-3.5 w-3.5 ${isStudio ? 'text-[#FF4D00]' : 'text-amber-300'}`} />
            <span className="hidden sm:inline">Победитель</span>
          </button>

          <button
            type="button"
            onClick={onOverviewArena}
            className={`${panelCls} font-mono-tech inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition`}
          >
            <Compass className="h-3.5 w-3.5 opacity-70" />
            <span className="hidden md:inline">Вся арена</span>
          </button>

          <button
            type="button"
            onClick={onToggleAutopilot}
            className={`font-mono-tech inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-3 text-xs font-semibold transition ${
              autopilot
                ? isStudio
                  ? 'bg-[#FF4D00] text-white'
                  : 'glass-panel border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                : panelCls
            }`}
          >
            <Orbit className={`h-3.5 w-3.5 ${autopilot ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Кино-облёт</span>
          </button>

          <button
            type="button"
            onClick={onCaptureArena}
            className={`font-mono-tech inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition ${
              isStudio
                ? 'bg-[#1C1E21] text-white hover:bg-zinc-800'
                : 'glass-panel border-white/20 bg-white/[0.08] text-white hover:border-cyan-300/50 hover:bg-white/[0.14]'
            }`}
          >
            <Aperture className={`h-3.5 w-3.5 ${isStudio ? 'text-[#FF4D00]' : 'text-cyan-300'}`} />
            <span className="hidden sm:inline">Кадр арены</span>
          </button>
        </div>
      </div>
    </div>
  );
}
