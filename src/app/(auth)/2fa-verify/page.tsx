import { Suspense } from "react";
import Link from "next/link";

import { Typography } from "@/components/Typography";
import { TwoFactorVerify } from "./_components/TwoFactorVerify";

export const metadata = { title: "Verify 2FA — Ahia Admin" };

interface PageProps {
  searchParams: Promise<{ challenge?: string; next?: string }>;
}

export default async function TwoFactorVerifyPage({ searchParams }: PageProps) {
  const { challenge, next } = await searchParams;

  if (!challenge) {
    return (
      <div className="flex flex-col gap-3">
        <Typography variant="heading-h2">Sign-in expired</Typography>
        <Typography variant="body-md" className="text-muted-foreground">
          This verification link is missing or expired. Sign in again.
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

  return (
    <Suspense>
      <TwoFactorVerify challenge={challenge} next={next} />
    </Suspense>
  );
}
