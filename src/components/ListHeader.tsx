"use client";

import { Search } from "lucide-react";

import { FilterBar, type FilterSegment } from "@/components/FilterBar";
import { Input } from "@/components/Input";
import { Typography } from "@/components/Typography";

interface ListHeaderProps {
  title: string;
  description: string;
  headerAction?: React.ReactNode;
  q: string;
  onQ: (value: string) => void;
  searchPlaceholder: string;
  segments: FilterSegment[];
}

/** Title + optional action, plus the search box and filter row. Shared by the
 *  moderation lists. */
export function ListHeader({
  title,
  description,
  headerAction,
  q,
  onQ,
  searchPlaceholder,
  segments,
}: ListHeaderProps) {
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <Typography variant="heading-h1">{title}</Typography>
          <Typography variant="body-md" className="text-muted-foreground">
            {description}
          </Typography>
        </div>
        {headerAction}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <Input
          containerClassName="max-w-xs"
          placeholder={searchPlaceholder}
          value={q}
          onChange={(e) => onQ(e.target.value)}
          rightAdornment={<Search className="size-4" />}
        />
        <FilterBar segments={segments} />
      </div>
    </>
  );
}
