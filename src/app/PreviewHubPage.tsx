import { Link } from 'react-router-dom';
import { Settings, User } from 'lucide-react';
import { BrokenCaneIcon } from '../components/BrokenCaneIcon';

export function PreviewHubPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#DDF0FF] px-4 py-12">
      <main className="w-full max-w-2xl space-y-8">
        <header className="space-y-3 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#19297C]">
            <BrokenCaneIcon className="h-10 w-10" />
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#0F172A]">
            Birl
          </h1>
          <p className="text-lg text-[#334155]">
            Escolha uma tela para testar. As mudanças feitas no painel aparecem
            nos apps do Pai e da Mãe.
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            to="/pai"
            className="flex flex-col justify-between gap-5 rounded-2xl border border-[#D7E3EC] bg-white p-6 transition-colors hover:border-[#19297C]"
          >
            <div className="space-y-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8EEFC] text-[#19297C]">
                <User className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-2xl font-semibold text-[#0F172A]">
                App do Pai
              </h2>
              <p className="text-base text-[#334155]">
                Veja os treinos e como funciona o app no celular dele.
              </p>
            </div>
            <span className="inline-flex min-h-[52px] items-center justify-center rounded-xl bg-[#E8EEFC] px-4 text-base font-semibold text-[#19297C]">
              Abrir app do Pai →
            </span>
          </Link>

          <Link
            to="/mae"
            className="flex flex-col justify-between gap-5 rounded-2xl border border-[#D7E3EC] bg-white p-6 transition-colors hover:border-[#B53830]"
          >
            <div className="space-y-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1F0] text-[#B53830]">
                <User className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-2xl font-semibold text-[#0F172A]">
                App da Mãe
              </h2>
              <p className="text-base text-[#334155]">
                Veja os treinos e como funciona o app no celular dela.
              </p>
            </div>
            <span className="inline-flex min-h-[52px] items-center justify-center rounded-xl bg-[#FFF1F0] px-4 text-base font-semibold text-[#B53830]">
              Abrir app da Mãe →
            </span>
          </Link>
        </div>

        <Link
          to="/admin"
          className="flex flex-col gap-4 rounded-2xl border border-[#D7E3EC] bg-white p-6 transition-colors hover:border-[#19297C] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569]">
              <Settings className="h-4 w-4" aria-hidden="true" />
              Seu Painel
            </span>
            <h2 className="text-2xl font-semibold text-[#0F172A]">
              Painel Admin
            </h2>
            <p className="text-base text-[#334155]">
              Organize treinos, exercícios e acompanhe o histórico.
            </p>
          </div>
          <span className="inline-flex min-h-[52px] shrink-0 items-center justify-center rounded-xl bg-[#E8EEFC] px-6 text-base font-semibold text-[#19297C]">
            Abrir painel →
          </span>
        </Link>
      </main>
    </div>
  );
}
