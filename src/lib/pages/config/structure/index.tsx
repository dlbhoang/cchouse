"use client";
import { Button, Card, Form, Input, Modal, Popconfirm, Space, Table } from "antd";
import { Plus, SquarePen, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import type { InputRef } from "antd";

import { AppRoutes } from "@/lib/core/configs/appRoutes";
import TitlePage from "@/lib/core/layout/components/TitlePage";
import { useAdminContext } from "@/lib/stored";
import structureApi, { type IStructure } from "@/services/api/property/structureApi";

// Danh mục Kết cấu (sân thượng, lửng...) dùng trên form bất động sản và tin đăng.
const StructurePage = () => {
  const { data, isValidating, mutate } = structureApi.useGet();
  const { init } = useAdminContext();
  const [editing, setEditing] = useState<IStructure | null | undefined>(); // undefined = đóng, null = thêm mới
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<InputRef>(null);

  // Tải lại danh sách để chọn trên form ngay trong phiên này.
  const refresh = async () => {
    await mutate();
    await init({ force: true });
  };

  const open = (item: IStructure | null) => setEditing(item);

  const onFinish = async ({ Name }: { Name: string }) => {
    setSaving(true);
    try {
      if (editing) await structureApi.update(editing.Id, Name.trim());
      else await structureApi.add(Name.trim());
      setEditing(undefined);
      await refresh();
    } catch {
      // Lỗi (VD trùng tên) đã được axios interceptor báo; giữ hộp thoại mở để sửa.
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <Space className="mb-3 w-full justify-between">
        <TitlePage title={AppRoutes.structure.name} />
        <Button type="primary" icon={<Plus size={16} />} onClick={() => open(null)}>
          Thêm kết cấu
        </Button>
      </Space>

      <Table<IStructure>
        rowKey="Id"
        loading={isValidating}
        dataSource={data?.data ?? []}
        pagination={false}
        columns={[
          { title: "Tên kết cấu", dataIndex: "Name" },
          {
            title: "Thao tác",
            key: "action",
            width: 110,
            align: "center",
            render: (_, record) => (
              <Space>
                <Button type="text" aria-label="Sửa kết cấu" icon={<SquarePen size={18} />} onClick={() => open(record)} />
                <Popconfirm
                  title="Ẩn kết cấu"
                  description={<>Ẩn <strong>“{record.Name}”</strong> khỏi form? BĐS đã chọn vẫn hiển thị đúng.</>}
                  okText="Ẩn"
                  cancelText="Hủy"
                  okButtonProps={{ danger: true }}
                  onConfirm={async () => {
                    await structureApi.delete(record.Id);
                    await refresh();
                  }}
                >
                  <Button type="text" danger aria-label="Ẩn kết cấu" icon={<Trash2 size={18} />} />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        open={editing !== undefined}
        title={editing ? "Sửa kết cấu" : "Thêm kết cấu"}
        okText={editing ? "Cập nhật" : "Thêm"}
        cancelText="Hủy bỏ"
        confirmLoading={saving}
        okButtonProps={{ htmlType: "submit", form: "structure-form" }}
        onCancel={() => setEditing(undefined)}
        destroyOnHidden
        afterOpenChange={(visible) => visible && inputRef.current?.focus()}
      >
        <Form id="structure-form" layout="vertical" onFinish={onFinish} disabled={saving} initialValues={{ Name: editing?.Name ?? "" }}>
          <Form.Item
            name="Name"
            label="Tên kết cấu"
            rules={[
              { required: true, whitespace: true, message: "Vui lòng nhập tên kết cấu" },
              { max: 100, message: "Tối đa 100 ký tự" },
            ]}
          >
            <Input ref={inputRef} placeholder="VD: Sân vườn" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default StructurePage;
