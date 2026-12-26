import DOMPurify from "dompurify";

/**
 * Làm sạch HTML do người dùng/TinyMCE tạo ra trước khi render bằng
 * dangerouslySetInnerHTML. Trên server (không có DOM) trả về chuỗi đã bỏ thẻ.
 */
export function sanitizeHtml(html: string): string {
  if (typeof window === "undefined") {
    return html.replace(/<[^>]*>/g, "");
  }
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["style", "form", "iframe", "object", "embed"],
    FORBID_ATTR: ["style", "srcdoc"],
  });
}
