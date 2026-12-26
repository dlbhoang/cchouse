import FeedDetailPage from "@/lib/pages/feed/detail";
import { notFound } from "next/navigation";

export const metadata = { title: "Chi tiết tin đăng" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) <= 0) notFound();
  return <FeedDetailPage id={Number(id)} />;
}
