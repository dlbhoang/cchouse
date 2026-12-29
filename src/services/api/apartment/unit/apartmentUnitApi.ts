import useSWR from "swr";

import { IListData, ISingleData } from "@/lib/interfaces/base/IResponseBase";
import { axiosClient } from "../../api_config";

import type { IPropAdminOpts } from "@/lib/interfaces/filter/ISearchOptions";
import { IQuickUpdate } from "../../base";
import { ETableName } from "@/lib/core/enum";
import { IFileUploadResponse } from "../../imagesApi";
import {
  IApartmentUnitOpts,
  IApartmentUnitRequest,
  IApartmentUnitResponse,
} from "./IApartmentUnit";

const url = "ApartmentUnit";

const apartmentUnitApi = {
  // useGet dùng khoá mảng [url, params] nên phải khớp theo phần tử đầu.
  mutateKey: (key: unknown) => Array.isArray(key) && key[0] === url,
  /** Nhận tên trường của bộ lọc nhà phố, đổi sang tên API căn hộ đọc. */
  useGet(params: IPropAdminOpts) {
    return useSWR([url, params] as const, async ([route, { Direction, PropTypeIds, Legal, UserAdminId, Status, ...query }]) => {
      return axiosClient.get<any, IListData<IApartmentUnitResponse>>(route, {
        params: {
          ...query,
          Directions: Direction?.toString(),
          UnitTypeIds: PropTypeIds?.toString(),
          Law: Legal,
          CreateUserId: UserAdminId,
          Status: Status?.toString() ?? 1,
        },
      });
    });
  },

  getById(id: number) {
    return axiosClient.get<any, ISingleData<IApartmentUnitResponse>>(
      `${url}/${id}`
    );
  },
  get(params: IApartmentUnitOpts) {
    return axiosClient.get<any, IListData<IApartmentUnitResponse>>(url, {
      params,
    });
  },
  add(data: IApartmentUnitRequest) {
    return axiosClient.post<any, ISingleData<IApartmentUnitResponse>>(url, {
      ...data,
      UserAdminId: 1,
    });
  },
  update(data: IApartmentUnitRequest) {
    return axiosClient.put(`${url}/${data.Id}`, data);
  },
  delete(id: number) {
    return axiosClient.delete(`${url}/${id}`);
  },

  checkExists(
    transType: number,
    apartmentId: number,
    code: string,
    id?: number
  ) {
    return axiosClient.post<any, ISingleData<IApartmentUnitResponse>>(
      `${url}/CheckExists`,
      {
        Id: id,
        TransType: transType,
        Code: code,
        ApartmentId: apartmentId,
      }
    );
  },

  images(
    unitId: number,
    params: {
      IsDeleted?: boolean;
      IsPublished?: boolean;
    }
  ) {
    return axiosClient.get<any, IListData<IFileUploadResponse>>(
      "Images", // backend không có ApartmentUnit/{id}/images
      {
        params: { ...params, ContentId: unitId, TableName: ETableName.ApartmentUnit },
      }
    );
  },

  quickUpdate(data: IQuickUpdate) {
    return axiosClient.put(`${url}/${data.Id}/QuickUpdate`, data);
  },
};
export default apartmentUnitApi;
