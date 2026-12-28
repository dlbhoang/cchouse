import { AntdRegistry } from "@ant-design/nextjs-registry";
import type { Metadata, Viewport } from "next";
import { SWRConfig } from "swr";
import { Toaster } from "@/components/ui/toaster";
import "@/lib/styles/globals.css";
import AuthProvider from "@/components/layouts/providers/auth-provider";
import { auth } from "@/services/auth/auth";
import ChunkErrorHandler from "@/components/chunk-error-handler";

import ClientErrorReporter from "@/components/client-error-reporter";

const APP_NAME = "cchouse";

export const metadata: Metadata = {
  title: "Phần mềm quản trị - C.C.HOUSE",
  description: "Chào mừng bạn đến với phần mềm quản trị của C.C.HOUSE",
  applicationName: APP_NAME,
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: APP_NAME,
  },
  formatDetection: {
    telephone: false,
  },
  manifest: "/manifest.json",
  icons: {
    shortcut: "/api/brand/logo",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  return (
    <html lang="vi">
      <body>
        <ClientErrorReporter />
        <ChunkErrorHandler />

        {/* Gửi kèm CSS của antd trong HTML server, nếu không tải lại trang sẽ vỡ giao diện tới khi JS chạy xong. */}
        <AntdRegistry>
          {/* Không gọi lại toàn bộ dữ liệu mỗi lần quay về tab; hook cần tươi thì tự bật lại. */}
          <SWRConfig value={{ revalidateOnFocus: false }}>
            <AuthProvider session={session}>
              {children}
              <Toaster expand position="top-center" richColors />
            </AuthProvider>
          </SWRConfig>
        </AntdRegistry>
      </body>
    </html>
  );
}
