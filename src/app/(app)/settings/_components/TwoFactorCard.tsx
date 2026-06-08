"use client";

import { useState } from "react";

import { BackupCodes } from "@/components/BackupCodes";
import { Input } from "@/components/Input";
import { PasswordInput } from "@/components/PasswordInput";
import { Typography } from "@/components/Typography";
import { Button } from "@/components/ui/button";
import { extractApiError } from "@/lib/api";
import { getMe, regenerateBackupCodes } from "@/lib/services/auth";
import { useAdminAuthStore } from "@/store/adminAuthStore";

type Step = "idle" | "form" | "codes";

function countTint(n: number) {
  return n >= 6 ? "text-success" : n >= 3 ? "text-warning" : "text-destructive";
}

export function TwoFactorCard() {
  const admin = useAdminAuthStore((s) => s.admin);
  const setAdmin = useAdminAuthStore((s) => s.setAdmin);

  const [step, setStep] = useState<Step>("idle");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [newCodes, setNewCodes] = useState<string[]>([]);

  const remaining = admin?.backupCodesRemaining;

  async function regenerate() {
    if (busy || !password || code.trim().length < 6) return;
    setError(null);
    setBusy(true);
    try {
      const codes = await regenerateBackupCodes(password, code.trim());
      setNewCodes(codes);
      setStep("codes");
      setPassword("");
      setCode("");
    } catch (err) {
      const e = extractApiError(err);
      if (e?.code === "invalid_credentials") setError("Your password is incorrect.");
      else if (e?.code === "invalid_totp") setError("That authenticator code didn't match.");
      else if (e?.code === "totp_not_enabled") setError("Set up 2FA first.");
      else setError(e?.message ?? "Couldn't regenerate codes.");
    } finally {
      setBusy(false);
    }
  }

  async function done() {
    try {
      setAdmin(await getMe());
    } catch {
      /* count refreshes on next load */
    }
    setStep("idle");
  }

  if (step === "codes") {
    return (
      <div className="rounded-2xl border border-border bg-card p-5">
        <BackupCodes
          codes={newCodes}
          onContinue={done}
          title="Save your new backup codes"
          description="Your old codes no longer work. Store these somewhere safe — each works once."
          continueLabel="Done"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
      <Typography variant="heading-h3">Two-factor authentication</Typography>
      <div className="flex flex-col gap-1">
        <Typography variant="body-sm" className="text-muted-foreground">
          Status: {admin?.totpEnabled ? "Enabled" : "Not set up"}
        </Typography>
        {typeof remaining === "number" && (
          <Typography variant="body-sm">
            Backup codes:{" "}
            <span className={countTint(remaining)}>{remaining} remaining</span>
          </Typography>
        )}
      </div>

      {step === "form" ? (
        <div className="flex flex-col gap-3">
          <Typography variant="body-sm" className="text-muted-foreground">
            Confirm it&apos;s you to get 10 new codes. Your current codes will
            stop working.
          </Typography>
          <PasswordInput
            label="Current password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Input
            label="Authenticator code"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="123456"
            error={error ?? undefined}
          />
          <div className="flex gap-2">
            <Button
              variant="cta"
              className="rounded-full"
              disabled={!password || code.trim().length < 6 || busy}
              onClick={regenerate}
            >
              {busy ? "Working…" : "Regenerate"}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setStep("idle");
                setError(null);
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div>
            <Button variant="outline" onClick={() => setStep("form")}>
              Regenerate backup codes
            </Button>
          </div>
          <Typography variant="caption" className="text-muted-foreground">
            Lost your authenticator? Ask a super-admin to reset your 2FA — they&apos;ll
            wipe it and you&apos;ll set up a new one on next login.
          </Typography>
        </div>
      )}
    </div>
  );
}
