import { SuperAdminGate } from "@/components/SuperAdminGate";

export default function AdminsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SuperAdminGate>{children}</SuperAdminGate>;
}
