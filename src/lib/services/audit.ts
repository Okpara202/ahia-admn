import { apiClient } from "@/lib/api";
import type { AuditEntry } from "@/types";

interface ListArgs {
  adminId?: string;
  action?: string;
  targetType?: string;
  targetId?: string;
  from?: string;
  to?: string;
  cursor?: string | null;
  limit?: number;
}

interface ListResult {
  items: AuditEntry[];
  nextCursor: string | null;
}

/** GET /admin/audit. Regular admins are auto-scoped to themselves; super-admins
 *  see everyone and may pass `adminId`. */
export async function listAudit(args: ListArgs = {}): Promise<ListResult> {
  const params: Record<string, string | number> = {};
  if (args.adminId) params.adminId = args.adminId;
  if (args.action) params.action = args.action;
  if (args.targetType) params.targetType = args.targetType;
  if (args.targetId) params.targetId = args.targetId;
  if (args.from) params.from = args.from;
  if (args.to) params.to = args.to;
  if (args.cursor) params.cursor = args.cursor;
  if (args.limit) params.limit = args.limit;
  const { data } = await apiClient().get<ListResult>("/admin/audit", { params });
  return data;
}
