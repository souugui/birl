import { useMemo } from 'react';
import { Calendar, Clock, Mic, Trash2 } from 'lucide-react';
import type { AthleteId, FeedbackLevel } from '../../types';
import { useBirlStore } from '../../lib/store';
import { base64ToDataUrl } from '../../lib/audio';
import { formatRepetitionCount, formatRestDuration } from '../../lib/formatWorkout';

interface AdminHistoryTabProps {
  athleteId: AthleteId;
}

const FEEDBACK_BADGE: Record<FeedbackLevel, string> = {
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

export function AdminHistoryTab({ athleteId }: AdminHistoryTabProps) {
  const { sessions, sessionAudios, deleteSession } = useBirlStore();

  const history = useMemo(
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
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-[#0F172A]">
          Histórico {athleteId === 'pai' ? 'do Pai' : 'da Mãe'}
        </h2>
        <p className="text-base font-medium text-[#334155]">
          Acompanhe as cargas reais feitas, a percepção de esforço e ouça os
          recados em áudio deixados após o treino.
        </p>
      </div>

      {history.length === 0 ? (
        <div className="rounded-2xl border border-[#D7E3EC] bg-white p-8 text-center">
          <p className="text-xl font-bold text-[#0F172A]">
            Nenhum treino concluído ainda
          </p>
          <p className="mt-1 text-base text-[#334155]">
            Experimente concluir um treino em{' '}
            <code>/{athleteId}</code> (inclusive gravando um áudio) para ver
            aparecer aqui!
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {history.map((sess) => {
            const audio = sessionAudios[sess.id];
            return (
              <li
                key={sess.id}
                className="space-y-4 rounded-2xl border border-[#D7E3EC] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-semibold text-[#0F172A]">
                      {sess.workoutTitle}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm font-medium text-[#334155]">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-4 w-4" aria-hidden="true" />
                        {formatDateBr(sess.completedAt ?? sess.startedAt)}
                      </span>
                      {sess.durationMinutes && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-4 w-4" aria-hidden="true" />
                          {sess.durationMinutes} min
                        </span>
                      )}
                      {sess.athleteFeedback && (
                        <span className="rounded-full bg-[#E6F4EA] px-3 py-1 text-sm font-medium text-[#2C633F]">
                          {FEEDBACK_BADGE[sess.athleteFeedback]}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteSession(sess.id)}
                    aria-label={`Apagar registro de ${sess.workoutTitle}`}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-xl px-3 text-sm font-semibold text-[#9C0D38] hover:bg-[#FCE7EE]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Remover
                  </button>
                </div>

                {audio && (
                  <div className="space-y-2 rounded-xl border border-[#C4DDCD] bg-[#F3F8F4] p-4">
                    <p className="flex items-center gap-2 text-base font-semibold text-[#2C633F]">
                      <Mic className="h-5 w-5" aria-hidden="true" />
                      Recado de voz ({audio.durationSeconds}s)
                    </p>
                    <audio
                      controls
                      src={base64ToDataUrl(audio.audioBase64, audio.mimeType)}
                      className="w-full"
                    />
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-base">
                    <caption className="sr-only">
                      Séries registradas em {sess.workoutTitle}
                    </caption>
                    <thead>
                      <tr className="border-b border-[#E2E8F0] text-sm font-medium text-[#334155]">
                        <th scope="col" className="py-2 pr-4">
                          Exercício
                        </th>
                        <th scope="col" className="py-2">
                          Séries concluídas
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {sess.exercises.map((ex) => {
                        const done = ex.sets.filter((st) => st.completed);
                        return (
                          <tr
                            key={ex.itemId}
                            className="border-b border-[#E2E8F0] last:border-0"
                          >
                            <th
                              scope="row"
                              className="py-2.5 pr-4 font-semibold text-[#0F172A]"
                            >
                              {ex.exerciseName}
                            </th>
                            <td className="py-2.5 font-medium tabular-nums text-[#334155]">
                              {done.length === 0
                                ? 'Não realizado'
                                : done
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
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
