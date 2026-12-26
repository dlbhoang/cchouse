import { NextRequest, NextResponse } from "next/server";
import { getDocumentProxy } from "unpdf";
import ruleDocs from "@/data/rule-docs.json";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { ocrPdf } from "@/lib/core/utils/pdfOcr";
import { isRequestOrigin } from "@/lib/core/utils/requestOrigin";
import { buildIndex, type RuleDoc, type RuleIndex, searchRules } from "@/lib/core/utils/ruleSearch";
import { backendToken } from "@/lib/core/utils/backendToken";
import { auth } from "@/services/auth/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const API_BASE_URL = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL;
const RULE_TTL_MS = 5 * 60 * 1000;
const MAX_PDF_BYTES = 20 * 1024 * 1024;

// PDF cố định trong public/rule, trích sẵn bằng scripts/extract-rules.py.
const staticIndex = buildIndex(ruleDocs);
// Nội quy (/admin/rule) do admin upload, link nằm ở config RuleUrl: đọc lúc chạy, giữ 5 phút.
let ruleCache: { at: number; url?: string; index: RuleIndex } | undefined;

async function pdfText(url: string) {
  const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`Tải Nội quy lỗi ${res.status}`);
  if (Number(res.headers.get("content-length")) > MAX_PDF_BYTES) throw new Error("Nội quy quá lớn");
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (bytes.byteLength > MAX_PDF_BYTES) throw new Error("Nội quy quá lớn");
  // Bản sao: PDF.js có thể chiếm (detach) buffer, còn OCR cần dùng lại bytes gốc.
  const pdf = await getDocumentProxy(bytes.slice());
  const pages: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const { items } = await (await pdf.getPage(i)).getTextContent();
    // Giữ xuống dòng để chia đoạn theo mục như văn bản gốc.
    pages.push(items.map((it) => ("str" in it ? it.str + (it.hasEOL ? "\n" : "") : "")).join(""));
  }
  const text = pages.join("\n\n").normalize("NFC").trim();
  // Không có lớp chữ (bản scan): OCR trên server.
  return text.split(/\s+/).length >= 30 ? text : ocrPdf(bytes);
}

let refreshing: Promise<void> | undefined;

// Hết hạn thì trả bản cũ ngay và tải lại ở nền; chỉ lần đầu (chưa có bản nào) mới phải chờ.
async function ruleIndex(token: string | undefined): Promise<RuleIndex> {
  if (!ruleCache || Date.now() - ruleCache.at >= RULE_TTL_MS) {
    refreshing ??= refreshRule(token).finally(() => {
      refreshing = undefined;
    });
    if (!ruleCache) await refreshing;
  }
  return ruleCache?.index ?? staticIndex;
}

async function refreshRule(token: string | undefined) {
  const now = Date.now();
  try {
    const res = await fetch(`${API_BASE_URL}/Utils/Config`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Đọc config lỗi ${res.status}`);
    const url: unknown = (await res.json())?.data?.RuleUrl;
    if (ruleCache && url === ruleCache.url) {
      ruleCache.at = now;
      return;
    }
    const docs: RuleDoc[] = [...ruleDocs];
    if (typeof url === "string" && url.startsWith("https://")) {
      const text = await pdfText(url);
      if (text) docs.unshift({ title: AppRoutes.rule.name, url: AppRoutes.rule.url, text });
      else console.warn("rule-chat: không đọc được chữ trong Nội quy, bỏ qua");
    }
    ruleCache = { at: now, url: typeof url === "string" ? url : undefined, index: buildIndex(docs) };
  } catch (error) {
    // Lỗi mạng/backend: dùng tạm bản trước (hoặc chỉ PDF cố định), thử lại sau 30 giây.
    console.error("rule-chat", error);
    ruleCache = {
      at: now - RULE_TTL_MS + 30_000,
      url: ruleCache?.url,
      index: ruleCache?.index ?? staticIndex,
    };
  }
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user)
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const origin = request.headers.get("origin");
  if (origin && !isRequestOrigin(request, origin))
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });

  const body = (await request.json().catch(() => null)) as { q?: unknown } | null;
  const q = typeof body?.q === "string" ? body.q.trim() : "";
  if (!q || q.length > 500)
    return NextResponse.json({ message: "Câu hỏi không hợp lệ" }, { status: 400 });

  const index = await ruleIndex(await backendToken(request));
  return NextResponse.json({
    results: searchRules(index, q).map(({ title, url, text }) => ({ title, url, text })),
  });
}
