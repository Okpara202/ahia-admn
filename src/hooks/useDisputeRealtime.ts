"use client";

import { useEffect } from "react";
import type { Socket } from "socket.io-client";

import { getSocket } from "@/lib/socket";
import type { Message } from "@/types";

interface MessageNewPayload {
  conversationId: string;
  message: Message;
}

/**
 * Live three-way chat for the dispute detail page (§9). Emits `admin:watch` on
 * mount so the backend joins this admin's socket to the conversation room (a
 * silent no-op unless an open/reviewing dispute exists), subscribes to
 * `message:new`, and emits `admin:unwatch` on unmount.
 *
 * `upsertMessage` MUST dedupe by id — the admin's own posted message arrives
 * twice (HTTP POST response + socket echo). Keep it referentially stable
 * (useCallback) so this effect doesn't re-subscribe on every render.
 */
export function useDisputeRealtime(
  conversationId: string | null,
  upsertMessage: (message: Message) => void
) {
  useEffect(() => {
    if (!conversationId) return;
    let cancelled = false;
    let socket: Socket | null = null;

    function onMessageNew(payload: MessageNewPayload) {
      if (!payload?.message) return;
      if (payload.conversationId !== conversationId) return;
      upsertMessage(payload.message);
    }

    getSocket()
      .then((s) => {
        if (cancelled) return;
        socket = s;
        s.emit("admin:watch", { conversationId });
        s.on("message:new", onMessageNew);
      })
      .catch(() => {
        // Socket may fail to connect; the HTTP flow (POST + manual refetch)
        // still works. Non-fatal.
      });

    return () => {
      cancelled = true;
      if (!socket) return;
      socket.off("message:new", onMessageNew);
      socket.emit("admin:unwatch", { conversationId });
    };
  }, [conversationId, upsertMessage]);
}
