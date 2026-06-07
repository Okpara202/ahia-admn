"use client";

import { useEffect } from "react";
import type { Socket } from "socket.io-client";

import { disconnectSocket, getSocket } from "@/lib/socket";
import { useAdminAuthStore } from "@/store/adminAuthStore";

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

    getSocket()
      .then((s) => {
        if (cancelled) return;
        socket = s;
        // Phase 2: s.on("dispute:created", ...), etc.
      })
      .catch(() => {
        // Socket auth can fail on the cross-origin prototype; HTTP still works.
        // Non-fatal in Phase 1 — don't surface a toast.
      });

    return () => {
      cancelled = true;
      void socket;
    };
  }, [isAuthed]);
}
