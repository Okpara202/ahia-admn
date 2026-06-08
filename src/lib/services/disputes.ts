import { apiClient } from "@/lib/api";
import type {
  DisputeDetail,
  DisputeDetailDispute,
  DisputeQueueItem,
  Message,
  ResolveVerb,
} from "@/types";

export type DisputeStatusFilter = "open" | "reviewing" | "resolved" | "all";
export type DisputeSort = "oldest" | "newest" | "amount_desc" | "amount_asc";

interface ListArgs {
  cursor?: string | null;
  limit?: number;
  status?: DisputeStatusFilter;
  sort?: DisputeSort;
}

interface ListResult {
  items: DisputeQueueItem[];
  nextCursor: string | null;
}

/** GET /admin/disputes — paginated queue. */
export async function listDisputes(args: ListArgs = {}): Promise<ListResult> {
  const params: Record<string, string | number> = {};
  if (args.cursor) params.cursor = args.cursor;
  if (args.limit) params.limit = args.limit;
  if (args.status) params.status = args.status;
  if (args.sort) params.sort = args.sort;
  const { data } = await apiClient().get<ListResult>("/admin/disputes", {
    params,
  });
  return data;
}

/** GET /admin/disputes/:id — full detail + scoped chat history. Writes a
 *  read_dispute_messages audit entry server-side. */
export async function getDispute(id: string): Promise<DisputeDetail> {
  const { data } = await apiClient().get<DisputeDetail>(
    `/admin/disputes/${id}`
  );
  return data;
}

interface PostMessageArgs {
  content?: string;
  imageFile?: File;
  /** Voice note. Field names match the user app's voice pipeline
   *  (`audio_file` + `durationMs`); backend must confirm the admin endpoint
   *  accepts them — see backend.md. */
  voiceFile?: File;
  voiceDurationMs?: number;
}

/** POST /admin/disputes/:id/messages (multipart) — post into the buyer-seller
 *  chat as "Ahia Support". Returns the created message (the system "joined"
 *  message, if injected, arrives via the socket). */
export async function postDisputeMessage(
  id: string,
  { content, imageFile, voiceFile, voiceDurationMs }: PostMessageArgs
): Promise<Message> {
  const form = new FormData();
  if (content) form.append("content", content);
  if (imageFile) form.append("image_file", imageFile);
  if (voiceFile) {
    form.append("audio_file", voiceFile);
    form.append("durationMs", String(voiceDurationMs ?? 0));
  }
  const { data } = await apiClient().post<{ message: Message }>(
    `/admin/disputes/${id}/messages`,
    form
  );
  return data.message;
}

/** POST /admin/disputes/:id/resolve — refund the buyer or release to seller. */
export async function resolveDispute(
  id: string,
  resolution: ResolveVerb,
  note: string
): Promise<DisputeDetailDispute> {
  const { data } = await apiClient().post<{ dispute: DisputeDetailDispute }>(
    `/admin/disputes/${id}/resolve`,
    { resolution, note }
  );
  return data.dispute;
}
