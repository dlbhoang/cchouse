// Bot tra nhà đất: tách bộ lọc từ câu hỏi (regex, hoặc Ollama nếu có); lọc, đếm, sắp xếp và viết câu trả lời đều bằng code để số liệu luôn đúng.

export const DIRECTIONS = ["Đông", "Tây", "Nam", "Bắc", "Đông Bắc", "Đông Nam", "Tây Bắc", "Tây Nam"]; // EDirection = index + 1
export const LOCATIONS = ["Mặt tiền", "Hẻm"]; // ELocation = index + 1

export type PropFilter = {
  district: string | null;
  ward: string | null; // tên phường/xã người hỏi gõ, tra Id qua /Ward
  street: string | null; // tên đường người hỏi gõ, gửi vào ô tìm kiếm của API
  code: number | null; // mã căn
  propType: string | null; // tên loại nhà như trong /PropType
  location: string | null; // Mặt tiền | Hẻm
  areaFrm: number | null;
  areaTo: number | null;
  widthFrm: number | null; // chiều ngang (m)
  widthTo: number | null;
  priceFrm: number | null; // bán: tỷ, thuê: triệu
  priceTo: number | null;
  bedrooms: number | null; // tối thiểu
  floors: number | null; // số lầu tối thiểu (không tính trệt)
  directions: string[];
  rent: boolean;
  cheapest: boolean;
  askCount: boolean; // "còn bao nhiêu căn": cho phép hỏi không kèm điều kiện
};

const EMPTY: PropFilter = {
  district: null,
  ward: null,
  street: null,
  code: null,
  propType: null,
  location: null,
  areaFrm: null,
  areaTo: null,
  widthFrm: null,
  widthTo: null,
  priceFrm: null,
  priceTo: null,
  bedrooms: null,
  floors: null,
  directions: [],
  rent: false,
  cheapest: false,
  askCount: false,
};

// JSON schema cho `format` của Ollama, để model luôn trả đúng khuôn.
const nullable = (type: string) => ({ type: [type, "null"] });
export const FILTER_SCHEMA = {
  type: "object",
  properties: {
    ...Object.fromEntries(
      Object.entries(EMPTY)
        .filter(([, v]) => v === null)
        .map(([k]) => [k, nullable(["district", "ward", "street", "propType"].includes(k) ? "string" : "number")]),
    ),
    location: { type: ["string", "null"], enum: [...LOCATIONS, null] },
    directions: { type: "array", items: { type: "string", enum: DIRECTIONS } },
    rent: { type: "boolean" },
    cheapest: { type: "boolean" },
    askCount: { type: "boolean" },
  },
  required: Object.keys(EMPTY),
};

export const FILTER_PROMPT = `Bạn tách bộ lọc tìm nhà đất từ tin nhắn tiếng Việt của nhân viên môi giới. Chỉ trả JSON, thiếu thì null.
- district: quận/huyện/thành phố (vd "Bình Thạnh", "Thủ Đức"). ward: phường/xã. street: tên đường. code: mã căn (số).
- propType: loại nhà (Nhà phố, Biệt thự, Chung cư, Đất trống, Shophouse...). location: "Mặt tiền" hoặc "Hẻm".
- areaFrm/areaTo: diện tích đất m². "đất 75" thì cả hai = 75. widthFrm/widthTo: chiều ngang m, "ngang 5m" thì widthFrm=5.
- priceFrm/priceTo: nhà bán tính theo TỶ ("tỏi" = tỷ), nhà thuê theo TRIỆU/tháng. "dưới 10 tỷ" thì priceTo=10. "tầm 5 tỷ" thì 4.5–5.5.
- bedrooms: số phòng ngủ tối thiểu. floors: số LẦU tối thiểu ("4 tầng" = trệt + 3 lầu = 3).
- directions: hướng nhà. rent: nhà cho thuê. cheapest: "giá tốt", "rẻ nhất". askCount: hỏi "bao nhiêu căn".
Nhiều tin thì tin sau bổ sung hoặc thay tin trước (vd "hướng Đông thôi" giữ các điều kiện cũ và thêm hướng).`;

// ---- Tách bộ lọc bằng regex (mặc định, không cần AI). Chạy trên chữ đã bỏ dấu nên gõ không dấu cũng hiểu.
// Đổi từng ký tự (NFC) thành đúng một ký tự, để vị trí trên chữ bỏ dấu cắt lại được chữ gốc có dấu.
export const fold = (s: string) =>
  [...s.normalize("NFC")]
    .map((c) => c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().charAt(0) || c)
    .join("");

const NUM = String.raw`(\d+(?:[.,]\d+)?)`;
const QUAL = String.raw`(duoi|tren|tu|toi da|it nhat|khoang|tam|max|min)?\s*`;
const RANGE = String.raw`(?:\s*(?:-|den|toi)\s*${NUM})?`;
const PRICE_RE = new RegExp(
  String.raw`${QUAL}${NUM}${RANGE}\s*(ty|ti|toi|trieu|tr)(?![a-z])(?:\s*(\d{1,3})(?![\d.,]|\s*(?:m|ty|ti|toi|tr)))?`,
);
const AREA_RE = new RegExp(String.raw`${QUAL}${NUM}${RANGE}\s*(?:m2|m²|m vuong|met vuong)(?![a-z0-9])`);
const AREA_KW_RE = new RegExp(String.raw`(?:dat|dt|dien tich)\s*${QUAL}${NUM}${RANGE}`);
const WIDTH_RE = new RegExp(String.raw`(?:ngang|mat tien rong|rong)\s*${QUAL}${NUM}${RANGE}\s*(?:m|met)?(?![a-z0-9])`);
const DIR_RE = /huong\s+((?:dong|tay)\s*(?:nam|bac)|dong|tay|nam|bac)(?![a-z])/g;
const CODE_RE = /(?:(?<![a-z])ma\s*(?:can|nha|so)?\s*:?\s*|#)(\d{3,7})(?!\d)/;
const BED_RE = /(\d+)\s*(?:phong ngu|pn)(?![a-z])/;
const FLOOR_RE = /(\d+)\s*(tang|lau)(?![a-z])/;
// Tên phường/đường kéo tới khi gặp từ khoá khác hoặc dấu câu.
const STOP = String.raw`(?=\s+(?:gia|dat|dt|dien|duoi|tren|tu|khoang|tam|huong|quan|q\d|q\.|huyen|tp|thanh pho|phuong|p\.|duong|nha|can|ngang|hem|mat tien|ban|thue|re|co|con|bao|o|thoi|\d)(?![a-z])|\s*[,.;!?]|$)`;
const WARD_RE = new RegExp(String.raw`(?<![a-z])(?:phuong|p\.)\s*([a-z0-9][a-z0-9 ]*?)${STOP}`);
const STREET_RE = new RegExp(String.raw`(?<![a-z])(?:duong|d\.)\s+([a-z0-9][a-z0-9 ]*?)${STOP}`);
const toNum = (s: string) => Number(s.replace(",", "."));

// [from, to] theo từ chỉ khoảng: "dưới 10" → [null, 10], "từ 5 đến 7" → [5, 7], "tầm 5" → ±spread.
function range(qual: string | undefined, a: number, b: number | undefined, spread: number): [number | null, number | null] {
  if (b != null) return [Math.min(a, b), Math.max(a, b)];
  if (qual === "duoi" || qual === "toi da" || qual === "max") return [null, a];
  if (qual === "tren" || qual === "tu" || qual === "it nhat" || qual === "min") return [a, null];
  if (qual === "khoang" || qual === "tam") return [+(a * (1 - spread)).toFixed(2), +(a * (1 + spread)).toFixed(2)];
  return spread ? [+(a * (1 - spread)).toFixed(2), +(a * (1 + spread)).toFixed(2)] : [a, a];
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Tên dài nhất trong danh sách xuất hiện nguyên cụm trong câu.
function longestMatch<T extends { Name: string }>(t: string, list: T[], key: (name: string) => string): T | undefined {
  let best: T | undefined;
  let bestLen = 0;
  for (const d of list) {
    const k = key(d.Name);
    if (k.length > bestLen && new RegExp(String.raw`(?<![a-z0-9])${escapeRe(k)}(?![a-z0-9])`).test(t)) {
      best = d;
      bestLen = k.length;
    }
  }
  return best;
}

// Tên quận bỏ chữ "Quận/Huyện/TP" (trừ quận số), để "Bình Thạnh", "thu duc", "q7" đều khớp.
const districtKey = (name: string) => {
  const bare = fold(name).trim().replace(/^(quan|huyen|thanh pho|thi xa|tp\.?)\s+/, "");
  return /^\d+$/.test(bare) ? `quan ${bare}` : bare;
};

// Phường/đường được bỏ khỏi câu trước khi tìm quận, để "đường Lê Văn Sỹ" hay "phường Tân Phú" không bị hiểu là quận.
export function findDistrict<T extends { Name: string }>(text: string, districts: T[]): T | undefined {
  const t = fold(text).replace(/(?<![a-z])q\.?\s*(\d{1,2})(?!\d)/g, "quan $1");
  return longestMatch(t, districts, districtKey);
}

export const findPropType = <T extends { Name: string }>(text: string, types: T[]) =>
  longestMatch(fold(text), types, (n) => fold(n).trim());

export function parseFilter(text: string, districts: { Name: string }[], propTypes: { Name: string }[] = []): PropFilter {
  const src = text.normalize("NFC");
  let t = fold(src);
  const f: PropFilter = { ...EMPTY, directions: [] };
  const take = (m: RegExpExecArray | null) => {
    if (m) t = t.slice(0, m.index) + " ".repeat(m[0].length) + t.slice(m.index + m[0].length); // xoá nhưng giữ vị trí
    return m;
  };
  const original = (m: RegExpExecArray, group: number) => {
    const start = m.index + m[0].indexOf(m[group]);
    return src.slice(start, start + m[group].length).trim();
  };

  f.rent = /(?<![a-z])thue(?![a-z])/.test(t) && !/(?<![a-z])ban(?![a-z])/.test(t);
  f.cheapest = /gia tot|(?<![a-z])re(?![a-z])|gia thap|thap nhat|gia mem/.test(t);
  f.askCount = /bao nhieu|tong (so )?can|may can/.test(t);

  const code = take(CODE_RE.exec(t));
  if (code) f.code = Number(code[1]);
  const ward = take(WARD_RE.exec(t));
  if (ward) f.ward = original(ward, 1);
  const street = take(STREET_RE.exec(t));
  if (street) f.street = original(street, 1);

  f.district = findDistrict(t, districts)?.Name ?? null;
  f.propType = findPropType(t, propTypes)?.Name ?? null;
  if (/mat tien|(?<![a-z])mt(?![a-z])/.test(t)) f.location = "Mặt tiền";
  else if (/(?<![a-z])hem(?![a-z])|(?<![a-z])kiet(?![a-z])/.test(t)) f.location = "Hẻm";

  const p = take(PRICE_RE.exec(t));
  if (p) {
    const [, qual, a, b, unit, frac] = p;
    const tyPerUnit = unit === "trieu" || unit === "tr" ? 0.001 : 1; // triệu → tỷ
    const scale = f.rent ? tyPerUnit * 1000 : tyPerUnit; // thuê tính theo triệu
    const first = toNum(a) + (frac && b == null ? toNum(`0.${frac}`) : 0);
    const [lo, hi] = range(qual, first, b ? toNum(b) : undefined, 0.1);
    f.priceFrm = lo == null ? null : +(lo * scale).toFixed(3);
    f.priceTo = hi == null ? null : +(hi * scale).toFixed(3);
  }
  const w = take(WIDTH_RE.exec(t));
  if (w) {
    const [lo, hi] = range(w[1], toNum(w[2]), w[3] ? toNum(w[3]) : undefined, 0);
    // "ngang 5m" nghĩa là từ 5m trở lên.
    [f.widthFrm, f.widthTo] = !w[1] && !w[3] ? [lo, null] : [lo, hi];
  }
  const a = take(AREA_RE.exec(t)) ?? take(AREA_KW_RE.exec(t));
  if (a) [f.areaFrm, f.areaTo] = range(a[1], toNum(a[2]), a[3] ? toNum(a[3]) : undefined, 0);
  const bed = take(BED_RE.exec(t));
  if (bed) f.bedrooms = Number(bed[1]);
  const fl = FLOOR_RE.exec(t);
  if (fl) f.floors = Math.max(0, Number(fl[1]) - (fl[2] === "tang" ? 1 : 0));
  for (const m of t.matchAll(DIR_RE)) {
    const d = DIRECTIONS.find((x) => fold(x) === m[1].replace(/\s+/g, " "));
    if (d && !f.directions.includes(d)) f.directions.push(d);
  }
  return f;
}

// Tin sau bổ sung hoặc thay điều kiện của tin trước ("hướng Đông thôi"). Hỏi mã căn là câu mới, không gộp.
export function mergeFilters(fs: PropFilter[]): PropFilter {
  return fs.reduce((acc, f) => {
    if (f.code != null) return f;
    const pair = (lo: keyof PropFilter, hi: keyof PropFilter) =>
      f[lo] != null || f[hi] != null ? { [lo]: f[lo], [hi]: f[hi] } : { [lo]: acc[lo], [hi]: acc[hi] };
    return {
      ...acc,
      ...Object.fromEntries(
        (["district", "ward", "street", "propType", "location", "bedrooms", "floors"] as const).map((k) => [k, f[k] ?? acc[k]]),
      ),
      ...pair("areaFrm", "areaTo"),
      ...pair("widthFrm", "widthTo"),
      ...pair("priceFrm", "priceTo"),
      code: null,
      directions: f.directions.length ? f.directions : acc.directions,
      rent: f.rent || acc.rent,
      cheapest: f.cheapest || acc.cheapest,
      askCount: f.askCount,
    } as PropFilter;
  });
}

const CALL_ONLY = /^(em|em ơi|ơi em|alo|a lô|ê|hi|hello|chào em|chào)[\s!.?,]*$/i;
export const isCallOnly = (q: string) => CALL_ONLY.test(q.normalize("NFC").trim());

export const hasFilter = (f: PropFilter) =>
  Object.entries(f).some(([k, v]) => !["rent", "cheapest", "askCount"].includes(k) && (Array.isArray(v) ? v.length > 0 : v != null));

// Lọc bằng code những gì API chưa có (phòng ngủ, số lầu, đúng mã căn).
export const needsLocalFilter = (f: PropFilter) => f.bedrooms != null || f.floors != null || f.code != null;
export const localFilter = (f: PropFilter, rows: PropRow[]) =>
  rows.filter(
    (r) =>
      (f.code == null || r.Id === f.code) &&
      (f.bedrooms == null || (r.Bedroom ?? 0) >= f.bedrooms) &&
      (f.floors == null || (r.Floors ?? 0) >= f.floors),
  );

export type Ids = { districtId?: number; wardId?: number; propTypeId?: number };

// Query string cho GET /Property (PropOpts).
export function propQuery(f: PropFilter, ids: Ids, pageSize: number) {
  let { areaFrm, areaTo } = f;
  // Diện tích lẻ (75,3 m²) vẫn khớp khi hỏi "đất 75".
  if (areaFrm != null && areaFrm === areaTo) [areaFrm, areaTo] = [areaFrm - 0.5, areaTo + 0.5];
  const p = new URLSearchParams({ TransType: f.rent ? "2" : "1", Status: "1", pageSize: String(pageSize), pageIndex: "1" });
  const set = (k: string, v: number | string | null | undefined) => v != null && p.set(k, String(v));
  set("AreaFrm", areaFrm);
  set("AreaTo", areaTo);
  set("WidthFrm", f.widthFrm);
  set("WidthTo", f.widthTo);
  // Nhà thuê: giá theo triệu, backend tự chia 1000 ra tỷ.
  set("PriceFrm", f.priceFrm);
  set("PriceTo", f.priceTo);
  set("DistrictId", ids.districtId);
  set("WardId", ids.wardId);
  set("PropTypeIds", ids.propTypeId);
  set("Location", f.location ? LOCATIONS.indexOf(f.location) + 1 : null);
  // Ô tìm kiếm của API khớp cả tên đường lẫn mã căn.
  set("search", f.code ?? f.street);
  const dirs = f.directions.map((d) => DIRECTIONS.indexOf(d) + 1).filter((n) => n > 0);
  if (dirs.length) p.set("Direction", dirs.join(","));
  return p.toString();
}

export type PropRow = {
  Id: number;
  PriceVnd?: number;
  DisplayPrice?: string;
  Area?: number;
  FloorArea?: number;
  Floors?: number;
  Bedroom?: number;
  Width?: number;
  Length?: number;
  UpdatedDate?: string;
  PropAddress?: { DisplayAddress?: string; PropTypeName?: string; DirectionName?: string };
};

const num = (n: number) => n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });

export function vnTime(iso: string) {
  const d = new Date(iso);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Ho_Chi_Minh",
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hourCycle: "h23",
    })
      .formatToParts(d)
      .map((x) => [x.type, x.value]),
  );
  return `${parts.hour}:${parts.minute} ${parts.day}/${parts.month}/${parts.year}`;
}

const span = (label: string, lo: number | null, hi: number | null, unit: string) =>
  lo != null && lo === hi
    ? `${label}${num(lo)}${unit}`
    : lo != null && hi != null
      ? `${label}${num(lo)}–${num(hi)}${unit}`
      : hi != null
        ? `${label}dưới ${num(hi)}${unit}`
        : lo != null
          ? `${label}từ ${num(lo)}${unit}`
          : null;

export type Names = { district?: string; ward?: string; propType?: string };

function describe(f: PropFilter, names: Names) {
  return [
    f.code != null && `mã ${f.code}`,
    names.propType,
    f.location,
    f.street && `đường ${f.street}`,
    names.ward,
    names.district,
    span("đất ", f.areaFrm, f.areaTo, " m²"),
    span("ngang ", f.widthFrm, f.widthTo, "m"),
    span("giá ", f.priceFrm, f.priceTo, f.rent ? " triệu" : " tỷ"),
    f.bedrooms != null && `từ ${f.bedrooms} phòng ngủ`,
    f.floors != null && `từ ${f.floors} lầu`,
    f.directions.length > 0 && `hướng ${f.directions.join("/")}`,
  ]
    .filter(Boolean)
    .join(", ");
}

export const MAX_ITEMS = 5;

export function formatReply(f: PropFilter, total: number, rows: PropRow[], names: Names = {}) {
  const desc = describe(f, names);
  const what = `${f.rent ? "Nhà cho thuê" : "Nhà bán"}${desc ? ` ${desc}` : ""}`;
  if (!total) return `Dạ Sếp, ${what} hiện không còn căn nào đang ${f.rent ? "cho thuê" : "bán"}. Sếp nới điều kiện giúp em nhé?`;
  const sorted = f.cheapest ? [...rows].sort((a, b) => (a.PriceVnd ?? Infinity) - (b.PriceVnd ?? Infinity)) : rows;
  const top = sorted.slice(0, MAX_ITEMS);
  const latest = rows.reduce((m, r) => (r.UpdatedDate && r.UpdatedDate > m ? r.UpdatedDate : m), "");
  const lines = top.map((r, i) => {
    const a = r.PropAddress ?? {};
    const size = [
      r.Area && `đất ${num(r.Area)} m²`,
      r.Width && r.Length && `${num(r.Width)}x${num(r.Length)}m`,
      r.FloorArea && `sàn ${num(r.FloorArea)} m²`,
      r.Floors != null && (r.Floors ? `trệt, ${r.Floors} lầu` : "trệt"),
      r.Bedroom && `${r.Bedroom} PN`,
    ]
      .filter(Boolean)
      .join(", ");
    return [`${i + 1}. Mã ${r.Id}`, a.PropTypeName, a.DisplayAddress, size, a.DirectionName && `hướng ${a.DirectionName}`, r.DisplayPrice]
      .filter(Boolean)
      .join(" · ");
  });
  const head = `Dạ Sếp, ${what} hiện còn ${total} căn${latest ? ` (dữ liệu cập nhật ${vnTime(latest)})` : ""}.`;
  const label = f.cheapest ? `${top.length} căn giá tốt nhất` : `${top.length} căn mới cập nhật`;
  const next = f.directions.length ? "Sếp muốn em lọc thêm theo khu vực hay ngân sách không ạ?" : "Sếp muốn em lọc thêm theo hướng, khu vực hay ngân sách không ạ?";
  return `${head}\n${label}:\n${lines.join("\n")}\n${next}`;
}

export const CLARIFY =
  'Dạ Sếp cần tìm nhà khu vực nào, loại nhà, diện tích hay tầm giá bao nhiêu ạ? Ví dụ: "Bình Thạnh đất 75 dưới 10 tỷ giá tốt", "biệt thự Thủ Đức", "mã 48982".';
export const GREETING = "Dạ em nghe Sếp. Sếp cần tìm nhà khu vực nào ạ?";
