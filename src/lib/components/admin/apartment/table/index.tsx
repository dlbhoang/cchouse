import "@/lib/components/admin/property/table/property-table.css";
import "./project-table.css";
import AdminEmptyState from "@/lib/components/shared/AdminEmptyState";
import TableBase from "@/lib/components/shared/TableBase";
import type { AddressOpts } from "@/lib/interfaces/filter/ISearchOptions";
import type { IApartmentResponse } from "@/services/api/apartment/IApartment";
import columns from "./columns";

type Props = {
  data: IApartmentResponse[];
  total: number;
  loading: boolean;
  error: boolean;
  opts: AddressOpts;
  onPageChange: (pageIndex: number, pageSize: number) => void;
  onDelete: (id: number) => Promise<void>;
};

export const ApartmentTable = ({ data, total, loading, error, opts, onPageChange, onDelete }: Props) => (
  <div className="property-table-shell project-table">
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
        cols={columns({ opts, onDelete })}
        scrollX="100%"
        scrollY="max(240px, calc(var(--app-vh100) - 400px))"
        useCustomPagination
        mobileCards
        onPageIndexChange={onPageChange}
      />
    )}
  </div>
);
