import useSWR from "swr";

import type { IListData, ISingleData } from "@/lib/interfaces/base/IResponseBase";
import { axiosClient } from "./api_config";

export interface IHolidayNotice {
  Id: number;
  Name: string;
  StartDate: string;
  EndDate: string;
  Content?: string;
  ContactName?: string;
  ContactPhone?: string;
}

export interface IHolidayRequest {
  Name: string;
  /** YYYY-MM-DD, không kèm giờ để khỏi lệch ngày theo múi giờ. */
  StartDate: string;
  EndDate: string | null;
  HolidayType: string;
  ReminderContent: string;
  ReminderDays: number[];
  IsActive: boolean;
  ResponsibleUserId: number;
  DocumentId?: number | null;
  IsHandled: boolean;
  Note?: string | null;
}

export interface IHoliday extends IHolidayRequest {
  Id: number;
  ResponsibleUserName: string;
}

const url = "HolidaySchedule";

const holidayApi = {
  useGet() {
    return useSWR(url, (route) => axiosClient.get<any, IListData<IHoliday>>(route));
  },
  save(id: number | undefined, data: IHolidayRequest) {
    return id ? axiosClient.put(`${url}/${id}`, data) : axiosClient.post(url, data);
  },
  delete(id: number) {
    return axiosClient.delete(`${url}/${id}`);
  },
  mutateNoticeKey: `${url}/notice`,
  /** Kỳ nghỉ bắt đầu trong 7 ngày tới hoặc đang diễn ra; không có thì data = null. */
  useNotice() {
    return useSWR(
      `${url}/notice`,
      (route) => axiosClient.get<any, ISingleData<IHolidayNotice | null>>(route, { suppressErrorNotification: true } as any),
      { revalidateOnFocus: false, shouldRetryOnError: false }
    );
  },
};

export default holidayApi;
