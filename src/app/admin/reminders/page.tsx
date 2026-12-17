import type { Metadata } from "next";
import AdminRemindersPage from "@/lib/pages/admin-reminders";
import { AppRoutes } from "@/lib/core/configs/appRoutes";

export const metadata: Metadata = {
  title: AppRoutes.reminders.name,
};

export default function Page() {
  return <AdminRemindersPage />;
}
