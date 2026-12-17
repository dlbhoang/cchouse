import type { ISearchOptions } from "@/lib/interfaces/filter/ISearchOptions";

export interface IBranchAddress {
  ProvinceId: number;
  ProvinceName?: string;
  DistrictId: number;
  DistrictName?: string;
  WardId: number;
  WardName?: string;
  StreetId: number;
  StreetName?: string;
  AddressNumber: string;
  DisplayAddress?: string;
}

export interface IBranchContact {
  Name: string;
  Email: string;
  Phone: string;
}

export interface IBranchRequest {
  Id?: number;
  Code: string;
  Name: string;
  ContactPosition?: string | null;
  Address: Pick<
    IBranchAddress,
    "DistrictId" | "WardId" | "StreetId" | "AddressNumber"
  >;
  Contact: IBranchContact;
}

export interface IBranchFormValues {
  Id?: number;
  Code: string;
  Name: string;
  ContactPosition?: string | null;
  ProvinceId: number;
  DistrictId: number;
  WardId: number;
  StreetId: number;
  AddressNumber: string;
  ContactName: string;
  ContactPhone: string;
  ContactEmail: string;
}

export interface IBranchResponse extends Omit<IBranchRequest, "Address" | "Contact"> {
  Id: number;
  NumberOfUsers: number;
  CreatedDate?: string | null;
  Address: IBranchAddress;
  Contact: IBranchContact;
}

export interface IBranchSearchOptions extends ISearchOptions {
  BranchId?: number;
  ContactName?: string;
  ContactPosition?: string;
}

export interface IBranchFilterOption {
  Id: number;
  Name: string;
}

export interface IBranchFilterOptions {
  Branches: IBranchFilterOption[];
  Contacts: string[];
  Positions: string[];
}
