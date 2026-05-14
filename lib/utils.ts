export function cx(...args: (string | undefined | false | null)[]): string {
  return args.filter(Boolean).join(" ");
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function durationMinutes(start: string, end?: string): number {
  if (!end) return 0;
  return Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000);
}

export function nf(n: number, digits = 0): string {
  return n.toLocaleString(undefined, { maximumFractionDigits: digits });
}

export function clampNumber(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}
