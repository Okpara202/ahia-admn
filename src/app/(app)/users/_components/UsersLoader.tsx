"use client";

import { Users } from "lucide-react";

import { Avatar } from "@/components/Avatar";
import { ModerationList, type Column } from "@/components/ModerationList";
import { StatusPill } from "@/components/StatusPill";
import { Typography } from "@/components/Typography";
import { formatDate } from "@/lib/format";
import { listUsers, type UserStatusFilter } from "@/lib/services/users";
import type { AdminUserListItem } from "@/types";

const STATUS_OPTIONS = [
  { label: "Active", value: "active" },
  { label: "Suspended", value: "suspended" },
  { label: "All", value: "all" },
];

const COLUMNS: Column<AdminUserListItem>[] = [
  {
    header: "User",
    cell: (u) => (
      <div className="flex items-center gap-3">
        <Avatar name={u.name} url={u.avatarUrl} size={36} />
        <div className="flex min-w-0 flex-col">
          <Typography variant="label-md" className="truncate">
            {u.name}
          </Typography>
          <Typography variant="caption" className="truncate text-muted-foreground">
            {u.email}
          </Typography>
        </div>
      </div>
    ),
  },
  {
    header: "Shops",
    cell: (u) => <Typography variant="body-sm">{u.shops.length}</Typography>,
  },
  {
    header: "Joined",
    cell: (u) => (
      <Typography variant="body-sm" className="text-muted-foreground">
        {formatDate(u.createdAt)}
      </Typography>
    ),
  },
  {
    header: "Status",
    cell: (u) => <StatusPill status={u.status} />,
  },
];

export function UsersLoader() {
  return (
    <ModerationList<AdminUserListItem>
      title="Users"
      description="Search buyers and sellers. Suspend with a reason or restore access."
      searchPlaceholder="Search name or email…"
      filters={[
        { id: "status", label: "Status", options: STATUS_OPTIONS, default: "active" },
      ]}
      fetchPage={({ q, filters, cursor }) =>
        listUsers({
          q: q || undefined,
          status: filters.status as UserStatusFilter,
          cursor,
          limit: 20,
        })
      }
      keyOf={(u) => u.id}
      columns={COLUMNS}
      hrefOf={(u) => `/users/${u.id}`}
      emptyIcon={Users}
      emptyTitle="No users found"
      emptyDescription="Try a different search or status filter."
    />
  );
}
