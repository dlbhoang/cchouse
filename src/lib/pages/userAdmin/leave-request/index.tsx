"use client";
import { usePathname, useRouter } from "next/navigation";
import MobileFilter from "@/lib/components/shared/MobileFilter";
import { useMemo, useState } from "react";
import useSWR from "swr";
import LeaveRequestCreate from "@/components/features/leave-request/create";
import FilterForm from "@/components/features/leave-request/filter";
import LeaveRequestTable from "@/components/features/leave-request/table";
import {
  type ILeaveQuery,
  leaveQuerySchema,
} from "@/components/features/leave-request/types/leave-query";
import type { ILeaveResponse } from "@/components/features/leave-request/types/leave-response";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { leaveRequestRoutes } from "@/constants/routes/leave-request-routes";
import "@/components/features/leave-request/table/leave-list.css";
import { objToQueryString } from "@/lib/core/utils/app-func";
import { parseQueryParams } from "@/lib/core/utils/query-parser";
import type { IApiResponse } from "@/lib/interfaces/base/IResponseBase";
import { axiosClient } from "@/services/api/api_config";

type Props = {
  searchParams: { [key: string]: string | string[] | undefined };
};

const LeaveRequestPage = ({ searchParams }: Props) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Parse query params directly without maintaining separate state
  const options = useMemo(() => {
    const defaultOptions: ILeaveQuery = {
      pageIndex: 1,
      pageSize: 10,
    };

    return parseQueryParams(searchParams, leaveQuerySchema, defaultOptions);
  }, [searchParams]);

  const { data, isLoading, error } = useSWR(
    [leaveRequestRoutes.base, options],
    async ([route, params]) => {
      const queryString = objToQueryString(params);
      return axiosClient.get<any, IApiResponse<ILeaveResponse[]>>(
        `${route}?${queryString}`
      );
    },
    {
      revalidateOnFocus: false,
    }
  );

  const { data: totalCount } = useSWR(
    [leaveRequestRoutes.count, options],
    async ([route, params]) => {
      const queryString = objToQueryString(params);
      return axiosClient.get<any, IApiResponse<number>>(
        `${route}?${queryString}`
      );
    },
    {
      revalidateOnFocus: false,
    }
  );

  const handleFilter = (values: ILeaveQuery) => {
    router.push(`${pathname}?${objToQueryString({ ...values })}`);
  };

  return (
    <div className="leave-list-page">
      <div className="leave-list-filter">
        <MobileFilter>
          <FilterForm onSubmit={handleFilter} opts={options} />
        </MobileFilter>
      </div>
      <div className="leave-list-heading">
        <h2>ĐƠN XIN NGHỈ PHÉP</h2>
        <Button type="button" onClick={() => setIsOpen(true)}><Plus size={16} />Thêm mới</Button>
      </div>
      {error && <p role="alert" className="leave-list-error">Không tải được đơn nghỉ phép. Vui lòng thử lại.</p>}
      <div className="leave-list-table">
        <LeaveRequestTable
          data={data?.data ?? []}
          isLoading={isLoading}
          totalCount={totalCount?.data ?? 0}
          opts={options}
          onPageIndexChange={(pageIndex, pageSize) => {
            handleFilter({ ...options, pageIndex, pageSize });
          }}
        />
      </div>

      <LeaveRequestCreate isOpen={isOpen} onClose={() => setIsOpen(false)} />

    </div>
  );
};

export default LeaveRequestPage;
