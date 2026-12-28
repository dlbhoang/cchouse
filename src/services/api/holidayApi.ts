import useSWR from "swr";

import type { ISingleData } from "@/lib/interfaces/base/IResponseBase";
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

const holidayApi = {
  /** Kỳ nghỉ bắt đầu trong 7 ngày tới hoặc đang diễn ra; không có thì data = null. */
  useNotice() {
    return useSWR(
      "HolidaySchedule/notice",
      (route) => axiosClient.get<any, ISingleData<IHolidayNotice | null>>(route, { suppressErrorNotification: true } as any),
      { revalidateOnFocus: false, shouldRetryOnError: false }
    );
  },
};

export default holidayApi;
