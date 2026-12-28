import { ETransType } from "@/lib/core/enum";
import type { IPropAdminOpts } from "@/lib/interfaces/filter/ISearchOptions";

const STATUS_NAMES: Record<number, string> = {
  2: "Đã giao dịch",
  3: "Tạm ngưng",
  4: "Chưa xác minh",
  5: "Không bán",
  7: "Chờ xoá",
};

const statusText = (status: unknown, transType: ETransType) => {
  const selling = transType === ETransType.sell ? "Đang bán" : "Đang cho thuê";
  // Status trên URL là chuỗi "1,2"; không có thì propertyApi mặc định lọc Status = 1.
  const ids = String(status ?? 1).split(",").filter(Boolean).map(Number);
  return ids.length
    ? ids.map((id) => (id === 1 ? selling : STATUS_NAMES[id] ?? `Trạng thái ${id}`)).join(" + ")
    : "Tất cả trạng thái";
};

// Lưu ý: PriceFrm/PriceTo theo đơn vị người dùng nhập: "tỷ" (bán), "triệu" (thuê). Nếu backend trả về
// giá trị thô (VNĐ) thì cần format lại (chia 1_000_000_000 hoặc dùng hàm format tiền tệ có sẵn).
export const buildFilterSummary = (
  searchOptions: IPropAdminOpts,
  transType: ETransType
) => {
  const parts: string[] = [];

  parts.push(statusText(searchOptions?.Status, transType));

  const unit = transType === ETransType.sell ? "tỷ" : "triệu";
  const priceFrm = searchOptions?.PriceFrm;
  const priceTo = searchOptions?.PriceTo;
  if (priceTo && !priceFrm) {
    parts.push(`giá dưới ${priceTo} ${unit}`);
  } else if (priceFrm && priceTo) {
    parts.push(`giá từ ${priceFrm} - ${priceTo} ${unit}`);
  } else if (priceFrm && !priceTo) {
    parts.push(`giá trên ${priceFrm} ${unit}`);
  }

  const areaFrm = searchOptions?.AreaFrm;
  const areaTo = searchOptions?.AreaTo;
  if (areaFrm && areaTo) {
    parts.push(`từ ${areaFrm}m² - ${areaTo}m²`);
  } else if (areaFrm && !areaTo) {
    parts.push(`diện tích trên ${areaFrm}m²`);
  } else if (!areaFrm && areaTo) {
    parts.push(`diện tích dưới ${areaTo}m²`);
  }

  return parts.join(", ");
};
