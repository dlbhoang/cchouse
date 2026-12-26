import { ISearchOptions } from "@/lib/interfaces/filter/ISearchOptions";

export interface IAreaRequest {
  Name: string;
  ProvinceId: number;
  IsNewAddress: boolean;
  WardIds: number[];
  IsActive: boolean;
}

export interface IAreaResponse extends IAreaRequest {
  Id: number;
  ProvinceName: string;
  WardNames: string[];
  CreatedDate: string;
}

export interface IAreaSearch extends ISearchOptions {}
