import useSWR from "swr";

import { axiosClient } from "../api_config";
import { IListData, ISingleData } from "@/lib/interfaces/base/IResponseBase";

export enum EAmenityType {
  Hospital = 1,
  School = 2,
  Supermarket = 3,
  Market = 4,
  Mall = 5,
}
export enum EAmenityStatus {
  Pending = 0,
  Approved = 1,
  Hidden = 2,
}
export const amenityTypeLabel: Record<EAmenityType, string> = {
  [EAmenityType.Hospital]: "Bệnh viện",
  [EAmenityType.School]: "Trường học",
  [EAmenityType.Supermarket]: "Siêu thị",
  [EAmenityType.Market]: "Chợ",
  [EAmenityType.Mall]: "Trung tâm thương mại",
};
export const amenityStatusLabel: Record<EAmenityStatus, { text: string; color: string }> = {
  [EAmenityStatus.Pending]: { text: "Chờ duyệt", color: "gold" },
  [EAmenityStatus.Approved]: { text: "Đã duyệt", color: "green" },
  [EAmenityStatus.Hidden]: { text: "Đã ẩn", color: "default" },
};

export type IAmenity = {
  Id: number;
  OsmId: string;
  Type: EAmenityType;
  Name: string;
  Lat: number;
  Lng: number;
  Status: EAmenityStatus;
  IsEdited: boolean;
  UpdatedDate?: string;
  UpdatedBy?: string;
};
export type INearbyAmenity = { Id: number; Type: EAmenityType; TypeName: string; Name: string; Lat: number; Lng: number; DistanceMeters: number; Status: EAmenityStatus };
export type IAmenitySyncResult = { Fetched: number; Accepted: number; Added: number; Updated: number; Removed: number };

const url = "Amenity";

const amenityApi = {
  useGet() {
    return useSWR(url, (route) => axiosClient.get<any, IListData<IAmenity>>(route));
  },
  // Tiện ích trong 5 km quanh toạ độ, gồm cả chờ duyệt (website chỉ hiện đã duyệt). Không có toạ độ thì không gọi.
  useNearby(lat?: number | string | null, lng?: number | string | null) {
    const ok = lat != null && lng != null && lat !== "" && lng !== "" && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng));
    return useSWR(ok ? `AmenityNearby?lat=${lat}&lng=${lng}` : null, (route: string) => axiosClient.get<any, IListData<INearbyAmenity>>(route));
  },
  update(Id: number, Name: string, Type: EAmenityType) {
    return axiosClient.put<any, ISingleData<number>>(`${url}/${Id}`, { Name, Type });
  },
  setStatus(Ids: number[], Status: EAmenityStatus) {
    return axiosClient.put<any, ISingleData<number>>(`${url}/status`, { Ids, Status });
  },
  // Overpass có thể mất tới vài phút.
  sync() {
    return axiosClient.post<any, ISingleData<IAmenitySyncResult>>(`${url}/sync`, null, { timeout: 5 * 60 * 1000 });
  },
};
export default amenityApi;
