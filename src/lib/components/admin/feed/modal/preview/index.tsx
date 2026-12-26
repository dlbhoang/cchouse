import { Modal as LucideModal } from "@/lib/components/antd-lucide";
import {DatePicker as LucideDatePicker, TimePicker as LucideTimePicker } from "@/lib/components/antd-lucide";
import { Avatar, Button, Card, Col, Input, Row, Space, Tag, message } from "antd";
import { RcFile } from "antd/es/upload";
import dayjs, { Dayjs } from "dayjs";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";

import BtnConfirm from "@/lib/components/shared/BtnConfirm";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import {
  DisabledDate,
  FormatDateSubmit,
} from "@/lib/core/utils/myFormat";
import { useAdminContext } from "@/lib/stored";
import feedApi from "@/services/api/feed/feedApi";
import { IFeedResponse } from "@/services/api/feed/IFeed";
import { fileServices } from "@/services/api/services/fileServices";
import ConsultantContact from "../../../property/consultantContact";

import { tagColor } from "../../utils";
import ImageZone from "./ImageZone";
import "./feed-detail-page.css";
import Characteristics from "./Characteristics";
import FeedDescription from "./Description";
import FeedSummary from "./Summary";
import FeedInformation from "./Information";
import FeedNotice from "./Notice";
import TransferCosts from "./TransferCosts";
import FeedLocationMap from "./LocationMap";
import GalleryActions from "./GalleryActions";
import FeedApprovedCard from "./ApprovedCard";
import { hasMapCoordinates } from "@/lib/core/utils/map-coordinates";
import type { INotiResponse } from "@/services/api/notifications/INoti";

const { TextArea } = Input;
const rejectionReasons = [
  "Hình ảnh dính logo",
  "Từ ngữ mang tính xúc phạm",
  "Hình không có thật",
  "Thông tin không chính xác",
  "Dùng ký tự đặc biệt",
];


type Props = {
  isModalOpen: boolean;
  data: IFeedResponse;
  readOnly?: boolean;
  showEdit?: boolean;
  asPage?: boolean;
  moderationNotification?: INotiResponse;
  handleCancel: () => void;
  onSubmit: () => void;
};

// eslint-disable-next-line complexity
const FeedModalPreview = ({
  isModalOpen,
  data,
  readOnly = false,
  showEdit = false,
  asPage = false,
  moderationNotification,
  handleCancel,
  onSubmit,
}: Props) => {
  const refDate = useRef<Dayjs>(undefined);
  const { enumList, managedUsers } = useAdminContext();
  const [reason, setReason] = useState<string>();
  const { data: session } = useSession();
  const isAdminOrModOrManager =
    [1, 2].includes(session?.user?.RoleId ?? 0) ||
    managedUsers.some((x) => x.Id === data.Author?.Id);

  const [images, setImages] = useState<string[]>([]);
  const [liveData, setLiveData] = useState<IFeedResponse>(data);
  const moderationReview = Boolean(moderationNotification);
  const approved = liveData.Status === 1 || liveData.StatusName === "Đang hiển thị";
  const rejected = liveData.Status === 3 || /từ chối/i.test(liveData.StatusName ?? "");
  const moderationTitle = approved
    ? "✅ Bất động sản đã được duyệt"
    : rejected
      ? "📋 Yêu cầu cập nhật đủ thông tin bất động sản"
      : moderationNotification?.Title ?? "Bất động sản mới chờ duyệt";

  useEffect(() => {
    setLiveData(data);
  }, [data]);

  // Khi mở modal, luôn lấy lại trạng thái mới nhất từ server thay vì
  // tin vào dữ liệu cũ trong danh sách (list có thể đã lỗi thời nếu
  // tin vừa được đổi trạng thái ở nơi khác/tab khác).
  useEffect(() => {
    const refetch = async () => {
      if (isModalOpen && data?.Id && !asPage) {
        try {
          const res = await feedApi.getById(data.Id);
          if (res?.data) setLiveData(res.data);
        } catch {
          // nếu lấy lỗi thì vẫn dùng data cũ, không chặn việc xem tin
        }
      }
    };
    refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isModalOpen, data?.Id, asPage]);

  useEffect(() => {
    const fetch = async () => {
      if (Array.isArray(liveData?.Property?.Images)) {
        const promises = liveData.Property.Images.map((e) => {
          if (typeof e === "string") {
            return e;
          }
          return e.originFileObj
            ? fileServices.getBase64(e.originFileObj as RcFile)
            : e.url ?? "";
        });
        const result = await Promise.all(promises);
        setImages(result);
      } else if (liveData?.Property?.Images) setImages(liveData.Property.Images);
    };
    fetch();
  }, [liveData?.Property?.Images]);

  // "08:00:00" từ API -> dayjs hôm nay 08:00 (không cần plugin customParseFormat).
  const bumpValue = liveData?.BumpTime
    ? dayjs().hour(Number(liveData.BumpTime.slice(0, 2))).minute(Number(liveData.BumpTime.slice(3, 5))).second(0)
    : null;
  const handleBumpTime = async (val: Dayjs | null) => {
    const time = val ? val.format("HH:mm") : null;
    await feedApi.setBumpTime(liveData.Id, time);
    setLiveData({ ...liveData, BumpTime: time && `${time}:00` });
    message.success(time ? `Tin sẽ tự up lúc ${time} mỗi ngày` : "Đã tắt hẹn giờ up tin");
  };

  const handleStatus = async (status: number) => {
    await feedApi.changeStatus({
      Id: liveData.Id,
      Status: status,
      ReasonDeny: reason?.trim(),
    });
    if (moderationNotification) {
      const response = await feedApi.getById(liveData.Id);
      if (!response.data?.Id) {
        throw new Error("Không thể tải lại trạng thái kiểm duyệt.");
      }
      setLiveData(response.data);
      return;
    }
    handleCancel();
  };

  const mediaCard = (
    <Card className="feed-detail-media">
      <ImageZone
        key={`${liveData.Id}-media`}
        actions={<GalleryActions key={liveData.Id} data={liveData} />}
        images={images}
        video={liveData.Property.Video?.toString()}
        position={
          hasMapCoordinates(liveData.Property)
            ? {
                lat: liveData.Property.Lat,
                lng: liveData.Property.Lng,
              }
            : undefined
        }
      />
    </Card>
  );

  const moderationHeader = moderationNotification ? (
    <div className="border-b border-[#e5e5e5] px-6 pb-6 pt-2">
      <p className="mb-3 text-base font-semibold leading-6 text-[#dc3e42]">
        {approved
          ? "Thông tin bất động sản đã được kiểm duyệt"
          : rejected
            ? "Yêu cầu bổ sung thông tin bất động sản"
            : "Yêu cầu kiểm duyệt thông tin bất động sản trước khi sử dụng"}
      </p>
      <div className="flex items-center gap-2">
        <Avatar size={48} src={liveData.Author?.Avatar || undefined}>
          {liveData.Author?.FullName?.slice(0, 1)}
        </Avatar>
        <div className="flex min-w-0 flex-col">
          <strong className="text-sm font-semibold leading-5">
            {liveData.Author?.FullName || "—"}
          </strong>
          <span className="text-xs leading-4 text-[#737373]">
            {liveData.Author?.RoleName || "Nhân viên công ty"}
          </span>
        </div>
      </div>
    </div>
  ) : null;

  const content = <>
      {liveData.Property && (
        <div className={moderationReview ? "feed-moderation-content" : undefined}>
        {moderationHeader}
        {moderationReview && rejected && (
          <p className="mx-6 mt-4 rounded-lg bg-[#fff1f2] px-4 py-2 font-medium text-[#dc3e42]">
            {liveData.ReasonDeny || "Yêu cầu cập nhật đủ thông tin bất động sản."}
          </p>
        )}
        <Row gutter={[24, 24]} className={asPage ? "feed-detail-layout" : undefined}>
          <Col xs={24} lg={18} className="feed-detail-main">
            <div className="feed-detail-stack">
              {moderationReview ? (
                <>
                  <FeedSummary key={`${liveData.Id}-summary`} data={liveData} enums={enumList} moderationReview />
                  <Characteristics key={liveData.Id} data={liveData.Property} enums={enumList} />
                  <FeedDescription key={`${liveData.Id}-description`} content={liveData.Content ?? ""} phone={liveData.Author?.Phone} />
                  {mediaCard}
                </>
              ) : (
                <>
                  {mediaCard}
                  <FeedSummary key={`${liveData.Id}-summary`} data={liveData} enums={enumList} />
                  <FeedDescription key={`${liveData.Id}-description`} content={liveData.Content ?? ""} phone={liveData.Author?.Phone} />
                  <Characteristics key={liveData.Id} data={liveData.Property} enums={enumList} />
                </>
              )}
              <FeedLocationMap data={liveData} />
            </div>
          </Col>
          <Col xs={24} md={24} lg={6} className="feed-detail-aside">
            <div className="feed-detail-sidebar"><ConsultantContact data={liveData} /><FeedInformation data={liveData} /><TransferCosts property={liveData.Property} /><FeedNotice /></div>
          </Col>
          {!readOnly && (!moderationReview || (!approved && !rejected)) && (
            <footer className="feed-detail-footer">
              <Space>
                {liveData.Id > 0 && !asPage && !moderationReview && (
                  <Tag color={tagColor(liveData?.StatusName)}>
                    {liveData?.StatusName}
                  </Tag>
                )}
                {!Number(liveData.Id) && (
                  <>
                    <Button className="feed-footer-edit" icon={<img src="/images/feed-detail/edit.svg" alt="" />} onClick={handleCancel}>Chỉnh sửa</Button>
                    <Button type="primary" icon={<img src="/images/feed-detail/submit.svg" alt="" />} onClick={onSubmit}>Gửi duyệt</Button>
                  </>
                )}
                {showEdit && !liveData.IsEditLocked && (
                  <Button className="feed-footer-edit" icon={<img src="/images/feed-detail/edit.svg" alt="" />} href={`${AppRoutes.feed.url}/${liveData.Id}`}>
                    Chỉnh sửa
                  </Button>
                )}
                {[2, 3].includes(liveData.Status) && !liveData.IsEditLocked && (
                  <Button
                    type="primary"
                    size="large"
                    disabled={
                      !liveData?.Author?.IsAdmin ||
                      liveData?.Author?.Id !== session?.user.Id
                    }
                    onClick={() => {
                      LucideModal.confirm({
                        title: 'Vui lòng chọn lại "Ngày bắt đầu"',
                        content: (
                          <LucideDatePicker
                            onChange={(val) => {
                              if (val) {
                                refDate.current = val;
                              }
                            }}
                            disabledDate={DisabledDate}
                            placeholder="Chọn"
                            format={["DD/MM/YYYY", "DD/MM/YY"]}
                            allowClear={false}
                          />
                        ),
                        onOk: async () => {
                          if (refDate) {
                            await feedApi.update({
                              ...liveData,
                              StartDate: FormatDateSubmit(
                                refDate.current?.toString()
                              ),
                              Property: {
                                ...liveData.Property,
                                Images: images,
                              },
                            });
                            handleCancel();
                          }
                        },
                      });
                    }}
                  >
                    Đăng lại tin
                  </Button>
                )}

                {liveData?.Id > 0 &&
                  liveData?.Author?.IsAdmin &&
                  liveData.Author?.Id === session?.user.Id &&
                  liveData?.StatusName === "Đang hiển thị" && (
                    <Space>
                      <LucideTimePicker
                        format="HH:mm"
                        minuteStep={5}
                        value={bumpValue}
                        onChange={handleBumpTime}
                        placeholder="Hẹn giờ up tin"
                        aria-label="Giờ tự up tin mỗi ngày"
                      />
                      <BtnConfirm
                        type="text"
                        btnType="primary"
                        onOkClick={() => handleStatus(5)}
                        btnText="Đã giao dịch"
                        title="Xác nhận chuyển trạng thái?"
                      />
                      <BtnConfirm
                        type="text"
                        btnType="dashed"
                        danger
                        onOkClick={async () => {
                          try {
                            await feedApi.hidden(liveData.Id);
                          } finally {
                            handleCancel();
                          }
                        }}
                        btnText="Ẩn tin"
                        title="Xác nhận ẩn tin đăng?"
                      />
                    </Space>
                  )}
                {liveData?.Id > 0 &&
                  isAdminOrModOrManager &&
                  liveData?.StatusName === "Đang hiển thị" && (
                    <BtnConfirm
                      type="text"
                      btnType="dashed"
                      danger
                      onOkClick={() => {
                        if (reason?.trim()) return handleStatus(3);
                        else throw new Error("Chưa nhập lý do");
                      }}
                      btnText="Huỷ tin"
                      title="Vui lòng nhập lý do?"
                      description={
                        <div className="feed-rejection-form">
                          <div className="feed-rejection-reasons" aria-label="Lý do từ chối gợi ý">
                            {rejectionReasons.map((item) => (
                              <button key={item} type="button" onClick={() => setReason(item)}>
                                {item}
                              </button>
                            ))}
                          </div>
                          <TextArea
                            placeholder="Nhập lý do khác"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                          />
                        </div>
                      }
                    />
                  )}
                {liveData?.Id > 0 &&
                  isAdminOrModOrManager &&
                  liveData?.StatusName === "Chờ xử lý" && (
                    <Space>
                      <BtnConfirm
                        type="text"
                        btnType="primary"
                        onOkClick={() => handleStatus(1)}
                        btnText={moderationReview ? "Xác nhận kiểm duyệt" : "Duyệt tin"}
                        title={moderationReview ? "Xác nhận kiểm duyệt thông tin bất động sản?" : "Xác nhận duyệt tin?"}
                      />
                      <BtnConfirm
                        type="text"
                        btnType="dashed"
                        danger
                        onOkClick={() => {
                          if (reason?.trim()) return handleStatus(3);
                          else throw new Error("Chưa nhập lý do");
                        }}
                        btnText="Từ chối"
                        title="Vui lòng nhập lý do từ chối?"
                        description={
                          <div className="feed-rejection-form">
                            <div className="feed-rejection-reasons" aria-label="Lý do từ chối gợi ý">
                              {rejectionReasons.map((item) => (
                                <button key={item} type="button" onClick={() => setReason(item)}>
                                  {item}
                                </button>
                              ))}
                            </div>
                            <TextArea
                              placeholder="Nhập lý do khác"
                              value={reason}
                              onChange={(e) => setReason(e.target.value)}
                            />
                          </div>
                        }
                      />
                    </Space>
                  )}
              </Space>
            </footer>
          )}
        </Row>
        </div>
      )}
    </>;
  if (asPage) return <main className="feed-detail-page">
    <header className="feed-detail-page-header">
      <div className="feed-detail-breadcrumb"><span>{liveData.Property.TransType === 2 ? "Cho thuê BĐS" : "Mua bán BĐS"}</span><img src="/images/feed-detail/slash.svg" alt="" /><span>Chi tiết tin đăng</span></div>
      <div className="feed-detail-page-title"><button type="button" aria-label="Quay lại danh sách tin đăng" onClick={handleCancel}><img src="/images/feed-detail/arrow-left.svg" alt="" /></button><h1>Chi tiết tin đăng</h1></div>
    </header>
    <div className="feed-detail-page-body">
      <div className="feed-detail-status" role="status"><strong>{liveData.StatusName}</strong>{liveData.ReasonDeny && <span>Lý do từ chối: {liveData.ReasonDeny}</span>}</div>
      {content}
    </div>
  </main>;
  const modalTitle = moderationNotification ? (
    <div className="py-1">
      <div className="flex items-center gap-2 text-xs font-normal text-[#a1a1aa]">
        <span className="rounded-full bg-[#e5e5e5] px-2.5 py-0.5 text-[#0a0a0a]">
          {moderationNotification.Code || moderationNotification.Id}
        </span>
        <time>
          {dayjs(moderationNotification.CreatedDate).isValid()
            ? dayjs(moderationNotification.CreatedDate).format("DD/MM/YYYY HH:mm")
            : "—"}
        </time>
      </div>
      <div className="mt-1 text-lg font-bold leading-7 text-[#0a0a0a]">
        {moderationTitle}
      </div>
    </div>
  ) : "Xem tin đăng";
  // An approved notification only needs a short summary of the property.
  const summaryOnly = moderationReview && approved && Boolean(liveData.Property);
  return <LucideModal title={modalTitle} className={moderationReview ? "feed-moderation-modal" : undefined} maskClosable={false} open={isModalOpen} width={summaryOnly ? 768 : moderationReview ? 1152 : 1200} onCancel={handleCancel} footer={null}>{summaryOnly ? <FeedApprovedCard data={liveData} onClose={handleCancel} /> : content}</LucideModal>;
};

export default FeedModalPreview;
