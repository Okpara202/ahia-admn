import type { LucideIcon } from "lucide-react";

import { Typography } from "@/components/Typography";
import { cn } from "@/lib/utils";

type Tone = "default" | "warning" | "destructive" | "success";

const TONE: Record<Tone, string> = {
  default: "bg-primary/15 text-primary",
  warning: "bg-warning/15 text-warning",
  destructive: "bg-destructive/15 text-destructive",
  success: "bg-success/15 text-success",
};

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone?: Tone;
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: StatCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <Typography variant="label-md" className="text-muted-foreground">
          {label}
        </Typography>
        <span
          aria-hidden
          className={cn("grid size-8 place-items-center rounded-lg", TONE[tone])}
        >
          <Icon className="size-4" />
        </span>
      </div>
      <Typography variant="heading-h1" as="span">
        {value}
      </Typography>
      {hint && (
        <Typography variant="caption" className="text-muted-foreground">
          {hint}
        </Typography>
      )}
    </div>
  );
}
