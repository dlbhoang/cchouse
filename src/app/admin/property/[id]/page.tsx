import { notFound } from "next/navigation";
import PropertyDetailPage from "@/lib/pages/property/prop-detail/detail-page";

type Props = { params: Promise<{ id: string }> };

export default async function Page({ params }: Props) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id <= 0) notFound();
  return <PropertyDetailPage id={id} />;
}
