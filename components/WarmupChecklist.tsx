"use client";

import { Check } from "lucide-react";
import type { Exercise, ExerciseLog, WorkoutLog } from "@/lib/types";
import { useStore } from "@/lib/store";
import { cx } from "@/lib/utils";

export function WarmupChecklist({
  workout,
  exercises,
  logs,
  rounds,
}: {
  workout: WorkoutLog;
  exercises: Exercise[];
  logs: ExerciseLog[];
  rounds: number;
}) {
  const updateSet = useStore((s) => s.updateSet);

  return (
    <div className="card p-3 space-y-2">
      <div className="text-[11px] uppercase tracking-wider text-ink-muted">
        {rounds} rounds — tap to mark each round complete
      </div>
      {exercises.map((ex) => {
        const log = logs.find((l) => l.exerciseName === ex.name);
        if (!log) return null;
        return (
          <div key={ex.name} className="flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium leading-tight">{ex.name}</div>
              <div className="text-[11px] text-ink-muted">{ex.prescription}</div>
            </div>
            <div className="flex gap-1">
              {log.sets.map((s) => (
                <button
                  key={s.setNumber}
                  type="button"
                  onClick={() =>
                    updateSet(workout.id, ex.name, s.setNumber, {
                      completed: !s.completed,
                    })
                  }
                  className={cx(
                    "h-9 w-9 rounded-lg tap flex items-center justify-center text-xs font-bold",
                    s.completed
                      ? "bg-emerald-500 text-bg"
                      : "bg-bg-elev border border-bg-line text-ink-muted",
                  )}
                  aria-label={`Round ${s.setNumber}`}
                >
                  {s.completed ? <Check size={14} strokeWidth={3} /> : s.setNumber}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
