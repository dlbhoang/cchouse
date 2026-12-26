import { Metadata } from "next";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import AmenityPage from "@/lib/pages/config/amenity";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: AppRoutes.amenity.name,
  };
}

export default function Page() {
  return <AmenityPage />;
}
