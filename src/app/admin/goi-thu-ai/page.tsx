"use client";
import { Button, Form, Input, Select } from "antd";
import { useState } from "react";

type Values = { kichBan: string; tenChuNha: string; xungHo: string; diaChi: string };

export default function Page() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [room, setRoom] = useState("");

  const call = async (values: Values) => {
    // Mở tab ngay trong lúc click, nếu đợi fetch xong mới mở thì trình duyệt sẽ chặn popup.
    const tab = window.open("about:blank", "_blank");
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/admin/goi-thu-ai/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Có lỗi, vui lòng thử lại.");
      setRoom(data.room);
      if (tab) tab.location.href = data.meetUrl;
      else window.location.href = data.meetUrl;
    } catch (e) {
      tab?.close();
      setError(e instanceof Error ? e.message : "Không kết nối được.");
    }
    setLoading(false);
  };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold">Gọi thử AI</h1>
      <p className="text-muted-foreground">
        Agent AI sẽ gọi bạn như đang gọi chủ nhà. Bấm nút, cho phép dùng micro ở tab mới mở ra, rồi trả lời như chủ nhà.
      </p>
      <Form<Values>
        layout="vertical"
        onFinish={call}
        initialValues={{ kichBan: "nha_cu", tenChuNha: "Lan", xungHo: "chị", diaChi: "12 Lê Lợi, Quận 1" }}
      >
        <Form.Item name="kichBan" label="Kịch bản" rules={[{ required: true }]}>
          <Select
            options={[
              { value: "nha_cu", label: "Nhà cũ (đã từng gửi)" },
              { value: "nha_moi", label: "Nhà mới" },
              { value: "nha_thue", label: "Nhà cho thuê" },
            ]}
          />
        </Form.Item>
        <Form.Item name="tenChuNha" label="Tên chủ nhà">
          <Input maxLength={50} />
        </Form.Item>
        <Form.Item name="xungHo" label="Xưng hô">
          <Input maxLength={20} placeholder="anh, chị, cô, chú..." />
        </Form.Item>
        <Form.Item name="diaChi" label="Địa chỉ nhà">
          <Input maxLength={200} />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={loading}>
          Bắt đầu gọi thử
        </Button>
      </Form>
      <div aria-live="polite">
        {error && <p className="text-destructive">{error}</p>}
        {room && !error && (
          <p className="text-muted-foreground">
            Đã gọi vào phòng {room}. Kết quả cuộc gọi được lưu trên server agent ở results/{room}.json.
          </p>
        )}
      </div>
    </div>
  );
}
