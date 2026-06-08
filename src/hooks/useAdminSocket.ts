"use client";

import { useEffect } from "react";
import type { Socket } from "socket.io-client";

import { disconnectSocket, getSocket } from "@/lib/socket";
import { useAdminAuthStore } from "@/store/adminAuthStore";
import { useDisputeQueueStore } from "@/store/disputeQueueStore";
import { toast } from "@/store/toastStore";

interface DisputeCreatedPayload {
  disputeId: string;
  conversationId: string;
  amount: number;
  reason: string;
}

/**
 * Opens the admin Socket.io connection while signed in, tears it down on
 * sign-out. Mounted by AdminStoreHydrator.
 *
 * On a valid admin connection the backend auto-joins the `admins` room (§9).
 * Phase 1 just establishes the connection — `dispute:created`, `message:new`
 * and the `admin:watch` flow are wired in Phase 2. The `admins`-room toast for
 * new disputes can hook in here once the queue store exists.
 */
export function useAdminSocket() {
  const isAuthed = useAdminAuthStore((s) => s.isAuthed);

  useEffect(() => {
    if (!isAuthed) {
      disconnectSocket();
      return;
    }

    let cancelled = false;
    let socket: Socket | null = null;

    function onDisputeCreated(p: DisputeCreatedPayload) {
      useDisputeQueueStore.getState().bumpOpenCount();
      toast.info("New dispute", p?.reason ? `Reason: ${p.reason}` : undefined);
    }

    getSocket()
      .then((s) => {
        if (cancelled) return;
        socket = s;
        s.on("dispute:created", onDisputeCreated);
      })
      .catch(() => {
        // Socket auth can fail; HTTP still works. Non-fatal — no toast.
      });

    return () => {
      cancelled = true;
      if (!socket) return;
      socket.off("dispute:created", onDisputeCreated);
    };
  }, [isAuthed]);
}
