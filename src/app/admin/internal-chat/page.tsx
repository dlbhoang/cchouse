import type { Metadata } from "next";
import InternalChatPage from "@/lib/pages/internal-chat";
import { AppRoutes } from "@/lib/core/configs/appRoutes";

export const metadata: Metadata = {
  title: AppRoutes.internalChat.name,
};

export default function Page() {
  return <InternalChatPage />;
}
