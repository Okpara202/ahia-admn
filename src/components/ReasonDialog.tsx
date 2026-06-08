"use client";

import { useState } from "react";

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

interface ReasonDialogProps {
  trigger: React.ReactNode;
  title: string;
  description?: string;
  confirmLabel: string;
  destructive?: boolean;
  minReason?: number;
  placeholder?: string;
  /** Should throw to keep the dialog open on failure (the caller surfaces the
   *  error toast). Resolves → dialog closes. */
  onConfirm: (reason: string) => Promise<void>;
}

/**
 * Confirm dialog with a required free-text reason (§12.3). Reused by user
 * suspend/restore and shop deactivate/restore — every audited action needs a
 * reason.
 */
export function ReasonDialog({
  trigger,
  title,
  description,
  confirmLabel,
  destructive,
  minReason = 20,
  placeholder,
  onConfirm,
}: ReasonDialogProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const canConfirm = reason.trim().length >= minReason && !busy;

  async function confirm() {
    setBusy(true);
    try {
      await onConfirm(reason.trim());
      setOpen(false);
      setReason("");
    } catch {
      // Caller toasted the error — keep the dialog open for a retry.
    } finally {
      setBusy(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && (
            <AlertDialogDescription>{description}</AlertDialogDescription>
          )}
        </AlertDialogHeader>
        <Textarea
          label={`Reason (required, min ${minReason} chars)`}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={4}
          maxLength={2000}
          placeholder={placeholder}
          helperText={`${reason.trim().length}/${minReason} · recorded in the audit log`}
        />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
          <Button
            variant={destructive ? "destructive" : "cta"}
            className={destructive ? undefined : "rounded-full"}
            disabled={!canConfirm}
            onClick={confirm}
          >
            {busy ? "Working…" : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
