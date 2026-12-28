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
  /** Giờ hẹn gửi theo giờ máy chủ (VN), không kèm múi giờ; bỏ trống = gửi ngay. */
  ScheduleDate?: string | null;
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
  SentDate?: string | null;
  Status?: number;
  StatusName?: string;
  CreatedBy: string;
  CreatedDate: string;
  UpdatedBy: string;
  UpdatedDate: string;
}

/** Đã đặt giờ và chưa gửi (không tính bản nháp). */
export const isScheduledNoti = (item: INotiResponse) =>
  item.Status !== ENotiStatus.Draft && !!item.ScheduleDate && !item.SentDate;

export interface INotiUserResponse {
  Status: number;
  Notification: INotiResponse;
}

export interface INotiOpts extends ISearchOptions {
  Status?: number;
  CategoryName?: string;
  OriginNoti?: boolean;
}
