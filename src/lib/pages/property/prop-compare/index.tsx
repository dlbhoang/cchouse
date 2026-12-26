"use client";

import { ArrowLeft, MapPin, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";

import RenderArea from "@/lib/components/shared/CustomRender/RenderArea";
import { appConst } from "@/lib/core/configs/appConst";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import type { IPropResponse } from "@/lib/interfaces/Property/IProp";
import { usePropStore } from "@/lib/stored/PropStored";
import propertyApi from "@/services/api/property/propertyApi";

type ComparisonProperty = IPropResponse & { comparisonImage: string };

const PropComparePage = () => {
  const router = useRouter();
  const { listCompare, toggleCompare } = usePropStore();
  const [data, setData] = useState<ComparisonProperty[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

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
        const results = await Promise.all(
          listCompare.map(async (item) => {
            const propertyResult = await propertyApi.getById(item.Id);
            return {
              ...propertyResult.data,
              comparisonImage:
                propertyResult.data.MainImage?.Path || appConst.PROP_FALLBACK_IMAGE,
            };
          }),
        );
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
  }, [listCompare]);

  const rows: { label: string; render: (property: IPropResponse) => ReactNode }[] = [
    {
      label: "Giá bán",
      render: (property) => (
        <div className="comparison-price">
          <strong>{property.DisplayPrice || "—"}</strong>
          {property.PricePerSquareMeter && (
            <span>
              {property.PricePerSquareMeter.trim().startsWith("~")
                ? property.PricePerSquareMeter
                : `~${property.PricePerSquareMeter}`}
            </span>
          )}
        </div>
      ),
    },
    { label: "Loại BĐS", render: (property) => property.PropAddress.PropTypeName || "—" },
    { label: "Vị trí", render: (property) => property.PropAddress.LocationName || "—" },
    {
      label: "Diện tích",
      render: (property) => <RenderArea area={property.Area} width={property.Width} length={property.Length} />,
    },
    {
      label: "Phường / Xã",
      render: (property) => {
        const oldAddress = [property.PropAddress.OldWardName, property.PropAddress.OldDistrictName].filter(Boolean).join(", ");
        const district = oldAddress
          ? oldAddress.includes("(cũ)") ? oldAddress : `${oldAddress} (cũ)`
          : property.PropAddress.DistrictName;
        return (
          <div className="comparison-location">
            <span>{property.PropAddress.WardName || "—"}</span>
            {district && <small>{district}</small>}
          </div>
        );
      },
    },
    { label: "Đường", render: (property) => property.PropAddress.StreetName || "—" },
    { label: "Kết cấu", render: (property) => property.CustomDisplayStructures || "—" },
    { label: "Video", render: (property) => (property.Video ? "Có" : "Không") },
    {
      label: "Bản đồ",
      render: (property) => (
        <button
          type="button"
          className="comparison-map-link"
          onClick={() => router.push(`${AppRoutes.map.url}?PropertyId=${property.Id}`)}
        >
          <MapPin size={16} aria-hidden="true" />
          Xem vị trí
        </button>
      ),
    },
  ];

  return (
    <main className="property-comparison-page">
      <header className="comparison-heading">
        <button type="button" className="comparison-back" onClick={() => router.push(AppRoutes.property.url)} aria-label="Quay lại danh sách bất động sản">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1>So sánh bất động sản</h1>
          <p>
            <span>Mua bán BĐS</span>
            <span aria-hidden="true">/</span>
            So sánh BĐS
          </p>
        </div>
      </header>

      <section className="comparison-content" aria-labelledby="comparison-count">
        <h2 id="comparison-count">Có {listCompare.length} BĐS được chọn để so sánh:</h2>
        {isLoading ? (
          <div className="comparison-message" role="status">Đang tải thông tin bất động sản...</div>
        ) : loadError ? (
          <div className="comparison-message comparison-error" role="alert">{loadError}</div>
        ) : data.length === 0 ? (
          <div className="comparison-message">
            Chưa có bất động sản nào được chọn.
            <button type="button" onClick={() => router.push(AppRoutes.property.url)}>Quay lại danh sách</button>
          </div>
        ) : (
          <div className="comparison-table-scroll">
            <table className="comparison-table">
              <colgroup>
                <col className="comparison-label-column" />
                {data.map((property) => <col key={property.Id} className="comparison-property-column" />)}
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">Bất động sản</th>
                  {data.map((property, propertyIndex) => (
                    <th scope="col" key={property.Id} className="comparison-property-heading">
                      <div className="comparison-image-wrap">
                        <Image
                          src={property.comparisonImage}
                          alt={`Bất động sản ${property.Id}`}
                          width={200}
                          height={150}
                          className="comparison-image"
                          unoptimized
                          priority={propertyIndex === 0}
                        />
                        <button
                          type="button"
                          className="comparison-remove"
                          aria-label={`Bỏ bất động sản ${property.Id} khỏi danh sách so sánh`}
                          onClick={() => {
                            const item = listCompare.find((candidate) => candidate.Id === property.Id);
                            if (item) toggleCompare(item);
                          }}
                        >
                          <X size={14} />
                        </button>
                      </div>
                      <span className="comparison-property-code">Mã: {property.Id}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {data.map((property) => (
                      <td key={property.Id}>{row.render(property)}</td>
                    ))}
                  </tr>
                ))}
                <tr className="comparison-actions-row">
                  <th scope="row" aria-label="Thao tác" />
                  {data.map((property) => (
                    <td key={property.Id}>
                      <button
                        type="button"
                        className="comparison-detail-button"
                        onClick={() => router.push(`${AppRoutes.property.url}/${property.Id}?TransType=${property.TransType}`)}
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
