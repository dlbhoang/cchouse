import TableBase from "@/lib/components/shared/TableBase";
import columns from "./columns";
import DetailModal from "../detail-modal";
import { useState } from "react";
import { ILeaveResponse } from "../types/leave-response";
import { ILeaveQuery } from "../types/leave-query";
import LeaveRequestEdit from "../edit";
import { useAdminContext } from "@/lib/stored";

type Props = {
  data: ILeaveResponse[];
  isLoading: boolean;
  totalCount: number;
  opts: ILeaveQuery;
  onPageIndexChange: (pageIndex: number, pageSize: number) => void;
};

const LeaveRequestTable = ({
  data,
  isLoading,
  totalCount,
  opts,
  onPageIndexChange,
}: Props) => {
  const [selectedItem, setSelectedItem] = useState<ILeaveResponse | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const users = useAdminContext((state) => state.listUserAdmin);

  const cols = columns({
    users,
    onDetail: (item: ILeaveResponse) => {
      setSelectedItem(item);
      setIsDetailModalOpen(true);
    },
    onEdit: (item: ILeaveResponse) => {
      setSelectedItem(item);
      setIsEditModalOpen(true);
    },
  });

  return (
    <>
      <TableBase
        mobileCards
        cols={cols}
        data={data}
        total={totalCount}
        loading={isLoading}
        searchOptions={opts}
        onPageIndexChange={onPageIndexChange}
        useCustomPagination
        customPaginationLabels={{ selectedCount: (selected, total) => `${selected} trong ${total} dòng đã chọn`, pageCount: (page, pages) => `Trang ${page} của ${pages}` }}
        scrollY={624}
        scrollX={1270}
        tableLayout="fixed"
      />
      {selectedItem && (
        <DetailModal
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedItem(null);
          }}
          item={selectedItem}
        />
      )}
      {selectedItem && (
        <LeaveRequestEdit
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          item={selectedItem}
        />
      )}
    </>
  );
};

export default LeaveRequestTable;
