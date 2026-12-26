export interface IPropCompare {
  Id: number;
  Image: string;
  /** Thiếu ở mục đã lưu trong trình duyệt trước khi có luật ±10%. */
  PriceVnd?: number;
  DisplayPrice: string;
  PricePerSquareMeter?: string;
  DisplayAddress: string;
}
