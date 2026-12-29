import type { Metadata } from "next";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import ApartmentPage from "@/lib/pages/apartment";

export const metadata: Metadata = { title: AppRoutes.apartment.name };

export default function Page() {
  return <ApartmentPage />;
}
