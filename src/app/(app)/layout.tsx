import { AdminGate } from "@/components/AdminGate";
import { AdminShell } from "@/components/AdminShell";

/**
 * Authed admin shell layout. AdminGate (client) guards every route under this
 * group — never gate server-side cross-origin (§18).
 */
export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminGate>
      <AdminShell>{children}</AdminShell>
    </AdminGate>
  );
}
