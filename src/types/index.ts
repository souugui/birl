export type AthleteId = 'pai' | 'mae';

export type ThemeColor = 'cobalt' | 'salmon';

export type MuscleGroup =
  | 'Pernas'
  | 'Peito'
  | 'Costas'
  | 'Ombros'
  | 'Braços'
  | 'Core'
  | 'Mobilidade';

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'Pernas',
  'Peito',
  'Costas',
  'Ombros',
  'Braços',
  'Core',
  'Mobilidade',
];

export type MediaType = 'gif' | 'webp' | 'image' | 'video';

export type FeedbackLevel = 'easy' | 'good' | 'hard';

export interface Athlete {
  id: AthleteId;
  name: string;
  greetingTitle: string;
  greetingSubtitle: string;
  themeColor: ThemeColor;
  active: boolean;
  updatedAt: string;
}

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  mediaUrl?: string;
  mediaType?: MediaType;
  cues: string[];
  defaultRestSeconds: number;
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutExerciseItem {
  itemId: string;
  exerciseId: string;
  exerciseName: string;
  mediaUrl?: string;
  cues: string[];
  targetSets: number;
  targetReps: string;
  suggestedWeightKg: number | null;
  restSeconds: number;
  coachNote?: string;
}

export interface Workout {
  id: string;
  athleteId: AthleteId;
  title: string;
  subtitle?: string;
  order: number;
  isActive: boolean;
  notes?: string;
  items: WorkoutExerciseItem[];
  createdAt: string;
  updatedAt: string;
}

export interface LoggedSet {
  setNumber: number;
  weightKg: number | null;
  reps: number | null;
  durationSeconds?: number | null;
  completed: boolean;
  completedAt: string | null;
}

export interface LoggedExercise {
  itemId: string;
  exerciseId: string;
  exerciseName: string;
  sets: LoggedSet[];
}

export interface WorkoutSession {
  id: string;
  athleteId: AthleteId;
  workoutId: string;
  workoutTitle: string;
  status: 'in_progress' | 'completed';
  startedAt: string;
  completedAt: string | null;
  durationMinutes: number | null;
  exercises: LoggedExercise[];
  athleteFeedback: FeedbackLevel | null;
  hasAudioFeedback: boolean;
  audioDurationSeconds: number | null;
}

export interface SessionAudio {
  sessionId: string;
  athleteId: AthleteId;
  mimeType: string;
  audioBase64: string;
  durationSeconds: number;
  createdAt: string;
}
