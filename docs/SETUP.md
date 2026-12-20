# SETUP.md — Como Rodar em Outro Computador e Publicar Grátis

Este guia foi escrito de forma direta e sem jargões para que **você** (ou qualquer IA ajudando você) consiga colocar o **Birl** para funcionar em qualquer computador (Mac, Windows ou Linux) mantendo **custo zero**.

---

## 1. O que instalar no computador (apenas uma vez)

Você só precisa de **2 programas gratuitos**:
1. **Node.js (versão LTS — ex.: 20 ou 22)**: baixe em [nodejs.org](https://nodejs.org/).
   - Para conferir se deu certo, abra o terminal e digite `node -v`.
2. **Git** (se for sincronizar pelo GitHub entre computadores): baixe em [git-scm.com](https://git-scm.com/). *(Se a pasta já estiver no seu Google Drive, nem precisa do Git inicialmente, mas o GitHub é muito recomendado como backup.)*

> **Não precisa instalar** Android Studio, Java, Xcode nem emulador!

---

## 2. Como criar a conta e o projeto no Firebase (100% Grátis, SEM Cartão)

Faça isso apenas **uma vez** na sua conta do Google:

1. Acesse [console.firebase.google.com](https://console.firebase.google.com/) e entre com seu Gmail.
2. Clique em **"Criar um projeto"** (ex.: nome `birl-treinos`).
   - Pode desativar o Google Analytics (não precisamos e deixa mais simples).
   - **Confira que o plano está em `Spark (Sem custo)`**. **NUNCA** precisa fazer upgrade para o plano Blaze nem colocar cartão de crédito.
3. **Ative o Banco de Dados (Firestore):**
   - No menu esquerdo: **Criação → Firestore Database → Criar banco de dados**.
   - Escolha a localização mais próxima (ex.: `southamerica-east1` — São Paulo).
   - Inicie no modo produção (depois publicaremos as regras prontas da pasta `firebase/`).
4. **Ative o Login apenas para você (Authentication):**
   - No menu esquerdo: **Criação → Authentication → Vamos começar**.
   - Em **Provedores de login**, ative **E-mail/senha**.
   - Na aba **Usuários**, clique em **Adicionar usuário** e cadastre o **seu e-mail e sua senha** (será o único login do `/admin`).
5. **Pegue as chaves do app Web:**
   - Clique na engrenagem ⚙️ ao lado de "Visão geral do projeto" → **Configurações do projeto**.
   - Role até **Seus aplicativos** → clique no ícone Web (`</>`), dê o nome `birl-web` e clique em **Registrar app**.
   - O Firebase vai mostrar um bloco com `apiKey`, `authDomain`, `projectId`, `messagingSenderId` e `appId`.

> ⚠️ **Atenção:** **NÃO ative o "Storage"** no menu do Firebase, pois ele pede cartão de crédito (plano Blaze). Usamos apenas **Firestore**, **Authentication** e **Hosting**.

---

## 3. Como configurar este projeto em qualquer computador

1. Abra a pasta `birl/` no terminal (ou no seu editor com IA).
2. Copie o arquivo `.env.example` e renomeie a cópia para `.env`.
3. Abra o `.env` e cole os valores do Firebase que você copiou no passo anterior.
4. Instale as dependências e rode o projeto *(disponível a partir da Fase 2)*:
   ```bash
   npm install
   npm run dev
   ```
5. Abra no navegador o endereço mostrado (geralmente `http://localhost:5173`):
   - `http://localhost:5173/admin` → Seu painel
   - `http://localhost:5173/pai` → Tela do seu pai
   - `http://localhost:5173/mae` → Tela da sua mãe

---

## 4. Como publicar o site de teste no GitHub Pages

O repositório já tem um fluxo que compila e publica o PWA quando há uma atualização na branch `main`.

1. No GitHub, abra o repositório `souugui/birl` e entre em **Settings → Pages**.
2. Em **Build and deployment → Source**, escolha **GitHub Actions**.
3. Aguarde o fluxo **Publicar no GitHub Pages** terminar em **Actions**.
4. Abra <https://souugui.github.io/birl/>.

Esta versão serve para testar a tela. Os dados ficam salvos em cada navegador e ainda não são compartilhados entre o painel e os celulares; isso depende da conexão com o Firebase Spark.

## 5. Como colocar no ar na internet (Firebase Hosting — Grátis)

Quando quiser publicar (ou atualizar o site/app dos seus pais):

1. Na primeira vez naquele computador, faça login na sua conta Google no terminal:
   ```bash
   npx firebase-tools login
   ```
2. Gere a versão final e publique:
   ```bash
   npm run build
   npx firebase-tools deploy
   ```
3. Ao terminar, o terminal mostra o link oficial do seu app (ex.: `https://birl-treinos.web.app`).

---

## 6. Como instalar nos celulares Android dos seus pais (1 vez só!)

### No celular do seu Pai:
1. Abra o **Google Chrome** e acesse `https://seu-projeto.web.app/pai`.
2. Toque nos **3 pontinhos (⋮)** no canto superior direito do Chrome.
3. Toque em **"Adicionar à tela inicial"** → **"Instalar aplicativo"**.
4. Pronto! O ícone **"Treino do Pai"** aparece na tela inicial dele e abre em tela cheia.

### No celular da sua Mãe:
1. Abra o **Google Chrome** e acesse `https://seu-projeto.web.app/mae`.
2. Toque nos **3 pontinhos (⋮)** → **"Adicionar à tela inicial"** → **"Instalar aplicativo"**.
3. Pronto! O ícone **"Treino da Mãe"** aparece na tela inicial dela.

> Toda vez que você rodar `npm run build` + `deploy` no futuro para melhorar o app, os celulares deles atualizam automaticamente ao abrir o ícone!

---

## 7. Como adicionar mídias de exercícios (opcional, sem cartão)

Você pode adicionar GIFs, imagens e vídeos MP4/WebM:
1. **Link direto:** Cole no painel `/admin` uma URL direta de GIF, imagem ou vídeo. O vídeo aparece como demonstração sem som e em repetição; ao ampliar, ficam disponíveis os controles do próprio vídeo.
2. **Arquivo próprio na pasta do projeto:** Coloque arquivos otimizados (`.webp` ou `.gif`, de preferência menores que 1 MB) dentro de `public/exercises/` (ex.: `public/exercises/rosca-biceps.webp`), publique o site e use `/exercises/rosca-biceps.webp` no painel `/admin`.

Vídeos hospedados em outros sites precisam de internet para carregar e não ficam salvos dentro do app. A hospedagem de imagens e vídeos locais pelo Firebase Hosting permanece dentro do plano gratuito Spark; não use Firebase Storage.
