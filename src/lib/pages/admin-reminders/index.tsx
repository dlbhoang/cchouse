'use client';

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
  Radio,
  Select,
  Space,
  Spin,
  Switch,
  Table,
  Tag,
  TimePicker,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs, { type Dayjs } from 'dayjs';
import { CalendarClock, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import MobileCards from '@/lib/components/shared/MobileCards';
import { useIsMobile } from '@/lib/hooks/use-mobile';
import type {
  IAdminReminder,
  IAdminReminderRequest,
} from '@/services/api/adminReminderApi';
import adminReminderApi from '@/services/api/adminReminderApi';

type ReminderFormValues = Omit<
  IAdminReminderRequest,
  'EventDate' | 'RemindTime'
> & {
  EventDate?: Dayjs;
  RemindTime?: Dayjs;
};

const leadTimeOptions = [
  { value: 0, label: 'Đúng ngày diễn ra' },
  { value: 1, label: '1 ngày trước' },
  { value: 2, label: '2 ngày trước' },
  { value: 3, label: '3 ngày trước' },
  { value: 7, label: '1 tuần trước' },
  { value: 14, label: '2 tuần trước' },
  { value: 21, label: '3 tuần trước' },
];
const repeatOptions = [
  { value: 'None', label: 'Không lặp' },
  { value: 'Weekly', label: 'Mỗi tuần' },
  { value: 'Monthly', label: 'Mỗi tháng' },
  { value: 'Yearly', label: 'Mỗi năm' },
];
const leadLabel = (days: number) =>
  days === 0
    ? 'Đúng ngày diễn ra'
    : days % 7 === 0
      ? `${days / 7} tuần trước`
      : `${days} ngày trước`;
const calendarTypeOptions = [
  { value: 'Solar', label: 'Dương lịch' },
  { value: 'Lunar', label: 'Âm lịch' },
];

const quickTimes = [
  { label: '15 phút nữa', at: () => dayjs().add(15, 'minute') },
  { label: '30 phút nữa', at: () => dayjs().add(30, 'minute') },
  {
    label: '9:00 ngày mai',
    at: () => dayjs().add(1, 'day').hour(9).minute(0),
  },
];
const DEFAULT_QUICK_TIME = quickTimes[1];
const OTHER_TIME = 'Khác';

const toTime = (value?: string | null) =>
  value ? dayjs(`2000-01-01T${value}`) : undefined;

function formatDate(value: string) {
  const date = dayjs(value);
  return date.isValid() ? date.format('DD/MM/YYYY') : '—';
}

export default function AdminRemindersPage() {
  const isMobile = useIsMobile();
  const [form] = Form.useForm<ReminderFormValues>();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number>();
  const birthday = Form.useWatch('IsBirthday', form);
  const leadDays = Form.useWatch('ReminderDaysBefore', form) ?? [];
  const [quickTime, setQuickTime] = useState(OTHER_TIME);
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickQuickTime = ({ label, at }: (typeof quickTimes)[number]) => {
    setQuickTime(label);
    form.setFieldValue('EventDate', at());
    // Chọn nhanh là nhắc đúng giờ đó; để mốc "1 ngày trước" thì vừa lưu đã báo.
    form.setFieldValue('ReminderDaysBefore', [0]);
  };
  const pickOtherTime = () => {
    setQuickTime(OTHER_TIME);
    if (!editingId && leadDays.length === 1 && leadDays[0] === 0) {
      form.setFieldValue('ReminderDaysBefore', [14, 1, 0]);
    }
  };
  const [customAmount, setCustomAmount] = useState<number | null>(null);
  const [customUnit, setCustomUnit] = useState<1 | 7>(1);
  const addCustomLead = () => {
    if (!customAmount) return;
    const days = customAmount * customUnit;
    if (days > 365) {
      message.warning('Chỉ nhắc trước tối đa 365 ngày.');
      return;
    }
    if (!leadDays.includes(days) && leadDays.length >= 10) {
      message.warning('Chọn tối đa 10 mốc nhắc.');
      return;
    }
    form.setFieldValue('ReminderDaysBefore', [...new Set([...leadDays, days])]);
    setCustomAmount(null);
  };
  const calendarType = Form.useWatch('CalendarType', form) ?? 'Solar';
  const { data, error, isLoading, mutate } = adminReminderApi.useGet();
  const reminders = Array.isArray(data?.data) ? data.data : [];

  const openCreate = () => {
    setEditingId(undefined);
    setQuickTime(DEFAULT_QUICK_TIME.label);
    form.resetFields();
    form.setFieldsValue({
      EventDate: DEFAULT_QUICK_TIME.at(),
      CalendarType: 'Solar',
      LunarDay: undefined,
      LunarMonth: undefined,
      LunarYear: dayjs().year(),
      IsYearly: false,
      RepeatType: 'None',
      IsBirthday: false,
      OnlyMe: false,
      ReminderDaysBefore: [0],
      IsActive: true,
      RemindTime: toTime('08:00'),
    });
    setOpen(true);
  };

  const openEdit = (record: IAdminReminder) => {
    setEditingId(record.Id);
    setQuickTime(OTHER_TIME);
    form.setFieldsValue({
      Title: record.Title,
      Note: record.Note ?? '',
      EventDate: dayjs(
        `${record.EventDate.slice(0, 10)}T${record.RemindTime ?? '08:00:00'}`
      ),
      CalendarType: record.CalendarType ?? 'Solar',
      LunarDay: record.LunarDay ?? undefined,
      LunarMonth: record.LunarMonth ?? undefined,
      LunarYear: record.LunarYear ?? undefined,
      IsYearly: record.IsYearly,
      RepeatType: record.RepeatType ?? (record.IsYearly ? 'Yearly' : 'None'),
      IsBirthday: record.IsBirthday,
      OnlyMe: record.OnlyMe ?? false,
      ReminderDaysBefore: record.ReminderDaysBefore ?? [],
      IsActive: record.IsActive,
      RemindTime: toTime(record.RemindTime ?? '08:00'),
    });
    setOpen(true);
  };

  const submit = async (values: ReminderFormValues) => {
    setSaving(true);
    const request: IAdminReminderRequest = {
      ...values,
      // Backend giới hạn tiêu đề 200 ký tự; ghi chú đầy đủ vẫn nằm ở Note.
      Title: (values.Title?.trim() || values.Note?.trim() || '')
        .slice(0, 200)
        .trim(),
      Note: values.Note?.trim() || null,
      EventDate: values.EventDate?.format('YYYY-MM-DD'),
      CalendarType: values.CalendarType,
      RemindTime:
        (values.CalendarType === 'Lunar'
          ? values.RemindTime
          : values.EventDate
        )?.format('HH:mm:00') ?? null,
      RepeatType: values.IsBirthday ? 'Yearly' : values.RepeatType,
      IsYearly: values.IsBirthday || values.RepeatType === 'Yearly',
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
      console.error('Could not save admin reminder.', error);
      message.error('Không thể lưu lịch nhắc. Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    try {
      await adminReminderApi.delete(id);
      await mutate();
    } catch (error) {
      console.error('Could not delete admin reminder.', error);
      message.error('Không thể xóa lịch nhắc. Vui lòng thử lại.');
    }
  };

  const columns: ColumnsType<IAdminReminder> = [
    {
      title: 'Sự kiện / ghi chú',
      dataIndex: 'Title',
      render: (_value, record) => (
        <div className="min-w-[180px]">
          <Typography.Text strong>{record.Title}</Typography.Text>
          {record.OnlyMe && <Tag className="!ml-2">Chỉ mình tôi</Tag>}
          {record.Note && (
            <Typography.Paragraph
              className="mb-0 mt-1 max-w-[360px] text-sm"
              ellipsis={{ rows: 2, expandable: true, symbol: 'Xem thêm' }}
            >
              {record.Note}
            </Typography.Paragraph>
          )}
        </div>
      ),
    },
    {
      title: 'Ngày tiếp theo',
      dataIndex: 'NextOccurrenceDate',
      width: 140,
      render: (value: string, record) => (
        <>
          {record.CalendarType === 'Lunar'
            ? `${formatDate(value)} (âm ${record.LunarDay}/${record.LunarMonth})`
            : formatDate(value)}
          <div className="text-xs text-gray-500">
            lúc {record.RemindTime?.slice(0, 5) ?? '08:00'}
          </div>
        </>
      ),
    },
    {
      title: 'Lặp lại',
      dataIndex: 'RepeatType',
      width: 150,
      render: (_value, record) =>
        record.IsBirthday ? (
          <Tag color="purple">Sinh nhật hằng năm</Tag>
        ) : record.RepeatType && record.RepeatType !== 'None' ? (
          <Tag color="blue">
            {repeatOptions.find((x) => x.value === record.RepeatType)?.label}
            {record.CalendarType === 'Lunar' && record.RepeatType !== 'Weekly'
              ? ' (âm lịch)'
              : ''}
          </Tag>
        ) : (
          <Tag>Một lần</Tag>
        ),
    },
    {
      title: 'Nhắc trước',
      dataIndex: 'ReminderDaysBefore',
      width: 180,
      render: (values: number[]) =>
        values?.length ? (
          <Space size={[0, 4]} wrap>
            {values.map((days) => (
              <Tag key={days}>{leadLabel(days)}</Tag>
            ))}
          </Space>
        ) : (
          <Typography.Text type="secondary">Chỉ lưu ghi chú</Typography.Text>
        ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'IsActive',
      width: 110,
      render: (active: boolean) =>
        active ? <Tag color="green">Đang bật</Tag> : <Tag>Đang tắt</Tag>,
    },
    {
      title: 'Thao tác',
      key: 'actions',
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
              Dùng chung cho admin và thư ký, trừ mục chọn “Chỉ mình tôi”; lịch
              nhắc được gửi trong ứng dụng.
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
      ) : isMobile ? (
        <MobileCards
          data={reminders}
          cols={columns}
          pageSize={10}
          empty="Chưa có ghi chú hoặc lịch nhắc."
        />
      ) : (
        <Table<IAdminReminder>
          rowKey="Id"
          columns={columns}
          dataSource={reminders}
          scroll={{ x: 780 }}
          pagination={{ pageSize: 10, showSizeChanger: true }}
          locale={{ emptyText: 'Chưa có ghi chú hoặc lịch nhắc.' }}
        />
      )}

      <Modal
        title={editingId ? 'Sửa ghi chú / lịch nhắc' : 'Thêm ghi chú / sự kiện'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
        confirmLoading={saving}
        destroyOnHidden
        styles={{
          body: { maxHeight: 'calc(100vh - 280px)', overflowY: 'auto' },
        }}
      >
        <Form<ReminderFormValues>
          form={form}
          layout="vertical"
          onFinish={submit}
        >
          <Form.Item
            label="Tiêu đề"
            name="Title"
            dependencies={['Note']}
            rules={[
              {
                validator: async () => {
                  if (
                    !form.getFieldValue('Title')?.trim() &&
                    !form.getFieldValue('Note')?.trim()
                  ) {
                    throw new Error('Nhập tiêu đề hoặc ghi chú.');
                  }
                },
              },
              { max: 200, message: 'Tiêu đề tối đa 200 ký tự.' },
            ]}
          >
            <Input
              maxLength={200}
              showCount
              placeholder="Có thể bỏ trống nếu đã có ghi chú"
            />
          </Form.Item>
          <Form.Item
            label="Ghi chú"
            name="Note"
            dependencies={['Title']}
            rules={[{ max: 1500, message: 'Ghi chú tối đa 1500 ký tự.' }]}
          >
            <Input.TextArea rows={4} maxLength={1500} showCount />
          </Form.Item>
          <Form.Item label="Kiểu nhắc hẹn" name="OnlyMe">
            <Radio.Group
              options={[
                { value: false, label: 'Tất cả admin và thư ký' },
                { value: true, label: 'Chỉ mình tôi' },
              ]}
            />
          </Form.Item>
          <Form.Item
            label="Lịch"
            name="CalendarType"
            rules={[{ required: true }]}
          >
            <Select
              options={calendarTypeOptions}
              onChange={(value: 'Solar' | 'Lunar') => {
                // Giờ nằm chung ô ngày ở dương lịch, nằm ô riêng ở âm lịch.
                const time =
                  form.getFieldValue(
                    value === 'Solar' ? 'RemindTime' : 'EventDate'
                  ) ?? toTime('08:00');
                pickOtherTime();
                form.setFieldValue('CalendarType', value);
                if (value === 'Lunar') {
                  form.setFieldValue('RemindTime', time);
                } else {
                  form.setFieldsValue({
                    EventDate: dayjs().hour(time.hour()).minute(time.minute()),
                    LunarDay: undefined,
                    LunarMonth: undefined,
                    LunarYear: undefined,
                  });
                }
              }}
            />
          </Form.Item>
          {calendarType === 'Solar' ? (
            <>
              <Form.Item label="Chọn thời gian">
                <Space wrap>
                  {quickTimes.map((item) => (
                    <Button
                      key={item.label}
                      htmlType="button"
                      type={quickTime === item.label ? 'primary' : 'default'}
                      aria-pressed={quickTime === item.label}
                      onClick={() => pickQuickTime(item)}
                    >
                      {item.label}
                    </Button>
                  ))}
                  <Button
                    htmlType="button"
                    type={quickTime === OTHER_TIME ? 'primary' : 'default'}
                    aria-pressed={quickTime === OTHER_TIME}
                    onClick={() => {
                      pickOtherTime();
                      setPickerOpen(true);
                    }}
                  >
                    {OTHER_TIME}
                  </Button>
                </Space>
              </Form.Item>
              <Form.Item
                label="Ngày và giờ nhắc"
                name="EventDate"
                rules={[
                  { required: true, message: 'Vui lòng chọn ngày và giờ.' },
                ]}
              >
                <DatePicker
                  className="w-full"
                  format="DD/MM/YYYY [lúc] HH:mm"
                  showTime={{ format: 'HH:mm' }}
                  needConfirm={false}
                  open={pickerOpen}
                  onOpenChange={setPickerOpen}
                  onChange={pickOtherTime}
                  getPopupContainer={() => document.body}
                />
              </Form.Item>
            </>
          ) : (
            <>
              <Space.Compact block>
                <Form.Item
                  label="Ngày âm"
                  name="LunarDay"
                  rules={[{ required: true, message: 'Nhập ngày âm.' }]}
                  className="w-1/3"
                >
                  <InputNumber min={1} max={30} className="w-full" />
                </Form.Item>
                <Form.Item
                  label="Tháng âm"
                  name="LunarMonth"
                  rules={[{ required: true, message: 'Nhập tháng âm.' }]}
                  className="w-1/3"
                >
                  <InputNumber min={1} max={12} className="w-full" />
                </Form.Item>
                <Form.Item
                  label="Năm âm"
                  name="LunarYear"
                  rules={[{ required: true, message: 'Nhập năm âm.' }]}
                  className="w-1/3"
                >
                  <InputNumber min={1800} max={2200} className="w-full" />
                </Form.Item>
              </Space.Compact>
              <Form.Item
                label="Giờ nhắc"
                name="RemindTime"
                rules={[{ required: true, message: 'Vui lòng chọn giờ nhắc.' }]}
              >
                <TimePicker
                  className="w-full"
                  format="HH:mm"
                  getPopupContainer={() => document.body}
                />
              </Form.Item>
            </>
          )}
          <Form.Item name="IsBirthday" valuePropName="checked">
            <Checkbox
              onChange={(event) => {
                if (event.target.checked)
                  form.setFieldValue('RepeatType', 'Yearly');
              }}
            >
              Sinh nhật (lặp hằng năm)
            </Checkbox>
          </Form.Item>
          <Form.Item label="Lặp lại" name="RepeatType">
            <Select options={repeatOptions} disabled={birthday} />
          </Form.Item>
          <Form.Item
            label="Gửi nhắc trong ứng dụng trước"
            name="ReminderDaysBefore"
            rules={[{ type: 'array' }]}
          >
            <Select
              mode="multiple"
              options={leadTimeOptions}
              labelRender={({ value }) => leadLabel(Number(value))}
              tagRender={({ value, closable, onClose }) => (
                <Tag closable={closable} onClose={onClose}>
                  {leadLabel(Number(value))}
                </Tag>
              )}
              maxCount={10}
              placeholder="Không gửi nhắc"
            />
          </Form.Item>
          <Form.Item label="Tùy chỉnh mốc nhắc">
            <Space.Compact block>
              <InputNumber
                min={1}
                max={365}
                precision={0}
                value={customAmount}
                onChange={setCustomAmount}
                placeholder="Số"
                aria-label="Số ngày hoặc tuần nhắc trước"
              />
              <Select
                value={customUnit}
                onChange={setCustomUnit}
                options={[
                  { value: 1, label: 'ngày trước' },
                  { value: 7, label: 'tuần trước' },
                ]}
                style={{ width: 140 }}
                aria-label="Đơn vị"
              />
              <Button htmlType="button" onClick={addCustomLead}>
                Thêm
              </Button>
            </Space.Compact>
          </Form.Item>
          <Form.Item name="IsActive" valuePropName="checked">
            <Switch checkedChildren="Bật" unCheckedChildren="Tắt" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
