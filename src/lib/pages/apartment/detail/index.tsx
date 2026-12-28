"use client";
import { Alert, Button, Empty, Input, Spin, Tabs } from "antd";
import { ChevronDown, Eye, EyeOff, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import useSWR from "swr";

import "@/lib/pages/property/prop-detail/property-detail.css";
import "./project-detail.css";
import { groupContacts, maskPhone } from "@/lib/components/admin/apartment/investor-contacts";
import HistoryTree from "@/lib/components/shared/HistoryTree";
import { DeletedImgModal } from "@/lib/components/shared/MyModal";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { ETableName } from "@/lib/core/enum";
import { hasMapCoordinates, mapEmbedUrl } from "@/lib/core/utils/map-coordinates";
import { CombineAddress, FormatDate } from "@/lib/core/utils/myFormat";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { DetailField } from "@/lib/pages/property/prop-detail/components/detail-field";
import MediaGallery from "@/lib/pages/property/prop-detail/components/media-gallery";
import apartmentApi from "@/services/api/apartment/apartmentApi";
import { apartmentStatuses, type IApartmentResponse } from "@/services/api/apartment/IApartment";
import imagesApi from "@/services/api/imagesApi";
import { fileServices } from "@/services/api/services/fileServices";
import ProjectShell from "../project-shell";

const TableName = ETableName.Apartment;
const projectUrl = (id?: number) => `${AppRoutes.apartment.url}/${id}`;

const Investors = ({ contacts }: { contacts?: string[] }) => {
  const [shown, setShown] = useState<string[]>([]);
  if (!contacts?.length) return "--";
  return groupContacts(contacts).map(({ name, phones }) => {
    const visible = shown.includes(name);
    return (
      <div key={name} className="project-investor">
        {name}{phones.length > 0 && ": "}
        {phones.map((phone, index) => (
          <span key={phone}>
            {index > 0 && ", "}
            {visible ? <a href={`tel:${phone}`}>{phone}</a> : <span className="project-phone">{maskPhone(phone)}</span>}
          </span>
        ))}
        {phones.length > 0 && (
          <button
            type="button"
            aria-label={visible ? `Ẩn số của ${name}` : `Hiện số của ${name}`}
            onClick={() => setShown(visible ? shown.filter((item) => item !== name) : [...shown, name])}
          >
            {visible ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
        )}
      </div>
    );
  });
};

const Media = ({ data }: { data: IApartmentResponse }) => {
  const [history, setHistory] = useState<"image" | "video">();
  // Người tải và ngày tải chỉ có với tệp lưu từ khi có lịch sử tệp.
  const { data: files } = useSWR(["project-files", data.Id], async () => {
    const params = { ContentId: data.Id ?? 0, TableName };
    const [images, videos] = await Promise.all([
      imagesApi.get({ ...params, IsVideo: false }),
      imagesApi.get({ ...params, IsVideo: true }),
    ]);
    return [...(images.data ?? []), ...(videos.data ?? [])];
  });
  const withUploader = (urls?: string | string[] | null) =>
    (fileServices.mapFromString(urls || undefined) ?? []).map((file) => {
      const saved = files?.find((item) => item.FileName === file.url?.split("/").pop());
      return { ...file, createdBy: saved?.CreatedBy, createdDate: saved?.CreatedDate };
    });
  const images = [...withUploader(data.Images), ...withUploader(data.LawImages)];
  const videos = withUploader(data.Video as string).map((file) => ({ ...file, isVideo: true }));

  return (
    <>
      {([
        ["image", `Hình ảnh / tài liệu (${images.length}/20)`, "Lịch sử hình ảnh", images],
        ["video", `Video (${videos.length}/3)`, "Lịch sử video", videos],
      ] as const).map(([type, title, link, items]) => (
        <section key={type} className="project-media-section">
          <h3>{title}<Button type="link" onClick={() => setHistory(type)}>{link}</Button></h3>
          <MediaGallery images={[...items]} />
        </section>
      ))}
      {history && (
        <DeletedImgModal
          isOpen
          contentId={data.Id ?? 0}
          TableName={TableName}
          video={history === "video"}
          recordLabel={`Mã BĐS: ${data.Id} - ${data.Name}`}
          createdBy={data.CreatedBy}
          createdDate={data.CreatedDate}
          onClose={() => setHistory(undefined)}
        />
      )}
    </>
  );
};

const ProjectInfo = ({ data }: { data: IApartmentResponse }) => {
  const types = data.DisplayTypes?.join(", ") || "--";
  const area = data.Area ? `${data.Area.toLocaleString("vi-VN")} m²` : "--";
  const mapUrl = hasMapCoordinates(data) ? mapEmbedUrl(data.PlaceId, data.Lat, data.Lng) : undefined;

  return (
    <Tabs
      items={[
        {
          key: "overview",
          label: "Tổng quan dự án",
          children: (
            <div className="project-fields">
              <DetailField label="Mã BĐS:" value={data.Id} />
              <div className="project-span-3">
                <DetailField
                  label="Địa chỉ:"
                  value={<>
                    {data.DisplayAddress}
                    {data.NewWardName && <div className="project-muted">({[data.NewWardName, data.NewProvinceName].filter(Boolean).join(", ")} (mới))</div>}
                    {data.DisplayOldAddress && <div className="project-muted">({data.DisplayOldAddress} (cũ))</div>}
                  </>}
                />
              </div>
              <div className="project-span-4"><DetailField label="Tên bất động sản:" value={data.Name} /></div>
              <div className="project-span-4"><DetailField label="Mô tả:" value={<span className="whitespace-pre-line">{data.Description || "--"}</span>} /></div>
            </div>
          ),
        },
        {
          key: "details",
          label: "Thông tin chi tiết",
          children: <>
            <h3 className="project-tab-title">Thông tin chi tiết</h3>
            <div className="project-fields">
              <DetailField label="Vị trí:" value={["Mặt tiền", "Hẻm"][data.Location - 1]} />
              <DetailField label="Vị trí đường:" value={data.IsOneWay ? "1 chiều" : "--"} />
              <DetailField label="Loại hình:" value={types} />
              <DetailField label="Tổng DTTT:" value={area} />
              <div className="project-span-2"><DetailField label="Pháp lý Nhà, đất:" value={data.LawName || "--"} /></div>
              <div className="project-span-2"><DetailField label="Tiện ích:" value={data.DisplayUtilities?.join(", ") || "--"} /></div>
              <div className="project-span-2"><DetailField label="Chủ đầu tư:" value={<Investors contacts={data.InvestorContacts} />} /></div>
              <div className="project-span-2"><DetailField label="Quy mô:" value={data.Dimension || "--"} /></div>
              <DetailField label="Tình trạng:" value={apartmentStatuses.find((item) => item.value === data.Status)?.label} />
            </div>
          </>,
        },
        { key: "media", label: "Hồ sơ pháp lý", children: <Media data={data} /> },
        {
          key: "map",
          label: "Vị trí bản đồ",
          children: (
            <details open className="project-map">
              <summary><ChevronDown size={16} />Bản đồ xem vị trí</summary>
              {mapUrl ? (
                <div className="pd-map-frame relative">
                  <iframe title={`Bản đồ ${data.Name}`} src={mapUrl} height={360} width="100%" className="block border-0" />
                  <div className="project-map__card">
                    <div><span>Mã: {data.Id}</span><strong>{data.DisplayAddress}</strong></div>
                    <p>Loại: <b>{types}</b></p>
                    <p>DTTT: <b>{area}</b></p>
                  </div>
                </div>
              ) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có vị trí bản đồ" />}
            </details>
          ),
        },
        {
          key: "history",
          label: "Lịch sử",
          children: <>
            <h3 className="project-tab-title">Lịch sử thay đổi</h3>
            <HistoryTree instanceId={data.Id ?? 0} TableName="tblApartment" />
          </>,
        },
      ]}
    />
  );
};

const ApartmentDetail = ({ id: initialId }: { id: number }) => {
  const [id, setId] = useState(initialId);
  const [query, setQuery] = useState("");
  const search = useDebounce(query.trim(), 300);
  // shortcut: danh sách bên trái hiện tối đa 100 dự án, nhiều hơn thì dùng ô tìm kiếm.
  const { data: list, isLoading: listLoading } = apartmentApi.useGet({ search, pageIndex: 1, pageSize: 100 });
  const { data: detail, error, isLoading } = apartmentApi.useGetById(id);
  const data = detail?.data;

  return (
    <ProjectShell crumb="Xem chi tiết" title="Xem chi tiết" backUrl={AppRoutes.apartment.url}>
      <div className="project-detail property-detail">
        <div className="project-detail__card">
          <aside>
            <h2>Danh sách dự án</h2>
            <Input
              prefix={<Search size={16} />}
              placeholder="Tìm kiếm dự án"
              aria-label="Tìm kiếm dự án"
              allowClear
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <Spin spinning={listLoading}>
              <nav aria-label="Danh sách dự án">
                {list?.data.map((item) => (
                  <Link
                    key={item.Id}
                    href={projectUrl(item.Id)}
                    aria-current={item.Id === id ? "true" : undefined}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                      // Đổi dự án tại chỗ để giữ ô tìm kiếm và vị trí cuộn.
                      event.preventDefault();
                      setId(item.Id ?? 0);
                      window.history.replaceState(null, "", projectUrl(item.Id));
                    }}
                  >
                    <strong>{item.Name}</strong>
                    <span>{CombineAddress(item)}</span>
                  </Link>
                ))}
                {list?.data.length === 0 && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Không có dự án phù hợp" />}
              </nav>
            </Spin>
          </aside>
          <main>
            <header>
              <h2>Thông tin dự án</h2>
              {data && (
                <p>
                  <span>Người nhập: <b>{data.CreatedBy || "--"}</b></span>
                  <span>Ngày nhập: <b>{data.CreatedDate ? FormatDate(data.CreatedDate).replaceAll("-", "/") : "--"}</b></span>
                </p>
              )}
            </header>
            {error && <Alert type="error" showIcon message="Không tải được dự án" />}
            {isLoading && <Spin className="!block py-20" />}
            {data && <ProjectInfo key={data.Id} data={data} />}
          </main>
        </div>
        <footer>
          <Link href={`${projectUrl(id)}/edit`} className="project-detail__edit">Chỉnh sửa</Link>
        </footer>
      </div>
    </ProjectShell>
  );
};

export default ApartmentDetail;
