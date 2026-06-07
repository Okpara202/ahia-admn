import axios, { type AxiosError, type AxiosInstance } from "axios";

import { consumeJustAuthed } from "@/lib/authSignal";
import { useAdminAuthStore } from "@/store/adminAuthStore";

interface ApiErrorBody {
  error?: { code?: string; message?: string; requestId?: string };
}

/**
 * Global 401/403 handler for the admin browser Axios instance (§11).
 *
 * Same cross-origin cookie reality as the user app: on the split-origin
 * prototype (Vercel ↔ Render) the `ahia_admin_session` cookie can drop, and
 * 12-hour DB-backed sessions can be revoked instantly. In both cases a bare
 * "Couldn't do X" toast is misleading — we sign out locally and route the
 * admin somewhere that explains it.
 *
 *   - 401 (session gone / expired) → sign out + /login?next=<currentPath>
 *   - 403 account_suspended        → sign out + /account-suspended?reason&ref
 *
 * Auth pages and the credential-check endpoints handle their own errors inline,
 * so the interceptor stays out of their way.
 */

const PUBLIC_AUTH_PATHS = ["/login", "/2fa-setup", "/2fa-verify"] as const;
const REDIRECT_LOGIN = "/login";
const REDIRECT_SUSPENDED = "/account-suspended";

function shouldSuppressOnPath(pathname: string): boolean {
  if (pathname === REDIRECT_SUSPENDED) return true;
  return PUBLIC_AUTH_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}?`) || pathname.startsWith(`${p}/`)
  );
}

/** Endpoints where a 401/403 means "wrong credentials / suspended at login" —
 *  the form surfaces those itself, no redirect. */
function isCredentialCheckUrl(url: string | undefined): boolean {
  if (!url) return false;
  return (
    url.includes("/admin/auth/login") ||
    url.includes("/admin/auth/2fa/setup") ||
    url.includes("/admin/auth/2fa/verify")
  );
}

export function installAuthInterceptor(instance: AxiosInstance): void {
  instance.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      if (!axios.isAxiosError(error)) return Promise.reject(error);
      const axiosErr = error as AxiosError<ApiErrorBody>;
      const status = axiosErr.response?.status;
      const code = axiosErr.response?.data?.error?.code;

      // 403 account_suspended — backend keeps the cookie valid cryptographically,
      // so we sign out locally to drop the persisted flag, then redirect with the
      // reason + requestId. Suppressed on auth pages (they show it inline).
      if (status === 403 && code === "account_suspended") {
        if (
          typeof window !== "undefined" &&
          shouldSuppressOnPath(window.location.pathname)
        ) {
          return Promise.reject(error);
        }
        useAdminAuthStore.getState().signOut();
        if (typeof window !== "undefined") {
          const body = axiosErr.response?.data?.error;
          const qs = new URLSearchParams();
          if (body?.message) qs.set("reason", body.message);
          if (body?.requestId) qs.set("ref", body.requestId);
          const search = qs.toString();
          window.location.href = `${REDIRECT_SUSPENDED}${search ? `?${search}` : ""}`;
        }
        return new Promise<never>(() => undefined);
      }

      if (status !== 401) return Promise.reject(error);

      // Auth pages + credential endpoints handle their own 401s inline.
      if (
        typeof window !== "undefined" &&
        shouldSuppressOnPath(window.location.pathname)
      ) {
        return Promise.reject(error);
      }
      if (isCredentialCheckUrl(axiosErr.config?.url)) {
        return Promise.reject(error);
      }

      const hadSession = useAdminAuthStore.getState().isAuthed;
      const justAuthed = consumeJustAuthed();

      if (hadSession || justAuthed) {
        useAdminAuthStore.getState().signOut();
        if (typeof window !== "undefined") {
          const path = window.location.pathname;
          const next = path ? `?next=${encodeURIComponent(path)}` : "";
          window.location.href = `${REDIRECT_LOGIN}${next}`;
        }
        // Don't propagate — the redirect happens next tick; a rejection here
        // would flash a misleading toast on the way out.
        return new Promise<never>(() => undefined);
      }

      return Promise.reject(error);
    }
  );
}
