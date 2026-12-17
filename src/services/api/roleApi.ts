import useSWR from "swr";

import { IListData, ISingleData } from "@/lib/interfaces/base/IResponseBase";
import { ISearchOptions } from "@/lib/interfaces/filter/ISearchOptions";
import {
  IRolePermissionDefinition,
  IRoleRequest,
  IRoleResponse,
  ISysPermission,
} from "@/lib/interfaces/IRole";

import { axiosClient } from "./api_config";

const url = "Role";
const roleApi = {
  usePermission() {
    return useSWR(`${url}/permission`, async (route) => {
      const response = await axiosClient.get<any, IListData<ISysPermission>>(
        route
      );
      return response.data;
    });
  },

  useGet(params: ISearchOptions) {
    return useSWR([url, params], async ([route, options]) => {
      const response = await axiosClient.get<any, IListData<IRoleResponse>>(
        route,
        { params: options }
      );
      return response.data;
    });
  },

  useList(params: ISearchOptions) {
    return useSWR([`${url}/list`, params], async ([route, options]) => {
      const [listResponse, countResponse] = await Promise.all([
        axiosClient.get<any, IListData<IRoleResponse>>(url, { params: options }),
        axiosClient.get<any, ISingleData<number>>(`${url}/count`, {
          params: options,
        }),
      ]);
      return {
        data: listResponse.data ?? [],
        total: Number(countResponse.data ?? 0),
      };
    });
  },

  get(params: ISearchOptions) {
    return axiosClient.get<any, IListData<IRoleResponse>>(url, { params });
  },
  count(params: ISearchOptions) {
    return axiosClient.get(`${url}/count`, { params });
  },
  getById(id: number) {
    return axiosClient.get(`${url}/${id}`);
  },
  usePermissionCatalog() {
    return useSWR(`${url}/PermissionCatalog`, async (route) => {
      const response = await axiosClient.get<
        any,
        IListData<IRolePermissionDefinition>
      >(route);
      return response.data;
    });
  },
  add(data: IRoleRequest) {
    return axiosClient.post<any, ISingleData<number>>(url, data);
  },
  update(data: IRoleRequest) {
    return axiosClient.put<any, ISingleData<number>>(
      `${url}/${data.Id}`,
      data
    );
  },
};
export default roleApi;
