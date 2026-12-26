import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Chỉ cho phép đúng host/đường dẫn ảnh đã khai ở next.config (tránh SSRF).
const ALLOWED_HOST = 'batdongsan.blob.core.windows.net';
const ALLOWED_PREFIX = '/cchouse/';

const IMAGE_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  // Tài liệu: trang Văn bản đọc file để đếm số trang (blob storage không bật CORS).
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

// Ảnh cũ trên blob lưu là application/octet-stream: suy ra kiểu ảnh từ đuôi file.
const imageContentType = (type: string, pathname: string) => {
  // Chỉ nhận kiểu ảnh raster đã biết: SVG chạy được script trên origin admin.
  const mime = type.split(';')[0].trim().toLowerCase();
  if (Object.values(IMAGE_TYPES).includes(mime)) return mime;
  if (
    mime &&
    mime !== 'application/octet-stream' &&
    mime !== 'binary/octet-stream'
  )
    return null;
  return IMAGE_TYPES[pathname.split('.').pop()?.toLowerCase() ?? ''] ?? null;
};

// Hộp cắt ảnh cần vẽ ảnh lên canvas nên phải tải ảnh cùng origin; blob storage không bật CORS.
export async function GET(req: NextRequest) {
  let target: URL;
  try {
    target = new URL(req.nextUrl.searchParams.get('url') ?? '');
  } catch {
    return NextResponse.json({ message: 'URL không hợp lệ' }, { status: 400 });
  }
  if (
    target.protocol !== 'https:' ||
    target.hostname !== ALLOWED_HOST ||
    target.port !== '' ||
    !target.pathname.startsWith(ALLOWED_PREFIX)
  ) {
    return NextResponse.json(
      { message: 'URL không được phép' },
      { status: 400 }
    );
  }

  const upstream = await fetch(target, { redirect: 'error' }).catch(() => null);
  const type = imageContentType(
    upstream?.headers.get('content-type') ?? '',
    target.pathname
  );
  if (!upstream?.ok || !type) {
    return NextResponse.json(
      { message: 'Không tải được ảnh' },
      { status: 502 }
    );
  }

  return new NextResponse(upstream.body, {
    headers: {
      'content-type': type,
      'cache-control': 'private, max-age=3600',
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'; sandbox",
    },
  });
}
