// Hỏi địa chỉ cơ quan (văn phòng đất đai, công chứng, thuế...) theo dữ liệu "Cơ quan hành chính" của Tra cứu phường (/Lookup/ward-agencies).
import { fold } from "./propChat";

export type Agency = { name: string; address: string };
export type WardAgencies = { WardName: string; MergedFrom?: string[]; Agencies?: Record<string, Agency[]> };

// Loại cơ quan (đúng khoá trong dữ liệu) và từ khoá nhận ra nó, viết không dấu.
// "thuế" và "thuê" bỏ dấu giống nhau nên chỉ nhận các cụm chắc chắn là cơ quan thuế.
const TYPES: [string, RegExp][] = [
  ["Văn phòng đất đai", /dat dai|vpdk|dang ky dat/],
  ["Văn phòng công chứng", /cong chung/],
  ["Chi cục thuế", /(chi cuc|cuc|co quan|phong|doi|nop|so) thue|thue co so|truoc ba/],
  ["Ủy ban nhân dân phường", /ubnd|uy ban/],
  ["Tòa án", /toa an|tand/],
  ["Sở tư pháp", /tu phap/],
  ["Thừa phát lại", /thua phat lai/],
];

export const agencyType = (text: string) => TYPES.find(([, re]) => re.test(fold(text)))?.[0];

const bound = (k: string) => new RegExp(String.raw`(?<![a-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9])`);

// Nhãn quận cũ trong MergedFrom: "P6,P8 (Q10)" → "Quận 10", "(H.Châu Đức-BRVT)" → "Châu Đức".
const tagLabel = (tag: string) => {
  const clean = tag.replace(/-(BD|BRVT)$/i, "").replace(/^(H\.|TP\s+)/i, "").trim();
  const q = /^Q(\d+)$/i.exec(clean);
  return q ? `Quận ${q[1]}` : clean;
};
const tagsOf = (w: WardAgencies) => (w.MergedFrom ?? []).flatMap((m) => [...m.matchAll(/\(([^)]*)\)/g)].map((x) => tagLabel(x[1])));

function unique(items: Agency[]) {
  const seen = new Set<string>();
  return items.filter((a) => {
    const k = fold(`${a.name}|${a.address}`);
    return !seen.has(k) && (seen.add(k), true);
  });
}

export function answerAgency(text: string, type: string, wards: WardAgencies[]) {
  const t = fold(text).replace(/(?<![a-z])q\.?\s*(\d{1,2})(?!\d)/g, "quan $1");
  const ofType = (w: WardAgencies) => w.Agencies?.[type] ?? [];
  const what = type.replace(/ phường$/, "").toLowerCase(); // tránh "ủy ban nhân dân phường phường X"
  const reply = (where: string, list: Agency[]) =>
    list.length
      ? `Dạ Sếp, ${what} ${where}:\n${list
          .slice(0, 5)
          .map((a) => `• ${a.name}: ${a.address}`)
          .join("\n")}\n(Theo dữ liệu Cơ quan hành chính trong Tra cứu phường.)`
      : `Dạ em chưa có địa chỉ ${what} ${where} trong dữ liệu ạ.`;

  // Phường (tên mới sau sáp nhập) nếu câu có chữ "phường".
  const wardKey = /(?<![a-z])(?:phuong|p\.)\s*([a-z0-9][a-z0-9 ]*)/.exec(t)?.[1];
  if (wardKey) {
    const ward = [...wards]
      .sort((a, b) => b.WardName.length - a.WardName.length)
      .find((w) => bound(fold(w.WardName)).test(wardKey));
    if (ward) return reply(`phường ${ward.WardName}`, unique(ofType(ward)));
  }

  // Quận cũ: ưu tiên cơ quan mang đúng tên quận ("Chi nhánh VPĐK Đất đai Quận 10"), không có thì gom từ các phường thuộc quận đó.
  const labels = [...new Set(wards.flatMap(tagsOf))].filter((l) => l && bound(fold(l)).test(t)).sort((a, b) => b.length - a.length);
  if (labels.length) {
    const label = labels[0];
    const all = unique(wards.filter((w) => tagsOf(w).includes(label)).flatMap(ofType));
    const named = all.filter((a) => bound(fold(label)).test(fold(a.name)));
    return reply(label.startsWith("Quận") ? label : `khu vực ${label}`, named.length ? named : all);
  }

  return `Dạ Sếp hỏi ${what} ở quận hoặc phường nào ạ? Ví dụ: "văn phòng đất đai quận 10".`;
}
