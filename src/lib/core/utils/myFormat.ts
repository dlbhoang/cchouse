/* eslint-disable sonarjs/cognitive-complexity */
import type { RangePickerProps } from "antd/es/date-picker";
import dayjs, { Dayjs } from "dayjs";

import { IStructuresBase } from "@/lib/interfaces/base/IBase";
import { IEnumItem } from "@/lib/interfaces/base/ISelectListBase";
import { appConst } from "../configs/appConst";

export const convertToNumber = (
  value?: string | number
): number | undefined => {
  return value !== undefined ? Number(value) : undefined;
};

export const DisabledDate: RangePickerProps["disabledDate"] = (current) => {
  return current && current.add(1, "day") < dayjs().endOf("day");
};

export const FormatNumber = (value?: number | string) =>
  `${value ?? 0}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export const FormatDateSubmit = (value?: string) =>
  dayjs(value).format("YYYY-MM-DD");

export const FormatDateTime = (value?: string) =>
  dayjs(value).format(appConst.DATE_TIME_FORMAT);

export const FormatDate = (value?: string) =>
  value ? dayjs(value).format(appConst.DATE_FORMAT) : "";

export const FormatTime = (value?: string) =>
  dayjs(value, appConst.TIME_FORMAT).format(appConst.TIME_FORMAT);

/** Post-merger wards carry a placeholder district ("Đơn vị cấp xã 2025 của …") that must not be shown. */
export const realDistrictName = (name?: string | null) =>
  name?.startsWith("Đơn vị cấp xã 2025") ? undefined : name ?? undefined;

export const CombineAddress = (data?: {
  AddressNumber?: string | null;
  SubAddressName?: string;
  StreetName?: string;
  WardName?: string;
  DistrictName?: string;
  ProvinceName?: string;
}): string => {
  if (!data) {
    return "";
  }

  const {
    AddressNumber,
    SubAddressName,
    StreetName,
    WardName,
    DistrictName,
    ProvinceName,
  } = data;

  if (
    !(
      AddressNumber ||
      StreetName ||
      WardName ||
      DistrictName ||
      ProvinceName
    )
  ) {
    return "";
  }

  const result: string[] = [];

  const addressLine = [
    AddressNumber,
    SubAddressName ? `(${SubAddressName})` : "",
    StreetName,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  if (addressLine) {
    result.push(addressLine);
  }

  if (WardName) {
    result.push(WardName);
  }

  if (realDistrictName(DistrictName)) {
    result.push(DistrictName!);
  }

  if (ProvinceName) {
    result.push(ProvinceName);
  }

  return result.join(", ");
};

export const CombineStructures = (
  structures: IEnumItem[],
  data: IStructuresBase
) => {
  if (
    data.Basement === undefined &&
    data.Floors === undefined &&
    data.Structures === undefined
  ) {
    return undefined;
  }

  const parts: string[] = [];
  const hasBasement = Boolean(data.Basement && data.Basement > 0);

  if (hasBasement) {
    parts.push(`${data.Basement} hầm`);
  }

  parts.push("trệt");

  const structureNames = data.Structures?.toString()
    .split(",")
    .map((value) =>
      structures
        .find((x) => x.Value.toString() === value.toString())
        ?.Name.toLowerCase()
    )
    .filter((e) => e !== undefined);

  const hasLung = structureNames?.includes("lửng");

  if (data.Floors && data.Floors > 0) {
    if (hasLung) {
      parts.push("lửng", `${data.Floors} lầu`);
    } else {
      parts.push(`${data.Floors} lầu`);
    }
  }

  const remainingStructures = structureNames?.filter(
    (name) =>
      name !== undefined &&
      !(parts.includes("lửng") && name === "lửng") &&
      // Ô "Hầm" đã hiện "N hầm"; chip "Hầm" trong Kết cấu thêm không hiện lặp lại.
      !(hasBasement && name === "hầm")
  );

  if (remainingStructures?.length) {
    parts.push(...(remainingStructures as string[]));
  }

  return parts.length ? parts.join(", ") : undefined;
};

export const ConvertToDisplayPrice = (
  price: number,
  paymentMethod: number
): string => {
  if (paymentMethod === 4) {
    return `${price} USD`;
  }

  const method = price >= 1000000000 ? "Tỷ" : "Triệu";

  if (price >= 1000000000) {
    return `${Number((price / 1000000000).toFixed(2))} ${method}`;
  }

  return `${Number((price / 1000000).toFixed(2))} ${method}`;
};

export const ConvertUsdToVnd = (price: number): string => {
  const value = price * 23000;
  const method = value >= 1000000000 ? "Tỷ" : "Triệu";

  if (value >= 1000000000) {
    return `${Number((value / 1000000000).toFixed(2))} ${method}`;
  }

  return `${Number((value / 1000000).toFixed(2))} ${method}`;
};

export const formatTimeAgo = (date: Dayjs) => {
  const currentTimestamp = dayjs();
  const timeDifference = currentTimestamp.diff(date, "second");

  const days = Math.floor(timeDifference / (3600 * 24));
  const hours = Math.floor((timeDifference % (3600 * 24)) / 3600);
  const minutes = Math.floor((timeDifference % 3600) / 60);
  const seconds = timeDifference % 60;

  if (days > 0) {
    return `${days} ngày trước`;
  }

  if (hours > 0) {
    return `${hours} giờ trước`;
  }

  if (minutes > 0) {
    return `${minutes} phút trước`;
  }

  return `${seconds} giây trước`;
};