import type { Metadata } from "next";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import PlanningRequestPage from "@/lib/pages/dashboard/planning-request";

export const metadata: Metadata = { title: AppRoutes.planningRequest.name };

export default function Page() {
  return <PlanningRequestPage />;
}
