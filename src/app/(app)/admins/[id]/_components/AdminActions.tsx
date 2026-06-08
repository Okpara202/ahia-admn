"use client";

import { ReasonDialog } from "@/components/ReasonDialog";
import { Typography } from "@/components/Typography";
import { Button } from "@/components/ui/button";
import { extractApiError } from "@/lib/api";
import {
  changeAdminRole,
  resetAdmin2fa,
  restoreAdmin,
  suspendAdmin,
} from "@/lib/services/admins";
import { toast } from "@/store/toastStore";
import type { AdminDetail } from "@/types";

interface AdminActionsProps {
  admin: AdminDetail;
  isSelf: boolean;
  onChanged: () => Promise<void> | void;
}

export function AdminActions({ admin, isSelf, onChanged }: AdminActionsProps) {
  function act(
    call: (reason: string) => Promise<void>,
    okTitle: string,
    okBody: string,
    noop: Record<string, string>
  ) {
    return async (reason: string) => {
      try {
        await call(reason);
        toast.success(okTitle, okBody);
        await onChanged();
      } catch (err) {
        const e = extractApiError(err);
        if (e && noop[e.code]) {
          toast.info("No change", noop[e.code]);
          await onChanged();
          return;
        }
        if (e?.code === "self_target")
          toast.error("Not allowed", "You can't do this to your own account.");
        else if (e?.code === "last_super_admin")
          toast.error("Last super-admin", "Promote another super-admin first.");
        else toast.fromApiError("Couldn't complete", err);
        throw err;
      }
    };
  }

  if (isSelf) {
    return (
      <div className="rounded-2xl border border-border bg-card p-4">
        <Typography variant="body-sm" className="text-muted-foreground">
          This is your account. Manage your own password and security in Settings.
        </Typography>
      </div>
    );
  }

  const targetRole = admin.role === "admin" ? "super_admin" : "admin";
  const roleLabel =
    admin.role === "admin" ? "Promote to super-admin" : "Demote to admin";

  return (
    <div className="flex flex-wrap gap-2">
      {admin.status === "suspended" ? (
        <ReasonDialog
          trigger={<Button variant="cta" className="rounded-full">Restore</Button>}
          title={`Restore ${admin.name}?`}
          description="They'll be able to sign in again."
          confirmLabel="Restore admin"
          onConfirm={act(
            (r) => restoreAdmin(admin.id, r),
            "Admin restored",
            `${admin.name} can sign in again.`,
            { not_suspended: "This admin is already active." }
          )}
        />
      ) : (
        <ReasonDialog
          trigger={<Button variant="destructive">Suspend</Button>}
          title={`Suspend ${admin.name}?`}
          description="All their sessions revoke immediately. Recorded in the audit log."
          confirmLabel="Suspend admin"
          destructive
          onConfirm={act(
            (r) => suspendAdmin(admin.id, r),
            "Admin suspended",
            `${admin.name} can no longer sign in.`,
            { already_suspended: "This admin is already suspended." }
          )}
        />
      )}

      <ReasonDialog
        trigger={<Button variant="outline">{roleLabel}</Button>}
        title={`${roleLabel}?`}
        description="Changes what this admin can do. Recorded in the audit log."
        confirmLabel={roleLabel}
        onConfirm={act(
          (r) => changeAdminRole(admin.id, targetRole, r),
          "Role changed",
          `${admin.name} is now ${targetRole === "super_admin" ? "a super-admin" : "an admin"}.`,
          { role_unchanged: "They already have that role." }
        )}
      />

      {admin.totpEnabled && (
        <ReasonDialog
          trigger={<Button variant="destructive">Reset 2FA</Button>}
          title={`Reset ${admin.name}'s 2FA?`}
          description="Wipes their authenticator + backup codes and revokes sessions. They'll set up 2FA again on next login."
          confirmLabel="Reset 2FA"
          destructive
          onConfirm={act(
            (r) => resetAdmin2fa(admin.id, r),
            "2FA reset",
            `${admin.name} must set up 2FA again.`,
            { totp_not_enabled: "2FA isn't enabled for this admin." }
          )}
        />
      )}
    </div>
  );
}
