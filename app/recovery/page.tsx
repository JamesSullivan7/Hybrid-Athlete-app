"use client";

import { useEffect, useMemo, useState } from "react";
import { Save } from "lucide-react";
import { useStore } from "@/lib/store";
import { assessReadiness, readinessClasses } from "@/lib/autoregulation";
import { cx, formatDate } from "@/lib/utils";

const QUESTIONS: { key: keyof Recovery; label: string; invert?: boolean; sub: string }[] = [
  { key: "sleep", label: "Sleep quality", sub: "Last night", invert: true },
  { key: "hydration", label: "Hydration", sub: "Past 24h", invert: true },
  { key: "soreness", label: "Muscle soreness", sub: "Higher = worse" },
  { key: "jointPain", label: "Joint pain", sub: "Higher = worse" },
  { key: "energy", label: "Energy", sub: "Higher = better", invert: true },
  { key: "stress", label: "Stress", sub: "Higher = worse" },
];

type Recovery = {
  sleep: number;
  hydration: number;
  soreness: number;
  jointPain: number;
  energy: number;
  stress: number;
  notes?: string;
};

export default function RecoveryPage() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const recoveryByDate = useStore((s) => s.recoveryByDate);
  const logRecovery = useStore((s) => s.logRecovery);

  const today = new Date().toISOString().slice(0, 10);
  const existing = recoveryByDate[today];

  const [vals, setVals] = useState<Recovery>({
    sleep: existing?.sleep ?? 3,
    hydration: existing?.hydration ?? 3,
    soreness: existing?.soreness ?? 3,
    jointPain: existing?.jointPain ?? 2,
    energy: existing?.energy ?? 3,
    stress: existing?.stress ?? 2,
    notes: existing?.notes ?? "",
  });

  useEffect(() => {
    if (existing) {
      setVals({
        sleep: existing.sleep,
        hydration: existing.hydration,
        soreness: existing.soreness,
        jointPain: existing.jointPain,
        energy: existing.energy,
        stress: existing.stress,
        notes: existing.notes ?? "",
      });
    }
  }, [existing]);

  const readiness = useMemo(() => assessReadiness({ ...vals, loggedAt: new Date().toISOString() }), [vals]);
  const rcls = readinessClasses(readiness.level);

  const save = () => {
    logRecovery(today, {
      ...vals,
      loggedAt: new Date().toISOString(),
    });
  };

  const past = useMemo(() => {
    return Object.entries(recoveryByDate)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 7);
  }, [recoveryByDate]);

  if (!hydrated) return <div className="p-4 text-ink-muted">Loading…</div>;

  return (
    <div className="px-3 pt-4 space-y-3">
      <header className="pt-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-dim">
          Recovery / Readiness
        </p>
        <h1 className="display text-4xl font-bold tracking-tight leading-none mt-1">
          How are you today?
        </h1>
      </header>

      <div className={cx("card p-3 border", rcls.bg, rcls.border)}>
        <p className={cx("text-xs font-semibold uppercase tracking-wider", rcls.text)}>
          {readiness.headline}
        </p>
        {readiness.recommendations.length > 0 && (
          <ul className="mt-1 text-[12px] text-ink-muted list-disc pl-4 space-y-0.5">
            {readiness.recommendations.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-2">
        {QUESTIONS.map((q) => (
          <div key={q.key} className="card p-3">
            <div className="flex items-baseline justify-between mb-2">
              <div>
                <p className="text-sm font-semibold">{q.label}</p>
                <p className="text-[10px] text-ink-muted">{q.sub}</p>
              </div>
              <span className="text-xs text-ink-muted tabular-nums">
                {vals[q.key] as number}/5
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => {
                const active = (vals[q.key] as number) === n;
                return (
                  <button
                    key={n}
                    onClick={() =>
                      setVals((v) => ({ ...v, [q.key]: n }))
                    }
                    className={cx(
                      "h-11 rounded-lg font-semibold tap",
                      active
                        ? "bg-brand text-bg"
                        : "bg-bg-elev text-ink-muted border border-bg-line",
                    )}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div className="card p-3">
          <p className="text-sm font-semibold mb-2">Notes</p>
          <textarea
            value={vals.notes ?? ""}
            onChange={(e) => setVals((v) => ({ ...v, notes: e.target.value }))}
            placeholder="Anything else worth tracking…"
            className="w-full bg-bg border border-bg-line rounded-lg px-2.5 py-2 text-sm focus:outline-none focus:border-brand"
            rows={2}
          />
        </div>
      </div>

      <button onClick={save} className="btn btn-primary w-full">
        <Save size={16} /> Save readiness
      </button>

      {past.length > 0 && (
        <div className="card p-3">
          <p className="text-[11px] uppercase tracking-wider text-ink-muted mb-2">
            Recent
          </p>
          <ul className="space-y-1.5">
            {past.map(([date, r]) => {
              const a = assessReadiness(r);
              const cls = readinessClasses(a.level);
              return (
                <li key={date} className="flex items-center gap-2 text-sm">
                  <span
                    className={cx(
                      "h-2 w-2 rounded-full",
                      a.level === "green" && "bg-emerald-400",
                      a.level === "yellow" && "bg-yellow-400",
                      a.level === "orange" && "bg-orange-400",
                      a.level === "red" && "bg-red-400",
                    )}
                  />
                  <span className="flex-1 text-xs">{formatDate(date)}</span>
                  <span className={cx("text-xs font-semibold", cls.text)}>
                    {a.level}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
