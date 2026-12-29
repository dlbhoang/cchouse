import { ColumnsType } from "antd/lib/table";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { mutate } from "swr";
import ImagesPreview from "@/lib/components/shared/ImagesPreview";
import { DeletedImgModal } from "@/lib/components/shared/MyModal";
import { openVideoModal } from "@/lib/components/shared/MyModal/Video";
import TableBase from "@/lib/components/shared/TableBase";
import { ETableName } from "@/lib/core/enum";
import { IMyUploadFile } from "@/lib/interfaces/custom/IMyUploadFile";
import { IPropAdminOpts } from "@/lib/interfaces/filter/ISearchOptions";
import { IPropResponse } from "@/lib/interfaces/Property/IProp";
import { usePropStore } from "@/lib/stored/PropStored";
import { compareItems } from "@/lib/stored/PropStored/CompareSlice";
import imagesApi from "@/services/api/imagesApi";
import propertyApi from "@/services/api/property/propertyApi";
import { fileServices } from "@/services/api/services/fileServices";
import userAdminApi from "@/services/api/userAdmin/userAdminApi";
import ContactModal from "../modal/contactModal";
import HistoryModel from "../modal/historyModal";
import columns from "./columns";
import MobilePropertyList from "./mobile-property-list";
import "./property-table.css";
import AdminEmptyState from "@/lib/components/shared/AdminEmptyState";

type Props = {
  isPropCart?: boolean;
  searchOptions: IPropAdminOpts;
  onPageIndexChange: (pageIndex: number, pageSize: number) => void;
  onOpenDetail?: (id: number) => void;
  onOpenAdd?: (opts?: {
    transType?: number;
    query?: {
      AddressNumber?: string;
      ProvinceId?: string;
      DistrictId?: string;
      WardId?: string;
      StreetId?: string;
    };
  }) => void;
  /** Reports the current result total up to a parent (e.g. the page header). */
  onTotalChange?: (total: number) => void;
};
export const PropertyTable = ({
  isPropCart,
  searchOptions,
  onPageIndexChange,
  onOpenDetail,
  onOpenAdd,
  onTotalChange,
}: Props) => {
  const { data, isLoading, isValidating, error } =
    isPropCart === true
      ? userAdminApi.useGetSaveProps(searchOptions.UserAdminId ?? 0)
      : propertyApi.useGet(searchOptions);

  const { data: session } = useSession();
  const { listCompare: allCompare, toggleCompare } = usePropStore();
  const listCompare = compareItems(allCompare);
  const [isMobile, setIsMobile] = useState(false);
  const [images, setImages] = useState<IMyUploadFile[]>([]);
  const [openImages, setOpenImages] = useState<boolean>(false);
  const [selectedData, setSeletedData] = useState<IPropResponse>();
  const [openContact, setOpenContact] = useState<boolean>(false);
  const [openHistory, setOpenHistory] = useState<boolean>(false);
  const [mediaHistory, setMediaHistory] = useState<{ record: IPropResponse; video: boolean }>();

  const cols: ColumnsType<IPropResponse> = columns({
    userSession: session?.user,
    listCompare,
    onCompare: toggleCompare,
    handleOpenImages: async (id: number) => {
      const result = await imagesApi.get({
        ContentId: id,
        TableName: ETableName.Property,
      });
      setImages(fileServices.mapFromFileUpload(result.data));
      setOpenImages(true);
    },
    handleOpenQU: (id: number) => {
      setSeletedData(data?.data?.find((x) => x.Id === id));
    },
    handleOpenPreview: (id: number) => {
      setSeletedData(data?.data?.find((x) => x.Id === id));
    },
    handleOpenVideo(val) {
      openVideoModal(isMobile, val);
    },
    handleOpenContact: (id: number) => {
      setOpenContact(true);
      setSeletedData(data?.data?.find((x) => x.Id === id));
    },
    handleOpenHistory: (id: number) => {
      setOpenHistory(true);
      setSeletedData(data?.data?.find((x) => x.Id === id));
    },
    handleOpenMediaHistory: (record, video) => setMediaHistory({ record, video }),
    handleOpenDetail: (id: number) => {
      onOpenDetail?.(id);
    },
  });
  const handleContactCancel = () => {
    setOpenContact(false);
    setSeletedData(undefined);
  };
  const handleHistoryCancel = () => {
    setOpenHistory(false);
  };

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 760px)");
    const updateMobileState = () => setIsMobile(mediaQuery.matches);

    updateMobileState();
    mediaQuery.addEventListener("change", updateMobileState);
    return () => mediaQuery.removeEventListener("change", updateMobileState);
  }, []);

  useEffect(() => {
    const props = Array.isArray(data?.data) ? data.data : [];
    const total = isPropCart
      ? props.filter((x) => x.TransType === searchOptions.TransType).length
      : data?.totalRow;
    onTotalChange?.(total || 0);
  }, [data, isPropCart, searchOptions.TransType]);

  return (
    <>
      <div
        className={`property-table-shell ${isMobile && !isPropCart ? "is-mobile-list" : ""}`}
      >
        {!isPropCart && !isLoading && !isValidating && !error && Array.isArray(data?.data) && data.data.length === 0 ? (
          <AdminEmptyState
            className="property-empty-state"
            message="Không có kết quả nào phù hợp"
            illustration={
              <div className="property-empty-illustration">
                <img src="/assets/admin/property-empty-documents.svg" alt="" />
                <img src="/assets/admin/property-empty-search.svg" alt="" />
              </div>
            }
          />
        ) : isMobile && !isPropCart ? (
          <MobilePropertyList
            data={Array.isArray(data?.data) ? data.data : []}
            loading={isLoading || isValidating}
            total={data?.totalRow || 0}
            searchOptions={searchOptions}
            user={session?.user}
            listCompare={listCompare}
            onPageChange={onPageIndexChange}
            onOpenDetail={onOpenDetail}
            onOpenContact={(id) => {
              setOpenContact(true);
              setSeletedData(data?.data?.find((item) => item.Id === id));
            }}
            onOpenHistory={(id) => {
              setOpenHistory(true);
              setSeletedData(data?.data?.find((item) => item.Id === id));
            }}
            onOpenImages={async (id) => {
              const result = await imagesApi.get({
                ContentId: id,
                TableName: ETableName.Property,
              });
              setImages(fileServices.mapFromFileUpload(result.data));
              setOpenImages(true);
            }}
            onOpenVideo={(video) => openVideoModal(true, video)}
            onToggleSaved={async (id) => {
              await userAdminApi.toggleSaveProp(id);
              await Promise.all([
                mutate(propertyApi.mutateKey),
                mutate(userAdminApi.mutateSavePropsKey),
              ]);
            }}
            onCompare={toggleCompare}
          />
        ) : isPropCart ? (
          <TableBase
            bordered={false}
            tableLayout="fixed"
            loading={isLoading}
            total={Array.isArray(data?.data) ? data.data.length : 0}
            searchOptions={searchOptions}
            data={(Array.isArray(data?.data) ? data.data : []).filter(
              (x) => x.TransType === searchOptions.TransType
            )}
            cols={cols}
            // sum of column widths (fits inside the 1px border); without it header and body size separately
            scrollX={1298}
            useCustomPagination
            scrollY={!isPropCart ? "max(240px, calc(var(--app-vh100) - 502px))" : undefined}
            onPageIndexChange={onPageIndexChange}
          />
        ) : (
          <TableBase
            bordered={false}
            tableLayout="fixed"
            loading={isLoading}
            total={data?.totalRow || 0}
            searchOptions={searchOptions}
            data={data?.data || []}
            cols={cols}
            // sum of column widths (fits inside the 1px border); without it header and body size separately
            scrollX={1298}
            useCustomPagination
            scrollY={!isPropCart ? "max(240px, calc(var(--app-vh100) - 502px))" : undefined}
            onPageIndexChange={onPageIndexChange}
          />
        )}
      </div>

      {selectedData && (
        <>
          <ContactModal
            isModalOpen={openContact}
            handleCancel={handleContactCancel}
            model={selectedData}
            onOpenDetail={onOpenDetail}
          />
          <HistoryModel
            isModalOpen={openHistory}
            handleCancel={handleHistoryCancel}
            model={selectedData}
          />
        </>
      )}

      {mediaHistory && (
        <DeletedImgModal
          isOpen
          contentId={mediaHistory.record.Id}
          TableName={ETableName.Property}
          video={mediaHistory.video}
          recordLabel={`Mã BĐS: ${mediaHistory.record.Id}${mediaHistory.record.PropAddress.DisplayAddress ? ` - Địa chỉ: ${mediaHistory.record.PropAddress.DisplayAddress}` : ""}`}
          createdBy={mediaHistory.record.CreatedBy}
          createdDate={mediaHistory.record.CreatedDate}
          onClose={() => setMediaHistory(undefined)}
        />
      )}

      <ImagesPreview
        isPreviewVisible={openImages}
        onPreviewVisible={setOpenImages}
        hidden
        imgWidth={30}
        images={images}
      />
    </>
  );
};
