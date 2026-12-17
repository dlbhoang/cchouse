import { ISearchOptions } from "@/lib/interfaces/filter/ISearchOptions";

export enum ENotiStatus {
  PendingReview = 0,
  Approved = 1,
  Draft = 2,
  Rejected = 3,
}

export interface INotiRequest {
  Id: number;
  Title: string;
  Summary: string;
  Description: string;
  Thumbnail: string;
  Status?: ENotiStatus;
  ReferenceId?: string;
  ReferenceType?: number;
  AttachFiles?: any[];

  SendToUsers?: number[];
}

export interface INotiResponse extends INotiRequest {
  ReferenceTypeName?: string;

  CreatedAvatar?: string;
  Code?: string;
  CategoryName?: string;
  ViewCount?: number;
  CreatedByName?: string;
  CreatedByRole?: string;
  ApproverName?: string;
  ApprovedDate?: string;
  Status?: number;
  StatusName?: string;
  CreatedBy: string;
  CreatedDate: string;
  UpdatedBy: string;
  UpdatedDate: string;
}

export interface INotiUserResponse {
  Status: number;
  Notification: INotiResponse;
}

export interface INotiOpts extends ISearchOptions {
  Status?: number;
  CategoryName?: string;
  OriginNoti?: boolean;
}
