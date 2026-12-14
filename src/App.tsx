import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { fetchGitHubProfile, hasActiveGitHubToken } from './services/github';
import { buildCityLayout, computeRpgStats } from './utils/rpg';
import { computeBattleResult } from './utils/battle';
import { downloadCinematicFrame } from './utils/exportPng';
import { soundEngine } from './utils/soundEngine';
import { detectDefaultQuality } from './utils/qualityPresets';
import { disposeFacadeTextureCaches } from './utils/windowTextures';
import type {
  AppExperienceMode,
  AtmosphereMode,
  BattleResult,
  BuildingLayoutItem,
  GitForgeProfile,
  QualityPreset,
} from './types/github';
import { CityScene } from './components/CityScene';
import { LandingOverlay } from './components/LandingOverlay';
import { CityHUD } from './components/CityHUD';
import { RepoDetailPanel } from './components/RepoDetailPanel';
import { DeveloperCardModal } from './components/DeveloperCardModal';
import { ModeSwitcher } from './components/ModeSwitcher';
import { BattleSetupOverlay } from './components/BattleSetupOverlay';
import { BattleHUD } from './components/BattleHUD';
import { ReadmeWidgetModal } from './components/ReadmeWidgetModal';
import { TacticalTelemetryTicker } from './components/TacticalTelemetryTicker';
import { TokenSettingsModal } from './components/TokenSettingsModal';
import type { BattleCameraPhase } from './components/city/CameraController';

export default function App() {
  // Check URL params synchronously on first render so ?user=username skips landing screen immediately without flash!
  const initialQuery = useMemo(() => {
    if (typeof window === 'undefined') return { user: null, p1: null, p2: null };
    const params = new URLSearchParams(window.location.search);
    return {
      user: params.get('user')?.trim() || null,
      p1: params.get('p1')?.trim() || null,
      p2: params.get('p2')?.trim() || null,
    };
  }, []);

  const [experience, setExperience] = useState<AppExperienceMode>(() =>
    initialQuery.p1 && initialQuery.p2 ? 'battle' : 'solo'
  );
  const [mode, setMode] = useState<'landing' | 'city'>(() =>
    initialQuery.user ? 'city' : 'landing'
  );
  const [loading, setLoading] = useState(false);

  // Solo state
  const [profile, setProfile] = useState<GitForgeProfile | null>(null);

  // VS Battle state
  const [battle, setBattle] = useState<BattleResult | null>(null);
  const [battlePhase, setBattlePhase] = useState<BattleCameraPhase>('setup');
  const [showBattleVerdict, setShowBattleVerdict] = useState(false);
  const [lastBattleP1, setLastBattleP1] = useState(initialQuery.p1 || 'torvalds');
  const [lastBattleP2, setLastBattleP2] = useState(initialQuery.p2 || 'gvanrossum');

  // Shared 3D & UI controls — DEFAULT THEME: STUDIO MODEL, AUTO-DETECTED QUALITY (MEDIUM/LITE)
  const [atmosphere, setAtmosphere] = useState<AtmosphereMode>('studio-model');
  const [quality, setQuality] = useState<QualityPreset>(() => detectDefaultQuality());
  const isStudio = atmosphere === 'studio-model';
  const isTactical = atmosphere === 'tactical-cad';
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingLayoutItem | null>(null);
  const [passportOpen, setPassportOpen] = useState(false);
  const [readmeModalOpen, setReadmeModalOpen] = useState(false);
  const [tokenModalOpen, setTokenModalOpen] = useState(false);
  const [hasToken, setHasToken] = useState(() => hasActiveGitHubToken());
  const [autopilot, setAutopilot] = useState(false);
  const [muted, setMuted] = useState(false);
  const [capturingFrame, setCapturingFrame] = useState(false);
  const [shutterFlash, setShutterFlash] = useState(false);
  const [generationId, setGenerationId] = useState(0);
  const [resetTrigger, setResetTrigger] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const webglCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const verdictTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  const buildings = useMemo(() => {
    if (!profile) return [];
    return buildCityLayout(profile.repos);
  }, [profile]);

  const rpg = useMemo(() => {
    if (!profile) return null;
    return computeRpgStats(profile.user, profile.repos);
  }, [profile]);

  const handleGenerateWorld = useCallback(async (username: string) => {
    const clean = username.trim().replace(/^@/, '') || 'shadcn';
    setLoading(true);
    setSelectedBuilding(null);
    setPassportOpen(false);
    setReadmeModalOpen(false);
    setAutopilot(false);

    // Sync ?user= query param cleanly into URL
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('p1');
      url.searchParams.delete('p2');
      url.searchParams.set('user', clean);
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore if restricted
    }

    try {
      const data = await fetchGitHubProfile(clean);
      // Release previous profile's procedural facade CanvasTextures before building new skyline
      disposeFacadeTextureCaches();
      setProfile(data);
      setExperience('solo');
      setMode('city');
      setGenerationId((id) => id + 1);
      soundEngine.playCityWhoosh();
    } finally {
      setLoading(false);
    }
  }, []);

  const handleStartDuel = useCallback(async (rawP1: string, rawP2: string) => {
    const p1Name = rawP1.trim().replace(/^@/, '') || 'torvalds';
    const p2Name = rawP2.trim().replace(/^@/, '') || 'gvanrossum';

    setLoading(true);
    setSelectedBuilding(null);
    setPassportOpen(false);
    setAutopilot(false);
    setShowBattleVerdict(false);
    setLastBattleP1(p1Name);
    setLastBattleP2(p2Name);

    if (verdictTimerRef.current) {
      window.clearTimeout(verdictTimerRef.current);
    }

    // Persist matchup in URL query params so link sharing works immediately
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('user');
      url.searchParams.set('p1', p1Name);
      url.searchParams.set('p2', p2Name);
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore if restricted
    }

    try {
      const [prof1, prof2] = await Promise.all([
        fetchGitHubProfile(p1Name),
        fetchGitHubProfile(p2Name),
      ]);
      disposeFacadeTextureCaches();
      const result = computeBattleResult(prof1, prof2);
      setBattle(result);
      setExperience('battle');
      setBattlePhase('intro');
      setGenerationId((id) => id + 1);
      soundEngine.playCityWhoosh();

      // After both cities emerge across the energy rift, zoom camera onto the winner & illuminate WINNER crown!
      verdictTimerRef.current = window.setTimeout(() => {
        setBattlePhase('verdict');
        setShowBattleVerdict(true);
        soundEngine.playVictoryFanfare();
      }, 2400);
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-launch VS BATTLE (?p1=...&p2=...) OR Solo City (?user=...) from URL query params
  useEffect(() => {
    if (initialQuery.p1 && initialQuery.p2) {
      setExperience('battle');
      void handleStartDuel(initialQuery.p1, initialQuery.p2);
    } else if (initialQuery.user) {
      setExperience('solo');
      setMode('city');
      void handleGenerateWorld(initialQuery.user);
    }
    return () => {
      if (verdictTimerRef.current) window.clearTimeout(verdictTimerRef.current);
    };
  }, [initialQuery, handleStartDuel, handleGenerateWorld]);

  const handleExperienceSwitch = useCallback(
    (next: AppExperienceMode) => {
      if (next === experience) return;
      soundEngine.playHoverTick();
      setSelectedBuilding(null);
      setPassportOpen(false);
      setAutopilot(false);
      setExperience(next);

      if (next === 'solo') {
        // Clear duel params when returning to solo world
        try {
          const url = new URL(window.location.href);
          if (url.searchParams.has('p1') || url.searchParams.has('p2')) {
            url.searchParams.delete('p1');
            url.searchParams.delete('p2');
            window.history.replaceState({}, '', url.toString());
          }
        } catch {
          // ignore
        }
      } else if (!battle) {
        setBattlePhase('setup');
      }
    },
    [experience, battle]
  );

  const handleCopyDuelLink = useCallback(() => {
    if (!battle) return;
    const shareUrl = `${window.location.origin}/?p1=${encodeURIComponent(
      battle.p1.user.login
    )}&p2=${encodeURIComponent(battle.p2.user.login)}`;
    window.history.replaceState({}, '', shareUrl);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    soundEngine.playSelectLock();
    showToast(`Ссылка на дуэль скопирована: ?p1=${battle.p1.user.login}&p2=${battle.p2.user.login}`);
  }, [battle, showToast]);

  const handleOpenPassport = useCallback(() => {
    setReadmeModalOpen(false);
    setPassportOpen(true);
    soundEngine.playPassportChime();
  }, []);

  const handleOpenReadmeModal = useCallback(() => {
    setPassportOpen(false);
    setReadmeModalOpen(true);
    soundEngine.playPassportChime();
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleToggleAutopilot = useCallback(() => {
    setSelectedBuilding(null);
    if (experience === 'battle' && battlePhase === 'verdict') {
      setBattlePhase('overview');
    }
    setAutopilot((prev) => {
      const next = !prev;
      soundEngine.playHoverTick();
      if (next) showToast('Режим кино-облёта активирован');
      return next;
    });
  }, [experience, battlePhase, showToast]);

  const handleCaptureCinematic = useCallback(async () => {
    const activeProfile =
      experience === 'battle' && battle
        ? battle.winner === 'p2'
          ? battle.p2
          : battle.p1
        : profile;
    const activeRpg =
      experience === 'battle' && battle
        ? battle.winner === 'p2'
          ? battle.p2Rpg
          : battle.p1Rpg
        : rpg;

    if (!activeProfile || !activeRpg || capturingFrame) return;

    setPassportOpen(false);
    setCapturingFrame(true);
    soundEngine.playShutterClick();

    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    );

    setShutterFlash(true);
    try {
      const ok = await downloadCinematicFrame(
        webglCanvasRef.current,
        activeProfile,
        activeRpg,
        atmosphere
      );
      if (ok) {
        showToast('Кинематографичный кадр с QR-кодом сохранён (PNG)');
      }
    } finally {
      window.setTimeout(() => {
        setShutterFlash(false);
        setCapturingFrame(false);
      }, 220);
    }
  }, [experience, battle, profile, rpg, atmosphere, capturingFrame, showToast]);

  const handleResetCamera = useCallback(() => {
    setSelectedBuilding(null);
    setAutopilot(false);
    if (experience === 'battle' && battle) {
      setBattlePhase('overview');
    }
    setResetTrigger((t) => t + 1);
  }, [experience, battle]);

  const handleFocusBattleWinner = useCallback(() => {
    if (!battle) return;
    setSelectedBuilding(null);
    setAutopilot(false);
    setBattlePhase('verdict');
    soundEngine.playSelectLock();
  }, [battle]);

  const handleSelectBuilding = useCallback((building: BuildingLayoutItem | null) => {
    if (building) {
      setAutopilot(false);
    }
    setSelectedBuilding(building);
  }, []);

  const activeBuildingsList = useMemo(() => {
    if (experience === 'battle' && battle) {
      return [...battle.p1Buildings, ...battle.p2Buildings];
    }
    return buildings;
  }, [experience, battle, buildings]);

  const handleNextBuilding = useCallback(() => {
    if (activeBuildingsList.length === 0) return;
    setAutopilot(false);
    soundEngine.playSelectLock();
    if (!selectedBuilding) {
      setSelectedBuilding(activeBuildingsList[0]);
      return;
    }
    const idx = activeBuildingsList.findIndex(
      (b) => b.repo.id === selectedBuilding.repo.id && b.faction === selectedBuilding.faction
    );
    setSelectedBuilding(activeBuildingsList[(idx + 1) % activeBuildingsList.length]);
  }, [activeBuildingsList, selectedBuilding]);

  const handleOpenTokenSettings = useCallback(() => {
    setPassportOpen(false);
    setReadmeModalOpen(false);
    setTokenModalOpen(true);
    soundEngine.playHoverTick();
  }, []);

  const handleTokenSaved = useCallback(() => {
    const active = hasActiveGitHubToken();
    setHasToken(active);
    setTokenModalOpen(false);
    showToast(
      active
        ? 'GitHub Token сохранён локально — обновляю данные...'
        : 'GitHub Token удалён из браузера'
    );
    // Immediately refresh active city or battle with new token!
    if (experience === 'battle' && battle) {
      void handleStartDuel(battle.p1.user.login, battle.p2.user.login);
    } else if (experience === 'solo' && profile) {
      void handleGenerateWorld(profile.user.login);
    }
  }, [experience, battle, profile, handleStartDuel, handleGenerateWorld, showToast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (tokenModalOpen) {
        setTokenModalOpen(false);
      } else if (readmeModalOpen) {
        setReadmeModalOpen(false);
      } else if (passportOpen) {
        setPassportOpen(false);
      } else if (selectedBuilding) {
        handleResetCamera();
      } else if (autopilot) {
        setAutopilot(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tokenModalOpen, readmeModalOpen, passportOpen, selectedBuilding, autopilot, handleResetCamera]);

  const hideAllHud = capturingFrame;

  return (
    <main
      data-theme={atmosphere}
      className={`relative h-screen w-screen overflow-hidden select-none transition-colors duration-300 ${
        isStudio
          ? 'bg-[#EAECEF] text-[#1C1E21]'
          : isTactical
            ? 'bg-[#050608] text-white'
            : 'bg-[#03050a] text-white'
      }`}
    >
      {/* Live 3D WebGL Scene (Solo World + VS Battle Dual Arena) */}
      <CityScene
        experience={experience}
        mode={mode}
        buildings={buildings}
        battle={battle}
        battlePhase={battlePhase}
        showBattleVerdict={showBattleVerdict}
        atmosphere={atmosphere}
        quality={quality}
        accentColor={rpg?.primaryColor ?? '#38bdf8'}
        activityScore={rpg?.activityScore ?? 0.55}
        generationId={generationId}
        selectedBuilding={selectedBuilding}
        autopilot={autopilot}
        hideTooltips={passportOpen || readmeModalOpen || tokenModalOpen || hideAllHud}
        resetTrigger={resetTrigger}
        onSelectBuilding={handleSelectBuilding}
        onUserCameraInteract={() => {
          setAutopilot(false);
          if (experience === 'battle' && battlePhase === 'verdict') {
            setBattlePhase('overview');
          }
        }}
        onCanvasReady={(canvas) => {
          webglCanvasRef.current = canvas;
        }}
      />

      {/* Top-Center Mode Switcher: SOLO WORLD | VS BATTLE */}
      {!hideAllHud && (
        <ModeSwitcher
          experience={experience}
          atmosphere={atmosphere}
          onChange={handleExperienceSwitch}
        />
      )}

      {/* SOLO: Landing Screen */}
      <AnimatePresence>
        {experience === 'solo' && mode === 'landing' && (
          <LandingOverlay
            loading={loading}
            isStudio={isStudio}
            onGenerate={handleGenerateWorld}
          />
        )}
      </AnimatePresence>

      {/* Minimal loader when deep-linking directly via ?user=username */}
      <AnimatePresence>
        {experience === 'solo' && mode === 'city' && !profile && loading && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`font-mono-tech fixed top-1/2 left-1/2 z-30 flex -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-xl px-5 py-3 text-xs ${
              isStudio ? 'studio-panel text-[#1C1E21]' : 'glass-panel text-zinc-200'
            }`}
          >
            <span
              className={`h-2 w-2 animate-ping rounded-full ${
                isStudio ? 'bg-[#FF4D00]' : 'bg-cyan-400'
              }`}
            />
            <span>Построение 3D-макета @{initialQuery.user}...</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SOLO: Editorial Glassmorphism HUD */}
      <AnimatePresence>
        {experience === 'solo' && mode === 'city' && profile && rpg && !hideAllHud && (
          <CityHUD
            profile={profile}
            rpg={rpg}
            atmosphere={atmosphere}
            quality={quality}
            loading={loading}
            autopilot={autopilot}
            muted={muted}
            hasToken={hasToken}
            buildingCount={buildings.length}
            hasSelectedBuilding={Boolean(selectedBuilding)}
            onAtmosphereChange={(next) => {
              soundEngine.playHoverTick();
              setAtmosphere(next);
            }}
            onQualityChange={(q) => {
              soundEngine.playHoverTick();
              setQuality(q);
              showToast(`Качество графики: ${q.toUpperCase()}`);
            }}
            onToggleAutopilot={handleToggleAutopilot}
            onToggleMute={handleToggleMute}
            onOpenTokenSettings={handleOpenTokenSettings}
            onOpenPassport={handleOpenPassport}
            onOpenReadmeModal={handleOpenReadmeModal}
            onCaptureCinematic={handleCaptureCinematic}
            onResetCamera={handleResetCamera}
            onSearchUser={handleGenerateWorld}
            onReturnHome={() => {
              setSelectedBuilding(null);
              setPassportOpen(false);
              setReadmeModalOpen(false);
              setAutopilot(false);
              setMode('landing');
              try {
                const url = new URL(window.location.href);
                url.searchParams.delete('user');
                window.history.replaceState({}, '', url.toString());
              } catch {
                // ignore
              }
            }}
          />
        )}
      </AnimatePresence>

      {/* VS BATTLE: Setup Overlay */}
      <AnimatePresence>
        {experience === 'battle' && battlePhase === 'setup' && (
          <BattleSetupOverlay
            initialP1={lastBattleP1}
            initialP2={lastBattleP2}
            loading={loading}
            isStudio={isStudio}
            onStartDuel={handleStartDuel}
          />
        )}
      </AnimatePresence>

      {/* VS BATTLE: Active Arena HUD + Comparative Verdict Drawer */}
      <AnimatePresence>
        {experience === 'battle' && battle && battlePhase !== 'setup' && !hideAllHud && (
          <BattleHUD
            battle={battle}
            showVerdict={showBattleVerdict}
            atmosphere={atmosphere}
            quality={quality}
            autopilot={autopilot}
            muted={muted}
            hasToken={hasToken}
            onAtmosphereChange={(next) => {
              soundEngine.playHoverTick();
              setAtmosphere(next);
            }}
            onQualityChange={(q) => {
              soundEngine.playHoverTick();
              setQuality(q);
              showToast(`Качество графики: ${q.toUpperCase()}`);
            }}
            onToggleAutopilot={handleToggleAutopilot}
            onToggleMute={handleToggleMute}
            onOpenTokenSettings={handleOpenTokenSettings}
            onFocusWinner={handleFocusBattleWinner}
            onOverviewArena={handleResetCamera}
            onNewDuel={() => {
              setSelectedBuilding(null);
              setShowBattleVerdict(false);
              setAutopilot(false);
              setBattlePhase('setup');
            }}
            onCopyDuelLink={handleCopyDuelLink}
            onCaptureArena={handleCaptureCinematic}
          />
        )}
      </AnimatePresence>

      {/* Focused Building Telemetry Drawer (works in both Solo & VS Battle!) */}
      <AnimatePresence>
        {selectedBuilding && !passportOpen && !readmeModalOpen && !hideAllHud && (
          <RepoDetailPanel
            key={`${selectedBuilding.faction ?? 'solo'}-${selectedBuilding.repo.id}`}
            building={selectedBuilding}
            atmosphere={atmosphere}
            onClose={handleResetCamera}
            onNextBuilding={handleNextBuilding}
          />
        )}
      </AnimatePresence>

      {/* Running Camera Coordinate Telemetry Ticker (TACTICAL CAD mode) */}
      <AnimatePresence>
        {isTactical && !hideAllHud && (
          <TacticalTelemetryTicker
            activeHandle={
              experience === 'battle' && battle
                ? `${battle.p1.user.login}-VS-${battle.p2.user.login}`
                : profile?.user.login
            }
            towerCount={activeBuildingsList.length}
          />
        )}
      </AnimatePresence>

      {/* Tactile Technical Passport / Holographic RPG Card */}
      <AnimatePresence>
        {passportOpen && profile && rpg && (
          <DeveloperCardModal
            profile={profile}
            rpg={rpg}
            atmosphere={atmosphere}
            onClose={() => setPassportOpen(false)}
            onCaptureCinematic={handleCaptureCinematic}
          />
        )}
      </AnimatePresence>

      {/* README Badge & Share Modal (STUDIO MODEL / TACTICAL CAD PNG + Markdown) */}
      <AnimatePresence>
        {readmeModalOpen && profile && rpg && (
          <ReadmeWidgetModal
            profile={profile}
            rpg={rpg}
            atmosphere={atmosphere}
            onClose={() => setReadmeModalOpen(false)}
            onNotify={showToast}
          />
        )}
      </AnimatePresence>

      {/* Optional Local GitHub Personal Access Token Settings Modal */}
      <AnimatePresence>
        {tokenModalOpen && (
          <TokenSettingsModal
            atmosphere={atmosphere}
            onSaved={handleTokenSaved}
            onClose={() => setTokenModalOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Crisp Optical Camera Shutter Flash */}
      <AnimatePresence>
        {shutterFlash && (
          <motion.div
            initial={{ opacity: 0.8 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="pointer-events-none fixed inset-0 z-50 bg-white"
          />
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && !capturingFrame && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 12, opacity: 0 }}
            className={`font-mono-tech fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2 text-xs ${
              isStudio ? 'studio-panel text-[#1C1E21]' : 'glass-panel border-white/15 text-zinc-100'
            }`}
          >
            <CheckCircle2 className={`h-3.5 w-3.5 ${isStudio ? 'text-[#FF4D00]' : 'text-emerald-400'}`} />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
