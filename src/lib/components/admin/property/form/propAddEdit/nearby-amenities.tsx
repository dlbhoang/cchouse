import { Button, type FormInstance, Spin, Tag, Typography } from "antd";
import { useEffect, useState } from "react";

import amenityApi, { EAmenityStatus } from "@/services/api/property/amenityApi";

type Props = { lat?: number | string | null; lng?: number | string | null; form?: FormInstance; utilsField?: string };

// Mục "Gần ..." trong EUtilities = 6 + EAmenityType (xem Enum.cs phía API).
const NEAR_UTIL_MIN = 7;
const NEAR_UTIL_MAX = 11;
export const nearUtilities = (types: number[], current: number[] = []) => [
  ...current.map(Number).filter((v) => v < NEAR_UTIL_MIN || v > NEAR_UTIL_MAX),
  ...[...new Set(types)].sort().map((t) => 6 + t),
];

// Mỗi loại chỉ hiện vài điểm gần nhất, còn lại bấm "Xem thêm".
const PREVIEW_COUNT = 2;

const distance = (m: number) => (m >= 1000 ? `${(m / 1000).toFixed(1).replace(".", ",")} km` : `${m} m`);

/** Tiện ích xung quanh tự lấy theo toạ độ BĐS, chỉ để xem: không cần nhập tay. */
const NearbyAmenities = ({ lat, lng, form, utilsField = "Utils" }: Props) => {
  const { data, isLoading, error } = amenityApi.useNearby(lat, lng);
  const items = data?.data ?? [];
  const [expanded, setExpanded] = useState<string[]>([]);

  // Có tiện ích loại nào trong 5 km thì tự chọn "Gần ..." tương ứng; giữ các tiện ích nội khu đã chọn tay.
  useEffect(() => {
    if (!form || !data) return;
    const current: number[] = form.getFieldValue(utilsField) ?? [];
    const next = nearUtilities(data.data.map((x) => x.Type), current);
    if (next.join() !== current.map(Number).join()) form.setFieldValue(utilsField, next);
  }, [data, form, utilsField]);

  if (lat == null || lng == null || lat === "" || lng === "")
    return <Typography.Text type="secondary">Chọn vị trí trên bản đồ ở mục Địa chỉ, hệ thống sẽ tự lấy tiện ích trong 5 km.</Typography.Text>;
  if (isLoading) return <Spin size="small" />;
  if (error) return <Typography.Text type="danger">Không tải được tiện ích xung quanh.</Typography.Text>;
  if (!items.length) return <Typography.Text type="secondary">Chưa có tiện ích nào trong 5 km quanh vị trí này.</Typography.Text>;

  const groups = items.reduce<Record<string, typeof items>>((acc, x) => ((acc[x.TypeName] ??= []).push(x), acc), {});
  const hasPending = items.some((x) => x.Status === EAmenityStatus.Pending);
  return (
    <div className="property-nearby-amenities" style={{ marginTop: 6 }}>
      {Object.entries(groups).map(([type, list]) => {
        const open = expanded.includes(type);
        const sorted = [...list].sort((a, b) => a.DistanceMeters - b.DistanceMeters);
        return (
          <div key={type} style={{ marginBottom: 6 }}>
            <Typography.Text strong>{type}: </Typography.Text>
            {(open ? sorted : sorted.slice(0, PREVIEW_COUNT)).map((x) => (
              <Tag key={x.Id} color={x.Status === EAmenityStatus.Pending ? "gold" : undefined}>
                {x.Name} · {distance(x.DistanceMeters)}{x.Status === EAmenityStatus.Pending ? " · chờ duyệt" : ""}
              </Tag>
            ))}
            {sorted.length > PREVIEW_COUNT && (
              <Button
                type="link"
                size="small"
                htmlType="button"
                aria-expanded={open}
                onClick={() => setExpanded((v) => (open ? v.filter((t) => t !== type) : [...v, type]))}
              >
                {open ? "Thu gọn" : `Xem thêm (${sorted.length - PREVIEW_COUNT})`}
              </Button>
            )}
          </div>
        );
      })}
      {hasPending && <Typography.Text type="secondary">Tiện ích màu vàng đang chờ duyệt, website chưa hiện cho khách.</Typography.Text>}
    </div>
  );
};

export default NearbyAmenities;
