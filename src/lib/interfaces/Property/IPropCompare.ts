export interface IPropCompare {
  Id: number;
  /** Căn hộ chung cư. Mã căn và mã nhà phố trùng số nhau nên phải tách. */
  IsUnit?: boolean;
  Image: string;
  /** Thiếu ở mục đã lưu trong trình duyệt trước khi có luật ±10%. */
  PriceVnd?: number;
  DisplayPrice: string;
  PricePerSquareMeter?: string;
  DisplayAddress: string;
}
