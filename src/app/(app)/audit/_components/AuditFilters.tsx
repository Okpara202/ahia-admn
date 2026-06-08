"use client";

import { FilterBar, type FilterOption } from "@/components/FilterBar";
import { Typography } from "@/components/Typography";

export interface AuditFilterValue {
  action: string;
  targetType: string;
  adminId: string;
  from: string;
  to: string;
}

const ACTION_OPTIONS: FilterOption[] = [
  { label: "All actions", value: "" },
  { label: "login", value: "login" },
  { label: "login_failed", value: "login_failed" },
  { label: "logout", value: "logout" },
  { label: "change_admin_password", value: "change_admin_password" },
  { label: "read_dispute_messages", value: "read_dispute_messages" },
  { label: "resolve_dispute", value: "resolve_dispute" },
  { label: "auto_resolve_dispute", value: "auto_resolve_dispute" },
  { label: "suspend_user", value: "suspend_user" },
  { label: "restore_user", value: "restore_user" },
  { label: "deactivate_shop", value: "deactivate_shop" },
  { label: "restore_shop", value: "restore_shop" },
  { label: "create_admin", value: "create_admin" },
  { label: "suspend_admin", value: "suspend_admin" },
  { label: "restore_admin", value: "restore_admin" },
  { label: "promote_admin", value: "promote_admin" },
  { label: "demote_admin", value: "demote_admin" },
  { label: "reset_admin_2fa", value: "reset_admin_2fa" },
];

const TARGET_OPTIONS: FilterOption[] = [
  { label: "All targets", value: "" },
  { label: "admin", value: "admin" },
  { label: "dispute", value: "dispute" },
  { label: "user", value: "user" },
  { label: "shop", value: "shop" },
  { label: "auth", value: "auth" },
  { label: "session", value: "session" },
];

function DateField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1">
      <Typography variant="label-sm" className="text-muted-foreground">
        {label}
      </Typography>
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-lg border border-border bg-background px-2.5 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />
    </label>
  );
}

export function AuditFilters({
  value,
  onChange,
  adminOptions,
}: {
  value: AuditFilterValue;
  onChange: (patch: Partial<AuditFilterValue>) => void;
  adminOptions: FilterOption[] | null;
}) {
  const segments = [
    {
      id: "action",
      label: "Action",
      value: value.action,
      options: ACTION_OPTIONS,
      onChange: (v: string) => onChange({ action: v }),
    },
    {
      id: "targetType",
      label: "Target",
      value: value.targetType,
      options: TARGET_OPTIONS,
      onChange: (v: string) => onChange({ targetType: v }),
    },
    ...(adminOptions
      ? [
          {
            id: "adminId",
            label: "By admin",
            value: value.adminId,
            options: adminOptions,
            onChange: (v: string) => onChange({ adminId: v }),
          },
        ]
      : []),
  ];

  return (
    <div className="flex flex-wrap items-end gap-3">
      <FilterBar segments={segments} />
      <DateField label="From" value={value.from} onChange={(v) => onChange({ from: v })} />
      <DateField label="To" value={value.to} onChange={(v) => onChange({ to: v })} />
    </div>
  );
}
