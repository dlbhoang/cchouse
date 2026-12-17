import type { IPropFeedResponse } from "@/services/api/feed/IPropFeed";

// Fee bands: https://www.congchung.gov.vn/gioi-thieu/bieu-phi.html
const bands = [
  { limit: 50e6, base: 50e3, threshold: 0, rate: 0 },
  { limit: 100e6, base: 100e3, threshold: 0, rate: 0 },
  { limit: 1e9, base: 0, threshold: 0, rate: .001 },
  { limit: 3e9, base: 1e6, threshold: 1e9, rate: .0006 },
  { limit: 5e9, base: 2.2e6, threshold: 3e9, rate: .0005 },
  { limit: 10e9, base: 3.2e6, threshold: 5e9, rate: .0004 },
  { limit: 100e9, base: 5.2e6, threshold: 10e9, rate: .0003 },
  { limit: Infinity, base: 32.2e6, threshold: 100e9, rate: .0002 },
];
export function calculateTransferCosts(property: Pick<IPropFeedResponse, "FullPrice" | "HiddenPrice" | "TransType" | "PaymentMethod">) {
  const price = property.FullPrice;
  if (property.TransType !== 1 || property.HiddenPrice || property.PaymentMethod === 4 || !Number.isSafeInteger(price) || price <= 0) return null;
  const band = bands.find((band, index) => index === 0 ? price < band.limit : price <= band.limit)!;
  const notary = Math.min(70e6, Math.round(band.base + (price - band.threshold) * band.rate));
  const incomeTax = Math.round(price * .02);
  const registration = Math.round(price * .005);
  return { price, incomeTax, registration, notary, total: incomeTax + registration + notary, band };
}

export function displayCost(value: number) {
  const divisor = value >= 1e9 ? 1e9 : value >= 1e6 ? 1e6 : 1;
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value / divisor)} ${divisor === 1e9 ? "tỷ" : divisor === 1e6 ? "triệu" : "đồng"}`;
}
