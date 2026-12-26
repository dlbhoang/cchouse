import { NextRequest, NextResponse } from "next/server";
import { agencyType, answerAgency, type WardAgencies } from "@/lib/core/utils/agencyChat";
import { backendToken } from "@/lib/core/utils/backendToken";
import {
  CLARIFY,
  FILTER_PROMPT,
  FILTER_SCHEMA,
  findDistrict,
  findPropType,
  fold,
  formatReply,
  GREETING,
  hasFilter,
  isCallOnly,
  localFilter,
  mergeFilters,
  needsLocalFilter,
  parseFilter,
  type PropFilter,
  propQuery,
  type PropRow,
} from "@/lib/core/utils/propChat";
import { isRequestOrigin } from "@/lib/core/utils/requestOrigin";
import { auth } from "@/services/auth/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const API_BASE_URL = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL;
// Có OLLAMA_URL (vd http://localhost:11434) thì dùng AI hiểu câu hỏi; không có thì tách bằng regex, không tốn RAM.
const OLLAMA_URL = process.env.OLLAMA_URL;
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "qwen2.5:7b";
// shortcut: backend chỉ sắp theo ngày cập nhật và chưa lọc phòng ngủ/số lầu, nên những câu đó lấy 200 căn mới nhất rồi sắp/lọc ở đây; nhiều hơn 200 căn khớp thì thêm sortName=PriceVnd, Bedroom, Floors vào PropService.
const POOL = 200;

// Mỗi câu hỏi có thể gọi LLM + API tin: giới hạn mỗi nhân viên 20 câu/phút.
// shortcut: đếm trong RAM của 1 tiến trình Next; chạy nhiều instance thì chuyển sang Redis.
const CHAT_LIMIT = 20;
const askedAt = new Map<string, number[]>();
function chatRateLimited(user: string, now = Date.now()): boolean {
  const recent = (askedAt.get(user) ?? []).filter((t) => now - t < 60_000);
  const limited = recent.length >= CHAT_LIMIT;
  if (!limited) recent.push(now);
  askedAt.set(user, recent);
  return limited;
}

async function extractFilter(messages: string[]): Promise<PropFilter> {
  const res = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      stream: false,
      format: FILTER_SCHEMA,
      options: { temperature: 0 },
      messages: [
        { role: "system", content: FILTER_PROMPT },
        { role: "user", content: messages.map((m, i) => `Tin ${i + 1}: ${m}`).join("\n") },
      ],
    }),
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) throw new Error(`Ollama lỗi ${res.status}`);
  const f = JSON.parse((await res.json()).message.content) as PropFilter;
  return { ...f, code: null, directions: Array.isArray(f.directions) ? f.directions : [] };
}

type Named = { Id: number; Name: string };
const listCache = new Map<string, { at: number; list: unknown[] }>();

// Danh sách quận, loại nhà, cơ quan ít đổi: giữ 10 phút (cơ quan do admin sửa được).
async function cachedList<T = Named>(path: string, token: string | undefined): Promise<T[]> {
  const hit = listCache.get(path);
  if (hit && Date.now() - hit.at < 600_000) return hit.list as T[];
  const list = (await api<{ data?: T[] }>(path, token)).data ?? [];
  listCache.set(path, { at: Date.now(), list });
  return list;
}

// Phường có trùng tên ở nhiều tỉnh/quận: ưu tiên đúng tên, đúng quận, rồi TP.HCM.
async function findWard(name: string, districtId: number | undefined, token: string | undefined) {
  const r = await api<{ data?: (Named & { DistrictId?: number; ProvinceName?: string })[] }>(
    `Ward?Search=${encodeURIComponent(name)}&PageSize=50`,
    token,
  );
  const want = fold(name).replace(/^(phuong|p\.)\s*/, "");
  const score = (w: Named & { DistrictId?: number; ProvinceName?: string }) =>
    (fold(w.Name).replace(/^(phuong|xa|thi tran)\s+/, "") === want ? 4 : 0) +
    (districtId && w.DistrictId === districtId ? 2 : 0) +
    (w.ProvinceName?.includes("Hồ Chí Minh") ? 1 : 0);
  return (r.data ?? []).sort((a, b) => score(b) - score(a))[0];
}

async function api<T>(path: string, token: string | undefined): Promise<T> {
  const res = await fetch(`${API_BASE_URL}/${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`API ${path.split("?")[0]} lỗi ${res.status}`);
  return res.json();
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const origin = request.headers.get("origin");
  if (origin && !isRequestOrigin(request, origin)) return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  if (chatRateLimited(String(session.user.Id ?? session.user.email ?? "unknown")))
    return NextResponse.json({ message: "Sếp hỏi nhanh quá, đợi một phút rồi hỏi tiếp giúp em ạ." }, { status: 429 });

  const body = (await request.json().catch(() => null)) as { q?: unknown; history?: unknown } | null;
  const q = typeof body?.q === "string" ? body.q.trim() : "";
  if (!q || q.length > 500) return NextResponse.json({ message: "Câu hỏi không hợp lệ" }, { status: 400 });
  // Vài câu hỏi trước để hiểu "hướng Đông thôi" là lọc thêm cho câu trước.
  const history = Array.isArray(body?.history)
    ? body.history.filter((h): h is string => typeof h === "string" && h.length <= 500).slice(-4)
    : [];

  if (isCallOnly(q)) return NextResponse.json({ reply: GREETING });

  try {
    // Quyền xem (quận, tầm giá của nhân viên) do backend lọc theo token người hỏi.
    const token = await backendToken(request);
    // Hỏi địa chỉ cơ quan (văn phòng đất đai, công chứng...) thì trả lời từ dữ liệu Cơ quan hành chính, không tìm nhà.
    const agency = agencyType(q);
    if (agency) return NextResponse.json({ reply: answerAgency(q, agency, await cachedList<WardAgencies>("Lookup/ward-agencies", token)) });
    const [districts, propTypes] = await Promise.all([
      cachedList("District?PageSize=5000", token),
      cachedList("PropType?pageSize=200", token),
    ]);
    const messages = [...history, q];
    const filter = OLLAMA_URL
      ? await extractFilter(messages)
      : mergeFilters(messages.map((m) => parseFilter(m, districts, propTypes)));
    if (!hasFilter(filter) && !filter.askCount) return NextResponse.json({ reply: CLARIFY });

    const district = filter.district ? findDistrict(filter.district, districts) : undefined;
    if (filter.district && !district)
      return NextResponse.json({ reply: `Dạ em không tìm thấy khu vực "${filter.district}". Sếp ghi rõ tên quận/huyện giúp em ạ?` });
    const propType = filter.propType ? findPropType(filter.propType, propTypes) : undefined;
    const ward = filter.ward ? await findWard(filter.ward, district?.Id, token) : undefined;
    if (filter.ward && !ward)
      return NextResponse.json({ reply: `Dạ em không tìm thấy phường "${filter.ward}". Sếp ghi rõ tên phường giúp em ạ?` });

    const local = needsLocalFilter(filter);
    const props = await api<{ data?: PropRow[]; totalRow?: number }>(
      `Property/chat?${propQuery(filter, { districtId: district?.Id, wardId: ward?.Id, propTypeId: propType?.Id }, filter.cheapest || local ? POOL : 5)}`,
      token,
    );
    const rows = local ? localFilter(filter, props.data ?? []) : (props.data ?? []);
    const total = local ? rows.length : (props.totalRow ?? rows.length);
    const names = { district: district?.Name, ward: ward?.Name, propType: propType?.Name };
    return NextResponse.json({ reply: formatReply(filter, total, rows, names) });
  } catch (error) {
    console.error("prop-chat", error);
    const ai = error instanceof Error && /Ollama|fetch failed|timeout/i.test(error.message + String(error.cause));
    return NextResponse.json(
      { message: ai ? "Em chưa kết nối được bộ hiểu câu hỏi (Ollama), Sếp thử lại sau ạ." : "Em tra dữ liệu bị lỗi, Sếp thử lại sau ạ." },
      { status: 502 },
    );
  }
}
