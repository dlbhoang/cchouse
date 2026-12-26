type IConfigAddress = {
  Id: number;
  Name: string;
  ShortName: string;
  RefKey: string;
  Type: string;
  Images: string | any[];
};

export interface IDVHCItem {
  Id: string;
  Name: string;
  NameEn: string;
  Type: string;
}

export type IProvinceRequest = IConfigAddress;
export type IProvinceResponse = IConfigAddress & {
  Slug: string;
};

export type IDistrictRequest = IConfigAddress & {
  ProvinceId: number;
  LegacyProvinceCode?: string;
};
export type IDistrictResponse = IDistrictRequest & {
  Slug: string;
  ProvinceName: string;
};

export type IWardRequest = IConfigAddress & {
  DistrictId?: number;
  ProvinceId?: number;
  IsNew?: boolean;
};
export type IWardResponse = IWardRequest & {
  Slug: string;
  DistrictName: string;
  ProvinceName: string;
  IsNew?: boolean;
};

export type ISearchWardDto = {
  WardId: number;
  WardName: string;
  Headquarters: string;
  MergedFrom: string[];
};

export type IStreetRequest = IConfigAddress & {
  DistrictId: number;
  WardId?: number | null;
  OldWardId?: number | null;
  UpdateWardLinks?: boolean;
  VerificationSource?: string;
  RoadClassification?: number;
};
export type IStreetResponse = IStreetRequest & {
  Slug: string;
  DistrictName: string;
  VerificationSource: string;
  RoadClassification: number;
};

export type IStreetProposal = {
  Id: number;
  DistrictId: number;
  WardId: number | null;
  OldWardId: number | null;
  Name: string;
  Reason: string;
  Status: number;
  ReviewNote: string;
  VerificationSource: string;
  SuggestedRoadClassification: number;
  StreetId: number | null;
  CreatedBy: string;
  CreatedDate: string;
  WardName: string;
  DistrictName: string;
};
