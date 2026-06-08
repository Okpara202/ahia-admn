"use client";

import { ShieldAlert } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { useAdminAuthStore } from "@/store/adminAuthStore";

/**
 * Renders children only for super-admins. AdminGate has already loaded the
 * admin by the time this mounts, so role is available. Backend enforces the
 * 403 regardless — this is the better UX (no permission error).
 */
export function SuperAdminGate({ children }: { children: React.ReactNode }) {
  const role = useAdminAuthStore((s) => s.admin?.role);

  if (role !== "super_admin") {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Super-admins only"
        description="Admin management is restricted to super-admins."
      />
    );
  }

  return <>{children}</>;
}
