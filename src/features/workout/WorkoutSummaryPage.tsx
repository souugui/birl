import { useNavigate, useParams } from 'react-router-dom';
import { Award, CheckCircle2, Clock, Home } from 'lucide-react';
import type { AthleteId, FeedbackLevel } from '../../types';
import { ATHLETE_THEMES } from '../../lib/theme';
import { useBirlStore } from '../../lib/store';
import { VoiceFeedbackRecorder } from '../../components/VoiceFeedbackRecorder';

interface WorkoutSummaryPageProps {
  athleteId: AthleteId;
}

const FEEDBACK_OPTIONS: { value: FeedbackLevel; label: string }[] = [
  { value: 'easy', label: 'Foi leve' },
  { value: 'good', label: 'Foi bom' },
  { value: 'hard', label: 'Foi pesado' },
];

export function WorkoutSummaryPage({ athleteId }: WorkoutSummaryPageProps) {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const {
    sessions,
    sessionAudios,
    upsertSession,
    saveSessionAudio,
    deleteSessionAudio,
  } = useBirlStore();

  const theme = ATHLETE_THEMES[athleteId];
  const session = sessions.find((s) => s.id === sessionId) ?? null;
  const existingAudio = session ? sessionAudios[session.id] ?? null : null;

  if (!session) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center bg-[#DDF0FF] p-6">
        <button
          type="button"
          onClick={() => navigate(`/${athleteId}`)}
          className={`min-h-[60px] w-full rounded-2xl ${theme.primaryBg} ${theme.primaryText} text-xl font-bold`}
        >
          Voltar ao Início
        </button>
      </main>
    );
  }

  const completedSets = session.exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0,
  );

  const handleSelectFeedback = (level: FeedbackLevel) => {
    upsertSession({
      ...session,
      athleteFeedback: level,
    });
  };

  return (
    <div className="min-h-dvh bg-[#DDF0FF] pb-12">
      <header className="bg-[#2C633F] px-5 pt-8 pb-10 text-center text-white shadow-md">
        <div className="mx-auto max-w-xl space-y-3">
          <Award className="mx-auto h-16 w-16" aria-hidden="true" />
          <h1 className="text-3xl font-extrabold leading-tight">
            Treino concluído! Parabéns!
          </h1>
          <p className="text-xl font-semibold text-[#E6F4EA]">
            {session.workoutTitle}
          </p>
        </div>
      </header>

      <main className="mx-auto -mt-5 max-w-xl space-y-5 px-4">
        <section className="grid grid-cols-2 gap-3 rounded-3xl border-2 border-[#B6D4EE] bg-white p-5 shadow-sm">
          <div className="flex flex-col items-center rounded-2xl bg-[#E6F4EA] p-4 text-center">
            <Clock className="h-7 w-7 text-[#2C633F]" aria-hidden="true" />
            <span className="mt-1 text-2xl font-extrabold tabular-nums text-[#0F172A]">
              {session.durationMinutes ?? 1} min
            </span>
            <span className="text-base font-semibold text-[#334155]">
              Duração
            </span>
          </div>
          <div className="flex flex-col items-center rounded-2xl bg-[#E6F4EA] p-4 text-center">
            <CheckCircle2 className="h-7 w-7 text-[#2C633F]" aria-hidden="true" />
            <span className="mt-1 text-2xl font-extrabold tabular-nums text-[#0F172A]">
              {completedSets}
            </span>
            <span className="text-base font-semibold text-[#334155]">
              Séries feitas
            </span>
          </div>
        </section>

        <section className="rounded-3xl border-2 border-[#B6D4EE] bg-white p-5 shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-[#0F172A]">
            Como foi o treino hoje? (Opcional)
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {FEEDBACK_OPTIONS.map((opt) => {
              const selected = session.athleteFeedback === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleSelectFeedback(opt.value)}
                  className={`flex min-h-[84px] flex-col items-center justify-center gap-1 rounded-2xl border-2 px-2 py-3 text-center transition-colors ${
                    selected
                      ? 'border-[#2C633F] bg-[#E6F4EA] text-[#2C633F]'
                      : 'border-[#B6D4EE] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#DDF0FF]'
                  }`}
                >
                  <span className="text-base font-bold">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <VoiceFeedbackRecorder
          initialValue={
            existingAudio
              ? {
                  audioBase64: existingAudio.audioBase64,
                  mimeType: existingAudio.mimeType,
                  durationSeconds: existingAudio.durationSeconds,
                }
              : null
          }
          onSave={(note) =>
            saveSessionAudio({
              sessionId: session.id,
              athleteId,
              mimeType: note.mimeType,
              audioBase64: note.audioBase64,
              durationSeconds: note.durationSeconds,
              createdAt: new Date().toISOString(),
            })
          }
          onRemove={() => deleteSessionAudio(session.id)}
        />

        <button
          type="button"
          onClick={() => navigate(`/${athleteId}`)}
          className={`flex min-h-[64px] w-full items-center justify-center gap-3 rounded-2xl ${theme.primaryBg} ${theme.primaryHover} ${theme.primaryText} px-5 text-xl font-extrabold shadow-md`}
        >
          <Home className="h-6 w-6" aria-hidden="true" />
          Voltar ao Início
        </button>
      </main>
    </div>
  );
}
