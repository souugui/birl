# AGENTS.md — Guia Mestre para Modelos de IA

> **Leia este arquivo antes de fazer qualquer alteração neste repositório.**
> Em seguida, leia [`docs/STATUS.md`](docs/STATUS.md) para saber exatamente em que etapa o projeto está.

## 1. Sobre o Projeto ("Birl")
Aplicativo pessoal de treinos feito para os pais do dono do projeto:
- **Painel Admin (`/admin`)**: Interface web limpa onde o responsável monta vários treinos por pai (separados em **Ativos no celular** e **Guardados / Backup**), edita a mensagem completa de saudação, gerencia a biblioteca de exercícios (com busca, filtro por grupo muscular e GIFs) e acompanha o histórico (incluindo player de recados em áudio). Protegido por login (Firebase Auth na Fase 3).
- **App do Pai (`/pai`)** e **App da Mãe (`/mae`)**: Aplicativo web instalável (**PWA**) no Android via Chrome ("Instalar aplicativo"), cada um com ícone, nome e cor próprios na tela inicial, abrindo em tela cheia e **sem tela de login** para os pais.
- **Inspiração de UX**: Fluxo de treino prescrito estilo **Ganbaru Method** + clareza minimalista de **Strong/Hevy**, adaptado com **letras grandes e alta acessibilidade**, navegação simples (`← Anterior` / `Próximo →`, sem botão `Lista` no topo) e **recado de áudio opcional (até 45s)** ao concluir o treino.

## 2. Stack Definida (NÃO trocar sem autorização explícita)
- **Frontend + PWA**: React + Vite + TypeScript + Tailwind CSS + `vite-plugin-pwa`
- **Backend / Banco / Auth / Hospedagem**: **Firebase Spark (Plano 100% Gratuito, SEM cartão de crédito)**
  - **Firestore**: banco de dados (treinos, exercícios, séries registradas, histórico) + persistência offline nativa.
  - **Firebase Auth**: login exclusivo do administrador (`/admin`).
  - **Firebase Hosting**: hospedagem gratuita do site/PWA e de GIFs/WebPs estáticos em `public/exercises/`.

## 3. Regras Invioláveis (Guardrails)
1. **Custo Zero Garantido (Sem Cartão)**:
   - **NUNCA** habilitar ou sugerir recursos que exijam o plano pago Blaze do Firebase (especialmente **Firebase Cloud Storage** ou **Cloud Functions**).
   - Mídias de exercícios (GIFs/WebPs/imagens) devem usar **URLs externas** (ex.: bases abertas como Free Exercise DB) ou arquivos otimizados em `public/exercises/` (servidos gratuitamente pelo Firebase Hosting).
   - Recados de áudio opcionais dos pais (até **45s**, WebM/Opus ~20 kbps) devem ser salvos em Base64 na coleção separada `sessionAudios/{sessionId}` no próprio Firestore (sem Cloud Storage).
2. **Sem APK**:
   - Não criar projetos Android nativos, React Native ou Flutter sem pedido expresso. A entrega mobile é **100% PWA**.
3. **Paleta Oficial (Validada WCAG) e Acessibilidade Obrigatória (`/pai` e `/mae`)**:
   - Fundo geral: **Alice Blue (`#DDF0FF`)** com cards brancos (`#FFFFFF`).
   - Tema Pai: **True Cobalt (`#19297C`)** com texto branco.
   - Tema Mãe: **Sweet Salmon (`#FE938C`)** **sempre com texto escuro `#3D0D0B`** (nunca branco sobre `#FE938C`!) e **Deep Salmon (`#B53830`)** para textos/bordas sobre fundo claro.
   - Semânticas: **Hunter Green (`#2C633F`)** para positivas/sucesso e **Dark Amaranth (`#9C0D38`)** para negativas/destrutivas.
   - Fonte mínima do corpo: **18px** (`text-lg`); títulos: **24px–28px** (`text-2xl` / `text-3xl`).
   - Alvos de toque mínimos: **52px de altura** (`min-h-[52px]`).
   - Zero jargão técnico, zero menus escondidos, zero gráficos complexos.
   - Evitar digitação tediosa: botões grandes `-` / `+` (1 em 1 kg) + teclado numérico próprio ampliado ao tocar no número.
4. **Fonte Única da Verdade para Dados**:
   - Toda alteração em campos do Firestore **deve** atualizar simultaneamente `docs/DATA_MODEL.md` e `src/types/`.
5. **Segurança e Segredos**:
   - Nunca commitar `.env` real ou credenciais privadas. Manter `.env.example` sempre atualizado.
6. **Idioma**:
   - Interface do usuário (UI) e documentação em **Português do Brasil (pt-BR)**.
   - Código (variáveis, tipos, funções, nomes de arquivos) em **Inglês**.

## 4. Mapa de Pastas e Documentação
- `docs/STATUS.md` — Estado atual, tarefas concluídas e próximos passos (**atualize sempre ao finalizar uma entrega**).
- `docs/ARCHITECTURE.md` — Arquitetura do PWA dual (`/pai`, `/mae`, `/admin`), modo offline e fluxo com Firebase.
- `docs/DATA_MODEL.md` — Esquema completo das coleções do Firestore e regras de acesso.
- `docs/DESIGN_SYSTEM.md` — Paleta, tipografia, espaçamentos e anatomia das telas.
- `docs/USER_JOURNEY.md` — Jornada completa do Admin (`/admin`) e dos Pais (`/pai`, `/mae`) e casos de borda.
- `docs/SETUP.md` — Como instalar, rodar em outro computador e publicar no Firebase.
- `docs/adr/` — Decisões arquiteturais registradas (leia antes de propor grandes refatorações).
- `src/` — Código-fonte da aplicação React + Vite + TypeScript.
- `public/manifests/` — Manifests PWA individuais para Pai e Mãe.
- `public/exercises/` — GIFs/WebPs estáticos opcionais de exercícios.
- `firebase/` — Regras de segurança (`firestore.rules`) e índices (`firestore.indexes.json`).

## 5. Comandos Padrão
```bash
npm install          # Instala dependências
npm run dev          # Roda localmente em http://localhost:5173
npm run typecheck    # Verifica tipos TypeScript (tsc --noEmit)
npm run build        # Gera build de produção + Service Worker PWA
npm run preview      # Pré-visualiza o build de produção localmente
```
*(Na Fase 3, após configurar Firebase Hosting, adicionar script `deploy`: `npx firebase-tools deploy`.)*

## 6. Protocolo de Trabalho para IAs
1. Ao iniciar uma sessão, leia `AGENTS.md` e `docs/STATUS.md`.
2. Antes de alterar banco ou visual, consulte `docs/DATA_MODEL.md` e `docs/DESIGN_SYSTEM.md`.
3. Prefira soluções simples, diretas e fáceis de manter — o dono do projeto é iniciante em programação. Explique passos manuais (como criar conta no Firebase) em linguagem simples, sem jargões desnecessários.
4. Ao terminar uma etapa, rode `npm run typecheck` e `npm run build` (quando o app já estiver inicializado) e atualize `docs/STATUS.md`.
