"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Typography } from "@/components/Typography";
import { extractApiError } from "@/lib/api";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Route-level error boundary (§5.4). Any uncaught render/effect throw renders
 * this recovery card instead of crashing the whole tree.
 */
export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    const apiErr = extractApiError(error);
    console.error("[app-error-boundary]", {
      message: error.message,
      digest: error.digest,
      apiErr,
    });
  }, [error]);

  const apiErr = extractApiError(error);

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col items-center justify-center gap-5 px-4 py-12 text-center">
      <span
        aria-hidden
        className="grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive"
      >
        <AlertTriangle className="size-7" />
      </span>
      <div className="flex flex-col gap-2">
        <Typography variant="heading-h2">Something went wrong</Typography>
        <Typography variant="body-md" className="text-muted-foreground">
          {apiErr?.message ??
            "An unexpected error broke this page. Try again, or head back to the dashboard."}
        </Typography>
        {(error.digest || apiErr?.requestId) && (
          <Typography
            variant="caption"
            className="select-all font-mono text-muted-foreground/70"
          >
            ID: {apiErr?.requestId ?? error.digest}
          </Typography>
        )}
      </div>
      <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
        <Button type="button" variant="cta" size="lg" onClick={reset}>
          Try again
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/">Back to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
