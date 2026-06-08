import { AdminGate } from "@/components/AdminGate";
import { AdminShell } from "@/components/AdminShell";
import { AdminStoreHydrator } from "@/components/AdminStoreHydrator";

/**
 * Authed admin shell layout. AdminGate (client) guards every route under this
 * group — never gate server-side cross-origin (§18). AdminStoreHydrator lives
 * here (not in the root layout) so /admin/auth/me is only called on protected
 * routes — never on /login or the 2FA pages.
 */
export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AdminStoreHydrator />
      <AdminGate>
        <AdminShell>{children}</AdminShell>
      </AdminGate>
    </>
  );
}
