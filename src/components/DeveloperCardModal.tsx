import { useMemo, useRef, useState, type MouseEvent } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import {
  Aperture,
  Crown,
  Download,
  Flame,
  GitCommitHorizontal,
  Globe2,
  Layers,
  Shield,
  Sparkles,
  Star,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type { AtmosphereMode, GitForgeProfile, RpgStats } from '../types/github';
import { getLanguageTheme } from '../utils/languages';
import { downloadDeveloperCardPng } from '../utils/exportPng';
import { RollingNumber } from './RollingNumber';

interface DeveloperCardModalProps {
  profile: GitForgeProfile;
  rpg: RpgStats;
  atmosphere: AtmosphereMode;
  onClose: () => void;
  onCaptureCinematic: () => void;
}

const RARITY_STYLES: Record<string, string> = {
  MYTHIC: 'border-amber-300/60 bg-amber-400/15 text-amber-200',
  LEGENDARY: 'border-fuchsia-300/60 bg-fuchsia-400/15 text-fuchsia-200',
  EPIC: 'border-violet-300/60 bg-violet-400/15 text-violet-200',
  RARE: 'border-cyan-300/60 bg-cyan-400/15 text-cyan-200',
  COMMON: 'border-white/20 bg-white/10 text-zinc-200',
};

function buildSerialNumber(login: string, level: number): string {
  let hash = 0;
  for (let i = 0; i < login.length; i++) {
    hash = (hash * 31 + login.charCodeAt(i)) % 9999;
  }
  const code = String(Math.abs(hash)).padStart(4, '0');
  return `GF3D-${code}-L${String(level).padStart(2, '0')}`;
}

/** Crisp deterministic SVG barcode for the physical technical punch-card */
function TechnicalBarcode({ seed }: { seed: string }) {
  const bars = useMemo(() => {
    const out: Array<{ x: number; w: number }> = [];
    let x = 2;
    for (let i = 0; i < 42; i++) {
      const ch = seed.charCodeAt(i % seed.length) + i * 17;
      const w = ch % 5 === 0 ? 3.2 : ch % 3 === 0 ? 2.1 : 1.1;
      const gap = ch % 4 === 0 ? 2.4 : 1.3;
      out.push({ x, w });
      x += w + gap;
      if (x > 164) break;
    }
    return out;
  }, [seed]);

  return (
    <svg width="168" height="28" viewBox="0 0 168 28" className="shrink-0">
      {bars.map((b, idx) => (
        <rect key={idx} x={b.x} y={1} width={b.w} height={26} fill="#1C1E21" />
      ))}
    </svg>
  );
}

export function DeveloperCardModal({
  profile,
  rpg,
  atmosphere,
  onClose,
  onCaptureCinematic,
}: DeveloperCardModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [exportingCard, setExportingCard] = useState(false);

  const isStudio = atmosphere === 'studio-model';
  const serial = useMemo(
    () => buildSerialNumber(profile.user.login, rpg.level),
    [profile.user.login, rpg.level]
  );

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const rotateX = useSpring(rawRotateX, { stiffness: 210, damping: 22 });
  const rotateY = useSpring(rawRotateY, { stiffness: 210, damping: 22 });
  const smoothGlareX = useSpring(glareX, { stiffness: 240, damping: 24 });
  const smoothGlareY = useSpring(glareY, { stiffness: 240, damping: 24 });

  const glareBackground = useMotionTemplate`radial-gradient(circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(255,255,255,0.24) 0%, rgba(56,189,248,0.14) 28%, rgba(232,121,249,0.1) 52%, transparent 74%)`;
  const rainbowFoil = useMotionTemplate`linear-gradient(115deg, transparent 15%, rgba(34,211,238,0.18) ${smoothGlareX}%, rgba(232,121,249,0.18) calc(${smoothGlareX}% + 14%), rgba(250,204,21,0.14) calc(${smoothGlareX}% + 26%), transparent 85%)`;
  const studioSheen = useMotionTemplate`radial-gradient(circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(255,255,255,0.52) 0%, rgba(255,255,255,0.08) 42%, transparent 70%)`;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawRotateY.set((px - 0.5) * 20);
    rawRotateX.set((0.5 - py) * 20);
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handleMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    glareX.set(50);
    glareY.set(50);
  };

  const handleDownloadCard = async () => {
    setExportingCard(true);
    try {
      await downloadDeveloperCardPng(profile, rpg, atmosphere);
    } finally {
      setExportingCard(false);
    }
  };

  const statItems = [
    {
      label: 'Архитектура',
      code: 'ARC',
      value: rpg.stats.architecture,
      icon: Layers,
      barGradient: 'from-sky-400 to-cyan-200',
      textColor: 'text-cyan-300',
      studioColor: '#0055FF',
    },
    {
      label: 'Популярность',
      code: 'POP',
      value: rpg.stats.popularity,
      icon: Flame,
      barGradient: 'from-amber-400 to-yellow-200',
      textColor: 'text-amber-300',
      studioColor: '#FF4D00',
    },
    {
      label: 'Скорость',
      code: 'VEL',
      value: rpg.stats.speed,
      icon: Zap,
      barGradient: 'from-emerald-400 to-teal-200',
      textColor: 'text-emerald-300',
      studioColor: '#F5B800',
    },
    {
      label: 'Мультиязычность',
      code: 'PLG',
      value: rpg.stats.polyglot,
      icon: Globe2,
      barGradient: 'from-fuchsia-400 to-violet-200',
      textColor: 'text-fuchsia-300',
      studioColor: '#1C1E21',
    },
  ];

  // === STUDIO MODEL: BRAUN / TE TACTILE TECHNICAL PASSPORT PUNCH-CARD ===
  if (isStudio) {
    const topLangColor = getLanguageTheme(rpg.topLanguage).studioColor;

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/35 p-4 backdrop-blur-md"
      >
        <motion.div
          initial={{ scale: 0.92, y: 24, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.94, y: 18, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 270, damping: 26 }}
          onClick={(e) => e.stopPropagation()}
          className="flex w-full max-w-[490px] flex-col items-center gap-3.5"
          style={{ perspective: 1200 }}
        >
          {/* Physical Die-Cut Technical Punch-Card */}
          <motion.div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
            className="relative w-full overflow-hidden rounded-2xl border border-zinc-900/20 bg-[#F7F8FA] text-[#1C1E21] shadow-[0_24px_60px_rgba(15,23,42,0.22),inset_0_1px_0_#ffffff]"
          >
            {/* Subtle matte ceramic specular reflection */}
            <motion.div
              className="pointer-events-none absolute inset-0 z-20"
              style={{ background: studioSheen }}
            />

            {/* Top Signal Orange calibration notch strip */}
            <div className="flex h-2 w-full">
              <div className="w-14 bg-[#FF4D00]" />
              <div className="w-8 bg-[#0055FF]" />
              <div className="w-6 bg-[#F5B800]" />
              <div className="flex-1 bg-[#1C1E21]" />
            </div>

            <div className="relative z-10 flex">
              {/* Left Perforated Punch-Card Margin */}
              <div className="flex w-10 shrink-0 flex-col items-center justify-between border-r border-dashed border-zinc-900/20 bg-[#ECEFF3] py-5">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-3.5 w-3.5 rounded-full border border-zinc-900/20 bg-[#DFE2E6] shadow-[inset_0_1px_2px_rgba(0,0,0,0.22)]"
                  />
                ))}
              </div>

              {/* Main Engraved Specification Card Body */}
              <div className="flex-1 p-5">
                {/* Header & Serial */}
                <div className="flex items-start justify-between border-b border-zinc-900/15 pb-3">
                  <div>
                    <div className="font-mono-tech text-[9px] font-bold tracking-[0.2em] text-zinc-500 uppercase">
                      TECHNICAL PASSPORT // PUNCH-CARD
                    </div>
                    <div className="font-mono-tech mt-0.5 text-xs font-bold tracking-wider text-[#1C1E21]">
                      SN: {serial}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono-tech rounded border border-zinc-900/20 bg-[#1C1E21] px-2 py-0.5 text-[9px] font-bold tracking-widest text-white">
                      {rpg.rarity}
                    </span>
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Закрыть паспорт"
                      className="cursor-pointer rounded-lg border border-zinc-900/15 bg-white p-1 text-zinc-500 transition hover:border-zinc-900/40 hover:text-zinc-900"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Identity Bay (Recessed Embossed Well) */}
                <div className="mt-4 flex items-center gap-4">
                  <div className="relative shrink-0">
                    <div className="rounded-xl border border-zinc-900/15 bg-[#E6E9EE] p-1 shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)]">
                      <img
                        src={profile.user.avatar_url}
                        alt={profile.user.login}
                        className="h-18 w-18 rounded-lg object-cover grayscale-[15%]"
                        style={{ width: 72, height: 72 }}
                      />
                    </div>
                    <div className="font-mono-tech absolute -right-1.5 -bottom-1.5 rounded bg-[#FF4D00] px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                      LVL&nbsp;<RollingNumber value={rpg.level} duration={0.9} />
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-mono-tech truncate text-lg font-bold tracking-tight text-[#1C1E21]">
                      {profile.user.name}
                    </h3>
                    <div
                      className="font-mono-tech text-xs font-semibold"
                      style={{ color: topLangColor }}
                    >
                      @{profile.user.login}
                    </div>
                    {profile.user.bio && (
                      <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-zinc-600">
                        {profile.user.bio}
                      </p>
                    )}
                  </div>
                </div>

                {/* Debossed Character Class Plate */}
                <div className="studio-recess mt-4 rounded-xl p-3">
                  <div className="font-mono-tech flex items-center justify-between text-[9px] font-bold tracking-widest text-zinc-500 uppercase">
                    <span>CLASS // {rpg.classTitleEn}</span>
                    <span>XP {rpg.xpPercent}%</span>
                  </div>
                  <div className="font-mono-tech mt-0.5 text-base font-bold text-[#1C1E21]">
                    {rpg.characterClass}
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-600">{rpg.classDescription}</p>
                </div>

                {/* Modular Counters */}
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div className="studio-recess rounded-lg px-2.5 py-2">
                    <div className="font-mono-tech text-[9px] font-bold tracking-widest text-zinc-500 uppercase">
                      STARS
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-[#1C1E21]">
                      <RollingNumber value={rpg.totalStars} compact />
                    </div>
                  </div>
                  <div className="studio-recess rounded-lg px-2.5 py-2">
                    <div className="font-mono-tech text-[9px] font-bold tracking-widest text-zinc-500 uppercase">
                      COMMITS
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-[#1C1E21]">
                      <RollingNumber value={rpg.estimatedCommits} compact />
                    </div>
                  </div>
                  <div className="studio-recess rounded-lg px-2.5 py-2">
                    <div className="font-mono-tech text-[9px] font-bold tracking-widest text-zinc-500 uppercase">
                      FOLLOWERS
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-[#1C1E21]">
                      <RollingNumber value={profile.user.followers} compact />
                    </div>
                  </div>
                </div>

                {/* 4 Calibrated Braun / TE Linear Instrument Meters */}
                <div className="mt-4 space-y-2.5">
                  {statItems.map((stat, idx) => (
                    <div key={stat.label}>
                      <div className="font-mono-tech mb-1 flex items-center justify-between text-[11px]">
                        <span className="flex items-center gap-1.5 font-semibold text-zinc-700">
                          <span
                            className="inline-block h-2 w-2 rounded-full"
                            style={{ backgroundColor: stat.studioColor }}
                          />
                          {stat.label}
                          <span className="text-[9px] text-zinc-400">[{stat.code}]</span>
                        </span>
                        <RollingNumber
                          value={stat.value}
                          duration={0.95}
                          className="text-xs font-bold text-[#1C1E21]"
                        />
                      </div>
                      <div className="relative h-2 w-full overflow-hidden rounded-sm border border-zinc-900/15 bg-[#E6E9EE]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${stat.value}%` }}
                          transition={{
                            duration: 0.9,
                            delay: 0.12 + idx * 0.08,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="h-full"
                          style={{ backgroundColor: stat.studioColor }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer Technical Barcode + Stack */}
                <div className="mt-4 flex items-end justify-between gap-3 border-t border-zinc-900/15 pt-3.5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap gap-1">
                      {rpg.uniqueLanguages.slice(0, 3).map((lang) => (
                        <span
                          key={lang}
                          className="font-mono-tech inline-flex items-center gap-1 rounded border border-zinc-900/15 bg-white px-1.5 py-0.5 text-[9px] font-semibold text-zinc-700"
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: getLanguageTheme(lang).studioColor }}
                          />
                          {lang}
                        </span>
                      ))}
                    </div>
                    <div className="font-mono-tech mt-1.5 text-[9px] tracking-widest text-zinc-400 uppercase">
                      GITFORGE STUDIO // VERIFIED SPEC
                    </div>
                  </div>
                  <TechnicalBarcode seed={`${serial}-${profile.user.login}`} />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Studio Export Action Keys */}
          <div className="flex w-full gap-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.985 }}
              disabled={exportingCard}
              onClick={handleDownloadCard}
              className="font-mono-tech inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FF4D00] px-4 py-2.5 text-xs font-bold text-white shadow-[0_2px_0_#B83700] transition hover:bg-[#E64500] disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{exportingCard ? 'Рендеринг...' : 'Скачать техпаспорт (PNG)'}</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.985 }}
              onClick={onCaptureCinematic}
              className="studio-panel font-mono-tech inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-[#1C1E21] transition hover:bg-white"
            >
              <Aperture className="h-3.5 w-3.5 text-[#FF4D00]" />
              <span>Кадр</span>
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // === DARK MODES: HOLOGRAPHIC RPG DEVELOPER PASSPORT ===
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xl"
    >
      <motion.div
        initial={{ scale: 0.9, y: 28, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-[450px] flex-col items-center gap-3.5"
        style={{ perspective: 1200 }}
      >
        <motion.div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            rotateX,
            rotateY,
            transformStyle: 'preserve-3d',
          }}
          className="holo-border relative w-full rounded-[26px] p-[1.5px] shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
        >
          <div className="relative overflow-hidden rounded-[24.5px] bg-gradient-to-br from-[#060912] via-[#0a0f1e] to-[#0c0818] p-5 sm:p-6">
            <motion.div
              className="pointer-events-none absolute inset-0 z-20 mix-blend-screen"
              style={{ background: glareBackground }}
            />
            <motion.div
              className="pointer-events-none absolute inset-0 z-20 opacity-70 mix-blend-color-dodge"
              style={{ background: rainbowFoil }}
            />

            <div
              className="pointer-events-none absolute inset-0 opacity-15"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)',
                backgroundSize: '28px 28px',
              }}
            />

            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="h-3.5 w-3.5 text-cyan-300" />
                <span className="font-mono-tech text-[10px] font-semibold tracking-widest text-zinc-400 uppercase">
                  Developer Passport // {serial}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`font-mono-tech inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider ${RARITY_STYLES[rpg.rarity]}`}
                >
                  <Crown className="h-3 w-3" />
                  {rpg.rarity}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Закрыть паспорт"
                  className="cursor-pointer rounded-full border border-white/10 bg-white/[0.05] p-1.5 text-zinc-400 transition hover:border-white/25 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="relative z-10 mt-4 flex items-center gap-4">
              <div className="relative shrink-0">
                <div
                  className="absolute -inset-1 rounded-full opacity-65 blur-sm"
                  style={{
                    background: `linear-gradient(135deg, ${rpg.primaryColor}, ${rpg.secondaryColor})`,
                  }}
                />
                <img
                  src={profile.user.avatar_url}
                  alt={profile.user.login}
                  className="relative h-20 w-20 rounded-full border border-white/60 object-cover"
                />
                <div className="font-mono-tech absolute -right-1 -bottom-1 rounded-lg border border-white/20 bg-black/90 px-2 py-0.5 text-[10px] font-bold text-white">
                  LVL&nbsp;<RollingNumber value={rpg.level} duration={0.9} />
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="font-display truncate text-xl font-extrabold text-white">
                  {profile.user.name}
                </h3>
                <div
                  className="font-mono-tech text-xs font-medium"
                  style={{ color: rpg.primaryColor }}
                >
                  @{profile.user.login}
                </div>
                {profile.user.bio && (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-zinc-400">
                    {profile.user.bio}
                  </p>
                )}
              </div>
            </div>

            <div className="relative z-10 mt-4 rounded-2xl border border-white/10 bg-black/40 p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech flex items-center gap-1.5 text-[10px] font-semibold tracking-widest text-cyan-300 uppercase">
                  <Sparkles className="h-3 w-3" />
                  <span>{rpg.classTitleEn}</span>
                </span>
                <span className="font-mono-tech text-[10px] tabular-nums text-zinc-500">
                  XP {rpg.xpPercent}%
                </span>
              </div>
              <div className="font-display mt-1 text-lg font-bold text-white">
                {rpg.characterClass}
              </div>
              <p className="mt-0.5 text-xs text-zinc-400">{rpg.classDescription}</p>
            </div>

            <div className="relative z-10 mt-3 grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-2 text-center">
                <div className="font-mono-tech flex items-center justify-center gap-1 text-[9px] tracking-widest text-zinc-500 uppercase">
                  <Star className="h-2.5 w-2.5 text-amber-300" />
                  <span>Stars</span>
                </div>
                <div className="mt-0.5 text-sm font-bold text-white">
                  <RollingNumber value={rpg.totalStars} compact />
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-2 text-center">
                <div className="font-mono-tech flex items-center justify-center gap-1 text-[9px] tracking-widest text-zinc-500 uppercase">
                  <GitCommitHorizontal className="h-2.5 w-2.5 text-cyan-300" />
                  <span>Commits</span>
                </div>
                <div className="mt-0.5 text-sm font-bold text-white">
                  <RollingNumber value={rpg.estimatedCommits} compact />
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-2 text-center">
                <div className="font-mono-tech flex items-center justify-center gap-1 text-[9px] tracking-widest text-zinc-500 uppercase">
                  <Users className="h-2.5 w-2.5 text-violet-300" />
                  <span>Followers</span>
                </div>
                <div className="mt-0.5 text-sm font-bold text-white">
                  <RollingNumber value={profile.user.followers} compact />
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-4 space-y-2.5">
              {statItems.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-medium text-zinc-200">
                        <Icon className={`h-3.5 w-3.5 ${stat.textColor}`} />
                        {stat.label}
                      </span>
                      <RollingNumber
                        value={stat.value}
                        duration={0.95}
                        className={`text-xs font-bold ${stat.textColor}`}
                      />
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${stat.value}%` }}
                        transition={{
                          duration: 0.95,
                          delay: 0.14 + idx * 0.08,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className={`h-full rounded-full bg-gradient-to-r ${stat.barGradient}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="relative z-10 mt-4 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-3">
              {rpg.uniqueLanguages.slice(0, 5).map((lang) => {
                const theme = getLanguageTheme(lang);
                return (
                  <span
                    key={lang}
                    className="font-mono-tech inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-zinc-300"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: theme.color }}
                    />
                    {lang}
                  </span>
                );
              })}
            </div>
          </div>
        </motion.div>

        <div className="flex w-full gap-2">
          <motion.button
            type="button"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            disabled={exportingCard}
            onClick={handleDownloadCard}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{exportingCard ? 'Рендеринг...' : 'Скачать паспорт (PNG)'}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            onClick={onCaptureCinematic}
            className="glass-panel inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-white transition hover:border-white/25"
          >
            <Aperture className="h-3.5 w-3.5 text-cyan-300" />
            <span>Кино-кадр</span>
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
