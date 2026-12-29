import type { Metadata } from "next";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import PropComparePage from "@/lib/pages/property/prop-compare";

export const metadata: Metadata = { title: AppRoutes.unitCompare.name };

export default function Page() {
  return <PropComparePage isUnit />;
}
