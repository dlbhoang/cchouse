import { ETableName } from "@/lib/core/enum";
import { IListData, ISingleData } from "@/lib/interfaces/base/IResponseBase";

import { axiosClient } from "./api_config";

export interface IFileUploadResponse {
  Id: number;
  TableName: number;
  ContentId: number;
  FileName: string;
  Folder: string;
  IsPublished: boolean;
  IsDeleted: boolean;
  Path: string;
  BlobName?: string;
  CreatedBy: string;
  CreatedDate: string;
  UpdatedBy: string;
  UpdatedDate: string;
}

// Ảnh tin bị cờ chất lượng (mục 12): mờ, độ phân giải thấp, trùng ảnh tin khác.
export interface IImageReviewItem {
  Id: number;
  PropId: number;
  Path: string;
  Reason?: string;
  Sharpness?: number;
  UploadedAt?: string;
  CreatedBy: string;
}

// Báo cáo chất lượng ảnh tin (mục 13). Checked/Total = tiến độ job chấm ảnh cũ.
export interface IImageQualityReport {
  Total: number;
  Checked: number;
  Unreadable: number;
  Pending: number;
  LowResolution: number;
  Blurry: number;
  Duplicate: number;
  Expired: number;
  ExpiringSoon: number;
  MedianSharpness?: number;
}

const url = "Images";
const imagesApi = {
  uploadUrl: `${axiosClient.defaults.baseURL}/${url}/Upload`,
  uploadVideoUrl: `${axiosClient.defaults.baseURL}/${url}/Video`,

  get(params: {
    ContentId: number;
    TableName: ETableName;
    IsDeleted?: boolean;
    IsVideo?: boolean;
    IsPublished?: boolean;
  }) {
    return axiosClient.get<any, IListData<IFileUploadResponse>>(`${url}`, {
      params,
    });
  },

  download(data: string[]) {
    return axiosClient.post(`${url}/Download`, data, {
      responseType: "blob", // important
    });
  },

  review(pageIndex: number, pageSize: number) {
    return axiosClient.get<any, IListData<IImageReviewItem>>(`${url}/Review`, { params: { pageIndex, pageSize } });
  },

  // approve=true giữ ảnh, false gỡ ảnh khỏi tin.
  setReview(id: number, approve: boolean) {
    return axiosClient.post(`${url}/${id}/Review`, undefined, { params: { approve } });
  },

  qualityReport() {
    return axiosClient.get<any, ISingleData<IImageQualityReport>>(`${url}/QualityReport`);
  },

  exportReview() {
    return axiosClient.get(`${url}/Review/Export`, { responseType: "blob" });
  },

  upload(data: FormData) {
    // Axios defaults to application/json in this app. Declaring multipart here
    // prevents FormData from being JSON-serialized; Axios/browser adds the boundary.
    return axiosClient.post(`${url}/Upload`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};
export default imagesApi;
