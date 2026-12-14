import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Link2,
  Radar,
  X,
} from 'lucide-react';
import type { AtmosphereMode, GitForgeProfile, RpgStats } from '../types/github';
import {
  buildReadmeSnippets,
  downloadReadmeCardPng,
  generateReadmeBadgeSvg,
  type BadgeStyle,
} from '../utils/readmeBadge';
import { soundEngine } from '../utils/soundEngine';

interface ReadmeWidgetModalProps {
  profile: GitForgeProfile;
  rpg: RpgStats;
  atmosphere: AtmosphereMode;
  onClose: () => void;
  onNotify: (message: string) => void;
}

const BADGE_STYLES: Array<{
  id: BadgeStyle;
  label: string;
  dot: string;
  icon: typeof Box;
}> = [
  { id: 'studio-model', label: 'STUDIO MODEL', dot: '#FF4D00', icon: Box },
  { id: 'tactical-cad', label: 'TACTICAL CAD', dot: '#FFB000', icon: Radar },
];

export function ReadmeWidgetModal({
  profile,
  rpg,
  atmosphere,
  onClose,
  onNotify,
}: ReadmeWidgetModalProps) {
  // Default badge style automatically matches the user's current 3D atmosphere
  const [badgeStyle, setBadgeStyle] = useState<BadgeStyle>(
    atmosphere === 'tactical-cad' ? 'tactical-cad' : 'studio-model'
  );
  const [codeTab, setCodeTab] = useState<'markdown' | 'html'>('markdown');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);

  const isStudio = atmosphere === 'studio-model';
  const isTactical = atmosphere === 'tactical-cad';
  const panelCls = isStudio
    ? 'studio-panel text-[#1C1E21]'
    : isTactical
      ? 'tactical-panel text-white'
      : 'glass-panel text-white';

  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://gitforge3d.app';

  const svgMarkup = useMemo(
    () => generateReadmeBadgeSvg(profile, rpg, badgeStyle),
    [profile, rpg, badgeStyle]
  );

  const previewSrc = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`,
    [svgMarkup]
  );

  const snippets = useMemo(
    () => buildReadmeSnippets(profile.user.login, badgeStyle, origin),
    [profile.user.login, badgeStyle, origin]
  );

  const activeSnippet = codeTab === 'markdown' ? snippets.markdown : snippets.html;

  const handleCopySnippet = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(activeSnippet).catch(() => {});
    }
    soundEngine.playSelectLock();
    setCopiedCode(true);
    onNotify(
      codeTab === 'markdown'
        ? 'Markdown-сниппет для README.md скопирован'
        : 'HTML-сниппет для README.md скопирован'
    );
    window.setTimeout(() => setCopiedCode(false), 2200);
  };

  const handleCopyProfileLink = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(snippets.profileUrl).catch(() => {});
    }
    soundEngine.playSelectLock();
    setCopiedLink(true);
    onNotify(`Прямая ссылка ?user=${profile.user.login} скопирована`);
    window.setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleDownloadPng = async () => {
    setExportingPng(true);
    soundEngine.playShutterClick();
    try {
      const filename = await downloadReadmeCardPng(profile, rpg, badgeStyle);
      onNotify(`PNG-карточка высокого разрешения (${filename}) скачана`);
    } finally {
      setExportingPng(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className={`tactical-hud-scope fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md ${
        isStudio ? 'bg-zinc-900/35' : 'bg-black/75'
      }`}
    >
      <motion.div
        initial={{ scale: 0.93, y: 22, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, y: 14, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 270, damping: 27 }}
        onClick={(e) => e.stopPropagation()}
        className={`${panelCls} flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl`}
      >
        {/* Modal Header */}
        <div
          className={`flex items-center justify-between border-b px-5 py-4 sm:px-6 ${
            isStudio ? 'border-zinc-900/15' : 'border-white/15'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                isStudio
                  ? 'border-zinc-900/15 bg-[#F4F5F7]'
                  : isTactical
                    ? 'border-[#FFB000]/60 bg-[#FFB000]/10'
                    : 'border-white/15 bg-white/[0.06]'
              }`}
            >
              <Code2
                className={`h-4 w-4 ${
                  isStudio ? 'text-[#0055FF]' : isTactical ? 'text-[#FFB000]' : 'text-cyan-300'
                }`}
              />
            </div>
            <div>
              <h2 className="font-mono-tech text-sm font-bold tracking-wider uppercase sm:text-base">
                Встроить в README.md
              </h2>
              <p className="font-mono-tech text-[10px] tracking-wider text-zinc-500 uppercase">
                README BADGE &amp; SHARE // LIVE 3D LINK ?user={profile.user.login}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно встраивания README"
            className={`cursor-pointer rounded-lg border p-1.5 transition ${
              isStudio
                ? 'border-zinc-900/15 bg-[#F4F5F7] text-zinc-500 hover:text-zinc-900'
                : 'border-white/15 bg-white/[0.04] text-zinc-400 hover:text-white'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {/* Style Switcher: STUDIO MODEL vs TACTICAL CAD */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono-tech text-[10px] font-bold tracking-widest text-zinc-500 uppercase">
              Стиль карточки профиля
            </span>

            <div
              className={`flex items-center gap-1 rounded-xl border p-1 ${
                isStudio ? 'border-zinc-900/15 bg-[#ECEFF3]' : 'border-white/15 bg-black/60'
              }`}
            >
              {BADGE_STYLES.map((item) => {
                const Icon = item.icon;
                const active = badgeStyle === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playHoverTick();
                      setBadgeStyle(item.id);
                    }}
                    className={`relative flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-mono-tech text-[11px] font-bold tracking-wider transition ${
                      active
                        ? 'text-white'
                        : isStudio
                          ? 'text-zinc-600 hover:text-[#1C1E21]'
                          : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="readme-badge-style-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className={
                          isStudio
                            ? 'absolute inset-0 rounded-lg bg-[#1C1E21]'
                            : isTactical
                              ? 'absolute inset-0 border border-[#FFB000] bg-[#FFB000]/20'
                              : 'absolute inset-0 rounded-lg border border-white/20 bg-white/[0.14]'
                        }
                      />
                    )}
                    <Icon
                      className="relative z-10 h-3.5 w-3.5"
                      style={active ? { color: item.dot } : undefined}
                    />
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live High-Craft Card Preview */}
          <div
            className={`relative overflow-hidden rounded-xl border p-3 sm:p-5 ${
              badgeStyle === 'studio-model'
                ? 'border-zinc-900/15 bg-[#DFE2E6]'
                : 'border-white/15 bg-[#030406]'
            }`}
          >
            <div className="relative z-10 flex items-center justify-center">
              <img
                src={previewSrc}
                alt={`GitForge 3D README badge for @${profile.user.login}`}
                className="w-full max-w-[780px] shadow-[0_18px_48px_rgba(0,0,0,0.28)]"
              />
            </div>
          </div>

          {/* Ready-to-Copy Markdown / HTML Code Block */}
          <div
            className={`overflow-hidden rounded-xl border ${
              isStudio ? 'border-zinc-900/15 bg-[#F4F5F7]' : 'border-white/15 bg-black/60'
            }`}
          >
            <div
              className={`flex items-center justify-between border-b px-3.5 py-2 ${
                isStudio ? 'border-zinc-900/10' : 'border-white/10'
              }`}
            >
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setCodeTab('markdown')}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono-tech text-[11px] font-bold transition ${
                    codeTab === 'markdown'
                      ? isStudio
                        ? 'bg-[#1C1E21] text-white'
                        : 'bg-white/[0.14] text-white'
                      : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                >
                  <FileCode2 className="h-3.5 w-3.5" />
                  <span>Markdown</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCodeTab('html')}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono-tech text-[11px] font-bold transition ${
                    codeTab === 'html'
                      ? isStudio
                        ? 'bg-[#1C1E21] text-white'
                        : 'bg-white/[0.14] text-white'
                      : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>HTML</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopySnippet}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 font-mono-tech text-[11px] font-bold transition ${
                  isStudio
                    ? 'bg-[#1C1E21] text-white hover:bg-zinc-800'
                    : isTactical
                      ? 'bg-[#FFB000] text-black hover:bg-amber-300'
                      : 'border border-white/15 bg-white/[0.1] text-white hover:bg-white/[0.18]'
                }`}
              >
                {copiedCode ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Скопировано</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Копировать код</span>
                  </>
                )}
              </button>
            </div>

            <pre
              className={`font-mono-tech overflow-x-auto p-3.5 text-xs leading-relaxed select-all ${
                isStudio ? 'text-[#1C1E21]' : 'text-cyan-100/90'
              }`}
            >
              <code>{activeSnippet}</code>
            </pre>
          </div>

          <p className="font-mono-tech text-[11px] leading-relaxed text-zinc-500">
            Скачайте PNG-карточку (<span className={isStudio ? 'font-semibold text-[#1C1E21]' : 'text-zinc-200'}>{snippets.pngFilename}</span>), загрузите её в репозиторий профиля{' '}
            <span className={isStudio ? 'font-semibold text-[#0055FF]' : 'text-cyan-300'}>
              {profile.user.login}/{profile.user.login}
            </span>{' '}
            и вставьте Markdown-сниппет в <span className={isStudio ? 'font-semibold text-[#1C1E21]' : 'text-zinc-200'}>README.md</span> — клик по карточке сразу откроет ваш живой 3D-город.
          </p>
        </div>

        {/* Footer Actions */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2.5 border-t px-5 py-4 sm:px-6 ${
            isStudio ? 'border-zinc-900/15' : 'border-white/15'
          }`}
        >
          <button
            type="button"
            onClick={handleCopyProfileLink}
            className={`font-mono-tech inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition ${
              isStudio
                ? 'border-zinc-900/15 bg-white text-[#1C1E21] hover:border-zinc-900/40'
                : 'border-white/15 bg-white/[0.05] text-zinc-200 hover:border-white/30 hover:text-white'
            }`}
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                <span>Ссылка скопирована</span>
              </>
            ) : (
              <>
                <Link2 className={`h-3.5 w-3.5 ${isStudio ? 'text-[#0055FF]' : 'text-cyan-300'}`} />
                <span>?user={profile.user.login}</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <a
              href={snippets.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`font-mono-tech hidden h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition sm:inline-flex ${
                isStudio
                  ? 'border-zinc-900/15 bg-white text-zinc-700 hover:border-zinc-900/40'
                  : 'border-white/15 bg-white/[0.05] text-zinc-300 hover:text-white'
              }`}
            >
              <span>Открыть URL</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <motion.button
              type="button"
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              disabled={exportingPng}
              onClick={handleDownloadPng}
              className={`font-mono-tech inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-bold transition disabled:opacity-60 ${
                isStudio
                  ? 'bg-[#FF4D00] text-white shadow-[0_2px_0_#B83700] hover:bg-[#E64500]'
                  : isTactical
                    ? 'bg-[#FFB000] text-black hover:bg-amber-300'
                    : 'bg-white text-black hover:bg-zinc-200'
              }`}
            >
              <Download className="h-3.5 w-3.5" />
              <span>{exportingPng ? 'Экспорт PNG...' : 'Скачать PNG-карточку'}</span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
