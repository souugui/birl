import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Lightbulb,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from 'lucide-react';
import type { AthleteId, WorkoutSession } from '../../types';
import { ATHLETE_THEMES } from '../../lib/theme';
import {
  formatClockDuration,
  formatRepetitionCount,
  formatRestDuration,
  formatTargetRepetitions,
  parseExerciseDurationSeconds,
} from '../../lib/formatWorkout';
import { playRestFinishedAlert } from '../../lib/audio';
import { useBirlStore } from '../../lib/store';
import { ExerciseMedia } from '../../components/ExerciseMedia';
import { ModalDialog } from '../../components/ModalDialog';
import { NumericKeypadModal } from '../../components/NumericKeypadModal';
import { RestTimerBar } from '../../components/RestTimerBar';

interface ActiveWorkoutPageProps {
  athleteId: AthleteId;
}

interface KeypadState {
  setIndex: number;
  field: 'weightKg' | 'reps';
  initialValue: number;
}

interface ExerciseTimerState {
  targetSeconds: number;
  remainingMs: number;
  endAtMs: number | null;
  started: boolean;
}

const ACTIVE_SET_STYLES: Record<AthleteId, {
  surface: string;
  text: string;
  subtext: string;
  number: string;
  controlHover: string;
  timerAction: string;
  timerReset: string;
  complete: string;
}> = {
  pai: {
    surface: 'border-[#253A78] bg-[#253A78] text-white',
    text: 'text-white',
    subtext: 'text-[#E8EEFC]',
    number: 'text-[#253A78]',
    controlHover: 'hover:bg-[#E8EEFC]',
    timerAction: 'text-[#253A78] hover:bg-[#E8EEFC]',
    timerReset: 'border-white/60 bg-white/10 text-white hover:bg-white/20',
    complete: 'border-[#B4D8C1] bg-[#E6F4EA] text-[#2C633F] hover:bg-[#D4EBD9]',
  },
  mae: {
    surface: 'border-[#FE938C] bg-[#FE938C] text-[#3D0D0B]',
    text: 'text-[#3D0D0B]',
    subtext: 'text-[#3D0D0B]',
    number: 'text-[#3D0D0B]',
    controlHover: 'hover:bg-[#FFF1F0]',
    timerAction: 'text-[#3D0D0B] hover:bg-[#FFF1F0]',
    timerReset: 'border-[#B53830] bg-[#FFF1F0] text-[#3D0D0B] hover:bg-white',
    complete: 'border-[#B4D8C1] bg-[#E6F4EA] text-[#2C633F] hover:bg-[#D4EBD9]',
  },
};

const HELP_WHATSAPP_NUMBER = '5511951942591';

function getWorkoutHelpUrl(exerciseName: string): string {
  const message = `Oi filhão, tá bão? Tive dúvida no exercício ${exerciseName}: `;
  return `https://wa.me/${HELP_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function formatElapsedTime(startedAt: string, nowMs: number): string {
  const totalSeconds = Math.max(0, Math.floor((nowMs - new Date(startedAt).getTime()) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const clock = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  return hours > 0 ? `${hours}:${clock}` : clock;
}

export function ActiveWorkoutPage({ athleteId }: ActiveWorkoutPageProps) {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const { workouts, sessions, upsertSession, deleteSession } = useBirlStore();

  const theme = ATHLETE_THEMES[athleteId];
  const activeSetStyle = ACTIVE_SET_STYLES[athleteId];
  const session = sessions.find((s) => s.id === sessionId) ?? null;
  const workout = session
    ? workouts.find((w) => w.id === session.workoutId) ?? null
    : null;

  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [expandedMedia, setExpandedMedia] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);
  const [keypad, setKeypad] = useState<KeypadState | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const progressNavRef = useRef<HTMLElement>(null);
  const [exerciseTimers, setExerciseTimers] = useState<Record<string, ExerciseTimerState>>({});
  const alertedTimersRef = useRef<Set<string>>(new Set());
  const [showWeightOverride, setShowWeightOverride] = useState<
    Record<string, boolean>
  >({});

  // Rest timer state
  const [restEndMs, setRestEndMs] = useState<number | null>(null);
  const [restTotalSec, setRestTotalSec] = useState<number>(60);
  const [restBannerMessage, setRestBannerMessage] = useState<string | null>(
    null,
  );

  useEffect(() => {
    const syncTime = () => setNowMs(Date.now());
    const interval = window.setInterval(syncTime, 1000);
    document.addEventListener('visibilitychange', syncTime);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', syncTime);
    };
  }, []);

  useEffect(() => {
    const expiredKeys = Object.entries(exerciseTimers)
      .filter(([, timer]) => timer.endAtMs !== null && timer.endAtMs <= nowMs)
      .map(([key]) => key);
    if (expiredKeys.length === 0) return;

    const shouldAlert = expiredKeys.some((key) => !alertedTimersRef.current.has(key));
    expiredKeys.forEach((key) => alertedTimersRef.current.add(key));
    if (shouldAlert) playRestFinishedAlert();

    setExerciseTimers((previous) => {
      const next = { ...previous };
      for (const key of expiredKeys) {
        const timer = next[key];
        if (timer && timer.endAtMs !== null && timer.endAtMs <= nowMs) {
          next[key] = { ...timer, remainingMs: 0, endAtMs: null };
        }
      }
      return next;
    });
  }, [exerciseTimers, nowMs]);

  // Keep phone screen awake while actively training (progressive enhancement)
  useEffect(() => {
    let sentinel: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    const requestWakeLock = async () => {
      try {
        if (nav.wakeLock) {
          sentinel = await nav.wakeLock.request('screen');
        }
      } catch {
        // Ignore if not permitted
      }
    };
    void requestWakeLock();

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void requestWakeLock();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      if (sentinel) void sentinel.release();
    };
  }, []);

  const totalExercises = session?.exercises.length ?? 0;
  const safeIndex = Math.min(exerciseIdx, Math.max(0, totalExercises - 1));
  const currentLoggedExercise = session?.exercises[safeIndex] ?? null;
  const currentWorkoutItem = workout?.items[safeIndex] ?? null;
  const targetDurationSeconds = currentWorkoutItem
    ? parseExerciseDurationSeconds(currentWorkoutItem.targetReps)
    : null;
  const isTimedExercise = targetDurationSeconds !== null;

  useEffect(() => {
    progressNavRef.current
      ?.querySelector('[aria-current="step"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [safeIndex]);

  // Lookup last completed performance for this exercise
  const lastPerformanceText = useMemo(() => {
    if (!currentLoggedExercise) return null;
    const prevSessions = sessions
      .filter(
        (s) =>
          s.athleteId === athleteId &&
          s.status === 'completed' &&
          s.id !== session?.id,
      )
      .sort(
        (a, b) =>
          new Date(b.completedAt ?? b.startedAt).getTime() -
          new Date(a.completedAt ?? a.startedAt).getTime(),
      );

    for (const s of prevSessions) {
      const ex = s.exercises.find(
        (e) => e.exerciseId === currentLoggedExercise.exerciseId,
      );
      if (ex) {
        const done = [...ex.sets].reverse().find((st) => st.completed);
        if (done) {
          if (isTimedExercise) {
            const timedResult = done.durationSeconds == null
              ? 'tempo não registrado'
              : formatRestDuration(done.durationSeconds);
            return done.weightKg !== null
              ? `${String(done.weightKg).replace('.', ',')} kg • ${timedResult}`
              : timedResult;
          }
          if (done.weightKg !== null) {
            return `${String(done.weightKg).replace('.', ',')} kg × ${formatRepetitionCount(done.reps ?? 0)}`;
          }
          if (done.reps !== null) {
            return formatRepetitionCount(done.reps);
          }
        }
      }
    }
    return null;
  }, [athleteId, currentLoggedExercise, isTimedExercise, session?.id, sessions]);

  const handleTimerComplete = useCallback(() => {
    setRestEndMs(null);
    setRestBannerMessage('Descanso concluído! Pode ir para a próxima série.');
    window.setTimeout(() => setRestBannerMessage(null), 5000);
  }, []);

  if (!session || !currentLoggedExercise) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center bg-white p-6 text-center">
        <div className="w-full rounded-3xl border-2 border-[#B6D4EE] bg-white p-7 space-y-4">
          <h1 className="text-2xl font-bold text-[#0F172A]">
            Treino não encontrado
          </h1>
          <p className="text-lg text-[#334155]">
            Volte para a tela inicial para escolher um treino.
          </p>
          <button
            type="button"
            onClick={() => navigate(`/${athleteId}`)}
            className={`min-h-[58px] w-full rounded-2xl ${theme.primaryBg} ${theme.primaryText} text-xl font-bold`}
          >
            Voltar ao Início
          </button>
        </div>
      </main>
    );
  }

  const updateCurrentSession = (
    mutator: (prev: WorkoutSession) => WorkoutSession,
  ) => {
    upsertSession(mutator(session));
  };

  const updateSetField = (
    setIndex: number,
    field: 'weightKg' | 'reps',
    value: number,
  ) => {
    const clamped = Math.max(0, Math.round(value * 10) / 10);
    updateCurrentSession((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex, eIdx) =>
        eIdx === safeIndex
          ? {
              ...ex,
              sets: ex.sets.map((st, sIdx) =>
                sIdx === setIndex ? { ...st, [field]: clamped } : st,
              ),
            }
          : ex,
      ),
    }));
  };

  const startExerciseTimer = (key: string, durationSeconds: number) => {
    if (durationSeconds <= 0) return;
    setExerciseTimers((previous) => {
      const current = previous[key];
      const remainingMs = current?.targetSeconds === durationSeconds
        ? current.remainingMs
        : durationSeconds * 1000;
      if (remainingMs <= 0 || current?.endAtMs != null) {
        return previous;
      }
      return {
        ...previous,
        [key]: {
          targetSeconds: durationSeconds,
          remainingMs,
          endAtMs: Date.now() + remainingMs,
          started: true,
        },
      };
    });
  };

  const pauseExerciseTimer = (key: string) => {
    setExerciseTimers((previous) => {
      const current = previous[key];
      if (!current || current.endAtMs === null) return previous;
      return {
        ...previous,
        [key]: {
          ...current,
          remainingMs: Math.max(0, current.endAtMs - Date.now()),
          endAtMs: null,
        },
      };
    });
  };

  const resetExerciseTimer = (key: string) => {
    alertedTimersRef.current.delete(key);
    setExerciseTimers((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  const toggleSetCompleted = (setIndex: number) => {
    const targetSet = currentLoggedExercise.sets[setIndex];
    const nextCompleted = !targetSet.completed;
    const now = new Date().toISOString();
    const timerKey = `${session.id}:${currentLoggedExercise.itemId}:${targetSet.setNumber}`;
    const timer = exerciseTimers[timerKey];
    const remainingMs = timer?.endAtMs === null
      ? timer.remainingMs
      : Math.max(0, (timer?.endAtMs ?? 0) - Date.now());
    const timedDuration = nextCompleted && isTimedExercise && timer?.started
      ? Math.min(
          targetDurationSeconds ?? 0,
          Math.max(1, Math.round(((targetDurationSeconds ?? 0) * 1000 - remainingMs) / 1000)),
        )
      : null;

    updateCurrentSession((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex, eIdx) =>
        eIdx === safeIndex
          ? {
              ...ex,
              sets: ex.sets.map((st, sIdx) => {
                if (sIdx === setIndex) {
                  return {
                    ...st,
                    completed: nextCompleted,
                    completedAt: nextCompleted ? now : null,
                    reps: isTimedExercise ? null : st.reps,
                    durationSeconds: isTimedExercise
                      ? (nextCompleted ? timedDuration ?? st.durationSeconds ?? null : st.durationSeconds ?? null)
                      : st.durationSeconds,
                  };
                }
                // Carry forward updated weight/reps to subsequent pending sets for convenience
                if (nextCompleted && sIdx > setIndex && !st.completed) {
                  return {
                    ...st,
                    weightKg: targetSet.weightKg,
                    reps: isTimedExercise ? null : targetSet.reps,
                  };
                }
                return st;
              }),
            }
          : ex,
      ),
    }));

    if (nextCompleted && isTimedExercise) resetExerciseTimer(timerKey);

    if (nextCompleted) {
      const restSec = currentWorkoutItem?.restSeconds ?? 60;
      if (restSec > 0) {
        setRestBannerMessage(null);
        setRestTotalSec(restSec);
        setRestEndMs(Date.now() + restSec * 1000);
      }
    }
  };

  const handleFinishWorkout = () => {
    const now = new Date().toISOString();
    const durationMin = Math.max(
      1,
      Math.round((Date.now() - new Date(session.startedAt).getTime()) / 60000),
    );
    updateCurrentSession((prev) => ({
      ...prev,
      status: 'completed',
      completedAt: now,
      durationMinutes: durationMin,
    }));
    setRestEndMs(null);
    navigate(`/${athleteId}/concluido/${session.id}`);
  };

  const firstPendingSetIdx = currentLoggedExercise.sets.findIndex(
    (s) => !s.completed,
  );
  const allSetsOfCurrentDone = firstPendingSetIdx === -1;

  const totalSetsAll = session.exercises.reduce(
    (acc, ex) => acc + ex.sets.length,
    0,
  );
  const completedSetsAll = session.exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0,
  );
  const elapsedTime = formatElapsedTime(session.startedAt, nowMs);

  const hasWeightField =
    showWeightOverride[currentLoggedExercise.itemId] ||
    currentLoggedExercise.sets.some((s) => s.weightKg !== null);

  const isLastExercise = safeIndex === totalExercises - 1;
  const cues = currentWorkoutItem?.cues ?? [];
  const helpUrl = getWorkoutHelpUrl(currentLoggedExercise.exerciseName);

  return (
    <div
      className={`active-workout-screen min-h-dvh bg-white ${restEndMs ? 'pb-44' : 'pb-12'}`}
    >
      {/* Elapsed time and direct exercise navigation */}
      <header className={`sticky top-0 z-30 border-b px-4 py-3 ${theme.softBg} ${athleteId === 'pai' ? 'border-[#B6D4EE]' : 'border-[#EBC7C3]'}`}>
        <div className="mx-auto max-w-xl space-y-3">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <button
              type="button"
              onClick={() => setExitModalOpen(true)}
              className={`inline-flex min-h-[52px] w-fit items-center gap-1.5 rounded-xl px-1 text-lg font-semibold ${theme.accentText} focus-visible:outline-4 focus-visible:outline-offset-2`}
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              Sair
            </button>

            <div
              role="timer"
              aria-label={`Tempo de treino: ${elapsedTime}`}
              className="flex min-h-[52px] items-center justify-center text-xl font-semibold tabular-nums text-[#0F172A]"
            >
              <span className={elapsedTime.length > 5 ? 'text-base' : undefined}>
                {elapsedTime}
              </span>
            </div>

            <a
              href={helpUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Pedir ajuda ao filhão pelo WhatsApp sobre ${currentLoggedExercise.exerciseName}`}
              title="Pedir ajuda pelo WhatsApp"
              className="inline-flex h-14 w-14 items-center justify-center justify-self-end rounded-full focus-visible:outline-4 focus-visible:outline-offset-2"
            >
              <img
                src={`${import.meta.env.BASE_URL}images/help-son.jpg`}
                alt=""
                className="h-14 w-14 rounded-full object-cover"
                decoding="async"
              />
            </a>
          </div>

          <nav
            ref={progressNavRef}
            aria-label="Exercícios do treino"
            className="overflow-x-auto pb-1"
          >
            <div className="relative flex w-max min-w-full items-center justify-between gap-4 py-1">
              <span
                aria-hidden="true"
                className={`absolute right-6 left-6 top-1/2 h-1 -translate-y-1/2 ${athleteId === 'pai' ? 'bg-[#C4D4E9]' : 'bg-[#EBC7C3]'}`}
              />
              {session.exercises.map((exercise, index) => {
                const isCurrent = index === safeIndex;
                const isDone = exercise.sets.every((set) => set.completed);
                return (
                  <button
                    key={exercise.itemId}
                    type="button"
                    aria-current={isCurrent ? 'step' : undefined}
                    aria-label={`Exercício ${index + 1} de ${totalExercises}: ${exercise.exerciseName}`}
                    onClick={() => {
                      setExerciseIdx(index);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`relative z-10 flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border text-xl font-bold tabular-nums shadow-sm focus-visible:outline-4 focus-visible:outline-offset-2 ${
                      isCurrent
                        ? `${theme.primaryBg} ${theme.primaryText} border-transparent`
                        : isDone
                          ? 'border-[#2C633F] bg-[#2C633F] text-white'
                          : 'border-[#C5D2DC] bg-white text-[#334155]'
                    }`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-xl space-y-5 px-4 pt-5">
        {restBannerMessage && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-[#B4D8C1] bg-[#E6F4EA] px-4 py-3.5 text-lg font-semibold text-[#2C633F]"
          >
            ✓ {restBannerMessage}
          </div>
        )}

        {/* Exercise details stay on the page surface; only sets use cards. */}
        <section aria-label="Exercício atual" className="space-y-4">
          <ExerciseMedia
            src={currentWorkoutItem?.mediaUrl}
            alt={currentLoggedExercise.exerciseName}
            onExpand={() => setExpandedMedia(true)}
            active={!expandedMedia}
          />

          <div>
            <h1 className="text-[28px] font-bold leading-tight text-[#0F172A]">
              {currentLoggedExercise.exerciseName}
            </h1>
            <p className="mt-1.5 text-lg font-medium text-[#334155]">
              Meta: {currentLoggedExercise.sets.length} séries ×{' '}
              {formatTargetRepetitions(currentWorkoutItem?.targetReps ?? '12')}
              {currentWorkoutItem?.restSeconds
                ? ` • Descanso ${formatRestDuration(currentWorkoutItem.restSeconds)}`
                : ''}
            </p>
          </div>

          {(currentWorkoutItem?.coachNote || cues.length > 0) && (
            <div className="space-y-2">
              {currentWorkoutItem?.coachNote && (
                <p className={`flex items-start gap-2 text-lg font-semibold ${theme.softText}`}>
                  <Lightbulb className="mt-0.5 h-6 w-6 shrink-0" aria-hidden="true" />
                  <span>{currentWorkoutItem.coachNote}</span>
                </p>
              )}
              {cues.length > 0 && (
                <ul className="list-disc space-y-1 pl-6 text-lg font-medium text-[#334155]">
                  {cues.slice(0, 2).map((cue, idx) => (
                    <li key={idx}>{cue}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-base font-medium text-[#334155]">
            <span>
              {lastPerformanceText
                ? `Última vez: ${lastPerformanceText}`
                : 'Primeira vez registrando este exercício'}
            </span>
            {!hasWeightField && (
              <button
                type="button"
                onClick={() => {
                  setShowWeightOverride((prev) => ({
                    ...prev,
                    [currentLoggedExercise.itemId]: true,
                  }));
                  updateCurrentSession((prev) => ({
                    ...prev,
                    exercises: prev.exercises.map((ex, eIdx) =>
                      eIdx === safeIndex
                        ? {
                            ...ex,
                            sets: ex.sets.map((st) => ({
                              ...st,
                              weightKg: st.weightKg ?? 0,
                            })),
                          }
                        : ex,
                    ),
                  }));
                }}
                className={`inline-flex min-h-[52px] items-center text-base font-semibold underline ${theme.accentText}`}
              >
                + Adicionar carga (kg)
              </button>
            )}
          </div>
        </section>

        {/* Sets list */}
        <section aria-label="Séries do exercício" className="space-y-3">
          {currentLoggedExercise.sets.map((set, sIdx) => {
            const isCurrent = sIdx === firstPendingSetIdx;
            const timerKey = `${session.id}:${currentLoggedExercise.itemId}:${set.setNumber}`;
            const setTimer = exerciseTimers[timerKey];
            const timerRemainingMs = setTimer
              ? setTimer.endAtMs === null
                ? setTimer.remainingMs
                : Math.max(0, Math.min(setTimer.remainingMs, setTimer.endAtMs - nowMs))
              : (targetDurationSeconds ?? 0) * 1000;
            const timerRemainingSeconds = Math.ceil(timerRemainingMs / 1000);
            const timerRunning = setTimer?.endAtMs !== null && setTimer?.endAtMs !== undefined;
            const timerComplete = Boolean(setTimer?.started && timerRemainingSeconds === 0);

            if (set.completed) {
              return (
                <div
                  key={set.setNumber}
                  className="grid grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 rounded-3xl border border-[#B4D8C1] bg-[#E6F4EA] px-4 py-3"
                >
                  <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-[#2C633F] text-xl font-bold tabular-nums text-white" aria-label={`Série ${set.setNumber}`}>
                    {set.setNumber}
                  </span>
                  <p className="min-w-0 text-base font-semibold text-[#2C633F]">Concluída</p>
                  <button
                    type="button"
                    onClick={() => toggleSetCompleted(sIdx)}
                    aria-label={`Editar série ${set.setNumber}`}
                    className="min-h-[52px] shrink-0 rounded-2xl border border-[#2C633F] bg-white px-3 text-base font-semibold text-[#2C633F] hover:bg-[#E6F4EA]"
                  >
                    Editar
                  </button>
                  <div className="col-span-3 flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5 border-t border-[#B4D8C1] pt-2">
                    <p className="text-lg font-semibold tabular-nums text-[#0F172A]">
                      {isTimedExercise
                        ? set.durationSeconds == null
                          ? 'Tempo não registrado'
                          : formatRestDuration(set.durationSeconds)
                        : formatRepetitionCount(set.reps ?? 0)}
                    </p>
                    {set.weightKg !== null && (
                      <p className="text-base font-medium tabular-nums text-[#334155]">
                        {String(set.weightKg).replace('.', ',')} kg
                      </p>
                    )}
                  </div>
                </div>
              );
            }

            if (!isCurrent) {
              return (
                <div
                  key={set.setNumber}
                  className="grid grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 rounded-3xl border border-[#B6D4EE] bg-white/80 px-4 py-3"
                >
                  <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border border-[#B6D4EE] bg-white text-xl font-semibold tabular-nums text-[#0F172A]" aria-label={`Série ${set.setNumber}`}>
                    {set.setNumber}
                  </span>
                  <p className="min-w-0 text-base font-medium text-[#334155]">Próxima</p>
                  <button
                    type="button"
                    onClick={() => toggleSetCompleted(sIdx)}
                    aria-label={`Marcar série ${set.setNumber} como concluída`}
                    className="min-h-[52px] shrink-0 rounded-2xl border border-[#B6D4EE] bg-white px-3 text-base font-semibold text-[#0F172A] hover:bg-[#DDF0FF]"
                  >
                    Marcar
                  </button>
                  <div className="col-span-3 flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5 border-t border-[#B6D4EE] pt-2">
                    <p className="text-lg font-semibold tabular-nums text-[#0F172A]">
                      {isTimedExercise
                        ? `Meta: ${formatRestDuration(targetDurationSeconds ?? 0)}`
                        : formatRepetitionCount(set.reps ?? 0)}
                    </p>
                    {set.weightKg !== null && (
                      <p className="text-base font-medium tabular-nums text-[#334155]">
                        {String(set.weightKg).replace('.', ',')} kg
                      </p>
                    )}
                  </div>
                </div>
              );
            }

            // The current set opens its large, accessible editing controls.
            return (
              <div
                key={set.setNumber}
                className={`space-y-4 rounded-3xl border-2 p-4 shadow-sm ${activeSetStyle.surface}`}
              >
                <div className="flex items-center gap-3">
                  <span className={`flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-white text-xl font-bold tabular-nums ${activeSetStyle.number}`} aria-hidden="true">
                    {set.setNumber}
                  </span>
                  <div>
                    <p className={`text-xl font-semibold ${activeSetStyle.text}`}>
                      Série {set.setNumber}
                    </p>
                    <p className={`text-base font-medium ${activeSetStyle.subtext}`}>Agora</p>
                  </div>
                </div>

                {hasWeightField && (
                  <div className="space-y-1.5">
                    <p className={`text-base font-semibold ${activeSetStyle.text}`}>
                      Carga (kg)
                    </p>
                    <div className="grid grid-cols-[56px_minmax(0,1fr)_56px] items-center gap-2">
                      <button
                        type="button"
                        aria-label="Diminuir 1 kg"
                        onClick={() =>
                          updateSetField(sIdx, 'weightKg', (set.weightKg ?? 0) - 1)
                        }
                        className={`flex min-h-[56px] items-center justify-center rounded-2xl border border-white bg-white text-[#0F172A] ${activeSetStyle.controlHover}`}
                      >
                        <Minus className="h-6 w-6" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setKeypad({
                            setIndex: sIdx,
                            field: 'weightKg',
                            initialValue: set.weightKg ?? 0,
                          })
                        }
                        aria-label={`Editar carga da série ${set.setNumber}: ${set.weightKg ?? 0} quilos`}
                        className={`flex min-h-[60px] min-w-0 flex-col items-center justify-center rounded-2xl border border-white bg-white px-2 ${activeSetStyle.controlHover}`}
                      >
                        <span className="text-2xl font-bold tabular-nums text-[#0F172A]">
                          {String(set.weightKg ?? 0).replace('.', ',')}{' '}
                          <span className="text-lg font-medium text-[#334155]">
                            kg
                          </span>
                        </span>
                        <span className="text-base font-medium text-[#334155]">
                          Editar
                        </span>
                      </button>

                      <button
                        type="button"
                        aria-label="Aumentar 1 kg"
                        onClick={() =>
                          updateSetField(sIdx, 'weightKg', (set.weightKg ?? 0) + 1)
                        }
                        className={`flex min-h-[56px] items-center justify-center rounded-2xl border border-white bg-white text-[#0F172A] ${activeSetStyle.controlHover}`}
                      >
                        <Plus className="h-6 w-6" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}

                {isTimedExercise ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className={`text-base font-semibold ${activeSetStyle.text}`}>Tempo da série</p>
                      <p className={`text-base font-medium ${activeSetStyle.subtext}`}>
                        Meta: {formatRestDuration(targetDurationSeconds ?? 0)}
                      </p>
                    </div>
                    <div
                      role="timer"
                      aria-label={`Tempo restante da série ${set.setNumber}: ${formatRestDuration(timerRemainingSeconds)}`}
                      className="flex min-h-[86px] items-center justify-center rounded-2xl bg-white px-3 text-[#0F172A]"
                    >
                      <span className="text-5xl font-bold tabular-nums">
                        {formatClockDuration(timerRemainingSeconds)}
                      </span>
                    </div>
                    {set.durationSeconds != null && (
                      <p className={`text-base font-medium ${activeSetStyle.subtext}`}>
                        Tempo registrado antes: {formatRestDuration(set.durationSeconds)}
                      </p>
                    )}
                    <p aria-live="polite" className={`text-base font-medium ${activeSetStyle.subtext}`}>
                      {timerComplete
                        ? 'Tempo concluído! Toque em Concluir série.'
                        : timerRunning
                          ? 'Cronômetro em andamento.'
                          : setTimer?.started
                            ? 'Pausado. Toque em Continuar.'
                            : 'Toque em Iniciar para contar o tempo.'}
                    </p>
                    <div className={setTimer?.started && !timerComplete ? 'grid grid-cols-2 gap-3' : 'grid'}>
                      {!timerComplete && (
                        <button
                          type="button"
                          onClick={() => {
                            if (timerRunning) pauseExerciseTimer(timerKey);
                            else startExerciseTimer(timerKey, targetDurationSeconds ?? 0);
                          }}
                          className={`flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-white px-3 text-lg font-semibold ${activeSetStyle.timerAction}`}
                        >
                          {timerRunning
                            ? <Pause className="h-5 w-5" aria-hidden="true" />
                            : <Play className="h-5 w-5" aria-hidden="true" />}
                          {timerRunning ? 'Pausar' : setTimer?.started ? 'Continuar' : 'Iniciar'}
                        </button>
                      )}
                      {setTimer?.started && (
                        <button
                          type="button"
                          onClick={() => resetExerciseTimer(timerKey)}
                          className={`flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border px-3 text-lg font-semibold ${activeSetStyle.timerReset}`}
                        >
                          <RotateCcw className="h-5 w-5" aria-hidden="true" />
                          Reiniciar
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                  <p className={`text-base font-semibold ${activeSetStyle.text}`}>Repetições</p>
                  <div className="grid grid-cols-[56px_minmax(0,1fr)_56px] items-center gap-2">
                    <button
                      type="button"
                      aria-label="Diminuir 1 repetição"
                      onClick={() =>
                        updateSetField(sIdx, 'reps', (set.reps ?? 0) - 1)
                      }
                      className={`flex min-h-[56px] items-center justify-center rounded-2xl border border-white bg-white text-[#0F172A] ${activeSetStyle.controlHover}`}
                    >
                      <Minus className="h-6 w-6" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setKeypad({
                          setIndex: sIdx,
                          field: 'reps',
                          initialValue: set.reps ?? 0,
                        })
                      }
                      aria-label={`Editar repetições da série ${set.setNumber}: ${set.reps ?? 0}`}
                      className={`flex min-h-[60px] min-w-0 flex-col items-center justify-center rounded-2xl border border-white bg-white px-2 ${activeSetStyle.controlHover}`}
                    >
                      <span className="text-2xl font-bold tabular-nums text-[#0F172A]">
                        {set.reps ?? 0}
                      </span>
                      <span className="text-base font-medium text-[#334155]">
                        Editar
                      </span>
                    </button>

                    <button
                      type="button"
                      aria-label="Aumentar 1 repetição"
                      onClick={() =>
                        updateSetField(sIdx, 'reps', (set.reps ?? 0) + 1)
                      }
                      className={`flex min-h-[56px] items-center justify-center rounded-2xl border border-white bg-white text-[#0F172A] ${activeSetStyle.controlHover}`}
                    >
                      <Plus className="h-6 w-6" aria-hidden="true" />
                    </button>
                  </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => toggleSetCompleted(sIdx)}
                  className={`flex min-h-[60px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-2xl border px-3 text-lg font-bold shadow-sm min-[360px]:gap-3 min-[360px]:px-5 min-[360px]:text-xl ${activeSetStyle.complete}`}
                >
                  <Check className="h-6 w-6 stroke-[3]" aria-hidden="true" />
                  CONCLUIR SÉRIE {set.setNumber}
                </button>
              </div>
            );
          })}
        </section>

        {/* Simple navigation between exercises (handles busy machines cleanly) */}
        <nav
          aria-label="Navegação entre exercícios"
          className="space-y-3 pt-2"
        >
          {allSetsOfCurrentDone && !isLastExercise && completedSetsAll !== totalSetsAll && (
            <button
              type="button"
              onClick={() => {
                setExerciseIdx((i) => Math.min(totalExercises - 1, i + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex min-h-[64px] w-full items-center justify-center gap-3 rounded-2xl ${theme.primaryBg} ${theme.primaryHover} ${theme.primaryText} px-5 text-xl font-bold shadow-sm`}
            >
              Próximo Exercício
              <ArrowRight className="h-6 w-6" aria-hidden="true" />
            </button>
          )}

          {(isLastExercise || completedSetsAll === totalSetsAll) && (
            <button
              type="button"
              onClick={handleFinishWorkout}
              className="flex min-h-[64px] w-full items-center justify-center gap-3 rounded-2xl bg-[#2C633F] px-5 text-xl font-bold text-white shadow-sm hover:bg-[#214D30]"
            >
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              FINALIZAR TREINO
            </button>
          )}

          {(safeIndex > 0 || (!isLastExercise && !allSetsOfCurrentDone)) && (
            <div className="flex items-center justify-between gap-3">
              {safeIndex > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setExerciseIdx((i) => Math.max(0, i - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`inline-flex min-h-[56px] items-center gap-2 rounded-xl px-2 text-lg font-semibold ${theme.accentText} focus-visible:outline-4 focus-visible:outline-offset-2`}
                >
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                  Anterior
                </button>
              )}
              {!isLastExercise && !allSetsOfCurrentDone && (
                <button
                  type="button"
                  onClick={() => {
                    setExerciseIdx((i) => Math.min(totalExercises - 1, i + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`ml-auto inline-flex min-h-[56px] items-center gap-2 rounded-xl px-2 text-lg font-semibold ${theme.accentText} focus-visible:outline-4 focus-visible:outline-offset-2`}
                >
                  Próximo
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </nav>
      </main>

      {/* Rest timer fixed bar */}
      <RestTimerBar
        endTimeMs={restEndMs}
        totalDurationSec={restTotalSec}
        onAdjustSeconds={(delta) => {
          setRestEndMs((prev) => {
            if (!prev) return null;
            const next = prev + delta * 1000;
            return next <= Date.now() ? null : next;
          });
          setRestTotalSec((prev) => Math.max(15, prev + delta));
        }}
        onSkip={() => setRestEndMs(null)}
        onComplete={handleTimerComplete}
      />

      {/* Fullscreen GIF / execution instructions dialog */}
      <ModalDialog
        open={expandedMedia}
        onClose={() => setExpandedMedia(false)}
        title={currentLoggedExercise.exerciseName}
      >
        <div className="space-y-4">
          <ExerciseMedia
            src={currentWorkoutItem?.mediaUrl}
            alt={currentLoggedExercise.exerciseName}
            active={expandedMedia}
          />
          {cues.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[#0F172A]">
                Como fazer com segurança:
              </h2>
              <ol className="list-decimal space-y-2 pl-6 text-lg font-medium text-[#0F172A]">
                {cues.map((cue, idx) => (
                  <li key={idx}>{cue}</li>
                ))}
              </ol>
            </div>
          )}
          <button
            type="button"
            onClick={() => setExpandedMedia(false)}
            className={`min-h-[58px] w-full rounded-2xl ${theme.primaryBg} ${theme.primaryText} text-xl font-bold`}
          >
            Fechar
          </button>
        </div>
      </ModalDialog>

      {/* Oversized numeric keypad dialog */}
      <NumericKeypadModal
        open={keypad !== null}
        title={
          keypad?.field === 'weightKg'
            ? 'Digite a carga (kg)'
            : 'Digite as repetições'
        }
        unit={keypad?.field === 'weightKg' ? 'kg' : 'repetições'}
        initialValue={keypad?.initialValue ?? 0}
        allowDecimal={keypad?.field === 'weightKg'}
        onConfirm={(val) => {
          if (keypad) {
            updateSetField(keypad.setIndex, keypad.field, val);
          }
        }}
        onClose={() => setKeypad(null)}
      />

      {/* Exit confirmation dialog */}
      <ModalDialog
        open={exitModalOpen}
        onClose={() => setExitModalOpen(false)}
        title="Sair do treino agora?"
      >
        <p className="text-lg font-medium text-[#334155]">
          Você pode pausar para continuar depois sem perder as séries feitas.
        </p>
        <div className="mt-6 space-y-3">
          <button
            type="button"
            autoFocus
            onClick={() => setExitModalOpen(false)}
            className={`min-h-[58px] w-full rounded-2xl ${theme.primaryBg} ${theme.primaryText} text-xl font-bold`}
          >
            Continuar treinando
          </button>
          <button
            type="button"
            onClick={() => {
              setExitModalOpen(false);
              navigate(`/${athleteId}`);
            }}
            className="min-h-[56px] w-full rounded-2xl border-2 border-[#B6D4EE] bg-white text-lg font-bold text-[#0F172A] hover:bg-[#DDF0FF]"
          >
            Pausar e continuar depois
          </button>
          <button
            type="button"
            onClick={() => {
              deleteSession(session.id);
              setExitModalOpen(false);
              navigate(`/${athleteId}`);
            }}
            className="min-h-[56px] w-full rounded-2xl bg-[#9C0D38] text-lg font-bold text-white hover:bg-[#7D0A2C]"
          >
            Descartar treino
          </button>
        </div>
      </ModalDialog>
    </div>
  );
}
