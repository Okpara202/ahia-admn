import { UserDetailLoader } from "./_components/UserDetailLoader";

export const metadata = { title: "User — Ahia Admin" };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function UserDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <UserDetailLoader id={id} />;
}
