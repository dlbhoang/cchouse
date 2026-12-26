import { Pagination as LucidePagination } from "@/lib/components/antd-lucide";
import { formatTimeAgo } from "@/lib/core/utils/myFormat";
import dayjs from "dayjs";
import { Empty, Skeleton, Tag, Tooltip } from "antd";
import {
  Copy,
  History,
  Image as ImageIcon,
  LoaderCircle,
  ShoppingCart,
  Video,
} from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { formatPropertyAddress } from "@/lib/pages/property/prop-detail/detail-utils";
import CustomerPhoneButton from "@/lib/components/shared/Button/customer-phone";
import { appConst } from "@/lib/core/configs/appConst";
import { isSoldContactHidden } from "@/lib/core/utils/sold-contact";
import { IPropResponse } from "@/lib/interfaces/Property/IProp";
import { IPropCompare } from "@/lib/interfaces/Property/IPropCompare";
import { IPropAdminOpts } from "@/lib/interfaces/filter/ISearchOptions";
import { IUserLogged } from "@/types/next-auth";
import { toast } from "sonner";

type Props = {
  data: IPropResponse[];
  loading: boolean;
  total: number;
  searchOptions: IPropAdminOpts;
  user?: IUserLogged;
  listCompare: IPropCompare[];
  onPageChange: (pageIndex: number, pageSize: number) => void;
  onOpenDetail?: (id: number) => void;
  onOpenContact: (id: number) => void;
  onOpenHistory: (id: number) => void;
  onOpenImages: (id: number) => void;
  onOpenVideo: (video: string) => void;
  onToggleSaved: (id: number) => Promise<void>;
  onCompare: (item: IPropCompare) => void;
};

// Tiêu đề cắt 2 dòng; chỉ hiện "Xem thêm" khi chữ thật sự bị cắt.
const ClampedTitle = ({
  children,
  label,
  onClick,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [clamped, setClamped] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setClamped(el.scrollHeight > el.clientHeight + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <button
        ref={ref}
        type="button"
        className={`mobile-property-title ${expanded ? "is-expanded" : ""}`}
        onClick={onClick}
        aria-label={label}
      >
        {children}
      </button>
      {(clamped || expanded) && (
        <button
          type="button"
          className="mobile-property-more"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Thu gọn" : "Xem thêm"}
        </button>
      )}
    </>
  );
};

const MobilePropertyList = ({
  data,
  loading,
  total,
  searchOptions,
  user,
  listCompare,
  onPageChange,
  onOpenDetail,
  onOpenContact,
  onOpenHistory,
  onOpenImages,
  onOpenVideo,
  onToggleSaved,
  onCompare,
}: Props) => {
  const currentPage = Number(searchOptions.pageIndex ?? 1);
  const pageSize = Number(searchOptions.pageSize ?? 10);
  const [savingIds, setSavingIds] = useState<Set<number>>(() => new Set());

  const toggleSaved = async (id: number) => {
    if (savingIds.has(id)) return;
    setSavingIds((current) => new Set(current).add(id));
    try {
      await onToggleSaved(id);
    } catch (error) {
      console.error("Unable to update saved property.", error);
    } finally {
      setSavingIds((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
    }
  };

  return (
    <section className="mobile-property-list" aria-label="Danh sách nhà bán">
      {loading ? (
        <div className="mobile-property-skeleton-list" aria-label="Đang tải bất động sản">
          {Array.from({ length: 3 }, (_, index) => (
            <div className="mobile-property-skeleton-card" key={index}>
              <Skeleton active title={{ width: "42%" }} paragraph={{ rows: 3 }} />
            </div>
          ))}
        </div>
      ) : data.length > 0 ? (
        <>
          <div className="mobile-property-cards">
            {data.map((property) => {
              // Giống trang chi tiết: địa chỉ mới trước, phường/quận cũ trong ngoặc.
              const [address, oldLine] = formatPropertyAddress(property).split("\n", 2);
              const oldAddress = oldLine?.replace(/ \(cũ\)\)$/, " cũ)");
              const isCompared = listCompare.some(
                (item) => item.Id === property.Id,
              );
              const canSeePhone =
                !isSoldContactHidden(property) &&
                (!property.IsHidePhone ||
                  property.UserAdminId === user?.Id ||
                  user?.RoleName === "Admin");

              return (
                <article className="mobile-property-card" key={property.Id}>
                  <div className="mobile-property-main">

                    <div className="mobile-property-info">
                      <div className="mobile-property-head">
                        <span className="mobile-property-id">Mã {property.Id}</span>
                        <span className="mobile-property-time">
                          {formatTimeAgo(dayjs(property.UpdatedDate || property.CreatedDate))}
                        </span>
                        {property.StatusName && (
                          <span className="mobile-property-status">{property.StatusName}</span>
                        )}
                      </div>

                      <ClampedTitle
                        onClick={() => onOpenDetail?.(property.Id)}
                        label={`Xem chi tiết bất động sản ${property.Id}: ${address}`}
                      >
                        {property.IsMonopoly && <Tag color="orange">Độc quyền</Tag>}
                        {address || "Chưa có địa chỉ"}
                        {oldAddress && <span className="mobile-property-old-address"> {oldAddress}</span>}
                      </ClampedTitle>

                      <div className="mobile-property-chips">
                        {property.PropAddress.PropTypeName && (
                          <span>{property.PropAddress.PropTypeName}</span>
                        )}
                        {property.Area > 0 && (
                          <span>
                            {property.Area} m²
                            {property.Width > 0 && property.Length > 0 &&
                              ` (${property.Width}x${property.Length})m`}
                          </span>
                        )}
                        {property.CustomDisplayStructures && (
                          <span>{property.CustomDisplayStructures}</span>
                        )}
                        {property.PropAddress.LocationName && (
                          <span>{property.PropAddress.LocationName}</span>
                        )}
                        {property.PropAddress.DirectionName && (
                          <span>Hướng {property.PropAddress.DirectionName}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mobile-property-actions">
                    <div className="mobile-property-contact">
                      {canSeePhone ? (
                        <CustomerPhoneButton
                          typeName={property.CustomerTypeName}
                          aria-label="Liên hệ khách hàng"
                          onClick={() => onOpenContact(property.Id)}
                        />
                      ) : (
                        <Tag>Ẩn SĐT</Tag>
                      )}
                    </div>

                    <div className="mobile-property-foot-price">
                      <span className="mobile-property-price">{property.DisplayPrice}</span>
                      {property.PricePerSquareMeter && (
                        <span className="mobile-property-ppm">{property.PricePerSquareMeter}</span>
                      )}
                    </div>

                    <div className="mobile-property-action-group">
                      <Tooltip title={property.MainImage ? "Xem hình ảnh" : "Chưa có hình ảnh"}>
                        <button
                          type="button"
                          className={`mobile-property-action ${property.MainImage ? "" : "is-muted"}`}
                          aria-label="Xem hình ảnh bất động sản"
                          onClick={() =>
                            property.MainImage
                              ? onOpenImages(property.Id)
                              : toast.info("Bất động sản này chưa có hình ảnh")
                          }
                        >
                          <ImageIcon size={16} aria-hidden="true" />
                        </button>
                      </Tooltip>
                      {property.Video && (
                        <Tooltip title="Xem video">
                          <button
                            type="button"
                            className="mobile-property-action"
                            aria-label="Xem video bất động sản"
                            onClick={() => onOpenVideo(property.Video)}
                          >
                            <Video size={16} aria-hidden="true" />
                          </button>
                        </Tooltip>
                      )}
                      <Tooltip title="Lịch sử">
                        <button
                          type="button"
                          className="mobile-property-action"
                          aria-label="Xem lịch sử bất động sản"
                          onClick={() => onOpenHistory(property.Id)}
                        >
                          <History size={16} aria-hidden="true" />
                        </button>
                      </Tooltip>
                      <Tooltip title={property.IsSaved ? "Bỏ lưu" : "Lưu giỏ hàng"}>
                        <button
                          type="button"
                          className={`mobile-property-action ${property.IsSaved ? "is-active" : ""}`}
                          aria-label={property.IsSaved ? "Bỏ lưu bất động sản" : "Lưu bất động sản"}
                          aria-busy={savingIds.has(property.Id)}
                          disabled={savingIds.has(property.Id)}
                          onClick={() => void toggleSaved(property.Id)}
                        >
                          {savingIds.has(property.Id) ? (
                            <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                          ) : (
                            <ShoppingCart size={16} aria-hidden="true" />
                          )}
                        </button>
                      </Tooltip>
                      <Tooltip title={isCompared ? "Bỏ so sánh" : "Lưu so sánh"}>
                        <button
                          type="button"
                          className={`mobile-property-action ${isCompared ? "is-active" : ""}`}
                          aria-label={isCompared ? "Bỏ bất động sản khỏi so sánh" : "So sánh bất động sản"}
                          onClick={() =>
                            onCompare({
                              Id: property.Id,
                              Image: property.MainImage
                                ? property.MainImage.Path
                                : appConst.PROP_FALLBACK_IMAGE,
                              PriceVnd: property.PriceVnd,
                              DisplayPrice: property.DisplayPrice,
                              PricePerSquareMeter: property.PricePerSquareMeter,
                              DisplayAddress: property.PropAddress.DisplayAddress,
                            })
                          }
                        >
                          <Copy size={16} aria-hidden="true" />
                        </button>
                      </Tooltip>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mobile-property-pagination">
            <span>{total} bất động sản</span>
            <LucidePagination
              current={currentPage}
              pageSize={pageSize}
              total={total}
              size="small"
              showSizeChanger
              pageSizeOptions={[10, 20, 30]}
              showLessItems
              onChange={(page, size) => onPageChange(page, size)}
            />
          </div>
        </>
      ) : (
        <div className="mobile-property-empty">
          <Empty description="Không tìm thấy bất động sản phù hợp" />
        </div>
      )}
    </section>
  );
};

export default MobilePropertyList;
