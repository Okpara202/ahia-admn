import { Skeleton } from "@/components/Skeleton";

/** Stack of placeholder rows shown while a list loads. */
export function ListSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="border-t border-border p-4 first:border-t-0">
          <Skeleton className="h-6 w-full" />
        </div>
      ))}
    </div>
  );
}
