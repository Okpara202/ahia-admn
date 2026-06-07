"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { PageLoader } from "@/components/PageLoader";
import { useAdminAuthStore } from "@/store/adminAuthStore";

interface AdminGateProps {
  /** Where to bounce guests. The current pathname is appended as `?next=`. */
  redirectTo?: string;
  children: React.ReactNode;
}

/**
 * Client-side auth gate (§5.2). SSR can't read the backend cookie cross-origin,
 * so gating server-side would bounce signed-in admins to /login. Shows the
 * loader while AdminStoreHydrator reconciles, then renders children (signed in)
 * or redirects (confirmed guest).
 */
export function AdminGate({ redirectTo = "/login", children }: AdminGateProps) {
  const router = useRouter();
  const pathname = usePathname();
  const admin = useAdminAuthStore((s) => s.admin);
  const authReady = useAdminAuthStore((s) => s.authReady);

  useEffect(() => {
    if (!authReady) return;
    if (admin) return;
    const next = pathname ? `?next=${encodeURIComponent(pathname)}` : "";
    router.replace(`${redirectTo}${next}`);
  }, [authReady, admin, pathname, redirectTo, router]);

  if (!admin) {
    return <PageLoader fullScreen={false} />;
  }

  return <>{children}</>;
}
