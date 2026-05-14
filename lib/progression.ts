import type { Phase, PRRecord, WorkoutLog } from "./types";
import { WEEKLY_REP_TARGETS, getWeek, exerciseKey } from "./program";

export interface WeeklyRepCount {
  category: "heavyHinge" | "squatUnilateral" | "upperPushPull";
  count: number;
  target: readonly [number, number];
  status: "under" | "in" | "over";
}

const HEAVY_HINGE_NAMES = [
  "trap bar deadlift",
  "db rdl",
  "db romanian deadlift",
];

const SQUAT_UNILATERAL_NAMES = [
  "db front squat",
  "front-foot elevated split squat",
  "heavy bulgarian split squat",
  "bulgarian split squat",
  "goblet squat",
];

const UPPER_NAMES = [
  "db bench press",
  "neutral-grip db bench",
  "incline db bench",
  "neutral-grip incline db bench",
  "db floor press",
  "neutral-grip db floor press",
  "weighted pull-ups",
  "weighted chin-ups",
  "pull-ups",
  "chin-ups",
  "neutral-grip pull-ups",
];

function classify(name: string): WeeklyRepCount["category"] | null {
  const n = name.toLowerCase();
  if (HEAVY_HINGE_NAMES.some((h) => n.includes(h))) return "heavyHinge";
  if (SQUAT_UNILATERAL_NAMES.some((h) => n.includes(h))) return "squatUnilateral";
  if (UPPER_NAMES.some((h) => n.includes(h))) return "upperPushPull";
  return null;
}

export function weeklyRepCounts(
  workouts: WorkoutLog[],
  weekNumber: number,
): WeeklyRepCount[] {
  const tally = { heavyHinge: 0, squatUnilateral: 0, upperPushPull: 0 };
  const weekWorkouts = workouts.filter((w) => w.weekNumber === weekNumber);
  for (const w of weekWorkouts) {
    for (const ex of w.exerciseLogs) {
      const cat = classify(ex.exerciseName);
      if (!cat) continue;
      for (const s of ex.sets) {
        if (s.completed && typeof s.reps === "number") {
          tally[cat] += s.reps;
        }
      }
    }
  }
  const out: WeeklyRepCount[] = [];
  for (const cat of ["heavyHinge", "squatUnilateral", "upperPushPull"] as const) {
    const target = WEEKLY_REP_TARGETS[cat];
    const count = tally[cat];
    const status: WeeklyRepCount["status"] =
      count < target[0] ? "under" : count > target[1] ? "over" : "in";
    out.push({ category: cat, count, target, status });
  }
  return out;
}

// Epley formula
export function estimated1RM(weight: number, reps: number): number {
  if (reps <= 0 || weight <= 0) return 0;
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30));
}

export function findPRs(workouts: WorkoutLog[]): Record<string, PRRecord> {
  const prs: Record<string, PRRecord> = {};
  for (const w of workouts) {
    if (!w.completed) continue;
    for (const ex of w.exerciseLogs) {
      const key = exerciseKey(ex.exerciseName);
      for (const s of ex.sets) {
        if (!s.completed) continue;
        if (typeof s.weight !== "number" || typeof s.reps !== "number") continue;
        if (s.weight <= 0 || s.reps <= 0) continue;
        const est = estimated1RM(s.weight, s.reps);
        const existing = prs[key];
        if (!existing || est > existing.estimated1RM) {
          prs[key] = {
            exerciseName: ex.exerciseName,
            weight: s.weight,
            reps: s.reps,
            estimated1RM: est,
            date: w.completedAt ?? w.startedAt,
            weekNumber: w.weekNumber,
            dayNumber: w.dayNumber,
          };
        }
      }
    }
  }
  return prs;
}

export function lastPerformance(
  workouts: WorkoutLog[],
  exerciseName: string,
  beforeWorkoutId?: string,
) {
  const ordered = [...workouts]
    .filter((w) => w.id !== beforeWorkoutId)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  for (const w of ordered) {
    const ex = w.exerciseLogs.find((e) => e.exerciseName === exerciseName);
    if (!ex) continue;
    const topSet = ex.sets
      .filter((s) => s.completed)
      .sort((a, b) => {
        const aE = estimated1RM(a.weight ?? 0, a.reps ?? 0);
        const bE = estimated1RM(b.weight ?? 0, b.reps ?? 0);
        return bE - aE;
      })[0];
    if (topSet) {
      return {
        workout: w,
        topSet,
        sets: ex.sets.filter((s) => s.completed),
      };
    }
  }
  return null;
}

export function progressionSuggestion(args: {
  phase: Phase;
  prevTopWeight: number | undefined;
  prevTopReps: number | undefined;
  prevAvgRPE: number | undefined;
  rpeTarget: number | [number, number] | undefined;
}): string | null {
  const { phase, prevTopWeight, prevAvgRPE, rpeTarget } = args;
  if (!prevTopWeight || !rpeTarget) return null;
  const target = Array.isArray(rpeTarget) ? rpeTarget[1] : rpeTarget;
  if (prevAvgRPE === undefined) return null;

  if (phase === "peak_recovery") {
    return `Week 12 — keep load similar, no failure. Last top: ${prevTopWeight}.`;
  }
  if (phase === "base") {
    if (prevAvgRPE <= target - 1) {
      return `Last RPE light (${prevAvgRPE.toFixed(1)}) — add ~2.5–5 lb. Suggested top: ${Math.round(prevTopWeight + 2.5)} lb.`;
    }
    return `Repeat ${prevTopWeight} lb; aim for crisper reps.`;
  }
  if (phase === "build") {
    if (prevAvgRPE <= target - 0.5) {
      return `Add 2.5–5% — try ${Math.round(prevTopWeight * 1.025)}–${Math.round(prevTopWeight * 1.05)} lb.`;
    }
    if (prevAvgRPE > target) {
      return `Last session > target RPE — repeat ${prevTopWeight} lb with sharper technique.`;
    }
    return `Stay at ${prevTopWeight} lb; one more session before bumping.`;
  }
  if (phase === "peak") {
    if (prevAvgRPE <= target - 0.5) {
      return `Bar speed good — small bump ok. Try ${Math.round(prevTopWeight + 5)} lb but stop if velocity drops.`;
    }
    return `Hold ${prevTopWeight} lb; prioritize crisp explosive intent. No grinders.`;
  }
  return null;
}

export function getPhaseFromWeek(weekNumber: number): Phase {
  const w = getWeek(weekNumber);
  return w?.phase ?? "base";
}
