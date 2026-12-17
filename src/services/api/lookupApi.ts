import { axiosClient } from "./api_config";
import { IApiResponse } from "@/lib/interfaces/base/IResponseBase";
import { IUserAdminLookup } from "./userAdmin/IUserAdmin";
import type { WardAgencyData } from "@/data/ward-agencies";
import type { AbbreviationList } from "@/lib/components/shared/noteModal/abbreviation";

const url = "Lookup";
const lookupApi = {
  getUserAdmin() {
    return axiosClient.get<any, IApiResponse<IUserAdminLookup[]>>(
      `${url}/user-admin`
    );
  },
  getNoteAbbreviations() {
    return axiosClient.get<any, IApiResponse<AbbreviationList>>(`${url}/note-abbreviations`);
  },
  getWardAgencies() {
    return axiosClient.get<any, IApiResponse<WardAgencyData[]>>(
      `${url}/ward-agencies`
    );
  },
  saveWardAgencies(wardId: number, data: WardAgencyData) {
    return axiosClient.put(`${url}/ward-agencies/${wardId}`, data);
  },
  resetWardAgencies(wardId: number) {
    return axiosClient.delete(`${url}/ward-agencies/${wardId}`);
  },
};
export default lookupApi;
