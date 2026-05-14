"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Plus, NotebookPen } from "lucide-react";
import type { Exercise, ExerciseLog, Units, WorkoutLog } from "@/lib/types";
import { useStore } from "@/lib/store";
import { SetRow } from "./SetRow";
import { ConditioningTag } from "./ConditioningTag";
import { RPEChip } from "./RPEChip";
import { cx } from "@/lib/utils";
import { lastPerformance, progressionSuggestion } from "@/lib/progression";
import type { Phase } from "@/lib/types";
import { SUBSTITUTIONS } from "@/lib/program";

interface Props {
  workout: WorkoutLog;
  exercise: Exercise;
  log: ExerciseLog;
  phase: Phase;
  units: Units;
  allWorkouts: WorkoutLog[];
  rpeTargetOverride?: number | [number, number];
}

export function ExerciseCard({
  workout,
  exercise,
  log,
  phase,
  units,
  allWorkouts,
  rpeTargetOverride,
}: Props) {
  const [open, setOpen] = useState(true);
  const [showNotes, setShowNotes] = useState(!!log.notes);

  const updateSet = useStore((s) => s.updateSet);
  const addSet = useStore((s) => s.addSet);
  const removeSet = useStore((s) => s.removeSet);
  const setExerciseNotes = useStore((s) => s.setExerciseNotes);

  const prev = lastPerformance(allWorkouts, exercise.name, workout.id);
  const completedSets = log.sets.filter((s) => s.completed).length;
  const totalSets = log.sets.length;

  const target = exercise.rpeTarget ?? rpeTargetOverride;

  const suggestion =
    exercise.trackingType === "weight_reps_rpe" && prev?.topSet
      ? progressionSuggestion({
          phase,
          prevTopWeight: prev.topSet.weight,
          prevTopReps: prev.topSet.reps,
          prevAvgRPE: avgRPE(prev.sets),
          rpeTarget: target,
        })
      : null;

  const sub = SUBSTITUTIONS[exercise.name];

  return (
    <div className="card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2 px-3 py-3 tap"
      >
        <div className="flex-1 text-left min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h3 className="font-semibold text-ink leading-tight">{exercise.name}</h3>
            {exercise.conditioningTag && (
              <ConditioningTag tag={exercise.conditioningTag} />
            )}
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-ink-muted flex-wrap">
            <span className="font-medium">{exercise.prescription}</span>
            {target !== undefined && <RPEChip rpe={target} />}
          </div>
        </div>
        <div className="text-xs text-ink-muted tabular-nums">
          {completedSets}/{totalSets}
        </div>
        {open ? (
          <ChevronUp size={18} className="text-ink-muted" />
        ) : (
          <ChevronDown size={18} className="text-ink-muted" />
        )}
      </button>

      {open && (
        <div className="px-3 pb-3 space-y-1.5">
          {suggestion && (
            <div className="rounded-lg border border-brand/30 bg-brand/5 px-2.5 py-2 text-[12px] text-brand leading-snug">
              {suggestion}
            </div>
          )}

          {log.sets.map((s, idx) => (
            <SetRow
              key={s.setNumber}
              set={s}
              exercise={exercise}
              units={units}
              prevSet={prev?.sets[idx]}
              onChange={(patch) =>
                updateSet(workout.id, exercise.name, s.setNumber, patch)
              }
              onRemove={() => removeSet(workout.id, exercise.name, s.setNumber)}
              canRemove={log.sets.length > 1}
            />
          ))}

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => addSet(workout.id, exercise.name)}
              className="btn btn-outline text-xs flex-1 py-2"
            >
              <Plus size={14} /> add set
            </button>
            <button
              type="button"
              onClick={() => setShowNotes((v) => !v)}
              className={cx(
                "btn text-xs py-2 px-3",
                showNotes ? "btn-primary" : "btn-outline",
              )}
            >
              <NotebookPen size={14} />
            </button>
          </div>

          {showNotes && (
            <textarea
              value={log.notes ?? ""}
              onChange={(e) =>
                setExerciseNotes(workout.id, exercise.name, e.target.value)
              }
              placeholder="Cues, form notes, feel…"
              className="w-full text-sm bg-bg border border-bg-line rounded-lg px-2.5 py-2 mt-1 focus:outline-none focus:border-brand"
              rows={2}
            />
          )}

          {sub && (
            <div className="text-[10px] text-ink-dim italic">
              Sub: {sub}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function avgRPE(sets: { rpe?: number; completed?: boolean }[]): number | undefined {
  const arr = sets.filter((s) => typeof s.rpe === "number").map((s) => s.rpe!);
  if (arr.length === 0) return undefined;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}
