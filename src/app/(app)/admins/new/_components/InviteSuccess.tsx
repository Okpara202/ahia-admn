"use client";

import Link from "next/link";
import { Copy, ShieldAlert } from "lucide-react";

import { Typography } from "@/components/Typography";
import { Button } from "@/components/ui/button";
import { toast } from "@/store/toastStore";

interface InviteSuccessProps {
  name: string;
  email: string;
  password: string;
  loginUrl: string;
  onInviteAnother: () => void;
}

function CredRow({ label, value }: { label: string; value: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      toast.success("Copied", `${label} copied.`);
    } catch {
      toast.error("Couldn't copy", "Select and copy manually.");
    }
  }
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border p-2.5">
      <div className="flex min-w-0 flex-col">
        <Typography variant="label-sm" className="text-muted-foreground">
          {label}
        </Typography>
        <Typography variant="price-sm" className="truncate select-all">
          {value}
        </Typography>
      </div>
      <Button variant="ghost" size="icon-sm" className="ml-auto" onClick={copy}>
        <Copy className="size-4" />
      </Button>
    </div>
  );
}

export function InviteSuccess({
  name,
  email,
  password,
  loginUrl,
  onInviteAnother,
}: InviteSuccessProps) {
  return (
    <div className="flex max-w-xl flex-col gap-5">
      <div className="flex flex-col gap-1">
        <Typography variant="heading-h2">{name} invited</Typography>
        <Typography variant="body-md" className="text-muted-foreground">
          Share these credentials with them <strong>out of band</strong> (Signal,
          in person, encrypted note) — never over normal email or chat.
        </Typography>
      </div>

      <div className="flex items-start gap-2 rounded-xl bg-warning/10 p-3 text-warning">
        <ShieldAlert className="mt-0.5 size-4 shrink-0" />
        <Typography variant="body-sm">
          This temporary password is shown once. They&apos;ll set up 2FA on first
          login, then must change to a strong password in Settings.
        </Typography>
      </div>

      <div className="flex flex-col gap-2">
        <CredRow label="Sign-in URL" value={loginUrl} />
        <CredRow label="Email" value={email} />
        <CredRow label="Temporary password" value={password} />
      </div>

      <div className="flex gap-2">
        <Button variant="cta" className="rounded-full" onClick={onInviteAnother}>
          Invite another
        </Button>
        <Button asChild variant="outline">
          <Link href="/admins">Back to admins</Link>
        </Button>
      </div>
    </div>
  );
}
