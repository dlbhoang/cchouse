import type { Metadata } from "next";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import PropVerifyPage from "@/lib/pages/property-verify";

export const metadata: Metadata = {
  title: AppRoutes.propVerify.name,
};

export default function Page() {
  return <PropVerifyPage />;
}
