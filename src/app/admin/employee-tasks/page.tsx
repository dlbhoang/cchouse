import type { Metadata } from "next";
import EmployeeTasksPage from "@/lib/pages/employee-tasks";

export const metadata: Metadata = {
  title: "Giao việc & KPI",
};

export default function Page() {
  return <EmployeeTasksPage />;
}
