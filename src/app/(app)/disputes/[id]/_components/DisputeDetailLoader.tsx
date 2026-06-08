"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { useDisputeRealtime } from "@/hooks/useDisputeRealtime";
import { PageLoader } from "@/components/PageLoader";
import { StatusPill } from "@/components/StatusPill";
import { Typography } from "@/components/Typography";
import { extractApiError } from "@/lib/api";
import { getDispute } from "@/lib/services/disputes";
import type { DisputeDetail, Message } from "@/types";
import { AdminMessageComposer } from "./AdminMessageComposer";
import { ChatHistoryView } from "./ChatHistoryView";
import { DecisionDialog } from "./DecisionDialog";
import { DisputeMeta } from "./DisputeMeta";
import { DisputeTimeline } from "./DisputeTimeline";

function byCreatedAt(messages: Message[]): Message[] {
  return [...messages].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

function BackLink() {
  return (
    <Link
      href="/disputes"
      className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4" />
      Back to disputes
    </Link>
  );
}

export function DisputeDetailLoader({ id }: { id: string }) {
  const [detail, setDetail] = useState<DisputeDetail | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const d = await getDispute(id);
      setDetail(d);
      setMessages(byCreatedAt(d.messages));
    } catch (err) {
      setError(extractApiError(err)?.message ?? "Couldn't load this dispute.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refetch();
  }, [refetch]);

  // Dedupe by id — the admin's own post arrives via POST response AND socket echo.
  const upsertMessage = useCallback((m: Message) => {
    setMessages((prev) => {
      const idx = prev.findIndex((x) => x.id === m.id);
      const next = idx >= 0 ? prev.map((x, i) => (i === idx ? m : x)) : [...prev, m];
      return byCreatedAt(next);
    });
  }, []);

  useDisputeRealtime(detail?.invoice.conversationId ?? null, upsertMessage);

  if (loading) return <PageLoader fullScreen={false} />;

  if (error || !detail) {
    return (
      <div className="flex flex-col gap-3">
        <BackLink />
        <Typography variant="body-md" className="text-destructive">
          {error ?? "Dispute not found."}
        </Typography>
      </div>
    );
  }

  const resolved = detail.dispute.status === "resolved";

  return (
    <div className="flex flex-col gap-4">
      {/* Sticky action bar — the Decision CTA stays in reach while scrolling. */}
      <div className="sticky top-16 z-20 -mx-4 flex items-center justify-between gap-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <BackLink />
        {resolved ? (
          <StatusPill status="resolved" />
        ) : (
          <DecisionDialog
            disputeId={detail.dispute.id}
            amount={detail.dispute.amount}
            onResolved={refetch}
          />
        )}
      </div>

      {/* Dispute context on top. */}
      <DisputeMeta detail={detail} />

      <DisputeTimeline detail={detail} />

      {/* Chat below, full width and tall. */}
      <div className="flex h-[72vh] flex-col overflow-hidden rounded-2xl border border-border bg-card">
        <ChatHistoryView
          messages={messages}
          buyer={detail.buyer}
          seller={detail.seller}
        />
        {!resolved && (
          <AdminMessageComposer
            disputeId={detail.dispute.id}
            onPosted={upsertMessage}
          />
        )}
      </div>
    </div>
  );
}
