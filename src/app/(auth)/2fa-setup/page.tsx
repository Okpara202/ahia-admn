import { Suspense } from "react";
import Link from "next/link";

import { Typography } from "@/components/Typography";
import { TwoFactorSetup } from "./_components/TwoFactorSetup";

export const metadata = { title: "Set up 2FA — Ahia Admin" };

interface PageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function TwoFactorSetupPage({ searchParams }: PageProps) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <div className="flex flex-col gap-3">
        <Typography variant="heading-h2">Setup link expired</Typography>
        <Typography variant="body-md" className="text-muted-foreground">
          This 2FA setup link is missing or expired. Sign in again to get a
          fresh one.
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
      <TwoFactorSetup token={token} />
    </Suspense>
  );
}
