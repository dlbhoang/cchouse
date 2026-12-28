import useSWR from "swr";

import { ICountItem } from "@/lib/interfaces/base/ICountStatus";
import { IListData, ISingleData } from "@/lib/interfaces/base/IResponseBase";
import { axiosClient } from "../api_config";
import { IStatusOpts } from "../base";
import { IReportSpamResponse } from "./IReportSpam";

const url = "v1.0/FeedReport";
const reportSpamApi = {
  add(data: { FeedId: number; Types: number[]; Descriptions?: string }) {
    return axiosClient.post(url, data);
  },
  process(id: number, note: string) {
    return axiosClient.put(`${url}/${id}/QuickUpdate`, { Id: id, Note: note });
  },
  mutateKey: url,
  useGet(params: IStatusOpts) {
    return useSWR([url, params], () => reportSpamApi.get(params));
  },
  async get(params: IStatusOpts) {
    const [rows, count] = await Promise.all([
      axiosClient.get<any, IListData<IReportSpamResponse>>(url, { params }),
      axiosClient.get<any, ISingleData<number>>(`${url}/count`, { params }),
    ]);
    return { ...rows, totalRow: count.data };
  },

  countStatus(params?: IStatusOpts) {
    return axiosClient.get<any, IListData<ICountItem>>(`${url}/CountStatus`, {
      params: { ...params, Status: undefined },
    });
  },
  getById(id: number) {
    return axiosClient.get<any, ISingleData<IReportSpamResponse>>(
      `${url}/${id}`
    );
  },
};
export default reportSpamApi;
