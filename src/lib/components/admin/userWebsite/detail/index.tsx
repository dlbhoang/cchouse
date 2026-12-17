import {
  Button,
  Card,
  Descriptions,
  type DescriptionsProps,
  Input,
  Modal,
  Radio,
  Space,
  Tag,
  Typography,
} from "antd";
import { useRouter } from "next/navigation";
import { useState } from "react";
import BtnConfirm from "@/lib/components/shared/BtnConfirm";
import RenderPhone from "@/lib/components/shared/CustomRender/RenderPhone";
import ImagesPreview from "@/lib/components/shared/ImagesPreview";
import { NotiBase } from "@/lib/components/shared/NotiBase";
import { FormatDate } from "@/lib/core/utils/myFormat";
import { useAdminContext } from "@/lib/stored";
import { fileServices } from "@/services/api/services/fileServices";
import type { IUserWebsiteResponse } from "@/services/api/userWebsite/model";
import userWebsiteApi from "@/services/api/userWebsite/userWebsiteApi";

type Props = {
  data: IUserWebsiteResponse;
};

const { Text } = Typography;

const REJECT_REASONS = [
  "Số điện thoại không đúng",
  "Spam thông tin nhiều lần",
  "Thông tin cá nhân không rõ ràng",
];
const OTHER_REASON = "Khác";

const UseWebsiteDetail = ({ data }: Props) => {
  const { enumList } = useAdminContext();
  const router = useRouter();
  const { Sex } = enumList;
  const demand = data?.UserWebsiteDemand;
  const [note, setNote] = useState("");
  const [reason, setReason] = useState<string>();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejecting, setRejecting] = useState(false);

  const reject = async () => {
    const text = reason === OTHER_REASON ? note.trim() : reason;
    if (!data.Id) return;
    if (!text) {
      NotiBase("error", "Chưa nhập lý do");
      return;
    }
    setRejecting(true);
    try {
      await userWebsiteApi.approve(data.Id, { IsApproved: false, Note: text });
      setRejectOpen(false);
      router.refresh();
    } catch (e: any) {
      NotiBase("error", e?.message);
    } finally {
      setRejecting(false);
    }
  };
  const hasSearch = !!demand && (demand.TransTypes?.length ?? 0) > 0;
  const images = [data.FrontCCCDImg, data.BackCCCDImg].filter(Boolean) as string[];
  // Họ tên và đối tượng đã có trên banner; CCCD, giới thiệu chỉ hiện khi có dữ liệu.
  const items: DescriptionsProps["items"] = [
    {
      key: "dob",
      label: "Ngày sinh",
      children: data.Dob ? FormatDate(data.Dob.toString()) : "Chưa cập nhật",
    },
    {
      key: "sex",
      label: "Giới tính",
      children: Sex.find((x) => x.Value === data.Gender)?.Name ?? "Chưa cập nhật",
    },
    { key: "email", label: "Email", children: data.Email || "Chưa cập nhật" },
    {
      key: "phone",
      label: "Điện thoại",
      children: (
        <Space>
          <RenderPhone phones={data.Phone ? [data.Phone] : undefined} />
          <Tag color={data.IsVerifiedPhone ? "success" : "default"}>
            {data.IsVerifiedPhone ? "Đã xác thực" : "Chưa xác thực"}
          </Tag>
        </Space>
      ),
    },
    { key: "status", label: "Trạng thái", children: data.StatusName },
    // shortcut: website members have no certificate field yet; bind it once the API stores one.
    { key: "certificate", label: "Chứng chỉ hành nghề", children: "Chưa cập nhật" },
    {
      key: "demand",
      label: "Mục đích / Nhu cầu",
      children: demand?.BasicDemandNames?.join(", ") || "Chưa cập nhật",
    },
    ...(hasSearch
      ? [
          {
            key: "search",
            label: "Tìm bất động sản",
            children: (
              <Space direction="vertical">
                <Text>
                  Khu vực:{" "}
                  {[...(demand.DistrictNames ?? []), demand.ProvinceName].filter(Boolean).join(", ") || "Chưa cập nhật"}
                </Text>
                <Text>Khoảng giá mua: {`${demand.PriceSellFrom} - ${demand.PriceSellTo} tỷ`}</Text>
                <Text>Khoảng giá thuê: {`${demand.PriceRentFrom} - ${demand.PriceRentTo} triệu`}</Text>
              </Space>
            ),
          },
        ]
      : []),
    ...(images.length
      ? [
          {
            key: "cccd",
            label: "CCCD",
            children: <ImagesPreview imgWidth={100} images={fileServices.mapFromString(images) || []} />,
          },
        ]
      : []),
    ...(data.About ? [{ key: "about", label: "Tự giới thiệu", children: data.About }] : []),
  ];

  return (
    <>
      {/* body có overflow nên sticky không dính: thanh duyệt dùng fixed, chừa chỗ bên dưới thẻ */}
      <Card className={`user-website-info-card ${data.StatusName === "Chờ duyệt" ? "mb-20" : ""}`}>
        <Descriptions
          items={items}
          column={1}
          colon={false}
          styles={{ label: { width: 170, maxWidth: "40%", color: "#737373" }, content: { fontWeight: 600 } }}
        />
      </Card>
      {data?.StatusName === "Chờ duyệt" && (
        <div className="member-approve-bar fixed bottom-0 left-0 right-0 z-10 flex md:left-[var(--sidebar-width-icon,3rem)] flex-wrap items-center justify-end gap-3 border-t border-[#e5e5e5] bg-white px-4 py-3">
          <Text type="secondary" className="mr-auto">Đã nhận thông tin xác thực</Text>
          <Button type="primary" danger onClick={() => setRejectOpen(true)}>
            Từ chối
          </Button>
          <BtnConfirm
            btnText="Duyệt"
            btnType="primary"
            type="text"
            title="Xác nhận duyệt tài khoản?"
            description="Sau khi duyệt, tài khoản sẽ có thể đăng tin bất động sản"
            onOkClick={async () => {
              if (data.Id) {
                await userWebsiteApi.approve(data.Id, { IsApproved: true, Note: "" });
                router.refresh();
              }
            }}
          />
        </div>
      )}
      <Modal
        title="LÝ DO TỪ CHỐI"
        open={rejectOpen}
        onCancel={() => setRejectOpen(false)}
        onOk={reject}
        confirmLoading={rejecting}
        okText="Xác nhận"
        cancelText="Đóng"
        destroyOnHidden
      >
        <Radio.Group value={reason} onChange={(e) => setReason(e.target.value)}>
          <Space direction="vertical">
            {[...REJECT_REASONS, OTHER_REASON].map((item) => (
              <Radio key={item} value={item}>{item}</Radio>
            ))}
          </Space>
        </Radio.Group>
        {reason === OTHER_REASON && (
          <Input.TextArea
            className="mt-3"
            aria-label="Lý do khác"
            placeholder="Lý do từ chối"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        )}
      </Modal>
    </>
  );
};

export default UseWebsiteDetail;
