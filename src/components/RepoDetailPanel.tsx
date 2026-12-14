import { motion } from 'framer-motion';
import {
  ChevronRight,
  Clock,
  ExternalLink,
  GitFork,
  HardDrive,
  Layers,
  Radio,
  Star,
  X,
} from 'lucide-react';
import type { AtmosphereMode, BuildingLayoutItem } from '../types/github';
import { getLanguageTheme } from '../utils/languages';
import { RollingNumber } from './RollingNumber';

interface RepoDetailPanelProps {
  building: BuildingLayoutItem;
  atmosphere: AtmosphereMode;
  onClose: () => void;
  onNextBuilding: () => void;
}

const ARCHETYPE_RU: Record<BuildingLayoutItem['archetype'], string> = {
  spire: 'ABS-Шпиль',
  datacenter: 'Алюм. дата-центр',
  'halo-tower': 'Акрил. башня',
  'glass-monolith': 'Монолит-блок',
};

function formatSize(kb: number): string {
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${kb} KB`;
}

function formatUpdatedDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function RepoDetailPanel({
  building,
  atmosphere,
  onClose,
  onNextBuilding,
}: RepoDetailPanelProps) {
  const { repo } = building;
  const isStudio = atmosphere === 'studio-model';
  const isTactical = atmosphere === 'tactical-cad';
  const langTheme = getLanguageTheme(repo.language);
  const accentColor = isStudio
    ? langTheme.studioColor
    : isTactical
      ? building.isTop3Stars
        ? '#FFB000'
        : '#38BDF8'
      : langTheme.color;

  return (
    <motion.aside
      initial={{ x: 420, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 420, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 290, damping: 30 }}
      className={`tactical-hud-scope fixed top-20 right-4 bottom-24 z-30 flex w-[calc(100vw-2rem)] max-w-[390px] flex-col overflow-hidden rounded-2xl sm:right-5 ${
        isStudio
          ? 'studio-panel text-zinc-900'
          : isTactical
            ? 'tactical-panel text-white'
            : 'glass-panel text-white'
      }`}
    >
      {/* Top precision tactile bar */}
      <div className="h-[3px] w-full" style={{ backgroundColor: accentColor }} />

      <div
        className={`flex items-start justify-between gap-3 border-b px-5 py-4 ${
          isStudio ? 'border-zinc-900/15' : 'border-white/10'
        }`}
      >
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            <span
              className={`font-mono-tech inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[10px] font-semibold ${
                isStudio
                  ? 'border-zinc-900/15 bg-[#F4F5F7] text-zinc-800'
                  : 'border-white/10 bg-white/[0.04] text-zinc-200'
              }`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: accentColor }}
              />
              {repo.language ?? 'Multi'}
            </span>
            <span
              className={`font-mono-tech rounded border px-2 py-0.5 text-[10px] tracking-wider ${
                isStudio
                  ? 'border-zinc-900/10 bg-zinc-100 text-zinc-600'
                  : 'border-white/10 bg-white/[0.03] text-zinc-400'
              }`}
            >
              {ARCHETYPE_RU[building.archetype]}
            </span>
            <span className="font-mono-tech text-[10px] text-zinc-500">
              UNIT #{String(building.index + 1).padStart(2, '0')}
            </span>
          </div>
          <h2
            className={`font-mono-tech truncate text-lg font-bold tracking-tight ${
              isStudio ? 'text-[#1C1E21]' : 'text-white'
            }`}
          >
            {repo.name}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть панель репозитория"
          className={`cursor-pointer rounded-lg border p-1.5 transition ${
            isStudio
              ? 'border-zinc-900/15 bg-[#F4F5F7] text-zinc-500 hover:border-zinc-900/40 hover:text-zinc-900'
              : 'border-white/10 bg-white/[0.04] text-zinc-400 hover:border-white/25 hover:text-white'
          }`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        <p className={`text-xs leading-relaxed ${isStudio ? 'text-zinc-600' : 'text-zinc-300'}`}>
          {repo.description || 'Описание репозитория не указано — архитектурный модуль активен в 3D-макете.'}
        </p>

        {/* Modular 2x2 Metrics */}
        <div className="grid grid-cols-2 gap-2">
          <div
            className={`rounded-xl p-3 ${
              isStudio ? 'studio-recess' : 'border border-white/10 bg-white/[0.03]'
            }`}
          >
            <div className="font-mono-tech flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
              <Star className={`h-3 w-3 ${isStudio ? 'text-[#FF4D00]' : 'text-amber-300'}`} />
              <span>Stars</span>
            </div>
            <div className="mt-1 text-lg font-bold">
              <RollingNumber value={repo.stargazers_count} compact />
            </div>
          </div>

          <div
            className={`rounded-xl p-3 ${
              isStudio ? 'studio-recess' : 'border border-white/10 bg-white/[0.03]'
            }`}
          >
            <div className="font-mono-tech flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
              <GitFork className={`h-3 w-3 ${isStudio ? 'text-[#0055FF]' : 'text-cyan-300'}`} />
              <span>Forks</span>
            </div>
            <div className="mt-1 text-lg font-bold">
              <RollingNumber value={repo.forks_count} compact />
            </div>
          </div>

          <div
            className={`rounded-xl p-3 ${
              isStudio ? 'studio-recess' : 'border border-white/10 bg-white/[0.03]'
            }`}
          >
            <div className="font-mono-tech flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
              <HardDrive className="h-3 w-3 text-zinc-500" />
              <span>Size</span>
            </div>
            <div className="font-mono-tech mt-1 text-sm font-bold tabular-nums">
              {formatSize(repo.size)}
            </div>
          </div>

          <div
            className={`rounded-xl p-3 ${
              isStudio ? 'studio-recess' : 'border border-white/10 bg-white/[0.03]'
            }`}
          >
            <div className="font-mono-tech flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
              <Clock className="h-3 w-3 text-zinc-500" />
              <span>Updated</span>
            </div>
            <div className="font-mono-tech mt-1 text-xs font-bold">
              {formatUpdatedDate(repo.updated_at)}
            </div>
          </div>
        </div>

        {/* 3D Prototype Spec Strip */}
        <div
          className={`rounded-xl p-3.5 ${
            isStudio ? 'studio-recess' : 'border border-white/10 bg-black/35'
          }`}
        >
          <div className="font-mono-tech mb-2.5 flex items-center justify-between text-[10px] font-semibold tracking-widest text-zinc-500 uppercase">
            <span className="flex items-center gap-1.5">
              <Layers className="h-3 w-3" style={{ color: accentColor }} />
              Prototype Spec
            </span>
            {building.hasDataStreams && (
              <span className={isStudio ? 'text-[#FF4D00]' : 'text-emerald-300'}>● ACTIVE BUS</span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div
              className={`rounded-lg px-2 py-2 ${
                isStudio ? 'border border-zinc-900/10 bg-white' : 'border border-white/[0.06] bg-white/[0.02]'
              }`}
            >
              <div className="font-mono-tech text-sm font-bold tabular-nums">
                {Math.round(building.height * 14)}m
              </div>
              <div className="font-mono-tech text-[9px] text-zinc-500 uppercase">Height</div>
            </div>
            <div
              className={`rounded-lg px-2 py-2 ${
                isStudio ? 'border border-zinc-900/10 bg-white' : 'border border-white/[0.06] bg-white/[0.02]'
              }`}
            >
              <div
                className={`font-mono-tech text-sm font-bold tabular-nums ${
                  isStudio ? 'text-[#FF4D00]' : 'text-amber-300'
                }`}
              >
                {building.ringCount}
              </div>
              <div className="font-mono-tech text-[9px] text-zinc-500 uppercase">Rings</div>
            </div>
            <div
              className={`rounded-lg px-2 py-2 ${
                isStudio ? 'border border-zinc-900/10 bg-white' : 'border border-white/[0.06] bg-white/[0.02]'
              }`}
            >
              <div
                className={`font-mono-tech flex items-center justify-center gap-1 text-sm font-bold tabular-nums ${
                  isStudio ? 'text-[#0055FF]' : 'text-cyan-300'
                }`}
              >
                <Radio className="h-3 w-3" />
                <span>{building.antennaCount}</span>
              </div>
              <div className="font-mono-tech text-[9px] text-zinc-500 uppercase">Masts</div>
            </div>
          </div>
        </div>

        {/* Topics */}
        {repo.topics.length > 0 && (
          <div>
            <div className="font-mono-tech mb-2 text-[10px] font-semibold tracking-widest text-zinc-500 uppercase">
              Index Tags
            </div>
            <div className="flex flex-wrap gap-1.5">
              {repo.topics.slice(0, 8).map((topic) => (
                <span
                  key={topic}
                  className={`font-mono-tech rounded border px-2 py-0.5 text-[10px] ${
                    isStudio
                      ? 'border-zinc-900/15 bg-white text-zinc-700'
                      : 'border-white/10 bg-white/[0.04] text-zinc-300'
                  }`}
                >
                  #{topic}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div
        className={`flex items-center gap-2 border-t p-4 ${
          isStudio ? 'border-zinc-900/15' : 'border-white/10'
        }`}
      >
        <a
          href={repo.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className={`font-mono-tech inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            isStudio
              ? 'bg-[#FF4D00] text-white shadow-[0_2px_0_#B83700] hover:bg-[#E64500]'
              : 'bg-white text-black hover:bg-zinc-200'
          }`}
        >
          <span>Открыть на GitHub</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <button
          type="button"
          onClick={onNextBuilding}
          className={`font-mono-tech inline-flex cursor-pointer items-center gap-1 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
            isStudio
              ? 'border-zinc-900/15 bg-[#F4F5F7] text-zinc-800 hover:border-zinc-900/40'
              : 'border-white/15 bg-white/[0.05] text-zinc-200 hover:border-white/30 hover:text-white'
          }`}
        >
          <span>Далее</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.aside>
  );
}
