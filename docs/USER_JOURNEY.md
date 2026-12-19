# USER_JOURNEY.md — Desenho da Jornada de Usuário

Este documento mapeia passo a passo todos os fluxos do **Birl** — tanto para **você (`/admin`)** quanto para **seu pai (`/pai`)** e **sua mãe (`/mae`)** — servindo como contrato de experiência antes da implementação das telas na Fase 2.

---

## 1. Mapa Visual da Jornada — Você (Painel `/admin`)

```mermaid
flowchart TD
    A["Acessa /admin no PC ou celular"] --> B{"Já está logado?"}
    B -- "Não" --> C["Tela de Login\nE-mail e senha do Admin"]
    C --> D["Painel Principal — 3 abas:\nTreinos | Exercícios | Histórico"]
    B -- "Sim" --> D

    D --> E["Aba Exercícios"]
    E --> E1["Buscar por nome ou filtrar\npor grupo muscular"]
    E1 --> E2["+ Novo Exercício\nNome, grupo, URL de GIF/imagem/vídeo,\naté 3 dicas e descanso padrão"]
    E2 --> E3["Salvar exercício\n(Hunter Green)"]

    D --> F["Aba Treinos"]
    F --> F1["Trocar perfil no switch:\nPai (fundo azul) ou Mãe (fundo salmão)\n+ Editar mensagem de saudação"]
    F1 --> F2["Gerenciar vários treinos:\nAtivos no celular deles (ex: 2)\ne Backup"]
    F2 --> F2A["Selecionar a aba de um treino ativo\ne ver seus exercícios abaixo"]
    F2A --> F3["+ Novo Treino ou Duplicar\nAdicionar exercícios e escolher\nrepetições ou tempo por série"]
    F3 --> F4["Ativar ou deixar como Backup\ne clicar em Salvar Treino"]
    F4 --> F5["Apenas os treinos Ativos aparecem\nno app do Pai ou da Mãe"]

    D --> G["Aba Histórico"]
    G --> G1["Escolher Pai ou Mãe"]
    G1 --> G2["Ver treinos concluídos,\ndata, duração, feedback,\nouvir recado de áudio (se houver)\ne ver cargas reais feitas"]
    G2 --> G3["Ajustar cargas ou ativar\npróximos treinos"]
```

### Detalhes de controle no `/admin`
- **Sem risco de editar a pessoa errada:** O switch no cabeçalho mostra **Pai** e **Mãe** ao lado das abas. Ele muda o fundo de **Alice Blue (`#DDF0FF`)** para **Salmon Soft (`#FFF1F0`)** ao trocar do Pai para a Mãe. A mensagem de saudação usa **True Cobalt (`#19297C`)** com letras brancas para o Pai ou **Sweet Salmon (`#FE938C`)** com letras escuras (`#3D0D0B`) para a Mãe.
- **Treinos fáceis de percorrer:** Em **Ativos no celular**, os nomes das abas ficam sempre em uma linha e a faixa rola horizontalmente se faltar espaço. O título selecionado ganha negrito, cor do perfil e sublinhado colorido, sem fundo diferente. Os botões de ação do treino ativo aparecem logo abaixo da aba selecionada, apenas com ícones e nomes acessíveis; cada exercício vem depois em seu próprio cartão, sem um cartão envolvendo o treino inteiro. Os treinos guardados ficam na seção **Backup**, com resumo curto, lista aberta por **Ver exercícios**, ícone monocromático e ações no rodapé.
- **Duplicação rápida:** Você pode duplicar um treino do mesmo perfil (ex.: "Treino A" → "Treino A v2") ou copiar um treino do Pai para a Mãe e ajustar apenas as cargas e notas.
- **Confirmação segura em ações destrutivas:** Excluir exercício ou arquivar/excluir treino sempre abre uma confirmação clara em **Dark Amaranth (`#9C0D38`)**.

---

## 2. Mapa Visual da Jornada — Seus Pais (`/pai` e `/mae`)

### 2.1. Dia 1 — Instalação Única (feita 1 vez por você no celular deles)

```mermaid
flowchart LR
    I1["Abrir /pai ou /mae\nno Chrome do Android"] --> I2["Tocar nos 3 pontinhos\nInstalar aplicativo"]
    I2 --> I3["Ícone de bengala quebrada na tela inicial:\nTreino do Pai (Azul Cobalto)\nou Treino da Mãe (Salmão)"]
    I3 --> I4["Nunca mais precisam\nde link ou senha"]
```

### 2.2. Dia a Dia na Academia (Fluxo Completo de Treino)

```mermaid
flowchart TD
    S0["Toca no ícone na tela inicial\nAbre em tela cheia sobre Alice Blue"] --> S1{"Tem treino pausado\nem andamento?"}
    S1 -- "Sim" --> S1A["Card de destaque no topo:\nContinuar treino em andamento"]
    S1 -- "Não" --> S2["Tela Inicial: Olá, Pai / Mãe!\nCards dos treinos ativos com título\ne recado opcional editado no Admin"]
    S1A --> S3
    S2 --> S2A["Toca em COMEÇAR TREINO\n(Azul Cobalto ou Salmão)"]
    S2A --> S3["Tela de Treino Ativo\nSair e tempo sem caixa, foto de Ajuda\ne progresso numerado dos exercícios"]

    S3 --> S4["Visualiza sobre fundo branco:\n- Imagem, GIF ou vídeo com moldura proporcional\n- Nome e meta abaixo da mídia\n- Avisos e dicas abaixo do nome\n- Última carga usada\nSéries em linhas compactas"]
    S4 --> H1["Se tiver dúvida, toca na foto\ndo filho no canto superior direito"]
    H1 --> H2["WhatsApp abre a conversa com mensagem\nque cita o exercício atual; pode escrever\na dúvida ou enviar um áudio"]
    H2 --> S4
    S4 --> S5["Se a meta é repetições: ajusta carga e repetições\ncom botões grandes - e + ou teclado ampliado"]
    S4 --> S5T["Se a meta é tempo: toca em Iniciar no cronômetro;\npode Pausar, Continuar ou Reiniciar"]
    S5 --> S6["Toca em CONCLUIR SÉRIE\n(Verde claro com letras Hunter Green\nnos dois perfis)"]
    S5T --> S6

    S6 --> S7["Série fica verde claro com ✓\nTimer de descanso inicia sozinho\nna barra fixa do rodapé"]
    S7 --> S8["Durante o descanso:\nBotões -15s | +15s | Pular\nAo zerar: vibração + bipe suave"]

    S8 --> S9{"Ainda há séries\nneste exercício?"}
    S9 -- "Sim" --> S5
    S9 -- "Não" --> S10{"Ainda há exercícios\nno treino?"}

    S10 -- "Sim" --> S11["Toca em Próximo Exercício →\n(ou usa ← Anterior / Próximo → em texto\nse o aparelho estiver ocupado)"]
    S11 --> S3

    S10 -- "Não (último feito)" --> S12["Toca em Finalizar Treino ✓"]
    S12 --> S13["Tela de Conclusão (Hunter Green)\nParabéns! Tempo total e séries feitas"]
    S13 --> S14["Opcionais:\n- Sensação: Leve | Bom | Pesado\n- Gravar recado em áudio (até 45s)"]
    S14 --> S15["Salva no histórico\n(ou na fila offline) e volta ao Início"]
```

---

## 3. Passo a Passo das Telas e Interações

### 3.1. App dos Pais (`/pai` e `/mae`)

| Tela | O que aparece | Ação principal do usuário | Cores aplicadas |
| :--- | :--- | :--- | :--- |
| **1. Início** | Saudação grande + cards dos treinos ativos com título, recado geral opcional (`notes`) editável no Admin (ex.: caminhada) e botão **COMEÇAR TREINO** + botão de histórico simples. Sem subtítulo, quantidade de exercícios, última realização ou duração estimada nos cards. | Tocar em **Começar Treino** | Fundo **Alice Blue (`#DDF0FF`)**, cards brancos, botão **True Cobalt (`#19297C`)** no Pai / **Sweet Salmon (`#FE938C` + `#3D0D0B`)** na Mãe |
| **2. Treino Ativo** | Cabeçalho claro com **Sair** em texto, tempo decorrido sem círculo, foto circular de 56px como **Ajuda** no canto superior direito e progresso numerado dos exercícios. A mídia (imagem, GIF ou MP4/WebM) tem moldura ajustada à proporção, com **Toque para ampliar** abaixo; vídeos tocam sem som e em repetição. Nome, meta e avisos vêm em seguida. Séries em linhas compactas com número e meta. Para repetições, controles grandes de carga e repetições; para tempo, cronômetro `mm:ss` com **Iniciar, Pausar/Continuar e Reiniciar**. Ao zerar, o cronômetro avisa e a série é concluída manualmente. Descanso de 60 segundos ou mais aparece por extenso. **Anterior** e **Próximo** são ações de texto sem caixa, exibidas apenas quando disponíveis. | Ajustar repetições ou iniciar o cronômetro; tocar em **✓ Concluir Série** após terminar; usar a foto para abrir o WhatsApp com mensagem pronta sobre o exercício em foco. Quando as séries atuais terminam, **Próximo Exercício** vira a ação destacada; **Finalizar treino** encerra a sessão. | Fundo branco (`#FFFFFF`); cabeçalho **Cobalt Soft (`#E8EEFC`)** no Pai / **Salmon Soft (`#FFF1F0`)** na Mãe, com texto escuro; série atual do Pai em **azul escuro (`#253A78`)** com texto branco; série atual da Mãe em **Sweet Salmon (`#FE938C`)** com texto e ícones **Salmon Ink (`#3D0D0B`)**; botão concluir nos dois perfis em **Green Soft (`#E6F4EA`)** com texto e ícone **Hunter Green (`#2C633F`)**; série concluída em `#E6F4EA` |
| **2a. Modal de demonstração ampliada** | GIF/imagem/vídeo em tamanho maior, com uma única borda ajustada à mídia, lista numerada das 1–3 dicas curtas e botão grande **Fechar**; vídeos usam os controles do aparelho | Ver o movimento com calma e fechar com 1 toque | Fundo branco limpo sobre overlay escuro |
| **2b. Barra de Descanso** | Fixa no rodapé com relógio gigante (`00:45`), barra visual e botões `-15s`, `+15s`, `Pular` | Descansar até o bipe/vibração ou pular | Fundo escuro de alto contraste (`#0F172A` com texto branco) para se destacar do restante da tela |
| **3. Conclusão** | Mensagem *"Treino concluído! Parabéns!"*, duração, total de séries, 3 botões de sensação (`Foi leve`, `Foi bom`, `Foi pesado`) e gravador opcional **`Deixar recado de voz (até 45s)`** | Escolher sensação / gravar áudio (ambos opcionais) e tocar em **Voltar ao Início** | Destaque em **Hunter Green (`#2C633F`)** |
| **4. Meus Treinos Anteriores** | Lista limpa com data, nome do treino e resumo das cargas feitas | Consultar rapidamente quando treinou pela última vez | Fundo **Alice Blue (`#DDF0FF`)** + cards brancos |

No treino ativo, os controles têm uma resposta visual breve ao toque. Com a preferência de movimento reduzido do aparelho, a resposta fica na mudança de opacidade, sem animação de escala.

---

## 4. Casos Reais da Academia (Edge Cases Previstos)

1. **Internet da academia caiu no meio do treino:**
   - Os treinos e as imagens/GIFs compatíveis ficam salvos em cache no celular. Vídeos externos precisam de internet para carregar.
   - As séries marcadas ficam gravadas localmente pelo Firestore Offline e sincronizam sozinhas assim que o celular pegar Wi-Fi ou 4G.
   - Um aviso discreto e amigável aparece só se necessário (*"Sem internet — salvo no celular"*), sem bloquear nada.
2. **Ligaram no celular ou a tela apagou durante o descanso:**
   - O cronômetro calcula o tempo restante pelo relógio real do aparelho (`Date.now()`), nunca travando ou atrasando quando a tela apaga.
   - Se o app fechar sem querer, a sessão fica salva em andamento (`in_progress`) e na tela inicial aparece **"Continuar treino em andamento"**.
3. **Aparelho ocupado na academia:**
   - Basta tocar em **`Próximo →`** ou **`← Anterior`**, apresentados como ações de texto sem caixa, para fazer outro exercício livre fora de ordem e depois voltar para o que ficou pendente — o progresso de cada exercício fica mantido na sessão!
4. **Exercício sem peso (peso corporal, prancha, alongamento):**
   - Se no `/admin` você deixar o campo "Carga sugerida" vazio, o app **oculta a linha de `Carga (kg)`** naquele exercício (mostrando apenas repetições/meta), evitando confusão visual.
5. **Tocou em "Concluir Série" sem querer:**
   - Basta tocar na série concluída para reabrir/editar a carga ou desmarcar.
6. **Sair no meio do treino:**
   - Tocar em `← Sair` abre uma janela clara com 3 escolhas:
     - **Continuar treinando** (fecha a janela)
     - **Pausar e continuar depois** (mantém o progresso salvo)
     - **Descartar treino** (botão em **Dark Amaranth `#9C0D38`**)
7. **Exercício por tempo:**
   - No Admin, escolher **Tempo** e informar minutos e segundos. Metas antigas como **30 seg** também abrem como tempo.
   - No app, iniciar, pausar/continuar ou reiniciar o cronômetro durante a série. Ao zerar, há aviso; o descanso só começa quando a pessoa toca em **Concluir série**.
   - O histórico mostra o tempo cronometrado. Se a série for concluída sem usar o cronômetro, informa **Tempo não registrado**.
8. **Dúvida durante um exercício:**
   - Tocar em **Ajuda** no cabeçalho abre a conversa do filho no WhatsApp com o nome do exercício que está na tela.
   - A mensagem fica pronta para completar antes de enviar; depois também é possível mandar um áudio pelo próprio WhatsApp. Ao voltar ao Birl, o treino permanece em andamento.
