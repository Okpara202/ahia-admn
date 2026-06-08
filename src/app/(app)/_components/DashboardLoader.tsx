"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Gavel,
  ScrollText,
  Sparkles,
  Store,
  Users,
} from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { Skeleton } from "@/components/Skeleton";
import { Typography } from "@/components/Typography";
import { listDisputes } from "@/lib/services/disputes";
import { useAdminAuthStore } from "@/store/adminAuthStore";
import { useDisputeQueueStore } from "@/store/disputeQueueStore";
import { StatCard } from "@/components/StatCard";
import type { DisputeQueueItem } from "@/types";
import { DisputeRow } from "../disputes/_components/DisputeRow";

function ageText(hours?: number): string {
  if (hours == null) return "—";
  if (hours < 24) return `${Math.round(hours)}h`;
  return `${Math.round(hours / 24)}d`;
}

const QUICK_LINKS = [
  { href: "/disputes", label: "Disputes", icon: Gavel },
  { href: "/users", label: "Users", icon: Users },
  { href: "/shops", label: "Shops", icon: Store },
  { href: "/audit", label: "Audit log", icon: ScrollText },
];

export function DashboardLoader() {
  const firstName =
    useAdminAuthStore((s) => s.admin?.name)?.split(" ")[0] ?? "there";
  const setOpenCount = useDisputeQueueStore((s) => s.setOpenCount);

  const [open, setOpen] = useState<DisputeQueueItem[]>([]);
  const [more, setMore] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    listDisputes({ status: "open", sort: "oldest", limit: 50 })
      .then((page) => {
        if (!active) return;
        setOpen(page.items);
        setMore(page.nextCursor !== null);
        setOpenCount(page.items.length);
      })
      .catch(() => undefined)
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [setOpenCount]);

  const openLabel = more ? `${open.length}+` : `${open.length}`;
  const oldest = open.length ? open[open.length - 1].ageHours : undefined;
  const newToday = open.filter((d) => d.ageHours < 24).length;
  const recent = [...open]
    .sort((a, b) => b.raisedAt.localeCompare(a.raisedAt))
    .slice(0, 4);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <Typography variant="heading-h1">Welcome, {firstName}</Typography>
        <Typography variant="body-md" className="text-muted-foreground">
          Here&apos;s what needs your attention.
        </Typography>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))
        ) : (
          <>
            <StatCard
              label="Open disputes"
              value={openLabel}
              hint="Awaiting resolution"
              icon={Gavel}
              tone={open.length > 0 ? "warning" : "success"}
            />
            <StatCard
              label="Oldest waiting"
              value={ageText(oldest)}
              hint={oldest && oldest >= 48 ? "Needs attention" : "Within SLA"}
              icon={Clock}
              tone={oldest && oldest >= 48 ? "destructive" : "default"}
            />
            <StatCard
              label="New today"
              value={`${newToday}`}
              hint="Raised in the last 24h"
              icon={Sparkles}
              tone="default"
            />
          </>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <Typography variant="heading-h4">Recent disputes</Typography>
        {loading ? (
          <Skeleton className="h-24 rounded-2xl" />
        ) : recent.length === 0 ? (
          <EmptyState
            icon={Gavel}
            title="All clear"
            description="No open disputes right now. New ones show up here in real time."
          />
        ) : (
          <div className="flex flex-col gap-3">
            {recent.map((d) => (
              <DisputeRow key={d.id} dispute={d} />
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <Typography variant="heading-h4">Jump to</Typography>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {QUICK_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 text-center shadow-sm transition-colors hover:bg-muted/40"
              >
                <Icon className="size-5 text-muted-foreground" />
                <Typography variant="label-md">{link.label}</Typography>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
