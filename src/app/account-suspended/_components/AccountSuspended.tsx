"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ShieldAlert } from "lucide-react";

import { Typography } from "@/components/Typography";
import { Button } from "@/components/ui/button";

/**
 * Shown when the backend returns `403 account_suspended`. The auth interceptor
 * redirects here with the reason in `?reason=` and the requestId in `?ref=`,
 * after clearing local auth state. Guest-shaped — no gate.
 */
export function AccountSuspended() {
  const params = useSearchParams();
  const reason = params.get("reason");
  const requestId = params.get("ref");

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <span
        aria-hidden
        className="grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive"
      >
        <ShieldAlert className="size-7" />
      </span>
      <div className="flex flex-col gap-2">
        <Typography variant="heading-h2">Account suspended</Typography>
        <Typography variant="body-md" className="text-muted-foreground">
          {reason ??
            "Your admin account has been suspended. You can't sign in until this is resolved."}
        </Typography>
        {requestId && (
          <Typography
            variant="caption"
            className="select-all font-mono text-muted-foreground/70"
          >
            ID: {requestId}
          </Typography>
        )}
      </div>
      <div className="flex w-full flex-col gap-2 rounded-2xl border border-border bg-card p-4 text-left">
        <Typography variant="label-md">Think this is a mistake?</Typography>
        <Typography variant="body-sm" className="text-muted-foreground">
          Contact a super-admin to review your account. Suspensions and
          restores are recorded in the audit log.
        </Typography>
      </div>
      <Button asChild variant="outline" size="lg">
        <Link href="/login">Back to sign in</Link>
      </Button>
    </div>
  );
}
