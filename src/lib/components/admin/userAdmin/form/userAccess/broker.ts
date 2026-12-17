export const JOB_SALE = "Môi giới bán";
export const JOB_RENT = "Môi giới thuê";

// Không có cận trên thì lưu một số rất lớn: backend lọc PriceFrm <= giá <= PriceTo, để 0 sẽ không thấy tin nào.
export const NO_LIMIT = 1_000_000;

export type PriceTier = { label: string; from: number; to: number };

/** Giá bán tính bằng tỷ. Theo bản vẽ, cấp 3 dừng ở 300 còn "Đặc biệt" bắt đầu từ 500. */
export const SALE_TIERS: PriceTier[] = [
  { label: "Cấp 1: Dưới 50tỷ", from: 0, to: 50 },
  { label: "Cấp 2: Từ 50 - 100tỷ", from: 50, to: 100 },
  { label: "Cấp 3: Từ 100 - 300tỷ trở lên", from: 100, to: 300 },
  { label: "Đặc biệt: Từ 500tỷ trở lên", from: 500, to: NO_LIMIT },
];

/** Giá thuê tính bằng triệu. */
export const RENT_TIERS: PriceTier[] = [
  { label: "Cấp 1: Dưới 100triệu", from: 0, to: 100 },
  { label: "Cấp 2: Từ 100 - 500triệu", from: 100, to: 500 },
  { label: "Cấp 3: Từ 500 - 1tỷ trở lên", from: 500, to: 1000 },
  { label: "Đặc biệt: Từ 1tỷ trở lên", from: 1000, to: NO_LIMIT },
];

export const jobsOf = (position?: string) => {
  const jobs = position?.split(", ") ?? [];
  return { sale: jobs.includes(JOB_SALE), rent: jobs.includes(JOB_RENT) };
};

type Access = {
  TransTypes?: number[];
  DistrictIds?: number[];
  DistrictRentIds?: number[];
  PriceFrm?: number;
  PriceTo?: number;
  PriceRentFrm?: number;
  PriceRentTo?: number;
};

/** Môi giới thì loại giao dịch suy từ công việc; phần đã bỏ chọn không được gửi theo. */
export const brokerAccess = (position: string | undefined, access: Access = {}) => {
  const { sale, rent } = jobsOf(position);
  return {
    TransTypes: sale || rent ? [...(sale ? [1] : []), ...(rent ? [2] : [])] : access.TransTypes,
    DistrictIds: sale ? access.DistrictIds ?? [] : [],
    DistrictRentIds: rent ? access.DistrictRentIds ?? [] : [],
    PriceFrm: sale ? access.PriceFrm ?? 0 : 0,
    PriceTo: sale ? access.PriceTo ?? 0 : 0,
    PriceRentFrm: rent ? access.PriceRentFrm ?? 0 : 0,
    PriceRentTo: rent ? access.PriceRentTo ?? 0 : 0,
  };
};

export type Zone = { key: string; lines: { districts: string[]; text: string }[] };

const zone = (key: string, ...lines: [string[], string][]): Zone => ({ key, lines: lines.map(([districts, text]) => ({ districts, text })) });

/** Khu theo bản vẽ. Backend chưa lưu khu cho nhân viên nên khu được đổi ra danh sách quận; Quận 2, 9 nay nằm trong Thủ Đức. */
export const ZONES: Zone[] = [
  zone("A",
    [["Quận 1"], "Quận 1 (Sài Gòn, Tân Định, Bến Thành, Cầu Ông Lãnh)"],
    [["Quận 3"], "Quận 3 (Bàn Cờ, Xuân Hòa, Nhiêu Lộc)"],
    [["Quận 4", "Quận Bình Thạnh"], "Quận 4 (Xóm Chiếu, Khánh Hội, Vĩnh Hội), Bình Thạnh (Gia Định, Bình Quới, Thạnh Mỹ Tây)"],
    [["Quận Phú Nhuận"], "Phú Nhuận (Đức Nhuận)"]),
  zone("B",
    [["Quận 5"], "Quận 5 (Chợ Lớn, An Đông)"],
    [["Quận 10"], "Quận 10 (Diên Hồng, Hòa Hưng)"],
    [["Quận 11"], "Quận 11 (Phú Thọ, Bình Thới)"],
    [["Quận Tân Bình"], "Tân Bình (Tân Sơn Hòa, Bảy Hiền, Tân Sơn)"]),
  zone("C",
    [["Quận Phú Nhuận"], "Phú Nhuận (Đức Nhuận)"],
    [["Quận Bình Thạnh"], "Bình Thạnh (Gia Định, Bình Quới, Thạnh Mỹ Tây)"],
    [["Quận Gò Vấp"], "Gò Vấp (Gò Vấp, An Nhơn, Thông Tây Hội)"],
    [["Quận 12"], "Quận 12 (Đông Hưng Thuận, Tân Thới Hiệp, Thạnh Xuân, Trung Mỹ Tây)"]),
  zone("D",
    [["Quận Tân Phú"], "Tân Phú (Tây Thạnh, Phú Thọ Hòa, Tân Sơn Nhì)"],
    [["Quận Bình Tân"], "Bình Tân (Bình Tân, Bình Hưng Hòa, An Lạc, Tân Tạo)"],
    [["Quận 6"], "Quận 6 (Bình Tây, Bình Tiên)"],
    [["Quận 8"], "Quận 8 (Chánh Hưng, Phú Định, Bình Đông)"]),
  zone("E",
    [["Quận 7"], "Quận 7 (Tân Mỹ, Tân Thuận, Phú Thuận, Phú Mỹ)"],
    [["Huyện Bình Chánh", "Huyện Nhà Bè"], "Bình Chánh (Bình Chánh, Bình Hưng, Tân Vĩnh Lộc, Vĩnh Lộc, Hưng Long, Bình Lợi, Phạm Văn Hai), Nhà Bè (Nhà Bè, Hiệp Phước)"]),
  zone("F",
    [["Thành phố Thủ Đức"], "Quận 2 (An Khánh, Bình Trưng, Cát Lái, Thủ Thiêm)"],
    [["Thành phố Thủ Đức"], "Quận 9 (Long Bình, Tăng Nhơn Phú, Phước Long, Long Phước)"],
    [["Thành phố Thủ Đức"], "Thủ Đức (Thủ Đức, Linh Xuân, Tam Bình, Hiệp Bình)"]),
  zone("G",
    [["Huyện Hóc Môn"], "Hóc Môn (Đông Thạnh, Hóc Môn, Xuân Thới Sơn, Bà Điểm)"],
    [["Huyện Củ Chi"], "Củ Chi (Củ Chi, An Nhơn Tây, Nhuận Đức, Thái Mỹ, Phú Hòa Đông, Bình Mỹ, Tân An Hội)"]),
];

export const zoneDistrictIds = (keys: string[], districts: { Id: number; Name: string }[]) => {
  const names = new Set(ZONES.filter((item) => keys.includes(item.key)).flatMap((item) => item.lines.flatMap((line) => line.districts)));
  return districts.filter((district) => names.has(district.Name)).map((district) => district.Id);
};

/** Khu nào có đủ quận trong danh sách đã lưu thì coi như đã chọn. */
export const zonesFromDistrictIds = (ids: number[], districts: { Id: number; Name: string }[]) =>
  ZONES.filter((item) => {
    const needed = zoneDistrictIds([item.key], districts);
    return needed.length > 0 && needed.every((id) => ids.includes(id));
  }).map((item) => item.key);

/** Gửi đủ UserAccess đã tải (backend ghi đè cả khối), thêm phần suy ra cho môi giới. */
export const accessPayload = <T extends object>(position: string | undefined, stored: object | undefined, edited: T): T => {
  const merged = { ...stored, ...edited } as Record<string, unknown>;
  // Backend lỗi nếu các danh sách này bị thiếu.
  for (const key of ["Locations", "WardIds", "WorkWeekend"]) merged[key] ??= [];
  const { sale, rent } = jobsOf(position);
  return (sale || rent ? { ...merged, ...brokerAccess(position, merged as Access) } : merged) as T;
};
