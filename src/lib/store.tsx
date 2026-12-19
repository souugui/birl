import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  Athlete,
  AthleteId,
  Exercise,
  SessionAudio,
  Workout,
  WorkoutSession,
} from '../types';
import {
  INITIAL_ATHLETES,
  INITIAL_EXERCISES,
  INITIAL_SESSIONS,
  INITIAL_WORKOUTS,
} from './seedData';

const STORAGE_KEY = 'birl_local_db_v1';
const DEMO_DATA_REVISION = 8;
const FATHER_WORKOUT_A_ID = 'wk-pai-a';
const FATHER_WORKOUT_B_ID = 'wk-pai-b';
const MOTHER_WORKOUT_A_ID = 'wk-mae-a';
const MOTHER_WORKOUT_B_ID = 'wk-mae-b';
const LEGACY_FATHER_WORKOUT_A_ID = 'wk-pai-a-previous';
const LEGACY_FATHER_WORKOUT_B_ID = 'wk-pai-b-previous';
const LEGACY_MOTHER_WORKOUT_A_ID = 'wk-mae-a-previous';
const LEGACY_MOTHER_WORKOUT_B_ID = 'wk-mae-b-previous';
const LEGACY_PLACEHOLDER_WORKOUT_IDS = new Set(['wk-pai-backup', 'wk-mae-proximo']);
const LEGACY_DEMO_SESSION_IDS = new Set(['sess-demo-pai-1', 'sess-demo-mae-1']);
const MOTHER_ABDOMINAL_EXERCISE_ID = 'ex-mae-abdominal-corda';
const MOTHER_CARRY_EXERCISE_ID = 'ex-mae-carregamento-halter';

interface LocalDatabase {
  demoDataRevision: number;
  athletes: Record<AthleteId, Athlete>;
  exercises: Exercise[];
  workouts: Workout[];
  sessions: WorkoutSession[];
  sessionAudios: Record<string, SessionAudio>;
}

function getDefaultDb(): LocalDatabase {
  return {
    demoDataRevision: DEMO_DATA_REVISION,
    athletes: INITIAL_ATHLETES,
    exercises: INITIAL_EXERCISES,
    workouts: INITIAL_WORKOUTS,
    sessions: INITIAL_SESSIONS,
    sessionAudios: {},
  };
}

function migrateDemoData(db: LocalDatabase): LocalDatabase {
  if (db.demoDataRevision >= DEMO_DATA_REVISION) return db;

  const latestFatherWorkoutA = INITIAL_WORKOUTS.find(
    (workout) => workout.id === FATHER_WORKOUT_A_ID,
  );
  const latestFatherWorkoutB = INITIAL_WORKOUTS.find(
    (workout) => workout.id === FATHER_WORKOUT_B_ID,
  );
  const latestMotherWorkoutA = INITIAL_WORKOUTS.find(
    (workout) => workout.id === MOTHER_WORKOUT_A_ID,
  );
  const latestMotherWorkoutB = INITIAL_WORKOUTS.find(
    (workout) => workout.id === MOTHER_WORKOUT_B_ID,
  );
  if (!latestFatherWorkoutA || !latestFatherWorkoutB || !latestMotherWorkoutA || !latestMotherWorkoutB) {
    return { ...db, demoDataRevision: DEMO_DATA_REVISION };
  }

  const previousFatherWorkoutA = db.workouts.find(
    (workout) => workout.id === FATHER_WORKOUT_A_ID,
  );
  const previousFatherWorkoutB = db.workouts.find(
    (workout) => workout.id === FATHER_WORKOUT_B_ID,
  );
  const previousMotherWorkoutA = db.workouts.find(
    (workout) => workout.id === MOTHER_WORKOUT_A_ID,
  );
  const previousMotherWorkoutB = db.workouts.find(
    (workout) => workout.id === MOTHER_WORKOUT_B_ID,
  );
  const hasPausedWorkout = (workoutId: string) => db.sessions.some(
    (session) => session.workoutId === workoutId && session.status === 'in_progress',
  );
  const pausedPreviousA = previousMotherWorkoutA && hasPausedWorkout(MOTHER_WORKOUT_A_ID);
  const pausedPreviousB = previousMotherWorkoutB && hasPausedWorkout(MOTHER_WORKOUT_B_ID);
  const pausedPreviousFatherA = previousFatherWorkoutA && hasPausedWorkout(FATHER_WORKOUT_A_ID);
  const pausedPreviousFatherB = previousFatherWorkoutB && hasPausedWorkout(FATHER_WORKOUT_B_ID);
  const fatherWorkoutOrders = db.workouts
    .filter((workout) => workout.athleteId === 'pai')
    .map((workout) => workout.order);
  let nextFatherBackupOrder = Math.max(-1, ...fatherWorkoutOrders) + 1;
  const motherWorkoutOrders = db.workouts
    .filter((workout) => workout.athleteId === 'mae')
    .map((workout) => workout.order);
  let nextBackupOrder = Math.max(-1, ...motherWorkoutOrders) + 1;
  const previousWorkoutBackups: Workout[] = [];

  if (pausedPreviousFatherA) {
    previousWorkoutBackups.push({
      ...previousFatherWorkoutA,
      id: LEGACY_FATHER_WORKOUT_A_ID,
      title: `${previousFatherWorkoutA.title} (anterior)`,
      isActive: false,
      order: nextFatherBackupOrder++,
    });
  }
  if (pausedPreviousFatherB) {
    previousWorkoutBackups.push({
      ...previousFatherWorkoutB,
      id: LEGACY_FATHER_WORKOUT_B_ID,
      title: `${previousFatherWorkoutB.title} (anterior)`,
      isActive: false,
      order: nextFatherBackupOrder++,
    });
  }
  if (pausedPreviousA) {
    previousWorkoutBackups.push({
      ...previousMotherWorkoutA,
      id: LEGACY_MOTHER_WORKOUT_A_ID,
      title: `${previousMotherWorkoutA.title} (anterior)`,
      isActive: false,
      order: nextBackupOrder++,
    });
  }
  if (pausedPreviousB) {
    previousWorkoutBackups.push({
      ...previousMotherWorkoutB,
      id: LEGACY_MOTHER_WORKOUT_B_ID,
      title: `${previousMotherWorkoutB.title} (anterior)`,
      isActive: false,
      order: nextBackupOrder++,
    });
  }
  const pausedPlaceholderWorkoutIdByOriginalId = new Map<string, string>();
  for (const workout of db.workouts) {
    if (!LEGACY_PLACEHOLDER_WORKOUT_IDS.has(workout.id) || !hasPausedWorkout(workout.id)) continue;
    const pausedId = `${workout.id}-paused`;
    pausedPlaceholderWorkoutIdByOriginalId.set(workout.id, pausedId);
    previousWorkoutBackups.push({
      ...workout,
      id: pausedId,
      title: `${workout.title} (sessão pausada)`,
      isActive: false,
      order: workout.athleteId === 'pai' ? nextFatherBackupOrder++ : nextBackupOrder++,
    });
  }

  const latestAbdominalItem = latestMotherWorkoutA.items.find(
    (item) => item.exerciseId === MOTHER_ABDOMINAL_EXERCISE_ID,
  );
  const latestCarryItem = latestMotherWorkoutA.items.find(
    (item) => item.exerciseId === MOTHER_CARRY_EXERCISE_ID,
  );

  const migratedMotherWorkoutA = db.demoDataRevision < 2
    ? {
        ...latestMotherWorkoutA,
        ...(previousMotherWorkoutA && previousMotherWorkoutA.title !== 'Treino A — Pernas e Postura'
          ? { title: previousMotherWorkoutA.title }
          : {}),
        ...(previousMotherWorkoutA?.notes && previousMotherWorkoutA.notes !== 'Respire fundo entre as séries e faça sem pressa.'
          ? { notes: previousMotherWorkoutA.notes }
          : {}),
        ...(previousMotherWorkoutA
          ? {
              isActive: previousMotherWorkoutA.isActive,
              order: previousMotherWorkoutA.order,
              createdAt: previousMotherWorkoutA.createdAt,
            }
          : {}),
      }
    : {
        ...latestMotherWorkoutA,
        ...previousMotherWorkoutA,
        items: [
          ...(previousMotherWorkoutA?.items ?? latestMotherWorkoutA.items).map((item) =>
            item.exerciseId === MOTHER_ABDOMINAL_EXERCISE_ID && latestAbdominalItem?.coachNote
              ? { ...item, coachNote: latestAbdominalItem.coachNote }
              : item,
          ),
          ...((previousMotherWorkoutA?.items.some(
            (item) => item.exerciseId === MOTHER_CARRY_EXERCISE_ID,
          ) || !latestCarryItem)
            ? []
            : [latestCarryItem]),
        ],
        updatedAt: new Date().toISOString(),
      };
  const renamedMotherWorkoutA = {
    ...migratedMotherWorkoutA,
    title: latestMotherWorkoutA.title,
    updatedAt: new Date().toISOString(),
  };

  const previousDefaultMotherWorkoutBTitle = 'Treino B — Braços, Ombros e Mobilidade';
  const migratedMotherWorkoutB = {
    ...latestMotherWorkoutB,
    ...(previousMotherWorkoutB && previousMotherWorkoutB.title !== previousDefaultMotherWorkoutBTitle
      ? { title: previousMotherWorkoutB.title }
      : {}),
    ...(previousMotherWorkoutB?.notes ? { notes: previousMotherWorkoutB.notes } : {}),
    ...(previousMotherWorkoutB?.subtitle && previousMotherWorkoutB.subtitle !== 'Intercalar com Treino A • ~30 min'
      ? { subtitle: previousMotherWorkoutB.subtitle }
      : {}),
    ...(previousMotherWorkoutB
      ? {
          isActive: previousMotherWorkoutB.isActive,
          order: previousMotherWorkoutB.order,
          createdAt: previousMotherWorkoutB.createdAt,
        }
      : {}),
    title: latestMotherWorkoutB.title,
    notes: latestMotherWorkoutB.notes,
    updatedAt: new Date().toISOString(),
  };

  const migratedFatherWorkoutA = {
    ...latestFatherWorkoutA,
    ...(previousFatherWorkoutA
      ? {
          isActive: previousFatherWorkoutA.isActive,
          order: previousFatherWorkoutA.order,
          createdAt: previousFatherWorkoutA.createdAt,
        }
      : {}),
    updatedAt: new Date().toISOString(),
  };
  const migratedFatherWorkoutB = {
    ...latestFatherWorkoutB,
    ...(previousFatherWorkoutB
      ? {
          isActive: previousFatherWorkoutB.isActive,
          order: previousFatherWorkoutB.order,
          createdAt: previousFatherWorkoutB.createdAt,
        }
      : {}),
    updatedAt: new Date().toISOString(),
  };

  const replacements = new Map<string, Workout>([
    [FATHER_WORKOUT_A_ID, migratedFatherWorkoutA],
    [FATHER_WORKOUT_B_ID, migratedFatherWorkoutB],
    [MOTHER_WORKOUT_A_ID, renamedMotherWorkoutA],
    [MOTHER_WORKOUT_B_ID, migratedMotherWorkoutB],
  ]);
  const workouts = db.workouts.flatMap((workout) => {
    const replacement = replacements.get(workout.id);
    if (replacement) return [replacement];
    if (LEGACY_PLACEHOLDER_WORKOUT_IDS.has(workout.id)) return [];
    return [workout];
  });

  for (const latestWorkout of [
    migratedFatherWorkoutA,
    migratedFatherWorkoutB,
    renamedMotherWorkoutA,
    migratedMotherWorkoutB,
  ]) {
    if (!workouts.some((workout) => workout.id === latestWorkout.id)) {
      workouts.push(latestWorkout);
    }
  }
  workouts.push(...previousWorkoutBackups);

  const requiredExerciseIds = new Set(workouts.flatMap((workout) =>
    workout.items.map((item) => item.exerciseId),
  ));
  const existingExerciseIds = new Set(db.exercises.map((exercise) => exercise.id));
  const newExercises = INITIAL_EXERCISES.filter(
    (exercise) => requiredExerciseIds.has(exercise.id) && !existingExerciseIds.has(exercise.id),
  );
  const exercises = db.exercises.filter((exercise) => requiredExerciseIds.has(exercise.id));
  const demoSessionIds = LEGACY_DEMO_SESSION_IDS;

  return {
    ...db,
    demoDataRevision: DEMO_DATA_REVISION,
    exercises: [...exercises, ...newExercises],
    workouts,
    sessions: db.sessions.filter((session) => !demoSessionIds.has(session.id)).map((session) => {
      if (session.status !== 'in_progress') return session;
      if (pausedPreviousFatherA && session.workoutId === FATHER_WORKOUT_A_ID) {
        return { ...session, workoutId: LEGACY_FATHER_WORKOUT_A_ID };
      }
      if (pausedPreviousFatherB && session.workoutId === FATHER_WORKOUT_B_ID) {
        return { ...session, workoutId: LEGACY_FATHER_WORKOUT_B_ID };
      }
      const pausedPlaceholderWorkoutId = pausedPlaceholderWorkoutIdByOriginalId.get(session.workoutId);
      if (pausedPlaceholderWorkoutId) {
        return { ...session, workoutId: pausedPlaceholderWorkoutId };
      }
      if (pausedPreviousA && session.workoutId === MOTHER_WORKOUT_A_ID) {
        return { ...session, workoutId: LEGACY_MOTHER_WORKOUT_A_ID };
      }
      if (pausedPreviousB && session.workoutId === MOTHER_WORKOUT_B_ID) {
        return { ...session, workoutId: LEGACY_MOTHER_WORKOUT_B_ID };
      }
      return session;
    }),
    sessionAudios: Object.fromEntries(
      Object.entries(db.sessionAudios).filter(([sessionId]) => !demoSessionIds.has(sessionId)),
    ),
  };
}

function loadDb(): LocalDatabase {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultDb();
    const parsed = JSON.parse(raw) as Partial<LocalDatabase>;
    const db: LocalDatabase = {
      demoDataRevision: parsed.demoDataRevision ?? 1,
      athletes: parsed.athletes ?? INITIAL_ATHLETES,
      exercises: parsed.exercises ?? INITIAL_EXERCISES,
      workouts: parsed.workouts ?? INITIAL_WORKOUTS,
      sessions: parsed.sessions ?? INITIAL_SESSIONS,
      sessionAudios: parsed.sessionAudios ?? {},
    };
    const migrated = migrateDemoData(db);
    if (migrated !== db) saveDb(migrated);
    return migrated;
  } catch {
    return getDefaultDb();
  }
}

function saveDb(db: LocalDatabase): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Storage quota exceeded — ignore gracefully in demo mode
  }
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

interface BirlStoreValue {
  athletes: Record<AthleteId, Athlete>;
  exercises: Exercise[];
  workouts: Workout[];
  sessions: WorkoutSession[];
  sessionAudios: Record<string, SessionAudio>;
  updateAthleteGreeting: (
    athleteId: AthleteId,
    greetingTitle: string,
    greetingSubtitle: string,
  ) => void;
  upsertExercise: (exercise: Exercise) => void;
  deleteExercise: (exerciseId: string) => void;
  upsertWorkout: (workout: Workout) => void;
  toggleWorkoutActive: (workoutId: string) => void;
  duplicateWorkout: (workoutId: string, targetAthleteId?: AthleteId) => Workout | null;
  deleteWorkout: (workoutId: string) => void;
  upsertSession: (session: WorkoutSession) => void;
  deleteSession: (sessionId: string) => void;
  saveSessionAudio: (audio: SessionAudio) => void;
  deleteSessionAudio: (sessionId: string) => void;
  resetDemoData: () => void;
}

const BirlStoreContext = createContext<BirlStoreValue | null>(null);

export function BirlStoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<LocalDatabase>(() => loadDb());

  const commit = useCallback((updater: (prev: LocalDatabase) => LocalDatabase) => {
    setDb((prev) => {
      const next = updater(prev);
      saveDb(next);
      return next;
    });
  }, []);

  // Sync live across browser tabs (/admin open side-by-side with /pai or /mae)
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setDb(loadDb());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const updateAthleteGreeting = useCallback(
    (athleteId: AthleteId, greetingTitle: string, greetingSubtitle: string) => {
      commit((prev) => ({
        ...prev,
        athletes: {
          ...prev.athletes,
          [athleteId]: {
            ...prev.athletes[athleteId],
            greetingTitle: greetingTitle.trim() || prev.athletes[athleteId].greetingTitle,
            greetingSubtitle: greetingSubtitle.trim(),
            updatedAt: new Date().toISOString(),
          },
        },
      }));
    },
    [commit],
  );

  const upsertExercise = useCallback(
    (exercise: Exercise) => {
      commit((prev) => {
        const exists = prev.exercises.some((e) => e.id === exercise.id);
        const exercises = exists
          ? prev.exercises.map((e) => (e.id === exercise.id ? exercise : e))
          : [exercise, ...prev.exercises];
        return { ...prev, exercises };
      });
    },
    [commit],
  );

  const deleteExercise = useCallback(
    (exerciseId: string) => {
      commit((prev) => ({
        ...prev,
        exercises: prev.exercises.filter((e) => e.id !== exerciseId),
      }));
    },
    [commit],
  );

  const upsertWorkout = useCallback(
    (workout: Workout) => {
      commit((prev) => {
        const exists = prev.workouts.some((w) => w.id === workout.id);
        const workouts = exists
          ? prev.workouts.map((w) => (w.id === workout.id ? workout : w))
          : [...prev.workouts, workout];
        return { ...prev, workouts };
      });
    },
    [commit],
  );

  const toggleWorkoutActive = useCallback(
    (workoutId: string) => {
      commit((prev) => ({
        ...prev,
        workouts: prev.workouts.map((w) =>
          w.id === workoutId
            ? { ...w, isActive: !w.isActive, updatedAt: new Date().toISOString() }
            : w,
        ),
      }));
    },
    [commit],
  );

  const duplicateWorkout = useCallback(
    (workoutId: string, targetAthleteId?: AthleteId): Workout | null => {
      let created: Workout | null = null;
      commit((prev) => {
        const source = prev.workouts.find((w) => w.id === workoutId);
        if (!source) return prev;
        const athleteId = targetAthleteId ?? source.athleteId;
        const now = new Date().toISOString();
        const sameProfileCount = prev.workouts.filter(
          (w) => w.athleteId === athleteId,
        ).length;
        created = {
          ...source,
          id: generateId('wk'),
          athleteId,
          title:
            targetAthleteId && targetAthleteId !== source.athleteId
              ? `${source.title} (Cópia)`
              : `${source.title} (Cópia)`,
          order: sameProfileCount,
          isActive: false,
          items: source.items.map((item) => ({
            ...item,
            itemId: generateId('item'),
          })),
          createdAt: now,
          updatedAt: now,
        };
        return { ...prev, workouts: [...prev.workouts, created] };
      });
      return created;
    },
    [commit],
  );

  const deleteWorkout = useCallback(
    (workoutId: string) => {
      commit((prev) => ({
        ...prev,
        workouts: prev.workouts.filter((w) => w.id !== workoutId),
      }));
    },
    [commit],
  );

  const upsertSession = useCallback(
    (session: WorkoutSession) => {
      commit((prev) => {
        const exists = prev.sessions.some((s) => s.id === session.id);
        const sessions = exists
          ? prev.sessions.map((s) => (s.id === session.id ? session : s))
          : [session, ...prev.sessions];
        return { ...prev, sessions };
      });
    },
    [commit],
  );

  const deleteSession = useCallback(
    (sessionId: string) => {
      commit((prev) => {
        const nextAudios = { ...prev.sessionAudios };
        delete nextAudios[sessionId];
        return {
          ...prev,
          sessions: prev.sessions.filter((s) => s.id !== sessionId),
          sessionAudios: nextAudios,
        };
      });
    },
    [commit],
  );

  const saveSessionAudio = useCallback(
    (audio: SessionAudio) => {
      commit((prev) => ({
        ...prev,
        sessionAudios: {
          ...prev.sessionAudios,
          [audio.sessionId]: audio,
        },
        sessions: prev.sessions.map((s) =>
          s.id === audio.sessionId
            ? {
                ...s,
                hasAudioFeedback: true,
                audioDurationSeconds: audio.durationSeconds,
              }
            : s,
        ),
      }));
    },
    [commit],
  );

  const deleteSessionAudio = useCallback(
    (sessionId: string) => {
      commit((prev) => {
        const nextAudios = { ...prev.sessionAudios };
        delete nextAudios[sessionId];
        return {
          ...prev,
          sessionAudios: nextAudios,
          sessions: prev.sessions.map((s) =>
            s.id === sessionId
              ? { ...s, hasAudioFeedback: false, audioDurationSeconds: null }
              : s,
          ),
        };
      });
    },
    [commit],
  );

  const resetDemoData = useCallback(() => {
    const fresh = getDefaultDb();
    saveDb(fresh);
    setDb(fresh);
  }, []);

  const value = useMemo<BirlStoreValue>(
    () => ({
      athletes: db.athletes,
      exercises: db.exercises,
      workouts: db.workouts,
      sessions: db.sessions,
      sessionAudios: db.sessionAudios,
      updateAthleteGreeting,
      upsertExercise,
      deleteExercise,
      upsertWorkout,
      toggleWorkoutActive,
      duplicateWorkout,
      deleteWorkout,
      upsertSession,
      deleteSession,
      saveSessionAudio,
      deleteSessionAudio,
      resetDemoData,
    }),
    [
      db,
      updateAthleteGreeting,
      upsertExercise,
      deleteExercise,
      upsertWorkout,
      toggleWorkoutActive,
      duplicateWorkout,
      deleteWorkout,
      upsertSession,
      deleteSession,
      saveSessionAudio,
      deleteSessionAudio,
      resetDemoData,
    ],
  );

  return (
    <BirlStoreContext.Provider value={value}>
      {children}
    </BirlStoreContext.Provider>
  );
}

export function useBirlStore(): BirlStoreValue {
  const ctx = useContext(BirlStoreContext);
  if (!ctx) {
    throw new Error('useBirlStore must be used inside BirlStoreProvider');
  }
  return ctx;
}
