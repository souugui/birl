import { useEffect, useId, useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  ChevronDown,
  Copy,
  Edit3,
  MessageSquare,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import type { AthleteId, Workout } from '../../types';
import { ExerciseMedia } from '../../components/ExerciseMedia';
import { formatRestDuration, parseExerciseDurationSeconds } from '../../lib/formatWorkout';
import { ATHLETE_THEMES } from '../../lib/theme';
import { useBirlStore } from '../../lib/store';
import { ModalDialog } from '../../components/ModalDialog';
import { WorkoutEditor } from './WorkoutEditor';

interface AdminWorkoutsTabProps {
  athleteId: AthleteId;
}

export function AdminWorkoutsTab({ athleteId }: AdminWorkoutsTabProps) {
  const {
    athletes,
    exercises,
    workouts,
    updateAthleteGreeting,
    toggleWorkoutActive,
    duplicateWorkout,
    deleteWorkout,
  } = useBirlStore();

  const theme = ATHLETE_THEMES[athleteId];
  const athlete = athletes[athleteId];
  const isDad = athleteId === 'pai';
  const otherAthleteId: AthleteId = athleteId === 'pai' ? 'mae' : 'pai';
  const greetingFormId = useId();
  const activePanelId = useId();

  const [editingWorkout, setEditingWorkout] = useState<Workout | 'new' | null>(
    null,
  );
  const [workoutToDelete, setWorkoutToDelete] = useState<Workout | null>(null);
  const [greetingTitle, setGreetingTitle] = useState(athlete.greetingTitle);
  const [greetingSubtitle, setGreetingSubtitle] = useState(
    athlete.greetingSubtitle,
  );
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [selectedActiveWorkoutId, setSelectedActiveWorkoutId] = useState<string | null>(null);

  useEffect(() => {
    setGreetingTitle(athlete.greetingTitle);
    setGreetingSubtitle(athlete.greetingSubtitle);
    setEditingWorkout(null);
  }, [athleteId, athlete.greetingTitle, athlete.greetingSubtitle]);

  const showToast = (msg: string) => {
    setStatusToast(msg);
    window.setTimeout(() => setStatusToast(null), 3500);
  };

  const { activeList, backupList } = useMemo(() => {
    const mine = workouts
      .filter((w) => w.athleteId === athleteId)
      .sort((a, b) => a.order - b.order);
    return {
      activeList: mine.filter((w) => w.isActive),
      backupList: mine.filter((w) => !w.isActive),
    };
  }, [workouts, athleteId]);
  const selectedActiveWorkout =
    activeList.find((workout) => workout.id === selectedActiveWorkoutId) ?? activeList[0] ?? null;
  const selectedActiveIndex = selectedActiveWorkout
    ? activeList.findIndex((workout) => workout.id === selectedActiveWorkout.id)
    : -1;

  useEffect(() => {
    if (selectedActiveIndex < 0) return;

    const tab = document.getElementById(`${activePanelId}-tab-${selectedActiveIndex}`);
    const tablist = tab?.parentElement;
    if (!tab || !tablist) return;

    const tabBounds = tab.getBoundingClientRect();
    const listBounds = tablist.getBoundingClientRect();
    if (tabBounds.width > listBounds.width || tabBounds.left < listBounds.left) {
      tablist.scrollLeft += tabBounds.left - listBounds.left;
    } else if (tabBounds.right > listBounds.right) {
      tablist.scrollLeft += tabBounds.right - listBounds.right;
    }
  }, [activePanelId, selectedActiveIndex, selectedActiveWorkout?.id]);

  const handleActiveTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number;

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (index + 1) % activeList.length;
        break;
      case 'ArrowLeft':
        nextIndex = (index - 1 + activeList.length) % activeList.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = activeList.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    setSelectedActiveWorkoutId(activeList[nextIndex].id);
    document.getElementById(`${activePanelId}-tab-${nextIndex}`)?.focus({ preventScroll: true });
  };

  if (editingWorkout !== null) {
    return (
      <WorkoutEditor
        athleteId={athleteId}
        initialWorkout={editingWorkout === 'new' ? null : editingWorkout}
        onCancel={() => setEditingWorkout(null)}
        onSaved={() => {
          setEditingWorkout(null);
          showToast('Treino salvo com sucesso!');
        }}
      />
    );
  }

  const handleSaveGreeting = (e: React.FormEvent) => {
    e.preventDefault();
    updateAthleteGreeting(athleteId, greetingTitle, greetingSubtitle);
    showToast('Mensagem de boas-vindas atualizada!');
  };

  const renderActiveExercises = (workout: Workout) => {
    if (workout.items.length === 0) {
      return <p className="text-base text-[#475569]">Nenhum exercício ainda</p>;
    }

    return (
      <ol className="space-y-3">
        {workout.items.map((item, index) => {
          const muscleGroup = exercises.find((exercise) => exercise.id === item.exerciseId)?.muscleGroup;
          const rawTarget = item.targetReps.trim();
          const timedDurationSeconds = parseExerciseDurationSeconds(rawTarget);
          const sideTarget = rawTarget.match(/^(\d+)\s+cada lado$/i);
          const target = timedDurationSeconds !== null
            ? formatRestDuration(timedDurationSeconds)
            : sideTarget
              ? sideTarget[1]
            : rawTarget.replace(/\b(?:reps?|repetições|repetição)\b/gi, '').trim() || rawTarget;
          const targetLabel = timedDurationSeconds !== null
            ? 'tempo'
            : sideTarget
              ? 'repetições por lado'
            : /^\d+(?:\s*[-–]\s*\d+)?(?:\s+cada lado)?$/i.test(target) || /\breps?\b/i.test(rawTarget)
              ? 'repetições'
              : 'meta';

          return (
            <li key={item.itemId} className="overflow-hidden rounded-2xl border border-[#D7E3EC] bg-white">
              <div className="flex flex-col gap-3 p-3 min-[360px]:flex-row sm:p-4">
                <div className="shrink-0">
                  <ExerciseMedia src={item.mediaUrl} alt={item.exerciseName} compact />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#475569]">Exercício {index + 1}</p>
                  <h4 className="text-base font-semibold leading-snug text-[#0F172A]">
                    {item.exerciseName}
                  </h4>
                  {muscleGroup && (
                    <p className="mt-0.5 text-sm font-medium text-[#475569]">{muscleGroup}</p>
                  )}
                  <p className="mt-1 text-sm font-medium text-[#334155]">
                    Descanso: {formatRestDuration(item.restSeconds)}
                  </p>
                </div>
              </div>
              <div className={`grid gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-center ${timedDurationSeconds !== null ? 'grid-cols-2' : 'grid-cols-3'}`}>
                <div className="min-w-0">
                  <p className="text-base font-semibold tabular-nums text-[#0F172A]">{item.targetSets}</p>
                  <p className="text-sm text-[#475569]">séries</p>
                </div>
                <div className={`min-w-0 ${timedDurationSeconds !== null ? 'order-3 col-span-2 border-t border-[#E2E8F0] pt-2' : ''}`}>
                  <p className="break-words text-base font-semibold tabular-nums text-[#0F172A]">{target}</p>
                  <p className="text-sm text-[#475569]">{targetLabel}</p>
                </div>
                <div className={`min-w-0 ${timedDurationSeconds !== null ? 'order-2' : ''}`}>
                  <p className="text-base font-semibold tabular-nums text-[#0F172A]">
                    {item.suggestedWeightKg === null ? '—' : `${String(item.suggestedWeightKg).replace('.', ',')} kg`}
                  </p>
                  <p className="text-sm text-[#475569]">{item.suggestedWeightKg === null ? 'sem carga' : 'carga'}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    );
  };

  const renderWorkoutCard = (workout: Workout, active = false) => (
    <li
      key={workout.id}
      className={active
        ? 'flex flex-col gap-4'
        : 'space-y-4 rounded-2xl border border-[#D7E3EC] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]'}
    >
      {!active && (
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between">
          <div className="min-w-0 flex-1">
            <h3 className="text-xl font-semibold text-[#0F172A]">
              {workout.title}
            </h3>
            {workout.subtitle && (
              <p className="mt-1 text-base font-medium text-[#334155]">
                {workout.subtitle}
              </p>
            )}
          </div>
        </div>
      )}

      {active ? renderActiveExercises(workout) : workout.items.length > 0 ? (
        <details className="group">
          <summary className="flex min-h-[44px] w-fit cursor-pointer list-none items-center gap-2 rounded-lg px-2 text-sm font-medium text-[#334155] hover:bg-[#F1F5F9] [&::-webkit-details-marker]:hidden">
            <span>
              {workout.items.length}{' '}
              {workout.items.length === 1 ? 'exercício' : 'exercícios'}
            </span>
            <span className={`font-semibold group-open:hidden ${isDad ? 'text-[#19297C]' : 'text-[#B53830]'}`}>
              Ver exercícios
            </span>
            <span className={`hidden font-semibold group-open:inline ${isDad ? 'text-[#19297C]' : 'text-[#B53830]'}`}>
              Ocultar exercícios
            </span>
            <ChevronDown
              className="h-4 w-4 transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <ol className="mt-2 divide-y divide-[#E2E8F0] rounded-xl bg-[#F8FAFC] px-3">
            {workout.items.map((item, index) => (
              <li key={item.itemId} className="flex gap-3 py-2 text-sm leading-relaxed text-[#334155]">
                <span className="w-5 shrink-0 tabular-nums text-[#475569]">
                  {index + 1}.
                </span>
                <span>{item.exerciseName}</span>
              </li>
            ))}
          </ol>
        </details>
      ) : (
        <p className="text-sm text-[#475569]">Nenhum exercício ainda</p>
      )}

      <div className={active
        ? 'order-first flex flex-wrap items-center gap-2 pb-1'
        : 'flex flex-wrap gap-2 border-t border-[#E2E8F0] pt-3'}>
        <button
          type="button"
          onClick={() => setEditingWorkout(workout)}
          title={active ? 'Editar treino' : undefined}
          className={active
            ? 'inline-flex min-h-[44px] w-11 items-center justify-center rounded-xl border border-[#D7E3EC] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#EDF2F6]'
            : 'inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D7E3EC] bg-[#F8FAFC] px-3.5 text-sm font-semibold text-[#0F172A] hover:bg-[#EDF2F6]'}
        >
          <Edit3 className={active ? 'h-5 w-5' : 'h-4 w-4'} aria-hidden="true" />
          <span className={active ? 'sr-only' : undefined}>Editar</span>
        </button>

        <button
          type="button"
          onClick={() => {
            duplicateWorkout(workout.id);
            showToast('Treino duplicado em Backup.');
          }}
          title={active ? 'Duplicar treino no Backup' : undefined}
          className={active
            ? 'inline-flex min-h-[44px] w-11 items-center justify-center rounded-xl border border-[#D7E3EC] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#EDF2F6]'
            : 'inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D7E3EC] bg-[#F8FAFC] px-3.5 text-sm font-semibold text-[#0F172A] hover:bg-[#EDF2F6]'}
        >
          <Copy className={active ? 'h-5 w-5' : 'h-4 w-4'} aria-hidden="true" />
          <span className={active ? 'sr-only' : undefined}>Duplicar</span>
        </button>

        <button
          type="button"
          onClick={() => {
            duplicateWorkout(workout.id, otherAthleteId);
            showToast(
              `Cópia enviada para o Backup ${otherAthleteId === 'pai' ? 'do Pai' : 'da Mãe'}!`,
            );
          }}
          title={active ? `Copiar treino para ${otherAthleteId === 'pai' ? 'o Pai' : 'a Mãe'}` : undefined}
          className={active
            ? 'inline-flex min-h-[44px] w-11 items-center justify-center rounded-xl border border-[#D7E3EC] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#EDF2F6]'
            : 'inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D7E3EC] bg-[#F8FAFC] px-3.5 text-sm font-semibold text-[#0F172A] hover:bg-[#EDF2F6]'}
        >
          <Send className={active ? 'h-5 w-5' : 'h-4 w-4'} aria-hidden="true" />
          <span className={active ? 'sr-only' : undefined}>
            Copiar para {otherAthleteId === 'pai' ? 'o Pai' : 'a Mãe'}
          </span>
        </button>

        <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              toggleWorkoutActive(workout.id);
              showToast(
                workout.isActive
                  ? 'Treino movido para Backup.'
                  : `Treino ativado no app ${athleteId === 'pai' ? 'do Pai' : 'da Mãe'}!`,
              );
            }}
            title={active ? 'Mover para Backup' : undefined}
            className={`inline-flex min-h-[44px] items-center rounded-xl text-sm font-semibold transition-colors ${
              active ? 'w-11 justify-center' : 'gap-1.5 px-3'
            } ${
              workout.isActive
                ? 'border border-[#D7E3EC] bg-[#F8FAFC] text-[#334155] hover:bg-[#EDF2F6]'
                : 'border border-[#C4DDCD] bg-[#E6F4EA] text-[#2C633F] hover:bg-[#D8EBDD]'
            }`}
          >
            {workout.isActive ? (
              <>
                <Archive className={active ? 'h-5 w-5' : 'h-4 w-4'} aria-hidden="true" />
                <span className={active ? 'sr-only' : undefined}>Mover para Backup</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Ativar no celular</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setWorkoutToDelete(workout)}
            title={active ? 'Excluir treino' : undefined}
            className={active
              ? 'inline-flex min-h-[44px] w-11 items-center justify-center rounded-xl border border-[#E6CAD2] bg-white/70 text-[#9C0D38] hover:bg-[#FCE7EE]'
              : 'inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold text-[#9C0D38] hover:bg-[#FCE7EE]'}
          >
            <Trash2 className={active ? 'h-5 w-5' : 'h-4 w-4'} aria-hidden="true" />
            <span className={active ? 'sr-only' : undefined}>Excluir</span>
          </button>
        </div>
      </div>
    </li>
  );

  return (
    <div className="space-y-6">
      {statusToast && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[#C4DDCD] bg-[#E6F4EA] px-4 py-3 text-base font-medium text-[#2C633F]"
        >
          ✓ {statusToast}
        </div>
      )}

      {/* Editable full greeting message */}
      <form
        onSubmit={handleSaveGreeting}
        className={`space-y-4 rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] ${
          isDad
            ? 'bg-[#19297C] text-white'
            : 'bg-[#FE938C] text-[#3D0D0B]'
        }`}
      >
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-lg font-semibold">
            Mensagem da tela inicial {athleteId === 'pai' ? 'do Pai' : 'da Mãe'}
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label
              htmlFor={`${greetingFormId}-title`}
              className="block text-sm font-medium"
            >
              Título principal
            </label>
            <input
              id={`${greetingFormId}-title`}
              type="text"
              required
              value={greetingTitle}
              onChange={(e) => setGreetingTitle(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#B7C6D2] bg-[#FBFCFD] px-3.5 text-base font-medium text-[#0F172A]"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor={`${greetingFormId}-subtitle`}
              className="block text-sm font-medium"
            >
              Mensagem complementar
            </label>
            <input
              id={`${greetingFormId}-subtitle`}
              type="text"
              value={greetingSubtitle}
              onChange={(e) => setGreetingSubtitle(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#B7C6D2] bg-[#FBFCFD] px-3.5 text-base font-medium text-[#0F172A]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="min-h-[46px] rounded-xl border border-[#C4DDCD] bg-[#E6F4EA] px-5 text-base font-semibold text-[#2C633F] hover:bg-[#D4EBD9]"
          >
            Salvar mensagem
          </button>
        </div>
      </form>

      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#0F172A]">
            Treinos {athleteId === 'pai' ? 'do Pai' : 'da Mãe'}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setEditingWorkout('new')}
          className={`inline-flex min-h-[52px] items-center gap-2 rounded-xl border border-[#D7E3EC] ${theme.softBg} ${theme.softText} px-5 text-base font-semibold hover:brightness-95`}
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          Novo Treino
        </button>
      </div>

      {/* Section 1: Active workouts */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-[#334155]" aria-hidden="true" />
          <h3 className="text-lg font-semibold text-[#0F172A]">Ativos no celular</h3>
          <span className="text-base font-medium text-[#475569]">({activeList.length})</span>
        </div>
        {activeList.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[#D7E3EC] bg-white p-5 text-base font-medium text-[#334155]">
            Nenhum treino ativo agora. Ative um treino abaixo ou crie um novo.
          </p>
        ) : selectedActiveWorkout && (
          <div className="min-w-0">
            <div
              role="tablist"
              aria-label="Treinos ativos no celular"
              className="flex min-w-0 gap-1 overflow-x-auto"
            >
              {activeList.map((workout, index) => {
                const selected = workout.id === selectedActiveWorkout.id;

                return (
                  <button
                    key={workout.id}
                    id={`${activePanelId}-tab-${index}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`${activePanelId}-panel`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setSelectedActiveWorkoutId(workout.id)}
                    onKeyDown={(event) => handleActiveTabKeyDown(event, index)}
                    className={`min-h-[52px] w-max shrink-0 whitespace-nowrap rounded-t-xl border-b-[3px] px-4 py-2.5 text-left text-base leading-snug transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-4px] ${
                      selected
                        ? isDad
                          ? 'border-[#19297C] font-bold text-[#19297C] focus-visible:outline-[#19297C]'
                          : 'border-[#B53830] font-bold text-[#B53830] focus-visible:outline-[#B53830]'
                        : 'border-transparent font-medium text-[#475569] hover:text-[#0F172A] focus-visible:outline-[#334155]'
                    }`}
                  >
                    {workout.title}
                  </button>
                );
              })}
            </div>

            <div
              id={`${activePanelId}-panel`}
              role="tabpanel"
              aria-labelledby={`${activePanelId}-tab-${selectedActiveIndex}`}
              tabIndex={0}
              className="min-w-0 pt-4 focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#334155]"
            >
              <ul>{renderWorkoutCard(selectedActiveWorkout, true)}</ul>
            </div>
          </div>
        )}
      </section>

      {/* Section 2: Backup / upcoming workouts */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center gap-2">
          <Archive className="h-5 w-5 text-[#334155]" aria-hidden="true" />
          <h3 className="text-lg font-semibold text-[#0F172A]">Backup</h3>
          <span className="text-base font-medium text-[#475569]">({backupList.length})</span>
        </div>
        {backupList.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[#D7E3EC] bg-white/80 p-5 text-base font-medium text-[#334155]">
            Você pode criar ou duplicar treinos aqui para adiantar próximas
            fases sem mostrar ainda no celular deles.
          </p>
        ) : (
          <ul className="space-y-4">{backupList.map((workout) => renderWorkoutCard(workout))}</ul>
        )}
      </section>

      <ModalDialog
        open={workoutToDelete !== null}
        onClose={() => setWorkoutToDelete(null)}
        title="Excluir este treino?"
      >
        <p className="text-base font-medium text-[#334155]">
          O treino <strong>{workoutToDelete?.title}</strong> será removido da
          lista (o histórico de treinos já realizados continua salvo).
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            autoFocus
            onClick={() => setWorkoutToDelete(null)}
            className="min-h-[50px] rounded-xl border border-[#D7E3EC] bg-white px-5 text-base font-semibold text-[#0F172A] hover:bg-[#F1F5F9]"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              if (workoutToDelete) deleteWorkout(workoutToDelete.id);
              setWorkoutToDelete(null);
              showToast('Treino excluído.');
            }}
            className="min-h-[50px] rounded-xl bg-[#9C0D38] px-5 text-base font-semibold text-white hover:bg-[#7D0A2C]"
          >
            Sim, excluir
          </button>
        </div>
      </ModalDialog>
    </div>
  );
}
