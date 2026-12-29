import { ColumnsType } from "antd/lib/table";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { useMediaQuery } from "react-responsive";

import "@/lib/components/admin/property/table/property-table.css";
import "@/lib/components/admin/apartment/table/project-table.css";
import AdminEmptyState from "@/lib/components/shared/AdminEmptyState";
import ImagesPreview from "@/lib/components/shared/ImagesPreview";
import { openVideoModal } from "@/lib/components/shared/MyModal/Video";
import TableBase from "@/lib/components/shared/TableBase";
import { IMyUploadFile } from "@/lib/interfaces/custom/IMyUploadFile";
import apartmentUnitApi from "@/services/api/apartment/unit/apartmentUnitApi";
import type { IPropAdminOpts } from "@/lib/interfaces/filter/ISearchOptions";
import { IApartmentUnitResponse } from "@/services/api/apartment/unit/IApartmentUnit";
import meApi from "@/services/api/meApi";
import { fileServices } from "@/services/api/services/fileServices";
import ContactModal from "../modal/contactModal";
import HistoryModel from "../modal/historyModal";
import { usePropStore } from "@/lib/stored/PropStored";
import { compareItems } from "@/lib/stored/PropStored/CompareSlice";
import columns from "./columns";

type Props = {
  data: IApartmentUnitResponse[];
  total: number;
  loading: boolean;
  error: boolean;
  opts: IPropAdminOpts;
  onPageIndexChange: (pageIndex: number, pageSize: number) => void;
};
export const ApartmentUnitTable = ({ data, total, loading, error, opts, onPageIndexChange }: Props) => {
  const { data: session } = useSession();
  const isMobile = useMediaQuery({ query: `(max-width: 760px)` });
  const [images, setImages] = useState<IMyUploadFile[]>([]);
  const [openImages, setOpenImages] = useState<boolean>(false);
  const [selectedData, setSeletedData] = useState<IApartmentUnitResponse>();
  const [openContact, setOpenContact] = useState<boolean>(false);
  const [openHistory, setOpenHistory] = useState<boolean>(false);

  const { listCompare, toggleCompare } = usePropStore();
  const { data: saveData } = meApi.useGetSaveApartmentUnits();

  const cols: ColumnsType<IApartmentUnitResponse> = columns({
    savedIds: saveData?.data.map((e) => e.Id) ?? [],
    comparedIds: compareItems(listCompare, true).map((e) => e.Id),
    onCompare: toggleCompare,
    userSession: session?.user,
    handleOpenImages: async (id: number) => {
      const result = await apartmentUnitApi.images(id, {
        IsDeleted: false,
      });
      setImages(fileServices.mapFromFileUpload(result.data));
      setOpenImages(true);
    },
    handleOpenVideo(val) {
      openVideoModal(isMobile, val);
    },
    handleOpenContact: (id: number) => {
      setOpenContact(true);
      setSeletedData(data.find((x) => x.Id === id));
    },
    handleOpenHistory: (id: number) => {
      setOpenHistory(true);
      setSeletedData(data.find((x) => x.Id === id));
    },
  });
  const handleContactCancel = () => {
    setOpenContact(false);
    setSeletedData(undefined);
  };
  const handleHistoryCancel = () => {
    setOpenHistory(false);
  };

  return (
    <>
      <div className="property-table-shell project-table unit-table">
        {!loading && !error && data.length === 0 ? (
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
        ) : (
          <TableBase
            bordered={false}
            tableLayout="fixed"
            loading={loading}
            total={total}
            searchOptions={opts}
            data={data}
            cols={cols as any}
            scrollX="100%"
            scrollY="max(240px, calc(var(--app-vh100) - 460px))"
            useCustomPagination
            mobileCards={1001} // 10 cột không vừa máy tính bảng dọc, bản vẽ không cho cuộn ngang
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
          />
          <HistoryModel
            isModalOpen={openHistory}
            handleCancel={handleHistoryCancel}
            model={selectedData}
          />
        </>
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
