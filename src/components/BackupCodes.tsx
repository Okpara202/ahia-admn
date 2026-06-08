"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

import { Typography } from "@/components/Typography";
import { Button } from "@/components/ui/button";
import { toast } from "@/store/toastStore";

interface BackupCodesProps {
  codes: string[];
  /** Called once the admin confirms they've saved the codes. */
  onContinue: () => void | Promise<void>;
  title?: string;
  description?: string;
  continueLabel?: string;
}

/**
 * One-time view of the 10 backup codes. The admin must tick "I've saved these"
 * before continuing — there's no way to see them again. Used in 2FA setup and
 * in Settings → regenerate.
 */
export function BackupCodes({
  codes,
  onContinue,
  title = "Save your backup codes",
  description = "Store these somewhere safe (a password manager). Each works once if you lose your authenticator. You won't see them again.",
  continueLabel = "Continue to dashboard",
}: BackupCodesProps) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [continuing, setContinuing] = useState(false);

  async function copyAll() {
    try {
      await navigator.clipboard.writeText(codes.join("\n"));
      setCopied(true);
      toast.success("Copied", "All backup codes copied to your clipboard.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy", "Select and copy the codes manually.");
    }
  }

  async function handleContinue() {
    if (!saved || continuing) return;
    setContinuing(true);
    await onContinue();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Typography variant="display-md">{title}</Typography>
        <Typography variant="body-md" className="text-muted-foreground">
          {description}
        </Typography>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-border bg-card p-4">
        {codes.map((c) => (
          <Typography key={c} variant="price-sm" className="select-all text-center">
            {c}
          </Typography>
        ))}
      </div>

      <Button variant="outline" size="lg" onClick={copyAll}>
        {copied ? (
          <>
            <Check className="size-4" /> Copied
          </>
        ) : (
          <>
            <Copy className="size-4" /> Copy all codes
          </>
        )}
      </Button>

      <label className="flex cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={saved}
          onChange={(e) => setSaved(e.target.checked)}
          className="size-4 accent-accent"
        />
        <Typography variant="body-sm">
          I&apos;ve saved these codes somewhere safe.
        </Typography>
      </label>

      <Button
        variant="cta"
        size="lg"
        className="rounded-full"
        onClick={handleContinue}
        disabled={!saved || continuing}
      >
        {continuing ? "Loading…" : continueLabel}
      </Button>
    </div>
  );
}
