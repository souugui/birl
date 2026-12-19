# DATA_MODEL.md — Modelo de Dados (Cloud Firestore)

> **Fonte Única da Verdade:** Toda alteração em coleções ou campos abaixo **deve** ser refletida em `src/types/` (e vice-versa).
> Nomes de coleções e campos são em **Inglês (camelCase)** no código/banco, conforme `AGENTS.md`.

---

## 1. Visão Geral das Coleções

Usamos **4 coleções de nível raiz** no Cloud Firestore para manter consultas simples, rápidas e com baixíssimo consumo de leituras (bem abaixo do limite gratuito de 50.000 leituras/dia do Firebase Spark):

```mermaid
erDiagram
    ATHLETES ||--o{ WORKOUTS : "recebe"
    ATHLETES ||--o{ WORKOUT_SESSIONS : "registra"
    EXERCISES ||--o{ WORKOUTS : "referenciado em items"
    WORKOUTS ||--o{ WORKOUT_SESSIONS : "origina"
```

1. `athletes` — Perfis dos pais (`pai` e `mae`).
2. `exercises` — Biblioteca compartilhada de exercícios com GIFs e dicas de execução.
3. `workouts` — Treinos prescritos pelo admin para um perfil específico (ex.: "Treino A — Pernas").
4. `workoutSessions` — Histórico de cada treino executado (com cargas, repetições e tempos reais feitos).

---

## 2. Detalhamento das Coleções

### 2.1. `athletes/{athleteId}`
Guarda as configurações básicas de cada perfil. IDs fixos iniciais: `pai` e `mae`.

| Campo | Tipo | Obrigatório | Descrição |
| :--- | :--- | :---: | :--- |
| `id` | `string` | Sim | Igual ao ID do documento (`"pai"` ou `"mae"`) |
| `name` | `string` | Sim | Rótulo curto do perfil no Admin (ex.: `"Pai"`, `"Mãe"`) |
| `greetingTitle` | `string` | Sim | Mensagem principal exibida no topo do app (totalmente editável no `/admin`, ex.: `"Olá, Pai!"`) |
| `greetingSubtitle` | `string` | Sim | Mensagem secundária abaixo do título (totalmente editável no `/admin`, ex.: `"Escolha o treino de hoje"`) |
| `themeColor` | `"cobalt" \| "salmon"` | Sim | Identificador do tema visual (`"cobalt"` para Pai `#19297C` ou `"salmon"` para Mãe `#FE938C`) |
| `active` | `boolean` | Sim | Se o perfil está ativo |
| `updatedAt` | `Timestamp` | Sim | Data da última atualização |

**Exemplo:**
```json
{
  "id": "pai",
  "name": "Pai",
  "greetingTitle": "Olá, Pai!",
  "greetingSubtitle": "Escolha o treino de hoje e bom treino!",
  "themeColor": "cobalt",
  "active": true,
  "updatedAt": "2026-12-15T18:00:00Z"
}
```

---

### 2.2. `exercises/{exerciseId}`
Biblioteca central de exercícios cadastrados no `/admin`. Pode ser usada tanto nos treinos do Pai quanto nos da Mãe.

| Campo | Tipo | Obrigatório | Descrição |
| :--- | :--- | :---: | :--- |
| `id` | `string` | Sim | ID do documento (gerado automaticamente pelo Firestore) |
| `name` | `string` | Sim | Nome claro em português (ex.: `"Supino Reto com Halteres"`) |
| `muscleGroup` | `string` | Sim | Grupo muscular para filtro no admin (ex.: `"Peito"`, `"Costas"`, `"Pernas"`, `"Ombros"`, `"Braços"`, `"Core"`, `"Mobilidade"`) |
| `mediaUrl` | `string` | Não | URL externa de GIF, imagem ou vídeo MP4/WebM; ou caminho local (ex.: `"/exercises/supino-halteres.webp"`) |
| `mediaType` | `"gif" \| "webp" \| "image" \| "video"` | Não | Tipo da mídia para renderização correta |
| `cues` | `string[]` | Não | Lista curta (1 a 3 itens) de dicas simples de execução (ex.: `"Coluna apoiada no banco"`, `"Desça devagar"`) |
| `defaultRestSeconds` | `number` | Sim | Tempo de descanso padrão em segundos (ex.: `60`, `90`) |
| `createdAt` | `Timestamp` | Sim | Data de criação |
| `updatedAt` | `Timestamp` | Sim | Data da última atualização |

**Exemplo:**
```json
{
  "id": "ex_agachamento_cadeira",
  "name": "Agachamento na Cadeira",
  "muscleGroup": "Pernas",
  "mediaUrl": "/exercises/agachamento-cadeira.webp",
  "mediaType": "webp",
  "cues": [
    "Pés na largura dos ombros",
    "Sente devagar sem jogar o corpo",
    "Suba empurrando o chão com os calcanhares"
  ],
  "defaultRestSeconds": 60,
  "createdAt": "2026-12-15T18:00:00Z",
  "updatedAt": "2026-12-15T18:00:00Z"
}
```

---

### 2.3. `workouts/{workoutId}`
Um treino prescrito para um dos pais (ex.: "Treino A — Superior"). Os exercícios vão **embutidos no array `items`** com um snapshot leve do nome/mídia para que o celular carregue o treino inteiro em **apenas 1 leitura do Firestore** e funcione 100% offline.

| Campo | Tipo | Obrigatório | Descrição |
| :--- | :--- | :---: | :--- |
| `id` | `string` | Sim | ID do documento |
| `athleteId` | `"pai" \| "mae"` | Sim | Para quem é este treino |
| `title` | `string` | Sim | Nome do treino (ex.: `"Treino A — Pernas e Costas"`) |
| `subtitle` | `string` | Não | Descrição curta ou dia sugerido (ex.: `"Segunda e Quinta • ~40 min"`) |
| `order` | `number` | Sim | Ordem de exibição na tela inicial do aluno (`0, 1, 2...`) |
| `isActive` | `boolean` | Sim | Se aparece na lista do aluno (permite arquivar treinos antigos sem apagar) |
| `notes` | `string` | Não | Recado geral do treinador para o treino (ex.: `"Comece com 5 min de caminhada leve"`) |
| `items` | `WorkoutExerciseItem[]` | Sim | Lista ordenada de exercícios do treino |
| `createdAt` | `Timestamp` | Sim | Data de criação |
| `updatedAt` | `Timestamp` | Sim | Data da última edição |

#### Estrutura de cada item em `items` (`WorkoutExerciseItem`):
| Campo | Tipo | Obrigatório | Descrição |
| :--- | :--- | :---: | :--- |
| `itemId` | `string` | Sim | ID único do item dentro do treino (útil para reordenação drag/drop) |
| `exerciseId` | `string` | Sim | Referência ao documento em `exercises` |
| `exerciseName` | `string` | Sim | Snapshot do nome do exercício (para leitura rápida offline) |
| `mediaUrl` | `string` | Não | Snapshot da URL do GIF, imagem ou vídeo |
| `cues` | `string[]` | Não | Snapshot das dicas de execução |
| `targetSets` | `number` | Sim | Quantidade de séries prescritas (ex.: `3`) |
| `targetReps` | `string` | Sim | Meta em texto: repetições (`"10"`, `"10-12"`) ou duração (`"30 seg"`, `"90 seg"`). O formato de tempo já era aceito; o painel oferece escolha entre repetições e minutos/segundos sem criar outro campo. |
| `suggestedWeightKg` | `number \| null` | Não | Carga sugerida inicial em kg (`null` se for peso corporal) |
| `restSeconds` | `number` | Sim | Tempo de descanso entre séries em segundos (ex.: `60`) |
| `coachNote` | `string` | Não | Observação específica para aquele pai/mãe (ex.: `"Não dobrar demais o joelho esquerdo"`) |

---

### 2.4. `workoutSessions/{sessionId}`
Registro de uma sessão de treino feita pelo pai ou pela mãe. Serve tanto para mostrar a **"última carga usada"** no próximo treino quanto para você acompanhar a evolução no `/admin`.

| Campo | Tipo | Obrigatório | Descrição |
| :--- | :--- | :---: | :--- |
| `id` | `string` | Sim | ID do documento |
| `athleteId` | `"pai" \| "mae"` | Sim | Quem realizou o treino |
| `workoutId` | `string` | Sim | ID do treino prescrito (`workouts/{id}`) |
| `workoutTitle` | `string` | Sim | Nome do treino no momento da execução |
| `status` | `"in_progress" \| "completed"` | Sim | Estado da sessão (permite retomar se o app fechar no meio) |
| `startedAt` | `Timestamp` | Sim | Hora de início |
| `completedAt` | `Timestamp \| null` | Não | Hora de conclusão |
| `durationMinutes` | `number \| null` | Não | Duração total calculada ao finalizar |
| `exercises` | `LoggedExercise[]` | Sim | Séries registradas por exercício |
| `athleteFeedback` | `"easy" \| "good" \| "hard" \| null` | Não | Percepção simples de esforço ao final ("Leve", "Bom", "Pesado") |
| `hasAudioFeedback` | `boolean` | Sim | Indica se o pai/mãe gravou um recado de voz opcional nesta sessão |
| `audioDurationSeconds` | `number \| null` | Não | Duração do áudio gravado (máx. 45s) |

---

### 2.5. `sessionAudios/{sessionId}` *(Opcional — Recado de Voz 100% Gratuito)*
Coleção separada para guardar o áudio comprimido (WebM/Opus em baixa taxa de bits ~16–24 kbps, até 45 segundos ≈ 60–140 KB em Base64) sem pesar nas listagens do histórico e **sem exigir Firebase Cloud Storage (cartão de crédito)**.

| Campo | Tipo | Obrigatório | Descrição |
| :--- | :--- | :---: | :--- |
| `sessionId` | `string` | Sim | Igual ao ID do documento em `workoutSessions` |
| `athleteId` | `"pai" \| "mae"` | Sim | Quem gravou o recado |
| `mimeType` | `string` | Sim | Formato gravado pelo navegador (ex.: `"audio/webm;codecs=opus"` ou `"audio/mp4"`) |
| `audioBase64` | `string` | Sim | Conteúdo do áudio codificado em Base64 (limite estrito de tamanho para caber com folga no limite de 1 MB do Firestore) |
| `durationSeconds` | `number` | Sim | Duração em segundos (máx. 45s) |
| `createdAt` | `Timestamp` | Sim | Data da gravação |

#### Estrutura de `LoggedExercise`:
| Campo | Tipo | Obrigatório | Descrição |
| :--- | :--- | :---: | :--- |
| `itemId` | `string` | Sim | Corresponde ao `itemId` do treino |
| `exerciseId` | `string` | Sim | ID do exercício |
| `exerciseName` | `string` | Sim | Nome do exercício |
| `sets` | `LoggedSet[]` | Sim | Lista de séries desta execução |

#### Estrutura de `LoggedSet`:
| Campo | Tipo | Obrigatório | Descrição |
| :--- | :--- | :---: | :--- |
| `setNumber` | `number` | Sim | Número da série (`1, 2, 3...`) |
| `weightKg` | `number \| null` | Não | Carga utilizada em kg |
| `reps` | `number \| null` | Não | Repetições realizadas |
| `durationSeconds` | `number \| null` | Não | Tempo efetivamente cronometrado na série, em segundos. Ausente/nulo em séries por repetições ou quando a série por tempo foi concluída sem iniciar o cronômetro. |
| `completed` | `boolean` | Sim | Se a série foi marcada como concluída (`✓`) |
| `completedAt` | `Timestamp \| null` | Não | Momento em que a série foi concluída |

---

## 3. Índices Previstos no Firestore

Para manter consultas rápidas (configurados em `firebase/firestore.indexes.json` na Fase 2):
- `workouts`: índice composto `(athleteId ASC, isActive ASC, order ASC)` — lista os treinos ativos do Pai ou da Mãe na ordem correta.
- `workoutSessions`: índice composto `(athleteId ASC, startedAt DESC)` — lista o histórico recente de cada perfil.
- `workoutSessions`: índice composto `(athleteId ASC, workoutId ASC, completedAt DESC)` — busca rapidamente a última carga usada naquele mesmo treino.

---

## 4. Modelo Conceitual de Regras de Segurança

*(As regras reais serão geradas em `firebase/firestore.rules` na Fase 2 com validação estrita de tipos e tamanhos.)*

| Coleção | Leitura (`read`) | Escrita (`create / update / delete`) |
| :--- | :--- | :--- |
| `athletes` | Pública para o app (`/pai`, `/mae`) e Admin | **Somente Admin autenticado** (Firebase Auth) |
| `exercises` | Pública para o app e Admin | **Somente Admin autenticado** |
| `workouts` | Pública para o app e Admin | **Somente Admin autenticado** |
| `workoutSessions` | Pública para o app e Admin | App pode criar/atualizar sessões válidas de `pai` ou `mae` (com limite de tamanho e campos permitidos); **somente Admin pode deletar** |
| `sessionAudios` | Pública para o app e Admin | App pode criar áudio válido de `pai` ou `mae` (com limite estrito de tamanho ≤ 350 KB e duração ≤ 45s); **somente Admin pode deletar** |

> **Observação:** Em uma etapa futura, se quiser restringir ainda mais a leitura/escrita dos pais sem criar tela de senha, podemos usar Firebase Auth Anônimo + validação ou URLs com token secreto. Para o uso familiar inicial, o modelo acima equilibra simplicidade total para os pais e proteção contra alterações nos treinos prescritos.
