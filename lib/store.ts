"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  ExerciseLog,
  RecoveryLog,
  Settings,
  SetLog,
  WorkoutLog,
} from "./types";
import { exerciseKey, getDay } from "./program";

interface State {
  workouts: Record<string, WorkoutLog>;
  activeWorkoutId: string | null;
  recoveryByDate: Record<string, RecoveryLog>;
  settings: Settings;

  startWorkout: (weekNumber: number, dayNumber: number) => string;
  setActiveWorkout: (id: string | null) => void;
  ensureExerciseLog: (
    workoutId: string,
    exerciseName: string,
    prescribedSets: number,
  ) => void;
  updateSet: (
    workoutId: string,
    exerciseName: string,
    setNumber: number,
    patch: Partial<SetLog>,
  ) => void;
  addSet: (workoutId: string, exerciseName: string) => void;
  removeSet: (workoutId: string, exerciseName: string, setNumber: number) => void;
  setExerciseNotes: (
    workoutId: string,
    exerciseName: string,
    notes: string,
  ) => void;
  setSessionNotes: (workoutId: string, notes: string) => void;
  completeWorkout: (workoutId: string) => void;
  uncompleteWorkout: (workoutId: string) => void;
  deleteWorkout: (workoutId: string) => void;

  logRecovery: (date: string, recovery: RecoveryLog) => void;

  updateSettings: (patch: Partial<Settings>) => void;
  resetProgram: () => void;
  importData: (data: Partial<State>) => void;
}

const defaultSettings: Settings = {
  units: "lb",
  preferredDays: [1, 3, 5],
  substitutions: {},
};

const defaultPrescribedSets = (sectionType: string, prescribed?: number) => {
  if (prescribed) return prescribed;
  if (sectionType === "strength") return 4;
  if (sectionType === "hypertrophy") return 3;
  if (sectionType === "conditioning") return 3;
  if (sectionType === "core") return 3;
  if (sectionType === "warmup") return 2;
  return 3;
};

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      workouts: {},
      activeWorkoutId: null,
      recoveryByDate: {},
      settings: defaultSettings,

      startWorkout: (weekNumber, dayNumber) => {
        const day = getDay(weekNumber, dayNumber);
        if (!day) return "";
        // Reuse any existing workout for this (week, day) — completed or in
        // progress — so navigating back to a slot shows the same data and
        // lets the user unlog instead of starting fresh.
        const existing = Object.values(get().workouts)
          .filter((w) => w.weekNumber === weekNumber && w.dayNumber === dayNumber)
          .sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0];
        if (existing) {
          set({ activeWorkoutId: existing.id });
          return existing.id;
        }
        const id = `w${weekNumber}d${dayNumber}_${Date.now()}`;
        const exerciseLogs: ExerciseLog[] = [];
        for (const section of day.sections) {
          const prescribed =
            section.type === "conditioning"
              ? section.rounds ?? 3
              : defaultPrescribedSets(section.type, section.setsPrescribed);
          for (const ex of section.exercises) {
            exerciseLogs.push({
              exerciseKey: exerciseKey(ex.name),
              exerciseName: ex.name,
              sets: Array.from({ length: prescribed }, (_, i) => ({
                setNumber: i + 1,
                completed: false,
              })),
            });
          }
        }
        const log: WorkoutLog = {
          id,
          weekNumber,
          dayNumber,
          startedAt: new Date().toISOString(),
          completed: false,
          exerciseLogs,
        };
        set((s) => ({
          workouts: { ...s.workouts, [id]: log },
          activeWorkoutId: id,
        }));
        return id;
      },

      setActiveWorkout: (id) => set({ activeWorkoutId: id }),

      ensureExerciseLog: (workoutId, exerciseName, prescribedSets) => {
        const w = get().workouts[workoutId];
        if (!w) return;
        const existing = w.exerciseLogs.find((e) => e.exerciseName === exerciseName);
        if (existing) return;
        const newLog: ExerciseLog = {
          exerciseKey: exerciseKey(exerciseName),
          exerciseName,
          sets: Array.from({ length: prescribedSets }, (_, i) => ({
            setNumber: i + 1,
            completed: false,
          })),
        };
        set({
          workouts: {
            ...get().workouts,
            [workoutId]: { ...w, exerciseLogs: [...w.exerciseLogs, newLog] },
          },
        });
      },

      updateSet: (workoutId, exerciseName, setNumber, patch) => {
        const w = get().workouts[workoutId];
        if (!w) return;
        const exerciseLogs = w.exerciseLogs.map((e) => {
          if (e.exerciseName !== exerciseName) return e;
          return {
            ...e,
            sets: e.sets.map((s) =>
              s.setNumber === setNumber ? { ...s, ...patch } : s,
            ),
          };
        });
        set({ workouts: { ...get().workouts, [workoutId]: { ...w, exerciseLogs } } });
      },

      addSet: (workoutId, exerciseName) => {
        const w = get().workouts[workoutId];
        if (!w) return;
        const exerciseLogs = w.exerciseLogs.map((e) => {
          if (e.exerciseName !== exerciseName) return e;
          const nextNumber = (e.sets[e.sets.length - 1]?.setNumber ?? 0) + 1;
          return {
            ...e,
            sets: [...e.sets, { setNumber: nextNumber, completed: false }],
          };
        });
        set({ workouts: { ...get().workouts, [workoutId]: { ...w, exerciseLogs } } });
      },

      removeSet: (workoutId, exerciseName, setNumber) => {
        const w = get().workouts[workoutId];
        if (!w) return;
        const exerciseLogs = w.exerciseLogs.map((e) => {
          if (e.exerciseName !== exerciseName) return e;
          return {
            ...e,
            sets: e.sets.filter((s) => s.setNumber !== setNumber),
          };
        });
        set({ workouts: { ...get().workouts, [workoutId]: { ...w, exerciseLogs } } });
      },

      setExerciseNotes: (workoutId, exerciseName, notes) => {
        const w = get().workouts[workoutId];
        if (!w) return;
        const exerciseLogs = w.exerciseLogs.map((e) =>
          e.exerciseName === exerciseName ? { ...e, notes } : e,
        );
        set({ workouts: { ...get().workouts, [workoutId]: { ...w, exerciseLogs } } });
      },

      setSessionNotes: (workoutId, notes) => {
        const w = get().workouts[workoutId];
        if (!w) return;
        set({
          workouts: { ...get().workouts, [workoutId]: { ...w, sessionNotes: notes } },
        });
      },

      completeWorkout: (workoutId) => {
        const w = get().workouts[workoutId];
        if (!w) return;
        set({
          workouts: {
            ...get().workouts,
            [workoutId]: {
              ...w,
              completed: true,
              completedAt: new Date().toISOString(),
            },
          },
          activeWorkoutId: null,
        });
      },

      uncompleteWorkout: (workoutId) => {
        const w = get().workouts[workoutId];
        if (!w) return;
        const next: WorkoutLog = { ...w, completed: false };
        delete next.completedAt;
        set({
          workouts: { ...get().workouts, [workoutId]: next },
          activeWorkoutId: workoutId,
        });
      },

      deleteWorkout: (workoutId) => {
        const all = { ...get().workouts };
        delete all[workoutId];
        const active = get().activeWorkoutId === workoutId ? null : get().activeWorkoutId;
        set({ workouts: all, activeWorkoutId: active });
      },

      logRecovery: (date, recovery) => {
        set((s) => ({
          recoveryByDate: { ...s.recoveryByDate, [date]: recovery },
        }));
      },

      updateSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),

      resetProgram: () =>
        set({
          workouts: {},
          activeWorkoutId: null,
          recoveryByDate: {},
        }),

      importData: (data) => set((s) => ({ ...s, ...data })),
    }),
    {
      name: "hybrid-athlete-store",
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
);

export function getAllWorkouts(s: State) {
  return Object.values(s.workouts).sort((a, b) =>
    a.startedAt.localeCompare(b.startedAt),
  );
}

export function getCompletedWorkouts(s: State) {
  return getAllWorkouts(s).filter((w) => w.completed);
}

export function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}
