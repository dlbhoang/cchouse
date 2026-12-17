import { Metadata } from "next";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import DepartmentPage from "@/lib/pages/config/department";

export async function generateMetadata(): Promise<Metadata> {
  return { title: AppRoutes.department.name };
}

export default function Page() {
  return <DepartmentPage />;
}
