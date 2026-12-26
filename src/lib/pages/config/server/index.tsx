"use client";
import { Modal as LucideModal, TimePicker as LucideTimePicker } from "@/lib/components/antd-lucide";

import {Form, Input, Space, Typography} from "antd";
import dayjs from "dayjs";
import { Server, Save, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { appConst } from "@/lib/core/configs/appConst";
import { DEFAULT_WORK_TIME, isTimeOrderValid } from "@/lib/core/utils/work-time";
import type { IConfig, IWorkTime } from "@/lib/interfaces/base/IBase";
import serverConfigApi from "@/services/api/serverConfigApi";
import utilsApi from "@/services/api/utilsApi";

type ServerConfigForm = { ServerIp: string; WorkTime: IWorkTime };
type WorkTimeKey = keyof IWorkTime;

const WORK_SHIFTS: { label: string; from: WorkTimeKey; to: WorkTimeKey; after?: WorkTimeKey }[] = [
  { label: "Thứ 2 đến Thứ 6 - Buổi sáng", from: "MorningFrom", to: "MorningTo" },
  { label: "Thứ 2 đến Thứ 6 - Buổi chiều", from: "AfternoonFrom", to: "AfternoonTo", after: "MorningTo" },
  { label: "Thứ 7 - Buổi sáng", from: "SaturdayFrom", to: "SaturdayTo" },
];

// Form giữ giờ ở dạng chuỗi HH:mm như API.
const timeField = {
  getValueProps: (value?: string) => ({ value: value ? dayjs(value, appConst.TIME_FORMAT) : undefined }),
  getValueFromEvent: (_: unknown, text: string) => text,
};

type ServerConfigModalProps = {
  open: boolean;
  onClose: () => void;
};

const ServerConfigModal = ({ open, onClose }: ServerConfigModalProps) => {
  const [form] = Form.useForm<ServerConfigForm>();
  const [saved, setSaved] = useState<{ ServerIp: string; config: IConfig }>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;

    setLoading(true);
    setSaved(undefined);
    // Lỗi tải: axiosClient đã báo; nút Lưu khoá vì lưu thiếu cấu hình cũ sẽ xoá mất nó.
    Promise.all([serverConfigApi.getServerIp(), utilsApi.getConfig()])
      .then(([ip, { data: config }]) => {
        if (!config) return;
        form.setFieldsValue({ ServerIp: ip.data, WorkTime: config.WorkTime ?? DEFAULT_WORK_TIME });
        setSaved({ ServerIp: ip.data, config });
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, [form, open]);

  const handleSubmit = async ({ ServerIp, WorkTime }: ServerConfigForm) => {
    if (!saved) return;
    setSaving(true);
    try {
      const config = { ...saved.config, WorkTime };
      await utilsApi.putConfig(config);
      setSaved({ ...saved, config });
      // Chỉ gửi IP khi có đổi: IP này dùng để kiểm tra truy cập.
      if (ServerIp.trim() !== saved.ServerIp) {
        const result = await serverConfigApi.updateServerIp(ServerIp.trim());
        form.setFieldsValue({ ServerIp: result.data });
        setSaved({ ServerIp: result.data, config });
      }
    } catch {
      // axiosClient đã hiện thông báo thành công/lỗi.
    } finally {
      setSaving(false);
    }
  };

  return (
    <LucideModal
      title={
        <Space align="start" size={14}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 44,
              height: 44,
              borderRadius: 12,
              background: "linear-gradient(135deg, #0688f0 0%, #0d74ce 100%)",
              boxShadow: "0 4px 12px rgba(37, 99, 235, 0.25)",
              flexShrink: 0,
            }}
          >
            <Server size={22} color="#fff" />
          </div>
          <div>
            <Typography.Title level={4} style={{ margin: 0, color: "#1e293b" }}>
              Cấu hình máy chủ
            </Typography.Title>
            <Typography.Text type="secondary" style={{ fontSize: 13 }}>
              Địa chỉ IP dùng để kiểm tra truy cập và giờ làm việc cố định
            </Typography.Text>
          </div>
        </Space>
      }
      open={open}
      onCancel={onClose}
      footer={null}
      destroyOnHidden
      styles={{
        header: { paddingBottom: 20, marginBottom: 8 },
        content: { borderRadius: 16, padding: "28px 28px 24px" },
      }}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        requiredMark={false}
        style={{ marginTop: 8 }}
      >
        <Form.Item
          label={<span style={{ fontWeight: 500, color: "#334155" }}>Địa chỉ IP máy chủ</span>}
          name="ServerIp"
          rules={[{ required: true, message: "Vui lòng nhập địa chỉ IP" }]}
        >
          <Input
            size="large"
            prefix={<Server size={16} style={{ color: "#0688f0", marginRight: 4 }} />}
            placeholder="Ví dụ: 123.21.135.237"
            disabled={loading}
            style={{ borderRadius: 10 }}
          />
        </Form.Item>

        <Typography.Text strong style={{ display: "block", marginBottom: 12, color: "#334155" }}>
          Giờ làm việc cố định
        </Typography.Text>
        {WORK_SHIFTS.map(({ label, from, to, after }) => (
          <Form.Item
            key={from}
            label={<span style={{ fontWeight: 500, color: "#334155" }}>{label}</span>}
            style={{ marginBottom: 0 }}
          >
            <Space align="start">
              <Form.Item
                {...timeField}
                name={["WorkTime", from]}
                dependencies={after ? [["WorkTime", after]] : undefined}
                rules={[
                  { required: true, message: "Vui lòng chọn giờ" },
                  {
                    validator: async (_, value: string) => {
                      if (after && !isTimeOrderValid(form.getFieldValue(["WorkTime", after]), value, true))
                        throw new Error("Phải từ giờ nghỉ buổi sáng trở đi");
                    },
                  },
                ]}
              >
                <LucideTimePicker showNow={false} allowClear={false} needConfirm={false} format={appConst.TIME_FORMAT} disabled={loading} aria-label={`${label}, từ`} />
              </Form.Item>
              <Form.Item
                {...timeField}
                name={["WorkTime", to]}
                dependencies={[["WorkTime", from]]}
                rules={[
                  { required: true, message: "Vui lòng chọn giờ" },
                  {
                    validator: async (_, value: string) => {
                      if (!isTimeOrderValid(form.getFieldValue(["WorkTime", from]), value))
                        throw new Error("Phải sau giờ bắt đầu");
                    },
                  },
                ]}
              >
                <LucideTimePicker showNow={false} allowClear={false} needConfirm={false} format={appConst.TIME_FORMAT} disabled={loading} aria-label={`${label}, đến`} />
              </Form.Item>
            </Space>
          </Form.Item>
        ))}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 24 }}>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg"
          >
            Hủy
          </Button>
          <Button
            type="submit"
            disabled={saving || loading || !saved}
            className="rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? (
              <Save size={16} className="animate-spin" />
            ) : (
              <CheckCircle2 size={16} />
            )}
            {saving ? "Đang lưu..." : "Lưu cấu hình"}
          </Button>
        </div>
      </Form>
    </LucideModal>
  );
};

export default ServerConfigModal;