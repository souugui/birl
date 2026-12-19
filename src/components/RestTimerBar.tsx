import { useEffect, useRef, useState } from 'react';
import { Minus, Plus, SkipForward, Timer } from 'lucide-react';
import { playRestFinishedAlert } from '../lib/audio';

interface RestTimerBarProps {
  /** Timestamp (ms) when rest ends, or null when timer is hidden */
  endTimeMs: number | null;
  totalDurationSec: number;
  onAdjustSeconds: (deltaSec: number) => void;
  onSkip: () => void;
  onComplete: () => void;
}

function formatSeconds(totalSec: number): string {
  const safe = Math.max(0, Math.ceil(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function RestTimerBar({
  endTimeMs,
  totalDurationSec,
  onAdjustSeconds,
  onSkip,
  onComplete,
}: RestTimerBarProps) {
  const [remainingSec, setRemainingSec] = useState(0);
  const completedEndTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!endTimeMs) {
      setRemainingSec(0);
      return;
    }

    const sync = () => {
      const diffSec = (endTimeMs - Date.now()) / 1000;
      if (diffSec <= 0) {
        setRemainingSec(0);
        if (completedEndTimeRef.current !== endTimeMs) {
          completedEndTimeRef.current = endTimeMs;
          playRestFinishedAlert();
          onComplete();
        }
      } else {
        setRemainingSec(diffSec);
      }
    };

    sync();
    const interval = window.setInterval(sync, 250);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') sync();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [endTimeMs, onComplete]);

  if (!endTimeMs) return null;

  const ratio =
    totalDurationSec > 0
      ? Math.max(0, Math.min(100, (remainingSec / totalDurationSec) * 100))
      : 0;

  return (
    <aside
      aria-label="Cronômetro de descanso"
      className="fixed inset-x-0 bottom-0 z-40 border-t-4 border-[#FE938C] bg-[#0F172A] px-4 pt-3 pb-4 text-white shadow-2xl"
    >
      <div className="mx-auto max-w-xl space-y-3">
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-[#FE938C] transition-all duration-200"
            style={{ width: `${ratio}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Timer className="h-7 w-7 text-[#FE938C]" aria-hidden="true" />
            <div>
              <p className="text-base font-medium uppercase tracking-wide text-[#DDF0FF]">
                Descanso
              </p>
              <p className="text-3xl font-extrabold leading-none tabular-nums">
                {formatSeconds(remainingSec)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onAdjustSeconds(-15)}
              className="inline-flex min-h-[52px] items-center justify-center gap-1 rounded-2xl border-2 border-white/30 bg-white/10 px-3.5 text-lg font-bold text-white hover:bg-white/20"
            >
              <Minus className="h-5 w-5" aria-hidden="true" />
              15s
            </button>
            <button
              type="button"
              onClick={() => onAdjustSeconds(15)}
              className="inline-flex min-h-[52px] items-center justify-center gap-1 rounded-2xl border-2 border-white/30 bg-white/10 px-3.5 text-lg font-bold text-white hover:bg-white/20"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
              15s
            </button>
            <button
              type="button"
              onClick={onSkip}
              className="inline-flex min-h-[52px] items-center justify-center gap-1.5 rounded-2xl bg-[#2C633F] px-4 text-lg font-bold text-white hover:bg-[#214D30]"
            >
              Pular
              <SkipForward className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
