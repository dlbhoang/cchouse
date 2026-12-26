import { Button, ConfigProvider, Empty, Flex, Input, Popconfirm, Segmented, Select, Timeline, Typography } from "antd";
import { useState } from "react";

import { Drawer } from "@/lib/components/antd-lucide";
import { FormatDateTime } from "@/lib/core/utils/myFormat";
import customerApi from "@/services/api/customer/customerApi";
import {
  ACTIVITY_MAX_LENGTH,
  ACTIVITY_STAGE_CHANGE,
  ACTIVITY_TYPES,
  CUSTOMER_STAGES,
  STAGE_LOST,
} from "@/services/api/customer/customerStage";
import { ICustomerResponse } from "@/services/api/customer/ICustomer";

type Props = {
  customer: ICustomerResponse;
  onClose: () => void;
  onStageChanged: () => unknown;
};

// Mounted per customer (key = Id), so state starts fresh each time.
const CareDrawer = ({ customer, onClose, onStageChanged }: Props) => {
  const [savedStage, setSavedStage] = useState(customer.Stage);
  const [stage, setStage] = useState(customer.Stage);
  const [reason, setReason] = useState("");
  const [type, setType] = useState(ACTIVITY_TYPES[0].value);
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  // shortcut: one growing page capped at 100 by the API, add real paging if histories get longer
  const [pageSize, setPageSize] = useState(20);
  const { data, isLoading, mutate } = customerApi.useGetActivities(customer.Id, pageSize);
  const items = data?.data ?? [];

  const run = async (action: () => Promise<unknown>) => {
    setSaving(true);
    try {
      await action();
    } catch {
      // axiosClient already shows the error; keep what the user typed
    } finally {
      setSaving(false);
    }
  };

  const saveStage = () =>
    run(async () => {
      await customerApi.setStage(customer.Id, { Stage: stage, Reason: reason });
      setSavedStage(stage);
      setReason("");
      await Promise.all([mutate(), onStageChanged()]);
    });

  const addActivity = () =>
    run(async () => {
      await customerApi.addActivity(customer.Id, { Type: type, Content: content });
      setContent("");
      await mutate();
    });

  const autoCall = () =>
    run(async () => {
      await customerApi.autoCall(customer.Id);
      await mutate();
    });

  return (
    // The app theme paints Drawer text white (for dark drawers); this one is a light form.
    <ConfigProvider theme={{ components: { Drawer: { colorText: "rgba(0, 0, 0, 0.88)" } } }}>
      <Drawer open onClose={onClose} width="min(520px, var(--app-vw100))" title={`Chăm sóc: ${customer.Name}`}>
        <Flex vertical gap={12}>
          <Flex gap={8} align="center">
            <span>Giai đoạn</span>
            <Select aria-label="Giai đoạn" className="flex-1" value={stage} onChange={setStage} options={CUSTOMER_STAGES} />
            <Button onClick={saveStage} loading={saving} disabled={stage === savedStage || (stage === STAGE_LOST && !reason.trim())}>
              Cập nhật
            </Button>
          </Flex>
          {stage !== savedStage && (
            <Input
              aria-label="Lý do"
              placeholder={stage === STAGE_LOST ? "Lý do không thành (bắt buộc)" : "Lý do (không bắt buộc)"}
              maxLength={500}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          )}

          <Popconfirm
            title="Gọi tự động cho khách này?"
            description="Trợ lý AI sẽ gọi theo kịch bản; kết quả tự ghi vào lịch sử."
            okText="Gọi"
            cancelText="Hủy"
            onConfirm={autoCall}
          >
            <Button loading={saving}>Gọi tự động (AI)</Button>
          </Popconfirm>

          <Segmented block options={ACTIVITY_TYPES} value={type} onChange={(value) => setType(Number(value))} />
          <Input.TextArea
            aria-label="Nội dung chăm sóc"
            placeholder="Nội dung"
            rows={3}
            showCount
            maxLength={ACTIVITY_MAX_LENGTH}
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <Button type="primary" onClick={addActivity} loading={saving} disabled={!content.trim()}>
            Lưu
          </Button>

          <Typography.Title level={5}>Lịch sử</Typography.Title>
          {items.length === 0 ? (
            <Empty description={isLoading ? "Đang tải..." : "Chưa có lịch sử"} />
          ) : (
            <Timeline
              items={items.map((item) => ({
                key: item.Id,
                color: item.Type === ACTIVITY_STAGE_CHANGE ? "green" : "blue",
                children: (
                  <>
                    <Typography.Text type="secondary">
                      {FormatDateTime(item.CreatedDate)} · {item.UserAdminName} ·{" "}
                      {ACTIVITY_TYPES.find((t) => t.value === item.Type)?.label ?? "Đổi giai đoạn"}
                    </Typography.Text>
                    <Typography.Paragraph className="whitespace-pre-wrap">{item.Content}</Typography.Paragraph>
                  </>
                ),
              }))}
            />
          )}
          {items.length < (data?.totalRow ?? 0) && pageSize < 100 && (
            <Button onClick={() => setPageSize(pageSize + 20)}>Xem thêm</Button>
          )}
        </Flex>
      </Drawer>
    </ConfigProvider>
  );
};

export default CareDrawer;
