// Giấy tờ nhân viên nằm ở container blob private: trình duyệt không đọc thẳng được, nên xem qua API
// (có kiểm tra quyền). Dữ liệu vẫn lưu URL gốc; chỉ đổi lúc hiển thị.
// shortcut: nhận diện bằng hậu tố "-private" của tên container (mặc định ở backend); sửa nếu đặt Azure:PrivateContainerName khác.
const PRIVATE_BLOB = /^https:\/\/[^/]+\.blob\.core\.windows\.net\/[^/?#]+-private\//i;

export const viewUrl = <T extends string | undefined>(url: T): T =>
  (url && PRIVATE_BLOB.test(url) ? `/api/proxy/Images/Private?url=${encodeURIComponent(url)}` : url) as T;
