import type { Metadata } from "next";

import { AppRoutes } from "@/lib/core/configs/appRoutes";
import EmployeeActivityPage from "@/lib/pages/employee-activity";

export const metadata: Metadata = {
  title: AppRoutes.employeeActivity.name,
};

export default function Page() {
  return <EmployeeActivityPage />;
}
