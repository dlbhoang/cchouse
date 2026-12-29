"use client";

import { Button, Checkbox, DatePicker, Form, InputNumber, Popconfirm, Select, Space, Spin, Switch, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import Link from "next/link";
import { useState } from "react";
import TableBase from "@/lib/components/shared/TableBase";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import roleApi from "@/services/api/roleApi";
import propVerifyApi, {
  type EVerifyResult,
  type IVerifyConfig,
  type IVerifyLog,
  type IVerifyLogOpts,
  type IVerifyReview,
  type IVerifyStaff,
  verifyResultOptions,
} from "@/services/property/propVerifyApi";

const DAY = "YYYY-MM-DD";
const time = (value: string | null) => (value ? dayjs(value).format("HH:mm DD/MM/YYYY") : "—");
const propLink = (id: number, text: string) => <Link href={`${AppRoutes.property.url}/${id}`}>{text}</Link>;

function ResultTag({ value }: { value: EVerifyResult | null }) {
  const option = verifyResultOptions.find((x) => x.value === value);
  return option ? <Tag color={option.color}>{option.label}</Tag> : <>—</>;
}

/** Gọi API ghi rồi tải lại số liệu; axiosClient tự báo thành công hoặc lỗi. */
const run = (action: Promise<unknown>) => action.then(propVerifyApi.refresh).catch(() => undefined);

export function StaffTab() {
  const [date, setDate] = useState(() => dayjs().format(DAY));
  const { data, isLoading } = propVerifyApi.useStaff(date);
  const columns: ColumnsType<IVerifyStaff> = [
    { title: "Nhân viên", dataIndex: "UserAdminName", width: 180 },
    { title: "Đang giữ", dataIndex: "Owned", width: 90 },
    { title: "Đến hạn", dataIndex: "Due", width: 90 },
    { title: "Chỉ tiêu ngày", width: 110, render: (_, row) => `${row.Done}/${row.Target}` },
    {
      title: "Không nghe máy",
      width: 140,
      // Tỷ lệ cao bất thường là dấu hiệu cần gọi kiểm tra ngẫu nhiên.
      render: (_, row) => (row.Calls ? `${row.NoAnswer}/${row.Calls} (${Math.round((row.NoAnswer / row.Calls) * 100)}%)` : "—"),
    },
    {
      title: "Đang nợ",
      width: 160,
      render: (_, row) => (row.DebtMissing > 0 && row.DebtDate ? `${row.DebtMissing} cuộc ngày ${dayjs(row.DebtDate).format("DD/MM")}` : "—"),
    },
    {
      title: "Nguồn tổng",
      width: 190,
      render: (_, row) =>
        row.Locked ? (
          <Space>
            <Tag color="red">Đang khóa</Tag>
            <Popconfirm
              title={`Mở khóa cho ${row.UserAdminName}?`}
              description="Bỏ qua chỉ tiêu còn thiếu của ngày đang nợ."
              okText="Mở khóa"
              cancelText="Đóng"
              onConfirm={() => run(propVerifyApi.unlock(row.UserAdminId))}
            >
              <Button size="small">Mở khóa</Button>
            </Popconfirm>
          </Space>
        ) : (
          <Tag color="green">Đang mở</Tag>
        ),
    },
  ];

  return (
    <>
      <DatePicker
        className="!mb-3"
        allowClear={false}
        format="DD/MM/YYYY"
        value={dayjs(date)}
        disabledDate={(day) => day.isAfter(dayjs(), "day")}
        onChange={(day) => setDate(day.format(DAY))}
      />
      <TableBase
        // TableBase lấy "Id" làm khóa dòng.
        data={data?.data.map((x) => ({ ...x, Id: x.UserAdminId })) ?? []}
        cols={columns}
        loading={isLoading}
        searchOptions={{ pageIndex: 1, pageSize: 1000 }}
        showPagination={false}
        scrollX={960}
        mobileCards
      />
    </>
  );
}

export function PendingTab() {
  const { data, isLoading } = propVerifyApi.usePending();
  const columns: ColumnsType<IVerifyReview> = [
    { title: "Bất động sản", width: 280, render: (_, row) => propLink(row.Id, `#${row.Id} · ${row.Address}`) },
    { title: "Nhân viên", dataIndex: "UserAdminName", width: 160 },
    { title: "Kết quả", width: 140, render: (_, row) => <ResultTag value={row.Result} /> },
    { title: "Ghi chú", dataIndex: "Note", width: 240 },
    { title: "Gọi lúc", width: 150, render: (_, row) => time(row.CalledAt) },
    {
      title: "Thao tác",
      width: 170,
      render: (_, row) => (
        <Popconfirm
          title="Trả căn này về danh sách gọi?"
          description="Sửa số điện thoại trước nếu số đang sai."
          okText="Trả về"
          cancelText="Đóng"
          onConfirm={() => run(propVerifyApi.returnToStaff(row.Id))}
        >
          <Button size="small">Trả về nhân viên</Button>
        </Popconfirm>
      ),
    },
  ];
  return (
    <TableBase
      data={data?.data ?? []}
      cols={columns}
      loading={isLoading}
      searchOptions={{ pageIndex: 1, pageSize: 1000 }}
      showPagination={false}
      scrollX={1140}
      mobileCards
    />
  );
}

export function LogsTab() {
  const [opts, setOpts] = useState<IVerifyLogOpts>({ pageIndex: 1, pageSize: 20 });
  const { data, isLoading } = propVerifyApi.useLogs(opts);
  const { data: staff } = propVerifyApi.useStaff(dayjs().format(DAY));
  const filter = (value: Partial<IVerifyLogOpts>) => setOpts((old) => ({ ...old, ...value, pageIndex: 1 }));
  const columns: ColumnsType<IVerifyLog> = [
    { title: "Gọi lúc", width: 150, render: (_, row) => time(row.CalledAt) },
    { title: "Nhân viên", dataIndex: "UserAdminName", width: 170 },
    { title: "Căn", width: 90, render: (_, row) => propLink(row.PropId, `#${row.PropId}`) },
    { title: "Kết quả", width: 140, render: (_, row) => <ResultTag value={row.Result} /> },
    { title: "Ghi chú", dataIndex: "Note", width: 280 },
    { title: "Tính cho ngày", width: 130, render: (_, row) => dayjs(row.CountedDate).format("DD/MM/YYYY") },
  ];
  return (
    <>
      <Space wrap className="!mb-3">
        <Select
          allowClear
          showSearch
          optionFilterProp="label"
          className="w-52"
          placeholder="Nhân viên"
          options={staff?.data.map((x) => ({ value: x.UserAdminId, label: x.UserAdminName }))}
          onChange={(userAdminId?: number) => filter({ userAdminId })}
        />
        <Select
          allowClear
          className="w-44"
          placeholder="Kết quả"
          options={verifyResultOptions}
          onChange={(result?: EVerifyResult) => filter({ result })}
        />
        <DatePicker.RangePicker
          format="DD/MM/YYYY"
          onChange={(range) => filter({ from: range?.[0]?.format(DAY), to: range?.[1]?.format(DAY) })}
        />
      </Space>
      <TableBase
        data={data?.data ?? []}
        cols={columns}
        total={data?.totalRow ?? 0}
        loading={isLoading}
        searchOptions={opts}
        onPageIndexChange={(pageIndex, pageSize) => setOpts((old) => ({ ...old, pageIndex, pageSize }))}
        scrollX={960}
        mobileCards
      />
    </>
  );
}

const weekDays = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"].map((label, value) => ({ label, value }));

export function ConfigTab() {
  const { data } = propVerifyApi.useConfig();
  const { data: roles } = roleApi.useGet({ pageIndex: 1, pageSize: 1000 });
  const [saving, setSaving] = useState(false);
  if (!data) return <Spin />;

  const save = async (values: IVerifyConfig) => {
    setSaving(true);
    await run(propVerifyApi.saveConfig(values));
    setSaving(false);
  };

  return (
    <Form<IVerifyConfig> layout="vertical" className="max-w-xl" initialValues={data.data} onFinish={save}>
      <Form.Item name="CycleDays" label="Gọi lại sau bao nhiêu ngày" rules={[{ required: true, message: "Nhập số ngày" }]}>
        <InputNumber min={1} max={60} precision={0} addonAfter="ngày" />
      </Form.Item>
      <Form.Item name="DailyTarget" label="Số cuộc tối đa mỗi ngày" rules={[{ required: true, message: "Nhập số cuộc" }]}>
        <InputNumber min={1} max={500} precision={0} addonAfter="cuộc" />
      </Form.Item>
      <Form.Item
        name="RestrictEnabled"
        label="Khóa nguồn tổng khi thiếu chỉ tiêu"
        valuePropName="checked"
        extra="Tắt thì vẫn giao danh sách và ghi nhận, nhưng không khóa ai."
      >
        <Switch />
      </Form.Item>
      <Form.Item name="ExemptRoleIds" label="Vai trò được miễn">
        <Select mode="multiple" optionFilterProp="label" options={roles?.map((x) => ({ value: x.Id, label: x.Name }))} />
      </Form.Item>
      <Form.Item name="WeeklyOffDays" label="Ngày nghỉ hằng tuần" extra="Ngày lễ và ngày nghỉ phép đã duyệt tự động không tính.">
        <Checkbox.Group options={weekDays} />
      </Form.Item>
      <Button type="primary" htmlType="submit" loading={saving}>
        Lưu cấu hình
      </Button>
    </Form>
  );
}
