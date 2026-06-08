import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Typography } from "@/components/Typography";
import { AuthBrandPanel } from "./_components/AuthBrandPanel";

/**
 * Public auth shell: branded panel (lg+) on the left, the form on the right.
 * No AdminGate — these routes must stay reachable when signed out.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-background lg:flex-row">
      <AuthBrandPanel />

      <div className="relative flex flex-1 flex-col">
        <header className="flex items-center justify-between px-4 py-4 sm:px-6 lg:justify-end lg:px-10 lg:py-6">
          <span className="lg:hidden">
            <Logo variant="full" />
          </span>
          <ThemeToggle />
        </header>

        <main className="flex flex-1 items-center justify-center px-4 pb-12 pt-2 sm:px-6 lg:px-10">
          <div className="w-full max-w-md">{children}</div>
        </main>

        <footer className="px-4 pb-6 sm:px-6 lg:px-10">
          <Typography
            variant="caption"
            className="text-center text-muted-foreground lg:text-left"
          >
            Ahia staff console. Authorized personnel only.
          </Typography>
        </footer>
      </div>
    </div>
  );
}
