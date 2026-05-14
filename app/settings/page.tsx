"use client";

import { useEffect, useState } from "react";
import { Download, Upload, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { cx } from "@/lib/utils";

export default function SettingsPage() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const resetProgram = useStore((s) => s.resetProgram);
  const importData = useStore((s) => s.importData);
  const all = useStore((s) => ({
    workouts: s.workouts,
    recoveryByDate: s.recoveryByDate,
    settings: s.settings,
  }));

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(all, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hybrid-athlete-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = async (file: File) => {
    const text = await file.text();
    try {
      const data = JSON.parse(text);
      importData(data);
      alert("Imported.");
    } catch (e) {
      alert("Invalid file.");
    }
  };

  if (!hydrated) return <div className="p-4 text-ink-muted">Loading…</div>;

  return (
    <div className="px-3 pt-4 space-y-3">
      <header className="pt-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-dim">
          Settings
        </p>
        <h1 className="display text-4xl font-bold tracking-tight leading-none mt-1">
          Preferences
        </h1>
      </header>

      <div className="card p-3">
        <p className="text-sm font-semibold mb-2">Units</p>
        <div className="grid grid-cols-2 gap-2">
          {(["lb", "kg"] as const).map((u) => (
            <button
              key={u}
              onClick={() => updateSettings({ units: u })}
              className={cx(
                "py-3 rounded-lg font-semibold tap",
                settings.units === u
                  ? "bg-brand text-bg"
                  : "bg-bg-elev text-ink-muted border border-bg-line",
              )}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      <div className="card p-3">
        <p className="text-sm font-semibold mb-2">Start date</p>
        <input
          type="date"
          value={settings.startDate ?? ""}
          onChange={(e) => updateSettings({ startDate: e.target.value })}
          className="w-full bg-bg border border-bg-line rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand"
        />
        <p className="text-[11px] text-ink-muted mt-1">
          Used to date-align week / day numbering. Optional.
        </p>
      </div>

      <div className="card p-3">
        <p className="text-sm font-semibold mb-2">Preferred training days</p>
        <div className="grid grid-cols-7 gap-1">
          {["S", "M", "T", "W", "T", "F", "S"].map((lab, i) => {
            const active = settings.preferredDays.includes(i);
            return (
              <button
                key={i}
                onClick={() => {
                  const next = active
                    ? settings.preferredDays.filter((d) => d !== i)
                    : [...settings.preferredDays, i].sort();
                  updateSettings({ preferredDays: next });
                }}
                className={cx(
                  "py-2 rounded-lg text-xs font-bold tap",
                  active
                    ? "bg-brand text-bg"
                    : "bg-bg-elev text-ink-muted border border-bg-line",
                )}
              >
                {lab}
              </button>
            );
          })}
        </div>
      </div>

      <div className="card p-3 space-y-2">
        <p className="text-sm font-semibold">Data</p>
        <button onClick={exportJson} className="btn btn-outline w-full">
          <Download size={16} /> Export JSON
        </button>
        <label className="btn btn-outline w-full cursor-pointer">
          <Upload size={16} /> Import JSON
          <input
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) importJson(file);
            }}
          />
        </label>
        <button
          onClick={() => {
            if (
              confirm(
                "Reset all program data? This deletes workouts and recovery logs.",
              )
            ) {
              resetProgram();
            }
          }}
          className="btn w-full bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20"
        >
          <RefreshCw size={16} /> Reset program
        </button>
      </div>

      <div className="card p-3 text-[11px] text-ink-muted leading-relaxed">
        <p className="font-semibold text-ink-muted mb-1 uppercase tracking-wider text-[10px]">
          About
        </p>
        <p>
          Built around the 12-week hybrid athlete program — strength + hypertrophy +
          conditioning with phase-based RPE progression and autoregulation.
        </p>
        <p className="mt-1.5">
          Local-storage based. Export regularly if you care about your data.
        </p>
        <Link href="/" className="text-brand mt-2 inline-block">
          Back to dashboard →
        </Link>
      </div>
    </div>
  );
}
