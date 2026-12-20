import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Dumbbell,
  ExternalLink,
  History,
  RotateCcw,
} from 'lucide-react';
import type { AthleteId } from '../../types';
import { useBirlStore } from '../../lib/store';
import { BrokenCaneIcon } from '../../components/BrokenCaneIcon';
import { ModalDialog } from '../../components/ModalDialog';
import { AdminWorkoutsTab } from './AdminWorkoutsTab';
import { AdminExercisesTab } from './AdminExercisesTab';
import { AdminHistoryTab } from './AdminHistoryTab';

type AdminTab = 'workouts' | 'exercises' | 'history';

export function AdminPage() {
  const { resetDemoData } = useBirlStore();
  const [tab, setTab] = useState<AdminTab>('workouts');
  const [selectedAthlete, setSelectedAthlete] = useState<AthleteId>('pai');
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const isDad = selectedAthlete === 'pai';
  const isMotherContext = !isDad;

  return (
    <div
      className={`min-h-dvh pb-16 motion-safe:transition-colors motion-safe:duration-300 ${
        isMotherContext ? 'bg-[#FFF1F0]' : 'bg-[#DDF0FF]'
      }`}
    >
      <header className="bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#30343B] text-white transition-colors hover:bg-[#20252B]"
              aria-label="Voltar ao início do modo teste"
            >
              <BrokenCaneIcon className="h-9 w-9" />
            </Link>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-[#0F172A]">
                Painel Birl
              </h1>
              <p className="text-sm font-medium text-[#475569]">
                Modo de teste local
              </p>
            </div>
          </div>

          <div className="ml-auto flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              title="Restaurar dados de exemplo"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-[#475569] transition-colors hover:bg-[#F1F5F9]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Restaurar teste
            </button>
            <a
              href={`${import.meta.env.BASE_URL}pai`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D7E3EC] bg-white px-3.5 text-sm font-medium text-[#19297C] transition-colors hover:bg-[#E8EEFC]"
            >
              Ver app do Pai
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={`${import.meta.env.BASE_URL}mae`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D7E3EC] bg-white px-3.5 text-sm font-medium text-[#B53830] transition-colors hover:bg-[#FFF1F0]"
            >
              Ver app da Mãe
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mx-auto flex max-w-5xl flex-wrap items-end gap-x-4 gap-y-2 px-4 sm:px-6">
          <nav
            aria-label="Seções do painel administrativo"
            className="order-last flex w-full min-w-0 gap-1 sm:order-first sm:w-auto sm:flex-1"
          >
            {[
              { id: 'workouts' as const, label: 'Treinos', Icon: ClipboardList },
              { id: 'exercises' as const, label: 'Exercícios', Icon: Dumbbell },
              { id: 'history' as const, label: 'Histórico', Icon: History },
            ].map(({ id, label, Icon }) => {
              const isCurrent = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => setTab(id)}
                  className={`inline-flex min-h-[48px] items-center gap-1.5 whitespace-nowrap border px-1 text-sm font-semibold transition-colors min-[360px]:px-2 sm:gap-2 sm:px-4 sm:text-base ${
                    isCurrent
                      ? isMotherContext
                        ? 'relative z-10 -mb-px rounded-t-xl border-[#D7E3EC] border-b-0 bg-[#FFF1F0] text-[#B53830]'
                        : 'relative z-10 -mb-px rounded-t-xl border-[#D7E3EC] border-b-0 bg-[#DDF0FF] text-[#19297C]'
                      : 'rounded-xl border-transparent text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                  }`}
                >
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                  {label}
                </button>
              );
            })}
          </nav>

          <div role="group" aria-label="Selecionar perfil" className="order-first ml-auto flex w-full items-center justify-end gap-2 pb-1 sm:order-last sm:w-auto sm:pb-0">
            <span className={`text-base font-semibold ${isDad ? 'text-[#19297C]' : 'text-[#64748B]'}`}>
              Pai
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={!isDad}
              aria-label="Perfil da Mãe"
              onClick={() => setSelectedAthlete(isDad ? 'mae' : 'pai')}
              className="relative h-11 w-12 shrink-0"
            >
              <span
                className={`absolute inset-x-0 top-1/2 h-7 -translate-y-1/2 rounded-full motion-safe:transition-colors ${
                  isDad ? 'bg-[#19297C]' : 'bg-[#B53830]'
                }`}
                aria-hidden="true"
              />
              <span
                className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow-sm motion-safe:transition-all ${
                  isDad ? 'left-1' : 'left-6'
                }`}
                aria-hidden="true"
              />
            </button>
            <span className={`text-base font-semibold ${isDad ? 'text-[#64748B]' : 'text-[#B53830]'}`}>
              Mãe
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="border-t border-[#D7E3EC] px-3 py-6 sm:px-6">
          {tab === 'workouts' && <AdminWorkoutsTab athleteId={selectedAthlete} />}
          {tab === 'exercises' && <AdminExercisesTab />}
          {tab === 'history' && <AdminHistoryTab athleteId={selectedAthlete} />}
        </div>
      </main>

      <ModalDialog
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Restaurar dados de exemplo?"
      >
        <p className="text-base text-[#334155]">
          Isso volta os treinos, exercícios, saudações e histórico local para o
          estado inicial de teste.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            autoFocus
            onClick={() => setResetModalOpen(false)}
            className="min-h-[50px] rounded-xl border border-[#D7E3EC] bg-white px-5 text-base font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              setResetModalOpen(false);
            }}
            className="min-h-[50px] rounded-xl bg-[#9C0D38] px-5 text-base font-semibold text-white hover:bg-[#7D0A2C]"
          >
            Sim, restaurar
          </button>
        </div>
      </ModalDialog>
    </div>
  );
}
