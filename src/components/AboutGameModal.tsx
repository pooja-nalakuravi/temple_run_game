import { FaTimes } from 'react-icons/fa';
import { PORTFOLIO_LEVELS } from '../data/portfolioData';

interface AboutGameModalProps {
  open: boolean;
  onClose: () => void;
  onStart: () => void;
}

export function AboutGameModal({ open, onClose, onStart }: AboutGameModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-game-title"
      onClick={onClose}
    >
      <div
        className="temple-panel rounded-xl p-6 sm:p-7 max-w-lg w-full max-h-[85vh] overflow-y-auto temple-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#f0be59]">Guide &amp; Controls</p>
            <h2 id="about-game-title" className="font-display text-2xl font-bold text-[#f3ede0] mt-0.5">
              About Pooja&apos;s Adventure
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="p-1.5 text-[#b8af9c] hover:text-white cursor-pointer"
          >
            <FaTimes />
          </button>
        </div>

        <p className="text-sm text-[#d6cec0] leading-relaxed mt-3">
          Pooja&apos;s Adventure reimagines a software developer portfolio as an interactive 3D jungle temple run. Play the endless runner to dodge ancient obstacles and collect golden coins, or navigate directly between six 3D temple chambers to inspect skills, projects, education, and credentials.
        </p>

        <div className="mt-5 pt-4 border-t border-white/10">
          <h3 className="font-display text-base font-bold text-[#f8d88e] mb-2">Runner Controls</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#e7dfd0]">
            <div>Left / Right Arrows or A / D — Switch lanes</div>
            <div>Up Arrow or Spacebar — Jump low barriers</div>
            <div>Down Arrow or S — Slide under stone beams</div>
            <div>Touch Swipe / Buttons — Mobile &amp; tablet play</div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/10">
          <h3 className="font-display text-base font-bold text-[#f8d88e] mb-2">Six Temple Levels</h3>
          <div className="space-y-1.5 text-xs text-[#d4cbb8]">
            {PORTFOLIO_LEVELS.map((lvl) => (
              <div key={lvl.id}>
                <span className="text-[#f0be59] font-medium">Level {lvl.levelNumber}:</span>{' '}
                {lvl.chamberTitle} — {lvl.navLabel}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#e7dfd0]/25 hover:border-[#f0be59]/60 text-xs font-medium text-[#f3ede0] cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={onStart}
            className="px-5 py-2 rounded-lg bg-[#d9a036] hover:bg-[#f0be59] text-xs font-semibold text-[#101813] cursor-pointer"
          >
            Start Adventure
          </button>
        </div>
      </div>
    </div>
  );
}
