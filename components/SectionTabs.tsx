"use client";

import { cx } from "@/lib/utils";
import type { SectionType } from "@/lib/types";

const labels: Record<SectionType, string> = {
  warmup: "Warm-Up",
  strength: "Strength",
  hypertrophy: "Mass",
  conditioning: "Cond.",
  core: "Core",
};

export function SectionTabs({
  sections,
  active,
  onChange,
  completion,
}: {
  sections: SectionType[];
  active: SectionType;
  onChange: (t: SectionType) => void;
  completion: Record<SectionType, number>; // 0..1
}) {
  return (
    <div className="sticky top-0 z-30 -mx-3 px-3 py-2 bg-bg/95 backdrop-blur-md border-b border-bg-line">
      <div className="flex gap-1.5 no-scrollbar overflow-x-auto">
        {sections.map((t) => {
          const pct = Math.round((completion[t] ?? 0) * 100);
          const isActive = t === active;
          return (
            <button
              key={t}
              onClick={() => onChange(t)}
              className={cx(
                "px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border tap",
                isActive
                  ? "bg-brand/15 border-brand/40 text-brand"
                  : "bg-bg-elev border-bg-line text-ink-muted",
              )}
            >
              {labels[t]} <span className="ml-1 text-[10px] opacity-70 tabular-nums">{pct}%</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
