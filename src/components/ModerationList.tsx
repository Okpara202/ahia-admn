"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type LucideIcon } from "lucide-react";

import { DataTable, type Column } from "@/components/DataTable";
import { EmptyState } from "@/components/EmptyState";
import { type FilterOption } from "@/components/FilterBar";
import { ListHeader } from "@/components/ListHeader";
import { ListSkeleton } from "@/components/ListSkeleton";
import { LoadMore } from "@/components/LoadMore";
import { toast } from "@/store/toastStore";

export type { Column };
export interface ListFilter {
  id: string;
  label: string;
  options: FilterOption[];
  default: string;
}

interface ModerationListProps<T> {
  title: string;
  description: string;
  searchPlaceholder: string;
  filters: ListFilter[];
  headerAction?: React.ReactNode;
  fetchPage: (args: {
    q: string;
    filters: Record<string, string>;
    cursor: string | null;
  }) => Promise<{ items: T[]; nextCursor: string | null }>;
  keyOf: (item: T) => string;
  columns: Column<T>[];
  hrefOf: (item: T) => string;
  emptyIcon: LucideIcon;
  emptyTitle: string;
  emptyDescription: string;
}

export function ModerationList<T>({
  title,
  description,
  searchPlaceholder,
  filters,
  headerAction,
  fetchPage,
  keyOf,
  columns,
  hrefOf,
  emptyIcon,
  emptyTitle,
  emptyDescription,
}: ModerationListProps<T>) {
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(filters.map((f) => [f.id, f.default]))
  );
  const [items, setItems] = useState<T[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  // Hold the latest fetchPage in a ref so `load` doesn't change identity when
  // callers pass an inline arrow — otherwise the load effect would refire every
  // render in a loop.
  const fetchPageRef = useRef(fetchPage);
  useEffect(() => {
    fetchPageRef.current = fetchPage;
  });

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q), 400);
    return () => clearTimeout(t);
  }, [q]);

  const segments = useMemo(
    () =>
      filters.map((f) => ({
        id: f.id,
        label: f.label,
        value: values[f.id],
        options: f.options,
        onChange: (v: string) => setValues((p) => ({ ...p, [f.id]: v })),
      })),
    [filters, values]
  );

  const load = useCallback(
    async (after: string | null, replace: boolean) => {
      if (replace) setLoading(true);
      else setLoadingMore(true);
      try {
        const page = await fetchPageRef.current({
          q: debouncedQ,
          filters: values,
          cursor: after,
        });
        setItems((prev) => (replace ? page.items : [...prev, ...page.items]));
        setCursor(page.nextCursor);
        setHasMore(page.nextCursor !== null);
      } catch (err) {
        toast.fromApiError("Couldn't load", err);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [debouncedQ, values]
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load(null, true);
  }, [load]);

  return (
    <div className="flex flex-col gap-5">
      <ListHeader
        title={title}
        description={description}
        headerAction={headerAction}
        q={q}
        onQ={setQ}
        searchPlaceholder={searchPlaceholder}
        segments={segments}
      />

      {loading ? (
        <ListSkeleton />
      ) : items.length === 0 ? (
        <EmptyState
          icon={emptyIcon}
          title={emptyTitle}
          description={emptyDescription}
        />
      ) : (
        <DataTable columns={columns} items={items} keyOf={keyOf} hrefOf={hrefOf} />
      )}

      <LoadMore
        show={!loading && hasMore && items.length > 0}
        loading={loadingMore}
        onClick={() => load(cursor, false)}
      />
    </div>
  );
}
