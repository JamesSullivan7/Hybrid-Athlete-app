"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Play,
  Flame,
  TrendingUp,
  CheckCircle2,
  HeartPulse,
  Trophy,
  ChevronRight,
  Settings,
} from "lucide-react";
import { PROGRAM, getDay, PHASE_DESCRIPTIONS } from "@/lib/program";
import { useStore } from "@/lib/store";
import { assessReadiness, readinessClasses } from "@/lib/autoregulation";
import { findPRs } from "@/lib/progression";
import { PhaseBadge } from "@/components/PhaseBadge";
import { ProgressRing } from "@/components/ProgressRing";
import { LogoCompact } from "@/components/Logo";
import { cx, formatDate } from "@/lib/utils";

export default function Dashboard() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const workouts = useStore((s) => s.workouts);
  const recoveryByDate = useStore((s) => s.recoveryByDate);
  const settings = useStore((s) => s.settings);

  const all = useMemo(() => Object.values(workouts), [workouts]);
  const completed = useMemo(() => all.filter((w) => w.completed), [all]);
  const prs = useMemo(() => findPRs(completed), [completed]);

  // Figure out current week/day
  const { currentWeek, nextDay } = useMemo(() => {
    if (!hydrated) return { currentWeek: PROGRAM.weeks[0], nextDay: PROGRAM.weeks[0].days[0] };
    // current week = lowest week with incomplete days, fallback to last
    for (const w of PROGRAM.weeks) {
      const doneDayNums = new Set(
        completed
          .filter((c) => c.weekNumber === w.weekNumber)
          .map((c) => c.dayNumber),
      );
      const next = w.days.find((d) => !doneDayNums.has(d.dayNumber));
      if (next) return { currentWeek: w, nextDay: next };
    }
    return {
      currentWeek: PROGRAM.weeks[PROGRAM.weeks.length - 1],
      nextDay: PROGRAM.weeks[PROGRAM.weeks.length - 1].days[2],
    };
  }, [hydrated, completed]);

  const totalDays = PROGRAM.weeks.length * 3;
  const completionPct = hydrated ? completed.length / totalDays : 0;

  const weekDays = currentWeek.days;
  const weekCompletedDayNums = new Set(
    completed
      .filter((c) => c.weekNumber === currentWeek.weekNumber)
      .map((c) => c.dayNumber),
  );

  // streak
  const streak = useMemo(() => {
    if (!hydrated || completed.length === 0) return 0;
    const dates = Array.from(
      new Set(
        completed
          .map((c) => (c.completedAt ?? c.startedAt).slice(0, 10))
          .sort(),
      ),
    ).reverse();
    let s = 0;
    let cursor = new Date();
    for (const d of dates) {
      const dCursor = cursor.toISOString().slice(0, 10);
      if (d === dCursor) {
        s += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else if (d < dCursor) {
        // gap
        break;
      }
    }
    return s;
  }, [hydrated, completed]);

  const today = new Date().toISOString().slice(0, 10);
  const todayRecovery = recoveryByDate[today];
  const readiness = assessReadiness(todayRecovery);
  const rcls = readinessClasses(readiness.level);

  const recentPRs = useMemo(() => {
    return Object.values(prs)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 3);
  }, [prs]);

  if (!hydrated) {
    return <div className="p-4 text-ink-muted">Loading…</div>;
  }

  return (
    <div className="px-3 pt-5 space-y-3">
      <header className="flex items-start justify-between mb-3 gap-3">
        <LogoCompact size="hero" />
        <div className="flex items-center gap-2 pt-1 shrink-0">
          <ProgressRing
            value={completionPct}
            label={`${Math.round(completionPct * 100)}%`}
            sub={`${completed.length}/${totalDays}`}
            color="#D93B58"
          />
          <Link
            href="/settings"
            className="h-9 w-9 rounded-lg bg-bg-elev tap flex items-center justify-center text-ink-muted hover:text-ink"
            aria-label="Settings"
          >
            <Settings size={18} />
          </Link>
        </div>
      </header>

      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-dim">
          12-Week Hybrid Athlete
        </p>
        <h1 className="display text-4xl font-bold tracking-tight leading-none mt-1">
          Dashboard
        </h1>
      </div>

      {/* Current phase */}
      <div className="card p-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-ink-muted">
              Current phase
            </p>
            <div className="flex items-center gap-2 mt-1">
              <PhaseBadge phase={currentWeek.phase} size="md" />
              <span className="text-sm font-semibold">
                Week {currentWeek.weekNumber} / 12
              </span>
            </div>
          </div>
          <Link
            href="/program"
            className="text-brand text-xs flex items-center"
          >
            Program <ChevronRight size={14} />
          </Link>
        </div>
        <p className="text-[12px] text-ink-muted mt-2 leading-snug">
          {PHASE_DESCRIPTIONS[currentWeek.phase]}
        </p>
      </div>

      {/* Next workout */}
      <div className="card p-3">
        <div className="flex items-center justify-between mb-1">
          <p className="text-[11px] uppercase tracking-wider text-ink-muted">
            Next workout
          </p>
          <span className="text-[11px] text-ink-muted">
            W{currentWeek.weekNumber} · D{nextDay.dayNumber}
          </span>
        </div>
        <h2 className="display text-3xl font-bold leading-none tracking-tight mt-0.5">
          {nextDay.title}
        </h2>
        <div className="mt-2 flex items-center gap-2 text-[12px] text-ink-muted">
          {nextDay.sections.map((s) => (
            <span key={s.type}>{s.name.split(" / ")[0]}</span>
          )).reduce<React.ReactNode[]>((arr, el, i) => {
            if (i > 0) arr.push(<span key={`d${i}`} className="text-ink-dim">·</span>);
            arr.push(el);
            return arr;
          }, [])}
        </div>
        <Link
          href={`/workout/${currentWeek.weekNumber}/${nextDay.dayNumber}`}
          className="btn btn-primary w-full mt-3"
        >
          <Play size={16} fill="currentColor" /> Start workout
        </Link>
      </div>

      {/* Readiness */}
      <Link
        href="/recovery"
        className={cx("card px-3 py-2.5 border flex items-center gap-3", rcls.bg, rcls.border)}
      >
        <HeartPulse size={18} className={rcls.text} />
        <div className="flex-1 min-w-0">
          <p className="text-[11px] uppercase tracking-wider text-ink-muted">
            Readiness
          </p>
          <p className={cx("font-semibold text-sm leading-tight", rcls.text)}>
            {readiness.headline}
          </p>
        </div>
        <ChevronRight size={16} className="text-ink-muted" />
      </Link>

      {/* This week */}
      <div className="card p-3">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[11px] uppercase tracking-wider text-ink-muted">
            This week
          </p>
          <span className="text-[11px] text-ink-muted">
            {weekCompletedDayNums.size}/3 done
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {weekDays.map((d) => {
            const done = weekCompletedDayNums.has(d.dayNumber);
            return (
              <Link
                key={d.dayNumber}
                href={`/workout/${currentWeek.weekNumber}/${d.dayNumber}`}
                className={cx(
                  "rounded-xl border px-2 py-2 text-center tap",
                  done
                    ? "border-emerald-500/40 bg-emerald-500/10"
                    : "border-bg-line bg-bg-elev/50",
                )}
              >
                <div className="text-[10px] uppercase tracking-wider text-ink-muted">
                  Day {d.dayNumber}
                </div>
                <div className="text-xs font-semibold leading-tight mt-0.5">
                  {d.focus}
                </div>
                {done && (
                  <CheckCircle2
                    size={14}
                    className="text-emerald-400 mx-auto mt-1"
                  />
                )}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Link href="/progress" className="card p-3 tap">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-ink-muted">
                Streak
              </p>
              <p className="display text-4xl font-bold flex items-center gap-1 leading-none mt-1">
                {streak}
                {streak >= 3 && <Flame size={16} className="text-orange-400" />}
              </p>
              <p className="text-[10px] text-ink-muted">days</p>
            </div>
            <TrendingUp size={18} className="text-brand" />
          </div>
        </Link>
        <Link href="/progress" className="card p-3 tap">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-ink-muted">
                PRs
              </p>
              <p className="display text-4xl font-bold leading-none mt-1">
                {Object.keys(prs).length}
              </p>
              <p className="text-[10px] text-ink-muted">tracked lifts</p>
            </div>
            <Trophy size={18} className="text-amber-400" />
          </div>
        </Link>
      </div>

      {recentPRs.length > 0 && (
        <div className="card p-3">
          <p className="text-[11px] uppercase tracking-wider text-ink-muted mb-2">
            Recent PRs
          </p>
          <ul className="space-y-1.5">
            {recentPRs.map((pr) => (
              <li
                key={pr.exerciseName + pr.date}
                className="flex items-center gap-2 text-sm"
              >
                <Trophy size={14} className="text-amber-400 shrink-0" />
                <span className="flex-1 truncate">{pr.exerciseName}</span>
                <span className="font-semibold tabular-nums">
                  {pr.weight} {settings.units} × {pr.reps}
                </span>
                <span className="text-[10px] text-ink-muted">
                  {formatDate(pr.date)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
