import dayjs from "dayjs";

import { IListData, ISingleData } from "@/lib/interfaces/base/IResponseBase";
import { IEnumList } from "@/lib/interfaces/base/ISelectListBase";

import { axiosClient } from "./api_config";
import { IGeocode } from "./base/IGeocode";
import { ILogItem, ILogOpts } from "./base/ILogitem";
import { IConfig, ISuggestAddressDto } from "@/lib/interfaces/base/IBase";

type NominatimItem = {
  osm_type: string;
  osm_id: number;
  display_name: string;
  lat: string;
  lon: string;
  address?: Record<string, string | undefined>;
};

const url = "Utils";
const utilsApi = {
  suggestAddress(input: string, type: "ward" | "street") {
    return axiosClient.get<any, IListData<ISuggestAddressDto>>(
      `${url}/suggest?search=${input}&type=${type}`
    );
  },

  getConfig() {
    return axiosClient.get<any, ISingleData<IConfig>>(`${url}/Config`);
  },
  putConfig(data: IConfig) {
    return axiosClient.put(`${url}/Config`, data);
  },

  // API đọc file log theo ngày: Utils/Logs/{yyyyMMdd}; không có ngày thì lấy hôm nay.
  getLogs(params: ILogOpts) {
    const date = (params.fromDate ?? dayjs().format("YYYY-MM-DD")).replaceAll("-", "");
    return axiosClient.get<any, IListData<ILogItem>>(`${url}/Logs/${date}`);
  },

  enumList() {
    return axiosClient.get<any, ISingleData<IEnumList>>(`${url}/EnumList`);
  },
  upload(data: FormData) {
    return axiosClient.post<any, IListData<string>>(`${url}/upload`, data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  uploadNoAuth(data: FormData) {
    return axiosClient.post<any, IListData<string>>(
      `${url}/Upload`,
      data,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
  },

  video(data: FormData) {
    return axiosClient.post<any, IListData<string>>(`${url}/Video`, data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
  // OpenStreetMap Nominatim thay Goong. Trả về cùng dạng IGeocode để các màn hình cũ không phải đổi.
  async geocode(address: string): Promise<{ data: IGeocode }> {
    const search = async (params: Record<string, string>) => {
      const qs = new URLSearchParams({ format: "jsonv2", addressdetails: "1", countrycodes: "vn", limit: "5", ...params });
      const res = await fetch(`https://nominatim.openstreetmap.org/search?${qs}`, { headers: { "Accept-Language": "vi" } });
      if (!res.ok) throw new Error(`Nominatim ${res.status}`);
      return (await res.json()) as NominatimItem[];
    };
    // OSM dùng phường mới sau sáp nhập nên địa chỉ cũ (Phường 15, Quận Tân Bình) thường không ra; khi đó tìm lại theo tên đường.
    let items = await search({ q: address });
    if (!items.length) {
      await new Promise((r) => setTimeout(r, 1100)); // Nominatim cho tối đa 1 request/giây
      items = await search({ street: address.split(",")[0].trim(), city: "Hồ Chí Minh" });
    }
    return {
      data: {
        status: items.length ? "OK" : "ZERO_RESULTS",
        results: items.map((x) => ({
          place_id: `osm:${x.osm_type}/${x.osm_id}`,
          formatted_address: x.display_name,
          compound: {
            commune: x.address?.suburb ?? x.address?.quarter ?? x.address?.village ?? "",
            district: x.address?.city_district ?? x.address?.county ?? "",
            province: x.address?.city ?? x.address?.state ?? "",
          },
          geometry: { location: { lat: Number(x.lat), lng: Number(x.lon) } },
        })),
      },
    };
  },
};
export default utilsApi;
