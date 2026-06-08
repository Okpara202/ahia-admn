"use client";

import Link from "next/link";
import { ShieldCheck, UserPlus } from "lucide-react";

import { Avatar } from "@/components/Avatar";
import { ModerationList, type Column } from "@/components/ModerationList";
import { StatusPill } from "@/components/StatusPill";
import { Typography } from "@/components/Typography";
import { Button } from "@/components/ui/button";
import { formatRelativeTime } from "@/lib/format";
import {
  listAdmins,
  type AdminRoleFilter,
  type AdminStatusFilter,
} from "@/lib/services/admins";
import type { AdminListItem } from "@/types";

const ROLE_OPTIONS = [
  { label: "All roles", value: "all" },
  { label: "Admin", value: "admin" },
  { label: "Super admin", value: "super_admin" },
];
const STATUS_OPTIONS = [
  { label: "Active", value: "active" },
  { label: "Suspended", value: "suspended" },
  { label: "All", value: "all" },
];

function roleLabel(role: string) {
  return role === "super_admin" ? "Super admin" : "Admin";
}

const COLUMNS: Column<AdminListItem>[] = [
  {
    header: "Admin",
    cell: (a) => (
      <div className="flex items-center gap-3">
        <Avatar name={a.name} size={36} />
        <div className="flex min-w-0 flex-col">
          <Typography variant="label-md" className="truncate">
            {a.name}
          </Typography>
          <Typography variant="caption" className="truncate text-muted-foreground">
            {a.email}
          </Typography>
        </div>
      </div>
    ),
  },
  {
    header: "Role",
    cell: (a) => (
      <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-primary">
        {a.role === "super_admin" && <ShieldCheck className="size-3" />}
        <Typography variant="label-sm">{roleLabel(a.role)}</Typography>
      </span>
    ),
  },
  {
    header: "2FA",
    cell: (a) => (
      <Typography
        variant="body-sm"
        className={a.totpEnabled ? "text-success" : "text-muted-foreground"}
      >
        {a.totpEnabled ? "Enabled" : "Not set"}
      </Typography>
    ),
  },
  {
    header: "Last login",
    cell: (a) => (
      <Typography variant="body-sm" className="text-muted-foreground">
        {a.lastLoginAt ? formatRelativeTime(a.lastLoginAt) : "never"}
      </Typography>
    ),
  },
  {
    header: "Status",
    cell: (a) => <StatusPill status={a.status} />,
  },
];

export function AdminsLoader() {
  return (
    <ModerationList<AdminListItem>
      title="Admins"
      description="Manage the Ahia team. Invite, suspend, change role, or reset 2FA."
      searchPlaceholder="Search name or email…"
      headerAction={
        <Button asChild variant="cta" className="rounded-full">
          <Link href="/admins/new">
            <UserPlus className="size-4" />
            Invite admin
          </Link>
        </Button>
      }
      filters={[
        { id: "role", label: "Role", options: ROLE_OPTIONS, default: "all" },
        { id: "status", label: "Status", options: STATUS_OPTIONS, default: "active" },
      ]}
      fetchPage={({ q, filters, cursor }) =>
        listAdmins({
          q: q || undefined,
          role: filters.role as AdminRoleFilter,
          status: filters.status as AdminStatusFilter,
          cursor,
          limit: 20,
        })
      }
      keyOf={(a) => a.id}
      columns={COLUMNS}
      hrefOf={(a) => `/admins/${a.id}`}
      emptyIcon={ShieldCheck}
      emptyTitle="No admins found"
      emptyDescription="Try a different search, role, or status filter."
    />
  );
}
