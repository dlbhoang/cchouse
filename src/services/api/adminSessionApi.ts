import useSWR from 'swr';
import { axiosClient } from './api_config';

export interface IAdminSession {
  UserId: number;
  Code?: string | null;
  Name: string;
  Email?: string | null;
  Avatar?: string | null;
  RoleName?: string | null;
  DeviceType: number;
  LoginAt: string;
}

const url = 'AdminAuth';

const adminSessionApi = {
  useSessions() {
    return useSWR(`${url}/Sessions`, async (route) =>
      axiosClient.get<any, { data: IAdminSession[]; message?: string }>(route)
    );
  },
  logout(userId: number) {
    return axiosClient.post(`${url}/Logout/${userId}`);
  },
  logoutAll() {
    return axiosClient.post(`${url}/LogoutAll`);
  },
};

export default adminSessionApi;
