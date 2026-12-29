"use client";

import { ArrowLeft, MapPin, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useMemo, useState } from "react";

import RenderArea from "@/lib/components/shared/CustomRender/RenderArea";
import { appConst } from "@/lib/core/configs/appConst";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import type { IPropResponse } from "@/lib/interfaces/Property/IProp";
import { usePropStore } from "@/lib/stored/PropStored";
import { compareItems } from "@/lib/stored/PropStored/CompareSlice";
import apartmentUnitApi from "@/services/api/apartment/unit/apartmentUnitApi";
import type { IApartmentUnitResponse } from "@/services/api/apartment/unit/IApartmentUnit";
import propertyApi from "@/services/api/property/propertyApi";

type Row<T> = { label: string; render: (item: T) => ReactNode };
type ComparisonColumn = { id: number; code: string; image: string; detailUrl: string; cells: ReactNode[] };

const Price = ({ value, perSquareMeter }: { value?: string; perSquareMeter?: string }) => (
  <div className="comparison-price">
    <strong>{value || "—"}</strong>
    {perSquareMeter && <span>{perSquareMeter.trim().startsWith("~") ? perSquareMeter : `~${perSquareMeter}`}</span>}
  </div>
);

const Ward = ({ ward, old }: { ward?: string; old?: string }) => (
  <div className="comparison-location">
    <span>{ward || "—"}</span>
    {old && <small>{old}</small>}
  </div>
);

const oldAddress = (...parts: (string | undefined)[]) => {
  const text = parts.filter(Boolean).join(", ");
  return !text || text.includes("(cũ)") ? text : `${text} (cũ)`;
};

const propertyRows: Row<IPropResponse>[] = [
  { label: "Giá bán", render: (property) => <Price value={property.DisplayPrice} perSquareMeter={property.PricePerSquareMeter} /> },
  { label: "Loại BĐS", render: (property) => property.PropAddress.PropTypeName || "—" },
  { label: "Vị trí", render: (property) => property.PropAddress.LocationName || "—" },
  {
    label: "Diện tích",
    render: (property) => <RenderArea area={property.Area} width={property.Width} length={property.Length} />,
  },
  {
    label: "Phường / Xã",
    render: ({ PropAddress: address }) => (
      <Ward ward={address.WardName} old={oldAddress(address.OldWardName, address.OldDistrictName) || address.DistrictName} />
    ),
  },
  { label: "Đường", render: (property) => property.PropAddress.StreetName || "—" },
  { label: "Kết cấu", render: (property) => property.CustomDisplayStructures || "—" },
  { label: "Video", render: (property) => (property.Video ? "Có" : "Không") },
  {
    label: "Bản đồ",
    render: (property) => (
      <Link className="comparison-map-link" href={`${AppRoutes.map.url}?PropertyId=${property.Id}`}>
        <MapPin size={16} aria-hidden="true" />
        Xem vị trí
      </Link>
    ),
  },
];

const unitRows: Row<IApartmentUnitResponse>[] = [
  { label: "Giá", render: (unit) => <Price value={unit.Contact.DisplayPrice} /> },
  { label: "Tên chung cư", render: (unit) => unit.Apartment.Name || "—" },
  { label: "Loại hình", render: (unit) => unit.ApartmentUnitTypeName || "—" },
  { label: "Block / Tầng", render: (unit) => `${unit.Block || "—"} / ${unit.FloorNumber || "—"}` },
  { label: "Diện tích", render: (unit) => (unit.Area ? <RenderArea area={unit.Area} /> : "—") },
  { label: "Số phòng", render: (unit) => unit.Bedroom ?? "—" },
  { label: "Số toilet", render: (unit) => unit.Bathroom ?? "—" },
  { label: "Hướng cửa", render: (unit) => unit.DirectionName || "—" },
  {
    label: "Phường / Xã",
    render: ({ Apartment: project }) =>
      project.NewWardName ? (
        <Ward ward={project.NewWardName} old={oldAddress(project.WardName, project.DistrictName)} />
      ) : (
        <Ward ward={project.WardName} old={project.DistrictName} />
      ),
  },
  { label: "Đường", render: (unit) => unit.Apartment.StreetName || "—" },
  { label: "Video", render: (unit) => (unit.Video ? "Có" : "Không") },
];

const loadProperty = async (id: number): Promise<ComparisonColumn> => {
  const { data } = await propertyApi.getById(id);
  return {
    id,
    code: String(id),
    image: data.MainImage?.Path || appConst.PROP_FALLBACK_IMAGE,
    detailUrl: `${AppRoutes.property.url}/${id}?TransType=${data.TransType}`,
    cells: propertyRows.map((row) => row.render(data)),
  };
};

const loadUnit = async (id: number): Promise<ComparisonColumn> => {
  const { data } = await apartmentUnitApi.getById(id);
  return {
    id,
    code: data.Code,
    image: data.MainImage?.Path || appConst.PROP_FALLBACK_IMAGE,
    detailUrl: `${AppRoutes.apartmentUnit.url}/${id}`,
    cells: unitRows.map((row) => row.render(data)),
  };
};

const PropComparePage = ({ isUnit = false }: { isUnit?: boolean }) => {
  const router = useRouter();
  const { listCompare: allCompare, toggleCompare } = usePropStore();
  const listCompare = useMemo(() => compareItems(allCompare, isUnit), [allCompare, isUnit]);
  const [data, setData] = useState<ComparisonColumn[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const listUrl = isUnit ? AppRoutes.apartmentUnit.url : AppRoutes.property.url;
  const labels = (isUnit ? unitRows : propertyRows).map((row) => row.label);

  useEffect(() => {
    let active = true;

    const fetchProperties = async () => {
      if (listCompare.length === 0) {
        setData([]);
        setLoadError("");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setLoadError("");
      try {
        const results = await Promise.all(listCompare.map((item) => (isUnit ? loadUnit : loadProperty)(item.Id)));
        if (active) setData(results);
      } catch (error) {
        if (active) {
          setLoadError(error instanceof Error ? error.message : "Không thể tải thông tin bất động sản.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void fetchProperties();
    return () => {
      active = false;
    };
  }, [listCompare, isUnit]);

  return (
    <main className="property-comparison-page">
      <header className="comparison-heading">
        <button type="button" className="comparison-back" onClick={() => router.push(listUrl)} aria-label="Quay lại danh sách bất động sản">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1>{isUnit ? AppRoutes.unitCompare.name : "So sánh bất động sản"}</h1>
          <p>
            <span>{isUnit ? AppRoutes.apartmentUnit.name : "Mua bán BĐS"}</span>
            <span aria-hidden="true">/</span>
            {isUnit ? AppRoutes.unitCompare.name : "So sánh BĐS"}
          </p>
        </div>
      </header>

      <section className="comparison-content" aria-labelledby="comparison-count">
        <h2 id="comparison-count">Có {listCompare.length} {isUnit ? "căn hộ" : "BĐS"} được chọn để so sánh:</h2>
        {isLoading ? (
          <div className="comparison-message" role="status">Đang tải thông tin bất động sản...</div>
        ) : loadError ? (
          <div className="comparison-message comparison-error" role="alert">{loadError}</div>
        ) : data.length === 0 ? (
          <div className="comparison-message">
            Chưa có bất động sản nào được chọn.
            <button type="button" onClick={() => router.push(listUrl)}>Quay lại danh sách</button>
          </div>
        ) : (
          <div className="comparison-table-scroll">
            <table className="comparison-table">
              <colgroup>
                <col className="comparison-label-column" />
                {data.map((property) => <col key={property.id} className="comparison-property-column" />)}
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">{isUnit ? "Căn hộ" : "Bất động sản"}</th>
                  {data.map((property, propertyIndex) => (
                    <th scope="col" key={property.id} className="comparison-property-heading">
                      <div className="comparison-image-wrap">
                        <Image
                          src={property.image}
                          alt={`${isUnit ? "Căn hộ" : "Bất động sản"} ${property.code}`}
                          width={200}
                          height={150}
                          className="comparison-image"
                          unoptimized
                          priority={propertyIndex === 0}
                        />
                        <button
                          type="button"
                          className="comparison-remove"
                          aria-label={`Bỏ ${isUnit ? "căn hộ" : "bất động sản"} ${property.code} khỏi danh sách so sánh`}
                          onClick={() => {
                            const item = listCompare.find((candidate) => candidate.Id === property.id);
                            if (item) toggleCompare(item);
                          }}
                        >
                          <X size={14} />
                        </button>
                      </div>
                      <span className="comparison-property-code">Mã: {property.code}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {labels.map((label, index) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {data.map((property) => (
                      <td key={property.id}>{property.cells[index]}</td>
                    ))}
                  </tr>
                ))}
                <tr className="comparison-actions-row">
                  <th scope="row" aria-label="Thao tác" />
                  {data.map((property) => (
                    <td key={property.id}>
                      <button
                        type="button"
                        className="comparison-detail-button"
                        onClick={() => router.push(property.detailUrl)}
                      >
                        Xem chi tiết
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>

      <style jsx global>{`
        .property-comparison-page {
          min-height: calc(var(--app-vh100) - 156px);
          padding: 16px 24px 32px;
          background: #fff;
          color: #0a0a0a;
          font-family: Inter, sans-serif;
        }

        .comparison-heading {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          margin-bottom: 20px;
        }

        .comparison-back {
          display: inline-flex;
          flex: 0 0 auto;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 32px;
          padding: 0;
          color: #0a0a0a;
          background: transparent;
          border: 0;
          cursor: pointer;
        }

        .comparison-heading h1 {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
          line-height: 32px;
        }

        .comparison-heading p {
          display: flex;
          gap: 8px;
          margin: 2px 0 0;
          color: #737373;
          font-size: 12px;
          line-height: 18px;
        }

        .comparison-content {
          padding: 0 0 24px;
        }

        .comparison-content h2 {
          margin: 0 0 12px 8px;
          font-size: 16px;
          font-weight: 700;
          line-height: 20px;
        }

        .comparison-table-scroll {
          width: 100%;
          overflow-x: auto;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
        }

        .comparison-table {
          width: 100%;
          min-width: max-content;
          table-layout: fixed;
          border-collapse: separate;
          border-spacing: 0;
          font-size: 14px;
        }

        .comparison-table th,
        .comparison-table td {
          padding: 12px;
          text-align: left;
          vertical-align: middle;
          border-bottom: 1px solid #e5e5e5;
        }

        .comparison-table thead th {
          padding: 12px;
          font-weight: 500;
        }

        .comparison-table thead th:first-child,
        .comparison-table tbody th {
          width: 150px;
          color: #737373;
          font-size: 12px;
          font-weight: 500;
        }

        .comparison-table thead th:first-child {
          vertical-align: top;
        }

        .comparison-property-heading {
          position: relative;
        }

        .comparison-image-wrap {
          position: relative;
          width: 200px;
          max-width: 100%;
          height: 150px;
          overflow: hidden;
          border-radius: 8px;
        }

        .comparison-image {
          display: block;
          width: 200px;
          max-width: 100%;
          height: 150px;
          border-radius: 8px;
          object-fit: contain;
        }

        .comparison-remove {
          position: absolute;
          top: 0;
          right: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 18px;
          height: 18px;
          padding: 0;
          color: #0a0a0a;
          background: #fff;
          border: 1px solid #a1a1aa;
          border-radius: 50%;
          cursor: pointer;
        }

        .comparison-property-code {
          display: block;
          margin-top: 6px;
          font-size: 16px;
          font-weight: 700;
          line-height: 24px;
        }

        .comparison-table tbody th,
        .comparison-table tbody td {
          height: 52px;
          line-height: 20px;
        }

        .comparison-table tbody td {
          color: #0a0a0a;
          font-weight: 400;
          overflow-wrap: anywhere;
        }

        .comparison-label-column {
          width: 150px;
        }

        .comparison-property-column {
          width: 240px;
        }

        .comparison-price,
        .comparison-location {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .comparison-price strong {
          font-size: 14px;
          font-weight: 700;
        }

        .comparison-price span,
        .comparison-location small {
          color: #a1a1aa;
          font-size: 12px;
          line-height: 16px;
        }

        .comparison-map-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 0;
          color: #0688f0;
          background: transparent;
          border: 0;
          font: inherit;
          cursor: pointer;
        }

        .comparison-actions-row th,
        .comparison-actions-row td {
          border-bottom: 0;
        }

        .comparison-detail-button {
          width: 100%;
          min-height: 36px;
          padding: 6px 12px;
          color: #fff;
          background: #0688f0;
          border: 0;
          border-radius: 8px;
          font: inherit;
          cursor: pointer;
        }

        .comparison-detail-button:hover {
          background: #0478d4;
        }

        .comparison-message {
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 120px;
          padding: 24px;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          color: #737373;
          font-size: 14px;
        }

        .comparison-message button {
          color: #0688f0;
          background: transparent;
          border: 0;
          cursor: pointer;
        }

        .comparison-error {
          color: #c63d43;
        }

        @media (max-width: 640px) {
          .property-comparison-page {
            padding: 12px;
          }

          .comparison-heading h1 {
            font-size: 18px;
          }
        }
      `}</style>
    </main>
  );
};

export default PropComparePage;
