export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString("en-NG")}`;
}

const DATE_FMT = new Intl.DateTimeFormat("en-NG", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/**
 * Absolute date+time for table columns (queue rows, audit log) where a
 * relative "2 days ago" is too vague. The user app's format.ts has no
 * formatDate — this is admin-only (see CLAUDE.md §0.2). Returns "" for
 * empty/invalid input so callers can render a dash without guarding.
 */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return DATE_FMT.format(d);
}

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 60 * 60 * 24 * 365],
  ["month", 60 * 60 * 24 * 30],
  ["week", 60 * 60 * 24 * 7],
  ["day", 60 * 60 * 24],
  ["hour", 60 * 60],
  ["minute", 60],
];

const rtf = new Intl.RelativeTimeFormat("en-NG", { numeric: "auto" });

export function formatRelativeTime(iso: string, now: Date = new Date()): string {
  const then = new Date(iso).getTime();
  const diff = (then - now.getTime()) / 1000;
  for (const [unit, secs] of RELATIVE_UNITS) {
    if (Math.abs(diff) >= secs) {
      return rtf.format(Math.round(diff / secs), unit);
    }
  }
  return rtf.format(Math.round(diff), "second");
}
