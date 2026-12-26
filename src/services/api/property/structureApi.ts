import useSWR from "swr";

import { axiosClient } from "../api_config";
import { IListData, ISingleData } from "@/lib/interfaces/base/IResponseBase";

export type IStructure = { Id: number; Name: string };

const url = "Structure";

const structureApi = {
  useGet() {
    return useSWR(url, (route) => axiosClient.get<any, IListData<IStructure>>(route));
  },
  add(Name: string) {
    return axiosClient.post<any, ISingleData<number>>(url, { Name });
  },
  update(Id: number, Name: string) {
    return axiosClient.put<any, ISingleData<number>>(`${url}/${Id}`, { Name });
  },
  delete(Id: number) {
    return axiosClient.delete(`${url}/${Id}`);
  },
};
export default structureApi;
