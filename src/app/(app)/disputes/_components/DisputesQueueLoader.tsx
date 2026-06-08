"use client";

import { useCallback, useEffect, useState } from "react";

import { Gavel } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { FilterBar } from "@/components/FilterBar";
import { LoadMore } from "@/components/LoadMore";
import { Typography } from "@/components/Typography";
import {
  listDisputes,
  type DisputeSort,
  type DisputeStatusFilter,
} from "@/lib/services/disputes";
import { useDisputeQueueStore } from "@/store/disputeQueueStore";
import { toast } from "@/store/toastStore";
import type { DisputeQueueItem } from "@/types";
import { DisputeRow, DisputeRowSkeleton } from "./DisputeRow";

const STATUS_OPTIONS = [
  { label: "Open", value: "open" },
  { label: "Reviewing", value: "reviewing" },
  { label: "Resolved", value: "resolved" },
  { label: "All", value: "all" },
];
const SORT_OPTIONS = [
  { label: "Oldest first", value: "oldest" },
  { label: "Newest first", value: "newest" },
  { label: "Amount: high → low", value: "amount_desc" },
  { label: "Amount: low → high", value: "amount_asc" },
];

export function DisputesQueueLoader() {
  const [items, setItems] = useState<DisputeQueueItem[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [status, setStatus] = useState<DisputeStatusFilter>("open");
  const [sort, setSort] = useState<DisputeSort>("oldest");

  const setOpenCount = useDisputeQueueStore((s) => s.setOpenCount);

  const fetchPage = useCallback(
    async (after: string | null, replace: boolean) => {
      if (replace) setLoading(true);
      else setLoadingMore(true);
      try {
        const page = await listDisputes({ cursor: after, status, sort, limit: 20 });
        setItems((prev) => (replace ? page.items : [...prev, ...page.items]));
        setCursor(page.nextCursor);
        setHasMore(page.nextCursor !== null);
        // Soft-seed the sidebar badge from the first open page.
        if (replace && status === "open") setOpenCount(page.items.length);
      } catch (err) {
        toast.fromApiError("Couldn't load disputes", err);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [status, sort, setOpenCount]
  );

  // Reload from scratch whenever the filters change. fetchPage flips loading
  // synchronously; that's the intended fetch-on-change pattern here.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchPage(null, true);
  }, [fetchPage]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <Typography variant="heading-h1">Disputes</Typography>
        <Typography variant="body-md" className="text-muted-foreground">
          Resolve buyer–seller disputes. Refund the buyer or release escrow to
          the seller.
        </Typography>
      </div>

      <FilterBar
        segments={[
          {
            id: "status",
            label: "Status",
            value: status,
            options: STATUS_OPTIONS,
            onChange: (v) => setStatus(v as DisputeStatusFilter),
          },
          {
            id: "sort",
            label: "Sort",
            value: sort,
            options: SORT_OPTIONS,
            onChange: (v) => setSort(v as DisputeSort),
          },
        ]}
      />

      {loading ? (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <DisputeRowSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Gavel}
          title="No disputes here"
          description="New disputes appear at the top in real time. Try a different status filter to see resolved ones."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {items.map((d) => (
            <DisputeRow key={d.id} dispute={d} />
          ))}
        </div>
      )}

      <LoadMore
        show={!loading && hasMore && items.length > 0}
        loading={loadingMore}
        onClick={() => fetchPage(cursor, false)}
      />
    </div>
  );
}
