import Image from "next/image";
import { cx } from "@/lib/utils";

/**
 * The Tulsa Training brand mark — the brush-stroke "t" — used as the primary
 * brand icon throughout the app. Always uses the real PNG asset (do NOT
 * approximate this in SVG); the brush texture and asymmetry are part of the
 * brand identity.
 */
export function TTMark({
  size = 24,
  className,
  priority,
}: {
  size?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src="/tt-mark.png"
      alt="Tulsa Training"
      width={size}
      height={size}
      priority={priority}
      className={cx("shrink-0 select-none", className)}
      draggable={false}
    />
  );
}

/**
 * The full TULSA + t + TRAINING wordmark. The source asset is black text on
 * a near-transparent background, so on dark surfaces we apply a hue-safe
 * inversion to render the text in white while keeping the red "t" red.
 */
export function Wordmark({
  size = "md",
  className,
  invert = true,
}: {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  invert?: boolean;
}) {
  const dims =
    size === "sm"
      ? { w: 96, h: 96 }
      : size === "lg"
        ? { w: 200, h: 200 }
        : size === "xl"
          ? { w: 280, h: 280 }
          : { w: 140, h: 140 };
  return (
    <Image
      src="/tt-wordmark.png"
      alt="Tulsa Training"
      width={dims.w}
      height={dims.h}
      className={cx("select-none", className)}
      style={
        invert
          ? { filter: "invert(1) hue-rotate(180deg) saturate(1.05)" }
          : undefined
      }
      draggable={false}
    />
  );
}

/**
 * Compact logo lockup for tight headers/nav: the real t mark beside a
 * stacked "TULSA / TRAINING" rendered in the display font (white). This is
 * preferred over the full PNG wordmark in small spaces because the type stays
 * crisp at low sizes.
 */
export function LogoCompact({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg" | "hero";
  className?: string;
}) {
  const sizing =
    size === "sm"
      ? { mark: 22, text: "text-[12px]", gap: "gap-2" }
      : size === "md"
        ? { mark: 32, text: "text-[14px]", gap: "gap-2" }
        : size === "lg"
          ? { mark: 48, text: "text-xl", gap: "gap-2.5" }
          : { mark: 64, text: "text-3xl", gap: "gap-3" };
  return (
    <div
      className={cx(
        "inline-flex items-center leading-none",
        sizing.gap,
        className,
      )}
    >
      <TTMark size={sizing.mark} priority />
      <div className="flex flex-col leading-[0.92]">
        <span
          className={cx(
            "display font-bold tracking-tight text-ink",
            sizing.text,
          )}
        >
          TULSA
        </span>
        <span
          className={cx(
            "display font-bold tracking-tight text-ink-muted",
            sizing.text,
          )}
        >
          TRAINING
        </span>
      </div>
    </div>
  );
}
