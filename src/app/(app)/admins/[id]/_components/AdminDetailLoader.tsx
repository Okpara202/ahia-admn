"use client";

import { useCallback, useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";

import { Avatar } from "@/components/Avatar";
import { BackLink } from "@/components/BackLink";
import { PageLoader } from "@/components/PageLoader";
import { StatusPill } from "@/components/StatusPill";
import { Typography } from "@/components/Typography";
import { extractApiError } from "@/lib/api";
import { formatDate, formatRelativeTime } from "@/lib/format";
import { getAdmin } from "@/lib/services/admins";
import { useAdminAuthStore } from "@/store/adminAuthStore";
import type { AdminDetail } from "@/types";
import { AdminActions } from "./AdminActions";

export function AdminDetailLoader({ id }: { id: string }) {
  const myId = useAdminAuthStore((s) => s.admin?.id);
  const [admin, setAdmin] = useState<AdminDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    try {
      setAdmin(await getAdmin(id));
    } catch (err) {
      setError(extractApiError(err)?.message ?? "Couldn't load this admin.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refetch();
  }, [refetch]);

  if (loading) return <PageLoader fullScreen={false} />;
  if (error || !admin) {
    return (
      <div className="flex flex-col gap-3">
        <BackLink href="/admins" label="Back to admins" />
        <Typography variant="body-md" className="text-destructive">
          {error ?? "Admin not found."}
        </Typography>
      </div>
    );
  }

  const roleLabel = admin.role === "super_admin" ? "Super admin" : "Admin";

  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <BackLink href="/admins" label="Back to admins" />

      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center">
        <Avatar name={admin.name} size={56} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <Typography variant="heading-h3" className="truncate">
              {admin.name}
            </Typography>
            <StatusPill status={admin.status} />
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-primary">
              {admin.role === "super_admin" && <ShieldCheck className="size-3" />}
              <Typography variant="label-sm">{roleLabel}</Typography>
            </span>
          </div>
          <Typography variant="body-sm" className="text-muted-foreground">
            {admin.email}
          </Typography>
          <Typography variant="caption" className="text-muted-foreground">
            2FA {admin.totpEnabled ? "enabled" : "not set"} • last login{" "}
            {admin.lastLoginAt ? formatRelativeTime(admin.lastLoginAt) : "never"} •
            joined {formatDate(admin.createdAt)}
          </Typography>
        </div>
      </div>

      {admin.status === "suspended" && admin.suspendedReason && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
          <Typography variant="label-md" className="text-destructive">
            Suspended {admin.suspendedAt ? formatDate(admin.suspendedAt) : ""}
          </Typography>
          <Typography variant="body-sm" className="mt-1 text-muted-foreground">
            {admin.suspendedReason}
          </Typography>
        </div>
      )}

      <AdminActions admin={admin} isSelf={admin.id === myId} onChanged={refetch} />
    </div>
  );
}
