"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Input } from "@/components/Input";
import { Typography } from "@/components/Typography";
import { Button } from "@/components/ui/button";
import { extractApiError } from "@/lib/api";
import { getMe, verifyTwoFactor } from "@/lib/services/auth";
import { useAdminAuthStore } from "@/store/adminAuthStore";

interface Props {
  challenge: string;
  next?: string;
}

export function TwoFactorVerify({ challenge, next }: Props) {
  const router = useRouter();
  const signIn = useAdminAuthStore((s) => s.signIn);

  const [useBackup, setUseBackup] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const value = code.trim();
  const canSubmit = (useBackup ? value.length > 0 : value.length >= 6) && !loading;

  async function handleVerify() {
    if (!canSubmit) return;
    setError(null);
    setLoading(true);
    try {
      await verifyTwoFactor(
        useBackup
          ? { loginChallenge: challenge, backupCode: value }
          : { loginChallenge: challenge, totpCode: value }
      );
      try {
        const admin = await getMe();
        signIn(admin);
      } catch {
        // Cross-origin cookie read-back may fail; session is set. Proceed.
      }
      router.replace(next && next.startsWith("/") ? next : "/");
    } catch (err) {
      const apiErr = extractApiError(err);
      if (apiErr?.code === "totp_locked") {
        setError("Too many wrong codes. Try again in about 15 minutes.");
      } else {
        setError(apiErr?.message ?? "That code didn't match. Try again.");
      }
      setLoading(false);
    }
  }

  function switchMode() {
    setUseBackup((b) => !b);
    setCode("");
    setError(null);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Typography variant="display-md">Verify it&apos;s you</Typography>
        <Typography variant="body-md" className="text-muted-foreground">
          {useBackup
            ? "Enter one of your one-time backup codes."
            : "Enter the 6-digit code from your authenticator app."}
        </Typography>
      </div>

      <div className="flex flex-col gap-4">
        <Input
          label={useBackup ? "Backup code" : "6-digit code"}
          inputMode={useBackup ? "text" : "numeric"}
          autoComplete="one-time-code"
          maxLength={useBackup ? 14 : 6}
          value={code}
          onChange={(e) =>
            setCode(useBackup ? e.target.value : e.target.value.replace(/\D/g, ""))
          }
          onKeyDown={(e) => e.key === "Enter" && handleVerify()}
          placeholder={useBackup ? "xxxx-xxxx" : "123456"}
          error={error ?? undefined}
        />
        <Button
          variant="cta"
          size="lg"
          className="rounded-full"
          onClick={handleVerify}
          disabled={!canSubmit}
        >
          {loading ? "Verifying…" : "Verify"}
        </Button>
        <button
          type="button"
          onClick={switchMode}
          className="text-center text-sm text-primary underline-offset-4 hover:underline"
        >
          {useBackup
            ? "Use your authenticator instead"
            : "Use a backup code instead"}
        </button>
      </div>
    </div>
  );
}
