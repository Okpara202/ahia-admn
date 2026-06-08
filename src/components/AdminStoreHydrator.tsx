"use client";

import { useEffect, useRef } from "react";

import { useAdminSocket } from "@/hooks/useAdminSocket";
import { apiClient, isUnauthorized } from "@/lib/api";
import { useAdminAuthStore } from "@/store/adminAuthStore";
import type { AdminUser } from "@/types";

/**
 * Reconciles the admin session against the backend on first mount, then opens
 * the socket. Renders nothing. Mounted once in the root layout.
 *
 * The `ahia_admin_session` cookie — not the persisted `isAuthed` flag — is the
 * source of truth, so we always GET /admin/auth/me on load. Client-only:
 * cross-origin SSR can't see the cookie, so there's no server seed to pass in
 * (unlike the user app's StoreHydrator). The auth flow also calls signIn()
 * directly after 2FA, so the shell works even when the cross-origin cookie
 * can't be read back here.
 */
export function AdminStoreHydrator() {
  const hydratedRef = useRef(false);

  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;

    apiClient()
      .get<{ admin: AdminUser }>("/admin/auth/me")
      .then(({ data }) => {
        useAdminAuthStore.setState({
          admin: data.admin,
          isAuthed: true,
          authReady: true,
        });
      })
      .catch((err) => {
        // The admin may have signed in (via the 2FA flow's signIn()) while this
        // request was still in flight — Render cold-starts can take 30s+. Don't
        // clobber a fresh session with a stale guest 401.
        if (useAdminAuthStore.getState().admin) return;
        // Genuine guest → signOut() clears state + marks ready so gates redirect.
        // Transient (5xx, cold start, network) → just mark ready so gates don't
        // hang on an infinite spinner. The interceptor handles 401-with-session.
        if (isUnauthorized(err)) {
          useAdminAuthStore.getState().signOut();
        } else {
          useAdminAuthStore.setState({ authReady: true });
        }
      });
  }, []);

  useAdminSocket();

  return null;
}
