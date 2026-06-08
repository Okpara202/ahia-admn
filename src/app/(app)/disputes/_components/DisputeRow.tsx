import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";

import { Avatar } from "@/components/Avatar";
import { StatusPill } from "@/components/StatusPill";
import { Typography } from "@/components/Typography";
import { cn } from "@/lib/utils";
import { formatNaira } from "@/lib/format";
import type { DisputeQueueItem } from "@/types";

function ageLabel(hours: number): string {
  if (hours < 1) return "just now";
  if (hours < 24) return `${Math.round(hours)}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

/** Age-based urgency tint — the older an open dispute, the louder it reads. */
function ageTint(hours: number): string {
  if (hours >= 48) return "text-destructive";
  if (hours >= 24) return "text-warning";
  return "text-muted-foreground";
}

export function DisputeRow({ dispute }: { dispute: DisputeQueueItem }) {
  const productName = dispute.line.product?.name ?? dispute.line.name;
  const urgent = dispute.status !== "resolved" && dispute.ageHours >= 48;

  return (
    <Link
      href={`/disputes/${dispute.id}`}
      className={cn(
        "group flex h-full flex-col gap-2 rounded-2xl border bg-card p-4 shadow-sm transition-all",
        "hover:-translate-y-0.5 hover:shadow-md hover:border-accent/40",
        urgent ? "border-destructive/30" : "border-border"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <StatusPill status={dispute.status} />
          <Typography variant="caption" className={ageTint(dispute.ageHours)}>
            {ageLabel(dispute.ageHours)}
          </Typography>
        </div>
        <Typography variant="price-md">{formatNaira(dispute.amount)}</Typography>
      </div>

      <Typography variant="label-lg" className="truncate">
        {productName}
      </Typography>
      <Typography
        variant="body-sm"
        className="line-clamp-2 min-h-10 text-muted-foreground"
      >
        {dispute.reason}
      </Typography>

      <div className="mt-auto flex items-center gap-1.5 border-t border-border pt-3">
        <Avatar name={dispute.buyer.name} url={dispute.buyer.avatarUrl} size={20} />
        <Typography variant="caption" className="min-w-0 truncate">
          {dispute.buyer.name}
        </Typography>
        <ArrowRight className="size-3 shrink-0 text-muted-foreground" />
        <Avatar name={dispute.seller.name} url={dispute.seller.avatarUrl} size={20} />
        <Typography variant="caption" className="min-w-0 truncate">
          {dispute.seller.name}
        </Typography>
        <ChevronRight className="ml-auto size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}

export function DisputeRowSkeleton() {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <div className="h-4 w-20 animate-pulse rounded-full bg-muted" />
        <div className="h-4 w-16 animate-pulse rounded bg-muted" />
      </div>
      <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
      <div className="h-3 w-full animate-pulse rounded bg-muted" />
      <div className="mt-2 flex items-center gap-2 border-t border-border pt-3">
        <div className="size-5 animate-pulse rounded-full bg-muted" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}
