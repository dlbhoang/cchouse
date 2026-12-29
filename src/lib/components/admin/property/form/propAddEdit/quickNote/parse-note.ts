// Tách thông tin BĐS từ ghi chú dán vào (copy từ tin đăng, tin nhắn Zalo...).
// shortcut: chỉ bắt các mẫu viết phổ biến bằng regex; nếu ghi chú quá tự do thì cân nhắc dùng AI.
// Các trường danh mục (pháp lý, hướng...) trả về tên hiển thị để component tra mã theo tên.

export type ParsedNote = {
  phones: string[];
  customerName?: string;
  price?: number;
  priceUnit?: "tỷ" | "triệu";
  width?: number;
  length?: number;
  area?: number;
  bedroom?: number;
  bathroom?: number;
  addressNumber?: string;
  street?: string;
  ward?: string;
  district?: string;
  province?: string;
  /** true khi giá duy nhất tìm được là giá thuê (đứng sau chữ "thuê"). */
  priceIsRent?: boolean;
  rentPrice?: number;
  rentTerm?: { value: number; unit: "Năm" | "Tháng" };
  floorArea?: number;
  areaLegal?: number;
  backSide?: number;
  floors?: number;
  basement?: number;
  structures: string[];
  direction?: string;
  location?: 1 | 2; // 1 = Mặt tiền, 2 = Hẻm (giá trị cố định của LocationSelect)
  streetWidth?: number;
  distanceToFront?: number;
  alleyTurns?: number;
  alleyWidth?: number;
  locationFeature?: string;
  laws: string[];
  statusUsage?: string;
  furniture?: string;
  usageLaw?: string;
  propTypes: string[];
  propName?: string;
  customerType?: string;
  commission?: string;
};

// So tên danh mục không dấu, không phân biệt hoa thường (không bỏ tiền tố như normalizeName).
export const plainName = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase().replace(/\s+/g, " ").trim();

export const findEnum = <T extends { Name: string }>(items: T[], name?: string) =>
  name ? items.find((e) => plainName(e.Name) === plainName(name)) : undefined;

const DIRECTION_ABBR: Record<string, string> = { ĐN: "Đông Nam", ĐB: "Đông Bắc", TN: "Tây Nam", TB: "Tây Bắc" };

// [mẫu, tên trong danh mục]. Mẫu phủ định đặt trước và bị xoá khỏi văn bản, để "chưa có sổ hồng" không thành "Sổ hồng".
const LAW_RULES: [RegExp, string][] = [
  [/chưa (?:có )?sổ(?: hồng| đỏ)?/giu, "Chưa có Sổ"],
  [/đang (?:làm|ra) hoàn công/giu, "Đang làm hoàn công (sổ hồng)"],
  [/đang (?:làm|ra) sổ(?: hồng| đỏ)?/giu, "Đang làm Sổ"],
  [/chưa hoàn công/giu, "Chưa hoàn công"],
  [/sổ hồng|(?<!\p{L})shr?(?!\p{L})|sổ riêng/giu, "Sổ hồng"],
  [/sổ đỏ/giu, "Sổ đỏ"],
  [/sổ trắng/giu, "Sổ trắng"],
  [/tranh chấp/giu, "Tranh chấp"],
  [/thừa kế/giu, "Thừa kế"],
  [/thế chấp/giu, "Thế chấp ngân hàng"],
  [/đất 50 năm/giu, "Đất 50 năm"],
  [/phát mãi/giu, "TS Phát mãi"],
  [/nhiều sổ/giu, "Nhà nhiều sổ"],
  [/thi hành án/giu, "Thi hành án"],
  [/đất giáo dục/giu, "Đất giáo dục"],
  [/sản xuất kinh doanh|(?<!\p{L})sxkd(?!\p{L})/giu, "Đất sản xuất kinh doanh"],
];

// Tên đúng như FurnitureSelect. "Đầy đủ/full nội thất" không rõ cơ bản hay cao cấp nên bỏ qua.
const FURNITURE_RULES: [RegExp, string][] = [
  [/không (?:có )?nội thất/iu, "Nhà không nội thất"],
  [/bàn giao thô|nhà thô|căn thô/iu, "Nhà bàn giao thô"],
  [/nội thất cao cấp/iu, "Nội thất cao cấp"],
  [/nội thất cơ bản/iu, "Nội thất cơ bản"],
];

const STATUS_USAGE_RULES: [RegExp, string][] = [
  [/vừa ở vừa cho thuê/iu, "Vừa ở vừa cho thuê"],
  [/đang cho thuê|(?:hđ|hợp đồng) thuê/iu, "Đang cho thuê"],
  [/cần cho thuê/iu, "Cần cho thuê"],
  [/(?:tự|đang) kinh doanh/iu, "Tự kinh doanh"],
  [/(?:để|bỏ|đang) trống|(?:nhà|căn) trống/iu, "Để trống"],
  [/đang ở/iu, "Đang ở"],
];

// Loại BĐS theo tên đúng trong danh mục (bảng PropType), xếp loại cụ thể trước loại chung.
const PROP_TYPE_RULES: [RegExp, string][] = [
  [/căn hộ dịch vụ|(?<!\p{L})chdv(?!\p{L})/iu, "Căn hộ dịch vụ"],
  [/duplex/iu, "Căn hộ Duplex"],
  [/studio/iu, "Căn hộ Studio"],
  [/penthouse/iu, "Căn hộ Penthouse"],
  [/codotel/iu, "Codotel"],
  [/shophouse/iu, "Shophouse"],
  [/biệt thự cổ/iu, "Biệt thự cổ"],
  [/biệt thự|villa/iu, "Biệt thự"],
  [/căn hộ|chung cư|(?<!\p{L})chcc(?!\p{L})/iu, "Chung cư"],
  [/nhà xưởng|kho xưởng|(?<!\p{L})(?:kho|xưởng)(?!\p{L})/iu, "Nhà xưởng, kho"],
  [/khách sạn|(?<!\p{L})(?:ks|hotel)(?!\p{L})/iu, "Khách sạn"],
  [/nhà hàng/iu, "Nhà hàng"],
  [/tòa nhà|toà nhà|building/iu, "Tòa nhà"],
  [/phòng khám/iu, "Phòng khám"],
  [/trường học/iu, "Trường học"],
  [/bệnh viện/iu, "Bệnh viện"],
  [/mặt bằng/iu, "Mặt bằng"],
  [/đất dự án/iu, "Đất dự án"],
  [/đất (?:thương mại|tmdv|tmd)/iu, "Đất Thương mại, Dịch vụ (TMD)"],
  [/đất giáo dục/iu, "Đất Giáo dục"],
  [/đất 50 năm/iu, "Đất 50 năm"],
  [/đất nền|đất trống|lô đất|bán đất|(?<!\p{L})đất(?! ở)(?!\p{L})/iu, "Đất trống"],
  [/nhiều hộ/iu, "Nhà phố (nhiều hộ)"],
  [/nhà phố|(?<!\p{L})nhà(?!\p{L})/iu, "Nhà phố"],
];


// Bỏ dấu, tiền tố hành chính và số 0 đứng đầu để so tên ghi chú với danh mục ("P.02" = "Phường 2").
export const normalizeName = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    // Chữ viết tắt 1 ký tự chỉ bỏ khi có dấu chấm hoặc liền số, để "Đồng Khởi", "Hóc Môn" không mất chữ đầu.
    .replace(/^\s*(?:(?:thanh pho|thi tran|thi xa|phuong|quan|huyen|xa|duong|tinh|tp)(?:\.\s*|\s+)|(?:tp|p|q|h|x|d)(?:\.\s*|(?=\d)))/, "")
    .replace(/\b0+(\d)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

export const findByName = <T extends { Name: string }>(items: T[], name?: string) => {
  if (!name) return undefined;
  const target = normalizeName(name);
  return target ? items.find((e) => normalizeName(e.Name) === target) : undefined;
};

const PROVINCE_ALIASES: [RegExp, string][] = [
  [/(?<!\p{L})(?:hcm|sài gòn|sai gon|sg)(?!\p{L})/iu, "Hồ Chí Minh"],
  [/(?<!\p{L})hn(?!\p{L})/iu, "Hà Nội"],
];

// Dừng tên phường/quận ở dấu ngắt hoặc khi gặp cấp hành chính tiếp theo.
// Viết tắt quận/huyện TP.HCM hay gặp trong tin nhắn.
// "CC" = Củ Chi khi có chữ huyện/H. đi trước, hoặc đứng cuối cụm (", CC," / "CC."), để "Bán CC 2PN" vẫn là chung cư.
// "TP" = Tân Phú chỉ khi không có tên ngay sau (để "TP.HCM", "TP Thủ Đức" vẫn là thành phố).
const DISTRICT_ABBR: Record<string, string> = {
  BT: "Bình Thạnh", TB: "Tân Bình", PN: "Phú Nhuận", GV: "Gò Vấp", BTÂN: "Bình Tân",
  BC: "Bình Chánh", HM: "Hóc Môn", NB: "Nhà Bè", TĐ: "Thủ Đức", TP: "Tân Phú", CC: "Củ Chi",
};

const STOP = "(?=\\s*(?:[,;.\\n]|-|quận|q\\.|q\\d|huyện|tp|thành phố|tỉnh|$))";

const NUM = "(\\d+(?:[.,]\\d+)?)";
// \b không hoạt động với chữ có dấu, nên chặn chữ cái theo sau bằng lookahead.
const END = "(?![\\p{L}])";
const toNum = (s: string) => Number(s.replace(",", "."));

export const parseNote = (text: string): ParsedNote => {
  const phones: string[] = [];
  const phoneRe = /(?:\+?84|0)(?:[\s.-]?\d){9}(?!\d)/g;
  for (const m of text.match(phoneRe) ?? []) {
    const digits = m.replace(/\D/g, "").replace(/^84/, "0");
    if (!phones.includes(digits)) phones.push(digits);
  }
  // Bỏ SĐT đi để các số trong SĐT không bị nhầm thành giá/diện tích.
  const rest = text.replace(phoneRe, " ");
  const lower = rest.toLowerCase();
  const result: ParsedNote = { phones, structures: [], laws: [], propTypes: [] };

  // Giá đứng sau chữ "thuê" (cùng câu) là giá thuê; giá bán là giá đầu tiên không phải giá thuê.
  const prices = [...lower.matchAll(new RegExp(`${NUM}\\s*(tỷ|tỉ|ty|ti|triệu|trieu|tr)${END}\\s*(\\d+(?![\\d.,]*\\s*(?:m|x|pn|wc|lầu|tầng|%)))?`, "gu"))]
    .map((m) => ({
      value: Math.round((toNum(m[1]) + (m[3] ? Number(`0.${m[3]}`) : 0)) * 100) / 100, // "5 tỷ 2" = 5,2 tỷ
      unit: (/^t[ỷỉyi]$/.test(m[2]) ? "tỷ" : "triệu") as "tỷ" | "triệu",
      isRent: /thuê[^.\n]*$/u.test(lower.slice(Math.max(0, m.index! - 30), m.index)),
    }));
  const sale = prices.find((p) => !p.isRent) ?? prices[0];
  if (sale) {
    result.price = sale.value;
    result.priceUnit = sale.unit;
    result.priceIsRent = sale.isRent;
  }
  const rent = prices.find((p) => p.isRent && p.unit === "triệu");
  if (rent) result.rentPrice = rent.value;

  const term = lower.match(/(?:hđ|hợp đồng)[^.\n,]*?(\d+)\s*(năm|tháng)/u);
  if (term) result.rentTerm = { value: Number(term[1]), unit: term[2] === "năm" ? "Năm" : "Tháng" };

  const dims = lower.match(new RegExp(`${NUM}\\s*m?\\s*[x×*]\\s*${NUM}`));
  if (dims) {
    result.width = toNum(dims[1]);
    result.length = toNum(dims[2]);
  }

  // Phân loại từng "…m2" theo nhãn đứng ngay trước: sàn/DTSD → DT sàn, công nhận/DTCN → DT công nhận, còn lại → DT thực tế.
  for (const m of lower.matchAll(new RegExp(`${NUM}\\s*(?:m2|m²|met vuong|mét vuông)`, "g"))) {
    const label = lower.slice(Math.max(0, m.index! - 20), m.index);
    const value = toNum(m[1]);
    if (/(?:sàn|dtsd|sử dụng|xây dựng|dtxd)[^,.\n]*$/u.test(label)) result.floorArea ??= value;
    else if (/(?:công nhận|dtcn|(?<!\p{L})cn)[^,.\n]*$/u.test(label)) result.areaLegal ??= value;
    else result.area ??= value;
  }

  const backSide = lower.match(new RegExp(`(?:nở hậu|(?<!\\p{L})hậu)\\s*:?\\s*${NUM}`, "u"));
  if (backSide) result.backSide = toNum(backSide[1]);

  // "1 trệt 2 lầu" → 2 lầu; "3 tầng" tính cả trệt → 2 lầu, trừ khi đã ghi riêng "trệt"; nhà cấp 4 / nhà trệt → 0.
  const floors = lower.match(/(\d+)\s*(?:lầu|lau)(?!\p{L})/u);
  const storeys = lower.match(/(\d+)\s*tầng(?!\p{L})/u);
  if (floors) result.floors = Number(floors[1]);
  else if (storeys) result.floors = Math.max(0, Number(storeys[1]) - (/trệt/u.test(lower) ? 0 : 1));
  else if (/cấp 4|cấp bốn|nhà trệt/u.test(lower)) result.floors = 0;

  const basement = lower.match(/(\d+)?\s*hầm(?!\p{L})/u);
  if (basement) result.basement = basement[1] ? Number(basement[1]) : 1;

  if (/lửng/u.test(lower)) result.structures.push("Lửng");
  if (/sân thượng/u.test(lower) || /(?<!\p{L})ST(?!\p{L})/u.test(rest)) result.structures.push("Sân thượng");
  if (/áp mái/u.test(lower)) result.structures.push("Tầng áp mái");
  if (/mái che/u.test(lower)) result.structures.push("Mái che thang");

  const direction = rest.match(/hướng\s*:?\s*(đông nam|đông bắc|tây nam|tây bắc|đông|tây|nam|bắc|ĐN|ĐB|TN|TB)(?!\p{L})/iu);
  if (direction) {
    const d = direction[1];
    result.direction = DIRECTION_ABBR[d.toUpperCase()] ?? d.replace(/(^|\s)\p{L}/gu, (c) => c.toUpperCase());
  }

  // "hẻm sau" là đặc điểm của nhà mặt tiền, không làm nhà thành nhà hẻm.
  const alleyText = lower.replace(/hẻm sau/gu, "");
  if (/(?<!\p{L})(?:hẻm|hẽm|hxh|kiệt|ngõ)(?!\p{L})/u.test(alleyText)) result.location = 2;
  else if (/mặt tiền|(?<!\p{L})mt(?!\p{L})/u.test(lower)) result.location = 1;

  const front = lower.match(new RegExp(`cách\\s*(?:mặt tiền|mt|đường lớn|đường chính)\\s*${NUM}\\s*m(?![\\p{L}\\d²])`, "u"));
  if (front) result.distanceToFront = toNum(front[1]);
  const streetWidth = lower.match(new RegExp(`(?:đường|lộ giới)\\s*(?:rộng\\s*)?${NUM}\\s*m(?![\\p{L}\\d²])`, "u"));
  if (streetWidth) result.streetWidth = toNum(streetWidth[1]);
  const alley = alleyText.match(new RegExp(`(?:hẻm xe hơi|hẻm|hẽm|hxh|kiệt|ngõ)\\s*(?:rộng\\s*)?${NUM}\\s*m(?![\\p{L}\\d²])`, "u"));
  if (alley) {
    result.alleyWidth = toNum(alley[1]);
    result.alleyTurns = Number(lower.match(/(\d)\s*(?:sẹc|xẹc|lần rẽ)/u)?.[1] ?? 1);
  }

  if (/căn góc|lô góc|góc 2 mặt/u.test(lower)) result.locationFeature = result.location === 2 ? "Căn góc hẻm" : "Căn góc MT";
  else if (/hẻm sau/u.test(lower)) result.locationFeature = "Có hẻm sau";
  else if (/(?:mặt tiền|mt) sau|2 mặt tiền/u.test(lower)) result.locationFeature = "Có MT sau";
  else if (/view sông/u.test(lower)) result.locationFeature = "View sông";
  else if (/compound/u.test(lower)) result.locationFeature = "Khu compound";

  let lawText = lower;
  for (const [re, law] of LAW_RULES) {
    if (re.test(lawText) && !result.laws.includes(law)) result.laws.push(law);
    lawText = lawText.replace(re, " ");
  }

  result.statusUsage = STATUS_USAGE_RULES.find(([re]) => re.test(lower))?.[1];
  result.furniture = FURNITURE_RULES.find(([re]) => re.test(lower))?.[1];
  if (/thổ cư|đất ở/u.test(lower)) result.usageLaw = "Đất ở tại đô thị";
  else if (/nông nghiệp|trồng trọt|chăn nuôi|đất vườn|đất lúa/u.test(lower)) result.usageLaw = "Trồng trọt, chăn nuôi";

  result.propTypes = PROP_TYPE_RULES.filter(([re]) => re.test(lower)).map(([, t]) => t);
  const propName = rest.match(/(?<!\p{L})(?:[Dd]ự án|[Cc]hung cư|CC|cc|[Cc]ăn hộ|[Tt]òa nhà|[Kk]hu đô thị|KĐT|[Kk]hu)\s+((?:\p{Lu}\p{Ll}+)(?:[ \t]+\p{Lu}\p{Ll}+){0,4})/u);
  if (propName) result.propName = propName[1];

  // "Ko qua MG", "miễn môi giới" là phủ định, không phải khách môi giới.
  const brokerText = rest.replace(/(?:miễn|không|ko|k|kg)\s*(?:qua|cần|nhận)?\s*(?:môi giới|mg|trung gian|cò)(?!\p{L})/giu, "");
  if (/môi giới|(?<!\p{L})MG(?!\p{L})/u.test(brokerText)) result.customerType = "Môi giới";

  const commission = lower.match(new RegExp(`(?:(?<!\\p{L})hh|hoa hồng|phí môi giới|phí mg)\\s*:?\\s*${NUM}\\s*%`, "u"));
  if (commission) result.commission = commission[1].replace(",", ".");

  const bedroom = lower.match(new RegExp(`(\\d+)\\s*(?:pn|phòng ngủ|phong ngu)${END}`, "u"));
  if (bedroom) result.bedroom = Number(bedroom[1]);

  const bathroom = lower.match(new RegExp(`(\\d+)\\s*(?:wc|toilet|vs|vệ sinh|ve sinh)${END}`, "u"));
  if (bathroom) result.bathroom = Number(bathroom[1]);

  // Không dùng cờ i: tên phải viết hoa từng chữ, cờ i sẽ làm \p{Lu} khớp cả chữ thường.
  // Bỏ qua chữ danh xưng viết tắt trước tên ("LH A Tuấn", "LH C. Lan").
  const name = rest.match(
    /(?<!\p{L})(?:[Cc]hủ nhà|[Cc]hủ|[Ll]iên hệ|LH|[Ll]h|[Aa]nh|[Cc]hị|[Cc]ô|[Cc]hú|[AaCc]\.)\s*[:-]?\s*(?:(?:[Aa]nh|[Cc]hị|[Cc]ô|[Cc]hú|[Ee]m|[ACEace]\.?)\s*(?=\p{Lu}))?(\p{Lu}\p{Ll}*(?:[ \t]+\p{Lu}\p{Ll}*){0,3})/u,
  );
  if (name) result.customerName = name[1].trim();

  // "p"/"q" không có dấu chấm chỉ tính khi liền số (P2, Q5), để "3pn" không thành phường.
  const ward = rest.match(new RegExp(`(?<!\\p{L})(?:phường|xã|thị trấn|p\\.|p(?=\\d)|x\\.)\\s*([\\p{L}\\d ]+?)${STOP}`, "iu"));
  if (ward) result.ward = ward[1].trim();

  const district = rest.match(new RegExp(`(?<!\\p{L})(?:quận|huyện|thành phố thủ đức|tp\\.?\\s*thủ đức|q\\.|q(?=\\d)|h\\.)\\s*(?:(TP)(?!\\p{L})|([\\p{L}\\d ]*?)${STOP})`, "iu"));
  // Viết tắt đứng riêng (", BT,") hoặc "Thủ Đức" viết hoa không có chữ quận/TP; không đứng sau số để "3PN"/"3 PN" vẫn là phòng ngủ,
  // không đứng sau "hướng" để "hướng TB" là Tây Bắc.
  const abbr = rest.match(new RegExp(`(?<!\\d\\s?)(?<!\\p{L})(?<![Hh]ướng\\s?:?\\s?)(BTân|Thủ Đức|TP(?![.\\s]*\\p{L})|CC(?=\\s*(?:[,;.\\n]|$))|${Object.keys(DISTRICT_ABBR).filter((k) => k !== "TP" && k !== "CC").join("|")})(?!\\p{L})`, "u"));
  // "Q.TP" phải đọc riêng: dấu dừng "tp" sẽ làm phần tên rỗng.
  const districtText = (district?.[1] ?? district?.[2])?.trim();
  result.district = district
    // Quận số ("Q7 giá 12 tỷ") chỉ lấy phần số; quận chữ lấy đến dấu ngắt.
    ? DISTRICT_ABBR[districtText!.split(/\s+/)[0].toUpperCase()] ?? districtText!.match(/^\d+(?!\p{L})/u)?.[0] ?? (districtText || (/thủ đức/i.test(district[0]) ? "Thủ Đức" : undefined))
    : abbr ? DISTRICT_ABBR[abbr[1].toUpperCase()] ?? abbr[1] : undefined;

  // Chỉ nhận tỉnh khi có chữ "tỉnh/TP" đi trước hoặc viết tắt quen thuộc, để "Xa lộ Hà Nội" không thành tỉnh Hà Nội.
  const province = rest.match(new RegExp(`(?<!\\p{L})(?:tỉnh|thành phố|tp\\.?)\\s*([\\p{L} ]+?)${STOP}`, "iu"));
  result.province = PROVINCE_ALIASES.find(([re]) => re.test(rest))?.[1]
    ?? (province && !/thủ đức/i.test(province[1]) ? province[1].trim() : undefined);

  // Số nhà + tên đường viết hoa ("123/4 Nguyễn Trãi"), hoặc "đường Lê Lợi" không có số nhà.
  const street = rest.match(/(?<![\p{L}\d/])(\d+[A-Za-z]?(?:\/[A-Za-z]?\d+[A-Za-z]?)*)\s+(?:[Đđ]ường\s+)?(\p{Lu}\p{Ll}*(?:[ \t]+\p{Lu}\p{Ll}*){0,4})/u)
    ?? rest.match(/(?<!\p{L})()(?:[Đđ]ường|[Đđ]\.)\s*(\p{Lu}\p{Ll}*(?:[ \t]+\p{Lu}\p{Ll}*){0,4})/u);
  if (street) {
    if (street[1]) result.addressNumber = street[1].toUpperCase();
    result.street = street[2].trim();
  }

  return result;
};
