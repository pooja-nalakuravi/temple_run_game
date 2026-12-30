import {
  FaArrowDown,
  FaArrowLeft,
  FaArrowRight,
  FaArrowUp,
  FaPause,
  FaPlay,
  FaRedo,
} from 'react-icons/fa';
import { GameHudSnapshot } from '../game/TempleEngine';

interface GameHudProps {
  hud: GameHudSnapshot;
  welcomeVisible: boolean;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onJump: () => void;
  onSlide: () => void;
  onTogglePause: () => void;
  onRestart: () => void;
  onOpenAboutLevel: () => void;
}

export function GameHud({
  hud,
  welcomeVisible,
  onMoveLeft,
  onMoveRight,
  onJump,
  onSlide,
  onTogglePause,
  onRestart,
  onOpenAboutLevel,
}: GameHudProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between pt-16 sm:pt-[70px] pb-4 px-3 sm:px-6">
      {/* Top Score Strip & Quick Controls */}
      <div className="flex items-start justify-between gap-3">
        <div className="temple-panel-subtle rounded-lg px-4 py-2.5 flex items-center gap-5 sm:gap-7">
          <div>
            <div className="text-[11px] font-medium text-[#c9bfa9]">Score</div>
            <div className="font-mono text-lg sm:text-xl font-semibold text-[#f8d88e] tabular-nums leading-tight">
              {hud.score}
            </div>
          </div>
          <div className="h-7 w-px bg-white/10" aria-hidden="true" />
          <div>
            <div className="text-[11px] font-medium text-[#c9bfa9]">Coins</div>
            <div className="font-mono text-lg sm:text-xl font-semibold text-[#f0be59] tabular-nums leading-tight">
              {hud.coins}
            </div>
          </div>
          <div className="h-7 w-px bg-white/10 hidden sm:block" aria-hidden="true" />
          <div className="hidden sm:block">
            <div className="text-[11px] font-medium text-[#c9bfa9]">Distance</div>
            <div className="font-mono text-lg sm:text-xl font-semibold text-[#e7dfd0] tabular-nums leading-tight">
              {hud.distance} m
            </div>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePause}
            aria-label={hud.isPaused ? 'Resume game' : 'Pause game'}
            className="temple-panel-subtle hover:border-[#f0be59]/60 text-[#f3ede0] rounded-lg px-3.5 py-2.5 text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hud.isPaused ? <FaPlay className="text-[#f0be59]" /> : <FaPause className="text-[#f0be59]" />}
            <span className="hidden sm:inline">{hud.isPaused ? 'Resume' : 'Pause'}</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            aria-label="Restart game"
            className="temple-panel-subtle hover:border-[#f0be59]/60 text-[#f3ede0] rounded-lg px-3.5 py-2.5 text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FaRedo className="text-[#e7dfd0]" />
            <span className="hidden sm:inline">Restart</span>
          </button>
        </div>
      </div>

      {/* Welcome Banner on Adventure Launch */}
      {welcomeVisible && !hud.isGameOver && (
        <div className="self-center temple-panel rounded-lg px-5 py-3 text-center">
          <p className="font-display text-sm sm:text-lg font-bold text-[#f8d88e] tracking-wide">
            Welcome to Pooja&apos;s Developer World!
          </p>
          <p className="text-xs text-[#d6cec0] mt-0.5">
            Use arrow keys, spacebar, or swipe to dodge obstacles and collect golden coins.
          </p>
        </div>
      )}

      {/* Paused Modal */}
      {hud.isPaused && !hud.isGameOver && (
        <div className="pointer-events-auto self-center temple-panel rounded-xl px-7 py-6 max-w-sm w-full text-center">
          <h2 className="font-display text-2xl font-bold text-[#f8d88e]">Game Paused</h2>
          <p className="text-sm text-[#d6cec0] mt-2">
            Take a breather or jump into any portfolio temple chamber from the top menu.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onTogglePause}
              className="px-5 py-2.5 rounded-lg bg-[#d9a036] hover:bg-[#f0be59] text-[#101813] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Resume Run
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="px-5 py-2.5 rounded-lg border border-[#e7dfd0]/25 hover:border-[#f0be59]/60 text-[#f3ede0] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              Restart
            </button>
          </div>
        </div>
      )}

      {/* Game Over Modal */}
      {hud.isGameOver && (
        <div className="pointer-events-auto self-center temple-panel rounded-xl px-7 py-6 max-w-md w-full text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f58c42]">Run Complete</h2>
          <p className="text-sm text-[#d6cec0] mt-1.5">
            An ancient obstacle caught your stride. Try again to beat your best score!
          </p>
          <div className="mt-5 grid grid-cols-3 gap-3 py-3 border-y border-white/10">
            <div>
              <div className="text-[11px] text-[#b8af9c]">Score</div>
              <div className="font-mono text-xl font-semibold text-[#f8d88e] tabular-nums">{hud.score}</div>
            </div>
            <div>
              <div className="text-[11px] text-[#b8af9c]">Coins</div>
              <div className="font-mono text-xl font-semibold text-[#f0be59] tabular-nums">{hud.coins}</div>
            </div>
            <div>
              <div className="text-[11px] text-[#b8af9c]">Best</div>
              <div className="font-mono text-xl font-semibold text-[#e7dfd0] tabular-nums">{hud.bestScore}</div>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onRestart}
              className="px-5 py-2.5 rounded-lg bg-[#d9a036] hover:bg-[#f0be59] text-[#101813] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer flex items-center gap-2"
            >
              <FaRedo /> Play Again
            </button>
            <button
              type="button"
              onClick={onOpenAboutLevel}
              className="px-5 py-2.5 rounded-lg border border-[#e7dfd0]/25 hover:border-[#f0be59]/60 text-[#f3ede0] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              Explore Portfolio
            </button>
          </div>
        </div>
      )}

      {/* Bottom Control Bar: Keyboard hint on desktop, visible touch controls on all touch/mobile screens */}
      <div className="flex items-end justify-between gap-3">
        <div className="hidden md:flex temple-panel-subtle rounded-lg px-3.5 py-2 text-xs text-[#d6cec0] items-center gap-3">
          <span>Move: Left / Right</span>
          <span aria-hidden="true">·</span>
          <span>Jump: Up / Space</span>
          <span aria-hidden="true">·</span>
          <span>Slide: Down</span>
          <span aria-hidden="true">·</span>
          <span>Pause: P</span>
        </div>

        {/* Always-usable visible touch controls (compact on desktop, generous tap targets on mobile/tablet) */}
        <div className="pointer-events-auto ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onMoveLeft}
            aria-label="Move Left"
            className="temple-panel-subtle active:bg-[#d9a036]/30 hover:border-[#f0be59]/60 w-12 h-12 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center text-[#f3ede0] cursor-pointer"
          >
            <FaArrowLeft />
          </button>
          <button
            type="button"
            onClick={onSlide}
            aria-label="Slide Down"
            className="temple-panel-subtle active:bg-[#d9a036]/30 hover:border-[#f0be59]/60 w-12 h-12 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center text-[#f3ede0] cursor-pointer"
          >
            <FaArrowDown />
          </button>
          <button
            type="button"
            onClick={onJump}
            aria-label="Jump Up"
            className="temple-panel-subtle active:bg-[#d9a036]/30 hover:border-[#f0be59]/60 w-12 h-12 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center text-[#f8d88e] cursor-pointer"
          >
            <FaArrowUp />
          </button>
          <button
            type="button"
            onClick={onMoveRight}
            aria-label="Move Right"
            className="temple-panel-subtle active:bg-[#d9a036]/30 hover:border-[#f0be59]/60 w-12 h-12 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center text-[#f3ede0] cursor-pointer"
          >
            <FaArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
}
