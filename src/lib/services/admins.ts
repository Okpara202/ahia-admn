import { apiClient } from "@/lib/api";
import type { AdminDetail, AdminListItem, AdminRole } from "@/types";

export type AdminRoleFilter = "admin" | "super_admin" | "all";
export type AdminStatusFilter = "active" | "suspended" | "all";

interface ListArgs {
  q?: string;
  role?: AdminRoleFilter;
  status?: AdminStatusFilter;
  cursor?: string | null;
  limit?: number;
}

interface ListResult {
  items: AdminListItem[];
  nextCursor: string | null;
}

/** ⭐ GET /admin/admins (super-admin only). */
export async function listAdmins(args: ListArgs = {}): Promise<ListResult> {
  const params: Record<string, string | number> = {};
  if (args.q) params.q = args.q;
  if (args.role) params.role = args.role;
  if (args.status) params.status = args.status;
  if (args.cursor) params.cursor = args.cursor;
  if (args.limit) params.limit = args.limit;
  const { data } = await apiClient().get<ListResult>("/admin/admins", { params });
  return data;
}

/** ⭐ GET /admin/admins/:id. */
export async function getAdmin(id: string): Promise<AdminDetail> {
  const { data } = await apiClient().get<{ admin: AdminDetail }>(
    `/admin/admins/${id}`
  );
  return data.admin;
}

interface InviteArgs {
  email: string;
  name: string;
  role: AdminRole;
  initialPassword: string;
}

/** ⭐ POST /admin/admins — invite a new admin. */
export async function createAdmin(args: InviteArgs): Promise<void> {
  await apiClient().post("/admin/admins", args);
}

/** ⭐ POST /admin/admins/:id/suspend. */
export async function suspendAdmin(id: string, reason: string): Promise<void> {
  await apiClient().post(`/admin/admins/${id}/suspend`, { reason });
}

/** ⭐ POST /admin/admins/:id/restore. */
export async function restoreAdmin(id: string, reason: string): Promise<void> {
  await apiClient().post(`/admin/admins/${id}/restore`, { reason });
}

/** ⭐ POST /admin/admins/:id/role — promote/demote. */
export async function changeAdminRole(
  id: string,
  role: AdminRole,
  reason: string
): Promise<void> {
  await apiClient().post(`/admin/admins/${id}/role`, { role, reason });
}

/** ⭐ POST /admin/admins/:id/reset-2fa. */
export async function resetAdmin2fa(id: string, reason: string): Promise<void> {
  await apiClient().post(`/admin/admins/${id}/reset-2fa`, { reason });
}
