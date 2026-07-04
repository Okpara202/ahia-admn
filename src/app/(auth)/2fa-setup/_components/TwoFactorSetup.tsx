"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { PageLoader } from "@/components/PageLoader";
import { Typography } from "@/components/Typography";
import { extractApiError, isUnauthorized } from "@/lib/api";
import {
  completeTwoFactorSetup,
  getMe,
  getTwoFactorSetup,
} from "@/lib/services/auth";
import { BackupCodes } from "@/components/BackupCodes";
import { useAdminAuthStore } from "@/store/adminAuthStore";
import type { TwoFactorSetupInfo } from "@/types";
import { SetupScanStep } from "./SetupScanStep";

export function TwoFactorSetup({ token }: { token: string }) {
  const router = useRouter();
  const signIn = useAdminAuthStore((s) => s.signIn);

  const [setup, setSetup] = useState<TwoFactorSetupInfo | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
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
      // Backend returns a wrong 6-digit code as 401 `invalid_totp` — let them
      // retry on the form. Only a *different* 401 (the setup token genuinely
      // expired) gets the "session expired" screen.
      if (apiErr?.code === "invalid_totp") {
        setVerifyError(
          "That code didn't match. Make sure your authenticator's time is correct, then try the current code."
        );
      } else if (isUnauthorized(err)) {
        setExpired(true);
      } else {
        setVerifyError(apiErr?.message ?? "That code didn't match. Try again.");
      }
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

  if (expired) {
    return (
      <div className="flex flex-col gap-3">
        <Typography variant="heading-h2">Setup session expired</Typography>
        <Typography variant="body-md" className="text-muted-foreground">
          The 2FA setup link is only valid for a few minutes. Sign in again to
          get a fresh QR code, then enter the code quickly.
        </Typography>
        <Link
          href="/login"
          className="text-primary underline-offset-4 hover:underline"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  if (!setup) return <PageLoader fullScreen={false} />;

  return (
    <SetupScanStep
      setup={setup}
      code={code}
      onCodeChange={setCode}
      verifying={verifying}
      verifyError={verifyError}
      onVerify={handleVerify}
    />
  );
}
