import { apiClient } from "@/lib/api";
import type { AdminUserDetail, AdminUserListItem } from "@/types";

export type UserStatusFilter = "active" | "suspended" | "all";

interface ListArgs {
  q?: string;
  status?: UserStatusFilter;
  cursor?: string | null;
  limit?: number;
}

interface ListResult {
  items: AdminUserListItem[];
  nextCursor: string | null;
}

/** GET /admin/users — search + paginated. */
export async function listUsers(args: ListArgs = {}): Promise<ListResult> {
  const params: Record<string, string | number> = {};
  if (args.q) params.q = args.q;
  if (args.status) params.status = args.status;
  if (args.cursor) params.cursor = args.cursor;
  if (args.limit) params.limit = args.limit;
  const { data } = await apiClient().get<ListResult>("/admin/users", { params });
  return data;
}

/** GET /admin/users/:id → `{ user }`. */
export async function getUser(id: string): Promise<AdminUserDetail> {
  const { data } = await apiClient().get<{ user: AdminUserDetail }>(
    `/admin/users/${id}`
  );
  return data.user;
}

/** POST /admin/users/:id/suspend — reason ≥20 chars. Cascades to their shops. */
export async function suspendUser(id: string, reason: string): Promise<void> {
  await apiClient().post(`/admin/users/${id}/suspend`, { reason });
}

/** POST /admin/users/:id/restore. */
export async function restoreUser(id: string, reason: string): Promise<void> {
  await apiClient().post(`/admin/users/${id}/restore`, { reason });
}
