"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { ApartmentUnitTable } from "@/lib/components/admin/apartment-unit/table";
import PropertyFilter from "@/lib/components/admin/property/filter";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { ETransType } from "@/lib/core/enum";
import { objToQueryString } from "@/lib/core/utils/app-func";
import type { IPropAdminOpts } from "@/lib/interfaces/filter/ISearchOptions";
import apartmentUnitApi from "@/services/api/apartment/unit/apartmentUnitApi";
import { buildFilterSummary } from "../../property/filter-summary";
import PropVerifyLockAlert from "../../property-verify/lock-alert";

const addUrl = `${AppRoutes.apartmentUnit.url}/add`;

const ApartmentUnitPage = () => {
  const router = useRouter();
  const pathname = usePathname();
  const query = useSearchParams();

  const opts = useMemo(
    () => ({
      ...Object.fromEntries(query?.entries() ?? []),
      TransType: Number(query?.get("TransType")) || ETransType.sell,
      pageIndex: Number(query?.get("pageIndex")) || 1,
      pageSize: Number(query?.get("pageSize")) || 10,
    }) as unknown as IPropAdminOpts,
    [query]
  );
  const { data, isLoading, error } = apartmentUnitApi.useGet(opts);

  const goTo = (next: IPropAdminOpts) => router.push(`${pathname}?${objToQueryString(next)}`);

  return (
    <div className="property-page-content">
      <PropVerifyLockAlert />
      <PropertyFilter unitMode model={opts} onSubmit={goTo} />

      <div className="property-page-header">
        <div>
          <div className="property-page-title-row">
            <h1>{AppRoutes.apartmentUnit.name} {opts.TransType === ETransType.sell ? "bán" : "thuê"}</h1>
            <Link href={addUrl} className="property-add-icon-button" aria-label="Thêm mới căn hộ" title="Thêm mới">
              <Plus size={16} />
            </Link>
          </div>
          <p>
            Hiện có <b>{data?.totalRow ?? 0}</b> chung cư được tìm kiếm theo:{" "}
            <span>{buildFilterSummary(opts, opts.TransType ?? ETransType.sell)}</span>
          </p>
        </div>
        <Link href={addUrl} className="property-add-button">
          <Plus size={16} />
          Thêm mới
        </Link>
      </div>

      <ApartmentUnitTable
        data={data?.data ?? []}
        total={data?.totalRow ?? 0}
        loading={isLoading}
        error={Boolean(error)}
        opts={opts}
        onPageIndexChange={(pageIndex, pageSize) => goTo({ ...opts, pageIndex, pageSize })}
      />
    </div>
  );
};

export default ApartmentUnitPage;
