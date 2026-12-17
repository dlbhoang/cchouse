"use client";
import { Button, Card, DatePicker, Flex, Table, Typography } from "antd";
import dayjs from "dayjs";
import Link from "next/link";
import { useState } from "react";

import { AppRoutes } from "@/lib/core/configs/appRoutes";
import TitlePage from "@/lib/core/layout/components/TitlePage";
import auditLogApi from "@/services/api/auditLog/auditLogApi";

import { describeAction } from "./labels";

const time = (value: string) => dayjs(value).format("HH:mm:ss");

const EmployeeActivityPage = () => {
  const [day, setDay] = useState(dayjs);
  const [user, setUser] = useState<{ id: number; name: string }>();
  const [pageIndex, setPageIndex] = useState(1);
  const date = day.format("YYYY-MM-DD");
  const summary = auditLogApi.useSummary(date);
  const logs = auditLogApi.useGet({ date, userAdminId: user?.id, pageIndex, pageSize: 50 });

  const pick = (next?: { id: number; name: string }) => {
    setUser(next);
    setPageIndex(1);
  };

  return (
    <Card>
      <TitlePage title={AppRoutes.employeeActivity.name} />
      <Flex vertical gap={16}>
        <Flex gap={12} align="center" wrap>
          <DatePicker
            aria-label="Ngày"
            value={day}
            format="DD/MM/YYYY"
            allowClear={false}
            onChange={(value) => {
              setDay(value);
              pick();
            }}
          />
          <Typography.Text type="secondary">
            Ghi thêm, sửa, xóa và xem chi tiết BĐS. Không ghi đăng nhập.
          </Typography.Text>
        </Flex>

        <Table
          rowKey="UserAdminId"
          size="small"
          loading={summary.isLoading}
          dataSource={summary.data?.data ?? []}
          pagination={false}
          scroll={{ x: true }}
          locale={{ emptyText: "Chưa có thao tác nào trong ngày" }}
          columns={[
            {
              title: "Nhân viên",
              dataIndex: "UserName",
              render: (name: string, row) => (
                <Button type="link" onClick={() => pick({ id: row.UserAdminId, name })}>
                  {name}
                </Button>
              ),
            },
            { title: "Số thao tác", dataIndex: "Total" },
            { title: "Bắt đầu", dataIndex: "First", render: time },
            { title: "Gần nhất", dataIndex: "Last", render: time },
          ]}
        />

        <Flex gap={8} align="center">
          <Typography.Title level={5} style={{ margin: 0 }}>
            Chi tiết{user ? `: ${user.name}` : ""}
          </Typography.Title>
          {user && <Button onClick={() => pick()}>Xem tất cả</Button>}
        </Flex>
        <Table
          rowKey="Id"
          size="small"
          loading={logs.isLoading}
          dataSource={logs.data?.data ?? []}
          scroll={{ x: true }}
          pagination={{
            current: pageIndex,
            pageSize: 50,
            total: logs.data?.totalRow ?? 0,
            onChange: setPageIndex,
            showSizeChanger: false,
          }}
          columns={[
            { title: "Giờ", dataIndex: "ActionDate", render: time },
            { title: "Nhân viên", dataIndex: "UserName" },
            { title: "Việc đã làm", render: (_, row) => describeAction(row) },
            {
              title: "Mã",
              dataIndex: "TargetId",
              // BĐS đã xóa thì không còn trang để mở.
              render: (id: number | undefined, row) =>
                id && row.Controller === "Property" && row.Method !== "DELETE" ? (
                  <Link href={`${AppRoutes.property.url}/${id}?returnTo=${AppRoutes.employeeActivity.url}`} style={{ textDecoration: "underline" }}>
                    {id}
                  </Link>
                ) : (
                  id
                ),
            },
          ]}
        />
      </Flex>
    </Card>
  );
};

export default EmployeeActivityPage;
