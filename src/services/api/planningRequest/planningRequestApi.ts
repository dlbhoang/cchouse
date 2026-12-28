import useSWR from 'swr';
import type {
  IListData,
  ISingleData,
} from '@/lib/interfaces/base/IResponseBase';
import { axiosClient } from '../api_config';

export interface IPlanningRequest {
  Id: number;
  ContactName: string;
  ContactPhone: string;
  Address?: string;
  SheetNumber?: string;
  ParcelNumber?: string;
  Lat?: number;
  Lng?: number;
  Note?: string;
  /** Hệ toạ độ và tỉnh ở dòng đầu, mỗi dòng sau là một góc thửa. */
  Corners?: string;
  /** Ảnh sổ, ở container private. */
  Images?: string[];
  IsDone: boolean;
  Result?: string;
  CreatedDate: string;
  UpdatedBy?: string;
}

type Opts = {
  pageIndex: number;
  pageSize: number;
  search?: string;
  IsDone: boolean;
};

const url = 'PlanningRequest';
const planningRequestApi = {
  useGet(params: Opts) {
    return useSWR([url, params], () =>
      axiosClient.get<any, IListData<IPlanningRequest>>(url, { params })
    );
  },
  process(id: number, Result: string) {
    return axiosClient.put<any, ISingleData<boolean>>(`${url}/${id}/Process`, {
      Result,
    });
  },
};
export default planningRequestApi;
