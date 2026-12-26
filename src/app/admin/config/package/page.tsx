import { Metadata } from "next";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import PackagePage from "@/lib/pages/config/package";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: AppRoutes.package.name,
  };
}

export default function Page() {
  return <PackagePage />;
}
