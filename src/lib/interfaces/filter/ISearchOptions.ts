import { ETransType } from "@/lib/core/enum";

export interface ISearchOptions {
  search?: string | null;
  pageSize: number;
  pageIndex: number;
  filter?: string | null;
  sortName?: string | null;
  sortType?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
}

export interface AddressOpts extends ISearchOptions {
  AddressNumber?: string;
  SubAddress?: string;
  ProvinceId?: number | string;
  DistrictId?: number | string;
  WardId?: number | string;
  StreetId?: number | string;
  Direction?: number | number[];
  // Lọc danh sách dự án.
  ProjectStatus?: number | string;
  ProjectType?: number | string;
  ProjectLaw?: number | string;
}

export interface IRecruitmentOpts extends ISearchOptions {
  Role?: string;
  Place?: string;
  Status?: number;
}

export interface INewsOpts extends ISearchOptions {
  CreatedBy?: string | number;
  NewsTypeIds?: string | number | number[];
  SourceType?: "write" | "share";
  Status?: number;
  NeedsApproval?: boolean;
}

export interface IConfigAddressFilter extends ISearchOptions {
  DistrictId?: number | string | string[];
  ProvinceId?: number | string | string[];
  WardId?: number | string | string[];
  OldWardId?: number | string | string[];
  IsNew?: boolean;
}

export interface IFeedFilter extends AddressOpts {
  Search?: string;
  Status?: number;
  TransType?: ETransType;
  UserAdminId?: number;
  UserId?: number; //user website id
  UserWebsiteType?: number;

  PriceFrm?: number;
  PriceTo?: number;
  AreaFrm?: number;
  AreaTo?: number;
  LengthFrm?: number;
  LengthTo?: number;
  WidthFrm?: number;
  WidthTo?: number;
}

export interface ICustomerWebsiteFilter extends ISearchOptions {
  IsActive?: boolean;
}

export interface IUserAdminOpts extends ISearchOptions {
  BranchId?: number;
  Status?: number;
  RoleId?: number;
  ManagedBy?: number;
  Department?: string;
}

export interface IPropAdminOpts extends AddressOpts {
  Status?: number[];
  UserAdminId?: number;
  PropertyId?: number;
  TransType: ETransType;
  PropTypeIds?: string | number[];
  DistrictIds?: string;
  Location?: number;
  LocationFeature?: number;
  LocationFeatures?: number[] | string;
  PriceFrm?: number;
  PriceTo?: number;
  AreaFrm?: number;
  AreaTo?: number;
  FloorAreaFrm?: number;
  FloorAreaTo?: number;
  LengthFrm?: number;
  LengthTo?: number;
  WidthFrm?: number;
  WidthTo?: number;
  LastUpdateDate?: string;
  IsSaved?: boolean;
  IsMonopoly?: boolean;
  // "soon": có ảnh hết hạn trong 7 ngày; "expired": có ảnh đã quá 3 tháng.
  ImageExpiry?: "soon" | "expired";
  CustomerType?: number;
  // mới thêm cho Bộ lọc mobile
  FloorFrm?: number;
  FloorTo?: number;
  BedroomFrm?: number;
  BedroomTo?: number;
  BathroomFrm?: number;
  BathroomTo?: number;
  Legal?: number | number[];
  FurnitureIds?: (number | string)[];
}
export interface IParcelLandAdminOpts extends AddressOpts {
  Status?: number;
  PriceFrm?: number;
  PriceTo?: number;
  AreaFrm?: number;
  AreaTo?: number;
  LengthFrm?: number;
  LengthTo?: number;
  WidthFrm?: number;
  WidthTo?: number;
  LandNumber?: number;
  MapNumber?: number;
}

export interface ICustomerOpts extends ISearchOptions {
  UserAdminId?: number;
  Stage?: number;
  Type?: number;
  TransType?: number;
  WardIds?: string;
  PriceFrm?: number;
  PriceTo?: number;
  AreaFrm?: number;
  AreaTo?: number;
  LengthFrm?: number;
  LengthTo?: number;
  WidthFrm?: number;
  WidthTo?: number;
}
