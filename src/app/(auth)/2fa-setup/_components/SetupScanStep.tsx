"use client";

import Image from "next/image";

import { Input } from "@/components/Input";
import { Typography } from "@/components/Typography";
import { Button } from "@/components/ui/button";
import type { TwoFactorSetupInfo } from "@/types";

interface SetupScanStepProps {
  setup: TwoFactorSetupInfo;
  code: string;
  onCodeChange: (value: string) => void;
  verifying: boolean;
  verifyError: string | null;
  onVerify: () => void;
}

/** The QR + manual key + 6-digit entry view of 2FA setup. */
export function SetupScanStep({
  setup,
  code,
  onCodeChange,
  verifying,
  verifyError,
  onVerify,
}: SetupScanStepProps) {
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
          onChange={(e) => onCodeChange(e.target.value.replace(/\D/g, ""))}
          onKeyDown={(e) => e.key === "Enter" && onVerify()}
          placeholder="123456"
          error={verifyError ?? undefined}
        />
        <Button
          variant="cta"
          size="lg"
          className="rounded-full"
          onClick={onVerify}
          disabled={code.trim().length < 6 || verifying}
        >
          {verifying ? "Verifying…" : "Verify & continue"}
        </Button>
      </div>
    </div>
  );
}
