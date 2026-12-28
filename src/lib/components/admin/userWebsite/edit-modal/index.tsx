import { DatePicker, Form, Input, Modal, Select } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { useState } from "react";
import { useAdminContext } from "@/lib/stored";
import type { IUserWebsiteResponse } from "@/services/api/userWebsite/model";
import userWebsiteApi from "@/services/api/userWebsite/userWebsiteApi";

type Props = {
  data: IUserWebsiteResponse;
  onClose: () => void;
  onSaved: () => void;
};

type FormValues = {
  FullName: string;
  Email?: string;
  Gender?: number;
  Dob?: Dayjs | null;
  About?: string;
};

// API giữ nguyên SĐT đăng nhập và loại tài khoản nên form không cho sửa hai mục này.
const UserWebsiteEditModal = ({ data, onClose, onSaved }: Props) => {
  const { enumList } = useAdminContext();
  const [form] = Form.useForm<FormValues>();
  const [saving, setSaving] = useState(false);

  const save = async (values: FormValues) => {
    setSaving(true);
    try {
      await userWebsiteApi.update(Number(data.Id), {
        ...values,
        Id: data.Id,
        Type: data.Type,
        Phone: data.Phone,
        Email: values.Email?.trim() || null,
        Dob: values.Dob ? values.Dob.format("YYYY-MM-DD") : null,
      });
      onSaved();
      onClose();
    } catch {
      // axiosClient đã báo lỗi, giữ form để sửa lại.
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      title="CHỈNH SỬA THÔNG TIN THÀNH VIÊN"
      okText="Lưu thay đổi"
      cancelText="Đóng"
      confirmLoading={saving}
      onOk={form.submit}
      onCancel={onClose}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={save}
        initialValues={{
          FullName: data.FullName,
          Email: data.Email ?? undefined,
          Gender: data.Gender ?? undefined,
          Dob: data.Dob ? dayjs(data.Dob) : undefined,
          About: data.About,
        }}
      >
        <Form.Item label="Họ tên" name="FullName" rules={[{ required: true, whitespace: true, message: "Vui lòng nhập họ tên" }]}>
          <Input maxLength={150} />
        </Form.Item>
        <Form.Item label="Điện thoại">
          <Input value={data.Phone} disabled aria-label="Điện thoại" />
        </Form.Item>
        <Form.Item label="Email" name="Email" rules={[{ type: "email", message: "Email không hợp lệ" }]}>
          <Input maxLength={150} />
        </Form.Item>
        <Form.Item label="Giới tính" name="Gender">
          <Select allowClear placeholder="Chưa cập nhật" options={enumList.Sex.map((x) => ({ value: x.Value, label: x.Name }))} />
        </Form.Item>
        <Form.Item label="Ngày sinh" name="Dob">
          <DatePicker className="w-full" format="DD/MM/YYYY" disabledDate={(date) => date.isAfter(dayjs())} />
        </Form.Item>
        <Form.Item label="Tự giới thiệu" name="About">
          <Input.TextArea rows={4} maxLength={2000} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default UserWebsiteEditModal;
