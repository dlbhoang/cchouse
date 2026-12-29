"use client";

import { Card, Tabs } from "antd";
import { useSession } from "next-auth/react";
import { appConst } from "@/lib/core/configs/appConst";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import TitlePage from "@/lib/core/layout/components/TitlePage";
import DueTab from "./due-tab";
import { ConfigTab, LogsTab, PendingTab, StaffTab } from "./manager-tabs";

export default function PropVerifyPage() {
  const { data: session } = useSession();
  // Chỉ để ẩn tab; API tự kiểm tra quyền.
  const isManager = appConst.MANAGER_ROLES.includes(session?.user?.RoleId ?? 0);

  return (
    <Card>
      <TitlePage title={AppRoutes.propVerify.name} />
      <Tabs
        destroyOnHidden
        items={[
          { key: "due", label: "Cần gọi lại", children: <DueTab /> },
          ...(isManager
            ? [
                { key: "staff", label: "Theo dõi", children: <StaffTab /> },
                { key: "pending", label: "Chờ kiểm tra", children: <PendingTab /> },
                { key: "logs", label: "Lịch sử gọi", children: <LogsTab /> },
                { key: "config", label: "Cấu hình", children: <ConfigTab /> },
              ]
            : []),
        ]}
      />
    </Card>
  );
}
