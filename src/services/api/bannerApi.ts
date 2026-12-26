import { IListData } from "@/lib/interfaces/base/IResponseBase";

import { axiosClient } from "./api_config";
import type { EBrandSlot } from "./bannerSlots";

// Mục 16: banner quảng cáo theo vị trí + thời gian chạy + số liệu.
export enum EBannerSlot {
  Home = 0,
  FeedList = 1,
  FeedDetail = 2,
}

export const BANNER_SLOT_LABEL: Record<EBannerSlot, string> = {
  [EBannerSlot.Home]: "Trang chủ",
  [EBannerSlot.FeedList]: "Danh sách tin",
  [EBannerSlot.FeedDetail]: "Chi tiết tin",
};

export interface IBanner {
  Id: number;
  Title?: string | null;
  ImageUrl: string;
  LinkUrl?: string | null;
  DisplayOrder: number;
  IsActive: boolean;
  Slot: EBannerSlot | EBrandSlot;
  Advertiser?: string | null;
  StartAt?: string | null;
  EndAt?: string | null;
  Impressions: number;
  Clicks: number;
}

const url = "Ws/Banner";
const multipart = { headers: { "Content-Type": "multipart/form-data" } };

const bannerApi = {
  list: () => axiosClient.get<any, IListData<IBanner>>(`${url}/Admin`),
  create: (form: FormData) => axiosClient.post(url, form, multipart),
  update: (id: number, form: FormData) => axiosClient.put(`${url}/${id}`, form, multipart),
  toggle: (id: number) => axiosClient.put(`${url}/${id}/Toggle`),
  setHomePopup: (enabled: boolean) => axiosClient.put(`${url}/HomePopup?enabled=${enabled}`),
};

export default bannerApi;
