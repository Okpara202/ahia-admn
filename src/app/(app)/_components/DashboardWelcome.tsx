"use client";

import { Typography } from "@/components/Typography";
import { useAdminAuthStore } from "@/store/adminAuthStore";

/**
 * Phase 1 placeholder dashboard. Real content (queue summary, recent activity)
 * arrives with the feature phases. Confirms the shell + session work.
 */
export function DashboardWelcome() {
  const admin = useAdminAuthStore((s) => s.admin);
  const firstName = admin?.name?.split(" ")[0] ?? "there";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Typography variant="heading-h1">Welcome, {firstName}</Typography>
        <Typography variant="body-md" className="text-muted-foreground">
          You&apos;re signed in to the Ahia staff console. Use the sidebar to manage
          disputes, users, shops, and admins.
        </Typography>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <Typography variant="heading-h4">Coming soon</Typography>
        <Typography variant="body-sm" className="mt-1 text-muted-foreground">
          Dispute queue, moderation tools, and the audit log are being rolled
          out phase by phase. The navigation is ready ahead of them.
        </Typography>
      </div>
    </div>
  );
}
