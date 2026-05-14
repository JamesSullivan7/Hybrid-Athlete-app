"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Plus, Minus } from "lucide-react";
import { cx } from "@/lib/utils";

export function RestTimer({
  defaultSeconds = 90,
  presets = [60, 90, 120],
}: {
  defaultSeconds?: number;
  presets?: number[];
}) {
  const [target, setTarget] = useState(defaultSeconds);
  const [remaining, setRemaining] = useState(defaultSeconds);
  const [running, setRunning] = useState(false);
  const interval = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) {
      if (interval.current) clearInterval(interval.current);
      return;
    }
    interval.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setRunning(false);
          if (typeof navigator !== "undefined" && "vibrate" in navigator) {
            try { navigator.vibrate?.([120, 60, 120]); } catch {}
          }
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => {
      if (interval.current) clearInterval(interval.current);
    };
  }, [running]);

  const reset = (s: number) => {
    setTarget(s);
    setRemaining(s);
    setRunning(false);
  };

  const mm = Math.floor(remaining / 60)
    .toString()
    .padStart(2, "0");
  const ss = (remaining % 60).toString().padStart(2, "0");

  const pct = target > 0 ? remaining / target : 0;

  return (
    <div className="card p-3 flex items-center gap-3">
      <button
        onClick={() => setRunning((r) => !r)}
        className={cx(
          "h-12 w-12 rounded-full flex items-center justify-center tap",
          running ? "bg-accent-amber text-bg shadow-glow" : "bg-brand text-white shadow-glow",
        )}
        aria-label={running ? "Pause timer" : "Start timer"}
      >
        {running ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
      </button>
      <div className="flex-1">
        <div className="flex items-baseline justify-between">
          <span className="display text-3xl font-bold tabular-nums tracking-wide">
            {mm}:{ss}
          </span>
          <button
            onClick={() => reset(target)}
            className="text-ink-muted text-xs flex items-center gap-1 tap"
          >
            <RotateCcw size={12} /> reset
          </button>
        </div>
        <div className="mt-1.5 h-1 rounded-full bg-bg overflow-hidden">
          <div
            className="h-full bg-brand transition-all duration-200"
            style={{ width: `${pct * 100}%` }}
          />
        </div>
        <div className="mt-2 flex items-center gap-1.5 flex-wrap">
          {presets.map((s) => (
            <button
              key={s}
              onClick={() => reset(s)}
              className={cx(
                "px-2 py-0.5 rounded text-[11px] font-medium border tap",
                target === s
                  ? "border-brand text-brand bg-brand/10"
                  : "border-bg-line text-ink-muted",
              )}
            >
              {s}s
            </button>
          ))}
          <div className="ml-auto flex items-center gap-1">
            <button
              onClick={() => reset(Math.max(15, target - 15))}
              className="h-7 w-7 rounded bg-bg-elev tap flex items-center justify-center"
              aria-label="Decrease 15s"
            >
              <Minus size={14} />
            </button>
            <button
              onClick={() => reset(target + 15)}
              className="h-7 w-7 rounded bg-bg-elev tap flex items-center justify-center"
              aria-label="Increase 15s"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
