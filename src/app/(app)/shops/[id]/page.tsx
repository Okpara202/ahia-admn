import { ShopDetailLoader } from "./_components/ShopDetailLoader";

export const metadata = { title: "Shop — Ahia Admin" };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ShopDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <ShopDetailLoader id={id} />;
}
