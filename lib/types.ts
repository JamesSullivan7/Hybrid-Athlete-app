export type SectionType =
  | "warmup"
  | "strength"
  | "hypertrophy"
  | "conditioning"
  | "core";

export type ConditioningTag = "tool" | "explosive" | "loaded" | "bodyweight";

export type TrackingType =
  | "weight_reps_rpe"
  | "reps_rpe"
  | "bodyweight_reps"
  | "calories"
  | "distance_meters"
  | "carry_distance"
  | "timed_hold"
  | "check";

export type Phase = "base" | "build" | "peak" | "peak_recovery";

export type Units = "lb" | "kg";

export interface Exercise {
  name: string;
  prescription: string;
  prescribedSets?: number;
  trackingType: TrackingType;
  conditioningTag?: ConditioningTag;
  rpeTarget?: number | [number, number];
  notes?: string;
  isPaired?: boolean;
  pairGroup?: string;
}

export interface Section {
  type: SectionType;
  name: string;
  rounds?: number;
  setsPrescribed?: number;
  restSeconds?: [number, number];
  rpeTarget?: number | [number, number] | "hard";
  notes?: string;
  exercises: Exercise[];
}

export interface Day {
  dayNumber: 1 | 2 | 3;
  title: string;
  focus: string;
  sections: Section[];
}

export interface Week {
  weekNumber: number;
  phase: Phase;
  phaseLabel: string;
  days: Day[];
}

export interface SetLog {
  setNumber: number;
  weight?: number;
  reps?: number;
  rpe?: number;
  calories?: number;
  meters?: number;
  timeSeconds?: number;
  completed: boolean;
  notes?: string;
}

export interface ExerciseLog {
  exerciseKey: string;
  exerciseName: string;
  sets: SetLog[];
  notes?: string;
}

export interface RecoveryLog {
  sleep: number;
  hydration: number;
  soreness: number;
  jointPain: number;
  energy: number;
  stress: number;
  notes?: string;
  loggedAt: string;
}

export interface WorkoutLog {
  id: string;
  weekNumber: number;
  dayNumber: number;
  startedAt: string;
  completedAt?: string;
  completed: boolean;
  exerciseLogs: ExerciseLog[];
  recovery?: RecoveryLog;
  sessionNotes?: string;
}

export interface Settings {
  units: Units;
  startDate?: string;
  preferredDays: number[];
  substitutions: Record<string, string>;
}

export interface PRRecord {
  exerciseName: string;
  weight: number;
  reps: number;
  estimated1RM: number;
  date: string;
  weekNumber: number;
  dayNumber: number;
}
