import { ColumnsType } from "antd/lib/table";

import TableBase from "@/lib/components/shared/TableBase";
import branchApi from "@/services/api/branch/branchApi";
import { IBranchResponse, IBranchSearchOptions } from "@/services/api/branch/IBranch";

import columns from "./columns";

type Props = {
  searchOptions: IBranchSearchOptions;
  onEdit: (item: IBranchResponse) => void;
  onPageIndexChange: (pageIndex: number, pageSize: number) => void;
};
export const BranchTable = ({
  searchOptions,
  onEdit,
  onPageIndexChange,
}: Props) => {
  // const router = useRouter();
  const { data, isLoading, isValidating } =
    branchApi.useGet(searchOptions);

  const cols: ColumnsType<IBranchResponse> = columns({
    onEdit,
  });

  return (
    <TableBase
      loading={isLoading || isValidating}
      total={data?.totalRow ?? 0}
      searchOptions={searchOptions}
      data={data?.data ?? []}
      cols={cols}
      useCustomPagination
      tableLayout="fixed"
      scrollY={600}
      customPaginationLabels={{
        pageCount: (currentPage, totalPages) =>
          `${currentPage} của ${totalPages} Trang`,
      }}
      onPageIndexChange={onPageIndexChange}
    />
  );
};
