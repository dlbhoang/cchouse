"use client";

import dynamic from "next/dynamic";
import type { Session } from "next-auth";
import type { ReactNode } from "react";

const RootLayout = dynamic(() => import("@/components/layouts"), {
  ssr: false,
  loading: () => null,
});

export default function ClientRootLayout({
  children,
  session,
}: {
  children: ReactNode;
  session: Session;
}) {
  return <RootLayout session={session}>{children}</RootLayout>;
}
