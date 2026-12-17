import useSWR from "swr";

import { IListData, ISingleData } from "@/lib/interfaces/base/IResponseBase";
import {
  IStreetRequest,
  IStreetProposal,
  IStreetResponse,
} from "@/lib/interfaces/ConfigAddress/IConfigAddress";
import { IConfigAddressFilter } from "@/lib/interfaces/filter/ISearchOptions";

import { axiosClient } from "./api_config";

const url = "Street";
const streetApi = {
  mutateKey: url,
  useGet(params: IConfigAddressFilter) {
    return useSWR(url, async (route) => {
      return axiosClient.get<any, IListData<IStreetResponse>>(route, {
        params,
      });
    });
  },
  get(params: IConfigAddressFilter) {
    return axiosClient.get<any, IListData<IStreetResponse>>(url, { params });
  },
  getById(id: number) {
    return axiosClient.get<any, ISingleData<IStreetResponse>>(`${url}/${id}`);
  },
  add(data: IStreetRequest) {
    return axiosClient.post<any, ISingleData<number>>(url, data);
  },
  update(data: IStreetRequest) {
    return axiosClient.put<any, ISingleData<number>>(
      `${url}/${data.Id}`,
      data
    );
  },
  submitProposal(data: { WardId: number; IsNew: boolean; Name: string; Reason: string }) {
    return axiosClient.post<any, ISingleData<number>>(`${url}/proposals`, data);
  },
  getProposals(status = 0) {
    return axiosClient.get<any, IListData<IStreetProposal>>(`${url}/proposals`, {
      params: { Status: status, pageIndex: 1, pageSize: 10000 },
    });
  },
  reviewProposal(
    id: number,
    data: {
      Approve: boolean;
      ShortName: string;
      VerificationSource: string;
      ReviewNote: string;
      RoadClassification: number;
    }
  ) {
    return axiosClient.put<any, ISingleData<number>>(`${url}/proposals/${id}/review`, data);
  },
  delete(id: number) {
    return axiosClient.delete(`${url}/${id}`);
  },
  upload(data: FormData) {
    return axiosClient.post(`${url}/upload`, data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
};
export default streetApi;
