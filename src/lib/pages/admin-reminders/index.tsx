"use client";

import dayjs, { type Dayjs } from "dayjs";
import {
  Alert,
  Button,
  Checkbox,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  message,
  Popconfirm,
  Select,
  Space,
  Spin,
  Switch,
  Table,
  Tag,
  TimePicker,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { CalendarClock, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type {
  IAdminReminder,
  IAdminReminderRequest,
} from "@/services/api/adminReminderApi";
import adminReminderApi from "@/services/api/adminReminderApi";

type ReminderFormValues = Omit<IAdminReminderRequest, "EventDate" | "RemindTime"> & {
  EventDate?: Dayjs;
  RemindTime?: Dayjs;
};

const leadTimeOptions = [
  { value: 0, label: "Đúng ngày diễn ra" },
  { value: 1, label: "1 ngày trước" },
  { value: 14, label: "14 ngày trước" },
];
const calendarTypeOptions = [
  { value: "Solar", label: "Dương lịch" },
  { value: "Lunar", label: "Âm lịch" },
];

const toTime = (value?: string | null) =>
  value ? dayjs(`2000-01-01T${value}`) : undefined;

function formatDate(value: string) {
  const date = dayjs(value);
  return date.isValid() ? date.format("DD/MM/YYYY") : "—";
}

export default function AdminRemindersPage() {
  const [form] = Form.useForm<ReminderFormValues>();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number>();
  const birthday = Form.useWatch("IsBirthday", form);
  const calendarType = Form.useWatch("CalendarType", form) ?? "Solar";
  const { data, error, isLoading, mutate } = adminReminderApi.useGet();
  const reminders = Array.isArray(data?.data) ? data.data : [];

  const openCreate = () => {
    setEditingId(undefined);
    form.resetFields();
    form.setFieldsValue({
      EventDate: dayjs(),
      CalendarType: "Solar",
      LunarDay: undefined,
      LunarMonth: undefined,
      LunarYear: dayjs().year(),
      IsYearly: false,
      IsBirthday: false,
      ReminderDaysBefore: [14, 1],
      IsActive: true,
      RemindTime: toTime("08:00"),
    });
    setOpen(true);
  };

  const openEdit = (record: IAdminReminder) => {
    setEditingId(record.Id);
    form.setFieldsValue({
      Title: record.Title,
      Note: record.Note ?? "",
      EventDate: dayjs(record.EventDate),
      CalendarType: record.CalendarType ?? "Solar",
      LunarDay: record.LunarDay ?? undefined,
      LunarMonth: record.LunarMonth ?? undefined,
      LunarYear: record.LunarYear ?? undefined,
      IsYearly: record.IsYearly,
      IsBirthday: record.IsBirthday,
      ReminderDaysBefore: record.ReminderDaysBefore ?? [],
      IsActive: record.IsActive,
      RemindTime: toTime(record.RemindTime ?? "08:00"),
    });
    setOpen(true);
  };

  const submit = async (values: ReminderFormValues) => {
    setSaving(true);
    const request: IAdminReminderRequest = {
      ...values,
      // Backend giới hạn tiêu đề 200 ký tự; ghi chú đầy đủ vẫn nằm ở Note.
      Title: (values.Title?.trim() || values.Note?.trim() || "").slice(0, 200).trim(),
      Note: values.Note?.trim() || null,
      EventDate: values.EventDate?.format("YYYY-MM-DD"),
      CalendarType: values.CalendarType,
      RemindTime: values.RemindTime?.format("HH:mm:00") ?? null,
      IsYearly: values.IsYearly || values.IsBirthday,
      ReminderDaysBefore: values.ReminderDaysBefore ?? [],
    };

    try {
      if (editingId) {
        await adminReminderApi.update(editingId, request);
      } else {
        await adminReminderApi.add(request);
      }
      await mutate();
      setOpen(false);
    } catch (error) {
      console.error("Could not save admin reminder.", error);
      message.error("Không thể lưu lịch nhắc. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    try {
      await adminReminderApi.delete(id);
      await mutate();
    } catch (error) {
      console.error("Could not delete admin reminder.", error);
      message.error("Không thể xóa lịch nhắc. Vui lòng thử lại.");
    }
  };

  const columns: ColumnsType<IAdminReminder> = [
    {
      title: "Sự kiện / ghi chú",
      dataIndex: "Title",
      render: (_value, record) => (
        <div className="min-w-[180px]">
          <Typography.Text strong>{record.Title}</Typography.Text>
          {record.Note && (
            <Typography.Paragraph
              className="mb-0 mt-1 max-w-[360px] text-sm"
              ellipsis={{ rows: 2, expandable: true, symbol: "Xem thêm" }}
            >
              {record.Note}
            </Typography.Paragraph>
          )}
        </div>
      ),
    },
    {
      title: "Ngày tiếp theo",
      dataIndex: "NextOccurrenceDate",
      width: 140,
      render: (value: string, record) => (
        <>
          {record.CalendarType === "Lunar"
            ? `${formatDate(value)} (âm ${record.LunarDay}/${record.LunarMonth})`
            : formatDate(value)}
          <div className="text-xs text-gray-500">lúc {record.RemindTime?.slice(0, 5) ?? "08:00"}</div>
        </>
      ),
    },
    {
      title: "Lặp lại",
      dataIndex: "IsYearly",
      width: 150,
      render: (_value, record) =>
        record.IsBirthday ? (
          <Tag color="purple">Sinh nhật hằng năm</Tag>
        ) : record.IsYearly ? (
          <Tag color="blue">
            {record.CalendarType === "Lunar" ? "Hằng năm (âm lịch)" : "Hằng năm"}
          </Tag>
        ) : (
          <Tag>Một lần</Tag>
        ),
    },
    {
      title: "Nhắc trước",
      dataIndex: "ReminderDaysBefore",
      width: 180,
      render: (values: number[]) =>
        values?.length ? (
          <Space size={[0, 4]} wrap>
            {values.map((days) => (
              <Tag key={days}>{days ? `${days} ngày` : "Đúng ngày"}</Tag>
            ))}
          </Space>
        ) : (
          <Typography.Text type="secondary">Chỉ lưu ghi chú</Typography.Text>
        ),
    },
    {
      title: "Trạng thái",
      dataIndex: "IsActive",
      width: 110,
      render: (active: boolean) =>
        active ? <Tag color="green">Đang bật</Tag> : <Tag>Đang tắt</Tag>,
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 112,
      render: (_value, record) => (
        <Space>
          <Button
            type="text"
            aria-label={`Sửa ${record.Title}`}
            icon={<Pencil size={16} />}
            onClick={() => openEdit(record)}
          />
          <Popconfirm
            title="Xóa ghi chú/lịch nhắc này?"
            okText="Xóa"
            cancelText="Hủy"
            onConfirm={() => remove(record.Id)}
          >
            <Button
              type="text"
              danger
              aria-label={`Xóa ${record.Title}`}
              icon={<Trash2 size={16} />}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <CalendarClock className="size-7 text-primary" aria-hidden="true" />
          <div>
            <Typography.Title level={3} className="!mb-0">
              Ghi chú &amp; Lịch nhắc
            </Typography.Title>
            <Typography.Text type="secondary">
              Dùng chung cho admin và thư ký; lịch nhắc được gửi trong ứng dụng.
            </Typography.Text>
          </div>
        </div>
        <Button type="primary" icon={<Plus size={16} />} onClick={openCreate}>
          Thêm ghi chú / sự kiện
        </Button>
      </div>

      {error ? (
        <Alert
          type="error"
          showIcon
          message="Không tải được lịch nhắc."
          action={
            <Button size="small" onClick={() => void mutate()}>
              Thử lại
            </Button>
          }
        />
      ) : isLoading ? (
        <div className="flex justify-center py-16">
          <Spin />
        </div>
      ) : (
        <Table<IAdminReminder>
          rowKey="Id"
          columns={columns}
          dataSource={reminders}
          scroll={{ x: 780 }}
          pagination={{ pageSize: 10, showSizeChanger: true }}
          locale={{ emptyText: "Chưa có ghi chú hoặc lịch nhắc." }}
        />
      )}

      <Modal
        title={editingId ? "Sửa ghi chú / lịch nhắc" : "Thêm ghi chú / sự kiện"}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
        confirmLoading={saving}
        destroyOnClose
      >
        <Form<ReminderFormValues>
          form={form}
          layout="vertical"
          onFinish={submit}
          preserve={false}
        >
          <Form.Item
            label="Tiêu đề"
            name="Title"
            dependencies={["Note"]}
            rules={[
              {
                validator: async () => {
                  if (!form.getFieldValue("Title")?.trim() && !form.getFieldValue("Note")?.trim()) {
                    throw new Error("Nhập tiêu đề hoặc ghi chú.");
                  }
                },
              },
              { max: 200, message: "Tiêu đề tối đa 200 ký tự." },
            ]}
          >
            <Input maxLength={200} showCount placeholder="Có thể bỏ trống nếu đã có ghi chú" />
          </Form.Item>
          <Form.Item
            label="Ghi chú"
            name="Note"
            dependencies={["Title"]}
            rules={[{ max: 1500, message: "Ghi chú tối đa 1500 ký tự." }]}
          >
            <Input.TextArea rows={4} maxLength={1500} showCount />
          </Form.Item>
          <Form.Item
            label="Lịch"
            name="CalendarType"
            rules={[{ required: true }]}
          >
            <Select
              options={calendarTypeOptions}
              onChange={(value: "Solar" | "Lunar") => {
                form.setFieldValue("CalendarType", value);
                if (value === "Solar") {
                  form.setFieldsValue({
                    LunarDay: undefined,
                    LunarMonth: undefined,
                    LunarYear: undefined,
                  });
                }
              }}
            />
          </Form.Item>
          {calendarType === "Solar" ? (
            <Form.Item
              label="Ngày diễn ra (dương lịch)"
              name="EventDate"
              rules={[{ required: true, message: "Vui lòng chọn ngày." }]}
            >
              <DatePicker className="w-full" format="DD/MM/YYYY" getPopupContainer={() => document.body} />
            </Form.Item>
          ) : (
            <Space.Compact block>
              <Form.Item
                label="Ngày âm"
                name="LunarDay"
                rules={[{ required: true, message: "Nhập ngày âm." }]}
                className="w-1/3"
              >
                <InputNumber min={1} max={30} className="w-full" />
              </Form.Item>
              <Form.Item
                label="Tháng âm"
                name="LunarMonth"
                rules={[{ required: true, message: "Nhập tháng âm." }]}
                className="w-1/3"
              >
                <InputNumber min={1} max={12} className="w-full" />
              </Form.Item>
              <Form.Item
                label="Năm âm"
                name="LunarYear"
                rules={[{ required: true, message: "Nhập năm âm." }]}
                className="w-1/3"
              >
                <InputNumber min={1800} max={2200} className="w-full" />
              </Form.Item>
            </Space.Compact>
          )}
          <Form.Item label="Giờ nhắc" name="RemindTime" rules={[{ required: true, message: "Vui lòng chọn giờ nhắc." }]}>
            <TimePicker className="w-full" format="HH:mm" minuteStep={5} getPopupContainer={() => document.body} />
          </Form.Item>
          <Form.Item name="IsBirthday" valuePropName="checked">
            <Checkbox
              onChange={(event) => {
                if (event.target.checked) form.setFieldValue("IsYearly", true);
              }}
            >
              Sinh nhật (lặp hằng năm)
            </Checkbox>
          </Form.Item>
          <Form.Item name="IsYearly" valuePropName="checked">
            <Checkbox disabled={birthday}>Lặp lại hằng năm</Checkbox>
          </Form.Item>
          <Form.Item label="Gửi nhắc trong ứng dụng trước">
            <Form.Item
              name="ReminderDaysBefore"
              noStyle
              rules={[{ type: "array" }]}
            >
              <Select
                mode="multiple"
                options={leadTimeOptions}
                placeholder="Không gửi nhắc"
              />
            </Form.Item>
          </Form.Item>
          <Form.Item name="IsActive" valuePropName="checked">
            <Switch checkedChildren="Bật" unCheckedChildren="Tắt" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
