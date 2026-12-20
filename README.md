# Birl — App de Treino para Pais

Sistema simples, limpo e **100% gratuito** para montar treinos pela internet e enviar direto para o celular Android dos seus pais, com letras grandes, GIFs demonstrativos, registro de cargas/repetições e cronômetro de descanso automático.

## Como funciona na prática
- **Você (`/admin`)**: Acessa o painel web com sua senha, cadastra exercícios com GIFs, monta os treinos específicos do seu pai e da sua mãe e acompanha o histórico de cargas.
- **Seu Pai (`/pai`)**: Abre o link no Chrome do Android, toca em *"Instalar aplicativo"* e ganha o ícone **"Treino do Pai"** na tela inicial — abre em tela cheia, sem login e funciona mesmo se a internet da academia oscilar.
- **Sua Mãe (`/mae`)**: Mesmo processo no link dela → ícone **"Treino da Mãe"** com os treinos específicos dela.

## Stack (Custo Zero, Sem Cartão de Crédito)
- **App + Painel**: React + Vite + TypeScript + Tailwind CSS (PWA)
- **Banco de Dados + Login Admin + Site no ar**: Firebase Spark (Plano Gratuito)

## Documentação do Projeto
| Arquivo | Para que serve |
| :--- | :--- |
| [`AGENTS.md`](AGENTS.md) | Guia mestre para qualquer IA (Gemini, Claude, ChatGPT, Cursor) continuar o projeto |
| [`docs/STATUS.md`](docs/STATUS.md) | Onde o projeto parou, o que está pronto e próximos passos |
| [`docs/SETUP.md`](docs/SETUP.md) | Passo a passo simples para rodar em outro computador e publicar grátis |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Como o site, os 2 apps instaláveis e o Firebase conversam |
| [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md) | Como os treinos, exercícios e históricos são salvos no banco |
| [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) | Guia visual (letras grandes, contraste alto, layout limpo) |
| [`docs/adr/`](docs/adr/) | Por que escolhemos PWA, Firebase Spark e estratégia de GIFs |

## Versão de teste no GitHub Pages

O site de teste fica em <https://souugui.github.io/birl/>. Para ativar a publicação automática, no repositório abra **Settings → Pages** e escolha **GitHub Actions** em **Build and deployment**. Depois disso, cada envio à branch `main` gera e publica o site.

Esta versão ainda usa dados guardados no navegador de cada aparelho; as mudanças do painel não são compartilhadas entre celulares até a conexão com o Firebase Spark.

## Início Rápido (em outro computador)
Siga o guia completo em [`docs/SETUP.md`](docs/SETUP.md). Em resumo:
1. Instale o **Node.js (LTS)**.
2. Copie `.env.example` para `.env` e preencha com as chaves do seu projeto Firebase.
3. Rode `npm install` e depois `npm run dev`.
