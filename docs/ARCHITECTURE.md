# ARCHITECTURE.md — Arquitetura do Projeto Birl

Este documento explica como todas as partes do **Birl** funcionam juntas, como um único site gera **dois aplicativos independentes no Android** (Pai e Mãe) e como tudo opera **100% grátis** e com **suporte offline**.

---

## 1. Visão Geral do Sistema

```mermaid
flowchart LR
    Admin["Você no PC ou Celular\n(/admin — com login)"]
    Pai["Celular do Pai\n(PWA instalado em /pai)"]
    Mae["Celular da Mãe\n(PWA instalado em /mae)"]

    subgraph Firebase["Firebase Spark (100% Gratuito, Sem Cartão)"]
        Hosting["Firebase Hosting\n(Site + PWA + GIFs estáticos)"]
        Auth["Firebase Auth\n(Login apenas do Admin)"]
        Firestore["Cloud Firestore\n(Treinos, Exercícios, Histórico)"]
    end

    ExternalGifs["Bases Abertas de GIFs\n(ex.: Free Exercise DB)"]

    Admin -->|"Monta treinos e vê histórico"| Hosting
    Admin -->|"Autenticação"| Auth
    Admin <-->|"Leitura / Escrita"| Firestore

    Pai -->|"Abre app em tela cheia"| Hosting
    Pai <-->|"Treinos + Cache Offline"| Firestore
    Pai -.->|"Carrega GIFs (com cache)"| ExternalGifs

    Mae -->|"Abre app em tela cheia"| Hosting
    Mae <-->|"Treinos + Cache Offline"| Firestore
    Mae -.->|"Carrega GIFs (com cache)"| ExternalGifs
```

---

## 2. Uma Única Base de Código, 3 Experiências

Em vez de manter um site separado e dois aplicativos Android (APKs) separados, o Birl é uma **única aplicação web React + Vite + TypeScript** dividida em 3 rotas principais:

| Rota | Quem usa | Autenticação | Experiência |
| :--- | :--- | :--- | :--- |
| `/admin` | Você (responsável) | **Sim** (Firebase Auth — e-mail e senha) | Painel web limpo para cadastrar exercícios, montar treinos do Pai e da Mãe e acompanhar histórico |
| `/pai` | Seu pai | **Não** (acesso direto pelo app instalado) | PWA instalável com ícone **"Treino do Pai"**, tema Azul Cobalto (`#19297C`) sobre Alice Blue (`#DDF0FF`), letras grandes, só exibe os treinos do Pai |
| `/mae` | Sua mãe | **Não** (acesso direto pelo app instalado) | PWA instalável com ícone **"Treino da Mãe"**, tema Salmão (`#FE938C`) sobre Alice Blue (`#DDF0FF`), letras grandes, só exibe os treinos da Mãe |

### Como funcionam os 2 ícones separados no Android (Dual PWA Manifest)
No Android, o Chrome lê a tag `<link rel="manifest" href="...">` da página aberta para saber qual nome, ícone, cor e endereço inicial (`start_url`) o aplicativo instalado terá:
- Ambos usam a marca de **bengala quebrada**, com fundo azul para o Pai e salmão para a Mãe. Cada manifest aponta para SVG e PNGs de 192px e 512px.
- Ao acessar `/pai` (ou `/pai.html` servido pelo Firebase Hosting), a página aponta para `public/manifests/pai.webmanifest`:
  - `name`: `"Treino do Pai"`
  - `short_name`: `"Treino Pai"`
  - `start_url`: `"/pai"`
  - `scope`: `"/pai"`
  - `display`: `"standalone"` (abre em tela cheia, sem barra do navegador)
- Ao acessar `/mae` (ou `/mae.html`), a página aponta para `public/manifests/mae.webmanifest`:
  - `name`: `"Treino da Mãe"`
  - `short_name`: `"Treino Mãe"`
  - `start_url`: `"/mae"`
  - `scope`: `"/mae"`
  - `display`: `"standalone"`

> **Detalhe técnico importante (para IAs):** Para que o Chrome no Android sempre reconheça os dois manifests sem depender da execução do JavaScript, o build do Vite deve gerar **entry points HTML distintos** (ou rewrites no `firebase.json` apontando `/pai` → `pai.html` e `/mae` → `mae.html`, enquanto `/admin` usa `index.html`). Todos carregam o mesmo bundle React, mudando apenas o `<link rel="manifest">`, `<title>` e ícone da aba.

---

## 3. Estratégia Offline (Academia com Sinal Ruim)

Academias frequentemente têm Wi-Fi instável ou sinal fraco. O Birl usa duas camadas complementares de funcionamento offline:

1. **Dados dos Treinos e Séries (Firestore Offline Persistence):**
   - Habilitamos persistência local nativa do Firestore (`persistentLocalCache`) no navegador.
   - Assim que o pai ou a mãe abre o app com internet, os treinos ficam gravados no celular.
   - Se a internet cair durante o treino, eles conseguem **marcar séries, alterar cargas e finalizar o treino normalmente**; o Firestore sincroniza automaticamente assim que a conexão voltar.
2. **Interface do App e GIFs (Service Worker via `vite-plugin-pwa`):**
   - Os arquivos do site (HTML, CSS, JS, ícones) são cacheados na instalação (estratégia *precache*).
   - GIFs/WebPs de exercícios (tanto de `public/exercises/` quanto URLs externas) usam estratégia **CacheFirst** com limite de expiração, evitando recarregar imagens toda semana e garantindo que o GIF funcione mesmo offline após o primeiro carregamento.

---

## 4. Timer de Descanso e Feedback no Celular

Para funcionar de forma confiável no navegador/PWA do Android:
- **Cálculo baseado em relógio real (`Date.now()` / timestamp de término):** Em vez de confiar apenas em `setInterval` (que o Android pode desacelerar se a tela apagar), guardamos `endTime = Date.now() + durationMs` e recalculamos o restante a cada tick e no evento `visibilitychange` (quando a tela acende de novo).
- **Manter tela acesa durante o treino (opcional):** Usar a **Screen Wake Lock API** (`navigator.wakeLock`) quando suportada pelo Chrome Android, para a tela não apagar no meio da série.
- **Som e Vibração:**
  - `navigator.vibrate([200, 100, 200])` ao zerar o cronômetro.
  - Bipe suave gerado com **Web Audio API** (não depende de arquivo MP3 externo e funciona offline).

---

## 5. Estratégia de Mídia (GIFs de Exercícios Sem Custo)

Como o Firebase Cloud Storage passou a exigir cartão de crédito (plano Blaze), **não usamos Firebase Storage**. As duas fontes aceitas são:
1. **URLs externas estáveis** (ex.: imagens/GIFs da base de domínio público *Free Exercise DB* ou URLs públicas confiáveis).
2. **Arquivos estáticos otimizados em `public/exercises/`** (preferencialmente `.webp` animado ou `.gif` leve, até ~1–2 MB por exercício), publicados junto com o site no **Firebase Hosting** (que oferece **10 GB gratuitos** no plano Spark sem cartão).

---

## 6. Segurança (Simples e Prática)

- **Escrita administrativa (`/admin`):** Somente o usuário autenticado no Firebase Auth (seu e-mail/UID de administrador) pode criar, editar ou apagar exercícios e treinos prescritos.
- **Acesso dos pais (`/pai` e `/mae`):**
  - Sem senha para evitar atrito de uso.
  - Podem **ler** seus treinos prescritos e exercícios, e **criar/atualizar** apenas seus próprios registros de sessão (`workoutSessions`).
  - **Segurança adicional opcional:** Se desejar evitar que alguém que adivinhe a URL acesse `/pai`, podemos usar um identificador não-óbvio no endereço (ex.: `/p/pai-7x9k`), configurável em `.env`, mantendo o mesmo fluxo sem senha.
- As regras concretas ficarão em `firebase/firestore.rules` (implementadas na Fase 2).

---

## 7. Estrutura de Pastas do Código

```text
src/
├── app/              # Roteamento (/admin, /pai, /mae) e provedores globais
├── features/
│   ├── admin/        # Painel do responsável: biblioteca de exercícios, editor de treino, histórico
│   ├── workout/      # Experiência dos pais: lista de treinos, execução, carga/reps, timer, GIF
│   └── history/      # Visualização simples de treinos concluídos e última carga usada
├── components/       # Botões grandes acessíveis, seletor -/+, barra de timer, modal de GIF
├── lib/              # Inicialização do Firebase, persistência offline, utilitários de áudio/vibração
└── types/            # Contratos TypeScript (espelho exato de docs/DATA_MODEL.md)
```
