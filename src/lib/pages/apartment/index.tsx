"use client";
import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";

import ApartmentFilter from "@/lib/components/admin/apartment/filter";
import { ApartmentTable } from "@/lib/components/admin/apartment/table";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { objToQueryString } from "@/lib/core/utils/app-func";
import type { AddressOpts } from "@/lib/interfaces/filter/ISearchOptions";
import apartmentApi from "@/services/api/apartment/apartmentApi";
import { apartmentStatuses } from "@/services/api/apartment/IApartment";

const addUrl = `${AppRoutes.apartment.url}/add`;

const ApartmentPage = () => {
  const router = useRouter();
  const pathname = usePathname();
  const query = useSearchParams();

  const opts = useMemo<AddressOpts>(
    () => ({
      ...Object.fromEntries(query?.entries() ?? []),
      pageIndex: Number(query?.get("pageIndex")) || 1,
      pageSize: Number(query?.get("pageSize")) || 10,
    }),
    [query]
  );
  const { data, isLoading, error, mutate } = apartmentApi.useGet(opts);

  const goTo = (next: Partial<AddressOpts>) =>
    router.push(`${pathname}?${objToQueryString(next)}`);

  const summary = [
    opts.search && `từ khoá “${opts.search}”`,
    (opts.ProvinceId || opts.DistrictId || opts.WardId || opts.StreetId) && "khu vực đã chọn",
    apartmentStatuses.find((item) => item.value === Number(opts.ProjectStatus))?.label.toLowerCase(),
    opts.ProjectType && "loại hình đã chọn",
    opts.ProjectLaw && "pháp lý đã chọn",
  ].filter(Boolean).join(", ");

  return (
    <div className="property-page-content">
      <ApartmentFilter
        model={opts}
        onSubmit={(values) => goTo({ ...values, pageSize: opts.pageSize })}
      />

      <div className="property-page-header">
        <div>
          <div className="property-page-title-row">
            <h1>{AppRoutes.apartment.name}</h1>
            <Link href={addUrl} className="property-add-icon-button" aria-label="Thêm dự án" title="Thêm dự án">
              <Plus size={16} />
            </Link>
          </div>
          <p>
            Hiện có <b>{data?.totalRow ?? 0}</b> dự án
            {summary && <> được tìm kiếm theo: <span>{summary}</span></>}
          </p>
        </div>
        <Link href={addUrl} className="property-add-button">
          <Plus size={16} />
          Thêm dự án
        </Link>
      </div>

      <div>
        <ApartmentTable
          data={data?.data ?? []}
          total={data?.totalRow ?? 0}
          loading={isLoading}
          error={Boolean(error)}
          opts={opts}
          onPageChange={(pageIndex, pageSize) => goTo({ ...opts, pageIndex, pageSize })}
          onDelete={async (id) => {
            await apartmentApi.delete(id);
            // Xoá dòng cuối của trang thì lùi một trang, không để trang trống.
            if (data?.data.length === 1 && opts.pageIndex > 1) goTo({ ...opts, pageIndex: opts.pageIndex - 1 });
            else await mutate();
          }}
        />
      </div>
    </div>
  );
};

export default ApartmentPage;
