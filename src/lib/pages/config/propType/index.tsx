"use client";
import { Button, Input } from "antd";
import { Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";

import PropTypeRequestModal from "@/lib/components/admin/property/propType/PropTypeRequestModal";
import PropTypeTable from "@/lib/components/admin/property/propType/table";
import CustomPagination from "@/lib/components/shared/TableBase/CustomPagination";
import type { ISearchOptions } from "@/lib/interfaces/filter/ISearchOptions";
import type { IPropTypeResponse } from "@/lib/interfaces/Property/IPropType";
import propTypeApi from "@/services/api/property/propTypeApi";
import "../role/role.css";

const PropTypePage = () => {
  const [searchOptions, setSearchOptions] = useState<ISearchOptions>({
    pageIndex: 1,
    pageSize: 10,
  } as ISearchOptions);
  const [searchValue, setSearchValue] = useState("");
  const [modal, setModal] = useState<{ open: boolean; readOnly?: boolean; model?: IPropTypeResponse }>({ open: false });

  const { data, isValidating, mutate } = propTypeApi.useGet(searchOptions);

  const applySearch = (val: string) =>
    setSearchOptions({ ...searchOptions, search: val.trim(), pageIndex: 1 });

  useEffect(() => {
    // useGet's SWR key ignores params, so refetch when they change.
    if (data !== undefined) mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchOptions]);

  return (
    <div className="role-page min-h-[calc(var(--app-vh100)-78px)] bg-[#f7f8fa] px-2 py-5 text-[#171717]">
      <div className="role-list-card bg-white">
        <h1 className="mb-[19px] text-2xl font-bold">LOẠI BẤT ĐỘNG SẢN</h1>
        <div className="role-filter-panel mb-5 flex flex-wrap items-center gap-2 rounded-lg border px-4 py-4">
          <Input
            value={searchValue}
            onChange={(e) => {
              setSearchValue(e.target.value);
              if (!e.target.value) applySearch("");
            }}
            onPressEnter={() => applySearch(searchValue)}
            suffix={<Search className="size-4 text-[#737373]" />}
            placeholder="Tìm tên loại"
            aria-label="Tìm tên loại"
            className="h-10 w-full sm:max-w-[260px]"
            allowClear
          />
          <Button
            type="primary"
            icon={<Plus className="size-4" />}
            onClick={() => setModal({ open: true })}
            className="ml-auto h-10 rounded-[10px] px-4 text-base"
          >
            Thêm loại BĐS
          </Button>
        </div>

        <PropTypeTable
          loading={isValidating}
          data={data?.data ?? []}
          onView={(model) => setModal({ open: true, readOnly: true, model })}
          onEdit={(model) => setModal({ open: true, model })}
          handleMutate={() => mutate()}
        />
        <div className="news-pagination">
          <CustomPagination
            total={data?.totalRow ?? 0}
            currentPage={searchOptions.pageIndex}
            pageSize={searchOptions.pageSize}
            labels={{ pageCount: (page, pages) => `${page} của ${pages} Trang` }}
            onPageChange={(pageIndex, pageSize) =>
              setSearchOptions({ ...searchOptions, pageIndex, pageSize })
            }
          />
        </div>
      </div>

      <PropTypeRequestModal
        handleMutate={() => mutate()}
        isModalOpen={modal.open}
        readOnly={modal.readOnly}
        model={modal.model}
        handleCancel={() => setModal({ open: false })}
      />
    </div>
  );
};

export default PropTypePage;
