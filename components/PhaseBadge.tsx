import { cx } from "@/lib/utils";
import type { Phase } from "@/lib/types";

/**
 * Phase ramp climbs through the brand palette:
 *   Base               → soft pink (foundation, low intensity)
 *   Build              → brand red (the signature color, peak brand visibility)
 *   Peak               → deep crimson (heaviest accent — the most aggressive phase)
 *   Peak + Recovery    → neutral white (deload / pull-back)
 */
const styles: Record<Phase, string> = {
  base: "bg-brand-pink/10 text-brand-pink border-brand-pink/30",
  build: "bg-brand/15 text-brand border-brand/40",
  peak: "bg-brand-deep/20 text-[#F29BAB] border-brand-deep/50",
  peak_recovery: "bg-white/10 text-white border-white/25",
};

const labels: Record<Phase, string> = {
  base: "Base",
  build: "Build",
  peak: "Peak",
  peak_recovery: "Peak + Recovery",
};

export function PhaseBadge({
  phase,
  size = "sm",
  className,
}: {
  phase: Phase;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-md border font-bold uppercase tracking-wider",
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs",
        styles[phase],
        className,
      )}
    >
      {labels[phase]}
    </span>
  );
}
