import { IListData, ISingleData } from "@/lib/interfaces/base/IResponseBase";
import { axiosClient } from "@/services/api/api_config";

import type { IAreaRequest, IAreaResponse, IAreaSearch } from "./IArea";

const url = "Area";

const areaApi = {
  get(params: IAreaSearch) {
    return axiosClient.get<any, IListData<IAreaResponse>>(url, { params });
  },
  getById(id: number) {
    return axiosClient.get<any, ISingleData<IAreaResponse>>(`${url}/${id}`);
  },
  add(data: IAreaRequest) {
    return axiosClient.post<any, ISingleData<number>>(url, data);
  },
  update(id: number, data: IAreaRequest) {
    return axiosClient.put<any, ISingleData<number>>(`${url}/${id}`, data);
  },
  delete(id: number) {
    return axiosClient.delete(`${url}/${id}`);
  },
};

export default areaApi;
