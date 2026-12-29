import { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import DashboardPage from "@/lib/pages/dashboard";
import { auth } from "@/services/auth/auth";
import CheckPermission from "@/services/auth/common";

export async function generateMetadata(): Promise<Metadata> {
  return { title: AppRoutes.dashboard.name };
}

export default async function page() {
  const session = await auth();
  // Hai số liệu trên trang này cần quyền "Cấu hình chung" (4).
  if (!CheckPermission(Number(session?.user?.Permission ?? 0), 4)) redirect(AppRoutes.property.url);
  return <DashboardPage />;
}
