import { IPropBaseDto } from '../base';

interface IPropRequirementRequest extends IPropBaseDto {
  Districts?: number[];
  Wards?: number[];
  PropTypes: number[];

  Direction?: number[];
  Location?: number;
  LocationFeature?: number;
  PriceFrm?: number;
  PriceTo?: number;
  Floors?: number;
  Note?: string;
}

export type IPropBuyingRequirementRequest = IPropRequirementRequest;
export type IPropRentingRequirementRequest = IPropRequirementRequest;

export interface IPropRequirementResponse extends IPropRequirementRequest {
  Id: number;
  DistrictName?: string[];
  WardName?: string[];
  PropTypeName: string[];

  DirectionName: string[];
  LocationName?: string;
  LocationFeatureName?: string;
  Status: number;
  StatusName: string;
  IsBuy: boolean;
}

export interface ICustomerRequest {
  Id: number;
  Type?: number;
  Name: string;
  Phone: string[];
  ViewableUserAdminIds: number[];
  BuyingRequirement?: IPropBuyingRequirementRequest;
  RentingRequirement?: IPropRentingRequirementRequest;
}

export interface ICustomerActivity {
  Id: number;
  Type: number;
  Content: string;
  UserAdminName: string;
  CreatedDate: string;
}

export interface ICustomerResponse extends ICustomerRequest {
  TypeName: string;
  IsSaved: boolean;
  IsShared: boolean;
  Stage: number;
  CanCare: boolean;
  CreatedBy: string;
  CreatedById?: number | null;
  CreatedDate: string;
  ViewableUserAdminNames: string[];
  BuyingRequirement?: IPropRequirementResponse;
  RentingRequirement?: IPropRequirementResponse;
}
