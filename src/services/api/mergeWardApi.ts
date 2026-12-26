import { IListData } from "@/lib/interfaces/base/IResponseBase";
import { axiosClient } from "./api_config";

export type IMergeWard = {
  Id: number;
  OldWardId: number;
  OldWardName: string;
  OldDistrictId: number;
  OldDistrictName: string;
  NewWardId: number;
  NewWardName: string;
  NewDistrictId: number;
  NewDistrictName: string;
  Description: string;
};

export type IMergeWardRequest = { OldWardId: number; NewWardId: number; Description: string };
const url = "MergeWard";
const PAGE_SIZE = 10000;

const mergeWardApi = {
  async get(filter: { NewWardId?: number; OldWardId?: number; OldDistrictId?: number } = {}) {
    const data: IMergeWard[] = [];
    let pageIndex = 1;

    while (true) {
      const response = await axiosClient.get<any, IListData<IMergeWard>>(url, {
        params: { pageIndex, pageSize: PAGE_SIZE, ...filter },
      });
      data.push(...response.data);

      const hasMorePages = response.data.length > 0 &&
        (response.totalRow != null && response.totalRow > 0
          ? data.length < response.totalRow
          : response.data.length === PAGE_SIZE);
      if (!hasMorePages) {
        return { ...response, data };
      }

      pageIndex += 1;
    }
  },
  add(data: IMergeWardRequest) {
    return axiosClient.post(url, data);
  },
  update(id: number, data: Pick<IMergeWardRequest, "NewWardId" | "Description">) {
    return axiosClient.put(`${url}/${id}`, { Id: id, ...data });
  },
  delete(id: number) {
    return axiosClient.delete(`${url}/${id}`);
  },
};

export default mergeWardApi;
