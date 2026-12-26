"use client";
import { ConfigProvider } from "antd";
import type { Locale } from "antd/es/locale";
import React from "react";
import { adminDesignTheme } from "@/lib/core/configs/admin-design";

const validateMessages = {
  // eslint-disable-next-line no-template-curly-in-string
  required: "'${label}' không để trống!",
  // ...
};
const AntProvider = ({
  children,
  locale,
  designTheme = false,
}: {
  children: React.ReactNode;
  locale: Locale;
  designTheme?: boolean;
}) => {
  return (
    <ConfigProvider
      form={{ validateMessages }}
      locale={locale}
      theme={{
        token: {
          // Figma dùng một màu thương hiệu và phông Inter cho mọi trang.
          colorPrimary: adminDesignTheme.colorPrimary,
          colorPrimaryHover: adminDesignTheme.colorPrimaryHover,
          colorPrimaryActive: adminDesignTheme.colorPrimaryActive,
          fontFamily: adminDesignTheme.fontFamily,
          colorError: "#dc3e42",
          colorInfo: adminDesignTheme.colorPrimary,
          colorLink: adminDesignTheme.colorPrimary,
          colorLinkHover: adminDesignTheme.colorPrimaryHover,
          colorLinkActive: adminDesignTheme.colorPrimaryActive,
          // Mọi bộ lọc/ô nhập dùng chung cỡ Figma (40px, bo 10px), kể cả trang chưa làm lại giao diện.
          controlHeight: adminDesignTheme.controlHeight,
          borderRadius: adminDesignTheme.borderRadius,
          ...(designTheme ? adminDesignTheme : {}),
          // 'gitbook-content-font,-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif',
          // fontFamily: '"Be Vietnam Pro", sans-serif',
        },
        components: {
          // Nút trong Figma: chữ 16px, đậm 500.
          Button: { contentFontSize: 16, fontWeight: 500 },
          Segmented: {
            itemSelectedBg: adminDesignTheme.colorPrimary,
            itemSelectedColor: "#ffffff",
            trackBg: "#ffffff",
          },
          // Layout: {
          //   colorBgBody: '#FAFAFA',
          // },
          Drawer: {
            colorBgElevated: "#FFFFFF",
            colorText: "#FFFFFF",
          },
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
};

export default AntProvider;
