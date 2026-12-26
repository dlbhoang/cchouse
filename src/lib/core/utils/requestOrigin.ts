import type { NextRequest } from "next/server";

/** True when the browser's Origin header names this site (host and protocol), so the request is not cross-site. */
export function isRequestOrigin(request: NextRequest, origin: string) {
  try {
    const submitted = new URL(origin);
    const requestHost = request.headers.get("host")?.trim().toLowerCase();
    const forwardedProtocol = request.headers
      .get("x-forwarded-proto")
      ?.split(",")[0]
      ?.trim();
    const requestProtocol =
      forwardedProtocol || request.nextUrl.protocol.replace(/:$/, "");
    return (
      Boolean(requestHost) &&
      submitted.host.toLowerCase() === requestHost &&
      submitted.protocol === `${requestProtocol}:`
    );
  } catch {
    return false;
  }
}
