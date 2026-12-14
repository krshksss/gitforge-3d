import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type { AtmosphereMode } from '../types/github';
import {
  getEnvGitHubToken,
  getStoredGitHubToken,
  setStoredGitHubToken,
} from '../services/github';
import { soundEngine } from '../utils/soundEngine';

interface TokenSettingsModalProps {
  atmosphere: AtmosphereMode;
  onSaved: () => void;
  onClose: () => void;
}

export function TokenSettingsModal({
  atmosphere,
  onSaved,
  onClose,
}: TokenSettingsModalProps) {
  const [tokenInput, setTokenInput] = useState(() => getStoredGitHubToken());
  const [showToken, setShowToken] = useState(false);

  const isStudio = atmosphere === 'studio-model';
  const isTactical = atmosphere === 'tactical-cad';
  const panelCls = isStudio
    ? 'studio-panel text-[#1C1E21]'
    : isTactical
      ? 'tactical-panel text-white'
      : 'glass-panel text-white';

  const hasStored = Boolean(getStoredGitHubToken());
  const hasEnv = Boolean(getEnvGitHubToken());

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setStoredGitHubToken(tokenInput);
    soundEngine.playSelectLock();
    onSaved();
  };

  const handleClear = () => {
    setTokenInput('');
    setStoredGitHubToken('');
    soundEngine.playHoverTick();
    onSaved();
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
        initial={{ scale: 0.94, y: 18, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, y: 12, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className={`${panelCls} w-full max-w-md overflow-hidden rounded-2xl`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between border-b px-5 py-4 ${
            isStudio ? 'border-zinc-900/15' : 'border-white/15'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                isStudio
                  ? 'border-zinc-900/15 bg-[#F4F5F7]'
                  : isTactical
                    ? 'border-[#FFB000]/60 bg-[#FFB000]/10'
                    : 'border-white/15 bg-white/[0.06]'
              }`}
            >
              <KeyRound
                className={`h-4 w-4 ${
                  isStudio ? 'text-[#FF4D00]' : isTactical ? 'text-[#FFB000]' : 'text-cyan-300'
                }`}
              />
            </div>
            <div>
              <h2 className="font-mono-tech text-xs font-bold tracking-wider uppercase sm:text-sm">
                GitHub API Token
              </h2>
              <p className="font-mono-tech text-[10px] text-zinc-500">
                Лимит: {hasStored || hasEnv ? '5 000 req/h (Активен)' : '60 req/h (Без токена)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть настройки токена"
            className={`cursor-pointer rounded-lg border p-1.5 transition ${
              isStudio
                ? 'border-zinc-900/15 bg-[#F4F5F7] text-zinc-500 hover:text-zinc-900'
                : 'border-white/15 bg-white/[0.04] text-zinc-400 hover:text-white'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {/* Status Indicator */}
          <div
            className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 font-mono-tech text-[11px] ${
              isStudio
                ? 'border-zinc-900/12 bg-[#F4F5F7] text-zinc-700'
                : 'border-white/12 bg-black/50 text-zinc-300'
            }`}
          >
            <span className="flex items-center gap-2">
              <CheckCircle2
                className={`h-3.5 w-3.5 ${
                  hasStored || hasEnv ? 'text-emerald-500' : 'text-zinc-400'
                }`}
              />
              <span>
                {hasStored
                  ? 'Персональный токен (localStorage)'
                  : hasEnv
                    ? 'Токен окружения (VITE_GITHUB_TOKEN)'
                    : 'Анонимный доступ к GitHub API'}
              </span>
            </span>
          </div>

          <div>
            <label
              htmlFor="github-pat-input"
              className="font-mono-tech mb-1.5 block text-[10px] font-bold tracking-widest text-zinc-500 uppercase"
            >
              Personal Access Token (optional)
            </label>
            <div className="relative">
              <input
                id="github-pat-input"
                type={showToken ? 'text' : 'password'}
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="ghp_... или github_pat_..."
                autoComplete="off"
                spellCheck={false}
                className={`font-mono-tech h-11 w-full rounded-xl border pr-10 pl-3.5 text-xs outline-none transition ${
                  isStudio
                    ? 'border-zinc-900/15 bg-[#F4F5F7] text-[#1C1E21] placeholder-zinc-400 focus:border-[#1C1E21] focus:bg-white'
                    : 'border-white/15 bg-black/60 text-white placeholder-zinc-500 focus:border-white/40'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowToken((v) => !v)}
                aria-label={showToken ? 'Скрыть токен' : 'Показать токен'}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer p-1 text-zinc-400 hover:text-zinc-200"
              >
                {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2 text-[11px] leading-relaxed text-zinc-500">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
            <span>
              Токен сохраняется <strong>только локально в localStorage</strong> вашего браузера и
              отправляется напрямую в <code className="font-mono-tech">api.github.com</code>.
              Достаточно прав на чтение публичных репозиториев (без галочек scope).
            </span>
          </div>

          <a
            href="https://github.com/settings/tokens/new?description=GitForge%203D%20(Public%20Read)"
            target="_blank"
            rel="noopener noreferrer"
            className={`font-mono-tech inline-flex items-center gap-1.5 text-[11px] font-semibold underline-offset-4 hover:underline ${
              isStudio ? 'text-[#0055FF]' : isTactical ? 'text-[#FFB000]' : 'text-cyan-300'
            }`}
          >
            <span>Создать бесплатный токен на GitHub</span>
            <ExternalLink className="h-3 w-3" />
          </a>

          <div className="flex items-center justify-between gap-2 pt-2">
            {hasStored ? (
              <button
                type="button"
                onClick={handleClear}
                className={`font-mono-tech inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                  isStudio
                    ? 'border-zinc-900/15 bg-white text-rose-600 hover:border-rose-400'
                    : 'border-white/15 bg-white/[0.04] text-rose-400 hover:border-rose-400/60'
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Удалить</span>
              </button>
            ) : (
              <span />
            )}

            <button
              type="submit"
              className={`font-mono-tech inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-bold transition ${
                isStudio
                  ? 'bg-[#FF4D00] text-white shadow-[0_2px_0_#B83700] hover:bg-[#E64500]'
                  : isTactical
                    ? 'bg-[#FFB000] text-black hover:bg-amber-300'
                    : 'bg-white text-black hover:bg-zinc-200'
              }`}
            >
              <span>Сохранить и обновить</span>
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
