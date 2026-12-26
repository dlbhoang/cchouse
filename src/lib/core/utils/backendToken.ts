import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { authConfig } from "@/services/auth/auth.config";

// Giống proxy: token backend chỉ nằm trong cookie session đã mã hoá.
export async function backendToken(req: NextRequest): Promise<string | undefined> {
  const secureCookie = req.cookies.getAll().some((c) => c.name.startsWith("__Secure-authjs.session-token"));
  const jwt = await getToken({ req, secret: authConfig.secret!, secureCookie });
  return jwt?.token as string | undefined;
}
