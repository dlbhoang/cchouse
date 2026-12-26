"use client";

import { Button, ConfigProvider, Modal } from "antd";
import dynamic from "next/dynamic";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import PropertyFilter from "@/lib/components/admin/property/filter";
import PropertyDetailDialog from "@/lib/components/admin/property/detail-dialog";
import { PropListMap } from "@/lib/components/admin/property/propListMap";
import { ETransType } from "@/lib/core/enum";
import { objToQueryString } from "@/lib/core/utils/app-func";
import { hasMapCoordinates } from "@/lib/core/utils/map-coordinates";
import type { IPropAdminOpts } from "@/lib/interfaces/filter/ISearchOptions";
import type { IPropAdminMap, IPropResponse } from "@/lib/interfaces/Property/IProp";
import { useAdminContext } from "@/lib/stored";
import propertyApi from "@/services/api/property/propertyApi";
import { MapServices } from "@/services/api/services/mapServices";
import { mapReviewFixtures, mapReviewPolygon } from "./review-fixtures";
import "./map-page.css";

const MyLeaflet = dynamic(() => import("@/lib/components/leaflet"), {
  ssr: false,
});

const parseMockNumbers = (value: unknown): number[] => {
  const values = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : value == null
        ? []
        : [value];

  return values
    .filter((item) => item != null && item !== "")
    .map((item) => Number(item))
    .filter((item) => Number.isFinite(item));
};

const mockMatchesRange = (
  value: number | undefined,
  from: unknown,
  to: unknown,
) => {
  const min = parseMockNumbers(from)[0];
  const max = parseMockNumbers(to)[0];
  return (
    (min === undefined || (value !== undefined && value >= min)) &&
    (max === undefined || (value !== undefined && value <= max))
  );
};

const filterMapMockProperties = (options: IPropAdminOpts) => {
  const search = String(options.search ?? "")
    .trim()
    .toLocaleLowerCase("vi-VN");
  const statuses = new Set(parseMockNumbers(options.Status));

  return mapReviewFixtures.filter((item) => {
    if (item.TransType !== Number(options.TransType)) return false;
    if (statuses.size > 0 && !statuses.has(item.Status)) return false;
    if (
      search &&
      ![
        item.Id,
        item.PropAddress.PropName,
        item.PropAddress.DisplayAddress,
        item.PropAddress.DistrictName,
        item.PropAddress.WardName,
        item.CustomerName,
      ]
        .join(" ")
        .toLocaleLowerCase("vi-VN")
        .includes(search)
    ) {
      return false;
    }

    return (
      mockMatchesRange(item.Price, options.PriceFrm, options.PriceTo) &&
      mockMatchesRange(item.Area, options.AreaFrm, options.AreaTo) &&
      mockMatchesRange(item.Length, options.LengthFrm, options.LengthTo) &&
      mockMatchesRange(item.Width, options.WidthFrm, options.WidthTo)
    );
  });
};

const MapPage = () => {
  const { smallScreen, provinces, districts } = useAdminContext();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [polygon, setPolygon] = useState<any[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<IPropAdminMap>();
  const [isResultsOpen, setIsResultsOpen] = useState(true);
  const [detailDialog, setDetailDialog] = useState<{
    open: boolean;
    data?: IPropResponse;
    loading: boolean;
    error: boolean;
  }>({ open: false, loading: false, error: false });
  const detailRequestId = useRef(0);

  const propertyId = searchParams?.get("PropertyId");
  const isMockMode = searchParams?.get("mapMock") === "1";
  const filterParams = new URLSearchParams(searchParams?.toString() ?? "");
  filterParams.delete("PropertyId");
  filterParams.delete("mapMock");
  filterParams.delete("mapBoundary");
  const filtersQuery = filterParams.toString();
  const searchOptions = useMemo(() => {
    const params = new URLSearchParams(filtersQuery);
    return {
      ...Object.fromEntries(params),
      TransType:
        Number(params.get("TransType")) === ETransType.rent
          ? ETransType.rent
          : ETransType.sell,
      ProvinceId: Number(params.get("ProvinceId")) || 1,
    } as unknown as IPropAdminOpts;
  }, [filtersQuery]);

  const {
    data: points,
    error: pointsError,
    mutate: mutatePoints,
  } = propertyApi.useGetCoordinates({
    ...searchOptions,
    pageIndex: 1,
    pageSize: 10000,
  }, !isMockMode);
  const mockProperties = useMemo(
    () => (isMockMode ? filterMapMockProperties(searchOptions) : undefined),
    [isMockMode, searchOptions],
  );
  const mapPoints: IPropAdminMap[] = useMemo(
    () => mockProperties ?? (Array.isArray(points?.data) ? points.data : []),
    [mockProperties, points?.data],
  );
  useEffect(() => {
    if (!propertyId) {
      setSelectedProperty(undefined);
      return;
    }
    const id = Number(propertyId);
    if (!Number.isSafeInteger(id) || id <= 0) {
      setSelectedProperty(undefined);
      return;
    }
    const property = mapPoints.find((item) => item.Id === id);
    setSelectedProperty(property);
  }, [mapPoints, propertyId]);

  useEffect(() => {
    let active = true;
    const fetchPolygon = async () => {
      const { ProvinceId, DistrictId } = Object.fromEntries(
        searchParams?.entries() ?? [],
      );
      if (!ProvinceId || !DistrictId) {
        setPolygon(
          isMockMode && searchParams?.get("mapBoundary") === "1"
            ? mapReviewPolygon
            : [],
        );
        return;
      }
      if (isMockMode) {
        setPolygon(
          searchParams?.get("mapBoundary") === "1" ? mapReviewPolygon : [],
        );
        return;
      }
      const refProvince = provinces.find(
        (item) => item.Id.toString() === ProvinceId,
      )?.RefKey;
      const refDistrict = districts.find(
        (item) => item.Id.toString() === DistrictId,
      )?.RefKey;
      try {
        const data = await MapServices.getPolygon(
          refProvince ?? "",
          refDistrict ?? "",
        );
        if (active) setPolygon((data?.[0] as any)?.coordinates ?? []);
      } catch {
        if (active) setPolygon([]);
      }
    };
    fetchPolygon();
    return () => {
      active = false;
    };
  }, [districts, isMockMode, provinces, searchParams]);

  const handleFilter = (values: IPropAdminOpts) => {
    setSelectedProperty(undefined);
    const nextOptions = { ...values } as IPropAdminOpts & {
      PropertyId?: number;
    };
    delete nextOptions.PropertyId;
    const query = new URLSearchParams(objToQueryString(nextOptions));
    if (isMockMode) query.set("mapMock", "1");
    router.push(`${window.location.pathname}?${query.toString()}`);
  };

  const hasCoordinates = mapPoints.some(({ PropAddress }) =>
    hasMapCoordinates(PropAddress),
  );

  const selectProperty = (item: IPropAdminMap) => {
    setSelectedProperty(item);
  };
  const navigateToPropertyDetail = (id: number) => {
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    params.delete("PropertyId");
    router.push(`/admin/property/${id}?${new URLSearchParams({ returnTo: `${window.location.pathname}?${params}` })}`);
  };
  const openPropertyDetail = async (item: IPropAdminMap) => {
    const requestId = ++detailRequestId.current;
    setSelectedProperty(item);
    setDetailDialog({ open: true, loading: true, error: false });
    const mockData = mockProperties?.find((property) => property.Id === item.Id);
    if (mockData) {
      if (requestId !== detailRequestId.current) return;
      setDetailDialog({ open: true, data: mockData, loading: false, error: false });
      return;
    }
    try {
      const permission = await propertyApi.checkPropAccess(item.Id);
      if (requestId !== detailRequestId.current) return;
      if (!permission.data.IsAllowed) {
        setDetailDialog({ open: false, loading: false, error: false });
        navigateToPropertyDetail(item.Id);
        return;
      }
      const result = await propertyApi.getById(item.Id);
      if (requestId !== detailRequestId.current) return;
      if (!result.data?.Id) throw new Error("Property not found");
      setDetailDialog({ open: true, data: result.data, loading: false, error: false });
    } catch (error) {
      if (requestId !== detailRequestId.current) return;
      console.error("Failed to load property details from the map.", error);
      setDetailDialog({ open: true, loading: false, error: true });
    }
  };
  const closeDetailDialog = () => {
    detailRequestId.current += 1;
    setDetailDialog({ open: false, loading: false, error: false });
  };
  const focusedProperty = selectedProperty
    ? (mapPoints.find(
        (item) =>
          item.Id === selectedProperty.Id &&
          hasMapCoordinates(item.PropAddress),
      ) ?? selectedProperty)
    : undefined;
  const requestedPropertyId = Number(propertyId);
  const requestedPropertyHasNoCoordinates =
    Boolean(propertyId) &&
    Number.isSafeInteger(requestedPropertyId) &&
    requestedPropertyId > 0 &&
    points !== undefined &&
    !pointsError &&
    !mapPoints.some(
      (item) =>
        item.Id === requestedPropertyId && hasMapCoordinates(item.PropAddress),
    );

  return (
    <ConfigProvider
      theme={{
        token: { colorPrimary: "#0588f0", fontFamily: "Inter, sans-serif" },
        components: {
          Drawer: { colorText: "#0a0a0a" },
          Segmented: { itemSelectedBg: "#0588f0", itemSelectedColor: "#fff" },
        },
      }}
    >
      <main className="admin-map-page">
        <header className="admin-map-heading">
          <div>
            <div className="admin-map-breadcrumb">
              <span>Bản đồ</span>
              <span aria-hidden="true">/</span>
              <strong aria-current="page">Bản đồ nhà đất</strong>
            </div>
            <h1>BẢN ĐỒ NHÀ ĐẤT</h1>
          </div>
        </header>

        <div className="admin-map-filters">
          <PropertyFilter
            onSubmit={handleFilter}
            model={searchOptions}
            mapMode
          />
        </div>

        <section
          className={`admin-map-workspace ${isResultsOpen ? "is-results-open" : "is-results-closed"}`}
        >
          <aside
            id="admin-map-results"
            hidden={!isResultsOpen}
            className={`admin-map-results ${smallScreen ? "mobile-results" : ""}`}
          >
            <PropListMap
              opts={searchOptions}
              mockData={mockProperties}
              selectedId={selectedProperty?.Id}
              onSelect={selectProperty}
              onOpenDetail={openPropertyDetail}
            />
          </aside>

          <div className="admin-map-canvas">
            <MyLeaflet
              data={mapPoints}
              polygon={polygon}
              focusedProperty={focusedProperty}
              resultsOpen={isResultsOpen}
              onSelectProperty={selectProperty}
              onOpenPropertyDetail={openPropertyDetail}
            />
            {pointsError && !isMockMode ? (
              <div className="admin-map-notice" role="status">
                Không tải được vị trí bất động sản.
                <Button type="link" onClick={() => mutatePoints()}>
                  Thử lại
                </Button>
              </div>
            ) : requestedPropertyHasNoCoordinates ? (
              <div className="admin-map-notice" role="status">
                Bất động sản {requestedPropertyId} chưa có tọa độ nên chưa thể
                hiển thị vị trí trên bản đồ.
              </div>
            ) : selectedProperty &&
              !hasMapCoordinates(focusedProperty?.PropAddress) ? (
              <div className="admin-map-notice" role="status">
                Bất động sản {selectedProperty.Id} chưa có tọa độ nên chưa thể
                di chuyển đến vị trí này. Bấm đúp vào thẻ để xem chi tiết.
              </div>
            ) : mapPoints.length > 0 && !hasCoordinates ? (
              <div className="admin-map-notice" role="status">
                Các bất động sản này chưa có tọa độ trên bản đồ.
              </div>
            ) : null}
          </div>
          <button
            type="button"
            className={`admin-map-results-toggle ${isResultsOpen ? "is-open" : ""}`}
            aria-label={isResultsOpen ? "Ẩn danh sách bất động sản" : "Hiện danh sách bất động sản"}
            aria-expanded={isResultsOpen}
            aria-controls="admin-map-results"
            onClick={() => setIsResultsOpen((open) => !open)}
          >
            {isResultsOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>
        </section>
        <Modal
          open={detailDialog.open}
          title="CHI TIẾT BẤT ĐỘNG SẢN"
          width={1152}
          style={{ top: 40 }}
          className="property-map-detail-modal"
          rootClassName="property-map-detail-root"
          footer={null}
          destroyOnHidden
          onCancel={closeDetailDialog}
        >
          <PropertyDetailDialog
            open={detailDialog.open}
            data={detailDialog.data}
            loading={detailDialog.loading}
            error={detailDialog.error}
            mapOverlay
            onClose={closeDetailDialog}
          />
        </Modal>
      </main>
    </ConfigProvider>
  );
};

export default MapPage;
