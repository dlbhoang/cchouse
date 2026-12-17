import { CombineAddress, CombineStructures } from "@/lib/core/utils/myFormat";
import { IEnumItem } from "@/lib/interfaces/base/ISelectListBase";
import { IPropResponse } from "@/lib/interfaces/Property/IProp";

export const displayValue = (val?: string | number | null) => {
  if (val === undefined || val === null || val === "") return "--";
  return String(val);
};

export const getEnumName = (list: IEnumItem[], value?: number | string) => {
  if (value === undefined || value === null || value === "") return "--";
  return list.find((x) => x.Value === Number(value))?.Name ?? "--";
};

export const getEnumNames = (
  list: IEnumItem[],
  values?: string | string[] | number[]
) => {
  if (!values || (Array.isArray(values) && values.length === 0)) return "--";

  const valueArr = Array.isArray(values)
    ? values
    : values.toString().split(",");

  const names = valueArr
    .map((value) => list.find((x) => x.Value === Number(value))?.Name)
    .filter(Boolean);

  return names.length > 0 ? names.join(", ") : "--";
};

export const formatPropertyAddress = (data: IPropResponse) => {
  const address = data.PropAddress;
  const genericMergedDistrict =
    (address.DistrictName ?? "")
      .toLocaleLowerCase("vi-VN")
      .includes("đơn vị cấp xã 2025");
  const provinceName = address.ProvinceName?.replace(
    /^Thành phố\s+/i,
    "TP. "
  );
  const formattedAddress = genericMergedDistrict
    ? CombineAddress({
        ...address,
        AddressNumber:
          address.LandNumber && address.MapNumber
            ? `Thửa đất số ${address.LandNumber}, tờ bản đồ ${address.MapNumber}`
            : address.AddressNumber,
        DistrictName: undefined,
        ProvinceName: provinceName,
      })
    : address.DisplayAddress && address.ProvinceName
      ? address.DisplayAddress.replace(address.ProvinceName, provinceName ?? address.ProvinceName)
      : address.DisplayAddress ||
        CombineAddress({ ...address, ProvinceName: provinceName });
  const main = formattedAddress || address.DisplayAddress || "";

  const oldParts = [
    address.OldWardName && address.WardId !== address.OldWardId
      ? address.OldWardName
      : undefined,
    address.OldDistrictName && address.DistrictId !== address.OldDistrictId
      ? `${address.OldDistrictName} (cũ)`
      : undefined,
  ].filter(Boolean);

  if (oldParts.length === 0) return main;

  return `${main}\n(${oldParts.join(", ")})`;
};

export const formatStructures = (
  structures: IEnumItem[],
  data: IPropResponse
) => {
  const structureValues = Array.isArray(data.Structures)
    ? data.Structures.map(Number)
    : data.Structures
      ? data.Structures.toString().split(",").map(Number)
      : [];

  return (
    data.CustomDisplayStructures ||
    CombineStructures(structures, {
      Basement: data.Basement,
      Floors: data.Floors,
      Structures: structureValues,
    }) ||
    "--"
  );
};

export const formatStreetWidth = (value?: number) => {
  if (!value) return "--";
  if (value < 5) return "Dưới 5m";
  return `${value}m`;
};

export const formatAlleyTurn = (value?: number) => {
  if (value === undefined || value === null) return "--";
  if (value < 5) return "Dưới 5m";
  return `${value}m`;
};

export const formatCommission = (commission?: string | number | null) => {
  if (commission === undefined || commission === null || commission === "") {
    return null;
  }

  const raw = String(commission).trim().replace(/%/g, "").trim();
  if (!raw) return null;

  return `${raw}%`;
};
