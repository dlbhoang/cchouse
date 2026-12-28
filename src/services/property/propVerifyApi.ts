import useSWR, { mutate } from "swr";
import type { ETransType } from "@/lib/core/enum";
import type {
  IListData,
  ISingleData,
} from "@/lib/interfaces/base/IResponseBase";
import { axiosClient } from "@/services/api/api_config";

const url = "PropVerify";

export enum EVerifyResult {
  ConBan = 1,
  DaBan,
  NgungBan,
  KhongNgheMay,
  SaiSo,
}

export const verifyResultOptions = [
  { value: EVerifyResult.ConBan, label: "Còn bán", color: "green" },
  { value: EVerifyResult.DaBan, label: "Đã bán", color: "blue" },
  { value: EVerifyResult.NgungBan, label: "Ngưng bán", color: "default" },
  { value: EVerifyResult.KhongNgheMay, label: "Không nghe máy", color: "orange" },
  { value: EVerifyResult.SaiSo, label: "Sai số", color: "red" },
];

export interface IVerifyStatus {
  Exempt: boolean;
  Target: number;
  Done: number;
  DueCount: number;
  DebtDate: string | null;
  DebtMissing: number;
  Locked: boolean;
}

export interface IVerifyDue {
  Id: number;
  TransType: ETransType;
  Address: string;
  DisplayPrice: string;
  CustomerName: string;
  CustomerPhone: string[];
  LastVerifiedAt: string;
  NoAnswerCount: number;
}

export interface IVerifyReview {
  Id: number;
  TransType: ETransType;
  Address: string;
  UserAdminId: number;
  UserAdminName: string;
  Result: EVerifyResult | null;
  Note: string | null;
  CalledAt: string | null;
}

export interface IVerifyLog {
  Id: number;
  PropId: number;
  UserAdminId: number;
  UserAdminName: string;
  Result: EVerifyResult;
  Note: string | null;
  CalledAt: string;
  CountedDate: string;
}

export interface IVerifyStaff {
  UserAdminId: number;
  UserAdminName: string;
  Owned: number;
  Due: number;
  Target: number;
  Done: number;
  Calls: number;
  NoAnswer: number;
  DebtDate: string | null;
  DebtMissing: number;
  Locked: boolean;
}

export interface IVerifyConfig {
  CycleDays: number;
  DailyTarget: number;
  RestrictEnabled: boolean;
  ExemptRoleIds: number[];
  WeeklyOffDays: number[];
}

export interface IVerifyLogOpts {
  userAdminId?: number;
  result?: EVerifyResult;
  from?: string;
  to?: string;
  pageIndex: number;
  pageSize: number;
}

const useList = <T>(path: string, params: object = {}) =>
  useSWR([`${url}/${path}`, params] as const, ([route, options]) =>
    axiosClient.get<any, IListData<T>>(route, { params: options }),
  );

const propVerifyApi = {
  useMe: () =>
    useSWR(`${url}/Me`, (route) =>
      axiosClient.get<any, ISingleData<IVerifyStatus>>(route),
    ),
  useDue: (pageIndex: number, pageSize: number) =>
    useList<IVerifyDue>("Due", { pageIndex, pageSize }),
  useStaff: (date: string) => useList<IVerifyStaff>("Staff", { date }),
  usePending: () => useList<IVerifyReview>("Pending"),
  useLogs: (opts: IVerifyLogOpts) => useList<IVerifyLog>("Logs", opts),
  useConfig: () =>
    useSWR(`${url}/Config`, (route) =>
      axiosClient.get<any, ISingleData<IVerifyConfig>>(route),
    ),

  record: (id: number, Result: EVerifyResult, Note?: string) =>
    axiosClient.post(`${url}/${id}/Result`, { Result, Note }),
  returnToStaff: (id: number) => axiosClient.post(`${url}/${id}/Return`),
  unlock: (userId: number) => axiosClient.post(`${url}/Unlock/${userId}`),
  saveConfig: (data: IVerifyConfig) => axiosClient.put(`${url}/Config`, data),

  /** Tải lại mọi số liệu xác minh sau khi ghi. */
  refresh: () =>
    mutate((key) =>
      String(Array.isArray(key) ? key[0] : key).startsWith(`${url}/`),
    ),
};

export default propVerifyApi;
