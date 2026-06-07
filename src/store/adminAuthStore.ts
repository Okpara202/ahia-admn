import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { AdminUser } from "@/types";

interface AdminAuthState {
  /** Server-seeded admin profile (name, role) shown in the shell. Populated by
   *  AdminStoreHydrator on mount, or directly by the auth flow on sign-in.
   *  Null for guests / before reconcile. */
  admin: AdminUser | null;
  /** True once the admin has completed login + 2FA. Persisted so reloads don't
   *  bounce them straight to /login during the cross-origin reconcile window. */
  isAuthed: boolean;
  /** True once AdminStoreHydrator has settled against /admin/auth/me. AdminGate
   *  waits for this before redirecting. Not persisted — it's per-page-load. */
  authReady: boolean;
  setAdmin: (admin: AdminUser | null) => void;
  signIn: (admin: AdminUser) => void;
  signOut: () => void;
}

/**
 * Admin identity store. Mirrors the user app's authStore but for the separate
 * `admin_users` identity — never conflate the two (§18). Different persist key,
 * different cookie, different backend namespace.
 */
export const useAdminAuthStore = create<AdminAuthState>()(
  persist(
    (set) => ({
      admin: null,
      isAuthed: false,
      authReady: false,
      setAdmin: (admin) => set({ admin }),
      signIn: (admin) => set({ admin, isAuthed: true, authReady: true }),
      signOut: () => set({ admin: null, isAuthed: false, authReady: true }),
    }),
    {
      name: "ahia-admin-auth",
      // Only the flag survives reloads — the admin record is re-seeded via
      // /admin/auth/me. Never persist the full profile (staleness + security).
      partialize: (s) => ({ isAuthed: s.isAuthed }),
    }
  )
);
