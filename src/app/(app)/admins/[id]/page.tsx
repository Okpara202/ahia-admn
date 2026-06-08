import { AdminDetailLoader } from "./_components/AdminDetailLoader";

export const metadata = { title: "Admin — Ahia Admin" };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <AdminDetailLoader id={id} />;
}
