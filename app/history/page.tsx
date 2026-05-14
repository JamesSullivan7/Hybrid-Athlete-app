"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, Calendar, ChevronRight, RotateCcw } from "lucide-react";
import { useStore } from "@/lib/store";
import { findPRs, estimated1RM } from "@/lib/progression";
import { cx, formatDate, durationMinutes } from "@/lib/utils";
import type { WorkoutLog } from "@/lib/types";

export default function HistoryPage() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const workouts = useStore((s) => s.workouts);
  const settings = useStore((s) => s.settings);
  const uncompleteWorkout = useStore((s) => s.uncompleteWorkout);
  const [query, setQuery] = useState("");

  const completed = useMemo(
    () =>
      Object.values(workouts)
        .filter((w) => w.completed)
        .sort((a, b) =>
          (b.completedAt ?? b.startedAt).localeCompare(a.completedAt ?? a.startedAt),
        ),
    [workouts],
  );

  const prs = useMemo(() => findPRs(completed), [completed]);

  // Build exercise index for search
  const exerciseIndex = useMemo(() => {
    const map = new Map<string, { workout: WorkoutLog; topReps: number; topWeight: number; e1rm: number }[]>();
    for (const w of completed) {
      for (const ex of w.exerciseLogs) {
        const arr = map.get(ex.exerciseName) ?? [];
        let topReps = 0,
          topWeight = 0,
          e1rm = 0;
        for (const s of ex.sets) {
          if (!s.completed) continue;
          if (typeof s.weight === "number" && typeof s.reps === "number") {
            const e = estimated1RM(s.weight, s.reps);
            if (e > e1rm) {
              e1rm = e;
              topReps = s.reps;
              topWeight = s.weight;
            }
          }
        }
        if (e1rm > 0) {
          arr.push({ workout: w, topReps, topWeight, e1rm });
        }
        map.set(ex.exerciseName, arr);
      }
    }
    return map;
  }, [completed]);

  const filteredExercises = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return Array.from(exerciseIndex.entries())
      .filter(([name]) => name.toLowerCase().includes(q))
      .map(([name, history]) => ({ name, history }));
  }, [query, exerciseIndex]);

  if (!hydrated) return <div className="p-4 text-ink-muted">Loading…</div>;

  return (
    <div className="px-3 pt-4 space-y-3">
      <header className="pt-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-dim">
          History
        </p>
        <h1 className="display text-4xl font-bold tracking-tight leading-none mt-1">
          Workout log
        </h1>
      </header>

      <div className="card p-2 flex items-center gap-2">
        <Search size={16} className="text-ink-muted ml-1" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search exercises…"
          className="flex-1 bg-transparent text-sm focus:outline-none"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="text-ink-muted text-xs px-2"
          >
            clear
          </button>
        )}
      </div>

      {filteredExercises.length > 0 && (
        <div className="space-y-2">
          {filteredExercises.map(({ name, history }) => {
            const pr = prs[normalizeKey(name)];
            return (
              <div key={name} className="card p-3">
                <div className="flex items-baseline justify-between mb-2">
                  <h3 className="font-semibold">{name}</h3>
                  {pr && (
                    <span className="text-[11px] text-amber-400 font-semibold tabular-nums">
                      PR {pr.weight}×{pr.reps}
                    </span>
                  )}
                </div>
                <ul className="space-y-1">
                  {history
                    .slice()
                    .sort((a, b) =>
                      (b.workout.completedAt ?? b.workout.startedAt).localeCompare(
                        a.workout.completedAt ?? a.workout.startedAt,
                      ),
                    )
                    .slice(0, 8)
                    .map((h, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-2 text-xs"
                      >
                        <Calendar size={12} className="text-ink-dim" />
                        <span className="text-ink-muted">
                          W{h.workout.weekNumber}·D{h.workout.dayNumber}
                        </span>
                        <span className="flex-1" />
                        <span className="font-semibold tabular-nums">
                          {h.topWeight} {settings.units} × {h.topReps}
                        </span>
                        <span className="text-[10px] text-ink-dim tabular-nums">
                          e1RM {h.e1rm}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      {!query && (
        <div className="space-y-2">
          {completed.length === 0 ? (
            <div className="card p-4 text-center text-sm text-ink-muted">
              No completed workouts yet. Start your first session from the Dashboard.
            </div>
          ) : (
            completed.map((w) => {
              const dur = durationMinutes(w.startedAt, w.completedAt);
              const totalSets = w.exerciseLogs.reduce(
                (sum, e) => sum + e.sets.filter((s) => s.completed).length,
                0,
              );
              return (
                <div
                  key={w.id}
                  className="card p-3 flex items-center gap-2"
                >
                  <Link
                    href={`/workout/${w.weekNumber}/${w.dayNumber}`}
                    className="flex items-center gap-3 flex-1 min-w-0 tap"
                  >
                    <div className="h-10 w-10 rounded-xl bg-bg-elev flex flex-col items-center justify-center">
                      <span className="text-[9px] uppercase text-ink-muted">W</span>
                      <span className="text-base font-bold">{w.weekNumber}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold leading-tight">
                        Day {w.dayNumber}
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        {formatDate(w.completedAt ?? w.startedAt)} · {totalSets} sets
                        {dur ? ` · ${dur} min` : ""}
                      </p>
                    </div>
                    <ChevronRight size={16} className="text-ink-muted" />
                  </Link>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      if (confirm("Unlog this workout? It moves back to in-progress so you can edit.")) {
                        uncompleteWorkout(w.id);
                      }
                    }}
                    className="h-9 w-9 rounded-lg bg-bg-elev flex items-center justify-center tap text-ink-muted hover:text-brand hover:bg-brand/10"
                    aria-label="Unlog workout"
                    title="Unlog"
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

function normalizeKey(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}
