import Link from "next/link";

import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Typography } from "@/components/Typography";

/**
 * Public auth shell: a centered card on a plain background. No AdminGate —
 * these routes must stay reachable when signed out.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="flex items-center justify-between px-4 py-4 sm:px-6 lg:px-10 lg:py-6">
        <Link href="/login" aria-label="Ahia Admin">
          <Logo variant="full" />
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-12 pt-2 sm:px-6">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <footer className="px-4 pb-6 sm:px-6 lg:px-10">
        <Typography
          variant="caption"
          className="text-center text-muted-foreground"
        >
          Ahia staff console. Authorized personnel only.
        </Typography>
      </footer>
    </div>
  );
}
