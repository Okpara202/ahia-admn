import Link from "next/link";

import { Avatar } from "@/components/Avatar";
import { StatusPill } from "@/components/StatusPill";
import { Typography } from "@/components/Typography";
import { formatDate, formatNaira } from "@/lib/format";
import type { DisputeDetail, DisputeParty } from "@/types";
import { EvidenceGallery } from "./EvidenceGallery";
import { InvoiceSummary } from "./InvoiceSummary";

const CARD = "flex flex-col gap-3 rounded-2xl border border-border bg-card p-4";

function PartyCard({
  label,
  party,
  isRaiser,
  previousDisputes,
  won,
}: {
  label: string;
  party: DisputeParty;
  isRaiser: boolean;
  previousDisputes: number;
  won: number;
}) {
  const abuse = previousDisputes >= 3 && won >= previousDisputes;
  const tint =
    previousDisputes >= 3
      ? "text-destructive"
      : previousDisputes >= 1
        ? "text-warning"
        : "text-muted-foreground";

  return (
    <div className="flex flex-col gap-1 rounded-xl border border-border p-3">
      <div className="flex items-center justify-between">
        <Typography variant="label-sm" className="text-muted-foreground">
          {label}
          {party.status === "suspended" && (
            <span className="ml-1 text-destructive">· suspended</span>
          )}
        </Typography>
        {isRaiser && (
          <Typography variant="label-sm" className="text-accent">
            Raised it
          </Typography>
        )}
      </div>
      <Link
        href={`/users/${party.id}`}
        className="flex items-center gap-2 rounded-lg transition-colors hover:bg-muted/50"
      >
        <Avatar name={party.name} url={party.avatarUrl} size={32} />
        <div className="flex min-w-0 flex-col">
          <Typography variant="label-lg" className="truncate">
            {party.name}
          </Typography>
          <Typography variant="caption" className="truncate text-muted-foreground">
            {party.email}
          </Typography>
        </div>
      </Link>
      <Typography variant="caption" className={tint}>
        {previousDisputes} previous · {won} won
        {abuse
          ? " · wins every dispute ⚠"
          : previousDisputes >= 3
            ? " · repeat filer"
            : ""}
      </Typography>
    </div>
  );
}

export function DisputeMeta({ detail }: { detail: DisputeDetail }) {
  const { dispute, line, buyer, seller, raisedBy, counts, invoice } = detail;
  const productName = line.product?.name ?? line.name;
  const resolved = dispute.status === "resolved";

  return (
    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      {/* Overview (+ evidence) */}
      <div className={CARD}>
        <div className="flex items-center justify-between gap-2">
          <StatusPill status={dispute.status} />
          <Typography variant="price-md">{formatNaira(dispute.amount)}</Typography>
        </div>
        <div className="flex flex-col gap-0.5">
          <Typography variant="heading-h4">{productName}</Typography>
          <Typography variant="caption" className="text-muted-foreground">
            Qty {line.quantity} • Raised {formatDate(dispute.raisedAt)}
          </Typography>
        </div>
        <div className="flex flex-col gap-1">
          <Typography variant="label-md">Reason</Typography>
          <Typography variant="body-sm" className="text-muted-foreground">
            {dispute.reason}
          </Typography>
        </div>
        <Typography variant="caption" className="text-muted-foreground">
          Raised by {raisedBy.name}
        </Typography>
        {dispute.evidenceUrls.length > 0 && (
          <EvidenceGallery urls={dispute.evidenceUrls} />
        )}
        {resolved && (
          <div className="flex flex-col gap-1 rounded-xl bg-muted p-3">
            <Typography variant="label-md">
              {dispute.resolution === "refunded_to_buyer"
                ? "Refunded to buyer"
                : "Released to seller"}
            </Typography>
            {dispute.resolutionNote && (
              <Typography variant="body-sm" className="text-muted-foreground">
                {dispute.resolutionNote}
              </Typography>
            )}
            {dispute.resolvedByAdmin && (
              <Typography variant="caption" className="text-muted-foreground">
                by {dispute.resolvedByAdmin.name} • {formatDate(dispute.resolvedAt)}
              </Typography>
            )}
          </div>
        )}
      </div>

      {/* Parties */}
      <div className={CARD}>
        <Typography variant="label-md">Parties</Typography>
        <PartyCard
          label="Buyer"
          party={buyer}
          isRaiser={raisedBy.id === buyer.id}
          previousDisputes={counts.previousDisputesByBuyer}
          won={counts.previousDisputesWonByBuyer}
        />
        <PartyCard
          label="Seller"
          party={seller}
          isRaiser={raisedBy.id === seller.id}
          previousDisputes={counts.previousDisputesBySeller}
          won={counts.previousDisputesWonBySeller}
        />
      </div>

      {/* Transaction / invoice breakdown */}
      <InvoiceSummary invoice={invoice} disputedLineId={line.id} />
    </div>
  );
}
