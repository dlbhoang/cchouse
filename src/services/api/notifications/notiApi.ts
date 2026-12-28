import useSWR from "swr";

import { IListData, ISingleData } from "@/lib/interfaces/base/IResponseBase";
import { ISearchOptions } from "../../../lib/interfaces/filter/ISearchOptions";
import { axiosClient } from "../api_config";

import { ENotiStatus, INotiRequest, INotiResponse } from "./INoti";

const url = "Noti";
const persist = (data: INotiRequest) =>
  data.Id > 0 ? notiApi.put(data) : notiApi.add(data);

const notiApi = {
  mutateKey: url,
  useGet(params: ISearchOptions) {
    return useSWR(url, async (route) => {
      return axiosClient.get<any, IListData<INotiResponse>>(route, {
        params,
      });
    });
  },
  get(params: ISearchOptions) {
    return axiosClient.get<any, IListData<INotiResponse>>(url, { params });
  },
  getById(id: number) {
    return axiosClient.get<any, ISingleData<INotiResponse>>(`${url}/${id}`);
  },
  /** API bản cũ bỏ qua ScheduleDate và gửi ngay, nên phải hỏi trước khi cho hẹn giờ. */
  async supportsSchedule() {
    const { data } = await notiApi.get({ pageIndex: 1, pageSize: 1 });
    return !!data?.[0] && "SentDate" in data[0];
  },
  add(data: INotiRequest) {
    return axiosClient.post<any, ISingleData<INotiResponse>>(url, data);
  },

  put(data: INotiRequest) {
    return axiosClient.put<any, ISingleData<INotiResponse>>(
      `${url}/${data.Id}`,
      data
    );
  },
  delete(id: number) {
    return axiosClient.delete(`${url}/${id}`);
  },
  saveDraft(data: INotiRequest) {
    return persist({ ...data, Status: ENotiStatus.Draft });
  },
  submitForApproval(data: INotiRequest) {
    return persist({ ...data, Status: ENotiStatus.PendingReview });
  },
  markAllAsRead() {
    return axiosClient.post(`${url}/MarkAllAsRead`);
  },
};
export default notiApi;
