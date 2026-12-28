import type { Metadata } from "next";
import EditApartmentPage from "@/lib/pages/apartment/edit";

export const metadata: Metadata = { title: "Chỉnh sửa dự án" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditApartmentPage id={Number(id)} />;
}
