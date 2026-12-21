# STATUS.md — Estado Atual do Projeto Birl

> **Última atualização:** 2026-12-20
> **Etapa atual:** Fase 2 concluída ✅ (MVP local e ajustes visuais do painel prontos, validados com `typecheck` + `build` + PWA) — Pronto para testes locais antes da **Fase 3 (Firebase Spark + Produção)**

---

## 1. Decisões Confirmadas com o Usuário
- **Entrega mobile:** **PWA (Progressive Web App)** instalável no Android pelo Chrome — **sem APK**, sem custo, atualização automática.
  - `/pai` → ícone **"Treino do Pai"** (sem login, tema **True Cobalt `#19297C`**; fundo **Alice Blue `#DDF0FF`** nas telas gerais e branco no treino ativo).
  - `/mae` → ícone **"Treino da Mãe"** (sem login, tema **Sweet Salmon `#FE938C`** + **Deep Salmon `#B53830`**; fundo **Alice Blue `#DDF0FF`** nas telas gerais e branco no treino ativo).
  - `/admin` → painel web do responsável (com login via Firebase Auth na Fase 3).
  - Semânticas em todo o app: **Hunter Green `#2C633F`** (positivas/sucesso) e **Dark Amaranth `#9C0D38`** (negativas/destrutivas).
- **Stack gratuita (Custo Zero, SEM cartão de crédito):**
  - Frontend: **React + Vite + TypeScript + Tailwind CSS v4 + `vite-plugin-pwa`**.
  - Backend/Hospedagem (Fase 3): **Firebase Spark (Plano Gratuito)** usando apenas **Firestore**, **Firebase Auth** e **Firebase Hosting**.
  - **Proibido** ativar recursos do plano Blaze (ex.: Firebase Cloud Storage / Cloud Functions).
  - **GIFs de exercícios:** links de bases abertas gratuitas (ex.: Free Exercise DB) e/ou arquivos estáticos em `public/exercises/`.
  - **Feedback em áudio opcional:** gravação curta (até 45s) em WebM/Opus comprimido salvo em `sessionAudios/{sessionId}` no próprio Firestore gratuito (sem Firebase Storage).

---

## 2. Fase 1 — Estrutura de Pastas e Documentação Base ✅ (Concluída)
- [x] `AGENTS.md`, `CLAUDE.md`, `README.md`, `.env.example`, `.gitignore`.
- [x] `docs/ARCHITECTURE.md`, `docs/DATA_MODEL.md`, `docs/DESIGN_SYSTEM.md`, `docs/USER_JOURNEY.md`, `docs/SETUP.md`, `docs/adr/001..003`.

---

## 3. Fase 2 — MVP Interativo Local (Modo Teste) ✅ (Concluída)
- [x] Projeto **React 19 + Vite 6 + TypeScript + Tailwind CSS v4 + `vite-plugin-pwa`** configurado com 3 entry points (`index.html`, `pai.html`, `mae.html`), manifests PWA separados (`public/manifests/pai.webmanifest`, `mae.webmanifest`) e ícones SVG.
- [x] Tipos TypeScript (`src/types/index.ts`) sincronizados com `docs/DATA_MODEL.md`.
- [x] Motor local sincronizado entre abas (`src/lib/store.tsx`) com catálogo inicial de 12 exercícios em português e treinos de exemplo (2 ativos + 1 backup para cada pai).
- [x] **App dos Pais (`/pai` e `/mae`)**:
  - Tela inicial com saudação completa editável + somente treinos **Ativos** + card para continuar treino pausado.
  - Treino ativo com 1 exercício em foco, GIF/imagem ampliável em modal nativo (`<dialog>`), botões `-`/`+` (1 em 1 kg), teclado numérico grande ao tocar no número, cronômetro acionado pelo aluno para exercícios por tempo, `← Anterior` / `Próximo →`, botão gigante `✓ CONCLUIR SÉRIE` verde claro com texto Hunter Green, cronômetro de descanso fixo (`-15s` / `+15s` / `Pular`, som + vibração + relógio real) e Wake Lock.
  - Tela de conclusão com percepção (`Foi leve / Foi bom / Foi pesado`) + gravador opcional de recado de voz (até 45s) + histórico anterior.
- [x] **Painel Admin (`/admin`)**:
  - Seletor **Pai (True Cobalt) / Mãe (Sweet Salmon)** + editor da mensagem completa de saudação.
  - Gestão de múltiplos treinos separados em **Ativos no celular** e **Guardados / Backup**, com ativação em 1 clique, duplicação e cópia entre Pai e Mãe.
  - **Biblioteca de Exercícios** com busca por nome/dica + filtros por grupo muscular.
  - **Histórico** com player de áudio integrado para ouvir os recados gravados pelos pais.
- [x] Verificado com `npm run typecheck` e `npm run build` (0 erros, Service Worker PWA gerado).

### Refinamento visual — 2026-12-16 ✅
- [x] Painel Admin mais calmo, inspirado na hierarquia de superfícies, tipografia e ações do **Material 3**, sem instalar nova biblioteca visual.
- [x] Cabeçalho branco, navegação e seletor Pai/Mãe em tons suaves, mantendo o perfil editado explícito em texto e cor acessível.
- [x] Cards, formulários, filtros, editor e histórico do Admin com bordas finas, menos negrito e ações secundárias discretas; verde e vermelho permanecem nas ações que exigem destaque.
- [x] Página inicial de teste e janelas de confirmação suavizadas. Cores e requisitos de acessibilidade dos apps `/pai` e `/mae` preservados.
- [x] Responsividade do Admin verificada em largura de 390px; corrigido transbordamento horizontal no editor de treinos.
- [x] `npm run typecheck` e `npm run build` concluídos sem erros; PWA de produção gerado.

### Ajustes solicitados no painel — 2026-12-16 ✅
- [x] Fundo do Admin muda de Alice Blue para Salmon Soft ao selecionar a Mãe, inclusive na biblioteca compartilhada. Troca Pai/Mãe feita por switch no cabeçalho.
- [x] Cartão da saudação usa True Cobalt com letras brancas para o Pai e Sweet Salmon com letras escuras para a Mãe.
- [x] Cards de treino resumidos; a lista de exercícios abre sob demanda e mostra um exercício por linha, inclusive em tela estreita. Seção **Backup** com ícone monocromático e título curto.
- [x] Ícone de bengala quebrada aplicado ao app e aos dois PWAs, com SVG e PNGs de 192px/512px em cores próprias. Emojis de interface substituídos por texto ou ícones monocromáticos.
- [x] Conferido no navegador em 390px: switch, fundos, saudação, exercícios expandidos e editor sem transbordamento horizontal. `npm run typecheck` e `npm run build` passaram; ícones presentes no build.

### Ajuste do cabeçalho — 2026-12-16 ✅
- [x] Switch Pai/Mãe movido para o cabeçalho, à direita das abas Treinos, Exercícios e Histórico, sem cartão ao redor. Em telas pequenas ele permanece no cabeçalho, em linha própria.
- [x] Logo do cabeçalho com fundo cinza escuro (`#30343B`) e ícone de bengala branca.
- [x] Descrição sob “Treinos do Pai/Mãe” removida para reduzir ruído visual.
- [x] Alinhamento conferido em desktop e 390px, sem transbordamento; `npm run typecheck` e `npm run build` concluídos sem erros.
- [x] Switch reduzido visualmente para 48 × 28px, mantendo área de toque de 44px de altura.

### Ajuste dos cards de treino — 2026-12-17 ✅
- [x] Nos cards de **Backup**, **Ativar no celular** fica no rodapé, ao lado de **Excluir**. Nos treinos ativos, **Mover para Backup** e **Excluir** ficam na faixa de ações acima dos exercícios.
- [x] Posicionamento conferido em tela de 390px, sem transbordamento horizontal.
- [x] `npm run typecheck` e `npm run build` concluídos sem erros.

### Abas do painel — 2026-12-17 ✅
- [x] Treinos / Exercícios / Histórico funcionam como abas ligadas visualmente ao painel de conteúdo, preservando os ícones e os cantos arredondados.
- [x] Aba ativa encosta na borda superior do painel e acompanha o fundo azul do Pai ou salmão suave da Mãe; as demais ficam discretas no cabeçalho branco. Switch permanece à direita no desktop e acima das abas no celular.
- [x] Aparência conferida no desktop e em 390px para Pai e Mãe; em 320px, todas as abas e seções do painel ficaram sem transbordamento horizontal.
- [x] `npm run typecheck` e `npm run build` concluídos sem erros.

### Cor do botão da mensagem — 2026-12-17 ✅
- [x] **Salvar mensagem** passou a usar Green Soft (`#E6F4EA`) com texto Hunter Green (`#2C633F`) nos cartões do Pai e da Mãe.
- [x] `npm run typecheck` e `npm run build` concluídos sem erros.

### Cards de treino no app dos pais — 2026-12-17 ✅
- [x] Nos cards de `/pai` e `/mae`, ficam apenas o título, o recado opcional do treino (ex.: caminhada) e o botão **COMEÇAR TREINO**. Subtítulo com intercalar/duração, quantidade de exercícios e última realização foram retirados da tela inicial.
- [x] O recado continua editável no Admin; o campo agora indica que aparece no app antes de começar. O subtítulo foi identificado como informação exibida apenas no painel.
- [x] `docs/DESIGN_SYSTEM.md` e `docs/USER_JOURNEY.md` atualizados. `npm run typecheck` e `npm run build` concluídos sem erros.

### Tela de treino dos pais — 2026-12-17 ✅
- [x] Cabeçalho do treino ativo com fundo Cobalt Soft (`#E8EEFC`) para o Pai e Salmon Soft (`#FFF1F0`) para a Mãe, mantendo texto escuro e progresso legível.
- [x] Nome, meta, imagem, dicas e última carga aparecem diretamente sobre o fundo da tela de treino ativo, hoje branco; apenas as séries ficam em cards. Bordas, sombras e pesos dos textos auxiliares suavizados, com números e ações principais ainda destacados.
- [x] Conferido no navegador em 390px e 320px para Pai e Mãe, sem transbordamento horizontal. `docs/DESIGN_SYSTEM.md` e `docs/USER_JOURNEY.md` atualizados; `npm run typecheck` e `npm run build` concluídos sem erros.

### Layout do treino inspirado na referência — 2026-12-17 ✅
- [x] Cabeçalho claro com tempo decorrido e círculos numerados para acessar cada exercício. Imagem ampliável aparece antes do nome; meta, avisos e dicas seguem abaixo, fora de um card geral.
- [x] Séries apresentadas em linhas compactas com número, repetições e carga. A série atual abre os controles grandes de `-`/`+`, teclado numérico e **CONCLUIR SÉRIE**; concluídas seguem verdes e editáveis. Navegação **Anterior/Próximo** e descanso preservados.
- [x] Conferido no navegador em 390px e 320px para Pai e Mãe, sem transbordamento. Aumentar carga, abrir teclado, concluir série, iniciar descanso e mudar de exercício foram verificados. `docs/DESIGN_SYSTEM.md` e `docs/USER_JOURNEY.md` atualizados; `npm run typecheck` e `npm run build` passaram.

### Abas dos treinos ativos e leitura do treino — 2026-12-17 ✅
- [x] No Admin, os treinos em **Ativos no celular** são selecionados por abas com texto em negrito e cor do perfil; os exercícios do treino selecionado aparecem logo abaixo. **Backup** mantém os cards de reserva.
- [x] O treino ativo do Pai e da Mãe usa fundo branco, cabeçalho suave próprio de cada perfil, imagem e avisos sob o nome do exercício. A série atual usa azul escuro (`#253A78`) com texto branco para o Pai e salmão (`#FE938C`) com texto escuro para a Mãe.
- [x] Rótulos visíveis usam **repetições** por extenso; descansos prescritos de 60 segundos ou mais aparecem em minutos e segundos por extenso (por exemplo, **1 minuto e 30 segundos**). Os valores dos campos de edição continuam em segundos.
- [x] Conferido no navegador em 320px, 390px e desktop: abas Pai/Mãe trocam o treino sem transbordamento da página; em tela estreita, os nomes completos podem ser vistos ao rolar a faixa de abas. Treino ativo conferido em 320px e 390px para os dois perfis, incluindo carga, teclado, conclusão, descanso e troca de exercício. `npm run typecheck` e `npm run build` concluídos sem erros; PWA gerado.

### Botão verde claro na série ativa — 2026-12-17 ✅
- [x] **Concluir série** usa Green Soft (`#E6F4EA`) com texto e ícone Hunter Green (`#2C633F`) nos dois perfis, tanto sobre o cartão azul do Pai quanto sobre o cartão salmão da Mãe.
- [x] Visual conferido em 320px para Pai e Mãe, sem transbordamento e com o botão legível. `docs/DESIGN_SYSTEM.md` e `docs/USER_JOURNEY.md` atualizados; `npm run typecheck` e `npm run build` passaram.

### Exercícios por tempo — 2026-12-17 ✅
- [x] No editor do Admin, cada exercício permite escolher **Repetições** ou **Tempo**. Para tempo, a meta é definida em **Minutos** e **Segundos**; zero segundos não pode ser salvo. Metas antigas como **30 seg** já abrem nessa opção.
- [x] No app dos pais, a série por tempo mostra cronômetro regressivo grande com **Iniciar**, **Pausar/Continuar** e **Reiniciar**. Ao zerar, avisa sem marcar a série; **Concluir série** inicia o descanso e registra o tempo contado.
- [x] Os históricos do Pai, da Mãe e do Admin mostram o tempo registrado por extenso. O campo opcional `durationSeconds` foi adicionado a `src/types/` e `docs/DATA_MODEL.md`; `docs/DESIGN_SYSTEM.md` e `docs/USER_JOURNEY.md` também foram atualizados.
- [x] Testado em 320px e 390px: configuração de **1 minuto e 15 segundos**, pausa, continuação, reinício, registro no histórico, aviso ao zerar e leitura de meta antiga **30 seg**. Resumos e controles ajustados para tela estreita. `npm run typecheck` e `npm run build` concluídos sem erros; PWA gerado.

### Série ativa da Mãe em salmão — 2026-12-17 ✅
- [x] O cartão da série atual usa **Sweet Salmon (`#FE938C`)** com texto e ícones **Salmon Ink (`#3D0D0B`)** no treino da Mãe. O Pai mantém o azul escuro (`#253A78`) e texto branco.
- [x] **Concluir série** permanece em **Green Soft (`#E6F4EA`)** com texto e ícone **Hunter Green (`#2C633F`)** nos dois perfis. O tema também é aplicado aos controles do cronômetro da Mãe.
- [x] `docs/DESIGN_SYSTEM.md` e `docs/USER_JOURNEY.md` atualizados; conferido em 320px sem transbordamento. `npm run typecheck` e `npm run build` concluídos sem erros.

### Novo desenho do logo — 2026-12-17 ✅
- [x] O logo exibido no painel, na tela inicial de teste e nos cabeçalhos dos apps dos pais usa o desenho da bengala enviado em `canezinha.svg`.
- [x] O desenho acompanha a cor do local onde aparece: branco sobre o fundo cinza do painel e as cores dos perfis nas outras telas.
- [x] O tamanho do desenho foi ajustado para continuar legível. Painel conferido no navegador em 390px, sem transbordamento horizontal; `docs/DESIGN_SYSTEM.md` atualizado e `npm run typecheck` e `npm run build` concluídos sem erros.

### Laterais da área central do Admin — 2026-12-18 ✅
- [x] Removidas as linhas cinzas nas laterais da área central do painel. A linha superior permanece para ligar visualmente o conteúdo às abas Treinos, Exercícios e Histórico.
- [x] Conferido no navegador em 320px, 390px e desktop para Pai e Mãe, sem transbordamento horizontal; `docs/DESIGN_SYSTEM.md` atualizado e `npm run typecheck` e `npm run build` concluídos sem erros.

### Treinos ativos sem cartão externo — 2026-12-18 ✅
- [x] Nas abas de **Ativos no celular**, a seleção aparece no peso, na cor do texto e no sublinhado do perfil, sem preenchimento atrás do título.
- [x] Removido o cartão que envolvia o treino ativo inteiro. Cada exercício mantém seu cartão branco; as ações do treino ficam acima dos exercícios, e os cartões de **Backup** permanecem.
- [x] `docs/DESIGN_SYSTEM.md` e `docs/USER_JOURNEY.md` atualizados. Troca das abas e ações conferidas em 320px, 390px e desktop para Pai e Mãe, sem transbordamento; `npm run typecheck` e `npm run build` concluídos sem erros.

### Sublinhado das abas de treinos ativos — 2026-12-18 ✅
- [x] Restaurado o sublinhado azul para o treino selecionado do Pai e salmão escuro para o da Mãe, mantendo o fundo igual ao da página.
- [x] Conferido no navegador em 320px e desktop, com troca de abas funcionando para ambos os perfis; `docs/DESIGN_SYSTEM.md` e `docs/USER_JOURNEY.md` atualizados e `npm run typecheck` e `npm run build` concluídos sem erros.

### Nomes dos treinos em uma linha no Admin — 2026-12-18 ✅
- [x] As abas dos treinos ativos mantêm cada nome inteiro em uma única linha. Se os nomes não couberem na largura disponível, apenas a faixa de abas rola horizontalmente, sem alargar a página.
- [x] Ao selecionar uma aba longa, a rolagem mostra o começo do nome. O sublinhado e a cor do perfil continuam indicando a seleção; os cartões individuais dos exercícios permanecem.
- [x] Conferido no navegador em 320px, 390px e desktop para Pai e Mãe, com troca de abas funcional e sem transbordamento da página. `docs/DESIGN_SYSTEM.md` e `docs/USER_JOURNEY.md` atualizados; `npm run typecheck` e `npm run build` concluídos sem erros.

### Ações do treino ativo no topo — 2026-12-18 ✅
- [x] **Editar**, **Duplicar**, **Copiar para outro perfil**, **Mover para Backup** e **Excluir** agora aparecem abaixo da aba do treino ativo selecionado e antes dos exercícios, como cinco botões apenas com ícones. Cada um mantém nome acessível e dica ao passar o mouse.
- [x] As ações dos cartões de **Backup** seguem com texto no rodapé. Conferido em 320px, 390px e desktop para Pai e Mãe, sem transbordamento e com a troca de abas funcionando. `docs/DESIGN_SYSTEM.md` e `docs/USER_JOURNEY.md` atualizados; `npm run typecheck` e `npm run build` concluídos sem erros.

### Ajuda durante o treino pelo WhatsApp — 2026-12-18 ✅
- [x] O contador de séries feitas saiu do canto superior direito do treino do Pai e da Mãe. No lugar, **Ajuda** mostra a foto do filho e abre a conversa dele no WhatsApp com uma mensagem pronta que cita o exercício exibido no momento.
- [x] A dúvida pode ser completada no texto ou enviada em áudio pelo próprio WhatsApp; o treino fica aberto para continuar ao voltar. A foto foi reduzida para 192 × 192 px, com 13,4 KB e sem metadados de localização, e incluída no cache do PWA.
- [x] `docs/DESIGN_SYSTEM.md` e `docs/USER_JOURNEY.md` atualizados. Conferido no navegador em 320px e 390px para os dois perfis: foto, área de toque, link, troca de exercício e ausência de transbordamento. `npm run typecheck` e `npm run build` concluídos sem erros.

### Hierarquia mais leve no treino dos pais — 2026-12-18 ✅
- [x] **Sair**, tempo decorrido e **Anterior/Próximo** perderam bordas e fundos; mantêm alvos de toque grandes. **Ajuda** ficou somente com a foto circular maior, sem caixa nem texto visível, com nome acessível.
- [x] A moldura da demonstração acompanha a proporção real da mídia, com **Toque para ampliar** abaixo da imagem; o modal não duplica a borda. **Próximo Exercício** segue destacado ao terminar as séries do exercício, sem duplicar a navegação de texto.
- [x] Botões do treino respondem ao toque com uma animação curta; com movimento reduzido, a resposta fica apenas na opacidade. `docs/DESIGN_SYSTEM.md` e `docs/USER_JOURNEY.md` atualizados. Conferido no navegador em 320px e 390px para Pai e Mãe, incluindo toque, troca de exercício, imagem, navegação e ausência de transbordamento; `npm run typecheck` e `npm run build` passaram.

### Treino A — Superior da Mãe no modo teste — 2026-12-19 ✅
- [x] O Treino A da Mãe agora tem supino inclinado (3 × 10, descanso de 90s), puxada alta (3 × 10, 90s), elevação lateral (3 × 15, 60s), remada na máquina (3 × 15, 90s) e abdominal com corda (3 × 20, 90s), com os cinco links de vídeo enviados.
- [x] Atualizado o recado do treino sobre os 20 minutos de esteira. Como não foram informadas cargas nem dicas específicas, esses campos iniciam vazios.
- [x] O modo teste migra a cópia salva no navegador uma única vez, atualizando apenas esse Treino A e acrescentando os cinco exercícios à biblioteca. Pai, Treino B, backups e histórico concluído permanecem; um Treino A antigo pausado é guardado no Backup para preservar seu progresso.
- [x] Adicionado suporte de vídeo MP4/WebM no app e identificação automática de vídeo ao cadastrar links no Admin. Os vídeos externos precisam de internet para carregar. `docs/DATA_MODEL.md`, `docs/DESIGN_SYSTEM.md`, `docs/USER_JOURNEY.md` e `docs/SETUP.md` atualizados. `npm run typecheck` e `npm run build` concluídos sem erros.

### Treino de parte inferior e ajustes no Treino A da Mãe — 2026-12-19 ✅
- [x] O Treino B da Mãe foi atualizado para **Parte de baixo do corpo**: agachamento no banco (3 × 15, 90s), extensão de quadril com halter (3 × 15, 90s), panturrilha num degrau (3 × 20, 60s), cadeira adutora (3 × 15, 60s) e equilíbrio (3 × 1 minuto, 60s de descanso; 30 segundos por perna com apoio na parede).
- [x] As orientações do banco e do movimento de quadril aparecem como recados específicos nos exercícios. Equilíbrio usa o cronômetro do app; o recado indica a troca de perna na metade do minuto.
- [x] Adicionado **Carregamento de halter** ao Treino A (3 séries de 10 passos de ida e volta por lado, 90s de descanso), com as instruções de carga leve e troca de mão. O abdominal com corda recebeu o recado para priorizar o movimento sem sentir as costas.
- [x] A migração local versão 3 atualiza os dois treinos, acrescenta as seis mídias à biblioteca e preserva títulos/ajustes editados no Treino A. Treinos antigos pausados ficam no Backup com o progresso preservado. Os links dos quatro MP4 e das duas imagens responderam com sucesso. `npm run typecheck` e `npm run build` passaram sem erros; o PWA foi gerado.

### Nome do treino da parte de cima da Mãe — 2026-12-19 ✅
- [x] O primeiro treino da Mãe agora se chama **Parte de cima do corpo**. A revisão 4 do modo teste aplica o novo título aos dados já salvos no navegador, preservando os exercícios, recados e demais campos do treino.

### Aquecimento no treino de parte de baixo da Mãe — 2026-12-19 ✅
- [x] Adicionado ao recado do treino B: “Faça 10min de aquecimento antes do treino, aqui a esteira vai ajudar a aquecer suas pernas pro treino B”. A revisão 5 do modo teste aplica o recado também aos dados já salvos no navegador. `npm run typecheck` e `npm run build` passaram; o PWA foi gerado.

### Nome do treino de parte de baixo da Mãe — 2026-12-19 ✅
- [x] Removido “Treino B” do título: o treino agora se chama **Parte de baixo do corpo**. A revisão 7 aplica o nome e o recado de aquecimento aos dados já salvos no navegador. `npm run typecheck` e `npm run build` passaram; o PWA foi gerado.

### Treinos reais do Pai e limpeza dos dados de exemplo — 2026-12-19 ✅
- [x] O treino de cima do Pai recebeu supino inclinado na máquina, remada apoiada na máquina, puxada alta neutra, elevação lateral, tríceps e bíceps na polia. O treino de baixo recebeu leg press, cadeira flexora, panturrilha unilateral com apoio, cadeira abdutora e caminhada unilateral com carga. Foram cadastrados os recados, séries, repetições, descansos e vídeos masculinos informados.
- [x] Removidos dos dados iniciais os treinos de demonstração, o backup de viagem, o rascunho futuro da Mãe, as sessões de histórico fictícias e os exercícios de exemplo. A revisão 8 também limpa esses registros do navegador; a biblioteca fica com exercícios usados nos treinos existentes. Treinos com sessão realmente pausada são preservados para que o andamento não se perca.
- [x] A lista real dos exercícios do Pai e da Mãe foi recebida. Os próximos ajustes podem partir do teste dos pais e do retorno deles.
- [x] `npm run typecheck` e `npm run build` concluídos sem erros; o app local respondeu em `/pai`.

### Página de teste no GitHub Pages — 2026-12-20 ✅
- [x] A página em `souugui.github.io/birl/` ficava vazia porque o GitHub Pages servia o código-fonte, enquanto o app precisa dos arquivos compilados pelo Vite.
- [x] O build agora usa `/birl/` no Pages, o React Router respeita esse caminho, os ícones e manifests usam endereços relativos e um fallback recupera rotas internas como Pai, Mãe e Admin.
- [x] Adicionado fluxo do GitHub Actions para verificar TypeScript, gerar `dist` e publicar o PWA ao atualizar `main`. O site foi publicado e validado em `https://souugui.github.io/birl/`: HTML, JavaScript, CSS e os dois manifests PWA respondem corretamente. Os dados ainda ficam separados por navegador até a conexão com o Firebase Spark.

### Ícones compartilhados e foto de Ajuda no GitHub Pages — 2026-12-20 ✅
- [x] Os links `/pai` e `/mae`, com e sem barra final, agora têm metadados de compartilhamento e o PNG da bengala correspondente; o app também seleciona o manifest correto ao trocar de perfil.
- [x] A foto de Ajuda usa o caminho base do site, para continuar visível no endereço publicado em `/birl/`.
- [x] `npm run typecheck` e `VITE_BASE_PATH=/birl/ npm run build` passaram; os arquivos de compartilhamento e a foto estão presentes no build.

---

## 4. Próximos Passos — Fase 3 (Quando aprovado para ir ao ar)
1. [ ] Testar os treinos com os pais e aplicar os ajustes que surgirem do uso.
2. [ ] Criar projeto no **Firebase Spark** sem cartão (seguindo `docs/SETUP.md`) e preencher `.env`.
3. [ ] Criar `firebase/firestore.rules` (via agente especialista `firestore-rules-author`), `firebase/firestore.indexes.json` e `firebase.json`.
4. [ ] Plugar SDK real do Firebase (`Firestore` com persistência offline + `Firebase Auth` para `/admin`) na camada `src/lib/`.
5. [ ] Publicar no **Firebase Hosting** gratuito e instalar os 2 PWAs (`/pai` e `/mae`) nos celulares Android dos pais.
