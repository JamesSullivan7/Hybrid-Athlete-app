"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronRight, Play } from "lucide-react";
import { PROGRAM } from "@/lib/program";
import { useStore } from "@/lib/store";
import { PhaseBadge } from "@/components/PhaseBadge";
import { cx } from "@/lib/utils";

export default function ProgramOverview() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const workouts = useStore((s) => s.workouts);

  const completedSet = useMemo(() => {
    const s = new Set<string>();
    for (const w of Object.values(workouts)) {
      if (w.completed) s.add(`${w.weekNumber}-${w.dayNumber}`);
    }
    return s;
  }, [workouts]);

  const inProgressSet = useMemo(() => {
    const s = new Set<string>();
    for (const w of Object.values(workouts)) {
      if (!w.completed) s.add(`${w.weekNumber}-${w.dayNumber}`);
    }
    return s;
  }, [workouts]);

  const [openWeek, setOpenWeek] = useState<number | null>(null);

  // open current week by default
  useEffect(() => {
    if (!hydrated) return;
    for (const w of PROGRAM.weeks) {
      const allDone = w.days.every((d) => completedSet.has(`${w.weekNumber}-${d.dayNumber}`));
      if (!allDone) {
        setOpenWeek((cur) => cur ?? w.weekNumber);
        return;
      }
    }
    setOpenWeek(12);
  }, [hydrated, completedSet]);

  return (
    <div className="px-3 pt-4 space-y-2">
      <header className="mb-2 pt-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-dim">
          12-Week Program
        </p>
        <h1 className="display text-4xl font-bold tracking-tight leading-none mt-1">
          Schedule
        </h1>
        <p className="text-[12px] text-ink-muted mt-1.5">
          3 days/week · Mon / Wed / Fri (or Tue/Thu/Sat)
        </p>
      </header>

      {PROGRAM.weeks.map((w) => {
        const doneCount = w.days.filter((d) =>
          completedSet.has(`${w.weekNumber}-${d.dayNumber}`),
        ).length;
        const isOpen = openWeek === w.weekNumber;
        const isCurrent = doneCount < 3 && (openWeek === null || w.weekNumber === openWeek);
        return (
          <div key={w.weekNumber} className="card overflow-hidden">
            <button
              onClick={() => setOpenWeek(isOpen ? null : w.weekNumber)}
              className="w-full px-3 py-3 flex items-center gap-3 tap"
            >
              <div
                className={cx(
                  "h-10 w-10 rounded-xl flex flex-col items-center justify-center text-[10px] font-bold leading-tight",
                  doneCount === 3
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-bg-elev text-ink-muted",
                )}
              >
                <span className="text-[9px] uppercase">Wk</span>
                <span className="text-base">{w.weekNumber}</span>
              </div>
              <div className="flex-1 text-left min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <PhaseBadge phase={w.phase} />
                  {isCurrent && (
                    <span className="chip border border-brand/40 bg-brand/10 text-brand">
                      Current
                    </span>
                  )}
                </div>
                <p className="text-xs text-ink-muted mt-0.5">
                  {w.phaseLabel} · {doneCount}/3 days complete
                </p>
              </div>
              <ChevronRight
                size={18}
                className={cx(
                  "text-ink-muted transition-transform",
                  isOpen && "rotate-90",
                )}
              />
            </button>

            {isOpen && (
              <div className="px-3 pb-3 grid grid-cols-1 gap-2">
                {w.days.map((d) => {
                  const k = `${w.weekNumber}-${d.dayNumber}`;
                  const done = completedSet.has(k);
                  const inProg = !done && inProgressSet.has(k);
                  return (
                    <Link
                      key={d.dayNumber}
                      href={`/workout/${w.weekNumber}/${d.dayNumber}`}
                      className={cx(
                        "rounded-xl border px-3 py-2.5 flex items-center gap-3 tap",
                        done
                          ? "border-emerald-500/40 bg-emerald-500/5"
                          : inProg
                            ? "border-amber-500/40 bg-amber-500/5"
                            : "border-bg-line bg-bg-elev/50",
                      )}
                    >
                      <div className="text-[10px] uppercase tracking-wider text-ink-muted shrink-0">
                        Day {d.dayNumber}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold leading-tight">
                          {d.title}
                        </p>
                        <p className="text-[11px] text-ink-muted mt-0.5">
                          {d.sections.map((s) => s.name.split(" / ")[0]).join(" · ")}
                        </p>
                      </div>
                      {done ? (
                        <CheckCircle2 size={18} className="text-emerald-400" />
                      ) : (
                        <Play size={16} className="text-brand" />
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
