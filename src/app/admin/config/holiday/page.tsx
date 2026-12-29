import { Metadata } from "next";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import HolidayPage from "@/lib/pages/config/holiday";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: AppRoutes.holiday.name,
  };
}

export default function Page() {
  return <HolidayPage />;
}
