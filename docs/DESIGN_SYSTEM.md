# DESIGN_SYSTEM.md — Visual, Paleta Acessível e Anatomia das Telas

O **Birl** combina duas referências:
- **No App dos Pais (`/pai` e `/mae`)**: fluxo de treino guiado estilo **Ganbaru Method** + clareza na tabela de séries estilo **Strong / Hevy**, adaptado com **letras grandes, alto contraste e zero poluição visual**.
- **No Painel Admin (`/admin`)**: velocidade e limpeza visual estilo **Hevy Coach** + organização por aluno estilo **TrueCoach**.

**Ícones em toda a interface:** usar desenhos vetoriais simples, monocromáticos e com a mesma cor do texto ao redor. O logo nas telas usa o desenho de bengala enviado pelo dono do projeto. Não usar emojis como ícones. Os links compartilháveis de Pai e Mãe usam metadados próprios e o PNG de bengala correspondente; o manifesto de cada PWA aponta para o mesmo ícone.

---

## 1. Princípios Inegociáveis (Telas dos Pais)

1. **Legibilidade acima de estética "delicada"**: Nunca usar textos cinza clarinho nem fontes finas (`font-light`).
2. **Alvos de toque grandes**: Todo botão clicável tem altura mínima de **52px** (`min-h-[52px]`), e botões principais têm **56px–64px** com espaçamento mínimo de **12px** entre elementos clicáveis.
3. **Sem digitação chata na academia**: Para mudar peso ou repetições, oferecer botões grandes **`-`** e **`+`** (ex.: `-1 kg` / `+1 kg`) e/ou teclado numérico próprio ampliado — nunca depender de caixinhas minúsculas.
4. **Uma decisão clara por vez**: Nada de menus escondidos em "3 pontinhos", abas excessivas ou gráficos complexos.
5. **Feedback claro e imediato**: Marcar uma série muda o card para verde suave + ícone `✓` em **Hunter Green** + dispara o timer de descanso automaticamente + vibração leve.
6. **Hierarquia sem caixas desnecessárias**: A ação principal do momento recebe preenchimento (**Concluir série**, **Próximo Exercício** após as séries ou **Finalizar treino**). Ajustes de carga, repetições e tempo são secundários. **Sair**, **Anterior**, **Próximo** e a foto de **Ajuda** são ações discretas, com área de toque grande e sem cartão ao redor. Todos os controles do treino dão uma resposta visual breve ao toque; quem prefere movimento reduzido recebe a mudança de opacidade sem animação de escala.

---

## 2. Tipografia

- **Fonte principal:** `Inter` (fallback: `Roboto`, `system-ui`, `sans-serif`) — excelente distinção entre números (`1`, `7`, `0`) e letras.
- **Números tabulares (`tabular-nums`):** Obrigatório em cargas, repetições e no cronômetro para os números não "dançarem" ao mudar.

| Uso | Tamanho mínimo (App dos Pais) | Peso | Classe Tailwind sugerida |
| :--- | :---: | :---: | :--- |
| Saudação / Título de tela | **28px** | Bold (700) | `text-[28px] font-bold leading-tight` |
| Nome do exercício | **24px** | Bold (700) | `text-2xl font-bold leading-snug` |
| Números grandes (Carga, Repetições, Cronômetro) | **24px–40px** | Bold (700) | `text-2xl` a `text-4xl font-bold tabular-nums` |
| Corpo / Instruções / Botões | **18px–20px** | Medium/SemiBold (500–600) | `text-lg` / `text-xl font-medium` |
| Rótulos auxiliares (ex.: "Última vez: 10 kg") | **16px** *(nunca menor!)* | Medium (500) | `text-base font-medium` |

> **Regra de ouro:** No `/pai` e `/mae`, **nenhum texto informativo deve ter menos de 16px**, e todo texto principal deve ter **no mínimo 18px**.

---

## 3. Paleta de Cores Oficial (Validada em Contraste WCAG 2.1)

Paleta definida pelo dono do projeto, com ajustes complementares para garantir **WCAG AA / AAA** em todas as combinações de fundo e texto:

### 3.1. Base Neutra e Superfícies
| Token | Cor Hex | Contraste validado | Uso |
| :--- | :--- | :--- | :--- |
| **Alice Blue (Fundo geral)** | `#DDF0FF` | Base clara suave | Fundo das telas inicial e de histórico dos apps `/pai` e `/mae`, e do Admin ao editar o Pai |
| **Superfície / Card** | `#FFFFFF` | Destaque limpo sobre `#DDF0FF` | Fundo da tela de treino ativo; cards de treino, séries e formulários (borda `#B6D4EE`) |
| **Texto principal** | `#0F172A` | **15.29:1 (AAA)** sobre `#DDF0FF` | Títulos, nomes de exercícios, números grandes |
| **Texto secundário** | `#334155` | **8.87:1 (AAA)** sobre `#DDF0FF` | Subtítulos, metas, "última carga usada" |

### 3.2. Tema do Pai (`/pai` — Azul Cobalto)
| Token | Cor Hex | Contraste validado | Uso |
| :--- | :--- | :--- | :--- |
| **True Cobalt (Primária)** | `#19297C` | **12.73:1 (AAA)** com texto `#FFFFFF` / **10.90:1 (AAA)** sobre `#DDF0FF` | Botão principal, barra de progresso, cabeçalho, ícone do PWA, textos de destaque |
| **Cobalt Hover / Active** | `#111D5C` | **15.1:1 (AAA)** com `#FFFFFF` | Estado pressionado dos botões |
| **Cobalt Soft (Destaque leve)** | `#E8EEFC` | **10.8:1 (AAA)** com texto `#19297C` | Cabeçalho claro do treino ativo do Pai, badges e card de dica |
| **Azul da série atual do Pai** | `#253A78` | Texto branco de alto contraste | Fundo da série em foco no treino ativo do Pai |

### 3.3. Tema da Mãe (`/mae` — Salmão)
> **Nota de acessibilidade:** O **Sweet Salmon (`#FE938C`)** puro tem contraste de apenas `2.15:1` contra branco — por isso **nunca** deve receber texto branco nem ser usado como cor de texto sobre fundo claro. Mantemos o `#FE938C` fiel como cor protagonista de botões, banners e ícones usando texto escuro (**Salmon Ink `#3D0D0B`**), e usamos **Deep Salmon (`#B53830`)** para textos, ícones e bordas sobre branco ou Alice Blue.

| Token | Cor Hex | Contraste validado | Uso |
| :--- | :--- | :--- | :--- |
| **Sweet Salmon (Assinatura / Botões)** | `#FE938C` | **7.75:1 (AAA)** com texto `#3D0D0B` | Botão principal, barra de progresso, faixa do topo, ícone do PWA e série em foco no treino ativo da Mãe; sempre com texto e ícones `#3D0D0B` |
| **Salmon Ink (Texto sobre Salmão)** | `#3D0D0B` | **7.75:1 (AAA)** sobre `#FE938C` | Texto e ícones dentro de botões/banners `#FE938C` |
| **Deep Salmon (Textos e bordas)** | `#B53830` | **5.88:1 (AA)** sobre `#FFFFFF` / **5.03:1 (AA)** sobre `#DDF0FF` | Links, ícones e rótulos de destaque |
| **Salmon Soft (Destaque leve)** | `#FFF1F0` | **5.34:1 (AA)** com texto `#B53830` | Cabeçalho claro do treino ativo da Mãe, badges, card de dica e Admin ao editar a Mãe |

### 3.4. Cores Semânticas (Positivas e Negativas — em todo o sistema)
| Token | Cor Hex | Contraste validado | Uso |
| :--- | :--- | :--- | :--- |
| **Hunter Green (Positivo / Sucesso)** | `#2C633F` | **7.09:1 (AAA)** com `#FFFFFF` / **6.07:1 (AA)** sobre `#DDF0FF` | Texto e ícone `✓` do botão “Concluir Série” nos dois perfis; treino finalizado e botão "Salvar" no Admin |
| **Green Soft (Fundo positivo)** | `#E6F4EA` | **6.24:1 (AA)** com texto `#2C633F` | Botão “Concluir Série” nos dois perfis, card de série concluída e avisos de sucesso |
| **Dark Amaranth (Negativo / Alerta)** | `#9C0D38` | **8.31:1 (AAA)** com `#FFFFFF` / **7.11:1 (AAA)** sobre `#DDF0FF` | Ações destrutivas ("Excluir", "Cancelar treino"), mensagens de erro |
| **Amaranth Soft (Fundo negativo)** | `#FCE7EE` | **7.04:1 (AAA)** com texto `#9C0D38` | Caixa de confirmação de exclusão e banners de erro |

### 3.5. Tema do Painel Admin (`/admin`)
- O fundo acompanha o perfil selecionado: **Alice Blue (`#DDF0FF`)** para o Pai e **Salmon Soft (`#FFF1F0`)** para a Mãe, inclusive na biblioteca compartilhada de exercícios. O cabeçalho permanece branco e as separações usam bordas finas e claras (`#D7E3EC`). A área central tem apenas a linha superior que se liga às abas, sem contorno nas laterais.
- A hierarquia visual segue a inspiração do **Material 3**: títulos com peso moderado, espaço entre grupos, cards simples e cor reservada para estado selecionado ou ação principal. Não é necessário instalar uma biblioteca de componentes Material.
- Um **switch Pai/Mãe** compacto fica à direita do cabeçalho, na mesma linha das abas em telas largas. O perfil em foco continua explícito pelos rótulos do switch, com **True Cobalt (`#19297C`)** ou **Deep Salmon (`#B53830`)** para a seleção. O logo do cabeçalho usa fundo cinza escuro (`#30343B`) e bengala branca.
- O cartão da mensagem de saudação é **True Cobalt (`#19297C`) com letras brancas** para o Pai e **Sweet Salmon (`#FE938C`) com letras escuras (`#3D0D0B`)** para a Mãe. Os campos mantêm superfície clara para facilitar a leitura.
- Em **Ativos no celular**, os títulos dos treinos ficam sempre em uma linha nas abas; se não couberem na largura disponível, as abas rolam horizontalmente. A seleção usa texto mais negrito e um sublinhado na cor do perfil (True Cobalt para o Pai, Deep Salmon para a Mãe), sem preenchimento atrás do título. Logo abaixo da aba selecionada, as ações do treino ativo aparecem em botões apenas com ícones e nomes acessíveis; depois vêm os cartões brancos individuais dos exercícios, sem cartão externo ao redor do treino. Os cards de **Backup** mantêm o resumo curto e a lista detalhada sob demanda. A seção Backup usa ícone monocromático de arquivo, sem emoji.
- Ações de salvar/publicar usam **Hunter Green (`#2C633F`)**. No cartão de saudação, **Salvar mensagem** usa fundo **Green Soft (`#E6F4EA`)** com texto Hunter Green para ficar mais suave. Ações secundárias usam botões claros; ações de excluir usam **Dark Amaranth (`#9C0D38`)** em texto ou confirmação, evitando vários botões preenchidos concorrentes.

### 3.6. Ícone do aplicativo
- A marca é uma **bengala quebrada** desenhada com traço simples e sem emoji. Ela aparece no início do app, no painel e nos ícones de instalação.
- O ícone do Pai tem fundo **True Cobalt (`#19297C`)** e traço branco. O da Mãe tem fundo **Sweet Salmon (`#FE938C`)** e traço **Salmon Ink (`#3D0D0B`)**.
- Cada PWA oferece ícone vetorial e versões PNG de 192px e 512px, com desenho centralizado para o recorte da tela inicial do celular.

---

## 4. Anatomia das Telas dos Pais (`/pai` e `/mae`)

### Tela 1: Início (Lista de Treinos)
```text
+------------------------------------------+
|  Olá, Pai! (ou Olá, Mãe!)                |
|  Escolha o treino de hoje                |
+------------------------------------------+
|  [CARD BRANCO sobre fundo Alice Blue]    |
|  Treino A — Pernas e Costas              |
|  Comece com 5 minutos de caminhada leve. |
|  [        COMEÇAR TREINO  ▶        ]     |  <-- True Cobalt (Pai) / Sweet Salmon (Mãe)
+------------------------------------------+
|  [CARD BRANCO]                           |
|  Treino B — Peito e Braços               |
|  [        COMEÇAR TREINO  ▶        ]     |
+------------------------------------------+
|  [Ver meus treinos anteriores]           |
+------------------------------------------+
```

Cada card de treino mostra apenas o título, o recado geral opcional (`notes`) e o botão **COMEÇAR TREINO**. O recado, como a orientação de caminhada, pode ser editado no painel Admin. O subtítulo, a quantidade de exercícios, a última realização e a duração estimada não aparecem nesta tela.

### Tela 2: Treino Ativo (Foco em 1 Exercício por Vez)
Mostramos **1 exercício grande e legível por vez**. No cabeçalho claro, **Sair** aparece como texto com seta, o tempo decorrido como número simples, e a foto circular do filho como botão de **Ajuda** de 56px, sem caixa ou rótulo visível; a ação tem nome acessível para leitores de tela. O progresso entre exercícios usa indicadores numerados. O fundo é **Cobalt Soft (`#E8EEFC`)** para o Pai e **Salmon Soft (`#FFF1F0`)** para a Mãe, sempre com texto escuro. Ao tocar na foto, abre a conversa do filho no WhatsApp com uma mensagem pronta que cita o exercício exibido; o pai ou a mãe pode completar e enviar a dúvida ou mandar um áudio na conversa. O treino continua aberto para a volta ao aplicativo.

A demonstração aparece primeiro, com uma borda que acompanha o tamanho e a proporção reais da mídia. Pode ser imagem, GIF ou vídeo MP4/WebM; vídeos tocam sem som e em repetição, e ao ampliar mostram os controles do aparelho. **Toque para ampliar** fica abaixo da mídia; no modal, ela mantém uma única borda. Logo abaixo vêm o **nome**, a meta e os **avisos de execução** do responsável. A última carga registrada continua visível nessa área. A tela de treino ativo tem **fundo branco (`#FFFFFF`)**; a mídia, o nome e os avisos ficam diretamente sobre esse fundo, sem um card envolvendo o exercício.

As séries aparecem em **linhas compactas** com número, carga e repetições legíveis. A série em foco do **Pai** usa **azul escuro (`#253A78`) com texto branco**; a da **Mãe** usa **Sweet Salmon (`#FE938C`) com texto e ícones Salmon Ink (`#3D0D0B`)**. Ambas mostram controles grandes de `-` e `+` e teclado numérico ao tocar no valor. O botão **CONCLUIR SÉRIE** usa **Green Soft (`#E6F4EA`) com texto e ícone Hunter Green (`#2C633F`)** nos dois perfis. Quando a meta é por tempo, os controles de repetições dão lugar a um cronômetro grande (`mm:ss`) com **Iniciar, Pausar/Continuar e Reiniciar**; ao zerar, ele avisa, e a pessoa conclui a série pelo botão. Séries concluídas recebem fundo verde suave e continuam editáveis. Descansos prescritos a partir de 60 segundos aparecem por extenso, como **“1 minuto”** ou **“1 minuto e 30 segundos”**; o cronômetro de descanso permanece no rodapé quando necessário. **`← Anterior`** e **`Próximo →`** são controles de texto, sem fundo ou borda, para trocar de exercício se o aparelho estiver ocupado; não aparecem quando a direção não está disponível. Quando todas as séries do exercício atual terminam e o treino ainda não terminou, **Próximo Exercício** vira a ação destacada, sem duplicar o controle de texto. Textos auxiliares usam peso médio ou seminegrito e tamanho de pelo menos 16px; nome, valores e ações principais mantêm maior destaque:

```text
+------------------------------------------+
| ← Sair          00:04          (foto)     |
| (1) ─── (2) ─── (3) ─── (4)             |
+------------------------------------------+
  GIF/imagem/vídeo com moldura na proporção da mídia
  Toque para ampliar
  Supino Reto com Halteres
  Meta: 3 séries × 10–12 repetições
  Aviso: Coluna apoiada, desça devagar
  Última vez: 8 kg × 12 repetições
  Descanso: 1 minuto e 30 segundos

| Série 1  8 kg × 12 repetições  Concluída  |
| Série 2 — agora (azul Pai / salmão Mãe) |
| Carga:       [ - ]  8 kg  [ + ]          |
| Repetições:  [ - ]  12    [ + ]          |
| [ ✓ CONCLUIR SÉRIE — verde claro ]       |
| Série 3  8 kg × 12 repetições    Próxima  |
+------------------------------------------+
  ← Anterior                 Próximo →
| Descanso: 00:45   -15s  +15s  Pular    |
+------------------------------------------+
```

### Tela 3: Fim do Treino (Resumo Simples + Áudio Opcional)
- Mensagem positiva grande em **Hunter Green (`#2C633F`)**: **"Treino concluído! Parabéns!"**
- Tempo total e quantidade de séries feitas.
- 3 botões grandes de sensação: **"Foi leve"** | **"Foi bom"** | **"Foi pesado"** (opcional, 1 toque).
- Bloco opcional de recado de voz: botão grande **`Gravar recado de áudio (até 45s)`** (com player para ouvir e botão para regravar/apagar antes de enviar).
- Botão gigante **"Voltar ao Início"**.

---

## 5. Anatomia do Painel Admin (`/admin`)

Layout limpo para desktop (e responsivo no celular), com **3 botões de navegação arredondados e com ícones** no topo. Eles funcionam como abas: tocar em Treinos, Exercícios ou Histórico troca o conteúdo mostrado. A aba ativa encosta na borda do painel de conteúdo e acompanha o fundo da página (Alice Blue para Pai, Salmon Soft para Mãe); as demais ficam discretas sobre o cabeçalho branco. O switch de perfil fica à direita na mesma linha em telas largas; no celular continua no cabeçalho, acima das abas para que elas permaneçam ligadas ao painel. Os cards mantêm bordas discretas e espaço para leitura.

1. **Treinos** *(tela principal)*:
   - Switch **`Pai ↔ Mãe`** no cabeçalho, alinhado às abas, com fundo da página acompanhando o perfil selecionado.
   - Cartão colorido para editar a **mensagem completa de saudação** daquele perfil (`greetingTitle` + `greetingSubtitle`).
   - Suporte a **vários treinos por perfil** separados claramente em:
     - **Ativos no celular deles** (ex.: 2 treinos para intercalar — com interruptor `Ativo` ligado).
     - **Backup** (quantos você quiser preparar antes ou deixar de reserva, ativando com 1 clique).
   - Em **Ativos no celular**, os nomes das abas não quebram linha e a faixa rola horizontalmente quando necessário. O título selecionado fica mais negrito, recebe a cor do perfil e mantém o sublinhado colorido, sem cor de fundo diferente. As ações ficam logo abaixo da aba selecionada, antes dos exercícios, em botões apenas com ícones e nomes acessíveis. Os exercícios aparecem em cartões brancos individuais, sem um cartão envolvendo a lista inteira. Em **Backup**, cada card resume o treino e o controle **Ver exercícios** revela os nomes separados em linhas.
   - Ações em cada treino: **Ativar/Desativar**, **Editar**, **Duplicar** (inclusive copiar treino entre Pai e Mãe!), **Excluir**. Nos treinos ativos, **Mover para Backup** e **Excluir** ficam na faixa de ícones do topo. Nos cards de **Backup**, **Ativar no celular** permanece no rodapé, ao lado de **Excluir**.
   - Editor do treino em grade limpa (estilo Hevy Coach):
     - Busca e filtro por grupo muscular na biblioteca → adiciona como linha/card.
     - Campos diretos: **Séries**, escolha **Repetições / Tempo** por exercício, **Carga Sugerida (kg)**, **Descanso (segundos)** e **Nota para o aluno**. Em **Tempo**, a meta é definida em dois campos claros: **Minutos** e **Segundos**.
     - Botões de subir/descer ordem e remover (**Dark Amaranth**).
2. **Biblioteca de Exercícios**:
   - **Barra de busca por nome** + **botões de filtro por grupo muscular** (`Todos`, `Peito`, `Costas`, `Pernas`, `Ombros`, `Braços`, `Core`, `Mobilidade`) com contador de resultados.
   - Botão **"+ Novo Exercício"** (nome, grupo muscular, link de GIF/imagem/vídeo ou caminho `/exercises/...`, até 3 dicas curtas, descanso padrão).
   - Catálogo inicial pré-carregado em português para você não começar do zero.
3. **Histórico**:
   - Seletor **Pai / Mãe** → lista cronológica dos treinos realizados, data, duração, feedback ("Leve / Bom / Pesado"), **player para ouvir o recado em áudio** (quando gravado) e tabela limpa das cargas e repetições executadas em cada exercício.
