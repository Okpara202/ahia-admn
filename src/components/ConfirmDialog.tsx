"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

interface ConfirmDialogProps {
  /** The element that opens the dialog (a Button). */
  trigger: React.ReactNode;
  title: string;
  description?: string;
  /** Extra content between description and footer — e.g. a note preview. */
  children?: React.ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  /** Style the confirm action as destructive (red). */
  destructive?: boolean;
  /** Disable the confirm action (e.g. validation not met). */
  confirmDisabled?: boolean;
}

/**
 * Destructive-action confirm wrapper (§12.3). Wraps shadcn AlertDialog with a
 * consistent shape. Callers pass the trigger button and the confirm handler;
 * required reason/note inputs go in `children`.
 */
export function ConfirmDialog({
  trigger,
  title,
  description,
  children,
  confirmLabel,
  onConfirm,
  destructive,
  confirmDisabled,
}: ConfirmDialogProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && (
            <AlertDialogDescription>{description}</AlertDialogDescription>
          )}
        </AlertDialogHeader>
        {children}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={confirmDisabled}
            className={cn(
              destructive &&
                "bg-destructive text-destructive-foreground hover:bg-destructive/90"
            )}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
