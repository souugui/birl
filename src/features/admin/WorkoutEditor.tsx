import { useId, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Plus,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import {
  MUSCLE_GROUPS,
  type AthleteId,
  type Exercise,
  type MuscleGroup,
  type Workout,
  type WorkoutExerciseItem,
} from '../../types';
import { ATHLETE_THEMES } from '../../lib/theme';
import {
  formatRestDuration,
  parseExerciseDurationSeconds,
} from '../../lib/formatWorkout';
import { generateId, useBirlStore } from '../../lib/store';
import { ExerciseMedia } from '../../components/ExerciseMedia';

interface WorkoutEditorProps {
  athleteId: AthleteId;
  initialWorkout: Workout | null;
  onCancel: () => void;
  onSaved: () => void;
}

export function WorkoutEditor({
  athleteId,
  initialWorkout,
  onCancel,
  onSaved,
}: WorkoutEditorProps) {
  const { exercises, workouts, upsertWorkout } = useBirlStore();
  const theme = ATHLETE_THEMES[athleteId];
  const formId = useId();

  const [title, setTitle] = useState(initialWorkout?.title ?? '');
  const [subtitle, setSubtitle] = useState(initialWorkout?.subtitle ?? '');
  const [notes, setNotes] = useState(initialWorkout?.notes ?? '');
  const [isActive, setIsActive] = useState(initialWorkout?.isActive ?? true);
  const [items, setItems] = useState<WorkoutExerciseItem[]>(
    initialWorkout?.items ?? [],
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Library picker filters
  const [pickerQuery, setPickerQuery] = useState('');
  const [pickerGroup, setPickerGroup] = useState<MuscleGroup | 'Todos'>('Todos');

  const filteredExercises = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    return exercises.filter((ex) => {
      const matchesGroup =
        pickerGroup === 'Todos' || ex.muscleGroup === pickerGroup;
      const matchesQuery =
        !q ||
        ex.name.toLowerCase().includes(q) ||
        ex.muscleGroup.toLowerCase().includes(q);
      return matchesGroup && matchesQuery;
    });
  }, [exercises, pickerGroup, pickerQuery]);

  const addExercise = (ex: Exercise) => {
    setItems((prev) => [
      ...prev,
      {
        itemId: generateId('item'),
        exerciseId: ex.id,
        exerciseName: ex.name,
        mediaUrl: ex.mediaUrl,
        cues: ex.cues,
        targetSets: 3,
        targetReps: '12',
        suggestedWeightKg: null,
        restSeconds: ex.defaultRestSeconds,
        coachNote: '',
      },
    ]);
    setErrorMsg(null);
  };

  const updateItem = (
    itemId: string,
    patch: Partial<WorkoutExerciseItem>,
  ) => {
    setItems((prev) =>
      prev.map((it) => (it.itemId === itemId ? { ...it, ...patch } : it)),
    );
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    setItems((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const removeItem = (itemId: string) => {
    setItems((prev) => prev.filter((it) => it.itemId !== itemId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Dê um nome para o treino (ex.: Treino A — Pernas).');
      return;
    }
    if (items.length === 0) {
      setErrorMsg('Adicione pelo menos 1 exercício da biblioteca abaixo.');
      return;
    }
    if (items.some((item) => {
      const durationSeconds = parseExerciseDurationSeconds(item.targetReps);
      return durationSeconds === 0 || item.targetReps.trim() === '';
    })) {
      setErrorMsg('Preencha a meta de cada exercício. Para tempo, escolha pelo menos 1 segundo.');
      return;
    }

    const now = new Date().toISOString();
    const sameProfileWorkouts = workouts.filter(
      (w) => w.athleteId === athleteId,
    );

    upsertWorkout({
      id: initialWorkout?.id ?? generateId('wk'),
      athleteId,
      title: title.trim(),
      subtitle: subtitle.trim() || undefined,
      notes: notes.trim() || undefined,
      order: initialWorkout?.order ?? sameProfileWorkouts.length,
      isActive,
      items: items.map((it) => ({
        ...it,
        coachNote: it.coachNote?.trim() || undefined,
      })),
      createdAt: initialWorkout?.createdAt ?? now,
      updatedAt: now,
    });
    onSaved();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#D7E3EC] bg-white px-4 text-base font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          Voltar para treinos
        </button>

        <span
          className={`rounded-full px-4 py-1.5 text-sm font-medium ${theme.softBg} ${theme.softText}`}
        >
          {initialWorkout ? 'Editando treino' : 'Novo treino'} —{' '}
          {athleteId === 'pai' ? 'Pai' : 'Mãe'}
        </span>
      </div>

      {errorMsg && (
        <p
          role="alert"
          className="rounded-xl border border-[#E3BDCA] bg-[#FCE7EE] px-4 py-3 text-base font-medium text-[#9C0D38]"
        >
          {errorMsg}
        </p>
      )}

      {/* Basic metadata */}
      <section className="space-y-4 rounded-2xl border border-[#D7E3EC] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor={`${formId}-title`}
              className="block text-base font-bold text-[#0F172A]"
            >
              Nome do treino *
            </label>
            <input
              id={`${formId}-title`}
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setErrorMsg(null);
              }}
              placeholder="Ex.: Treino A — Pernas e Costas"
              className="min-h-[48px] w-full rounded-xl border border-[#B7C6D2] bg-[#FBFCFD] px-3.5 text-base font-medium text-[#0F172A]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={`${formId}-subtitle`}
              className="block text-base font-bold text-[#0F172A]"
            >
              Subtítulo no painel (opcional)
            </label>
            <input
              id={`${formId}-subtitle`}
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Ex.: Intercalar com Treino B • ~35 min"
              className="min-h-[48px] w-full rounded-xl border border-[#B7C6D2] bg-[#FBFCFD] px-3.5 text-base font-medium text-[#0F172A]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`${formId}-notes`}
            className="block text-base font-bold text-[#0F172A]"
          >
            Recado mostrado no app antes de começar (opcional)
          </label>
          <input
            id={`${formId}-notes`}
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex.: Comece com 5 minutos de caminhada leve."
            className="min-h-[48px] w-full rounded-xl border border-[#B7C6D2] bg-[#FBFCFD] px-3.5 text-base font-medium text-[#0F172A]"
          />
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <input
            id={`${formId}-active`}
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-6 w-6 accent-[#2C633F]"
          />
          <label
            htmlFor={`${formId}-active`}
            className="cursor-pointer text-base font-bold text-[#0F172A]"
          >
            Deixar este treino <span className="text-[#2C633F]">ativo</span> no
            celular {athleteId === 'pai' ? 'do Pai' : 'da Mãe'} agora{' '}
            <span className="block text-sm font-medium text-[#334155]">
              Desmarque se quiser deixar guardado como backup ou próximo treino.
            </span>
          </label>
        </div>
      </section>

      {/* Selected exercises in workout */}
      <section className="space-y-4 rounded-2xl border border-[#D7E3EC] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <h2 className="text-xl font-semibold text-[#0F172A]">
          Exercícios deste treino ({items.length})
        </h2>

        {items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#D7E3EC] bg-[#F8FAFC] p-5 text-center text-base font-medium text-[#334155]">
            Nenhum exercício adicionado ainda. Escolha abaixo na biblioteca!
          </p>
        ) : (
          <ol className="space-y-4">
            {items.map((item, idx) => {
              const targetDurationSeconds = parseExerciseDurationSeconds(item.targetReps);
              const isTimeTarget = targetDurationSeconds !== null;
              const targetMinutes = Math.floor((targetDurationSeconds ?? 30) / 60);
              const targetSeconds = (targetDurationSeconds ?? 30) % 60;

              return (
              <li
                key={item.itemId}
                className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-lg font-semibold text-[#0F172A]">
                    {idx + 1}. {item.exerciseName}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, -1)}
                      aria-label={`Subir ${item.exerciseName}`}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#D7E3EC] bg-white text-[#0F172A] hover:bg-[#EDF2F6] disabled:opacity-40"
                    >
                      <ArrowUp className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => moveItem(idx, 1)}
                      aria-label={`Descer ${item.exerciseName}`}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#D7E3EC] bg-white text-[#0F172A] hover:bg-[#EDF2F6] disabled:opacity-40"
                    >
                      <ArrowDown className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.itemId)}
                      aria-label={`Remover ${item.exerciseName}`}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl bg-white text-[#9C0D38] hover:bg-[#FCE7EE]"
                    >
                      <Trash2 className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <fieldset className="min-w-0 space-y-3 rounded-xl border border-[#D7E3EC] bg-white p-3">
                  <legend className="px-1 text-sm font-semibold text-[#334155]">
                    Meta do exercício
                  </legend>
                  <div role="group" aria-label={`Tipo de meta: ${item.exerciseName}`} className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
                    <button
                      type="button"
                      aria-pressed={!isTimeTarget}
                      onClick={() => {
                        if (isTimeTarget) updateItem(item.itemId, { targetReps: '12' });
                        setErrorMsg(null);
                      }}
                      className={`min-h-[44px] rounded-xl border px-3 text-sm font-semibold ${
                        !isTimeTarget
                          ? `${theme.softBg} ${theme.softText} border-[#B7C6D2]`
                          : 'border-[#D7E3EC] bg-white text-[#334155] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      Repetições
                    </button>
                    <button
                      type="button"
                      aria-pressed={isTimeTarget}
                      onClick={() => {
                        if (!isTimeTarget) updateItem(item.itemId, { targetReps: '30 seg' });
                        setErrorMsg(null);
                      }}
                      className={`min-h-[44px] rounded-xl border px-3 text-sm font-semibold ${
                        isTimeTarget
                          ? `${theme.softBg} ${theme.softText} border-[#B7C6D2]`
                          : 'border-[#D7E3EC] bg-white text-[#334155] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      Tempo
                    </button>
                  </div>

                  {isTimeTarget ? (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label
                          htmlFor={`${item.itemId}-minutes`}
                          className="block text-sm font-semibold text-[#334155]"
                        >
                          Minutos
                        </label>
                        <input
                          id={`${item.itemId}-minutes`}
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={99}
                          step={1}
                          value={targetMinutes}
                          onChange={(e) => {
                            const minutes = Math.max(0, Math.min(99, Math.floor(Number(e.target.value) || 0)));
                            updateItem(item.itemId, { targetReps: `${minutes * 60 + targetSeconds} seg` });
                            setErrorMsg(null);
                          }}
                          className="min-h-[44px] w-full rounded-xl border border-[#B7C6D2] bg-white px-3 text-base font-medium tabular-nums text-[#0F172A]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label
                          htmlFor={`${item.itemId}-seconds`}
                          className="block text-sm font-semibold text-[#334155]"
                        >
                          Segundos
                        </label>
                        <input
                          id={`${item.itemId}-seconds`}
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={59}
                          step={1}
                          value={targetSeconds}
                          onChange={(e) => {
                            const seconds = Math.max(0, Math.min(59, Math.floor(Number(e.target.value) || 0)));
                            updateItem(item.itemId, { targetReps: `${targetMinutes * 60 + seconds} seg` });
                            setErrorMsg(null);
                          }}
                          className="min-h-[44px] w-full rounded-xl border border-[#B7C6D2] bg-white px-3 text-base font-medium tabular-nums text-[#0F172A]"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <label
                        htmlFor={`${item.itemId}-reps`}
                        className="block text-sm font-semibold text-[#334155]"
                      >
                        Quantidade de repetições
                      </label>
                      <input
                        id={`${item.itemId}-reps`}
                        type="text"
                        value={item.targetReps}
                        onChange={(e) => {
                          updateItem(item.itemId, { targetReps: e.target.value });
                          setErrorMsg(null);
                        }}
                        placeholder="Ex.: 10 ou 10–12"
                        className="min-h-[44px] w-full rounded-xl border border-[#B7C6D2] bg-white px-3 text-base font-medium text-[#0F172A]"
                      />
                    </div>
                  )}
                </fieldset>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="space-y-1">
                    <label
                      htmlFor={`${item.itemId}-sets`}
                      className="block text-sm font-bold text-[#334155]"
                    >
                      Séries
                    </label>
                    <input
                      id={`${item.itemId}-sets`}
                      type="number"
                      min={1}
                      max={10}
                      value={item.targetSets}
                      onChange={(e) =>
                        updateItem(item.itemId, {
                          targetSets: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="min-h-[44px] w-full rounded-xl border border-[#B7C6D2] bg-white px-3 text-base font-medium tabular-nums text-[#0F172A]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor={`${item.itemId}-weight`}
                      className="block text-sm font-bold text-[#334155]"
                    >
                      Carga (kg)
                    </label>
                    <input
                      id={`${item.itemId}-weight`}
                      type="number"
                      step="0.5"
                      min={0}
                      value={item.suggestedWeightKg ?? ''}
                      onChange={(e) =>
                        updateItem(item.itemId, {
                          suggestedWeightKg:
                            e.target.value === ''
                              ? null
                              : Math.max(0, Number(e.target.value)),
                        })
                      }
                      placeholder="Livre"
                      className="min-h-[44px] w-full rounded-xl border border-[#B7C6D2] bg-white px-3 text-base font-medium tabular-nums text-[#0F172A]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor={`${item.itemId}-rest`}
                      className="block text-sm font-bold text-[#334155]"
                    >
                      Descanso (segundos)
                    </label>
                    <input
                      id={`${item.itemId}-rest`}
                      type="number"
                      step={15}
                      min={0}
                      max={300}
                      value={item.restSeconds}
                      onChange={(e) =>
                        updateItem(item.itemId, {
                          restSeconds: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="min-h-[44px] w-full rounded-xl border border-[#B7C6D2] bg-white px-3 text-base font-medium tabular-nums text-[#0F172A]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor={`${item.itemId}-note`}
                    className="block text-sm font-bold text-[#334155]"
                  >
                    Nota específica para {athleteId === 'pai' ? 'o Pai' : 'a Mãe'} (opcional)
                  </label>
                  <input
                    id={`${item.itemId}-note`}
                    type="text"
                    value={item.coachNote ?? ''}
                    onChange={(e) =>
                      updateItem(item.itemId, { coachNote: e.target.value })
                    }
                    placeholder="Ex.: Não dobrar demais o joelho esquerdo"
                    className="min-h-[44px] w-full rounded-xl border border-[#B7C6D2] bg-white px-3 text-base text-[#0F172A]"
                  />
                </div>
              </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* Exercise library picker with search & group filter */}
      <section className="space-y-4 rounded-2xl border border-[#D7E3EC] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <h2 className="text-xl font-semibold text-[#0F172A]">
          Adicionar exercícios da biblioteca
        </h2>

        <search className="space-y-3">
          <div className="relative">
            <label htmlFor={`${formId}-picker-search`} className="sr-only">
              Buscar exercício para adicionar
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#334155]"
              aria-hidden="true"
            />
            <input
              id={`${formId}-picker-search`}
              type="search"
              value={pickerQuery}
              onChange={(e) => setPickerQuery(e.target.value)}
              placeholder="Buscar exercício pelo nome..."
              className="min-h-[48px] w-full rounded-xl border border-[#B7C6D2] bg-[#FBFCFD] pr-4 pl-11 text-base font-medium text-[#0F172A]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(['Todos', ...MUSCLE_GROUPS] as const).map((group) => {
              const selected = pickerGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setPickerGroup(group)}
                  className={`min-h-[40px] rounded-full border px-3.5 text-sm font-medium ${
                    selected
                      ? `${theme.softBg} ${theme.softText} border-[#D7E3EC]`
                      : 'border-[#D7E3EC] bg-white text-[#334155] hover:bg-[#F1F5F9]'
                  }`}
                >
                  {group}
                </button>
              );
            })}
          </div>
        </search>

        <ul className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
          {filteredExercises.map((ex) => (
            <li
              key={ex.id}
              className="flex min-w-0 items-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3"
            >
              <div className="w-24 shrink-0">
                <ExerciseMedia src={ex.mediaUrl} alt={ex.name} compact />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-bold text-[#0F172A]">
                  {ex.name}
                </p>
                <p className="text-sm font-medium text-[#334155]">
                  {ex.muscleGroup} • descanso {formatRestDuration(ex.defaultRestSeconds)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => addExercise(ex)}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border border-[#C4DDCD] bg-[#E6F4EA] px-3.5 text-sm font-semibold text-[#2C633F] hover:bg-[#D8EBDD]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Adicionar
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[54px] rounded-xl border border-[#D7E3EC] bg-white px-6 text-base font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-xl bg-[#2C633F] px-8 text-base font-semibold text-white hover:bg-[#214D30]"
        >
          <Save className="h-5 w-5" aria-hidden="true" />
          Salvar Treino
        </button>
      </div>
    </form>
  );
}
