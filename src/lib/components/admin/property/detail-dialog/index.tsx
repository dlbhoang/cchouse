import {Alert as LucideAlert } from "@/lib/components/antd-lucide";
import { Image, Popover, Spin, Tooltip } from "antd";
import dayjs from "dayjs";
import { ArrowLeft, Send, SquarePen } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import HistoryTree from "@/lib/components/shared/HistoryTree";
import StaffLink from "@/lib/components/shared/StaffLink";
import { previewProps } from "@/lib/components/shared/ImagesPreview/preview-toolbar";
import { DeletedImgModal } from "@/lib/components/shared/MyModal";
import { ETableName } from "@/lib/core/enum";
import { FormatDate } from "@/lib/core/utils/myFormat";
import type { IMyUploadFile } from "@/lib/interfaces/custom/IMyUploadFile";
import type { IPropResponse } from "@/lib/interfaces/Property/IProp";
import auditLogApi from "@/services/api/auditLog/auditLogApi";
import imagesApi from "@/services/api/imagesApi";
import { fileServices } from "@/services/api/services/fileServices";
import PropertyMap from "@/lib/pages/property/prop-detail/components/property-map";
import ContactSection from "@/lib/pages/property/prop-detail/components/contact-section";
import WarehouseSection from "@/lib/pages/property/prop-detail/components/warehouse-section";
import {
  formatPropertyAddress,
  getEnumName,
  getEnumNames,
} from "@/lib/pages/property/prop-detail/detail-utils";
import { useAdminContext } from "@/lib/stored";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import "@/lib/pages/property/prop-detail/property-detail.css";
import "./property-detail-dialog.css";

type DetailTab = "overview" | "media" | "phone" | "map" | "history";

type Prop = {
  open: boolean;
  data?: IPropResponse;
  loading?: boolean;
  error?: boolean;
  mapOverlay?: boolean;
  onClose: () => void;
  onEdit?: () => void;
};

const display = (value: unknown) => {
  if (value === null || value === undefined || value === "" || value === false) return "";
  if (Array.isArray(value)) return value.filter(Boolean).join(", ");
  return String(value);
};

const hasValue = (value: unknown): boolean => {
  if (value === null || value === undefined || value === false) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number") return value > 0;
  if (Array.isArray(value)) return value.some((item) => hasValue(item));
  return true;
};

const DetailField = ({ label, value }: { label: string; value: unknown }) => (
  <div className="property-detail-dialog-field">
    <span>{label}</span>
    <strong>{hasValue(value) ? display(value) : "—"}</strong>
  </div>
);

type DetailFieldData = { label: string; value: unknown };

const DetailSection = ({
  title,
  fields = [],
  children,
}: {
  title: string;
  fields?: DetailFieldData[];
  children?: ReactNode;
}) => {
  return (
    <section className="property-detail-dialog-section">
      <h3>{title}</h3>
      <div className="property-detail-dialog-grid">
        {fields.map((field) => (
          <DetailField key={`${field.label}-${fields.indexOf(field)}`} {...field} />
        ))}
        {children}
      </div>
    </section>
  );
};

const PropertyDetailDialog = ({
  open,
  data,
  loading = false,
  error = false,
  mapOverlay = false,
  onClose,
  onEdit,
}: Prop) => {
  const router = useRouter();
  const { enumList } = useAdminContext();
  const [images, setImages] = useState<IMyUploadFile[]>([]);
  const [mediaHistory, setMediaHistory] = useState<"image" | "video">();
  const [activeTab, setActiveTab] = useState<DetailTab>("overview");
  const propAddress = data?.PropAddress;
  const views = auditLogApi.usePropertyViews(open ? data?.Id : undefined).data?.data;

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      if (!open || !data) {
        setImages([]);
        return;
      }
      if (activeTab !== "media") return;
      const result = await imagesApi.get({
        ContentId: Number(data.Id),
        TableName: ETableName.Property,
      }).catch(() => ({ data: [] }));
      if (!active) return;
      const propertyImages = fileServices.mapFromFileUpload(result.data ?? []);
      const inlineImages = (data.Images ?? []).flatMap((image, index) => {
        if (typeof image === "string") {
          return fileServices.mapFromString(image) ?? [];
        }

        const file = image as typeof image & {
          Path?: string;
          FileName?: string;
          Id?: number;
          BlobName?: string;
          CreatedBy?: string;
          CreatedDate?: string;
          IsExpired?: boolean;
          UploadedAt?: string;
        };
        const url = file.url || file.Path;
        if (!url) return [];
        return [{
          ...file,
          uid: file.uid || file.Id?.toString() || `${data.Id}-${index}`,
          name: file.name || file.FileName || "Hình ảnh",
          url,
          blobName: file.BlobName,
          createdBy: file.CreatedBy,
          createdDate: file.CreatedDate,
          isExpired: file.IsExpired,
          uploadedAt: file.UploadedAt,
          type: file.type || "image/png",
        }];
      });
      const mainImage = data.MainImage?.Path
        ? fileServices.mapFromFileUpload([data.MainImage])
        : [];
      setImages(
        propertyImages.length
          ? propertyImages
          : inlineImages.length
            ? inlineImages
            : mainImage
      );
    };
    fetchData();
    return () => {
      active = false;
    };
  }, [activeTab, data, open]);

  const tabs: { id: DetailTab; label: string }[] = [
    { id: "overview", label: "Tổng quan" },
    { id: "media", label: "Hình ảnh / video" },
    { id: "phone", label: "Điện thoại" },
    { id: "map", label: "Bản đồ" },
    { id: "history", label: "Lịch sử" },
  ];
  const visibleTabs = mapOverlay ? tabs.filter((tab) => tab.id !== "map") : tabs;
  const addressLines = data ? formatPropertyAddress(data).split("\n", 2) : [];

  const videos = (data?.Video ?? "").split("|").filter(Boolean);

  return (
    <main className={`property-detail-page property-detail-page--${activeTab}${mapOverlay ? " property-detail-page--map-overlay" : ""}`}>
      {loading ? (
        <div className="property-detail-dialog-loading"><Spin size="large" /></div>
      ) : error ? (
        <div className="property-detail-dialog-loading">
          <LucideAlert type="error" showIcon message="Không tải được chi tiết bất động sản." />
        </div>
      ) : data && propAddress ? (
      <div className="property-detail-dialog">
        {!mapOverlay && <header className="property-detail-dialog-header">
          <Tooltip title="Quay lại danh sách"><button type="button" onClick={onClose} aria-label="Quay lại danh sách"><ArrowLeft size={22} /></button></Tooltip>
          <div><h2>Chi tiết bất động sản</h2><span>{data.TransType === 2 ? "Cho thuê BĐS" : "Mua bán BĐS"} ／ Chi tiết bất động sản</span></div>
        </header>}

        <div className="property-detail-dialog-toolbar">
          <nav className="property-detail-dialog-tabs" aria-label="Chi tiết bất động sản">
            {visibleTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-current={activeTab === tab.id ? "page" : undefined}
                className={activeTab === tab.id ? "is-active" : ""}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </nav>
          <div className="property-detail-dialog-audit">
            <span>Người nhập: <strong><StaffLink id={data.UserAdminName ? data.UserAdminId : undefined} name={display(data.UserAdminName || data.CreatedBy)} /></strong></span>
            <span>Ngày nhập: <strong>{FormatDate(data.CreatedDate)}</strong></span>
            {views && (
              <span>Lượt xem: {views.Items.length ? (
                <Popover
                  trigger="click"
                  title="Ai đã xem"
                  content={<div style={{ maxHeight: 260, overflowY: "auto" }}>{views.Items.map((viewer) => (
                    <div key={viewer.UserAdminId}><StaffLink id={viewer.UserAdminId} name={viewer.UserName} /> · {viewer.Count} lần · {dayjs(viewer.Last).format("DD/MM HH:mm")}</div>
                  ))}</div>}
                ><button type="button" style={{ textDecoration: "underline" }}><strong>{views.Viewers} người ({views.Total} lần)</strong></button></Popover>
              ) : <strong>{views.Viewers} người ({views.Total} lần)</strong>}</span>
            )}
          </div>
        </div>

        {activeTab === "overview" && <div className="property-detail-dialog-summary">
          <div><span>Mã BĐS:</span><strong>{data.Id}</strong></div>
          <div>
            <span>Địa chỉ:</span>
            <strong>
              {mapOverlay ? display(addressLines[0]) : (
                <button type="button" style={{ textAlign: "inherit", textDecoration: "underline" }} title="Xem trên bản đồ" onClick={() => setActiveTab("map")}>{display(addressLines[0])}</button>
              )}
              {addressLines[1] && (
                <span className="property-detail-dialog-address-old">
                  {addressLines[1]}
                </span>
              )}
            </strong>
          </div>
          {propAddress.SecondStreetName && <div><span>Đường thứ hai:</span><strong>{[propAddress.SecondAddressNumber, propAddress.SecondStreetName].filter(Boolean).join(" ")}</strong></div>}
        </div>}

        <div className="property-detail-dialog-scroll">
          {activeTab === "overview" && (
            <div className="property-detail-dialog-overview">
              <DetailSection
                title="Tổng quan bất động sản"
                fields={[
                  { label: "Trạng thái", value: data.StatusName },
                  { label: "Loại BĐS", value: propAddress.PropTypeName },
                  { label: "Tên bất động sản", value: propAddress.PropName },
                  { label: "Loại đất", value: getEnumName(enumList.UsageLaw, propAddress.UsageLaw) },
                  { label: "Pháp lý Nhà, đất", value: propAddress.DisplayLaws },
                  { label: "Tình trạng nhà", value: propAddress.StatusUsageName },
                  { label: data.TransType === 2 ? "Giá thuê" : "Giá bán", value: data.DisplayPrice },
                  { label: "Giá thuê", value: propAddress.DisplayPriceForRent },
                  { label: "Thời gian thuê", value: propAddress.EndTimeRent },
                ]}
              />

              <DetailSection
                title="Loại hình & Vị trí"
                fields={[
                  { label: "Vị trí", value: propAddress.LocationName },
                  { label: "Vị trí đường", value: propAddress.IsOneWay ? "1 chiều" : "2 chiều" },
                  { label: "Độ rộng đường", value: propAddress.StreetWidth ? `${propAddress.StreetWidth}m` : undefined },
                  { label: "Đặc điểm", value: propAddress.LocationFeatureName },
                  { label: "Hướng", value: propAddress.DirectionName },
                  { label: "Số lần rẽ", value: propAddress.AlleyTurns },
                  { label: "Lần rẽ 1", value: propAddress.AlleyValues?.[0] },
                  { label: "Lần rẽ 2", value: propAddress.AlleyValues?.[1] },
                ]}
              />

              <DetailSection
                title="Diện tích & Hiện trạng"
                fields={[
                  { label: "Chiều rộng thực tế", value: data.Width ? `${data.Width}m` : undefined },
                  { label: "Chiều dài thực tế", value: data.Length ? `${data.Length}m` : undefined },
                  { label: "Mặt hậu thực tế", value: data.BackSide ? `${data.BackSide}m` : undefined },
                  { label: "Tổng DTTT", value: data.Area ? `${data.Area}m²` : undefined },
                  { label: "Hiện trạng", value: data.CustomDisplayStructures || data.DisplayStructures },
                  { label: "Chiều rộng công nhận", value: propAddress.WidthLegal ? `${propAddress.WidthLegal}m` : undefined },
                  { label: "Chiều dài công nhận", value: propAddress.LengthLegal ? `${propAddress.LengthLegal}m` : undefined },
                  { label: "Mặt hậu công nhận", value: propAddress.BackSideLegal ? `${propAddress.BackSideLegal}m` : undefined },
                  { label: "Tổng DTCN", value: propAddress.AreaLegal ? `${propAddress.AreaLegal}m²` : undefined },
                  { label: "Tổng DT sàn", value: data.FloorArea ? `${data.FloorArea}m²` : undefined },
                ]}
              />

              <DetailSection
                title="Trang bị & Tiện ích"
                fields={[
                  { label: "Số phòng", value: data.Bedroom },
                  { label: "Số toilet", value: data.Bathroom },
                  { label: "Nội thất", value: data.Furniture },
                  { label: "Trang thiết bị", value: data.DisplayEquipments },
                  { label: "Tiện ích", value: data.DisplayUtilities },
                  // getEnumNames trả "--" khi trống; để khung tự hiện "—" như các ô khác.
                  { label: "Lỗi phong thủy", value: getEnumNames(enumList.Errors, propAddress.Errors).replace(/^--$/, "") },
                ]}
              />

              <DetailSection
                title="Ghi chú nội bộ"
                fields={[{ label: "Nội dung", value: data.Note }]}
              />
            </div>
          )}

          {activeTab === "media" && (
            <div className="property-detail-dialog-media">
              <section className="property-detail-dialog-section">
                <div className="property-detail-dialog-media-heading"><h3>Hình ảnh / tài liệu ({images.length}/20)</h3><button type="button" onClick={() => setMediaHistory("image")}>Lịch sử hình ảnh</button></div>
                <div className="property-detail-dialog-media-content property-detail-dialog-media-list">
                  {images.length ? <Image.PreviewGroup preview={previewProps(images)}>{images.map(image => <div className="property-detail-dialog-media-item" key={image.uid}>
                    <Image src={image.url} alt={image.name || "Ảnh bất động sản"} width={96} height={96} />
                    <strong>{image.createdBy || data.CreatedBy || "—"}</strong>
                    <span>{image.createdDate ? FormatDate(image.createdDate) : "—"}</span>
                    {image.isExpired && <Tooltip title={`Ảnh từ ${image.uploadedAt ? FormatDate(image.uploadedAt) : "—"}, đã quá 3 tháng: chỉ còn bản đóng dấu`}><span style={{ color: "#dc3e42", fontWeight: 600 }}>Quá hạn</span></Tooltip>}
                  </div>)}</Image.PreviewGroup> : <p>Chưa có hình ảnh</p>}
                </div>
              </section>
              <section className="property-detail-dialog-section">
                <div className="property-detail-dialog-media-heading"><h3>Video ({videos.length}/3)</h3><button type="button" onClick={() => setMediaHistory("video")}>Lịch sử video</button></div>
                {videos.length ? <div className="property-detail-dialog-media-content property-detail-dialog-media-list">{videos.map(video => <div className="property-detail-dialog-media-item" key={video}><video src={video} poster={images[0]?.url} controls preload="metadata" aria-label="Video bất động sản" /><strong>{data.CreatedBy || "—"}</strong><span>{FormatDate(data.CreatedDate)}</span></div>)}</div> : <p>Chưa có video</p>}
              </section>
            </div>
          )}

          {activeTab === "phone" && (
            <DetailSection title="Liên hệ">
              <div className="property-detail property-detail-dialog-phone">
                <ContactSection data={data} />
                <div className="pd-contact-row"><span className="pd-label">Hoa hồng</span><span className="pd-value">{display(data.Commission) || "—"}</span></div>
                <WarehouseSection data={data} defaultExpanded compact />
              </div>
            </DetailSection>
          )}

          {activeTab === "map" && (
            <DetailSection title="Bản đồ xem vị trí">
              <details className="property-detail property-detail-dialog-collapse" open><summary>Bản đồ</summary><PropertyMap data={data} height={420} /></details>
            </DetailSection>
          )}

          {activeTab === "history" && (
            <DetailSection title="Lịch sử thay đổi">
              <div className="property-detail-dialog-history">
                <HistoryTree instanceId={data.Id} TableName="tblProp" />
              </div>
            </DetailSection>
          )}
        </div>
        {!mapOverlay && <footer className="property-detail-dialog-footer">
          <button type="button" onClick={onClose}>Đóng</button>
          {onEdit && <button type="button" onClick={onEdit}><SquarePen size={14} aria-hidden="true" />Chỉnh sửa</button>}
          <button type="button" onClick={() => router.push(`${AppRoutes.feed.url}/add?propId=${data.Id}`)}><Send size={14} aria-hidden="true" />Đăng tin</button>
        </footer>}
        {mediaHistory && <DeletedImgModal isOpen contentId={data.Id} TableName={ETableName.Property} video={mediaHistory === "video"} recordLabel={`Mã BĐS: ${data.Id}`} createdBy={data.CreatedBy} createdDate={data.CreatedDate} onClose={() => setMediaHistory(undefined)} />}
      </div>
      ) : null}
    </main>
  );
};

export default PropertyDetailDialog;
