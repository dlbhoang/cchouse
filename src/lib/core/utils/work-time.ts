import type { IWorkTime } from "@/lib/interfaces/base/IBase";

/** Dùng khi chưa tải được cấu hình (Utils/Config). */
export const DEFAULT_WORK_TIME: IWorkTime = {
  MorningFrom: "08:00",
  MorningTo: "12:00",
  AfternoonFrom: "13:30",
  AfternoonTo: "17:00",
  SaturdayFrom: "08:00",
  SaturdayTo: "12:00",
};

/** So hai giờ HH:mm; thiếu một giờ thì bỏ qua (đã có luật bắt buộc nhập). */
export const isTimeOrderValid = (from?: string, to?: string, allowEqual = false) =>
  !from || !to || from < to || (allowEqual && from === to);
