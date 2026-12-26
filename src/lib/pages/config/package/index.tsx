"use client";
import { Button, Form, Input, InputNumber, Modal, Popconfirm, Segmented, Space, Switch, Table, Tabs, Tag, message } from "antd";
import { useState } from "react";
import useSWR from "swr";

import { AppRoutes } from "@/lib/core/configs/appRoutes";
import TitlePage from "@/lib/core/layout/components/TitlePage";
import { FormatDate, FormatDateTime, FormatNumber } from "@/lib/core/utils/myFormat";
import packageApi, { EOrderStatus, type IPackage, type IPackageInput, type IPackageOrder } from "@/services/api/packageApi";

const PAGE_SIZE = 20;
const money = (v: number) => `${FormatNumber(v) ?? 0} đ`;
const STATUS_TAG: Record<EOrderStatus, { color: string; label: string }> = {
  [EOrderStatus.Pending]: { color: "gold", label: "Chờ thanh toán" },
  [EOrderStatus.Paid]: { color: "green", label: "Đã thanh toán" },
  [EOrderStatus.Cancelled]: { color: "default", label: "Đã hủy" },
};

/** Mục 17 bước 1: đối chiếu sao kê theo mã đơn (nội dung chuyển khoản) rồi xác nhận tay. */
const OrdersTab = () => {
  const [status, setStatus] = useState<EOrderStatus | "all">(EOrderStatus.Pending);
  const [search, setSearch] = useState("");
  const [pageIndex, setPageIndex] = useState(1);
  const [busyId, setBusyId] = useState<number>();
  const { data, isLoading, mutate } = useSWR(["Package/Orders", status, search, pageIndex], () =>
    packageApi.orders({ status: status === "all" ? undefined : status, search: search || undefined, pageIndex, pageSize: PAGE_SIZE }),
  );

  const act = async (id: number, fn: (id: number) => Promise<unknown>, done: string) => {
    setBusyId(id);
    try {
      await fn(id);
      message.success(done);
      await mutate();
    } catch {
      // lỗi đã được axios interceptor báo
    } finally {
      setBusyId(undefined);
    }
  };

  return (
    <>
      <Space wrap style={{ marginBottom: 12 }}>
        <Segmented
          value={status}
          onChange={(v) => { setStatus(v as EOrderStatus | "all"); setPageIndex(1); }}
          options={[
            { label: "Chờ thanh toán", value: EOrderStatus.Pending },
            { label: "Đã thanh toán", value: EOrderStatus.Paid },
            { label: "Đã hủy", value: EOrderStatus.Cancelled },
            { label: "Tất cả", value: "all" },
          ]}
        />
        <Input.Search allowClear placeholder="Mã đơn hoặc SĐT khách" onSearch={(v) => { setSearch(v.trim()); setPageIndex(1); }} style={{ width: 260 }} />
      </Space>
      <Table<IPackageOrder>
        rowKey="Id"
        loading={isLoading}
        dataSource={data?.data ?? []}
        pagination={{ current: pageIndex, pageSize: PAGE_SIZE, total: data?.totalRow, onChange: setPageIndex, showSizeChanger: false }}
        columns={[
          { title: "Mã chuyển khoản", dataIndex: "Code", render: (v) => <strong style={{ fontFamily: "monospace" }}>{v}</strong> },
          { title: "Khách", render: (_, x) => `${x.FullName} · ${x.Phone}` },
          { title: "Gói", render: (_, x) => `${x.PackageName} (${x.Days} ngày, ${x.BoostSlots} tin)` },
          { title: "Số tiền", dataIndex: "Amount", align: "right", render: money },
          { title: "Đặt lúc", dataIndex: "CreatedDate", render: (v) => FormatDateTime(v) },
          { title: "Trạng thái", dataIndex: "Status", render: (v: EOrderStatus) => <Tag color={STATUS_TAG[v].color}>{STATUS_TAG[v].label}</Tag> },
          { title: "Hiệu lực tới", dataIndex: "ExpiresAt", render: (v) => (v ? FormatDate(v) : "--") },
          { title: "Ghi chú / người xử lý", render: (_, x) => [x.Note, x.Status !== EOrderStatus.Pending ? x.UpdatedBy : null].filter(Boolean).join(" · ") || "--" },
          {
            title: "Xử lý",
            render: (_, x) =>
              x.Status === EOrderStatus.Pending ? (
                <Space>
                  <Popconfirm
                    title={`Đã nhận ${money(x.Amount)} với nội dung ${x.Code}?`}
                    okText="Đã nhận tiền"
                    onConfirm={() => act(x.Id, (id) => packageApi.confirm(id), "Đã kích hoạt gói")}
                  >
                    <Button size="small" type="primary" loading={busyId === x.Id}>Xác nhận</Button>
                  </Popconfirm>
                  <Popconfirm title="Hủy đơn này?" onConfirm={() => act(x.Id, (id) => packageApi.cancel(id), "Đã hủy đơn")}>
                    <Button size="small" danger loading={busyId === x.Id}>Hủy</Button>
                  </Popconfirm>
                </Space>
              ) : null,
          },
        ]}
      />
    </>
  );
};

const PackagesTab = () => {
  const { data, isLoading, mutate } = useSWR("Package", () => packageApi.list());
  const [editing, setEditing] = useState<IPackage | "new">();
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm<IPackageInput>();

  const open = (p: IPackage | "new") => {
    setEditing(p);
    form.setFieldsValue(p === "new" ? { Name: "", Days: 30, Price: 0, BoostSlots: 1, IsActive: true, Description: "" } : p);
  };

  const save = async () => {
    const values = await form.validateFields();
    setSaving(true);
    try {
      if (editing === "new") await packageApi.create(values);
      else if (editing) await packageApi.update(editing.Id, values);
      message.success("Đã lưu gói");
      setEditing(undefined);
      await mutate();
    } catch {
      // lỗi đã được axios interceptor báo
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Button type="primary" onClick={() => open("new")} style={{ marginBottom: 12 }}>Thêm gói</Button>
      <Table<IPackage>
        rowKey="Id"
        loading={isLoading}
        dataSource={data?.data ?? []}
        pagination={false}
        columns={[
          { title: "Tên gói", dataIndex: "Name" },
          { title: "Số ngày", dataIndex: "Days" },
          { title: "Giá", dataIndex: "Price", align: "right", render: money },
          { title: "Số tin ưu tiên", dataIndex: "BoostSlots" },
          { title: "Đang bán", dataIndex: "IsActive", render: (v) => (v ? <Tag color="green">Đang bán</Tag> : <Tag>Ngừng bán</Tag>) },
          { title: "", render: (_, x) => <Button size="small" onClick={() => open(x)}>Sửa</Button> },
        ]}
      />
      <Modal
        open={!!editing}
        title={editing === "new" ? "Thêm gói" : "Sửa gói"}
        onCancel={() => setEditing(undefined)}
        onOk={save}
        confirmLoading={saving}
        okText="Lưu"
        destroyOnHidden
      >
        <p style={{ color: "#888", fontSize: 12 }}>Sửa giá/ngày không ảnh hưởng các đơn đã đặt.</p>
        <Form form={form} layout="vertical">
          <Form.Item name="Name" label="Tên gói" rules={[{ required: true, max: 200 }]}><Input /></Form.Item>
          <Form.Item name="Description" label="Mô tả" rules={[{ max: 1000 }]}><Input.TextArea rows={2} /></Form.Item>
          <Space>
            <Form.Item name="Days" label="Số ngày" rules={[{ required: true }]}><InputNumber min={1} max={366} /></Form.Item>
            <Form.Item name="Price" label="Giá (đ)" rules={[{ required: true }]}>
              <InputNumber<number> min={0} step={1000} style={{ width: 160 }} formatter={(v) => FormatNumber(v as number) ?? ""} parser={(v) => Number((v ?? "").replace(/,/g, ""))} />
            </Form.Item>
            <Form.Item name="BoostSlots" label="Số tin ưu tiên" rules={[{ required: true }]}><InputNumber min={1} max={100} /></Form.Item>
          </Space>
          <Form.Item name="IsActive" label="Đang bán" valuePropName="checked"><Switch /></Form.Item>
        </Form>
      </Modal>
    </>
  );
};

const PackagePage = () => (
  <>
    <TitlePage title={AppRoutes.package.name} />
    <Tabs items={[
      { key: "orders", label: "Đơn hàng", children: <OrdersTab /> },
      { key: "packages", label: "Gói", children: <PackagesTab /> },
    ]} />
  </>
);

export default PackagePage;
