import { createHmac, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { appConst } from "@/lib/core/configs/appConst";
import { isRequestOrigin } from "@/lib/core/utils/requestOrigin";
import { auth } from "@/services/auth/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Khớp agent_name và SCENARIOS trong livekit-agent/agent.py.
const AGENT_NAME = "cchouse-caller";
const SCENARIOS = ["nha_cu", "nha_moi", "nha_thue"];

// JWT HS256 của LiveKit: đủ vài dòng nên không thêm livekit-server-sdk.
function lkToken(grants: Record<string, unknown>, identity: string, ttlSec: number) {
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const body = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({
    iss: process.env.LIVEKIT_API_KEY,
    sub: identity,
    nbf: now,
    exp: now + ttlSec,
    ...grants,
  })}`;
  const sig = createHmac("sha256", process.env.LIVEKIT_API_SECRET!).update(body).digest("base64url");
  return `${body}.${sig}`;
}

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: NextRequest) {
  const session = await auth();
  // Mỗi cuộc gọi tốn tiền STT/LLM/TTS: chỉ quản lý được thử.
  if (!session?.user || !appConst.MANAGER_ROLES.includes(session.user.RoleId ?? 0))
    return NextResponse.json({ message: "Không có quyền" }, { status: 403 });
  const origin = request.headers.get("origin");
  if (origin && !isRequestOrigin(request, origin))
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });

  const url = process.env.LIVEKIT_URL;
  if (!url || !process.env.LIVEKIT_API_KEY || !process.env.LIVEKIT_API_SECRET)
    return NextResponse.json({ message: "Server chưa cấu hình LIVEKIT_*" }, { status: 500 });

  const b = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const kichBan = text(b?.kichBan, 20);
  if (!SCENARIOS.includes(kichBan))
    return NextResponse.json({ message: "Kịch bản không hợp lệ" }, { status: 400 });
  const meta = {
    kichBan,
    tenChuNha: text(b?.tenChuNha, 50),
    xungHo: text(b?.xungHo, 20),
    diaChi: text(b?.diaChi, 200),
    coSo: "chua",
  };

  const room = `cchouse-${kichBan}-${randomBytes(4).toString("hex")}`;
  const res = await fetch(`${url.replace(/^ws/, "http")}/twirp/livekit.AgentDispatchService/CreateDispatch`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${lkToken({ video: { room, roomAdmin: true } }, "admin-test", 60)}`,
    },
    body: JSON.stringify({ room, agentName: AGENT_NAME, metadata: JSON.stringify(meta) }),
    signal: AbortSignal.timeout(10_000),
  }).catch((e: Error) => e);
  if (!(res instanceof Response) || !res.ok) {
    console.error("goi-thu-ai dispatch", res instanceof Response ? `${res.status} ${await res.text()}` : res);
    return NextResponse.json({ message: "Không tạo được cuộc gọi trên LiveKit" }, { status: 502 });
  }

  const name = `${meta.xungHo} ${meta.tenChuNha}`.trim() || "Chủ nhà";
  const token = lkToken({ name, video: { room, roomJoin: true } }, `chu-nha-${randomBytes(3).toString("hex")}`, 3600);
  // Trang Meet chạy HTTPS nên mở được micro, còn admin đang chạy HTTP qua IP thì không.
  const meetUrl = `https://meet.livekit.io/custom?liveKitUrl=${encodeURIComponent(url)}&token=${token}`;
  return NextResponse.json({ room, meetUrl });
}
