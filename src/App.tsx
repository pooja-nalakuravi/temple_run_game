import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FaBars,
  FaCompass,
  FaPlay,
  FaTimes,
  FaVolumeMute,
  FaVolumeUp,
} from 'react-icons/fa';
import { AboutGameModal } from './components/AboutGameModal';
import { GameHud } from './components/GameHud';
import { LevelOverlay } from './components/LevelOverlay';
import { WebglFallback } from './components/WebglFallback';
import {
  CERTIFICATES_LIST,
  CertificateItem,
  EDUCATION_LIST,
  EducationItem,
  PORTFOLIO_LEVELS,
  PortfolioLevelId,
  PROJECTS_LIST,
  ProjectItem,
  SceneMode,
  SKILLS_LIST,
  SkillItem,
} from './data/portfolioData';
import { templeAudio } from './game/audio';
import { InteractiveObjectMeta } from './game/chambers';
import { GameHudSnapshot, TempleEngine } from './game/TempleEngine';

const VISITED_STORAGE_KEY = 'pooja_temple_visited_levels';

const INITIAL_HUD: GameHudSnapshot = {
  score: 0,
  coins: 0,
  distance: 0,
  speed: 14,
  bestScore: 0,
  isGameOver: false,
  isPaused: false,
};

function isLevelMode(mode: SceneMode): mode is PortfolioLevelId {
  return mode !== 'intro' && mode !== 'playing';
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<TempleEngine | null>(null);

  const [ready, setReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [mode, setMode] = useState<SceneMode>('intro');
  const [hud, setHud] = useState<GameHudSnapshot>(INITIAL_HUD);
  const [soundMuted, setSoundMuted] = useState(false);
  const [soundInitialized, setSoundInitialized] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [welcomeVisible, setWelcomeVisible] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);

  const [visitedLevels, setVisitedLevels] = useState<PortfolioLevelId[]>(() => {
    try {
      const raw = localStorage.getItem(VISITED_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          return parsed.filter((id): id is PortfolioLevelId =>
            PORTFOLIO_LEVELS.some((l) => l.id === id)
          );
        }
      }
    } catch {
      // Ignore storage restrictions
    }
    return [];
  });

  // Active selected artifacts per chamber
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(SKILLS_LIST[0]);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(PROJECTS_LIST[0]);
  const [selectedEducation, setSelectedEducation] = useState<EducationItem | null>(EDUCATION_LIST[0]);
  const [selectedCertificate, setSelectedCertificate] = useState<CertificateItem | null>(
    CERTIFICATES_LIST[0]
  );

  const welcomeTimerRef = useRef<number | null>(null);

  const markLevelVisited = useCallback((lvl: PortfolioLevelId) => {
    setVisitedLevels((prev) => {
      if (prev.includes(lvl)) return prev;
      const next = [...prev, lvl];
      try {
        localStorage.setItem(VISITED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }, []);

  const handleInteractiveClick = useCallback(
    (meta: InteractiveObjectMeta) => {
      if (meta.type === 'skill') {
        const found = SKILLS_LIST.find((s) => s.id === meta.id);
        if (found) setSelectedSkill(found);
      } else if (meta.type === 'project') {
        const found = PROJECTS_LIST.find((p) => p.id === meta.id);
        if (found) setSelectedProject(found);
      } else if (meta.type === 'education') {
        const found = EDUCATION_LIST.find((e) => e.id === meta.id);
        if (found) setSelectedEducation(found);
      } else if (meta.type === 'certificate') {
        const found = CERTIFICATES_LIST.find((c) => c.id === meta.id);
        if (found) setSelectedCertificate(found);
      } else if (meta.type === 'portal') {
        templeAudio.playLevelChime();
        setMode('contact');
      }
    },
    []
  );

  // Mount Three.js engine once in isolated container
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const engine = new TempleEngine(container, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onGameOver: (snapshot) => setHud(snapshot),
      onInteractiveClick: (meta) => handleInteractiveClick(meta),
      onWebglUnavailable: () => setWebglFailed(true),
      onReady: () => setReady(true),
    });

    engineRef.current = engine;

    return () => {
      if (welcomeTimerRef.current !== null) {
        window.clearTimeout(welcomeTimerRef.current);
      }
      engine.dispose();
      engineRef.current = null;
    };
  }, [handleInteractiveClick]);

  // Cleanup audio on final unmount
  useEffect(() => {
    return () => {
      templeAudio.dispose();
    };
  }, []);

  const ensureAudio = useCallback(() => {
    if (!soundInitialized) {
      templeAudio.unlock();
      setSoundInitialized(true);
    }
  }, [soundInitialized]);

  const handleSoundToggle = useCallback(() => {
    if (!soundInitialized) {
      templeAudio.unlock();
      templeAudio.setMuted(false);
      setSoundInitialized(true);
      setSoundMuted(false);
      templeAudio.playClick();
      return;
    }
    const nextMuted = templeAudio.toggleMute();
    setSoundMuted(nextMuted);
    if (!nextMuted) {
      templeAudio.playClick();
    }
  }, [soundInitialized]);

  const handlePlayClickSound = useCallback(() => {
    ensureAudio();
    templeAudio.playClick();
  }, [ensureAudio]);

  const triggerWelcomeToast = useCallback(() => {
    setWelcomeVisible(true);
    if (welcomeTimerRef.current !== null) {
      window.clearTimeout(welcomeTimerRef.current);
    }
    welcomeTimerRef.current = window.setTimeout(() => {
      setWelcomeVisible(false);
    }, 3800);
  }, []);

  const handleStartAdventure = useCallback(() => {
    if (isLaunching) return;
    ensureAudio();
    setAboutModalOpen(false);
    setMobileMenuOpen(false);
    setIsLaunching(true);

    const engine = engineRef.current;
    if (!engine) return;

    if (mode === 'intro') {
      engine.startAdventureTransition(() => {
        setIsLaunching(false);
        setMode('playing');
        triggerWelcomeToast();
      });
    } else {
      engine.setMode('playing');
      setIsLaunching(false);
      setMode('playing');
      triggerWelcomeToast();
    }
  }, [ensureAudio, isLaunching, mode, triggerWelcomeToast]);

  const handleNavigate = useCallback(
    (target: SceneMode) => {
      ensureAudio();
      templeAudio.playClick();
      setMobileMenuOpen(false);
      setAboutModalOpen(false);
      setIsLaunching(false);

      if (isLevelMode(target)) {
        markLevelVisited(target);
        templeAudio.playLevelChime();
      }
      setMode(target);
      engineRef.current?.setMode(target);
    },
    [ensureAudio, markLevelVisited]
  );

  const progressPercent = useMemo(() => {
    return Math.round((visitedLevels.length / PORTFOLIO_LEVELS.length) * 100);
  }, [visitedLevels.length]);

  if (webglFailed) {
    return <WebglFallback />;
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0d1511]">
      {/* Isolated WebGL Canvas Container */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 z-0"
        aria-label="Interactive 3D Temple Environment"
      />

      {/* Subtle Loading Overlay */}
      {!ready && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0d1511] text-center px-6">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#f8d88e] tracking-wide">
            Pooja&apos;s Adventure
          </h1>
          <p className="text-sm text-[#c9bfa9] mt-2">Preparing the ancient temple world...</p>
          <div className="w-48 h-1 bg-white/10 rounded-full mt-5 overflow-hidden">
            <div className="h-full w-2/3 bg-[#d9a036] rounded-full" />
          </div>
        </div>
      )}

      {/* Persistent Single-Row Top Navigation Bar (visible in gameplay & levels) */}
      {mode !== 'intro' && (
        <header className="fixed top-0 left-0 right-0 z-30 h-14 bg-[#0d1511]/92 border-b border-[#d9a036]/22 px-3 sm:px-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => handleNavigate('intro')}
            className="font-display text-sm sm:text-base font-bold text-[#f8d88e] tracking-wide whitespace-nowrap shrink-0 cursor-pointer"
          >
            Pooja&apos;s Adventure
          </button>

          {/* Desktop Navigation Links */}
          <nav
            className="hidden lg:flex items-center gap-5 text-xs font-medium text-[#e7dfd0]"
            aria-label="Portfolio Levels"
          >
            <button
              type="button"
              onClick={() => handleNavigate('intro')}
              className="hover:text-[#f8d88e] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Home
            </button>
            {PORTFOLIO_LEVELS.map((lvl) => {
              const active = mode === lvl.id;
              const visited = visitedLevels.includes(lvl.id);
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => handleNavigate(lvl.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#f0be59] text-[#f8d88e]'
                      : visited
                        ? 'border-[#52e0b0]/45 text-[#e7dfd0] hover:text-[#f8d88e]'
                        : 'border-transparent text-[#cfc6b4] hover:text-[#f8d88e]'
                  }`}
                >
                  {lvl.navLabel}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Progress Count, Sound Toggle & Mobile Drawer */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline text-xs font-mono text-[#c9bfa9] tabular-nums whitespace-nowrap">
              {visitedLevels.length}/{PORTFOLIO_LEVELS.length} Levels
            </span>
            <button
              type="button"
              onClick={handleSoundToggle}
              aria-label={soundMuted || !soundInitialized ? 'Turn sound on' : 'Turn sound off'}
              className="p-2 rounded-lg border border-white/15 hover:border-[#f0be59]/60 text-[#f3ede0] text-xs cursor-pointer"
            >
              {soundMuted || !soundInitialized ? (
                <FaVolumeMute className="text-[#c9bfa9]" />
              ) : (
                <FaVolumeUp className="text-[#f0be59]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-white/15 text-[#f3ede0] text-xs cursor-pointer"
            >
              {mobileMenuOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>

          {/* Thin Progress Bar Along Bottom Edge of Header */}
          <div
            className="absolute bottom-0 left-0 h-[2px] bg-[#d9a036] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
            aria-label={`Portfolio completion ${progressPercent}%`}
          />
        </header>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && mode !== 'intro' && (
        <div className="fixed top-14 left-0 right-0 z-40 temple-panel p-4 lg:hidden">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => handleNavigate('intro')}
              className="px-3 py-2.5 rounded-lg border border-white/15 text-xs font-medium text-[#f3ede0] text-left cursor-pointer"
            >
              Home
            </button>
            {PORTFOLIO_LEVELS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => handleNavigate(lvl.id)}
                className={`px-3 py-2.5 rounded-lg border text-xs font-medium text-left cursor-pointer ${
                  mode === lvl.id
                    ? 'border-[#f0be59] bg-[#d9a036]/20 text-[#f8d88e]'
                    : 'border-white/15 text-[#e7dfd0]'
                }`}
              >
                {lvl.levelNumber}. {lvl.navLabel}
              </button>
            ))}
          </div>
          <div className="mt-3 text-xs text-[#c9bfa9] font-mono tabular-nums">
            Progress: {visitedLevels.length} of {PORTFOLIO_LEVELS.length} temple levels explored ({progressPercent}%)
          </div>
        </div>
      )}

      {/* MAIN GAME INTRO SCREEN */}
      {mode === 'intro' && ready && !isLaunching && (
        <main className="fixed inset-0 z-20 flex flex-col justify-between items-center px-5 py-8 sm:py-10 pointer-events-none">
          {/* Top Subtle Scrim Heading */}
          <div className="text-center max-w-2xl mt-2 sm:mt-4">
            <h1 className="font-display text-4xl sm:text-6xl font-extrabold text-[#f8d88e] tracking-[0.06em] temple-title-glow leading-tight">
              POOJA&apos;S ADVENTURE
            </h1>
            <p className="text-sm sm:text-lg font-medium text-[#f3ede0] mt-2 tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              Explore My World | Developer Portfolio
            </p>
          </div>

          {/* Bottom Centered Primary Action Triad */}
          <div className="pointer-events-auto flex flex-col items-center gap-4 mb-2 sm:mb-4 w-full max-w-xl">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleStartAdventure}
                className="px-7 py-3.5 rounded-lg bg-[#d9a036] hover:bg-[#f0be59] text-[#0f1712] text-sm font-bold tracking-wide shadow-[0_10px_30px_rgba(217,160,54,0.35)] flex items-center gap-2.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <FaPlay className="text-xs" /> START ADVENTURE
              </button>

              <button
                type="button"
                onClick={() => {
                  handlePlayClickSound();
                  setAboutModalOpen(true);
                }}
                className="temple-panel-subtle hover:border-[#f0be59]/60 px-5 py-3.5 rounded-lg text-[#f3ede0] text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <FaCompass className="text-[#f0be59]" /> ABOUT THE GAME
              </button>

              <button
                type="button"
                onClick={handleSoundToggle}
                className="temple-panel-subtle hover:border-[#f0be59]/60 px-5 py-3.5 rounded-lg text-[#f3ede0] text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                {soundMuted || !soundInitialized ? (
                  <>
                    <FaVolumeMute className="text-[#c9bfa9]" /> SOUND OFF
                  </>
                ) : (
                  <>
                    <FaVolumeUp className="text-[#f0be59]" /> SOUND ON
                  </>
                )}
              </button>
            </div>

            {/* Quiet direct jump bar for recruiters */}
            <nav
              className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-[#e7dfd0]/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
              aria-label="Direct level shortcuts"
            >
              {PORTFOLIO_LEVELS.map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => handleNavigate(lvl.id)}
                  className="hover:text-[#f8d88e] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {lvl.navLabel}
                </button>
              ))}
            </nav>
          </div>
        </main>
      )}

      {/* ACTIVE ENDLESS RUNNER HUD */}
      {mode === 'playing' && (
        <GameHud
          hud={hud}
          welcomeVisible={welcomeVisible}
          onMoveLeft={() => engineRef.current?.moveLane(-1)}
          onMoveRight={() => engineRef.current?.moveLane(1)}
          onJump={() => engineRef.current?.jump()}
          onSlide={() => engineRef.current?.slide()}
          onTogglePause={() => {
            handlePlayClickSound();
            engineRef.current?.setPaused(!hud.isPaused);
          }}
          onRestart={() => {
            handlePlayClickSound();
            engineRef.current?.resetRun();
          }}
          onOpenAboutLevel={() => handleNavigate('about')}
        />
      )}

      {/* PORTFOLIO CHAMBER OVERLAYS (Levels 1–6) */}
      {isLevelMode(mode) && (
        <LevelOverlay
          level={mode}
          selectedSkill={selectedSkill}
          selectedProject={selectedProject}
          selectedEducation={selectedEducation}
          selectedCertificate={selectedCertificate}
          onSelectSkill={setSelectedSkill}
          onSelectProject={setSelectedProject}
          onSelectEducation={setSelectedEducation}
          onSelectCertificate={setSelectedCertificate}
          onNavigateLevel={(lvl) => handleNavigate(lvl)}
          onPlayGame={handleStartAdventure}
          onSoundClick={handlePlayClickSound}
        />
      )}

      {/* ABOUT THE GAME MODAL */}
      <AboutGameModal
        open={aboutModalOpen}
        onClose={() => {
          handlePlayClickSound();
          setAboutModalOpen(false);
        }}
        onStart={handleStartAdventure}
      />
    </div>
  );
}
