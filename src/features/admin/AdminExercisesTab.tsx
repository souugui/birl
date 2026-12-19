import { useId, useMemo, useState } from 'react';
import { Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import {
  MUSCLE_GROUPS,
  type Exercise,
  type MuscleGroup,
} from '../../types';
import { generateId, useBirlStore } from '../../lib/store';
import { formatRestDuration } from '../../lib/formatWorkout';
import { ExerciseMedia } from '../../components/ExerciseMedia';
import { ModalDialog } from '../../components/ModalDialog';

export function AdminExercisesTab() {
  const { exercises, upsertExercise, deleteExercise } = useBirlStore();
  const formId = useId();

  // Search & filter state
  const [query, setQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<MuscleGroup | 'Todos'>(
    'Todos',
  );

  // Modal form state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup>('Pernas');
  const [mediaUrl, setMediaUrl] = useState('');
  const [cuesText, setCuesText] = useState('');
  const [defaultRestSeconds, setDefaultRestSeconds] = useState(60);

  const [exerciseToDelete, setExerciseToDelete] = useState<Exercise | null>(
    null,
  );
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((ex) => {
      const matchGroup =
        selectedGroup === 'Todos' || ex.muscleGroup === selectedGroup;
      const matchQuery =
        !q ||
        ex.name.toLowerCase().includes(q) ||
        ex.muscleGroup.toLowerCase().includes(q) ||
        ex.cues.some((c) => c.toLowerCase().includes(q));
      return matchGroup && matchQuery;
    });
  }, [exercises, query, selectedGroup]);

  const openCreateModal = () => {
    setEditingId(null);
    setName('');
    setMuscleGroup('Pernas');
    setMediaUrl('');
    setCuesText('');
    setDefaultRestSeconds(60);
    setModalOpen(true);
  };

  const openEditModal = (ex: Exercise) => {
    setEditingId(ex.id);
    setName(ex.name);
    setMuscleGroup(ex.muscleGroup);
    setMediaUrl(ex.mediaUrl ?? '');
    setCuesText(ex.cues.join('\n'));
    setDefaultRestSeconds(ex.defaultRestSeconds);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const now = new Date().toISOString();
    const existing = editingId
      ? exercises.find((ex) => ex.id === editingId)
      : null;

    const trimmedUrl = mediaUrl.trim();
    const mediaPath = trimmedUrl.split(/[?#]/, 1)[0].toLowerCase();
    const mediaType = !trimmedUrl
      ? undefined
      : mediaPath.endsWith('.mp4') || mediaPath.endsWith('.webm')
        ? 'video'
        : mediaPath.endsWith('.gif')
          ? 'gif'
          : mediaPath.endsWith('.webp')
            ? 'webp'
            : 'image';

    upsertExercise({
      id: editingId ?? generateId('ex'),
      name: name.trim(),
      muscleGroup,
      mediaUrl: trimmedUrl || undefined,
      mediaType,
      cues: cuesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 3),
      defaultRestSeconds: Math.max(0, Number(defaultRestSeconds) || 60),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    });

    setModalOpen(false);
    showToast(
      editingId ? 'Exercício atualizado!' : 'Novo exercício adicionado!',
    );
  };

  const hasActiveFilter = query.trim() !== '' || selectedGroup !== 'Todos';

  return (
    <div className="space-y-5">
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[#C4DDCD] bg-[#E6F4EA] px-4 py-3 text-base font-medium text-[#2C633F]"
        >
          ✓ {toast}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#0F172A]">
            Biblioteca de Exercícios
          </h2>
          <p className="text-base font-medium text-[#334155]">
            Cadastre exercícios com link de GIF, imagem ou vídeo, ou arquivo em{' '}
            <code className="rounded bg-white px-1.5 py-0.5 text-sm font-medium">
              public/exercises/
            </code>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-[52px] items-center gap-2 rounded-xl bg-[#2C633F] px-5 text-base font-semibold text-white hover:bg-[#214D30]"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          Novo Exercício
        </button>
      </div>

      {/* Dedicated Search & Muscle Group Filters */}
      <search className="space-y-4 rounded-2xl border border-[#D7E3EC] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor={`${formId}-search`} className="sr-only">
              Buscar exercício por nome ou dica
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#334155]"
              aria-hidden="true"
            />
            <input
              id={`${formId}-search`}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nome do exercício, grupo ou dica..."
              className="min-h-[48px] w-full rounded-xl border border-[#B7C6D2] bg-[#FBFCFD] pr-4 pl-11 text-base font-medium text-[#0F172A]"
            />
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedGroup('Todos');
              }}
              className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-[#D7E3EC] bg-[#F8FAFC] px-4 text-sm font-medium text-[#0F172A] hover:bg-[#EDF2F6]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Limpar filtros
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['Todos', ...MUSCLE_GROUPS] as const).map((group) => {
            const active = selectedGroup === group;
            return (
              <button
                key={group}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedGroup(group)}
                className={`min-h-[42px] rounded-full border px-4 text-sm font-medium transition-colors ${
                  active
                    ? 'border-[#BCC9EE] bg-[#E8EEFC] text-[#19297C]'
                    : 'border-[#D7E3EC] bg-white text-[#334155] hover:bg-[#F1F5F9]'
                }`}
              >
                {group}
              </button>
            );
          })}
        </div>

        <p aria-live="polite" className="text-sm font-medium text-[#334155]">
          Mostrando {filtered.length} de {exercises.length} exercícios
        </p>
      </search>

      {/* Results list */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#D7E3EC] bg-white p-8 text-center">
          <p className="text-xl font-bold text-[#0F172A]">
            Nenhum exercício encontrado com esse filtro
          </p>
          <p className="mt-1 text-base text-[#334155]">
            Tente outro termo ou clique em &ldquo;Limpar filtros&rdquo;.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filtered.map((ex) => (
            <li
              key={ex.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#D7E3EC] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
            >
              <div className="flex items-start gap-3.5">
                <ExerciseMedia src={ex.mediaUrl} alt={ex.name} compact />
                <div className="min-w-0 flex-1 space-y-1">
                  <span className="inline-block rounded-full bg-[#E8EEFC] px-2.5 py-0.5 text-xs font-medium text-[#19297C]">
                    {ex.muscleGroup}
                  </span>
                  <h3 className="text-lg font-semibold leading-snug text-[#0F172A]">
                    {ex.name}
                  </h3>
                  <p className="text-sm font-medium text-[#334155]">
                    Descanso padrão: {formatRestDuration(ex.defaultRestSeconds)}
                  </p>
                </div>
              </div>

              {ex.cues.length > 0 && (
                <ul className="list-disc space-y-1 pl-5 text-sm font-medium text-[#334155]">
                  {ex.cues.map((cue, i) => (
                    <li key={i}>{cue}</li>
                  ))}
                </ul>
              )}

              <div className="flex items-center gap-2 border-t border-[#E2E8F0] pt-3">
                <button
                  type="button"
                  onClick={() => openEditModal(ex)}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D7E3EC] bg-[#F8FAFC] px-3 text-sm font-semibold text-[#0F172A] hover:bg-[#EDF2F6]"
                >
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => setExerciseToDelete(ex)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold text-[#9C0D38] hover:bg-[#FCE7EE]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Excluir
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Create / Edit modal */}
      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Editar Exercício' : 'Novo Exercício'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1">
            <label
              htmlFor={`${formId}-name`}
              className="block text-base font-bold text-[#0F172A]"
            >
              Nome do exercício *
            </label>
            <input
              id={`${formId}-name`}
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Supino Reto com Halteres"
              className="min-h-[48px] w-full rounded-xl border border-[#B7C6D2] bg-[#FBFCFD] px-3.5 text-base font-medium text-[#0F172A]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor={`${formId}-group`}
                className="block text-base font-bold text-[#0F172A]"
              >
                Grupo muscular
              </label>
              <select
                id={`${formId}-group`}
                value={muscleGroup}
                onChange={(e) => setMuscleGroup(e.target.value as MuscleGroup)}
                className="min-h-[48px] w-full rounded-xl border border-[#B7C6D2] bg-[#FBFCFD] px-3 text-base font-medium text-[#0F172A]"
              >
                {MUSCLE_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`${formId}-rest`}
                className="block text-base font-bold text-[#0F172A]"
              >
                Descanso padrão (segundos)
              </label>
              <input
                id={`${formId}-rest`}
                type="number"
                min={0}
                max={300}
                step={15}
                value={defaultRestSeconds}
                onChange={(e) =>
                  setDefaultRestSeconds(Math.max(0, Number(e.target.value) || 0))
                }
                className="min-h-[48px] w-full rounded-xl border border-[#B7C6D2] bg-[#FBFCFD] px-3.5 text-base font-medium tabular-nums text-[#0F172A]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor={`${formId}-url`}
              className="block text-base font-bold text-[#0F172A]"
            >
              Link do GIF, imagem ou vídeo (opcional)
            </label>
            <input
              id={`${formId}-url`}
              type="text"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="https://... ou /exercises/meu-gif.webp"
              className="min-h-[48px] w-full rounded-xl border border-[#B7C6D2] bg-[#FBFCFD] px-3.5 text-base text-[#0F172A]"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor={`${formId}-cues`}
              className="block text-base font-bold text-[#0F172A]"
            >
              Dicas curtas de execução (1 por linha, até 3)
            </label>
            <textarea
              id={`${formId}-cues`}
              rows={3}
              value={cuesText}
              onChange={(e) => setCuesText(e.target.value)}
              placeholder={'Coluna apoiada no banco\nDesça devagar controlando o peso'}
              className="w-full rounded-xl border border-[#B7C6D2] bg-[#FBFCFD] p-3 text-base text-[#0F172A]"
            />
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[50px] rounded-xl border border-[#D7E3EC] bg-white px-5 text-base font-semibold text-[#0F172A]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[50px] rounded-xl bg-[#2C633F] px-6 text-base font-semibold text-white hover:bg-[#214D30]"
            >
              Salvar Exercício
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Delete confirmation */}
      <ModalDialog
        open={exerciseToDelete !== null}
        onClose={() => setExerciseToDelete(null)}
        title="Excluir exercício da biblioteca?"
      >
        <p className="text-base font-medium text-[#334155]">
          Deseja remover <strong>{exerciseToDelete?.name}</strong>? Treinos que
          já foram salvos continuam com o exercício funcionando.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            autoFocus
            onClick={() => setExerciseToDelete(null)}
            className="min-h-[50px] rounded-xl border border-[#D7E3EC] bg-white px-5 text-base font-semibold text-[#0F172A]"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              if (exerciseToDelete) deleteExercise(exerciseToDelete.id);
              setExerciseToDelete(null);
              showToast('Exercício removido.');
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
