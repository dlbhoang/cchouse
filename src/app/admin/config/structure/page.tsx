import { Metadata } from "next";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import StructurePage from "@/lib/pages/config/structure";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: AppRoutes.structure.name,
  };
}

export default function Page() {
  return <StructurePage />;
}
