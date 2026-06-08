"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Gavel,
  ScrollText,
  Settings,
  ShieldCheck,
  Store,
  Users,
  type LucideIcon,
} from "lucide-react";

import { Typography } from "@/components/Typography";
import { cn } from "@/lib/utils";
import { useAdminAuthStore } from "@/store/adminAuthStore";
import { useDisputeQueueStore } from "@/store/disputeQueueStore";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Only rendered for super-admins (§5.3). */
  superOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/disputes", label: "Disputes", icon: Gavel },
  { href: "/users", label: "Users", icon: Users },
  { href: "/shops", label: "Shops", icon: Store },
  { href: "/admins", label: "Admins", icon: ShieldCheck, superOnly: true },
  { href: "/audit", label: "Audit", icon: ScrollText },
  { href: "/settings", label: "Settings", icon: Settings },
];

interface SidebarNavProps {
  /** Called after a nav link is clicked — lets the mobile drawer close itself. */
  onNavigate?: () => void;
}

export function SidebarNav({ onNavigate }: SidebarNavProps) {
  const pathname = usePathname();
  const role = useAdminAuthStore((s) => s.admin?.role);
  const openCount = useDisputeQueueStore((s) => s.openCount);

  const items = NAV_ITEMS.filter(
    (item) => !item.superOnly || role === "super_admin"
  );

  return (
    <nav className="flex flex-col gap-1 p-3">
      {items.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg border-l-2 px-3 py-2 transition-colors",
              active
                ? "border-accent bg-accent/10 text-foreground"
                : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="size-4 shrink-0" />
            <Typography
              variant="label-md"
              className={active ? "font-semibold" : undefined}
            >
              {item.label}
            </Typography>
            {item.href === "/disputes" && openCount > 0 && (
              <span className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-warning/20 px-1.5 py-0.5">
                <Typography variant="label-sm" className="text-warning">
                  {openCount}
                </Typography>
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
