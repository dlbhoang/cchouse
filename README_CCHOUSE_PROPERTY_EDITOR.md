# C.C.House — UI Thêm / Cập nhật bất động sản

## Phạm vi
- Dự án: `cchouse_admin_website_v2` (Next.js 14 + React + Ant Design).
- Màn hình: mở từ trang **Mua bán/Cho thuê → Thêm mới**; component `PropAddEdit` dùng chung để thêm và sửa BĐS.
- Thay đổi: giao diện nhập liệu sáng, các thẻ phân khu rõ ràng, điều hướng nhanh theo mục, lựa chọn Mua bán/Cho thuê và Chi tiết/Ngắn gọn trực quan, chân trang hành động cố định, responsive.
- Giữ nguyên: trường dữ liệu và validation hiện có, API `propertyApi.add/update`, bản đồ Goong, upload ảnh/video, modal xem trước, ghi chú, lịch sử tệp, cấu trúc payload gửi API.

## File thay đổi
1. `src/lib/components/admin/property/form/propAddEdit/index.tsx` — bố cục UI và điều hướng.
2. `src/lib/components/admin/property/form/propAddEdit/property-editor.css` — phong cách giao diện, responsive.

## Cài đặt patch
1. Sao lưu hai file liên quan (nếu đã có CSS cùng tên, giữ bản sao trước khi giải nén).
2. Mở thư mục gốc frontend: `cchouse_admin_website_v2`.
3. Giải nén `cchouse-property-editor-patch.zip` **trực tiếp vào thư mục gốc frontend**, cho phép ghi đè `index.tsx`. Không giải nén vào thư mục `src`.
4. Chạy:

```bash
npm install
npm run type-check
npm run dev
```

5. Vào `http://localhost:3003/admin/property?TransType=1`, chọn **Thêm mới** và kiểm tra tạo BĐS; `TransType=2` cho mục Cho thuê.
6. Thử chuyển chế độ Ngắn gọn/Chi tiết, upload ảnh và video, định vị bản đồ, xem trước và gửi bản ghi thử nghiệm trên môi trường dev.

## Trạng thái kiểm tra
- Đạt: parse TSX bằng TypeScript; parse CSS; so sánh hàm xử lý submit với mã gốc, không thay đổi.
- Chưa xác minh: `npm run type-check`, render UI, E2E và API thực tế — vì môi trường kiểm tra chưa có node_modules.
- Link Figma frame `459:27172` không truy xuất trực tiếp được khi triển khai, vì vậy đây là bản làm mới theo bố cục và phong cách hiện có trong nguồn C.C.House, **không được coi là đối chiếu pixel-perfect với Figma**. Để căn chính xác theo frame, cần cấp quyền đọc Figma hoặc gửi ảnh frame thiết kế.

## Lưu ý an toàn
Gói patch **không chứa .env, secret, node_modules, thư mục .git, hay dữ liệu backend**.
