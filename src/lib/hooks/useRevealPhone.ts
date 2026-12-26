import { useState } from "react";
import propertyApi from "@/services/api/property/propertyApi";

/** SĐT tin BĐS: API trả số đã che 4 số cuối, bấm "Xem" mới gọi reveal-phone (có log + rate limit). */
export function useRevealPhone(propId: number, customerPhone?: string[] | string) {
  const listed = (customerPhone?.toString() ?? "").split(",").map((p) => p.trim()).filter(Boolean);
  const [revealed, setRevealed] = useState<string[]>();
  const [loading, setLoading] = useState(false);
  // "Đã xem 12/30 tin hôm nay"; undefined khi không giới hạn hoặc chưa gọi API.
  const [quota, setQuota] = useState<string>();
  // Người phụ trách tin, role 1, 2 và admin đã nhận số đầy đủ, không cần gọi API.
  const isMasked = listed.some((p) => p.includes("*"));

  const reveal = async () => {
    if (!isMasked) return setRevealed(listed);
    setLoading(true);
    try {
      const { Phones, Used, Limit } = (await propertyApi.revealPhone(propId)).data;
      setRevealed(Phones);
      setQuota(Limit == null ? undefined : `Đã xem ${Used}/${Limit} tin hôm nay`);
    } catch {
      // axiosClient đã hiện thông báo lỗi (ẩn SĐT, không có quyền, quá nhanh).
    } finally {
      setLoading(false);
    }
  };

  return { listed, revealed, reveal, loading, quota, hide: () => setRevealed(undefined) };
}
