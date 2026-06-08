import type { LucideIcon } from "lucide-react";

import { Typography } from "@/components/Typography";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  /** Optional action (e.g. a Button or Link). */
  action?: React.ReactNode;
}

/**
 * Friendly empty state — icon + headline + hint, optionally an action. Replaces
 * bare "nothing here" text (the Etsy/Notion approach to empty surfaces).
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border px-6 py-12 text-center">
      <span
        aria-hidden
        className="grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground"
      >
        <Icon className="size-6" />
      </span>
      <div className="flex flex-col gap-1">
        <Typography variant="heading-h4">{title}</Typography>
        {description && (
          <Typography variant="body-sm" className="max-w-sm text-muted-foreground">
            {description}
          </Typography>
        )}
      </div>
      {action}
    </div>
  );
}
