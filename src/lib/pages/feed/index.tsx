"use client";
import { Card } from "antd";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import FeedFilter from "@/lib/components/admin/feed/filter";
import FeedTable from "@/lib/components/admin/feed/table";
import { objToQueryString } from "@/lib/core/utils/app-func";
import type { IFeedFilter } from "@/lib/interfaces/filter/ISearchOptions";
import feedApi from "@/services/api/feed/feedApi";
import "./feed-management.css";

type Props = {
  searchParams: { [key: string]: string | string[] | undefined };
};

const FeedPage = ({ searchParams }: Props) => {
  const pathname = usePathname();
  const requestedStatus = searchParams?.Status;
  const status = requestedStatus === undefined ? 1 : Number(requestedStatus) || 0;
  const searchParamsKey = JSON.stringify(searchParams);
  const opts = useMemo(
    () =>
      ({
        ...searchParams,
        Status: status,
        ProvinceId: 1,
        pageSize: Number(searchParams.pageSize ?? 10),
      }) as any as IFeedFilter,
    [searchParamsKey, status],
  );
  const [filterState, setFilterState] = useState<IFeedFilter>(opts);

  useEffect(() => {
    setFilterState(opts);
  }, [opts]);

  const { data, isLoading } = feedApi.useGet(
    objToQueryString(filterState),
  );

  const handleFilter = (values: IFeedFilter) => {
    const nextFilter = {
      ...filterState,
      ...values,
      pageIndex: 1,
    };
    setFilterState(nextFilter);
    const query = objToQueryString(nextFilter);
    window.history.pushState(
      null,
      "",
      query ? `${pathname}?${query}` : pathname,
    );
  };

  // useEffect(() => {
  //   mutate();
  // }, [mutate, router.query]);

  return (
    <Card className="feed-management-page">
        <FeedFilter model={filterState} onSubmit={handleFilter} />
      <FeedTable
        loading={isLoading}
        total={data?.totalRow ?? 0}
        searchOptions={filterState}
        layout="management"
        data={data?.data ?? []}
        onPageIndexChange={(pageIndex, pageSize) => {
          handleFilter({ ...filterState, pageIndex, pageSize });
        }}
      />
    </Card>
  );
};

export default FeedPage;
