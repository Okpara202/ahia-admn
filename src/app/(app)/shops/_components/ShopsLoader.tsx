"use client";

import { Store } from "lucide-react";

import { Avatar } from "@/components/Avatar";
import { ModerationList, type Column } from "@/components/ModerationList";
import { StatusPill } from "@/components/StatusPill";
import { Typography } from "@/components/Typography";
import { formatDate } from "@/lib/format";
import { listShops, type ShopStatusFilter } from "@/lib/services/shops";
import type { ShopListItem } from "@/types";

const STATUS_OPTIONS = [
  { label: "Active", value: "active" },
  { label: "Deactivated", value: "deactivated" },
  { label: "Demolished", value: "demolished" },
  { label: "All", value: "all" },
];

const COLUMNS: Column<ShopListItem>[] = [
  {
    header: "Shop",
    cell: (s) => (
      <div className="flex items-center gap-3">
        <Avatar name={s.name} url={s.avatarUrl} size={36} />
        <div className="flex min-w-0 flex-col">
          <Typography variant="label-md" className="truncate">
            {s.name}
          </Typography>
          <Typography variant="caption" className="truncate text-muted-foreground">
            @{s.handle}
          </Typography>
        </div>
      </div>
    ),
  },
  {
    header: "Owner",
    cell: (s) => (
      <Typography variant="body-sm" className="text-muted-foreground">
        {s.owner?.name ?? "—"}
      </Typography>
    ),
  },
  {
    header: "Created",
    cell: (s) => (
      <Typography variant="body-sm" className="text-muted-foreground">
        {formatDate(s.createdAt)}
      </Typography>
    ),
  },
  {
    header: "Status",
    cell: (s) => <StatusPill status={s.status} />,
  },
];

export function ShopsLoader() {
  return (
    <ModerationList<ShopListItem>
      title="Shops"
      description="Search shops by name or handle. Deactivate with a reason or restore."
      searchPlaceholder="Search name or @handle…"
      filters={[
        { id: "status", label: "Status", options: STATUS_OPTIONS, default: "active" },
      ]}
      fetchPage={({ q, filters, cursor }) =>
        listShops({
          q: q || undefined,
          status: filters.status as ShopStatusFilter,
          cursor,
          limit: 20,
        })
      }
      keyOf={(s) => s.id}
      columns={COLUMNS}
      hrefOf={(s) => `/shops/${s.id}`}
      emptyIcon={Store}
      emptyTitle="No shops found"
      emptyDescription="Try a different search or status filter."
    />
  );
}
