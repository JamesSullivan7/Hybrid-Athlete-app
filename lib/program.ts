import type {
  ConditioningTag,
  Day,
  Exercise,
  Phase,
  Section,
  TrackingType,
  Week,
} from "./types";

// ---------- builders ----------
const wu = (name: string, prescription: string): Exercise => ({
  name,
  prescription,
  trackingType: name.toLowerCase().includes("row") || name.toLowerCase().includes("bike")
    ? "distance_meters"
    : "check",
});

const ms = (
  name: string,
  prescription: string,
  rpe: number | [number, number],
): Exercise => ({
  name,
  prescription,
  trackingType: "weight_reps_rpe",
  rpeTarget: rpe,
  isPaired: true,
  pairGroup: "main",
});

const hy = (
  name: string,
  prescription: string,
  tracking: TrackingType = "weight_reps_rpe",
): Exercise => ({
  name,
  prescription,
  trackingType: tracking,
});

const co = (
  name: string,
  prescription: string,
  tag: ConditioningTag,
  tracking: TrackingType,
): Exercise => ({
  name,
  prescription,
  trackingType: tracking,
  conditioningTag: tag,
});

const cr = (
  name: string,
  prescription: string,
  tracking: TrackingType = "bodyweight_reps",
): Exercise => ({
  name,
  prescription,
  trackingType: tracking,
});

const Warmup = (exercises: Exercise[]): Section => ({
  type: "warmup",
  name: "Warm-Up",
  rounds: 2,
  notes: "2 rounds light",
  exercises,
});

const MainStrength = (
  rpe: number | [number, number],
  exercises: Exercise[],
): Section => ({
  type: "strength",
  name: "Main Strength",
  setsPrescribed: 4,
  restSeconds: [90, 120],
  rpeTarget: rpe,
  exercises,
});

const Mass = (
  exercises: Exercise[],
  sets = 3,
  rpe: [number, number] = [7, 8],
): Section => ({
  type: "hypertrophy",
  name: "Mass / Hypertrophy",
  setsPrescribed: sets,
  restSeconds: [60, 75],
  rpeTarget: rpe,
  notes: `${sets} sets, circuit of 4 movements`,
  exercises,
});

const Conditioning = (
  exercises: Exercise[],
  rounds = 3,
): Section => ({
  type: "conditioning",
  name: "Hybrid Conditioning",
  rounds,
  restSeconds: [90, 120],
  rpeTarget: "hard",
  notes: `${rounds} rounds — Tool + Explosive + Loaded + Bodyweight. Rest 30–60s between movements; 90–120s between rounds. RPE 8–9.`,
  exercises,
});

const Core = (exercises: Exercise[]): Section => ({
  type: "core",
  name: "Core Finisher",
  setsPrescribed: 3,
  restSeconds: [30, 45],
  exercises,
});

const D1 = (sections: Section[]): Day => ({
  dayNumber: 1,
  title: "Upper Strength / Hybrid",
  focus: "Upper",
  sections,
});

const D2 = (sections: Section[]): Day => ({
  dayNumber: 2,
  title: "Lower Strength / Hybrid",
  focus: "Lower",
  sections,
});

const D3 = (sections: Section[]): Day => ({
  dayNumber: 3,
  title: "Full Body Lift",
  focus: "Full Body",
  sections,
});

const phaseFor = (week: number): { phase: Phase; phaseLabel: string } => {
  if (week <= 4) return { phase: "base", phaseLabel: "Base" };
  if (week <= 8) return { phase: "build", phaseLabel: "Build" };
  if (week <= 11) return { phase: "peak", phaseLabel: "Peak — Neural Freshness" };
  return { phase: "peak_recovery", phaseLabel: "Peak + Recovery Consolidation" };
};

// ---------- WEEK 1 ----------
const W1: Week = {
  weekNumber: 1,
  ...phaseFor(1),
  days: [
    D1([
      Warmup([
        wu("Row", "250m easy"),
        wu("Push-Up to Downward Dog", "x10"),
        wu("Band Pull Apart", "x20"),
        wu("Scap Pull-Ups", "x8"),
      ]),
      MainStrength(7.5, [
        ms("DB Bench Press", "6 reps", 7.5),
        ms("Weighted Pull-Ups", "6 reps", 7.5),
      ]),
      Mass([
        hy("Incline DB Bench", "10 reps"),
        hy("Chest-Supported DB Row", "10 reps"),
        hy("Weighted Dips", "12 reps"),
        hy("Face Pull", "15 reps"),
      ]),
      Conditioning([
        co("Ski Erg", "15 cal", "tool", "calories"),
        co("Box Jump", "5 reps", "explosive", "reps_rpe"),
        co("Farmer Carry", "40m", "loaded", "carry_distance"),
        co("Push-Ups", "15 reps", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Hanging Knee Raises", "x15")]),
    ]),
    D2([
      Warmup([
        wu("Bike", "2 min easy"),
        wu("Walking Lunges", "x12 total"),
        wu("Glute Bridge", "x15"),
        wu("Air Squat", "x15"),
      ]),
      MainStrength(7.5, [
        ms("Trap Bar Deadlift", "5 reps", 7.5),
        ms("DB Front Squat", "6 reps", 7.5),
      ]),
      Mass([
        hy("Heavy Bulgarian Split Squat", "10 each"),
        hy("DB Romanian Deadlift", "10 (heavy)"),
        hy("Step-Ups", "12 each"),
        hy("Hip Thrust", "12 reps"),
      ]),
      Conditioning([
        co("Reverse Sled Drag", "40m", "loaded", "carry_distance"),
        co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
        co("KB Swings", "20 reps", "loaded", "reps_rpe"),
        co("Row", "200m", "bodyweight", "distance_meters"),
      ]),
      Core([cr("Ab Wheel Rollouts", "x12")]),
    ]),
    D3([
      Warmup([
        wu("Row", "200m"),
        wu("Goblet Squat", "x12"),
        wu("Push-Ups", "x12"),
        wu("Band Pull Apart", "x20"),
      ]),
      MainStrength(7.5, [
        ms("DB Front Squat", "8 reps", 7.5),
        ms("Chin-Ups", "6 reps", 7.5),
      ]),
      Mass([
        hy("DB Floor Press", "10 reps"),
        hy("Single-Arm DB Row", "10 each"),
        hy("Reverse Lunges", "10 each"),
        hy("Rear Delt Fly", "15 reps"),
      ]),
      Conditioning([
        co("Bike", "15 cal", "tool", "calories"),
        co("Box Jump", "5 reps", "explosive", "reps_rpe"),
        co("Farmer Carry", "40m", "loaded", "carry_distance"),
        co("Hanging Knee Raises", "x12", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Reverse Crunches", "x15")]),
    ]),
  ],
};

// ---------- WEEK 2 ----------
const W2: Week = {
  weekNumber: 2,
  ...phaseFor(2),
  days: [
    D1([
      Warmup([
        wu("Row", "250m"),
        wu("Push-Up Spider Lunge + T-Rotation", "x8/side"),
        wu("Band Pull Apart", "x20"),
        wu("Scap Push-Ups", "x10"),
      ]),
      MainStrength(7.5, [
        ms("Neutral-Grip DB Bench", "6 reps", 7.5),
        ms("Weighted Chin-Ups", "6 reps", 7.5),
      ]),
      Mass([
        hy("Low-Incline DB Bench", "10 reps"),
        hy("Seal Row", "10 reps"),
        hy("Ring Dips", "12 reps"),
        hy("Rear Delt Fly", "15 reps"),
      ]),
      Conditioning([
        co("Row", "200m", "tool", "distance_meters"),
        co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
        co("DB Hammer Curl", "12 reps", "loaded", "weight_reps_rpe"),
        co("Push-Ups", "15 reps", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Toes-to-Bar", "10–12 reps")]),
    ]),
    D2([
      Warmup([
        wu("Bike", "2 min"),
        wu("Glute Bridge March", "x15 each"),
        wu("Reverse Lunges", "x12 total"),
        wu("Hip Openers", "x10 each"),
      ]),
      MainStrength(7.5, [
        ms("Front-Foot Elevated Split Squat", "6 each (heavy)", 7.5),
        ms("Trap Bar Deadlift", "4–5 reps", 7.5),
      ]),
      Mass([
        hy("DB RDL", "10 reps (heavy)"),
        hy("Step-Ups", "12 each"),
        hy("Goblet Squat", "15 reps"),
        hy("Lying Hamstring Curl", "12 reps"),
      ]),
      Conditioning([
        co("Sled Drag", "40m", "loaded", "carry_distance"),
        co("Box Jump", "5 reps", "explosive", "reps_rpe"),
        co("KB Swings", "20 reps", "loaded", "reps_rpe"),
        co("Row", "100m sprint", "bodyweight", "distance_meters"),
      ]),
      Core([cr("Ab Wheel", "x12")]),
    ]),
    D3([
      Warmup([
        wu("Row", "200m"),
        wu("Hip Openers", "x10 each"),
        wu("Push-Ups", "x12"),
        wu("Band Pull Apart", "x20"),
      ]),
      MainStrength(7.5, [
        ms("Incline DB Bench", "8 reps", 7.5),
        ms("Pull-Ups (varied grip)", "6 reps", 7.5),
      ]),
      Mass([
        hy("DB Hip Thrust", "12 reps"),
        hy("Single-Leg RDL", "10 each"),
        hy("Step-Ups", "12 each"),
        hy("Face Pull", "15 reps"),
      ]),
      Conditioning([
        co("Ski Erg", "15 cal", "tool", "calories"),
        co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
        co("Farmer Carry (suitcase/offset)", "40m", "loaded", "carry_distance"),
        co("Hanging Knee Raises", "x12", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Hanging Leg Raises", "x12")]),
    ]),
  ],
};

// ---------- WEEK 3 ----------
const W3: Week = {
  weekNumber: 3,
  ...phaseFor(3),
  days: [
    D1([
      Warmup([
        wu("Row", "250m"),
        wu("Band Pull Apart", "x20"),
        wu("Push-Up + Scap Protraction", "x12"),
        wu("Scap Pull-Ups", "x8"),
      ]),
      MainStrength(7.5, [
        ms("DB Bench Press", "6 reps", 7.5),
        ms("Neutral-Grip Pull-Ups", "6 reps", 7.5),
      ]),
      Mass([
        hy("Incline DB Bench", "10 reps"),
        hy("Single-Arm DB Row", "10 each"),
        hy("Weighted Dips", "10–12 reps"),
        hy("Face Pull", "15 reps"),
      ]),
      Conditioning([
        co("Ski Erg", "15 cal", "tool", "calories"),
        co("Box Jump", "5 reps", "explosive", "reps_rpe"),
        co("DB Skull Crushers", "12 reps", "loaded", "weight_reps_rpe"),
        co("Push-Ups", "15 reps", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Hollow Hold", "45s", "timed_hold")]),
    ]),
    D2([
      Warmup([
        wu("Bike", "2 min"),
        wu("Glute Bridge", "x15"),
        wu("Walking Lunges", "x12"),
        wu("Hip Openers", "x10 each"),
      ]),
      MainStrength(7.5, [
        ms("Trap Bar Deadlift", "5 reps (heavy)", 7.5),
        ms("DB Front Squat", "6 reps", 7.5),
      ]),
      Mass([
        hy("Bulgarian Split Squat", "10 each (heavy)"),
        hy("DB RDL", "10 reps (heavy)"),
        hy("Step-Ups", "12 each"),
        hy("Hip Thrust", "12 reps"),
      ]),
      Conditioning([
        co("Reverse Sled Drag", "40m", "loaded", "carry_distance"),
        co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
        co("KB Swings", "20 reps", "loaded", "reps_rpe"),
        co("Row", "200m (hard)", "bodyweight", "distance_meters"),
      ]),
      Core([cr("Ab Wheel", "x12")]),
    ]),
    D3([
      Warmup([
        wu("Row", "200m"),
        wu("Goblet Squat", "x12"),
        wu("Push-Ups", "x12"),
        wu("Band Pull Apart", "x20"),
      ]),
      MainStrength(7.5, [
        ms("DB Front Squat", "8 reps", 7.5),
        ms("Chin-Ups", "6 reps", 7.5),
      ]),
      Mass([
        hy("DB Floor Press", "10 reps"),
        hy("Chest-Supported DB Row", "10 reps"),
        hy("Reverse Lunges", "10 each"),
        hy("Rear Delt Fly", "15 reps"),
      ]),
      Conditioning([
        co("Bike", "15 cal", "tool", "calories"),
        co("Box Jump", "5 reps", "explosive", "reps_rpe"),
        co("Farmer Carry", "40m", "loaded", "carry_distance"),
        co("Hanging Knee Raises", "x12", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Bird Dog", "12/side", "reps_rpe")]),
    ]),
  ],
};

// ---------- WEEK 4 ----------
const W4: Week = {
  weekNumber: 4,
  ...phaseFor(4),
  days: [
    D1([
      Warmup([
        wu("Row", "250m"),
        wu("Push-Up Spider Lunge", "x10/side"),
        wu("Band Pull Apart", "x20"),
        wu("Scap Push-Ups", "x10"),
      ]),
      MainStrength(8, [
        ms("DB Floor Press", "6 reps", 8),
        ms("Weighted Pull-Ups", "6 reps", 8),
      ]),
      Mass([
        hy("Incline DB Bench", "10 reps"),
        hy("Chest-Supported Row", "10 reps"),
        hy("Decline Push-Ups", "15 reps", "bodyweight_reps"),
        hy("Rear Delt Fly", "15 reps"),
      ]),
      Conditioning([
        co("Row", "200m", "tool", "distance_meters"),
        co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
        co("DB Hammer Curl", "12 reps", "loaded", "weight_reps_rpe"),
        co("Face Pull", "15 reps", "bodyweight", "reps_rpe"),
      ]),
      Core([cr("Toes-to-Bar", "x10")]),
    ]),
    D2([
      Warmup([
        wu("Bike", "2 min"),
        wu("Glute Bridge", "x15"),
        wu("Air Squat", "x15"),
        wu("Hip Openers", "x10 each"),
      ]),
      MainStrength(8, [
        ms("DB Front Squat", "6 reps (heavy)", 8),
        ms("Trap Bar Deadlift", "4–5 reps", 8),
      ]),
      Mass([
        hy("Front-Foot Elevated Split Squat", "10 each (heavy)"),
        hy("DB RDL", "10 reps"),
        hy("Step-Ups", "12 each"),
        hy("Back Extension", "15 reps", "bodyweight_reps"),
      ]),
      Conditioning([
        co("Sled Push", "30m", "loaded", "carry_distance"),
        co("Box Jump", "5 reps", "explosive", "reps_rpe"),
        co("KB Swings", "20 reps", "loaded", "reps_rpe"),
        co("Bike", "15 cal", "bodyweight", "calories"),
      ]),
      Core([cr("Ab Wheel", "x12")]),
    ]),
    D3([
      Warmup([
        wu("Row", "200m"),
        wu("Hip Openers", "x10 each"),
        wu("Push-Ups", "x12"),
        wu("Band Pull Apart", "x20"),
      ]),
      MainStrength(8, [
        ms("Trap Bar Deadlift", "5 reps", 8),
        ms("Chin-Ups", "6 reps", 8),
      ]),
      Mass([
        hy("DB Front Squat", "8 reps"),
        hy("Single-Leg Hip Thrust", "10 each"),
        hy("Chest-Supported Row", "10 reps"),
        hy("DB Floor Press", "10 reps"),
      ]),
      Conditioning([
        co("Ski Erg", "15 cal", "tool", "calories"),
        co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
        co("Farmer Carry", "40m", "loaded", "carry_distance"),
        co("Hanging Knee Raises", "x12", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Reverse Crunches", "x15")]),
    ]),
  ],
};

// ---------- WEEK 5 ----------
const W5: Week = {
  weekNumber: 5,
  ...phaseFor(5),
  days: [
    D1([
      Warmup([
        wu("Row", "250m"),
        wu("Band Pull Apart", "x20"),
        wu("Push-Ups", "x12"),
        wu("Scap Pull-Ups", "x8"),
      ]),
      MainStrength([8, 9], [
        ms("Neutral-Grip Incline DB Bench", "6 reps", [8, 9]),
        ms("Weighted Chin-Ups", "6 reps", [8, 9]),
      ]),
      Mass([
        hy("DB Floor Press", "10 reps"),
        hy("Seal Row", "10 reps"),
        hy("Ring Dips", "12 reps"),
        hy("Rear Delt Fly", "15 reps"),
      ]),
      Conditioning([
        co("Ski Erg", "15 cal", "tool", "calories"),
        co("Box Jump", "5 reps", "explosive", "reps_rpe"),
        co("DB Skull Crushers", "12 reps", "loaded", "weight_reps_rpe"),
        co("Push-Ups", "15 reps", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Hollow Hold", "45s", "timed_hold")]),
    ]),
    D2([
      Warmup([
        wu("Bike", "2 min"),
        wu("Glute Bridge", "x15"),
        wu("Walking Lunges", "x12"),
        wu("Hip Openers", "x10 each"),
      ]),
      MainStrength([8, 9], [
        ms("DB Front Squat", "6 reps (heavy)", [8, 9]),
        ms("Heavy Bulgarian Split Squat", "6–8 each", [8, 9]),
      ]),
      Mass([
        hy("Bulgarian Split Squat", "10 each"),
        hy("Single-Leg RDL", "10 each"),
        hy("DB RDL", "10 reps"),
        hy("Hip Thrust", "12 reps"),
      ]),
      Conditioning([
        co("Reverse Sled Drag", "40m", "loaded", "carry_distance"),
        co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
        co("Step-Ups", "12 each", "loaded", "weight_reps_rpe"),
        co("Row", "200m (hard)", "bodyweight", "distance_meters"),
      ]),
      Core([cr("Ab Wheel", "x12")]),
    ]),
    D3([
      Warmup([
        wu("Row", "200m"),
        wu("Goblet Squat", "x12"),
        wu("Push-Ups", "x12"),
        wu("Band Pull Apart", "x20"),
      ]),
      MainStrength([8, 9], [
        ms("DB Front Squat", "8 reps", [8, 9]),
        ms("Pull-Ups (alternate grips)", "6 reps", [8, 9]),
      ]),
      Mass([
        hy("Incline DB Bench", "10 reps"),
        hy("Single-Arm DB Row", "10 each"),
        hy("Reverse Lunges", "10 each"),
        hy("Face Pull", "15 reps"),
      ]),
      Conditioning([
        co("Bike", "12 cal", "tool", "calories"),
        co("Box Jump", "5 reps", "explosive", "reps_rpe"),
        co("Farmer Carry", "40m", "loaded", "carry_distance"),
        co("Hanging Knee Raises", "x12", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Hollow Hold", "45s", "timed_hold")]),
    ]),
  ],
};

// ---------- WEEK 6 ----------
const W6: Week = {
  weekNumber: 6,
  ...phaseFor(6),
  days: [
    D1([
      Warmup([
        wu("Row", "250m"),
        wu("Push-Up Spider Lunge", "x8/side"),
        wu("Band Pull Apart", "x20"),
        wu("Scap Push-Ups", "x10"),
      ]),
      MainStrength([8, 9], [
        ms("DB Bench Press", "6 reps", [8, 9]),
        ms("Neutral-Grip Pull-Ups", "6 reps", [8, 9]),
      ]),
      Mass([
        hy("Low-Incline DB Bench", "10 reps"),
        hy("Single-Arm DB Row", "10 each"),
        hy("Push-Ups", "20 reps", "bodyweight_reps"),
        hy("Rear Delt Fly", "15 reps"),
      ]),
      Conditioning([
        co("Row", "200m", "tool", "distance_meters"),
        co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
        co("DB Hammer Curl", "12 reps", "loaded", "weight_reps_rpe"),
        co("Face Pull", "15 reps", "bodyweight", "reps_rpe"),
      ]),
      Core([cr("Toes-to-Bar", "x10")]),
    ]),
    D2([
      Warmup([
        wu("Bike", "2 min"),
        wu("Glute Bridge March", "x15"),
        wu("Hip Openers", "x10 each"),
        wu("Air Squat", "x15"),
      ]),
      MainStrength([8, 9], [
        ms("Front-Foot Elevated Split Squat", "6 each (heavy)", [8, 9]),
        ms("Trap Bar Deadlift", "5 reps (heavy)", [8, 9]),
      ]),
      Mass([
        hy("DB RDL", "10 reps (heavy)"),
        hy("Reverse Lunges", "10 each"),
        hy("Goblet Squat", "15 reps"),
        hy("Seated Hamstring Curl", "12 reps"),
      ]),
      Conditioning([
        co("Sled Drag", "40m", "loaded", "carry_distance"),
        co("Box Jump", "5 reps", "explosive", "reps_rpe"),
        co("KB Swings", "20 reps", "loaded", "reps_rpe"),
        co("Row", "200m (hard)", "bodyweight", "distance_meters"),
      ]),
      Core([cr("Ab Wheel", "x12")]),
    ]),
    D3([
      Warmup([
        wu("Row", "200m"),
        wu("Hip Openers", "x10 each"),
        wu("Push-Ups", "x12"),
        wu("Band Pull Apart", "x20"),
      ]),
      MainStrength([8, 9], [
        ms("Neutral-Grip DB Floor Press", "8 reps", [8, 9]),
        ms("Chin-Ups", "6 reps", [8, 9]),
      ]),
      Mass([
        hy("Incline Machine or DB Press", "12 reps"),
        hy("Seated Cable Row or Chest-Supported Row", "12 reps"),
        hy("Step-Ups", "12 each"),
        hy("Rear Delt Fly", "15 reps"),
      ]),
      Conditioning([
        co("Ski Erg", "15 cal", "tool", "calories"),
        co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
        co("Farmer Carry", "40m", "loaded", "carry_distance"),
        co("Hanging Knee Raises", "x12", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Hanging Leg Raises", "x12")]),
    ]),
  ],
};

// ---------- WEEK 7 ----------
const W7: Week = {
  weekNumber: 7,
  ...phaseFor(7),
  days: [
    D1([
      Warmup([
        wu("Row", "250m"),
        wu("Band Pull Apart", "x20"),
        wu("Push-Ups", "x12"),
        wu("Scap Pull-Ups", "x8"),
      ]),
      MainStrength([8, 9], [
        ms("Incline DB Bench", "6 reps", [8, 9]),
        ms("Weighted Pull-Ups", "6 reps", [8, 9]),
      ]),
      Mass([
        hy("DB Floor Press", "10 reps"),
        hy("Chest-Supported Row", "10 reps"),
        hy("Weighted Dips", "12 reps"),
        hy("Rear Delt Fly", "15 reps"),
      ]),
      Conditioning([
        co("Row", "200m", "tool", "distance_meters"),
        co("Box Jump", "5 reps", "explosive", "reps_rpe"),
        co("DB Skull Crushers", "12 reps", "loaded", "weight_reps_rpe"),
        co("Push-Ups", "15 reps", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Hollow Hold", "45s", "timed_hold")]),
    ]),
    D2([
      Warmup([
        wu("Bike", "2 min"),
        wu("Walking Lunges", "x12"),
        wu("Glute Bridge", "x15"),
        wu("Hip Openers", "x10 each"),
      ]),
      MainStrength([8, 9], [
        ms("Trap Bar Deadlift", "5 reps (heavy)", [8, 9]),
        ms("DB Front Squat", "6 reps (heavy)", [8, 9]),
      ]),
      Mass([
        hy("Bulgarian Split Squat", "10 each"),
        hy("DB RDL", "10 reps"),
        hy("Step-Ups", "12 each"),
        hy("Hip Thrust", "12 reps"),
      ]),
      Conditioning([
        co("Reverse Sled Drag", "40m", "loaded", "carry_distance"),
        co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
        co("KB Swings", "20 reps", "loaded", "reps_rpe"),
        co("Row", "200m", "bodyweight", "distance_meters"),
      ]),
      Core([cr("Ab Wheel", "x12")]),
    ]),
    D3([
      Warmup([
        wu("Row", "200m"),
        wu("Goblet Squat", "x12"),
        wu("Push-Ups", "x12"),
        wu("Band Pull Apart", "x20"),
      ]),
      MainStrength([8, 9], [
        ms("DB Front Squat", "8 reps", [8, 9]),
        ms("Chin-Ups", "6 reps", [8, 9]),
      ]),
      Mass([
        hy("Hip Thrust", "12 reps"),
        hy("Lying Hamstring Curl", "12 reps"),
        hy("Incline DB Press", "12 reps"),
        hy("Single-Arm Cable/DB Row", "12 each"),
      ]),
      Conditioning([
        co("Bike", "12 cal", "tool", "calories"),
        co("Box Jump", "5 reps", "explosive", "reps_rpe"),
        co("Farmer Carry (suitcase/offset)", "40m", "loaded", "carry_distance"),
        co("Hanging Knee Raises", "x12", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Reverse Crunches", "x15")]),
    ]),
  ],
};

// ---------- WEEK 8 ----------
const W8: Week = {
  weekNumber: 8,
  ...phaseFor(8),
  days: [
    D1([
      Warmup([
        wu("Row", "250m"),
        wu("Push-Up to Downward Dog", "x10"),
        wu("Band Pull Apart", "x20"),
        wu("Scap Pull-Ups", "x8"),
      ]),
      MainStrength([8, 9], [
        ms("Neutral-Grip DB Bench", "6 reps", [8, 9]),
        ms("Weighted Chin-Ups", "6 reps", [8, 9]),
      ]),
      Mass([
        hy("Incline DB Bench", "10 reps"),
        hy("Seal Row", "10 reps"),
        hy("Push-Ups", "20 reps", "bodyweight_reps"),
        hy("Rear Delt Fly", "15 reps"),
      ]),
      Conditioning([
        co("Ski Erg", "15 cal", "tool", "calories"),
        co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
        co("DB Hammer Curl", "12 reps", "loaded", "weight_reps_rpe"),
        co("Face Pull", "15 reps", "bodyweight", "reps_rpe"),
      ]),
      Core([cr("Toes-to-Bar", "x10")]),
    ]),
    D2([
      Warmup([
        wu("Bike", "2 min"),
        wu("Glute Bridge", "x15"),
        wu("Hip Openers", "x10 each"),
        wu("Air Squat", "x15"),
      ]),
      MainStrength([8, 9], [
        ms("Front-Foot Elevated Split Squat", "6 each", [8, 9]),
        ms("Trap Bar Deadlift", "5 reps", [8, 9]),
      ]),
      Mass([
        hy("Reverse Lunges", "10 each"),
        hy("Step-Ups", "12 each"),
        hy("Goblet Squat", "15 reps"),
        hy("Back Extension", "15 reps", "bodyweight_reps"),
      ]),
      Conditioning([
        co("Sled Drag", "40m", "loaded", "carry_distance"),
        co("Box Jump", "5 reps", "explosive", "reps_rpe"),
        co("KB Swings", "20 reps", "loaded", "reps_rpe"),
        co("Bike", "15 cal", "bodyweight", "calories"),
      ]),
      Core([cr("Ab Wheel", "x12")]),
    ]),
    D3([
      Warmup([
        wu("Row", "200m"),
        wu("Hip Openers", "x10 each"),
        wu("Push-Ups", "x12"),
        wu("Band Pull Apart", "x20"),
      ]),
      MainStrength([8, 9], [
        ms("Trap Bar Deadlift", "5 reps", [8, 9]),
        ms("Pull-Ups", "6 reps", [8, 9]),
      ]),
      Mass([
        hy("Hip Thrust", "12 reps"),
        hy("Back Extension", "15 reps", "bodyweight_reps"),
        hy("Incline DB Press", "12 reps"),
        hy("Chest-Supported Row", "12 reps"),
      ]),
      Conditioning([
        co("Row", "200m", "tool", "distance_meters"),
        co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
        co("Farmer Carry", "40m", "loaded", "carry_distance"),
        co("Hanging Knee Raises", "x12", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Bird Dog", "12/side", "reps_rpe")]),
    ]),
  ],
};

// ---------- WEEK 9 ----------
const W9: Week = {
  weekNumber: 9,
  ...phaseFor(9),
  days: [
    D1([
      Warmup([
        wu("Row", "250m"),
        wu("Band Pull Apart", "x20"),
        wu("Push-Ups", "x12"),
        wu("Scap Pull-Ups", "x8"),
      ]),
      MainStrength([8.5, 9], [
        ms("DB Bench Press", "6 reps — bar speed", [8.5, 9]),
        ms("Weighted Pull-Ups", "6 reps — bar speed", [8.5, 9]),
      ]),
      Mass([
        hy("Low-Incline DB Bench", "10 reps"),
        hy("Single-Arm DB Row", "10 each"),
        hy("Ring Dips", "12 reps"),
        hy("Rear Delt Fly", "15 reps"),
      ]),
      Conditioning([
        co("Ski Erg", "15 cal", "tool", "calories"),
        co("Box Jump", "5 reps", "explosive", "reps_rpe"),
        co("DB Skull Crushers", "12 reps", "loaded", "weight_reps_rpe"),
        co("Push-Ups", "15 reps", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Hollow Hold", "45s", "timed_hold")]),
    ]),
    D2([
      Warmup([
        wu("Bike", "2 min"),
        wu("Glute Bridge", "x15"),
        wu("Walking Lunges", "x12"),
        wu("Hip Openers", "x10 each"),
      ]),
      MainStrength([8.5, 9], [
        ms("DB Front Squat", "6 reps (heavy, fast)", [8.5, 9]),
        ms("Trap Bar Deadlift", "5 reps — explosive intent", [8.5, 9]),
      ]),
      Mass([
        hy("Bulgarian Split Squat", "10 each"),
        hy("DB RDL", "10 reps"),
        hy("Hip Thrust", "12 reps"),
        hy("Lying Hamstring Curl", "12 reps"),
      ]),
      Conditioning([
        co("Reverse Sled Drag", "40m", "loaded", "carry_distance"),
        co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
        co("Step-Ups", "12 each", "loaded", "weight_reps_rpe"),
        co("Row", "200m", "bodyweight", "distance_meters"),
      ]),
      Core([cr("Ab Wheel", "x12")]),
    ]),
    D3([
      Warmup([
        wu("Row", "200m"),
        wu("Goblet Squat", "x12"),
        wu("Push-Ups", "x12"),
        wu("Band Pull Apart", "x20"),
      ]),
      MainStrength([8.5, 9], [
        ms("DB Front Squat", "8 reps", [8.5, 9]),
        ms("Chin-Ups", "6 reps", [8.5, 9]),
      ]),
      Mass([
        hy("Hip Thrust", "12 reps"),
        hy("Lying Hamstring Curl", "12 reps"),
        hy("Incline DB Press", "12 reps"),
        hy("Cable Row", "12 reps"),
      ]),
      Conditioning([
        co("Bike", "12 cal", "tool", "calories"),
        co("Box Jump", "5 reps", "explosive", "reps_rpe"),
        co("Farmer Carry", "40m", "loaded", "carry_distance"),
        co("Hanging Knee Raises", "x12", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Reverse Crunches", "x15")]),
    ]),
  ],
};

// ---------- WEEK 10 ----------
const W10: Week = {
  weekNumber: 10,
  ...phaseFor(10),
  days: [
    D1([
      Warmup([
        wu("Row", "250m"),
        wu("Push-Up Spider Lunge", "x8/side"),
        wu("Band Pull Apart", "x20"),
        wu("Scap Push-Ups", "x10"),
      ]),
      MainStrength([8.5, 9], [
        ms("Neutral-Grip Incline DB Bench", "6 reps", [8.5, 9]),
        ms("Weighted Chin-Ups", "6 reps", [8.5, 9]),
      ]),
      Mass([
        hy("DB Floor Press", "10 reps"),
        hy("Seal Row", "10 reps"),
        hy("Decline Push-Ups", "15 reps", "bodyweight_reps"),
        hy("Rear Delt Fly", "15 reps"),
      ]),
      Conditioning([
        co("Row", "200m", "tool", "distance_meters"),
        co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
        co("DB Hammer Curl", "12 reps", "loaded", "weight_reps_rpe"),
        co("Face Pull", "15 reps", "bodyweight", "reps_rpe"),
      ]),
      Core([cr("Toes-to-Bar", "x10")]),
    ]),
    D2([
      Warmup([
        wu("Bike", "2 min"),
        wu("Walking Lunges", "x12"),
        wu("Hip Openers", "x10 each"),
        wu("Glute Bridge", "x15"),
      ]),
      MainStrength([8.5, 9], [
        ms("Front-Foot Elevated Split Squat", "6 each (heavy)", [8.5, 9]),
        ms("Trap Bar Deadlift", "5 reps", [8.5, 9]),
      ]),
      Mass([
        hy("Reverse Lunges", "10 each"),
        hy("Step-Ups", "12 each"),
        hy("Goblet Squat", "15 reps"),
        hy("Back Extension", "15 reps", "bodyweight_reps"),
      ]),
      Conditioning([
        co("Sled Push", "30m", "loaded", "carry_distance"),
        co("Box Jump", "5 reps", "explosive", "reps_rpe"),
        co("KB Swings", "20 reps", "loaded", "reps_rpe"),
        co("Bike", "15 cal", "bodyweight", "calories"),
      ]),
      Core([cr("Ab Wheel", "x12")]),
    ]),
    D3([
      Warmup([
        wu("Row", "200m"),
        wu("Goblet Squat", "x12"),
        wu("Push-Ups", "x12"),
        wu("Band Pull Apart", "x20"),
      ]),
      MainStrength([8.5, 9], [
        ms("Trap Bar Deadlift", "5 reps", [8.5, 9]),
        ms("Pull-Ups", "6 reps", [8.5, 9]),
      ]),
      Mass([
        hy("Hip Thrust", "12 reps"),
        hy("Back Extension", "15 reps", "bodyweight_reps"),
        hy("Incline DB Press", "12 reps"),
        hy("1-Arm Row", "10 each"),
      ]),
      Conditioning([
        co("Row", "200m", "tool", "distance_meters"),
        co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
        co("Farmer Carry", "40m", "loaded", "carry_distance"),
        co("Hanging Knee Raises", "x12", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Bird Dog", "12/side", "reps_rpe")]),
    ]),
  ],
};

// ---------- WEEK 11 ----------
const W11: Week = {
  weekNumber: 11,
  ...phaseFor(11),
  days: [
    D1([
      Warmup([
        wu("Row", "250m"),
        wu("Band Pull Apart", "x20"),
        wu("Push-Ups", "x12"),
        wu("Scap Pull-Ups", "x8"),
      ]),
      MainStrength([8.5, 9], [
        ms("DB Bench Press", "6 reps — crisp intent", [8.5, 9]),
        ms("Neutral-Grip Pull-Ups", "6 reps — crisp intent", [8.5, 9]),
      ]),
      Mass([
        hy("Incline DB Bench", "10 reps"),
        hy("Single-Arm DB Row", "10 each"),
        hy("Weighted Dips", "12 reps"),
        hy("Rear Delt Fly", "15 reps"),
      ]),
      Conditioning([
        co("Ski Erg", "15 cal", "tool", "calories"),
        co("Box Jump", "5 reps", "explosive", "reps_rpe"),
        co("Cable Tricep Pressdown", "12 reps", "loaded", "weight_reps_rpe"),
        co("Push-Ups", "15 reps", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Hollow Hold", "45s", "timed_hold")]),
    ]),
    D2([
      Warmup([
        wu("Bike", "2 min"),
        wu("Glute Bridge", "x15"),
        wu("Walking Lunges", "x12"),
        wu("Hip Openers", "x10 each"),
      ]),
      MainStrength([8.5, 9], [
        ms("Goblet Squat (accessory)", "8 reps", [8.5, 9]),
        ms("DB Front Squat or Trap Bar DL (rotate heavy emphasis)", "6 / 5 reps", [8.5, 9]),
      ]),
      Mass([
        hy("Bulgarian Split Squat", "10 each"),
        hy("DB RDL", "10 reps"),
        hy("Step-Ups", "12 each"),
        hy("Hip Thrust", "12 reps"),
      ]),
      Conditioning([
        co("Reverse Sled Drag", "40m", "loaded", "carry_distance"),
        co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
        co("KB Swings", "20 reps", "loaded", "reps_rpe"),
        co("Row", "200m", "bodyweight", "distance_meters"),
      ]),
      Core([cr("Ab Wheel", "x12")]),
    ]),
    D3([
      Warmup([
        wu("Row", "200m"),
        wu("Goblet Squat", "x12"),
        wu("Push-Ups", "x12"),
        wu("Band Pull Apart", "x20"),
      ]),
      MainStrength([8.5, 9], [
        ms("DB Front Squat", "8 reps", [8.5, 9]),
        ms("Chin-Ups", "6 reps", [8.5, 9]),
      ]),
      Mass([
        hy("Hip Thrust", "12 reps"),
        hy("Seated Hamstring Curl", "12 reps"),
        hy("Incline DB Press", "12 reps"),
        hy("Chest-Supported Row", "12 reps"),
      ]),
      Conditioning([
        co("Bike", "12 cal", "tool", "calories"),
        co("Box Jump", "5 reps", "explosive", "reps_rpe"),
        co("Farmer Carry", "40m", "loaded", "carry_distance"),
        co("Hanging Knee Raises", "x12", "bodyweight", "bodyweight_reps"),
      ]),
      Core([cr("Reverse Crunches", "x15")]),
    ]),
  ],
};

// ---------- WEEK 12 (Peak + Recovery Consolidation — volume -15-20%) ----------
const W12: Week = {
  weekNumber: 12,
  ...phaseFor(12),
  days: [
    D1([
      Warmup([
        wu("Row", "250m"),
        wu("Push-Up Spider Lunge", "x8/side"),
        wu("Band Pull Apart", "x20"),
        wu("Scap Pull-Ups", "x8"),
      ]),
      MainStrength([7.5, 8.5], [
        ms("DB Floor Press", "6 reps — moderate-heavy, no failure", [7.5, 8.5]),
        ms("Weighted Pull-Ups", "6 reps — moderate-heavy, no failure", [7.5, 8.5]),
      ]),
      Mass(
        [
          hy("Incline DB Bench", "10 reps"),
          hy("Chest-Supported Row", "10 reps"),
          hy("Push-Ups", "x15", "bodyweight_reps"),
          hy("Face Pull", "15 reps"),
        ],
        2,
      ),
      Conditioning(
        [
          co("Row", "200m (hard)", "tool", "distance_meters"),
          co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
          co("DB Hammer Curl", "12 reps", "loaded", "weight_reps_rpe"),
          co("Hanging Knee Raises", "x12", "bodyweight", "bodyweight_reps"),
        ],
        2,
      ),
      Core([cr("Toes-to-Bar", "x10")]),
    ]),
    D2([
      Warmup([
        wu("Bike", "2 min"),
        wu("Glute Bridge", "x15"),
        wu("Hip Openers", "x10 each"),
        wu("Air Squat", "x15"),
      ]),
      MainStrength([7.5, 8.5], [
        ms("Front-Foot Elevated Split Squat", "6 each (heavy, no failure)", [7.5, 8.5]),
        ms("Trap Bar Deadlift", "5 reps (heavy, no failure)", [7.5, 8.5]),
      ]),
      Mass(
        [
          hy("Reverse Lunges", "10 each"),
          hy("Step-Ups", "12 each"),
          hy("Hip Thrust", "12 reps"),
          hy("Back Extension", "15 reps", "bodyweight_reps"),
        ],
        2,
      ),
      Conditioning(
        [
          co("Sled Push", "30m", "loaded", "carry_distance"),
          co("Box Jump", "5 reps", "explosive", "reps_rpe"),
          co("KB Swings", "20 reps", "loaded", "reps_rpe"),
          co("Bike", "15 cal", "bodyweight", "calories"),
        ],
        2,
      ),
      Core([cr("Ab Wheel", "x12")]),
    ]),
    D3([
      Warmup([
        wu("Row", "200m"),
        wu("Goblet Squat", "x12"),
        wu("Push-Ups", "x12"),
        wu("Band Pull Apart", "x20"),
      ]),
      MainStrength([7.5, 8.5], [
        ms("Trap Bar Deadlift", "5 reps — no grinders", [7.5, 8.5]),
        ms("Chin-Ups", "6 reps — no grinders", [7.5, 8.5]),
      ]),
      Mass(
        [
          hy("DB Floor Press", "10 reps"),
          hy("Chest-Supported Row", "10 reps"),
          hy("Reverse Lunges", "10 each"),
          hy("Single-Leg Hip Thrust", "10 each"),
        ],
        2,
      ),
      Conditioning(
        [
          co("Row", "200m", "tool", "distance_meters"),
          co("Broad Jump", "5 reps", "explosive", "reps_rpe"),
          co("Farmer Carry", "40m", "loaded", "carry_distance"),
          co("Hanging Knee Raises", "x12", "bodyweight", "bodyweight_reps"),
        ],
        2,
      ),
      Core([cr("Bird Dog", "12/side", "reps_rpe")]),
    ]),
  ],
};

export const PROGRAM: { weeks: Week[] } = {
  weeks: [W1, W2, W3, W4, W5, W6, W7, W8, W9, W10, W11, W12],
};

export const PHASE_DESCRIPTIONS: Record<Phase, string> = {
  base: "Base: RPE 7–8, leave 2–3 RIR, prioritize technique and bar speed.",
  build: "Build: RPE 8–9, add 2.5–5% load when prescribed reps are clean across sets.",
  peak: "Peak (Neural Freshness): RPE 8.5–9, explosive intent, bar speed, no slow grinders.",
  peak_recovery:
    "Peak + Recovery Consolidation: reduce weekly volume ~15–20%, intensity moderate-heavy, no failure.",
};

export const WEEKLY_REP_TARGETS = {
  heavyHinge: [15, 20] as const,
  squatUnilateral: [18, 24] as const,
  upperPushPull: [20, 28] as const,
};

export const SUBSTITUTIONS: Record<string, string> = {
  "Pull-Ups": "Lat Pulldown / band-assisted",
  "Weighted Pull-Ups": "Lat Pulldown / band-assisted",
  "Chin-Ups": "Lat Pulldown / band-assisted",
  "Weighted Chin-Ups": "Lat Pulldown / band-assisted",
  "Neutral-Grip Pull-Ups": "Lat Pulldown / band-assisted",
  "Weighted Dips": "Bench dips or DB press variations",
  "Ring Dips": "Bench dips or DB press variations",
  "Trap Bar Deadlift": "Conventional deadlift or heavy DB RDL",
  "Reverse Sled Drag": "Backward lunges 40m or heavy carries",
  "Sled Drag": "Backward lunges 40m or heavy carries",
  "Sled Push": "Backward lunges 40m or heavy carries",
  "Ski Erg": "Rower (+5cal) or bike sprint",
  "Ab Wheel": "Stability ball rollouts or 45–60s plank",
  "Ab Wheel Rollouts": "Stability ball rollouts or 45–60s plank",
  "Farmer Carry": "Heavy DB march 40m (suitcase/offset variations allowed)",
};

export const MAIN_LIFT_KEYS = [
  "DB Bench Press",
  "Neutral-Grip DB Bench",
  "Neutral-Grip Incline DB Bench",
  "Incline DB Bench",
  "DB Floor Press",
  "Neutral-Grip DB Floor Press",
  "Weighted Pull-Ups",
  "Weighted Chin-Ups",
  "Pull-Ups",
  "Pull-Ups (varied grip)",
  "Pull-Ups (alternate grips)",
  "Chin-Ups",
  "Neutral-Grip Pull-Ups",
  "Trap Bar Deadlift",
  "DB Front Squat",
  "Front-Foot Elevated Split Squat",
  "Heavy Bulgarian Split Squat",
  "Goblet Squat (accessory)",
  "DB Front Squat or Trap Bar DL (rotate heavy emphasis)",
];

export function getWeek(weekNumber: number): Week | undefined {
  return PROGRAM.weeks.find((w) => w.weekNumber === weekNumber);
}

export function getDay(weekNumber: number, dayNumber: number): Day | undefined {
  return getWeek(weekNumber)?.days.find((d) => d.dayNumber === dayNumber);
}

export function exerciseKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}
