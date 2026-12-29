import { IAddressBase } from "@/lib/interfaces/base/IPropAddressBase";
import { IMyUploadFile } from "@/lib/interfaces/custom/IMyUploadFile";
import { IAddressBaseReponse } from "../../../lib/interfaces/base/IBase";

export const apartmentStatuses = [
  { value: 1, label: "Dự án" },
  { value: 2, label: "Đang hoạt động" },
];

export interface IApartmentRequest extends IAddressBase {
  Id?: number;

  Name: string;
  Description: string;
  Area: number;

  Investor: string;
  InvestorPhone: string;
  /** Mỗi phần tử "Tên - SĐT"; API suy ra Investor và InvestorPhone từ đây. */
  InvestorContacts?: string[];
  Status?: number;
  IsOneWay?: boolean;
  SubAddress?: number;
  OldProvinceId?: number;
  OldWardId?: number | null;
  OldStreetId?: number | null;
  OldAddressNumber?: string | null;
  OldSubAddress?: number | null;
  Utilities: number[];

  Types: number[]; // loai hinh
  Dimension: string; // Quy mô
  Location: number;
  Law: number;

  LawImages: any[];
  Images: any[];
  Video: string | IMyUploadFile[] | null;
}

export interface IApartmentResponse
  extends IApartmentRequest,
    IAddressBaseReponse {
  Slug: string;
  ProvinceId: number;
  LawName: string;

  DisplayAddress: string;
  DisplayUtilities: string[];
  DisplayTypes: string[];

  // Chỉ có ở API admin.
  NewWardName?: string;
  NewProvinceName?: string;
  SellCount?: number;
  RentCount?: number;

  // Chỉ có ở API admin lấy chi tiết.
  CreatedBy?: string;
  CreatedDate?: string;
  OldProvinceId?: number;
  OldDistrictId?: number;
  DisplayOldAddress?: string;
}
