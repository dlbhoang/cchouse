import { Metadata } from "next";
import AreaManagerPage from "@/lib/pages/config/area-manager";
import { AppRoutes } from "@/lib/core/configs/appRoutes";

export async function generateMetadata(): Promise<Metadata> {
  return { title: AppRoutes.areaManager.name };
}

export default function Page() {
  return <AreaManagerPage />;
}
