"use client";
import { Button, DatePicker, Form, Image, Input, InputNumber, Modal, Select, Space, Switch, Table, Tag, Upload, message } from "antd";
import type { UploadFile } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { useState } from "react";
import useSWR from "swr";

import { AppRoutes } from "@/lib/core/configs/appRoutes";
import TitlePage from "@/lib/core/layout/components/TitlePage";
import { FormatDate, FormatNumber } from "@/lib/core/utils/myFormat";
import bannerApi, { BANNER_SLOT_LABEL, EBannerSlot, type IBanner } from "@/services/api/bannerApi";

type FormValues = {
  Title?: string;
  LinkUrl?: string;
  DisplayOrder: number;
  Slot: EBannerSlot;
  Advertiser?: string;
  Range?: [Dayjs | null, Dayjs | null] | null;
  Image?: UploadFile[];
};

const LOCAL = "YYYY-MM-DDTHH:mm:ss"; // API dùng giờ máy chủ (VN), không gửi múi giờ

const status = (b: IBanner) => {
  const now = dayjs();
  if (!b.IsActive) return <Tag>Tắt</Tag>;
  if (b.StartAt && dayjs(b.StartAt).isAfter(now)) return <Tag color="blue">Chưa tới ngày</Tag>;
  if (b.EndAt && dayjs(b.EndAt).isBefore(now)) return <Tag color="red">Hết hạn</Tag>;
  return <Tag color="green">Đang chạy</Tag>;
};

// Mục 16: banner quảng cáo theo vị trí và thời gian chạy; số liệu hiển thị/click để báo nhà quảng cáo.
export default function BannerPage() {
  const { data, isLoading, mutate } = useSWR("Ws/Banner/Admin", () => bannerApi.list());
  const [editing, setEditing] = useState<IBanner | "new">();
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number>();
  const [form] = Form.useForm<FormValues>();

  const open = (b: IBanner | "new") => {
    setEditing(b);
    form.resetFields();
    if (b !== "new")
      form.setFieldsValue({
        Title: b.Title ?? undefined,
        LinkUrl: b.LinkUrl ?? undefined,
        DisplayOrder: b.DisplayOrder,
        Slot: b.Slot,
        Advertiser: b.Advertiser ?? undefined,
        Range: b.StartAt || b.EndAt ? ([b.StartAt ? dayjs(b.StartAt) : null, b.EndAt ? dayjs(b.EndAt) : null] as [Dayjs | null, Dayjs | null]) : undefined,
      });
  };

  const save = async () => {
    const v = await form.validateFields();
    const fd = new FormData();
    const file = v.Image?.[0]?.originFileObj;
    if (file) fd.append("Image", file);
    if (editing !== "new" && editing) fd.append("Id", String(editing.Id));
    if (v.Title) fd.append("Title", v.Title);
    if (v.LinkUrl) fd.append("LinkUrl", v.LinkUrl);
    fd.append("DisplayOrder", String(v.DisplayOrder ?? 0));
    fd.append("Slot", String(v.Slot));
    if (v.Advertiser) fd.append("Advertiser", v.Advertiser);
    if (v.Range?.[0]) fd.append("StartAt", v.Range[0].startOf("day").format(LOCAL));
    if (v.Range?.[1]) fd.append("EndAt", v.Range[1].endOf("day").format(LOCAL));

    setSaving(true);
    try {
      if (editing === "new") await bannerApi.create(fd);
      else if (editing) await bannerApi.update(editing.Id, fd);
      message.success("Đã lưu banner");
      setEditing(undefined);
      await mutate();
    } catch {
      // lỗi đã được axios interceptor báo
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (id: number) => {
    setBusyId(id);
    try {
      await bannerApi.toggle(id);
      await mutate();
    } catch {
      // lỗi đã được axios interceptor báo
    } finally {
      setBusyId(undefined);
    }
  };

  return (
    <>
      <TitlePage title={AppRoutes.banner.name} />
      <Space style={{ marginBottom: 12 }}>
        <Button type="primary" onClick={() => open("new")}>Thêm banner</Button>
        <span style={{ color: "#888", fontSize: 12 }}>
          Trang chủ chưa có banner nào đang chạy thì website dùng ảnh mặc định.
        </span>
      </Space>
      <Table<IBanner>
        rowKey="Id"
        loading={isLoading}
        dataSource={data?.data ?? []}
        pagination={{ pageSize: 20, showSizeChanger: false }}
        columns={[
          { title: "Ảnh", width: 150, render: (_, b) => <Image src={b.ImageUrl} width={140} height={60} style={{ objectFit: "cover" }} alt={b.Title ?? "banner"} /> },
          { title: "Vị trí", dataIndex: "Slot", render: (v: EBannerSlot) => BANNER_SLOT_LABEL[v] },
          { title: "Tiêu đề / nhà QC", render: (_, b) => <>{b.Title ?? "--"}<br /><small style={{ color: "#888" }}>{b.Advertiser ?? ""}</small></> },
          { title: "Thời gian chạy", render: (_, b) => (b.StartAt || b.EndAt ? `${b.StartAt ? FormatDate(b.StartAt) : "…"} → ${b.EndAt ? FormatDate(b.EndAt) : "…"}` : "Không giới hạn") },
          { title: "Trạng thái", render: (_, b) => status(b) },
          { title: "Hiển thị", dataIndex: "Impressions", align: "right", render: (v) => FormatNumber(v) ?? 0 },
          { title: "Click", dataIndex: "Clicks", align: "right", render: (v) => FormatNumber(v) ?? 0 },
          { title: "CTR", align: "right", render: (_, b) => (b.Impressions ? `${((b.Clicks / b.Impressions) * 100).toFixed(2)}%` : "--") },
          { title: "Thứ tự", dataIndex: "DisplayOrder", width: 70 },
          {
            title: "",
            render: (_, b) => (
              <Space>
                <Switch size="small" checked={b.IsActive} loading={busyId === b.Id} onChange={() => toggle(b.Id)} aria-label="Bật/tắt banner" />
                <Button size="small" onClick={() => open(b)}>Sửa</Button>
              </Space>
            ),
          },
        ]}
      />
      <Modal
        open={!!editing}
        title={editing === "new" ? "Thêm banner" : "Sửa banner"}
        onCancel={() => setEditing(undefined)}
        onOk={save}
        confirmLoading={saving}
        okText="Lưu"
        destroyOnHidden
      >
        <Form form={form} layout="vertical" initialValues={{ DisplayOrder: 0, Slot: EBannerSlot.Home }}>
          <Form.Item
            name="Image"
            label={editing === "new" ? "Ảnh banner" : "Đổi ảnh (bỏ trống để giữ ảnh cũ)"}
            valuePropName="fileList"
            getValueFromEvent={(e) => e?.fileList?.slice(-1)}
            rules={editing === "new" ? [{ required: true, message: "Chọn ảnh banner" }] : []}
          >
            <Upload accept="image/jpeg,image/png,image/webp" listType="picture" maxCount={1} beforeUpload={() => false}>
              <Button>Chọn ảnh (JPG/PNG/WEBP, ≤10MB)</Button>
            </Upload>
          </Form.Item>
          <Form.Item name="Slot" label="Vị trí" rules={[{ required: true }]}>
            <Select options={Object.entries(BANNER_SLOT_LABEL).map(([value, label]) => ({ value: Number(value), label }))} />
          </Form.Item>
          <Form.Item name="Title" label="Tiêu đề" rules={[{ max: 255 }]}><Input /></Form.Item>
          <Form.Item
            name="LinkUrl"
            label="Link khi bấm"
            rules={[{ max: 500 }, { pattern: /^(\/(?!\/)|https:\/\/)/, message: "Bắt đầu bằng / hoặc https://" }]}
          >
            <Input placeholder="/nha-dat-ban hoặc https://..." />
          </Form.Item>
          <Form.Item name="Advertiser" label="Nhà quảng cáo" rules={[{ max: 255 }]}><Input /></Form.Item>
          <Form.Item name="Range" label="Thời gian chạy (bỏ trống = không giới hạn)">
            <DatePicker.RangePicker allowEmpty={[true, true]} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="DisplayOrder" label="Thứ tự (nhỏ hiện trước)"><InputNumber min={0} /></Form.Item>
        </Form>
      </Modal>
    </>
  );
}
