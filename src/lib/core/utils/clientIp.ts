/**
 * Header chuyển IP người dùng cho backend. Chỉ lấy phần tử CUỐI của X-Forwarded-For:
 * đó là phần do reverse proxy ngay trước Next ghi, các phần trước do client tự gửi được.
 */
export function clientIpHeaders(incoming?: Headers): Record<string, string> {
  const ip = incoming?.get("x-forwarded-for")?.split(",").pop()?.trim();
  // Giữ scheme gốc (https) khi Next gọi thẳng API bằng http nội bộ.
  const proto = incoming?.get("x-forwarded-proto")?.split(",")[0]?.trim();
  return {
    ...(ip ? { "X-Forwarded-For": ip } : {}),
    ...(proto ? { "X-Forwarded-Proto": proto } : {}),
  };
}
