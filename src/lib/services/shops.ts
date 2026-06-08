import { apiClient } from "@/lib/api";
import type { ShopDetail, ShopListItem } from "@/types";

export type ShopStatusFilter = "active" | "deactivated" | "demolished" | "all";

interface ListArgs {
  q?: string;
  status?: ShopStatusFilter;
  cursor?: string | null;
  limit?: number;
}

interface ListResult {
  items: ShopListItem[];
  nextCursor: string | null;
}

/** GET /admin/shops — search (handle + name) + paginated. */
export async function listShops(args: ListArgs = {}): Promise<ListResult> {
  const params: Record<string, string | number> = {};
  if (args.q) params.q = args.q;
  if (args.status) params.status = args.status;
  if (args.cursor) params.cursor = args.cursor;
  if (args.limit) params.limit = args.limit;
  const { data } = await apiClient().get<ListResult>("/admin/shops", { params });
  return data;
}

/** GET /admin/shops/:id → `{ shop }`. */
export async function getShop(id: string): Promise<ShopDetail> {
  const { data } = await apiClient().get<{ shop: ShopDetail }>(
    `/admin/shops/${id}`
  );
  return data.shop;
}

/** POST /admin/shops/:id/deactivate. */
export async function deactivateShop(id: string, reason: string): Promise<void> {
  await apiClient().post(`/admin/shops/${id}/deactivate`, { reason });
}

/** POST /admin/shops/:id/restore. */
export async function restoreShop(id: string, reason: string): Promise<void> {
  await apiClient().post(`/admin/shops/${id}/restore`, { reason });
}
