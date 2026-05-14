"use client";

import { useEffect, useMemo, useState } from "react";
import { Trophy, Activity, Target, TrendingUp } from "lucide-react";
import { useStore } from "@/lib/store";
import { findPRs, weeklyRepCounts, estimated1RM } from "@/lib/progression";
import { PROGRAM } from "@/lib/program";
import { cx } from "@/lib/utils";
import type { WorkoutLog } from "@/lib/types";

export default function ProgressPage() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const workouts = useStore((s) => s.workouts);
  const settings = useStore((s) => s.settings);

  const completed = useMemo(
    () => Object.values(workouts).filter((w) => w.completed),
    [workouts],
  );
  const prs = useMemo(() => findPRs(completed), [completed]);

  const currentWeek = useMemo(() => {
    for (const w of PROGRAM.weeks) {
      const doneNums = new Set(
        completed
          .filter((c) => c.weekNumber === w.weekNumber)
          .map((c) => c.dayNumber),
      );
      if (doneNums.size < 3) return w.weekNumber;
    }
    return 12;
  }, [completed]);

  const weekRepCounts = useMemo(
    () => weeklyRepCounts(completed, currentWeek),
    [completed, currentWeek],
  );

  const avgRPE = useMemo(() => {
    const all: number[] = [];
    for (const w of completed) {
      for (const ex of w.exerciseLogs) {
        for (const s of ex.sets) {
          if (typeof s.rpe === "number") all.push(s.rpe);
        }
      }
    }
    if (all.length === 0) return 0;
    return all.reduce((a, b) => a + b, 0) / all.length;
  }, [completed]);

  const totalVolume = useMemo(() => {
    let v = 0;
    for (const w of completed) {
      for (const ex of w.exerciseLogs) {
        for (const s of ex.sets) {
          if (typeof s.weight === "number" && typeof s.reps === "number") {
            v += s.weight * s.reps;
          }
        }
      }
    }
    return v;
  }, [completed]);

  // build per-week completion stats
  const weekStats = useMemo(() => {
    return PROGRAM.weeks.map((w) => {
      const wk = completed.filter((c) => c.weekNumber === w.weekNumber);
      return {
        week: w.weekNumber,
        phase: w.phase,
        completed: wk.length,
      };
    });
  }, [completed]);

  // Top lifts trends — pick a handful
  const trendedLifts = useMemo(() => {
    const interesting = [
      "DB Bench Press",
      "Weighted Pull-Ups",
      "Trap Bar Deadlift",
      "DB Front Squat",
      "Front-Foot Elevated Split Squat",
    ];
    return interesting.map((name) => ({
      name,
      series: buildSeries(completed, name),
    }));
  }, [completed]);

  if (!hydrated) return <div className="p-4 text-ink-muted">Loading…</div>;

  return (
    <div className="px-3 pt-4 space-y-3">
      <header className="pt-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-dim">
          Progress
        </p>
        <h1 className="display text-4xl font-bold tracking-tight leading-none mt-1">
          Trends & PRs
        </h1>
      </header>

      {/* Top stats */}
      <div className="grid grid-cols-3 gap-2">
        <Stat icon={<Activity size={14} />} label="Workouts" value={completed.length} />
        <Stat icon={<Trophy size={14} />} label="PRs" value={Object.keys(prs).length} />
        <Stat
          icon={<TrendingUp size={14} />}
          label="Avg RPE"
          value={avgRPE > 0 ? avgRPE.toFixed(1) : "—"}
        />
      </div>

      <div className="card p-3">
        <p className="text-[11px] uppercase tracking-wider text-ink-muted">
          Total volume lifted
        </p>
        <p className="text-2xl font-bold tabular-nums">
          {Math.round(totalVolume).toLocaleString()}{" "}
          <span className="text-sm font-normal text-ink-muted">{settings.units}</span>
        </p>
      </div>

      {/* Weekly working reps */}
      <div className="card p-3">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[11px] uppercase tracking-wider text-ink-muted">
            Week {currentWeek} working reps
          </p>
          <Target size={14} className="text-brand" />
        </div>
        <div className="space-y-2.5">
          {weekRepCounts.map((c) => (
            <RepBar key={c.category} rep={c} />
          ))}
        </div>
      </div>

      {/* Weekly completion */}
      <div className="card p-3">
        <p className="text-[11px] uppercase tracking-wider text-ink-muted mb-2">
          12-Week consistency
        </p>
        <div className="grid grid-cols-12 gap-1">
          {weekStats.map((w) => (
            <div key={w.week} className="flex flex-col gap-0.5 items-center">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={cx(
                    "h-3 w-full rounded-sm",
                    i < w.completed ? phaseDotClass(w.phase) : "bg-bg-elev",
                  )}
                />
              ))}
              <span className="text-[9px] text-ink-dim mt-0.5">{w.week}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Trended lifts */}
      <div className="card p-3">
        <p className="text-[11px] uppercase tracking-wider text-ink-muted mb-3">
          Main lift e1RM trend
        </p>
        <div className="space-y-3">
          {trendedLifts.map((t) => (
            <LiftTrend
              key={t.name}
              name={t.name}
              series={t.series}
              units={settings.units}
            />
          ))}
        </div>
      </div>

      {/* PR list */}
      <div className="card p-3">
        <p className="text-[11px] uppercase tracking-wider text-ink-muted mb-2">
          All PRs ({Object.keys(prs).length})
        </p>
        {Object.values(prs).length === 0 ? (
          <p className="text-sm text-ink-muted">
            No PRs yet — log a few workouts to start tracking.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {Object.values(prs)
              .sort((a, b) => b.estimated1RM - a.estimated1RM)
              .map((pr) => (
                <li
                  key={pr.exerciseName}
                  className="flex items-center gap-2 text-sm"
                >
                  <Trophy size={14} className="text-amber-400 shrink-0" />
                  <span className="flex-1 truncate">{pr.exerciseName}</span>
                  <span className="font-semibold tabular-nums">
                    {pr.weight} × {pr.reps}
                  </span>
                  <span className="text-[10px] text-ink-muted tabular-nums">
                    e1RM {pr.estimated1RM}
                  </span>
                </li>
              ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="card p-3">
      <div className="text-ink-muted flex items-center gap-1 text-[10px] uppercase tracking-wider">
        {icon} {label}
      </div>
      <div className="text-2xl font-bold tabular-nums mt-1">{value}</div>
    </div>
  );
}

function RepBar({
  rep,
}: {
  rep: ReturnType<typeof weeklyRepCounts>[number];
}) {
  const labelMap = {
    heavyHinge: "Heavy hinge",
    squatUnilateral: "Squat / unilateral",
    upperPushPull: "Upper push/pull",
  } as const;
  const max = rep.target[1] * 1.2;
  const pct = Math.min(1, rep.count / max);
  const targetMin = rep.target[0] / max;
  const targetMax = rep.target[1] / max;
  return (
    <div>
      <div className="flex justify-between text-[12px] mb-1">
        <span className="font-medium">{labelMap[rep.category]}</span>
        <span className="tabular-nums text-ink-muted">
          {rep.count} / {rep.target[0]}–{rep.target[1]}
          {rep.status === "in" && (
            <span className="ml-1.5 text-emerald-400">on target</span>
          )}
          {rep.status === "under" && (
            <span className="ml-1.5 text-amber-400">under</span>
          )}
          {rep.status === "over" && (
            <span className="ml-1.5 text-purple-300">over</span>
          )}
        </span>
      </div>
      <div className="relative h-2 rounded bg-bg-elev overflow-hidden">
        <div
          className="absolute inset-y-0 bg-emerald-500/20"
          style={{
            left: `${targetMin * 100}%`,
            right: `${(1 - targetMax) * 100}%`,
          }}
        />
        <div
          className={cx(
            "absolute inset-y-0 left-0 rounded",
            rep.status === "in" && "bg-emerald-500",
            rep.status === "under" && "bg-amber-500",
            rep.status === "over" && "bg-purple-500",
          )}
          style={{ width: `${pct * 100}%` }}
        />
      </div>
    </div>
  );
}

function phaseDotClass(phase: string) {
  if (phase === "base") return "bg-emerald-500";
  if (phase === "build") return "bg-brand";
  if (phase === "peak") return "bg-amber-500";
  return "bg-purple-500";
}

function buildSeries(
  completed: WorkoutLog[],
  exerciseName: string,
): { date: string; e1rm: number }[] {
  const series: { date: string; e1rm: number }[] = [];
  for (const w of completed.sort((a, b) => a.startedAt.localeCompare(b.startedAt))) {
    const ex = w.exerciseLogs.find((e) => e.exerciseName === exerciseName);
    if (!ex) continue;
    let best = 0;
    for (const s of ex.sets) {
      if (!s.completed) continue;
      if (typeof s.weight === "number" && typeof s.reps === "number") {
        best = Math.max(best, estimated1RM(s.weight, s.reps));
      }
    }
    if (best > 0) {
      series.push({ date: w.completedAt ?? w.startedAt, e1rm: best });
    }
  }
  return series;
}

function LiftTrend({
  name,
  series,
  units,
}: {
  name: string;
  series: { date: string; e1rm: number }[];
  units: string;
}) {
  if (series.length === 0) {
    return (
      <div className="text-xs">
        <div className="font-semibold">{name}</div>
        <div className="text-ink-muted">No data yet</div>
      </div>
    );
  }
  const max = Math.max(...series.map((s) => s.e1rm));
  const min = Math.min(...series.map((s) => s.e1rm));
  const range = max - min || 1;
  const W = 280;
  const H = 50;
  const stepX = series.length > 1 ? W / (series.length - 1) : 0;
  const points = series.map((s, i) => {
    const x = i * stepX;
    const y = H - ((s.e1rm - min) / range) * (H - 8) - 4;
    return `${x},${y}`;
  });
  const last = series[series.length - 1];
  const delta = series.length > 1 ? last.e1rm - series[0].e1rm : 0;

  return (
    <div>
      <div className="flex items-baseline justify-between text-xs mb-1">
        <span className="font-semibold">{name}</span>
        <span className="text-ink-muted tabular-nums">
          {last.e1rm} {units} e1RM
          {delta !== 0 && (
            <span
              className={cx(
                "ml-1.5 font-semibold",
                delta > 0 ? "text-emerald-400" : "text-amber-400",
              )}
            >
              {delta > 0 ? "+" : ""}
              {delta}
            </span>
          )}
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-12">
        <polyline
          points={points.join(" ")}
          fill="none"
          stroke="#D93B58"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {series.map((s, i) => (
          <circle
            key={i}
            cx={i * stepX}
            cy={H - ((s.e1rm - min) / range) * (H - 8) - 4}
            r={2.5}
            fill="#D93B58"
          />
        ))}
      </svg>
    </div>
  );
}
