import { IListData, ISingleData } from "@/lib/interfaces/base/IResponseBase";

import { axiosClient } from "./api_config";

// Mục 15, 17: gói ưu tiên hiển thị và đối soát chuyển khoản tay.
export enum EOrderStatus {
  Pending = 0,
  Paid = 1,
  Cancelled = 2,
}

export interface IPackage {
  Id: number;
  Name: string;
  Description?: string | null;
  Days: number;
  Price: number;
  BoostSlots: number;
  IsActive: boolean;
}

export type IPackageInput = Omit<IPackage, "Id">;

export interface IPackageOrder {
  Id: number;
  Code: string;
  PackageName: string;
  Amount: number;
  Days: number;
  BoostSlots: number;
  Status: EOrderStatus;
  CreatedDate: string;
  PaidAt?: string | null;
  ExpiresAt?: string | null;
  Note?: string | null;
  UpdatedBy?: string | null;
  UserId: number;
  FullName: string;
  Phone: string;
}

const url = "Package";

const packageApi = {
  list: () => axiosClient.get<any, IListData<IPackage>>(url),
  create: (data: IPackageInput) => axiosClient.post<any, ISingleData<number>>(url, data),
  update: (id: number, data: IPackageInput) => axiosClient.put<any, ISingleData<number>>(`${url}/${id}`, data),
  orders: (params: { status?: EOrderStatus; search?: string; pageIndex: number; pageSize: number }) =>
    axiosClient.get<any, IListData<IPackageOrder>>(`${url}/Orders`, { params }),
  confirm: (id: number, note?: string) => axiosClient.post(`${url}/Orders/${id}/Confirm`, { Note: note }),
  cancel: (id: number, note?: string) => axiosClient.post(`${url}/Orders/${id}/Cancel`, { Note: note }),
};

export default packageApi;
