import Image from "next/image";
import { Package } from "lucide-react";

import { Typography } from "@/components/Typography";
import { cn } from "@/lib/utils";
import { formatNaira, formatRelativeTime } from "@/lib/format";
import type { DisputeInvoice, InvoiceLineSummary } from "@/types";

/** Human label + tint for a line, using the backend's dispute ref + status +
 *  resolvedBy (§ backend 2026-06-08). */
function lineState(line: InvoiceLineSummary): { label: string; tint: string } {
  if (line.dispute && line.dispute.status !== "resolved")
    return { label: "Under review", tint: "bg-warning/15 text-warning" };
  if (line.status === "released") {
    const q =
      line.resolvedBy === "buyer"
        ? " · buyer confirmed"
        : line.resolvedBy === "auto"
          ? " · auto-released"
          : line.resolvedBy === "admin"
            ? " · by admin"
            : "";
    return { label: `Released${q}`, tint: "bg-success/15 text-success" };
  }
  if (line.status === "refunded") {
    const q =
      line.resolvedBy === "admin"
        ? " · by admin"
        : line.resolvedBy === "auto"
          ? " · auto-refunded"
          : "";
    return { label: `Refunded${q}`, tint: "bg-destructive/15 text-destructive" };
  }
  return { label: "In escrow", tint: "bg-muted text-muted-foreground" };
}

function LineRow({
  line,
  disputed,
}: {
  line: InvoiceLineSummary;
  disputed: boolean;
}) {
  const state = lineState(line);
  return (
    <div
      className={cn(
        "flex gap-2 rounded-lg border p-2.5",
        disputed ? "border-accent/50 bg-accent/5" : "border-border"
      )}
    >
      {line.coverUrl ? (
        <Image
          src={line.coverUrl}
          alt={line.name}
          width={36}
          height={36}
          className="size-9 shrink-0 rounded-md object-cover"
        />
      ) : (
        <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
          <Package className="size-4" />
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <Typography variant="label-md" className="min-w-0 truncate">
            {line.name}
          </Typography>
          <Typography variant="price-sm" className="shrink-0">
            {formatNaira(line.quantity * line.unitPrice)}
          </Typography>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Typography variant="caption" className="text-muted-foreground">
            {line.quantity} × {formatNaira(line.unitPrice)}
          </Typography>
          <span className={cn("ml-auto rounded-full px-1.5", state.tint)}>
            <Typography variant="label-sm">{state.label}</Typography>
          </span>
          {disputed && (
            <span className="rounded-full bg-accent/15 px-1.5 text-accent">
              <Typography variant="label-sm">This dispute</Typography>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function InvoiceSummary({
  invoice,
  disputedLineId,
}: {
  invoice: DisputeInvoice;
  disputedLineId: string;
}) {
  const goods = invoice.lines.filter((l) => l.kind !== "discount");
  const released = invoice.lines.filter((l) => l.status === "released").length;
  const refunded = invoice.lines.filter((l) => l.status === "refunded").length;
  const inEscrow = invoice.lines.filter((l) => l.status === "pending").length;
  const totalQty = goods.reduce((n, l) => n + l.quantity, 0);

  const chips = [
    `${goods.length} item${goods.length === 1 ? "" : "s"} (${totalQty} qty)`,
    released ? `${released} released` : null,
    refunded ? `${refunded} refunded` : null,
    inEscrow ? `${inEscrow} in escrow` : null,
  ].filter(Boolean) as string[];

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <Typography variant="label-md">Transaction</Typography>
        <Typography variant="price-md">{formatNaira(invoice.totalAmount)}</Typography>
      </div>

      <Typography variant="caption" className="text-muted-foreground">
        {invoice.paidAt ? `Paid ${formatRelativeTime(invoice.paidAt)}` : invoice.status}
        {invoice.paystackRef ? ` · Paystack ${invoice.paystackRef}` : ""}
      </Typography>

      <div className="flex flex-wrap gap-1.5">
        {chips.map((c) => (
          <span key={c} className="rounded-full bg-muted px-2 py-0.5">
            <Typography variant="label-sm" className="text-muted-foreground">
              {c}
            </Typography>
          </span>
        ))}
      </div>

      <div className="flex max-h-72 flex-col gap-2 overflow-y-auto">
        {invoice.lines.map((line) => (
          <LineRow
            key={line.id}
            line={line}
            disputed={line.id === disputedLineId}
          />
        ))}
      </div>
    </div>
  );
}
