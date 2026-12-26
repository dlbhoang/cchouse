import { axiosClient } from '@/services/api/api_config';
import type { ISingleData } from '@/lib/interfaces/base/IResponseBase';
import { IRegisterAdmin } from '@/services/api/userAdmin/IUserAdmin';

const url = 'AdminAuth';
export interface IPasswordResetChallenge {
  ChallengeId: string;
  ExpiresAt: string;
  MaskedEmail: string;
}

const authApi = {
  logout() {
    return axiosClient.post(`${url}/Logout`);
  },
  resetPassword(id: number) {
    return axiosClient.put(`${url}/ResetPassword/${id}`);
  },
  register(data: IRegisterAdmin) {
    return axiosClient.post(`${url}/Register`, data);
  },
  requestPasswordReset(data: { Email: string }) {
    return axiosClient.post<any, ISingleData<IPasswordResetChallenge>>(
      `${url}/RequestPasswordReset`,
      data,
    );
  },
  verifyPasswordResetOtp(data: { ChallengeId: string; Code: string }) {
    return axiosClient.post<any, ISingleData<{ ResetToken: string }>>(
      `${url}/VerifyPasswordResetOtp`,
      data,
    );
  },
  completePasswordReset(data: { ResetToken: string; Password: string }) {
    return axiosClient.post(`${url}/CompletePasswordReset`, data);
  },
};
export default authApi;
