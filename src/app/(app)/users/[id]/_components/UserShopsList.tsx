import Link from "next/link";

import { StatusPill } from "@/components/StatusPill";
import { Typography } from "@/components/Typography";
import type { UserShopRef } from "@/types";

export function UserShopsList({ shops }: { shops: UserShopRef[] }) {
  return (
    <div className="flex flex-col gap-3">
      <Typography variant="heading-h4">Shops ({shops.length})</Typography>
      {shops.length === 0 ? (
        <Typography variant="body-sm" className="text-muted-foreground">
          This user has no shops.
        </Typography>
      ) : (
        <div className="flex flex-col gap-2">
          {shops.map((shop) => (
            <Link
              key={shop.id}
              href={`/shops/${shop.id}`}
              className="flex items-center gap-2 rounded-xl border border-border p-3 transition-colors hover:bg-muted/40"
            >
              <div className="flex min-w-0 flex-1 flex-col">
                <Typography variant="label-md" className="truncate">
                  {shop.name}
                </Typography>
                <Typography variant="caption" className="text-muted-foreground">
                  @{shop.handle}
                </Typography>
              </div>
              <StatusPill
                status={
                  shop.deactivated
                    ? "deactivated"
                    : shop.isActive
                      ? "active"
                      : "deactivated"
                }
              />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
