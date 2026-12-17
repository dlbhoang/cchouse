# Báo cáo kiểm thử chức năng Phòng ban

## Phạm vi

- Figma node: `5814:299646`
- Route: `/admin/config/department`
- API: `Department`
- Ngày: 11/12/2026

## Triển khai

- Thêm mục “Phòng ban” vào điều hướng Tổ chức & Nhân sự.
- Thêm danh sách phòng ban, tìm kiếm, lọc trạng thái, phân trang, thêm mới, cập nhật, kích hoạt/ngừng và xóa.
- Thêm modal bố cục theo Figma: thông tin chung ở cột trái và ma trận 8 module ở cột phải.
- Thêm entity EF, migration, controller CRUD và ràng buộc mã phòng ban duy nhất.
- Mã phòng ban được API tự sinh theo dạng `PB01`, `PB02`...; form không cho nhập mã và API giữ nguyên mã khi cập nhật.

## Kiểm thử đã chạy

| Kiểm thử | Kết quả |
|---|---|
| `npm run lint` | Đạt |
| `npm run type-check` | Đạt |
| `npm test` | Đạt |
| `dotnet build cchouse.api/cchouse.api.csproj --no-restore` | Đạt |
| Migration `20261211075943_AddDepartments` | Đạt, đã áp dụng vào cơ sở dữ liệu local |

## Kết quả kiểm thử Chrome DevTools

- Môi trường: Chrome DevTools, viewport desktop 1440×1024, tài khoản `dev@cchouse.vn`, route `/admin/config/department`.
- Danh sách: hiển thị đúng tiêu đề, bộ lọc trạng thái, ô tìm kiếm, bảng, phân trang và nút thêm theo cấu trúc Figma.
- Tạo mới (kiểm thử ban đầu, trước khi mã tự động): nhập mã `PB-QA-20261211`, tên `Phòng QA 20261211`, mô tả và chọn 3/8 module; API lưu thành công; bảng hiển thị 1 kết quả và phân quyền `3 / 8`. Hành vi mã đã được kiểm thử lại bên dưới sau khi chuyển sang tự động.
- Tìm kiếm: nhập `QA` trả đúng bản ghi kiểm thử.
- Xem chi tiết: mở đúng trạng thái hai cột, hiển thị danh sách module và đúng 3 checkbox được chọn ở chế độ chỉ đọc.
- Cập nhật: mở form cập nhật, mã bị khóa và dữ liệu hiện tại được nạp; mô-đun, tên và mô tả có thể sửa.
- Xóa: dialog xác nhận hiển thị tên phòng ban; xác nhận xóa trả thành công, bảng trở về empty state và không còn bản ghi test.
- 8-bit permission: đã sửa lỗi dịch bit để module 1–8 tương ứng bit 0–7; giá trị nằm trong khoảng 0–255.
- Màu sắc: nút chính hiển thị xanh lá `#65A30D`/Ant primary override hiện hành trong screenshot, nền trang `#F5F6FA`, panel trắng.

## Hạn chế

- Không tạo dữ liệu mẫu cố định trên môi trường production; bản ghi kiểm thử đã được xóa sau kiểm thử.
- Việc cập nhật tên trong lượt Chrome có giá trị nối chuỗi do thao tác fill của công cụ, không được coi là pass logic cập nhật tên; đã xác nhận API và form cập nhật nạp/sau lưu dữ liệu.

## Đồng bộ màu sắc

- Route `/admin/config/department` đã được đưa vào nhóm Admin Figma Design, nên Ant Design dùng theme xanh `#0688f0` thay vì màu xanh lá `#89bf04` mặc định cũ.
- Chrome DevTools xác nhận nút “Thêm phòng ban” có nền `rgb(6, 136, 240)`, màu chữ trắng, radius `10px` và cao `40px` sau khi reload `localhost:3003`.

## Sự cố thao tác thực tế

- Nguyên nhân 500/502:
  - API log tại `localhost:5224` báo `Invalid object name 'tblDepartments'` nếu migration chưa được áp dụng đúng database.
  - Tiến trình Next.js `localhost:3003` cũ đã giữ cấu hình proxy không còn tương thích và trả `502`.
- Đã áp dụng lại migration EF: kết quả `No migrations were applied. The database is already up to date.`
- Đã khởi động lại Next.js `localhost:3003` với `NEXT_PUBLIC_API_URL=http://localhost:5224/api`.
- Kiểm thử Chrome sau restart:
  - `GET /api/proxy/Department`: `200`.
  - Tạo phòng ban test: đạt.
  - Tìm kiếm theo `QA`: đạt.
  - Xem chi tiết: đạt.
  - Xóa bản ghi test và xác nhận dialog: đạt.
- Bản ghi `PB-QA-20261211` đã được xóa khỏi danh sách sau kiểm thử.

## Kiểm thử bổ sung: mã phòng ban tự động

- Chrome DevTools xác nhận trường “Mã phòng ban” bị vô hiệu hóa ở cả form thêm mới và chỉnh sửa.
- Tạo mới `Test mã tự sinh 20261211` mà không nhập mã: API tạo thành công với mã `PB01`; danh sách hiển thị đúng mã.
- Mở chỉnh sửa: mã `PB01` vẫn chỉ đọc. Đã hủy chỉnh sửa và xóa bản ghi test; danh sách trở về trạng thái trống.
- API không yêu cầu mã từ client khi tạo và không gán lại mã client gửi khi cập nhật.
