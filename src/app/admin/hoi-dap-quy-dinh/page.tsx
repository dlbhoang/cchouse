import { Metadata } from "next";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import RuleChat from "./rule-chat";

export async function generateMetadata(): Promise<Metadata> {
  return { title: AppRoutes.hoiDapQuyDinh.name };
}

export default function Page() {
  return <RuleChat />;
}
