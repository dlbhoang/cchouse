import { redirect } from "next/navigation";
import ClientRootLayout from "@/components/layouts/client-root-layout";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { auth } from "@/services/auth/auth";

export default async function layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session) {
    redirect(AppRoutes.login.url);
  }

  return <ClientRootLayout session={session}>{children}</ClientRootLayout>;
}
