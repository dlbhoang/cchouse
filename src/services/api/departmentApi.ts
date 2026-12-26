import useSWR from "swr";
import { axiosClient } from "./api_config";

export interface DepartmentRequest {
  Code?: string;
  Name: string;
  BranchId?: number;
  ManagerName?: string;
  Description?: string;
  Permission: number;
  IsActive: boolean;
}

export interface DepartmentResponse extends DepartmentRequest {
  Id: number;
  NumberOfUsers: number;
  CreatedDate: string;
}

const departmentApi = {
  useGet(search = "", isActive?: boolean, pageIndex = 1, pageSize = 10) {
    return useSWR(["Department", search, isActive, pageIndex, pageSize], ([route, term, status, page, size]) =>
      axiosClient
        .get(route, { params: { search: term, isActive: status, pageIndex: page, pageSize: size } })
        .then((response: any) => ({
          data: (response.data ?? []) as DepartmentResponse[],
          total: Number(response.totalRow ?? response.total ?? 0),
        }))
    );
  },
  getById(id: number) {
    return axiosClient.get(`Department/${id}`);
  },
  add(data: DepartmentRequest) {
    return axiosClient.post("Department", data);
  },
  update(id: number, data: DepartmentRequest) {
    return axiosClient.put(`Department/${id}`, data);
  },
  delete(id: number) {
    return axiosClient.delete(`Department/${id}`);
  },
};

export default departmentApi;
