import type { Metadata } from "next";
import ApartmentDetail from "@/lib/pages/apartment/detail";

export const metadata: Metadata = { title: "Xem chi tiết dự án" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ApartmentDetail id={Number(id)} />;
}
