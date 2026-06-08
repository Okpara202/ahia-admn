"use client";

import { useCallback, useEffect, useState } from "react";
import { ScrollText } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import type { FilterOption } from "@/components/FilterBar";
import { LoadMore } from "@/components/LoadMore";
import { Skeleton } from "@/components/Skeleton";
import { Typography } from "@/components/Typography";
import { listAdmins } from "@/lib/services/admins";
import { listAudit } from "@/lib/services/audit";
import { useAdminAuthStore } from "@/store/adminAuthStore";
import { toast } from "@/store/toastStore";
import type { AuditEntry } from "@/types";
import { AuditFilters, type AuditFilterValue } from "./AuditFilters";
import { AuditRow } from "./AuditRow";

const EMPTY: AuditFilterValue = {
  action: "",
  targetType: "",
  adminId: "",
  from: "",
  to: "",
};

export function AuditLoader() {
  const isSuper = useAdminAuthStore((s) => s.admin?.role) === "super_admin";
  const [value, setValue] = useState<AuditFilterValue>(EMPTY);
  const [adminOptions, setAdminOptions] = useState<FilterOption[] | null>(null);
  const [items, setItems] = useState<AuditEntry[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  // Super-admins get a "by admin" picker.
  useEffect(() => {
    if (!isSuper) return;
    listAdmins({ status: "all", limit: 50 })
      .then((r) =>
        setAdminOptions([
          { label: "All admins", value: "" },
          ...r.items.map((a) => ({ label: a.name, value: a.id })),
        ])
      )
      .catch(() => undefined);
  }, [isSuper]);

  const load = useCallback(
    async (after: string | null, replace: boolean) => {
      if (replace) setLoading(true);
      else setLoadingMore(true);
      try {
        const page = await listAudit({
          action: value.action || undefined,
          targetType: value.targetType || undefined,
          adminId: value.adminId || undefined,
          from: value.from || undefined,
          to: value.to || undefined,
          cursor: after,
          limit: 50,
        });
        setItems((prev) => (replace ? page.items : [...prev, ...page.items]));
        setCursor(page.nextCursor);
        setHasMore(page.nextCursor !== null);
      } catch (err) {
        toast.fromApiError("Couldn't load audit log", err);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [value]
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load(null, true);
  }, [load]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <Typography variant="heading-h1">Audit log</Typography>
        <Typography variant="body-md" className="text-muted-foreground">
          {isSuper
            ? "Every admin action across the team. Click a row for details."
            : "A record of your admin actions. Click a row for details."}
        </Typography>
      </div>

      <AuditFilters value={value} onChange={(p) => setValue((v) => ({ ...v, ...p }))} adminOptions={adminOptions} />

      {loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-14 rounded-xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title="No audit entries"
          description="Nothing matches these filters yet."
        />
      ) : (
        <div className="flex flex-col gap-2">
          {items.map((e) => (
            <AuditRow key={e.id} entry={e} />
          ))}
        </div>
      )}

      <LoadMore
        show={!loading && hasMore && items.length > 0}
        loading={loadingMore}
        onClick={() => load(cursor, false)}
      />
    </div>
  );
}
