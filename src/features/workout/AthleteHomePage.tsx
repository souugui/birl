import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Lightbulb,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { AthleteId, Workout } from '../../types';
import { ATHLETE_THEMES } from '../../lib/theme';
import { parseExerciseDurationSeconds } from '../../lib/formatWorkout';
import { generateId, useBirlStore } from '../../lib/store';
import { BrokenCaneIcon } from '../../components/BrokenCaneIcon';
import { ModalDialog } from '../../components/ModalDialog';

function parseInitialReps(targetReps: string): number {
  const match = targetReps.match(/\d+/);
  return match ? Number(match[0]) : 10;
}

interface AthleteHomePageProps {
  athleteId: AthleteId;
}

export function AthleteHomePage({ athleteId }: AthleteHomePageProps) {
  const navigate = useNavigate();
  const { athletes, workouts, sessions, upsertSession, deleteSession } =
    useBirlStore();
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);

  const athlete = athletes[athleteId];
  const theme = ATHLETE_THEMES[athleteId];

  const activeWorkouts = useMemo(
    () =>
      workouts
        .filter((w) => w.athleteId === athleteId && w.isActive)
        .sort((a, b) => a.order - b.order),
    [workouts, athleteId],
  );

  const inProgressSession = useMemo(
    () =>
      sessions.find(
        (s) => s.athleteId === athleteId && s.status === 'in_progress',
      ) ?? null,
    [sessions, athleteId],
  );

  const getLastLoggedWeight = (exerciseId: string): number | null => {
    const completed = sessions
      .filter((s) => s.athleteId === athleteId && s.status === 'completed')
      .sort(
        (a, b) =>
          new Date(b.completedAt ?? b.startedAt).getTime() -
          new Date(a.completedAt ?? a.startedAt).getTime(),
      );
    for (const sess of completed) {
      const ex = sess.exercises.find((e) => e.exerciseId === exerciseId);
      if (ex) {
        const doneSet = [...ex.sets]
          .reverse()
          .find((st) => st.completed && st.weightKg !== null);
        if (doneSet && doneSet.weightKg !== null) {
          return doneSet.weightKg;
        }
      }
    }
    return null;
  };

  const handleStartWorkout = (workout: Workout) => {
    const sessionId = generateId('sess');
    const now = new Date().toISOString();

    upsertSession({
      id: sessionId,
      athleteId,
      workoutId: workout.id,
      workoutTitle: workout.title,
      status: 'in_progress',
      startedAt: now,
      completedAt: null,
      durationMinutes: null,
      athleteFeedback: null,
      hasAudioFeedback: false,
      audioDurationSeconds: null,
      exercises: workout.items.map((item) => {
        const lastWeight = getLastLoggedWeight(item.exerciseId);
        const initialWeight =
          item.suggestedWeightKg === null && lastWeight === null
            ? null
            : (lastWeight ?? item.suggestedWeightKg ?? 0);
        const timedDurationSeconds = parseExerciseDurationSeconds(item.targetReps);
        const defaultReps = timedDurationSeconds === null
          ? parseInitialReps(item.targetReps)
          : null;

        return {
          itemId: item.itemId,
          exerciseId: item.exerciseId,
          exerciseName: item.exerciseName,
          sets: Array.from({ length: Math.max(1, item.targetSets) }, (_, idx) => ({
            setNumber: idx + 1,
            weightKg: initialWeight,
            reps: defaultReps,
            ...(timedDurationSeconds !== null ? { durationSeconds: null } : {}),
            completed: false,
            completedAt: null,
          })),
        };
      }),
    });

    navigate(`/${athleteId}/treino/${sessionId}`);
  };

  return (
    <div className="min-h-dvh bg-[#DDF0FF] pb-12">
      <header className={`${theme.headerBg} ${theme.headerText} px-5 pt-7 pb-8 shadow-md`}>
        <div className="mx-auto max-w-xl">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-black/15 px-3.5 py-1 text-base font-bold">
              <BrokenCaneIcon className="h-7 w-7" />
              Treino {athleteId === 'pai' ? 'do Pai' : 'da Mãe'}
            </span>
            <Link
              to="/"
              className="rounded-xl bg-black/15 px-3 py-1.5 text-sm font-bold hover:bg-black/25"
            >
              Modo Teste
            </Link>
          </div>
          <h1 className="mt-4 text-[30px] font-extrabold leading-tight">
            {athlete.greetingTitle}
          </h1>
          {athlete.greetingSubtitle && (
            <p className={`mt-1.5 text-lg font-medium ${theme.headerSubtext}`}>
              {athlete.greetingSubtitle}
            </p>
          )}
        </div>
      </header>

      <main className="mx-auto -mt-4 max-w-xl space-y-5 px-4">
        {inProgressSession && (
          <section
            aria-label="Treino em andamento"
            className="rounded-3xl border-3 border-[#2C633F] bg-[#E6F4EA] p-5 shadow-md space-y-4"
          >
            <div>
              <p className="text-base font-bold uppercase tracking-wide text-[#2C633F]">
                Treino pausado
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[#0F172A]">
                {inProgressSession.workoutTitle}
              </h2>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() =>
                  navigate(`/${athleteId}/treino/${inProgressSession.id}`)
                }
                className="flex min-h-[58px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#2C633F] px-5 text-xl font-bold text-white hover:bg-[#214D30]"
              >
                <RotateCcw className="h-6 w-6" aria-hidden="true" />
                Continuar treino
              </button>
              <button
                type="button"
                onClick={() => setDiscardDialogOpen(true)}
                className="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-[#9C0D38] bg-white px-4 text-lg font-bold text-[#9C0D38] hover:bg-[#FCE7EE]"
              >
                <Trash2 className="h-5 w-5" aria-hidden="true" />
                Descartar
              </button>
            </div>
          </section>
        )}

        <section aria-label="Treinos disponíveis" className="space-y-4">
          {activeWorkouts.length === 0 ? (
            <div className="rounded-3xl border-2 border-[#B6D4EE] bg-white p-7 text-center shadow-sm">
              <p className="text-xl font-bold text-[#0F172A]">
                Nenhum treino ativo no momento
              </p>
              <p className="mt-2 text-lg font-medium text-[#334155]">
                Peça para ativar um treino no painel Admin.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {activeWorkouts.map((workout) => {
                return (
                  <li
                    key={workout.id}
                    className="rounded-3xl border-2 border-[#B6D4EE] bg-white p-6 shadow-sm space-y-4"
                  >
                    <div>
                      <h2 className="text-2xl font-extrabold leading-snug text-[#0F172A]">
                        {workout.title}
                      </h2>
                      {workout.notes && (
                        <p
                          className={`mt-3 flex items-start gap-2 rounded-2xl ${theme.softBg} ${theme.softText} px-4 py-3 text-lg font-semibold`}
                        >
                          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                          <span>{workout.notes}</span>
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleStartWorkout(workout)}
                      className={`flex min-h-[60px] w-full items-center justify-center gap-3 rounded-2xl ${theme.primaryBg} ${theme.primaryHover} ${theme.primaryText} px-5 text-xl font-extrabold shadow-sm transition-colors`}
                    >
                      <Play className="h-6 w-6 fill-current" aria-hidden="true" />
                      COMEÇAR TREINO
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="pt-2">
          <Link
            to={`/${athleteId}/historico`}
            className="flex min-h-[58px] w-full items-center justify-center gap-3 rounded-2xl border-2 border-[#B6D4EE] bg-white px-5 text-xl font-bold text-[#0F172A] shadow-sm hover:bg-[#F8FAFC]"
          >
            <Calendar className="h-6 w-6" aria-hidden="true" />
            Ver meus treinos anteriores
          </Link>
        </div>
      </main>

      <ModalDialog
        open={discardDialogOpen}
        onClose={() => setDiscardDialogOpen(false)}
        title="Descartar treino pausado?"
      >
        <p className="text-lg font-medium text-[#334155]">
          As séries marcadas neste treino pausado serão apagadas.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            autoFocus
            onClick={() => setDiscardDialogOpen(false)}
            className="min-h-[56px] w-full rounded-2xl border-2 border-[#B6D4EE] bg-white text-lg font-bold text-[#0F172A] hover:bg-[#F1F5F9]"
          >
            Manter treino pausado
          </button>
          <button
            type="button"
            onClick={() => {
              if (inProgressSession) deleteSession(inProgressSession.id);
              setDiscardDialogOpen(false);
            }}
            className="min-h-[56px] w-full rounded-2xl bg-[#9C0D38] text-lg font-bold text-white hover:bg-[#7D0A2C]"
          >
            Sim, descartar treino
          </button>
        </div>
      </ModalDialog>
    </div>
  );
}
