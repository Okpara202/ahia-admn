"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import { Avatar } from "@/components/Avatar";
import { BackLink } from "@/components/BackLink";
import { PageLoader } from "@/components/PageLoader";
import { ReasonDialog } from "@/components/ReasonDialog";
import { StatusPill } from "@/components/StatusPill";
import { Typography } from "@/components/Typography";
import { Button } from "@/components/ui/button";
import { extractApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { deactivateShop, getShop, restoreShop } from "@/lib/services/shops";
import { toast } from "@/store/toastStore";
import type { ShopDetail } from "@/types";
import { ShopStats } from "./ShopStats";

export function ShopDetailLoader({ id }: { id: string }) {
  const [shop, setShop] = useState<ShopDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    try {
      setShop(await getShop(id));
    } catch (err) {
      setError(extractApiError(err)?.message ?? "Couldn't load this shop.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refetch();
  }, [refetch]);

  async function act(
    fn: (id: string, reason: string) => Promise<void>,
    reason: string,
    okTitle: string,
    okBody: string
  ) {
    try {
      await fn(id, reason);
      toast.success(okTitle, okBody);
      await refetch();
    } catch (err) {
      const e = extractApiError(err);
      if (e?.code === "shop_gone") {
        toast.info("Shop is gone", "This shop has been demolished.");
        await refetch();
        return;
      }
      if (e?.code === "already_deactivated" || e?.code === "not_deactivated") {
        toast.info("No change needed", e.message);
        await refetch();
        return;
      }
      toast.fromApiError("Couldn't update shop", err);
      throw err;
    }
  }

  if (loading) return <PageLoader fullScreen={false} />;
  if (error || !shop) {
    return (
      <div className="flex flex-col gap-3">
        <BackLink href="/shops" label="Back to shops" />
        <Typography variant="body-md" className="text-destructive">
          {error ?? "Shop not found."}
        </Typography>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <BackLink href="/shops" label="Back to shops" />

      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center">
        <Avatar name={shop.name} url={shop.avatarUrl} size={56} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <Typography variant="heading-h3" className="truncate">
              {shop.name}
            </Typography>
            <StatusPill status={shop.status} />
          </div>
          <Typography variant="body-sm" className="text-muted-foreground">
            @{shop.handle} • created {formatDate(shop.createdAt)}
          </Typography>
          <Link
            href={`/users/${shop.owner.id}`}
            className="text-sm text-primary underline-offset-4 hover:underline"
          >
            Owner: {shop.owner.name}
            {shop.owner.status === "suspended" ? " · suspended" : ""}
          </Link>
        </div>
        {shop.status === "active" && (
          <ReasonDialog
            trigger={<Button variant="destructive">Deactivate</Button>}
            title={`Deactivate ${shop.name}?`}
            description="The shop is hidden from buyers until restored. Recorded in the audit log."
            confirmLabel="Deactivate shop"
            destructive
            onConfirm={(reason) =>
              act(deactivateShop, reason, "Shop deactivated", `${shop.name} is now hidden.`)
            }
          />
        )}
        {shop.status === "deactivated" && (
          <ReasonDialog
            trigger={<Button variant="cta" className="rounded-full">Restore</Button>}
            title={`Restore ${shop.name}?`}
            description="The shop becomes visible to buyers again."
            confirmLabel="Restore shop"
            onConfirm={(reason) =>
              act(restoreShop, reason, "Shop restored", `${shop.name} is visible again.`)
            }
          />
        )}
      </div>

      {shop.status === "deactivated" && shop.deactivatedReason && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
          <Typography variant="label-md" className="text-destructive">
            Deactivated {shop.deactivatedAt ? formatDate(shop.deactivatedAt) : ""}
          </Typography>
          <Typography variant="body-sm" className="mt-1 text-muted-foreground">
            {shop.deactivatedReason}
          </Typography>
        </div>
      )}

      <ShopStats counts={shop.counts} />
    </div>
  );
}
