"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Info,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { getDay, getWeek, PHASE_DESCRIPTIONS } from "@/lib/program";
import type { Section } from "@/lib/types";
import { useStore } from "@/lib/store";
import { PhaseBadge } from "@/components/PhaseBadge";
import { ExerciseCard } from "@/components/ExerciseCard";
import { WarmupChecklist } from "@/components/WarmupChecklist";
import { RestTimer } from "@/components/RestTimer";
import { TTMark } from "@/components/Logo";
import { cx, formatTime } from "@/lib/utils";
import {
  assessReadiness,
  flagOverRPE,
  flagConditioningDrop,
  readinessClasses,
} from "@/lib/autoregulation";

export default function WorkoutSession() {
  const params = useParams<{ week: string; day: string }>();
  const router = useRouter();
  const weekNumber = Number(params.week);
  const dayNumber = Number(params.day);

  const week = getWeek(weekNumber);
  const day = getDay(weekNumber, dayNumber);

  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const startWorkout = useStore((s) => s.startWorkout);
  const completeWorkout = useStore((s) => s.completeWorkout);
  const uncompleteWorkout = useStore((s) => s.uncompleteWorkout);
  const deleteWorkout = useStore((s) => s.deleteWorkout);
  const setSessionNotes = useStore((s) => s.setSessionNotes);

  const workouts = useStore((s) => s.workouts);
  const recoveryByDate = useStore((s) => s.recoveryByDate);

  // Find the existing workout for this (week, day) — completed or not.
  const existingWorkout = useMemo(() => {
    if (!hydrated || !day) return null;
    const matches = Object.values(workouts)
      .filter((w) => w.weekNumber === weekNumber && w.dayNumber === dayNumber)
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
    return matches[0] ?? null;
  }, [hydrated, day, workouts, weekNumber, dayNumber]);

  // Start one if none exists.
  useEffect(() => {
    if (hydrated && day && !existingWorkout) {
      startWorkout(weekNumber, dayNumber);
    }
  }, [hydrated, day, existingWorkout, startWorkout, weekNumber, dayNumber]);

  const workout = existingWorkout;

  if (!day || !week) {
    return (
      <div className="p-4">
        <p>Day not found.</p>
        <Link href="/program" className="text-brand underline">
          Back to program
        </Link>
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const todayRecovery = recoveryByDate[today];
  const readiness = assessReadiness(todayRecovery);
  const rcls = readinessClasses(readiness.level);

  // Overall completion %
  let totalSets = 0;
  let doneSets = 0;
  if (workout) {
    for (const ex of workout.exerciseLogs) {
      totalSets += ex.sets.length;
      doneSets += ex.sets.filter((s) => s.completed).length;
    }
  }
  const overallPct = totalSets === 0 ? 0 : doneSets / totalSets;
  const allDone = overallPct >= 0.99;
  const isLogged = workout?.completed ?? false;

  // Collect all autoregulation flags across the whole workout.
  const allFlags = useMemo(() => {
    if (!workout) return [] as { exerciseName: string; message: string }[];
    const flags: { exerciseName: string; message: string }[] = [];
    for (const sec of day.sections) {
      if (sec.rpeTarget && typeof sec.rpeTarget !== "string") {
        const sectionEx = new Set(sec.exercises.map((e) => e.name));
        const scoped = {
          ...workout,
          exerciseLogs: workout.exerciseLogs.filter((l) =>
            sectionEx.has(l.exerciseName),
          ),
        };
        flags.push(
          ...flagOverRPE(scoped, sec.rpeTarget as number | [number, number]),
        );
      }
      if (sec.type === "conditioning") {
        const sectionEx = new Set(sec.exercises.map((e) => e.name));
        const scoped = {
          ...workout,
          exerciseLogs: workout.exerciseLogs.filter((l) =>
            sectionEx.has(l.exerciseName),
          ),
        };
        flags.push(...flagConditioningDrop(scoped));
      }
    }
    return flags;
  }, [workout, day]);

  return (
    <div className={cx("px-3 pt-3", workout && !isLogged ? "pb-[140px]" : "pb-4")}>
      <header className="flex items-center gap-2 mb-2">
        <button
          onClick={() => router.push("/program")}
          className="h-9 w-9 rounded-lg flex items-center justify-center bg-bg-elev tap hover:bg-bg-line"
          aria-label="Back"
        >
          <ArrowLeft size={18} />
        </button>
        <TTMark size={20} className="opacity-90" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-dim">
              Week {weekNumber} · Day {dayNumber}
            </span>
            <PhaseBadge phase={week.phase} />
          </div>
          <h1 className="display text-2xl font-bold leading-none tracking-tight mt-0.5">
            {day.title}
          </h1>
        </div>
        <div className="display text-base font-bold text-ink-muted tabular-nums">
          {Math.round(overallPct * 100)}%
        </div>
      </header>

      {/* Phase coaching banner */}
      <div className="card px-3 py-2 mb-2 flex items-start gap-2">
        <Info size={14} className="text-brand mt-0.5 shrink-0" />
        <div className="text-[12px] text-ink-muted leading-snug">
          {PHASE_DESCRIPTIONS[week.phase]}
        </div>
      </div>

      {/* Readiness banner */}
      {todayRecovery ? (
        <div
          className={cx(
            "card px-3 py-2 mb-2 border",
            rcls.bg,
            rcls.border,
          )}
        >
          <div className={cx("text-xs font-semibold uppercase tracking-wider", rcls.text)}>
            {readiness.headline}
          </div>
          {readiness.recommendations.length > 0 && (
            <ul className="mt-1 text-[12px] text-ink-muted list-disc pl-4 space-y-0.5">
              {readiness.recommendations.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <Link
          href="/recovery"
          className="card px-3 py-2 mb-2 flex items-center gap-2 text-[12px] text-ink-muted"
        >
          <AlertTriangle size={14} className="text-amber-400" />
          Log readiness to get autoregulation guidance →
        </Link>
      )}

      {/* Logged banner — only when this workout has been marked complete */}
      {workout && isLogged && (
        <div className="card border-emerald-500/40 bg-emerald-500/5 px-3 py-2.5 mb-2 flex items-center gap-3">
          <CheckCircle2 size={20} className="text-emerald-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Workout logged
            </p>
            <p className="text-[11px] text-ink-muted">
              Completed {workout.completedAt ? formatTime(workout.completedAt) : ""}
            </p>
          </div>
          <button
            onClick={() => uncompleteWorkout(workout.id)}
            className="btn btn-outline text-xs py-1.5 px-2.5"
          >
            <RotateCcw size={14} /> Unlog
          </button>
        </div>
      )}

      {/* All sections rendered vertically — no tabs */}
      {workout && (
        <div className="space-y-5">
          {day.sections.map((section, idx) => (
            <SectionBlock
              key={section.type + idx}
              workoutId={workout.id}
              section={section}
            />
          ))}

          {allFlags.length > 0 && (
            <div className="card border-amber-500/30 bg-amber-500/5 px-3 py-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-400 mb-1">
                Autoregulation
              </div>
              <ul className="text-[12px] text-ink leading-snug space-y-0.5">
                {allFlags.map((f, i) => (
                  <li key={`${f.exerciseName}-${i}`}>
                    <span className="text-ink-muted">{f.exerciseName}:</span> {f.message}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Session notes */}
          <div className="card p-3 space-y-2">
            <label className="text-[11px] uppercase tracking-wider text-ink-muted">
              Session notes
            </label>
            <textarea
              value={workout.sessionNotes ?? ""}
              onChange={(e) => setSessionNotes(workout.id, e.target.value)}
              placeholder="How did this workout feel? Anything off?"
              className="w-full bg-bg border border-bg-line rounded-lg px-2.5 py-2 text-sm focus:outline-none focus:border-brand"
              rows={2}
            />
          </div>

          {/* Save / Complete / Discard row */}
          <div className="flex gap-2 pb-2">
            {isLogged ? (
              <>
                <button
                  onClick={() => uncompleteWorkout(workout.id)}
                  className="btn btn-outline flex-1"
                >
                  <RotateCcw size={16} /> Unlog
                </button>
                <button
                  onClick={() => {
                    if (confirm("Delete this workout permanently?")) {
                      deleteWorkout(workout.id);
                      router.push("/program");
                    }
                  }}
                  className="btn btn-ghost"
                  aria-label="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    completeWorkout(workout.id);
                    router.push("/");
                  }}
                  className={cx(
                    "btn flex-1",
                    allDone ? "btn-primary" : "btn-outline",
                  )}
                >
                  <CheckCircle2 size={16} />
                  {allDone ? "Complete workout" : "Save & finish"}
                </button>
                <button
                  onClick={() => {
                    if (confirm("Discard this workout?")) {
                      deleteWorkout(workout.id);
                      router.push("/program");
                    }
                  }}
                  className="btn btn-ghost"
                >
                  Discard
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Sticky rest timer — independent of any single section */}
      {workout && !isLogged && (
        <div className="fixed inset-x-0 bottom-[68px] z-30 mx-auto max-w-screen-md px-3 pointer-events-none">
          <div className="pointer-events-auto">
            <RestTimer defaultSeconds={90} presets={[60, 90, 120]} />
          </div>
        </div>
      )}
    </div>
  );
}

function SectionBlock({
  workoutId,
  section,
}: {
  workoutId: string;
  section: Section;
}) {
  const workout = useStore((s) => s.workouts[workoutId]);
  const allWorkoutsMap = useStore((s) => s.workouts);
  const allWorkouts = useMemo(
    () => Object.values(allWorkoutsMap).filter((w) => w.completed && w.id !== workoutId),
    [allWorkoutsMap, workoutId],
  );
  const settings = useStore((s) => s.settings);
  const week = getWeek(workout?.weekNumber ?? 0);

  if (!workout || !week) return null;

  const logs = workout.exerciseLogs.filter((l) =>
    section.exercises.some((e) => e.name === l.exerciseName),
  );

  const exCount = section.exercises.length;
  const setCount = logs.reduce((sum, l) => sum + l.sets.length, 0);
  const doneCount = logs.reduce(
    (sum, l) => sum + l.sets.filter((s) => s.completed).length,
    0,
  );
  const pct = setCount === 0 ? 0 : doneCount / setCount;

  const meta: string[] = [];
  if (section.rounds) meta.push(`${section.rounds} rounds`);
  if (section.setsPrescribed) meta.push(`${section.setsPrescribed} sets`);
  if (section.restSeconds)
    meta.push(`rest ${section.restSeconds[0]}–${section.restSeconds[1]}s`);

  return (
    <section className="space-y-2 scroll-mt-4" id={`section-${section.type}`}>
      <div className="flex items-end justify-between gap-3 border-t border-bg-line pt-4">
        <div className="min-w-0">
          <h2 className="display text-2xl font-bold leading-none tracking-tight">
            {section.name}
          </h2>
          {meta.length > 0 && (
            <p className="text-[11px] text-ink-muted mt-1">{meta.join(" · ")}</p>
          )}
        </div>
        <div className="text-right shrink-0">
          <div className="text-[10px] uppercase tracking-wider text-ink-dim">
            {doneCount}/{setCount}
          </div>
          <div className="h-1 w-16 rounded-full bg-bg-elev overflow-hidden mt-1">
            <div
              className="h-full bg-brand transition-all duration-200"
              style={{ width: `${pct * 100}%` }}
            />
          </div>
        </div>
      </div>

      {section.notes && (
        <p className="text-[12px] text-ink-muted leading-snug">{section.notes}</p>
      )}

      {section.type === "warmup" ? (
        <WarmupChecklist
          workout={workout}
          exercises={section.exercises}
          logs={logs}
          rounds={section.rounds ?? 2}
        />
      ) : (
        <div className="space-y-2">
          {section.exercises.map((ex) => {
            const log = logs.find((l) => l.exerciseName === ex.name);
            if (!log) return null;
            return (
              <ExerciseCard
                key={ex.name}
                workout={workout}
                exercise={ex}
                log={log}
                phase={week.phase}
                units={settings.units}
                allWorkouts={allWorkouts}
                rpeTargetOverride={
                  section.rpeTarget as number | [number, number] | undefined
                }
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
