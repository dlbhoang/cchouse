import useSWR from "swr";
import type { IListData, ISingleData } from "@/lib/interfaces/base/IResponseBase";
import { axiosClient } from "./api_config";

const url = "AdminReminder";

export interface IAdminReminder {
  Id: number;
  Title: string;
  Note?: string | null;
  EventDate: string;
  RemindTime?: string | null;
  CalendarType: "Solar" | "Lunar";
  LunarDay?: number | null;
  LunarMonth?: number | null;
  LunarYear?: number | null;
  NextOccurrenceDate: string;
  IsYearly: boolean;
  RepeatType: "None" | "Weekly" | "Monthly" | "Yearly";
  IsBirthday: boolean;
  /** true: chỉ người tạo thấy và nhận nhắc; false: tất cả admin và thư ký. */
  OnlyMe: boolean;
  ReminderDaysBefore: number[];
  IsActive: boolean;
}

export interface IAdminReminderRequest {
  Title: string;
  Note?: string | null;
  EventDate?: string;
  RemindTime?: string | null;
  CalendarType: "Solar" | "Lunar";
  LunarDay?: number | null;
  LunarMonth?: number | null;
  LunarYear?: number | null;
  IsYearly: boolean;
  RepeatType: "None" | "Weekly" | "Monthly" | "Yearly";
  IsBirthday: boolean;
  /** true: chỉ người tạo thấy và nhận nhắc; false: tất cả admin và thư ký. */
  OnlyMe: boolean;
  ReminderDaysBefore: number[];
  IsActive: boolean;
}

const adminReminderApi = {
  mutateKey: url,
  useGet() {
    return useSWR(url, async (route) =>
      axiosClient.get<any, IListData<IAdminReminder>>(route)
    );
  },
  add(data: IAdminReminderRequest) {
    return axiosClient.post<any, ISingleData<IAdminReminder>>(url, data);
  },
  update(id: number, data: IAdminReminderRequest) {
    return axiosClient.put<any, ISingleData<IAdminReminder>>(`${url}/${id}`, data);
  },
  delete(id: number) {
    return axiosClient.delete(`${url}/${id}`);
  },
};

export default adminReminderApi;
