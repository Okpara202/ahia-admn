"use client";

import { useState } from "react";
import { Scale } from "lucide-react";

import { Textarea } from "@/components/Textarea";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { extractApiError } from "@/lib/api";
import { formatNaira } from "@/lib/format";
import { resolveDispute } from "@/lib/services/disputes";
import { useDisputeQueueStore } from "@/store/disputeQueueStore";
import { toast } from "@/store/toastStore";
import type { ResolveVerb } from "@/types";

const MIN_NOTE = 20;

interface DecisionDialogProps {
  disputeId: string;
  amount: number;
  onResolved: () => void;
}

/**
 * The "Make decision" CTA (sticky at the top of the dispute page) plus the
 * modal where the admin enters a note and refunds the buyer or releases to the
 * seller. The required note + explicit warning make the modal itself the
 * confirmation step (§12.3) — no nested dialog needed.
 */
export function DecisionDialog({
  disputeId,
  amount,
  onResolved,
}: DecisionDialogProps) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const canResolve = note.trim().length >= MIN_NOTE && !busy;

  async function resolve(verb: ResolveVerb) {
    setBusy(true);
    try {
      await resolveDispute(disputeId, verb, note.trim());
      useDisputeQueueStore.getState().decrementOpenCount();
      toast.success(
        "Dispute resolved",
        verb === "refunded"
          ? `Refunded ${formatNaira(amount)} to the buyer.`
          : `Released ${formatNaira(amount)} to the seller.`
      );
      setOpen(false);
      onResolved();
    } catch (err) {
      const apiErr = extractApiError(err);
      if (apiErr?.code === "dispute_already_resolved") {
        toast.info("Already resolved", "This dispute was just resolved — refreshing.");
        setOpen(false);
        onResolved();
        return;
      }
      if (apiErr?.code === "note_too_short") {
        toast.error("Note too short", "Add at least 20 characters.");
        return;
      }
      toast.fromApiError("Couldn't resolve", err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="cta" className="rounded-full">
          <Scale className="size-4" />
          Make decision
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Resolve dispute</AlertDialogTitle>
          <AlertDialogDescription>
            {formatNaira(amount)} is held in escrow. Choose where it goes — this
            moves money and can&apos;t be undone. Recorded in the audit log.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <Textarea
          label="Resolution note (required)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={4}
          maxLength={2000}
          placeholder="Explain the decision."
          helperText={`At least ${MIN_NOTE} characters. ${note.trim().length}/${MIN_NOTE}`}
        />

        <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
          <Button
            variant="cta"
            className="rounded-full"
            disabled={!canResolve}
            onClick={() => resolve("released")}
          >
            {busy ? "Working…" : "Release to seller"}
          </Button>
          <Button
            variant="destructive"
            disabled={!canResolve}
            onClick={() => resolve("refunded")}
          >
            Refund buyer
          </Button>
          <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
