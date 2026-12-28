import { CombineAddress, realDistrictName } from "@/lib/core/utils/myFormat";
import type { IApartmentResponse } from "@/services/api/apartment/IApartment";

/** Địa chỉ sau sáp nhập, kèm phường quận cũ ở dòng dưới. */
export const ProjectAddress = ({ row }: { row: IApartmentResponse }) => (
  <>
    <div>
      {CombineAddress({
        AddressNumber: row.AddressNumber,
        StreetName: row.StreetName,
        WardName: row.NewWardName ?? row.WardName,
        DistrictName: row.NewWardName ? undefined : row.DistrictName,
        ProvinceName: row.NewProvinceName ?? row.ProvinceName,
      })}
    </div>
    {row.NewWardName && (
      <div className="project-old-address">
        {[row.WardName, realDistrictName(row.DistrictName)].filter(Boolean).join(", ")} (cũ)
      </div>
    )}
  </>
);
