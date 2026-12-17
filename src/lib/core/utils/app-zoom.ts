/**
 * Mức zoom của cả app (globals.css: 0.9 trên màn 1024–1599px, còn lại 1).
 * getBoundingClientRect/clientX/innerHeight trả số theo màn hình, còn style px bị zoom thêm lần nữa:
 * chia cho appZoom() trước khi gán vào style.
 */
export const appZoom = () =>
  typeof window === "undefined" ? 1 : Number.parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
