"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

import { Input } from "@/components/Input";
import { PageLoader } from "@/components/PageLoader";
import { Typography } from "@/components/Typography";
import { Button } from "@/components/ui/button";
import { extractApiError } from "@/lib/api";
import {
  completeTwoFactorSetup,
  getMe,
  getTwoFactorSetup,
} from "@/lib/services/auth";
import { useAdminAuthStore } from "@/store/adminAuthStore";
import type { TwoFactorSetupInfo } from "@/types";
import { BackupCodes } from "./BackupCodes";

export function TwoFactorSetup({ token }: { token: string }) {
  const router = useRouter();
  const signIn = useAdminAuthStore((s) => s.signIn);

  const [setup, setSetup] = useState<TwoFactorSetupInfo | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);

  useEffect(() => {
    let active = true;
    getTwoFactorSetup(token)
      .then((info) => active && setSetup(info))
      .catch((err) => {
        if (!active) return;
        const apiErr = extractApiError(err);
        setLoadError(
          apiErr?.message ??
            "Couldn't load your setup code. The link may have expired — sign in again."
        );
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function handleVerify() {
    if (code.trim().length < 6 || verifying) return;
    setVerifyError(null);
    setVerifying(true);
    try {
      const res = await completeTwoFactorSetup(token, code.trim());
      setBackupCodes(res.backupCodes);
    } catch (err) {
      const apiErr = extractApiError(err);
      setVerifyError(apiErr?.message ?? "That code didn't match. Try again.");
      setVerifying(false);
    }
  }

  async function finish() {
    try {
      const admin = await getMe();
      signIn(admin);
    } catch {
      // Cross-origin cookie may not read back here; the session is set. Proceed
      // to the dashboard — AdminStoreHydrator / next request will reconcile.
    }
    router.replace("/");
  }

  if (loadError) {
    return (
      <Typography variant="body-md" className="text-destructive">
        {loadError}
      </Typography>
    );
  }

  if (backupCodes) {
    return <BackupCodes codes={backupCodes} onContinue={finish} />;
  }

  if (!setup) return <PageLoader fullScreen={false} />;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Typography variant="display-md">Set up 2FA</Typography>
        <Typography variant="body-md" className="text-muted-foreground">
          Scan this with Google Authenticator (or any TOTP app), then enter the
          6-digit code it shows.
        </Typography>
      </div>

      <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-5">
        <Image
          src={setup.qrDataUrl}
          alt="2FA QR code"
          width={180}
          height={180}
          unoptimized
          className="rounded-lg bg-white p-2"
        />
        <div className="flex flex-col items-center gap-1">
          <Typography variant="caption" className="text-muted-foreground">
            Or enter this key manually
          </Typography>
          <Typography variant="price-sm" className="select-all text-center">
            {setup.secret}
          </Typography>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <Input
          label="6-digit code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          onKeyDown={(e) => e.key === "Enter" && handleVerify()}
          placeholder="123456"
          error={verifyError ?? undefined}
        />
        <Button
          variant="cta"
          size="lg"
          className="rounded-full"
          onClick={handleVerify}
          disabled={code.trim().length < 6 || verifying}
        >
          {verifying ? "Verifying…" : "Verify & continue"}
        </Button>
      </div>
    </div>
  );
}
