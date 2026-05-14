import type { ConditioningTag as Tag } from "@/lib/types";
import { cx } from "@/lib/utils";

// Brand red is reserved for primary interactions, so conditioning tags use
// neutral + warm accents that read clearly against the dark surface.
const map: Record<Tag, { label: string; cls: string }> = {
  tool: { label: "Tool", cls: "bg-ink/10 text-ink border-ink/20" },
  explosive: { label: "Explosive", cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
  loaded: { label: "Loaded", cls: "bg-purple-500/15 text-purple-300 border-purple-500/30" },
  bodyweight: { label: "Bodyweight", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
};

export function ConditioningTag({ tag, className }: { tag: Tag; className?: string }) {
  const { label, cls } = map[tag];
  return (
    <span className={cx("chip border", cls, className)}>{label}</span>
  );
}
