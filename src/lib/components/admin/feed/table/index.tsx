import { ColumnsType } from "antd/lib/table";
import { useState } from "react";
import { useMediaQuery } from "react-responsive";
import { useRouter, useSearchParams } from "next/navigation";

import ImagesPreview from "@/lib/components/shared/ImagesPreview";
import { openVideoModal } from "@/lib/components/shared/MyModal/Video";
import TableBase from "@/lib/components/shared/TableBase";
import { IMyUploadFile } from "@/lib/interfaces/custom/IMyUploadFile";
import { IFeedFilter } from "@/lib/interfaces/filter/ISearchOptions";
import { IFeedResponse } from "@/services/api/feed/IFeed";
import { fileServices } from "@/services/api/services/fileServices";
import columns from "./columns";
import { AppRoutes } from "@/lib/core/configs/appRoutes";

type Props = {
  data: IFeedResponse[];
  total: number;
  loading: boolean;
  searchOptions: IFeedFilter;
  layout?: "default" | "management" | "member";
  showReason?: boolean;
  onPageIndexChange?: (pageIndex: number, pageSize: number) => void;
};

const FeedTable = ({
  data,
  total,
  loading,
  searchOptions,
  layout = "default",
  showReason,
  onPageIndexChange,
}: Props) => {
  const [images, setImages] = useState<IMyUploadFile[]>([]);

  const [openImages, setOpenImages] = useState<boolean>(false);
  const router = useRouter();
  const query = useSearchParams()?.toString();
  const detailHref = (id: number) => `${AppRoutes.feed.url}/${id}/detail?returnTo=${encodeURIComponent(`${AppRoutes.feed.url}${query ? `?${query}` : ""}`)}`;
  const isMobile = useMediaQuery({ query: `(max-width: 760px)` });

  const cols: ColumnsType<IFeedResponse> = columns({
    detailHref,
    handleOpenPreview: (item: IFeedResponse) => router.push(detailHref(item.Id)),
    handleOpenImages: (values: IFeedResponse["Property"]["Images"]) => {
      setOpenImages(true);
      console.log(values);

      const imageValues = values ?? [];
      const imageFiles = imageValues.every(
        (value): value is string => typeof value === "string"
      )
        ? fileServices.mapFromString(imageValues) ?? []
        : imageValues;
      setImages(imageFiles);
    },

    handleOpenVideo(val) {
      openVideoModal(isMobile, val);
    },
    layout,
    showReason,
    status: searchOptions.Status,
  });

  return (
    <>
      <TableBase
        mobileCards
        loading={loading}
        total={total}
        searchOptions={searchOptions}
        data={data}
        useCustomPagination={layout === "management"}
        customPaginationLabels={
          layout === "management"
            ? {
                selectedCount: (selectedCount, rowCount) =>
                  `${selectedCount} of ${rowCount} dòng đã chọn.`,
                pageSize: "Dòng trên trang",
                pageCount: (currentPage, totalPages) =>
                  `${currentPage} của ${totalPages} Trang`,
              }
            : undefined
        }
        cols={
          searchOptions.Status?.toString() === "0"
            ? cols.filter((x) => x.key !== "AcceptDate")
            : cols
        }
        // defaultSelectRow={[1]}
        // onSelect={onSelect}
        onPageIndexChange={onPageIndexChange}
      />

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

export default FeedTable;
