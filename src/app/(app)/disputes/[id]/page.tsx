import { DisputeDetailLoader } from "./_components/DisputeDetailLoader";

export const metadata = { title: "Dispute — Ahia Admin" };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function DisputeDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <DisputeDetailLoader id={id} />;
}
