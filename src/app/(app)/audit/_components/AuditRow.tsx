"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

import { Typography } from "@/components/Typography";
import { formatDate } from "@/lib/format";
import type { AuditEntry } from "@/types";

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <Typography variant="label-sm" className="text-muted-foreground">
        {label}
      </Typography>
      <Typography variant="body-sm" className="break-words">
        {value}
      </Typography>
    </div>
  );
}

export function AuditRow({ entry }: { entry: AuditEntry }) {
  const [open, setOpen] = useState(false);
  const hasMeta = entry.metadata && Object.keys(entry.metadata).length > 0;
  const hasDetail = !!(entry.reason || entry.targetId || entry.ipAddress || hasMeta);

  return (
    <div className="rounded-xl border border-border">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 p-3 text-left transition-colors hover:bg-muted/40"
      >
        {open ? (
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <Typography variant="label-md">
              {entry.action.replace(/_/g, " ")}
            </Typography>
            <span className="rounded-full bg-muted px-1.5">
              <Typography variant="label-sm" className="text-muted-foreground">
                {entry.targetType}
              </Typography>
            </span>
          </div>
          <Typography variant="caption" className="text-muted-foreground">
            {entry.actor} • {formatDate(entry.createdAt)}
          </Typography>
        </div>
      </button>

      {open && hasDetail && (
        <div className="flex flex-col gap-2 border-t border-border p-3">
          {entry.reason && <Field label="Reason" value={entry.reason} />}
          {entry.targetId && (
            <Field label="Target" value={`${entry.targetType}: ${entry.targetId}`} />
          )}
          {entry.ipAddress && <Field label="IP" value={entry.ipAddress} />}
          {hasMeta && (
            <div className="flex flex-col gap-1">
              <Typography variant="label-sm" className="text-muted-foreground">
                Metadata
              </Typography>
              <pre className="overflow-x-auto rounded-lg bg-muted p-2 text-xs">
                {JSON.stringify(entry.metadata, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
