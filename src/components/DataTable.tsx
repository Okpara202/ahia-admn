"use client";

import { useRouter } from "next/navigation";

import { Typography } from "@/components/Typography";
import { cn } from "@/lib/utils";

export interface Column<T> {
  header: string;
  cell: (item: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  items: T[];
  keyOf: (item: T) => string;
  /** Row click navigates here. */
  hrefOf: (item: T) => string;
}

/** Generic clickable table. Horizontally scrolls on narrow screens. */
export function DataTable<T>({ columns, items, keyOf, hrefOf }: DataTableProps<T>) {
  const router = useRouter();

  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full min-w-160 text-sm">
        <thead className="bg-muted/40">
          <tr>
            {columns.map((c) => (
              <th key={c.header} className={cn("px-4 py-2.5 text-left", c.className)}>
                <Typography variant="label-sm" className="text-muted-foreground">
                  {c.header}
                </Typography>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr
              key={keyOf(item)}
              onClick={() => router.push(hrefOf(item))}
              className="cursor-pointer border-t border-border transition-colors hover:bg-muted/40"
            >
              {columns.map((c) => (
                <td key={c.header} className={cn("px-4 py-3 align-middle", c.className)}>
                  {c.cell(item)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
