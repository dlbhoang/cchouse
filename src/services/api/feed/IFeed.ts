import { Dayjs } from 'dayjs';
import { IPropFeedResponse } from './IPropFeed';

interface IFeedBase {
  Id: number;
  Title: string;
  Content: string;

  Days: number;
  StartDate?: string | Dayjs;
  /** Giờ tự đăng sau khi duyệt; null = đăng ngay khi duyệt. */
  PublishAt?: string | Dayjs | null;
  ExpiredDate?: string | Dayjs;

  AutoRenew: number;
  IsCompanyPhone: boolean;
  ViewCount: number;
}

export interface IFeedRequest extends IFeedBase {
  Property: IPropFeedResponse;
}

export interface IFeedResponse extends IFeedRequest {
  FeedPricingTitle?: string;
  PostCount?: number;
  AcceptDate?: string;
  AcceptBy?: string;
  /** Giờ tự up tin mỗi ngày, dạng "HH:mm:ss"; null = tắt. */
  BumpTime?: string | null;
  Author?: IFeedAuthor;
  Status: number;
  StatusName: string;
  ReasonDeny: string;
  /** Đã bị từ chối đủ 3 lần, không được sửa nữa. */
  IsEditLocked?: boolean;
}

interface IFeedAuthor {
  RoleName?: string;
  HasPracticeCertificate?: boolean;
  Id: number;
  Type: any;
  TypeName: any;
  Avatar: string;
  FullName: string;
  Email: string;
  Phone: string;
  Gender: number;
  IsAdmin: boolean;
}
