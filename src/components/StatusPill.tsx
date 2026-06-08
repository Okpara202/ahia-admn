import { Typography } from "@/components/Typography";
import { cn } from "@/lib/utils";

/** Tints for every status string used across the admin app (§12.4). */
const VARIANTS: Record<string, string> = {
  open: "bg-warning/15 text-warning",
  reviewing: "bg-accent/15 text-accent",
  resolved: "bg-success/15 text-success",
  active: "bg-success/15 text-success",
  suspended: "bg-destructive/15 text-destructive",
  deactivated: "bg-muted text-muted-foreground",
  demolished: "bg-muted text-muted-foreground",
};

interface StatusPillProps {
  status: string;
  className?: string;
}

export function StatusPill({ status, className }: StatusPillProps) {
  const tint = VARIANTS[status.toLowerCase()] ?? "bg-muted text-muted-foreground";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5",
        tint,
        className
      )}
    >
      <Typography variant="overline">{status.toUpperCase()}</Typography>
    </span>
  );
}
