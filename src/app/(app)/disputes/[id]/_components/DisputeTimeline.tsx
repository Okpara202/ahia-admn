import { Check, Clock, Flag, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Typography } from "@/components/Typography";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import type { DisputeDetail } from "@/types";

interface Step {
  label: string;
  when: string | null;
  icon: LucideIcon;
  done: boolean;
}

/** Compact horizontal progress of the dispute, derived from timestamps + the
 *  conversation (no backend changes needed). */
export function DisputeTimeline({ detail }: { detail: DisputeDetail }) {
  const { dispute, messages } = detail;
  const joined = messages.find(
    (m) =>
      m.senderType === "admin" ||
      (m.type === "system" && (m.content ?? "").toLowerCase().includes("joined"))
  );
  const resolved = dispute.status === "resolved";

  const steps: Step[] = [
    { label: "Raised", when: dispute.raisedAt, icon: Flag, done: true },
    {
      label: "Ahia Support joined",
      when: joined?.createdAt ?? null,
      icon: ShieldCheck,
      done: !!joined,
    },
    {
      label: resolved ? "Resolved" : "Awaiting decision",
      when: dispute.resolvedAt,
      icon: resolved ? Check : Clock,
      done: resolved,
    },
  ];

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-border bg-card px-4 py-3">
      {steps.map((s, i) => {
        const Icon = s.icon;
        return (
          <div key={s.label} className="flex items-center gap-2">
            <span
              className={cn(
                "grid size-7 place-items-center rounded-full",
                s.done
                  ? "bg-success/15 text-success"
                  : "bg-muted text-muted-foreground"
              )}
            >
              <Icon className="size-3.5" />
            </span>
            <div className="flex flex-col">
              <Typography variant="label-sm">{s.label}</Typography>
              <Typography variant="caption" className="text-muted-foreground">
                {s.when ? formatDate(s.when) : "—"}
              </Typography>
            </div>
            {i < steps.length - 1 && (
              <span aria-hidden className="ml-4 hidden h-px w-8 bg-border sm:block" />
            )}
          </div>
        );
      })}
    </div>
  );
}
