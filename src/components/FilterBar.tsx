"use client";

import { Typography } from "@/components/Typography";
import { cn } from "@/lib/utils";

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterSegment {
  id: string;
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
}

interface FilterBarProps {
  segments: FilterSegment[];
  className?: string;
}

/**
 * Generic filter row — a labelled native <select> per segment. Reused by the
 * dispute queue and (later) users/shops/admins/audit lists.
 */
export function FilterBar({ segments, className }: FilterBarProps) {
  return (
    <div className={cn("flex flex-wrap items-end gap-3", className)}>
      {segments.map((seg) => (
        <label key={seg.id} className="flex flex-col gap-1">
          <Typography variant="label-sm" className="text-muted-foreground">
            {seg.label}
          </Typography>
          <select
            value={seg.value}
            onChange={(e) => seg.onChange(e.target.value)}
            className="h-9 rounded-lg border border-border bg-background px-2.5 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {seg.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}
