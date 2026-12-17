import useSWR from "swr";

import type { IListData, ISingleData } from "@/lib/interfaces/base/IResponseBase";
import { axiosClient } from "../api_config";

export interface IAuditLog {
  Id: number;
  UserAdminId: number;
  UserName: string;
  ActionDate: string;
  Method: string;
  Controller: string;
  Action: string;
  TargetId?: number;
}

export interface IAuditSummary {
  UserAdminId: number;
  UserName: string;
  Total: number;
  First: string;
  Last: string;
}

export interface IPropViews {
  Total: number;
  Viewers: number;
  Items: { UserAdminId: number; UserName: string; Count: number; Last: string }[];
}

const url = "AuditLog";
const options = { refreshInterval: 30000 };

const auditLogApi = {
  usePropertyViews(propId?: number) {
    return useSWR(propId ? `${url}/Property/${propId}/Views` : null, (route) =>
      axiosClient.get<any, ISingleData<IPropViews>>(route),
    );
  },
  useGet(params: { date: string; userAdminId?: number; pageIndex: number; pageSize: number }) {
    return useSWR(
      [url, params] as const,
      ([route, query]) => axiosClient.get<any, IListData<IAuditLog>>(route, { params: query }),
      options,
    );
  },
  useSummary(date: string) {
    return useSWR(
      [`${url}/Summary`, date] as const,
      ([route, day]) => axiosClient.get<any, IListData<IAuditSummary>>(route, { params: { date: day } }),
      options,
    );
  },
};
export default auditLogApi;
