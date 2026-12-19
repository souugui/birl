import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, Volume2 } from 'lucide-react';
import type { AthleteId, FeedbackLevel } from '../../types';
import { ATHLETE_THEMES } from '../../lib/theme';
import { useBirlStore } from '../../lib/store';
import { base64ToDataUrl } from '../../lib/audio';
import { formatRepetitionCount, formatRestDuration } from '../../lib/formatWorkout';

interface AthleteHistoryPageProps {
  athleteId: AthleteId;
}

const FEEDBACK_LABEL: Record<FeedbackLevel, string> = {
  easy: 'Foi leve',
  good: 'Foi bom',
  hard: 'Foi pesado',
};

function formatDateBr(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function AthleteHistoryPage({ athleteId }: AthleteHistoryPageProps) {
  const navigate = useNavigate();
  const { sessions, sessionAudios } = useBirlStore();
  const theme = ATHLETE_THEMES[athleteId];

  const completedSessions = useMemo(
    () =>
      sessions
        .filter((s) => s.athleteId === athleteId && s.status === 'completed')
        .sort(
          (a, b) =>
            new Date(b.completedAt ?? b.startedAt).getTime() -
            new Date(a.completedAt ?? a.startedAt).getTime(),
        ),
    [sessions, athleteId],
  );

  return (
    <div className="min-h-dvh bg-[#DDF0FF] pb-12">
      <header className={`${theme.headerBg} ${theme.headerText} px-4 py-5 shadow-md`}>
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(`/${athleteId}`)}
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl bg-black/15 px-4 text-lg font-bold hover:bg-black/25"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            Voltar
          </button>
          <h1 className="text-2xl font-extrabold">Meus Treinos Anteriores</h1>
        </div>
      </header>

      <main className="mx-auto max-w-xl space-y-4 px-4 pt-5">
        {completedSessions.length === 0 ? (
          <div className="rounded-3xl border-2 border-[#B6D4EE] bg-white p-7 text-center">
            <p className="text-xl font-bold text-[#0F172A]">
              Você ainda não concluiu nenhum treino
            </p>
            <p className="mt-2 text-lg text-[#334155]">
              Quando terminar o primeiro treino, ele vai aparecer aqui!
            </p>
          </div>
        ) : (
          <ul className="space-y-4">
            {completedSessions.map((session) => {
              const audio = sessionAudios[session.id];
              return (
                <li
                  key={session.id}
                  className="rounded-3xl border-2 border-[#B6D4EE] bg-white p-5 shadow-sm space-y-4"
                >
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0F172A]">
                      {session.workoutTitle}
                    </h2>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-base font-semibold text-[#334155]">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-5 w-5" aria-hidden="true" />
                        {formatDateBr(session.completedAt ?? session.startedAt)}
                      </span>
                      {session.durationMinutes && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-5 w-5" aria-hidden="true" />
                          {session.durationMinutes} min
                        </span>
                      )}
                      {session.athleteFeedback && (
                        <span className="rounded-xl bg-[#E6F4EA] px-3 py-1 text-base font-bold text-[#2C633F]">
                          {FEEDBACK_LABEL[session.athleteFeedback]}
                        </span>
                      )}
                    </div>
                  </div>

                  {audio && (
                    <div className="rounded-2xl border-2 border-[#2C633F] bg-[#E6F4EA] p-3.5 space-y-2">
                      <p className="flex items-center gap-2 text-base font-bold text-[#2C633F]">
                        <Volume2 className="h-5 w-5" aria-hidden="true" />
                        Seu recado de áudio ({audio.durationSeconds}s)
                      </p>
                      <audio
                        controls
                        src={base64ToDataUrl(audio.audioBase64, audio.mimeType)}
                        className="w-full"
                      />
                    </div>
                  )}

                  <ul className="space-y-2 border-t-2 border-[#DDF0FF] pt-3">
                    {session.exercises.map((ex) => {
                      const doneSets = ex.sets.filter((s) => s.completed);
                      if (doneSets.length === 0) return null;
                      return (
                        <li
                          key={ex.itemId}
                          className="rounded-2xl bg-[#F8FAFC] px-4 py-3"
                        >
                          <p className="text-lg font-bold text-[#0F172A]">
                            {ex.exerciseName}
                          </p>
                          <p className="mt-1 text-base font-semibold tabular-nums text-[#334155]">
                            {doneSets
                              .map((st) => {
                                const result = typeof st.durationSeconds === 'number'
                                  ? formatRestDuration(st.durationSeconds)
                                  : st.reps === null
                                    ? 'Tempo não registrado'
                                    : formatRepetitionCount(st.reps);
                                const separator = st.reps === null || typeof st.durationSeconds === 'number'
                                  ? ' • '
                                  : ' × ';
                                return st.weightKg !== null
                                  ? `${String(st.weightKg).replace('.', ',')} kg${separator}${result}`
                                  : result;
                              })
                              .join('  •  ')}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
