import { useId, useState, type ReactNode } from "react";
import RenderArea from "@/lib/components/shared/CustomRender/RenderArea";
import { CombineStructures } from "@/lib/core/utils/myFormat";
import type { IEnumItem, IEnumList } from "@/lib/interfaces/base/ISelectListBase";
import type { IPropFeedResponse } from "@/services/api/feed/IPropFeed";
import "./styles.css";

export default function Characteristics({ data, enums }: { data: IPropFeedResponse; enums: IEnumList }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const names = (values: number[] | undefined, options: IEnumItem[]) =>
    values?.map(value => options.find(item => item.Value === value)?.Name).filter(Boolean).join(", ");
  const fields: { label: string; icon: string; value: ReactNode }[] = [
    { label: "Loại BĐS", icon: "imgLiBuilding2", value: data.PropTypeName?.trim() },
    ...(Number(data.PropTypeId) === 3 ? [
      { label: "Tên dự án", icon: "imgLiBuilding2", value: data.ApartmentName?.trim() },
      { label: "Loại hình", icon: "imgLiHouse", value: enums.ApartmentUnitType.find(item => item.Value === Number(data.ApartmentUnitType))?.Name },
      { label: "Tháp / Block", icon: "imgLiBuilding2", value: data.Block?.trim() },
      { label: "Tầng số", icon: "imgLiLayers", value: data.FloorNumber },
      { label: "Mã căn hộ", icon: "imgLiMapPinHouse", value: data.Code?.trim() },
      { label: "Hướng ban công", icon: "imgLiCompass", value: enums.Direction.find(item => item.Value === Number(data.BalconyDirection))?.Name },
    ] : []),
    { label: "Vị trí", icon: "imgLiMapPinHouse", value: data.LocationName?.trim() && `${data.LocationName.trim()}${data.IsOneWay ? " (1 chiều)" : ""}` },
    { label: "Diện tích", icon: "imgLiRulerDimensionLine", value: data.Area > 0 ? <RenderArea area={data.Area} length={data.Length} width={data.Width} /> : null },
    { label: "Diện tích sàn", icon: "imgLiScaling", value: data.FloorArea > 0 ? `${data.FloorArea} m²` : null },
    { label: "Kết cấu", icon: "imgLiLayers", value: data.Structures?.length || (data.Basement ?? 0) > 0 || (data.Floors ?? 0) > 0 ? CombineStructures(enums.Structures, data) : null },
    { label: "Pháp lý", icon: "imgLiScale", value: enums.Law.find(item => item.Value === Number(data.Laws))?.Name },
    { label: "Hướng nhà", icon: "imgLiCompass", value: data.DirectionName?.trim() },
    { label: "Nội thất", icon: "imgLiSofa", value: data.Furniture?.trim() },
    { label: "Hiện trạng", icon: "imgLiHouse", value: enums.StatusUsage.find(item => item.Value === data.StatusUsage)?.Name },
    { label: "Tiện ích", icon: "imgLiSparkles", value: names(data.Utils, enums.Utilities) },
    { label: "Số phòng", icon: "imgLiBed", value: (data.Bedroom ?? 0) > 0 ? `${data.Bedroom} phòng` : null },
    { label: "Số toilet", icon: "imgLiBath", value: (data.Bathroom ?? 0) > 0 ? `${data.Bathroom} phòng` : null },
    { label: "Trang thiết bị", icon: "imgLiSparkles", value: names(data.Equipments, enums.Equipments) },
    { label: "Đặc điểm vị trí", icon: "imgLiMilestone", value: names(data.LocationFeatures?.filter(value => value <= 4), enums.LocationFeature) || (data.LocationFeatures ? null : data.IsCorner ? data.Location === 2 ? "Căn góc hẻm" : data.Location === 1 ? "Căn góc MT" : "Căn góc" : null) },
    { label: "Đặc điểm nổi bật", icon: "imgLiSparkles", value: names(data.LocationFeatures?.filter(value => value > 4), enums.LocationFeature) },
  ].filter(field => field.value !== null && field.value !== undefined && field.value !== "");

  if (!fields.length) return null;
  return <section className="feed-characteristics" aria-label="Đặc điểm bất động sản">
    <h3>Đặc điểm bất động sản</h3>
    <dl id={id} className="feed-characteristics-grid" data-expanded={expanded}>
      {fields.map(field => <div key={field.label} className="feed-characteristics-field">
        <dt><img src={`/images/feed-detail/${field.icon}.svg`} alt="" />{field.label}</dt>
        <dd>{field.value}</dd>
      </div>)}
    </dl>
    {fields.length > 4 && <button type="button" className="feed-characteristics-toggle" data-desktop={fields.length > 8} aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(value => !value)}>
      {expanded ? "Thu gọn" : "Xem thêm"}<img src="/images/feed-detail/chevron-down.svg" alt="" />
    </button>}
  </section>;
}
