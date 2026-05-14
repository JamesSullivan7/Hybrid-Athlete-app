import type { RecoveryLog, WorkoutLog, ExerciseLog, SetLog } from "./types";

export type ReadinessLevel = "green" | "yellow" | "orange" | "red";

export interface Readiness {
  level: ReadinessLevel;
  score: number;
  recommendations: string[];
  headline: string;
}

export function assessReadiness(r: RecoveryLog | undefined): Readiness {
  if (!r) {
    return {
      level: "green",
      score: 0,
      recommendations: [],
      headline: "No readiness logged — proceed as planned.",
    };
  }
  // Each metric 1–5 where 1 is poor. Convert to a fatigue score.
  const fatigue =
    (6 - r.sleep) + (6 - r.hydration) + r.soreness + r.jointPain + (6 - r.energy) + r.stress;
  // range: 6 (perfect) to 30 (terrible)
  const score = fatigue;
  const recs: string[] = [];

  if (r.jointPain >= 4) {
    recs.push("Joint pain high — reduce explosive volume ~20% and prioritize mobility.");
  }
  if (r.soreness >= 4) {
    recs.push("Soreness elevated — keep main lifts but consider trimming a hypertrophy round.");
  }
  if (r.sleep <= 2 || r.energy <= 2) {
    recs.push(
      "CNS likely under-recovered — reduce main-lift load 5–10% and cut accessory volume.",
    );
  }
  if (r.stress >= 4) {
    recs.push("Stress elevated — use diaphragmatic breathing between rounds; pace conditioning.");
  }
  if (r.hydration <= 2) {
    recs.push("Hydration low — drink 500ml before lifting; expect lower output in conditioning.");
  }

  let level: ReadinessLevel = "green";
  let headline = "Green — proceed as planned.";
  if (score >= 22) {
    level = "red";
    headline = "Red — reduce load and volume today.";
  } else if (score >= 17) {
    level = "orange";
    headline = "Orange — reduce explosive volume.";
  } else if (score >= 12) {
    level = "yellow";
    headline = "Yellow — reduce conditioning first.";
  }

  if (level === "yellow" && recs.length === 0) {
    recs.push("Drop one conditioning round before reducing strength work.");
  }
  if (level === "orange" && recs.length === 0) {
    recs.push("Cut box jumps / broad jumps; keep strength intact if technique is clean.");
  }
  if (level === "red" && recs.length === 0) {
    recs.push("Reduce all working loads 5–10%; cap conditioning at 2 rounds at RPE 7.");
  }

  return { level, score, recommendations: recs, headline };
}

export interface SetRPEFlag {
  exerciseName: string;
  message: string;
}

export function flagOverRPE(
  workout: WorkoutLog,
  target: number | [number, number] | undefined,
): SetRPEFlag[] {
  if (target === undefined) return [];
  const max = Array.isArray(target) ? target[1] : target;
  const flags: SetRPEFlag[] = [];
  for (const ex of workout.exerciseLogs) {
    const overSets = ex.sets.filter((s) => s.rpe !== undefined && s.rpe > max);
    if (overSets.length >= 2) {
      flags.push({
        exerciseName: ex.exerciseName,
        message: `RPE > target on ${overSets.length} sets — reduce load 2.5–5% or add 30–60s rest.`,
      });
    }
  }
  return flags;
}

export function flagConditioningDrop(workout: WorkoutLog): SetRPEFlag[] {
  const flags: SetRPEFlag[] = [];
  for (const ex of workout.exerciseLogs) {
    // for conditioning we look at calories/meters/reps drops across rounds
    const outputs = ex.sets
      .map((s) => s.calories ?? s.meters ?? s.reps ?? null)
      .filter((v): v is number => typeof v === "number" && v > 0);
    if (outputs.length < 2) continue;
    const first = outputs[0];
    const last = outputs[outputs.length - 1];
    if (first === 0) continue;
    const drop = (first - last) / first;
    if (drop > 0.15) {
      flags.push({
        exerciseName: ex.exerciseName,
        message: `Output dropped ${Math.round(drop * 100)}% across rounds — drop the next round or shift to 2 rounds next session.`,
      });
    }
  }
  return flags;
}

export function suggestPerformanceDrop(
  current: WorkoutLog,
  previous: WorkoutLog | undefined,
): string | null {
  if (!previous) return null;
  // Compare conditioning volume average
  const condCurrent = avgConditioningOutput(current);
  const condPrev = avgConditioningOutput(previous);
  if (condPrev > 0 && condCurrent / condPrev < 0.85) {
    return "Performance down vs last session — reduce conditioning volume/intensity first before adjusting strength.";
  }
  return null;
}

function avgConditioningOutput(w: WorkoutLog): number {
  const vals: number[] = [];
  for (const ex of w.exerciseLogs) {
    for (const s of ex.sets) {
      if (typeof s.calories === "number") vals.push(s.calories);
      else if (typeof s.meters === "number") vals.push(s.meters);
    }
  }
  if (vals.length === 0) return 0;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

export function readinessClasses(level: ReadinessLevel): {
  ring: string;
  bg: string;
  text: string;
  border: string;
} {
  switch (level) {
    case "green":
      return {
        ring: "ring-emerald-500/50",
        bg: "bg-emerald-500/10",
        text: "text-emerald-400",
        border: "border-emerald-500/30",
      };
    case "yellow":
      return {
        ring: "ring-yellow-500/50",
        bg: "bg-yellow-500/10",
        text: "text-yellow-400",
        border: "border-yellow-500/30",
      };
    case "orange":
      return {
        ring: "ring-orange-500/50",
        bg: "bg-orange-500/10",
        text: "text-orange-400",
        border: "border-orange-500/30",
      };
    case "red":
      return {
        ring: "ring-red-500/50",
        bg: "bg-red-500/10",
        text: "text-red-400",
        border: "border-red-500/30",
      };
  }
}
