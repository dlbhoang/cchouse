import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { authConfig } from "@/services/auth/auth.config";
import { adminUiQaEnabled, getAdminUiFixture } from "@/lib/dev/admin-ui-fixtures";
import { clientIpHeaders } from "@/lib/core/utils/clientIp";
import { isRequestOrigin } from "@/lib/core/utils/requestOrigin";
import { promisify } from "node:util";
import { constants, gzip } from "node:zlib";

const gzipAsync = promisify(gzip);

export const dynamic = "force-dynamic";

// API_INTERNAL_URL (vd http://127.0.0.1:5224/api): gọi thẳng API trên cùng máy. Khi đi vòng qua domain
// công khai, API thấy IP của VPS thay vì người dùng và rate limit theo IP gộp mọi người làm một.
const API_BASE_URL = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL;

// Chỉ chuyển tiếp các header thật sự cần thiết (allowlist) để tránh lọt
// x-forwarded-*, cookie, origin... từ client xuống backend.
const FORWARDED_REQUEST_HEADERS = new Set([
  "content-type",
  "accept",
  "accept-language",
]);

const MAX_BODY_BYTES = 50 * 1024 * 1024; // 50MB
// Chưa đăng nhập: /AdminAuth và upload ảnh/PDF của trang onboarding. Bằng giới hạn
// RequestSizeLimit 8 MiB của backend Utils/Upload, để người lạ không đẩy được file lớn vào RAM.
const MAX_ANON_BODY_BYTES = 8 * 1024 * 1024;
const UPSTREAM_TIMEOUT_MS = 5 * 60 * 1000; // đủ cho upload video
// Next không tự nén phản hồi của route handler; danh sách phường/sáp nhập lên tới vài MB JSON.
const COMPRESS_MIN_BYTES = 1024;

// Đếm byte thật khi đọc: content-length có thể thiếu (chunked) hoặc khai sai.
async function readBody(req: NextRequest, limit: number): Promise<Blob | null> {
  const chunks: BlobPart[] = [];
  let size = 0;
  const reader = req.body?.getReader();
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value as BlobPart);
  }
  return new Blob(chunks);
}

function safePath(segments: string[] | undefined): string | null {
  if (!segments || segments.length === 0) return null;
  for (const raw of segments) {
    let seg: string;
    try {
      seg = decodeURIComponent(raw);
    } catch {
      return null;
    }
    if (
      !seg ||
      seg === "." ||
      seg === ".." ||
      seg.includes("/") ||
      seg.includes("\\") ||
      seg.includes("\0")
    ) {
      return null;
    }
  }
  return segments.map(encodeURIComponent).join("/");
}

// The backend token is only in the encrypted session cookie, never in the session sent to the browser.
async function backendToken(req: NextRequest): Promise<string | undefined> {
  const secureCookie = req.cookies.getAll().some((c) => c.name.startsWith("__Secure-authjs.session-token"));
  const jwt = await getToken({ req, secret: authConfig.secret!, secureCookie });
  return jwt?.token as string | undefined;
}

async function proxy(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { message: "Thiếu cấu hình NEXT_PUBLIC_API_URL trên server" },
      { status: 500 }
    );
  }

  const { path } = await params;
  const targetPath = safePath(path);
  if (!targetPath) {
    return NextResponse.json({ message: "Đường dẫn không hợp lệ" }, { status: 400 });
  }
  const targetUrl = `${API_BASE_URL.replace(/\/$/, "")}/${targetPath}${req.nextUrl.search}`;

  // Chặn CSRF: request ghi từ site khác mang cookie phiên nhưng Origin lạ.
  const origin = req.headers.get("origin");
  if (!["GET", "HEAD"].includes(req.method) && origin && !isRequestOrigin(req, origin)) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const token = await backendToken(req);

  if (adminUiQaEnabled(process.env)) {
    if (!token) {
      return NextResponse.json({ message: "Cần đăng nhập để kiểm tra UI" }, { status: 401 });
    }
    if (!["GET", "HEAD"].includes(req.method)) {
      return NextResponse.json({ message: "Chế độ UI QA chỉ dùng dữ liệu mẫu, không lưu vào backend" }, { status: 405 });
    }
    const fixture = getAdminUiFixture(targetPath, req.nextUrl.searchParams);
    return NextResponse.json(fixture ?? { data: [], totalRow: 0, message: "Dữ liệu mẫu", status: 200 }, {
      headers: { "X-Admin-UI-Fixture": "1", "Cache-Control": "no-store" },
    });
  }

  const forwardHeaders = new Headers();
  req.headers.forEach((value, key) => {
    if (FORWARDED_REQUEST_HEADERS.has(key.toLowerCase())) {
      forwardHeaders.set(key, value);
    }
  });
  for (const [key, value] of Object.entries(clientIpHeaders(req.headers))) {
    forwardHeaders.set(key, value);
  }
  if (!forwardHeaders.has("content-type")) {
    forwardHeaders.set("content-type", "application/json");
  }
  if (token) {
    forwardHeaders.set("Authorization", `Bearer ${token}`);
  }

  const init: RequestInit = {
    method: req.method,
    headers: forwardHeaders,
    cache: "no-store",
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  };

  if (!["GET", "HEAD"].includes(req.method)) {
    const limit = token ? MAX_BODY_BYTES : MAX_ANON_BODY_BYTES;
    const declaredLength = Number(req.headers.get("content-length") ?? 0);
    const body = declaredLength > limit ? null : await readBody(req, limit);
    if (!body) {
      return NextResponse.json({ message: "Dữ liệu gửi lên quá lớn" }, { status: 413 });
    }
    if (body.size) init.body = body;
  }

  let upstreamRes: Response;
  let resBody: ArrayBuffer;
  try {
    upstreamRes = await fetch(targetUrl, init);
    resBody = await upstreamRes.arrayBuffer();
  } catch (err) {
    console.error("Proxy fetch error:", err);
    return NextResponse.json(
      { message: "Không thể kết nối tới máy chủ" },
      { status: 502 }
    );
  }

  const contentType = upstreamRes.headers.get("content-type") ?? "application/json";
  // nosniff: trình duyệt không tự đoán HTML từ phản hồi backend.
  const headers: Record<string, string> = { "Content-Type": contentType, "X-Content-Type-Options": "nosniff" };
  // Giữ chính sách backend đặt cho file (vd. giấy tờ private: CSP sandbox, cache private).
  for (const name of ["content-security-policy", "cache-control"]) {
    const value = upstreamRes.headers.get(name);
    if (value) headers[name] = value;
  }
  let body: BodyInit = resBody;
  if (
    resBody.byteLength >= COMPRESS_MIN_BYTES &&
    /json|text/i.test(contentType) &&
    /\bgzip\b/i.test(req.headers.get("accept-encoding") ?? "")
  ) {
    body = new Uint8Array(await gzipAsync(resBody, { level: constants.Z_BEST_SPEED }));
    headers["Content-Encoding"] = "gzip";
    headers.Vary = "Accept-Encoding";
  }

  return new NextResponse(body, {
    status: upstreamRes.status,
    headers,
  });
}

export {
  proxy as GET,
  proxy as POST,
  proxy as PUT,
  proxy as PATCH,
  proxy as DELETE,
};
