import { NextRequest, NextResponse } from "next/server";

import { EBrandSlot } from "@/services/api/bannerSlots";

const API = `${process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL}/Ws/Banner`;

export const dynamic = "force-dynamic";

// Không đặt dưới /api: nginx trên máy chủ chuyển /api/* sang API .NET, trừ vài đường dẫn khai báo sẵn.

// Logo và ảnh đăng nhập đổi được ở admin > Cài đặt ảnh. Chưa đổi hoặc API lỗi thì dùng tệp gốc trong public/.
const BRAND: Record<string, { slot: number; fallback: string }> = {
  "login-hero": { slot: EBrandSlot.AdminLoginHero, fallback: "/assets/figma-auth/login-city.jpg" },
  "login-logo-white": { slot: EBrandSlot.AdminLoginLogoWhite, fallback: "/assets/figma-auth/logo-white.png" },
  "login-logo": { slot: EBrandSlot.AdminLogoWide, fallback: "/logo_with_slogan.jpg" },
  "register-logo": { slot: EBrandSlot.AdminLogoWide, fallback: "/assets/figma-auth/logo.png" },
  "menu-logo": { slot: EBrandSlot.AdminLogoWide, fallback: "/logo/logo-w-slogan.jpg" },
  logo: { slot: EBrandSlot.AdminLogo, fallback: "/logo.png" },
  "news-logo": { slot: EBrandSlot.AdminLogo, fallback: "/assets/admin/sidebar-logo.png" },
};

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const CACHE = "public, max-age=60";

export async function GET(req: NextRequest, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const brand = Object.hasOwn(BRAND, name) ? BRAND[name] : undefined;
  if (!brand) return new NextResponse(null, { status: 404 });

  // Location tương đối: origin nội bộ của Next sau reverse proxy khác origin người dùng thấy.
  const original = () => new NextResponse(null, { status: 307, headers: { location: brand.fallback, "cache-control": CACHE } });
  try {
    const list = await fetch(`${API}?slot=${brand.slot}`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) });
    const url: string | undefined = list.ok ? (await list.json())?.data?.[0]?.ImageUrl : undefined;
    if (!url) return original();

    // Mỗi lần đổi ảnh là một địa chỉ blob mới nên dùng luôn làm etag.
    const etag = `"${url.split("/").pop()}"`;
    if (req.headers.get("if-none-match") === etag) return new NextResponse(null, { status: 304, headers: { etag, "cache-control": CACHE } });

    // Trả thẳng nội dung thay vì chuyển hướng: mã QR vẽ logo lên canvas, ảnh khác origin sẽ chặn nút tải xuống.
    const image = await fetch(url, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10000) });
    const type = image.headers.get("content-type") ?? "";
    if (!image.ok || !IMAGE_TYPES.includes(type)) return original();
    return new NextResponse(image.body, {
      headers: { "content-type": type, "x-content-type-options": "nosniff", etag, "cache-control": CACHE },
    });
  } catch {
    return original();
  }
}
