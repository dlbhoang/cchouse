'use client';
import { Button, Card, Popconfirm, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { signOut, useSession } from 'next-auth/react';
import { useState } from 'react';

import { AppRoutes } from '@/lib/core/configs/appRoutes';
import TitlePage from '@/lib/core/layout/components/TitlePage';
import { FormatDateTime } from '@/lib/core/utils/myFormat';
import adminSessionApi, {
  type IAdminSession,
} from '@/services/api/adminSessionApi';

const deviceLabels: Record<number, { color: string; text: string }> = {
  1: { color: 'blue', text: 'Điện thoại' },
  2: { color: 'green', text: 'Máy tính' },
};

const AdminSessionsPage = () => {
  const { data: session } = useSession();
  const [busy, setBusy] = useState(false);
  const { data, isLoading, mutate } = adminSessionApi.useSessions();
  const sessions = data?.data ?? [];

  const logout = async (userId: number) => {
    setBusy(true);
    try {
      await adminSessionApi.logout(userId);
      if (userId === session?.user?.Id) {
        await signOut({ callbackUrl: AppRoutes.login.url });
        return;
      }
      await mutate();
    } finally {
      setBusy(false);
    }
  };

  const logoutAll = async () => {
    setBusy(true);
    try {
      await adminSessionApi.logoutAll();
      await signOut({ callbackUrl: AppRoutes.login.url });
    } finally {
      setBusy(false);
    }
  };

  const columns: ColumnsType<IAdminSession> = [
    {
      title: 'Nhân sự',
      dataIndex: 'Name',
      render: (_, x) => (
        <div>
          <Typography.Text strong>{x.Name}</Typography.Text>
          <div className="text-xs text-gray-500">
            {[x.Code, x.Email].filter(Boolean).join(' · ')}
          </div>
        </div>
      ),
    },
    { title: 'Chức vụ', dataIndex: 'RoleName', width: 180 },
    {
      title: 'Thiết bị',
      dataIndex: 'DeviceType',
      width: 130,
      render: (value: number) => (
        <Tag color={deviceLabels[value]?.color}>
          {deviceLabels[value]?.text ?? 'Không rõ'}
        </Tag>
      ),
    },
    {
      title: 'Đăng nhập lúc',
      dataIndex: 'LoginAt',
      width: 170,
      render: (value: string) => FormatDateTime(value),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 120,
      render: (_, x) => (
        <Popconfirm
          title="Đăng xuất tài khoản này?"
          okText="Đăng xuất"
          cancelText="Hủy"
          onConfirm={() => logout(x.UserId)}
        >
          <Button size="small" danger loading={busy}>
            Đăng xuất
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <>
      <TitlePage title={AppRoutes.sessions.name} />
      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <Typography.Text type="secondary">
            {sessions.length} tài khoản đang đăng nhập
          </Typography.Text>
          <Popconfirm
            title="Đăng xuất toàn bộ tài khoản đang đăng nhập?"
            description="Tất cả nhân sự, kể cả bạn, sẽ phải đăng nhập lại."
            okText="Đăng xuất tất cả"
            cancelText="Hủy"
            onConfirm={logoutAll}
          >
            <Button danger loading={busy} disabled={!sessions.length}>
              Đăng xuất tất cả
            </Button>
          </Popconfirm>
        </div>
        <Table<IAdminSession>
          rowKey="UserId"
          loading={isLoading}
          dataSource={sessions}
          pagination={false}
          scroll={{ x: 760 }}
          columns={columns}
        />
      </Card>
    </>
  );
};

export default AdminSessionsPage;
