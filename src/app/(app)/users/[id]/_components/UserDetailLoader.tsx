"use client";

import { useCallback, useEffect, useState } from "react";

import { Avatar } from "@/components/Avatar";
import { BackLink } from "@/components/BackLink";
import { PageLoader } from "@/components/PageLoader";
import { ReasonDialog } from "@/components/ReasonDialog";
import { StatusPill } from "@/components/StatusPill";
import { Typography } from "@/components/Typography";
import { Button } from "@/components/ui/button";
import { extractApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { getUser, restoreUser, suspendUser } from "@/lib/services/users";
import { toast } from "@/store/toastStore";
import type { AdminUserDetail } from "@/types";
import { UserShopsList } from "./UserShopsList";
import { UserStats } from "./UserStats";

export function UserDetailLoader({ id }: { id: string }) {
  const [user, setUser] = useState<AdminUserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    try {
      setUser(await getUser(id));
    } catch (err) {
      setError(extractApiError(err)?.message ?? "Couldn't load this user.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refetch();
  }, [refetch]);

  async function handleSuspend(reason: string) {
    try {
      await suspendUser(id, reason);
      toast.success("User suspended", `${user?.name} can no longer sign in.`);
      await refetch();
    } catch (err) {
      if (extractApiError(err)?.code === "already_suspended") {
        toast.info("Already suspended", "This user is already suspended.");
        await refetch();
        return;
      }
      toast.fromApiError("Couldn't suspend", err);
      throw err;
    }
  }

  async function handleRestore(reason: string) {
    try {
      await restoreUser(id, reason);
      toast.success("User restored", `${user?.name} can sign in again.`);
      await refetch();
    } catch (err) {
      if (extractApiError(err)?.code === "not_suspended") {
        toast.info("Not suspended", "This user is already active.");
        await refetch();
        return;
      }
      toast.fromApiError("Couldn't restore", err);
      throw err;
    }
  }

  if (loading) return <PageLoader fullScreen={false} />;
  if (error || !user) {
    return (
      <div className="flex flex-col gap-3">
        <BackLink href="/users" label="Back to users" />
        <Typography variant="body-md" className="text-destructive">
          {error ?? "User not found."}
        </Typography>
      </div>
    );
  }

  const suspended = user.status === "suspended";

  return (
    <div className="flex flex-col gap-5">
      <BackLink href="/users" label="Back to users" />

      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center">
        <Avatar name={user.name} url={user.avatarUrl} size={56} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <Typography variant="heading-h3" className="truncate">
              {user.name}
            </Typography>
            <StatusPill status={user.status} />
          </div>
          <Typography variant="body-sm" className="text-muted-foreground">
            {user.email} • {user.role} • joined {formatDate(user.createdAt)}
          </Typography>
        </div>
        {suspended ? (
          <ReasonDialog
            trigger={<Button variant="cta" className="rounded-full">Restore</Button>}
            title={`Restore ${user.name}?`}
            description="They'll be able to sign in again. Shops suspended by this cascade are lifted."
            confirmLabel="Restore access"
            onConfirm={handleRestore}
          />
        ) : (
          <ReasonDialog
            trigger={<Button variant="destructive">Suspend</Button>}
            title={`Suspend ${user.name}?`}
            description="They won't be able to sign in, active sessions revoke immediately, and their shops auto-deactivate. Recorded in the audit log."
            confirmLabel="Suspend account"
            destructive
            onConfirm={handleSuspend}
          />
        )}
      </div>

      {suspended && user.suspendedReason && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
          <Typography variant="label-md" className="text-destructive">
            Suspended {user.suspendedAt ? formatDate(user.suspendedAt) : ""}
          </Typography>
          <Typography variant="body-sm" className="mt-1 text-muted-foreground">
            {user.suspendedReason}
          </Typography>
        </div>
      )}

      <UserStats counts={user.counts} owedBalance={user.owedBalance} />

      <UserShopsList shops={user.shops} />
    </div>
  );
}
