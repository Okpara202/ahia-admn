"use client";

import { useRouter } from "next/navigation";
import { LogOut, Menu, Settings as SettingsIcon } from "lucide-react";

import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Typography } from "@/components/Typography";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logout } from "@/lib/services/auth";
import { disconnectSocket } from "@/lib/socket";
import { useAdminAuthStore } from "@/store/adminAuthStore";

interface TopBarProps {
  /** Opens the mobile sidebar drawer. */
  onMenuClick: () => void;
}

export function TopBar({ onMenuClick }: TopBarProps) {
  const router = useRouter();
  const admin = useAdminAuthStore((s) => s.admin);
  const signOut = useAdminAuthStore((s) => s.signOut);

  const roleLabel = admin?.role === "super_admin" ? "Super admin" : "Admin";

  async function handleSignOut() {
    try {
      await logout();
    } catch {
      // Logout is idempotent server-side; clear locally regardless.
    }
    disconnectSocket();
    signOut();
    router.replace("/login");
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6">
      <Button
        variant="ghost"
        size="icon-sm"
        className="lg:hidden"
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </Button>

      <Logo variant="full" />

      <div className="ml-auto flex items-center gap-2">
        <span className="hidden items-center gap-2 sm:flex">
          <Typography variant="label-md">{admin?.name}</Typography>
          <span className="inline-flex items-center rounded-full bg-primary/15 px-2 py-0.5">
            <Typography variant="label-sm" className="text-primary">
              {roleLabel}
            </Typography>
          </span>
        </span>

        <ThemeToggle />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Account menu">
              <span className="grid size-7 place-items-center rounded-full bg-primary text-primary-foreground">
                <Typography variant="label-sm">
                  {admin?.name?.charAt(0).toUpperCase() ?? "A"}
                </Typography>
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <span className="flex flex-col">
                <Typography variant="label-md">{admin?.name}</Typography>
                <Typography
                  variant="caption"
                  className="text-muted-foreground"
                >
                  {admin?.email}
                </Typography>
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/settings")}>
              <SettingsIcon className="size-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleSignOut}>
              <LogOut className="size-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
