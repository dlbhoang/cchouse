"use client";
import { Button, Card, Checkbox, DatePicker, Form, Input, Modal, Popconfirm, Select, Space, Switch, Table, Tag } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { Plus, SquarePen, Trash2 } from "lucide-react";
import { useState } from "react";
import { useSWRConfig } from "swr";

import { UserAdminSelect } from "@/lib/components/shared/MySelect/UserAdmin/UserAdminSelect";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import TitlePage from "@/lib/core/layout/components/TitlePage";
import holidayApi, { type IHoliday, type IHolidayRequest } from "@/services/api/holidayApi";

const typeOptions = ["Nghỉ lễ", "Nghỉ Tết", "Nghỉ khác"].map((value) => ({ value, label: value }));
const reminderOptions = [30, 15, 7, 3, 1].map((value) => ({ value, label: `${value} ngày` }));

type FormValues = Omit<IHolidayRequest, "StartDate" | "EndDate" | "ReminderDays"> & { Range: [Dayjs, Dayjs]; ReminderDay: number };

const newHoliday: Partial<FormValues> = {
  HolidayType: "Nghỉ lễ",
  ReminderDay: 15,
  IsActive: true,
  IsHandled: false,
};

// API hiện popup cho toàn bộ nhân viên từ 7 ngày trước kỳ nghỉ đến hết kỳ nghỉ.
const popupHint = (range?: [Dayjs, Dayjs] | null) => {
  if (!range?.[0] || !range[1]) return "Toàn bộ nhân viên thấy popup từ 7 ngày trước ngày nghỉ đầu tiên.";
  if (range[1].isBefore(dayjs(), "day")) return "Kỳ nghỉ này đã qua nên popup sẽ không hiện. Vui lòng kiểm tra lại ngày.";
  return `Toàn bộ nhân viên thấy popup từ ${range[0].subtract(7, "day").format("DD/MM/YYYY")} đến hết ${range[1].format("DD/MM/YYYY")}.`;
};

const lastDay = (row: IHoliday) => dayjs(row.EndDate ?? row.StartDate);

const HolidayPage = () => {
  const { data, isLoading, mutate } = holidayApi.useGet();
  const { mutate: mutateKey } = useSWRConfig();
  // null: đang thêm mới; undefined: hộp thoại đóng.
  const [editing, setEditing] = useState<IHoliday | null>();
  const [busy, setBusy] = useState(false);

  const reload = () => Promise.all([mutate(), mutateKey(holidayApi.mutateNoticeKey)]);

  const onSave = async ({ Range: [start, end], ReminderDay, ...values }: FormValues) => {
    setBusy(true);
    try {
      await holidayApi.save(editing?.Id, {
        ...values,
        ReminderDays: [ReminderDay],
        StartDate: start.format("YYYY-MM-DD"),
        EndDate: end.format("YYYY-MM-DD"),
        DocumentId: editing?.DocumentId, // màn này không sửa văn bản liên kết, gửi lại để khỏi mất
      });
      setEditing(undefined);
      await reload();
    } catch {
      // Lỗi đã được axios interceptor báo; giữ hộp thoại mở để sửa.
    } finally {
      setBusy(false);
    }
  };

  const onDelete = async (id: number) => {
    try {
      await holidayApi.delete(id);
      await reload();
    } catch {
      // Lỗi đã được axios interceptor báo.
    }
  };

  return (
    <Card>
      <Space className="mb-3 w-full justify-between" wrap>
        <TitlePage title={AppRoutes.holiday.name} />
        <Button type="primary" icon={<Plus size={16} />} onClick={() => setEditing(null)}>
          Thêm mới
        </Button>
      </Space>

      <Table<IHoliday>
        rowKey="Id"
        size="small"
        loading={isLoading}
        dataSource={[...(data?.data ?? [])].reverse()}
        scroll={{ x: 900 }}
        pagination={{ defaultPageSize: 20, showSizeChanger: true, showTotal: (t) => `${t} kỳ nghỉ` }}
        columns={[
          { title: "Tên kỳ nghỉ", dataIndex: "Name" },
          { title: "Loại", dataIndex: "HolidayType", width: 110 },
          {
            title: "Thời gian nghỉ",
            key: "Range",
            width: 210,
            render: (_, r) => {
              const start = dayjs(r.StartDate);
              const end = lastDay(r);
              return start.isSame(end, "day") ? start.format("DD/MM/YYYY") : `${start.format("DD/MM/YYYY")} - ${end.format("DD/MM/YYYY")}`;
            },
          },
          { title: "Số ngày", key: "Days", width: 80, align: "center", render: (_, r) => lastDay(r).diff(dayjs(r.StartDate), "day") + 1 },
          { title: "Người phụ trách", dataIndex: "ResponsibleUserName", width: 170 },
          {
            title: "Trạng thái",
            key: "Status",
            width: 120,
            render: (_, r) => {
              if (!r.IsActive) return <Tag>Đang tắt</Tag>;
              if (lastDay(r).isBefore(dayjs(), "day")) return <Tag>Đã qua</Tag>;
              return dayjs(r.StartDate).isAfter(dayjs(), "day") ? <Tag color="blue">Sắp tới</Tag> : <Tag color="green">Đang nghỉ</Tag>;
            },
          },
          {
            title: "Thao tác",
            key: "action",
            width: 100,
            align: "center",
            render: (_, r) => (
              <Space size={4}>
                <Button size="small" type="text" aria-label={`Sửa ${r.Name}`} icon={<SquarePen size={16} />} onClick={() => setEditing(r)} />
                <Popconfirm title={`Xoá ${r.Name}?`} okText="Xoá" cancelText="Hủy" okButtonProps={{ danger: true }} onConfirm={() => onDelete(r.Id)}>
                  <Button size="small" type="text" danger aria-label={`Xoá ${r.Name}`} icon={<Trash2 size={16} />} />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        open={editing !== undefined}
        title={editing ? "Sửa lịch nghỉ lễ" : "Thêm lịch nghỉ lễ"}
        okText={editing ? "Cập nhật" : "Thêm mới"}
        cancelText="Hủy bỏ"
        width={640}
        confirmLoading={busy}
        maskClosable={false}
        okButtonProps={{ htmlType: "submit", form: "holiday-form" }}
        onCancel={() => setEditing(undefined)}
        destroyOnHidden
      >
        <Form<FormValues>
          // Mở lại trước khi hiệu ứng đóng chạy xong thì Modal chưa huỷ form cũ.
          key={editing === undefined ? "closed" : editing?.Id ?? "new"}
          id="holiday-form"
          layout="vertical"
          onFinish={onSave}
          disabled={busy}
          initialValues={
            editing
              ? {
                  Name: editing.Name, HolidayType: editing.HolidayType, Range: [dayjs(editing.StartDate), lastDay(editing)],
                  ReminderContent: editing.ReminderContent, ReminderDay: editing.ReminderDays[0], ResponsibleUserId: editing.ResponsibleUserId,
                  IsActive: editing.IsActive, IsHandled: editing.IsHandled, Note: editing.Note,
                }
              : newHoliday
          }
        >
          <Form.Item name="Name" label="Tên kỳ nghỉ" rules={[{ required: true, whitespace: true, message: "Vui lòng nhập tên kỳ nghỉ" }]}>
            <Input maxLength={250} placeholder="Lễ Quốc khánh 2/9" />
          </Form.Item>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Form.Item noStyle shouldUpdate={(prev, next) => prev.Range !== next.Range}>
              {({ getFieldValue }) => (
                <Form.Item name="Range" label="Nghỉ từ ngày - đến ngày" extra={popupHint(getFieldValue("Range"))} rules={[{ required: true, message: "Vui lòng chọn ngày nghỉ" }]}>
                  <DatePicker.RangePicker className="w-full" format="DD/MM/YYYY" placeholder={["Ngày đầu", "Ngày cuối"]} />
                </Form.Item>
              )}
            </Form.Item>
            <Form.Item name="HolidayType" label="Loại" rules={[{ required: true, message: "Vui lòng chọn loại" }]}>
              <Select options={typeOptions} />
            </Form.Item>
          </div>
          <Form.Item
            name="ReminderContent"
            label="Lưu ý cho nhân viên"
            extra="Mỗi dòng là một gạch đầu dòng trên popup."
            rules={[{ required: true, whitespace: true, message: "Vui lòng nhập lưu ý" }]}
          >
            <Input.TextArea rows={4} maxLength={2000} showCount />
          </Form.Item>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Form.Item
              name="ResponsibleUserId"
              label="Người phụ trách"
              extra="Tên và số điện thoại hiện ở mục Liên hệ khẩn cấp."
              rules={[{ required: true, message: "Vui lòng chọn người phụ trách" }]}
            >
              <UserAdminSelect showSearch />
            </Form.Item>
            <Form.Item name="ReminderDay" label="Nhắc người phụ trách trước" rules={[{ required: true, message: "Vui lòng chọn mốc nhắc" }]}>
              <Select options={reminderOptions} />
            </Form.Item>
          </div>
          <Form.Item name="Note" label="Ghi chú nội bộ" extra="Không hiện trên popup.">
            <Input.TextArea rows={2} maxLength={2000} />
          </Form.Item>
          <Form.Item name="IsHandled" valuePropName="checked" className="!mb-3">
            <Checkbox>Đã chuẩn bị xong, ngừng nhắc người phụ trách</Checkbox>
          </Form.Item>
          <Form.Item
            name="IsActive"
            label="Áp dụng"
            valuePropName="checked"
            extra="Tắt thì không hiện popup và không tính là ngày nghỉ khi xác minh nguồn."
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default HolidayPage;
