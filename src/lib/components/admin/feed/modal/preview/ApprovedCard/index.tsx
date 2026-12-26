import { Button } from "antd";
import Link from "next/link";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import type { IFeedResponse } from "@/services/api/feed/IFeed";

export default function FeedApprovedCard({ data, onClose }: { data: IFeedResponse; onClose: () => void }) {
  const property = data.Property;
  const address = [[property.ShowAddressNumber ? property.AddressNumber : "", property.StreetName].filter(Boolean).join(" "), property.WardName, property.DistrictName].filter(Boolean).join(", ");
  const image = property.Images?.find((item): item is string => typeof item === "string");
  const detailUrl = `${AppRoutes.feed.url}/${data.Id}/detail`;
  const size = property.Length && property.Width ? ` (${property.Width}×${property.Length})m` : "";

  return (
    <>
      <div className="px-6 py-4">
        <p className="mb-4 rounded-lg bg-[#dcfce7] px-4 py-2 font-medium text-[#17803d]">
          Bất động sản đã được phê duyệt và hiển thị công khai
        </p>
        <div className="flex flex-col gap-4 sm:flex-row">
          {image && <img src={image} alt="" className="h-[160px] w-full rounded-xl object-cover sm:w-[280px]" />}
          <div className="min-w-0 space-y-1.5 text-sm">
            <div className="flex items-start gap-2">
              <span className="shrink-0 rounded bg-[#f5f5f5] px-2 py-0.5">Mã: {data.Id}</span>
              <strong className="text-base leading-6">{address || data.Title}</strong>
            </div>
            <p><span className="text-[#a1a1aa]">Kết cấu: </span>{property.CustomDisplayStructures || property.DisplayStructures?.join(", ") || "—"}</p>
            <p><span className="text-[#a1a1aa]">Loại: </span>{property.PropTypeName || "—"}</p>
            <p>
              <span className="text-[#a1a1aa]">DTTT: </span>{property.Area > 0 ? `${property.Area}m²${size}` : "—"}
              <span className="ml-3 text-[#a1a1aa]">Giá: </span>
              <strong>{property.HiddenPrice ? "Thoả thuận" : property.DisplayPrice}</strong>
              {!property.HiddenPrice && <span className="ml-1 text-[#a1a1aa]">{property.PricePerSquareMeter}</span>}
            </p>
            <Link href={detailUrl} onClick={onClose} className="text-[#0688f0] underline">Xem chi tiết</Link>
          </div>
        </div>
      </div>
      <footer className="flex justify-end gap-2 border-t border-[#e5e5e5] px-6 py-4">
        <Button size="large" onClick={onClose}>Đóng</Button>
        <Link href={detailUrl} onClick={onClose}><Button size="large" type="primary">Xem tin đăng</Button></Link>
      </footer>
    </>
  );
}
