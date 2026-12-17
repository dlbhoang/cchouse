# Đối chiếu lại Figma ↔ UI và thử E2E (13/12/2026)

- File Figma `210ENIOGEJaZnz6be1e2Az`, 209 frame desktop 1440px (danh sách frame trong `FIGMA_AUDIT_REPORT.md`).
- Bản build production, port 3003, backend `localhost:5224`, trình duyệt rộng 1440.
- Chỉ kiểm, không sửa code. Khác nhau do dữ liệu không tính là lệch.
- Trạng thái: **Khớp** / **Lệch** / **Đã sửa** / **Đã sửa, chưa kiểm** / **Sửa một phần** / **Chấp nhận khác Figma** / **Lệch theo code** (khác Figma do hành vi của code) / **Không so được** / **Chưa làm**.

## Tiến độ

| Đợt | Nội dung | Trạng thái |
|---|---|---|
| 1 | Danh sách BĐS, bộ lọc, popup | Xong: 21 frame (11 khớp, 7 lệch, 1 lệch theo code, 2 không so được) |
| 2 | Chi tiết, thêm/sửa BĐS, so sánh, bản đồ | Xong: 24 frame (2 khớp, 15 lệch, 5 không so được, 2 chưa làm) |
| 3 | Khách hàng, tin tức, văn bản | Xong: 26 frame (3 khớp, 11 lệch, 1 lệch theo code, 11 không so được) |
| 4 | Nhân sự, chi nhánh, nghỉ phép | Xong: 47 frame (7 khớp, 19 lệch, 18 không so được, 3 chưa làm) |
| 5 | Thông báo | Xong: 35 frame (4 khớp, 7 lệch, 16 không so được, 8 chưa làm) |
| 6 | Tra cứu, khu vực, địa giới, cơ quan | Xong: 40 frame (12 khớp, 24 lệch, 1 lệch theo code, 2 không so được, 1 chưa làm) |
| 7 | Đăng nhập, đăng ký, onboarding | Xong: 16 frame (13 lệch, 3 lệch theo code) |
| **Tổng** | **209 frame** | 39 khớp, 96 lệch, 6 lệch theo code, 54 không so được, 14 chưa làm |

## Đợt 1: danh sách BĐS, bộ lọc, popup (`/admin/property`)

| Frame | Nội dung | Kết quả | Sai lệch / ghi chú |
|---|---|---|---|
| 257:117194 | Danh sách Trạng thái | Chấp nhận khác Figma | Figma: …Tạm ngưng, Chờ xóa, Xác minh, Không bán, không thanh cuộn. UI: …Tạm ngưng, **Chưa xác minh**, Không bán, **Chờ xoá** (khác thứ tự, khác chữ), có thanh cuộn, ô chọn hiện thêm ✕ và con trỏ — còn: nhãn chọn vẫn là "Chưa xác minh" (đúng nghĩa dữ liệu), ô chọn có ✕ — người dùng quyết định giữ tính năng/nhãn hiện có |
| 255:116087 | Mua bán / Cho thuê | Khớp | |
| 214:55101 | Loại BĐS | Khớp | Thứ tự lựa chọn do backend; "Đất Thương mại, …" bị cắt chữ |
| 214:52439 | Popup Vị trí | Đã sửa | "Mặt tiền / Hẻm" không theo lưới 2 cột (Hẻm x≈281, cột 2 ≈312; khoảng cách ô–chữ ≈24px so với ≈8px ở hàng khác). Tiêu đề "Đặc điểm nhà", Figma "Đặc điểm nổi bật" |
| 214:50640 | Gợi ý tìm kiếm | Khớp | Nội dung trống do thiếu dữ liệu |
| 214:51540 | Popup Khu vực | Khớp | Figma điền sẵn "Hồ Chí Minh", UI để trống |
| 214:55989 | Bộ lọc "Lọc thêm" | Khớp | |
| 214:54206 | Diện tích 1 | Đã sửa | Hai ô Ngang–Dài hiển thị "Từ / Đến", Figma "Ngang từ / Dài đến" |
| 250:85043 | Diện tích 2 | Đã sửa | Cùng nguyên nhân trên |
| 250:86001 | Diện tích 3 | Đã sửa | Cùng nguyên nhân trên |
| 250:86967 | Diện tích 4 | Đã sửa | Cùng nguyên nhân trên |
| 214:53323 | Khoảng giá 1 | Khớp | |
| 242:83910 | Khoảng giá 2 (đã chọn mốc) | Khớp | |
| 432:38340 | Khoảng giá 3 (nhập tay) | Khớp | |
| 881:52164 | Popup sinh nhật | Lệch theo code | Không có thông báo sinh nhật để chạy thử. `birthday-notification-popup.tsx` thêm khối tiêu đề + lời chúc dưới banner; Figma chỉ có banner |
| 979:54316 | Lịch sử BĐS | Khớp | |
| 2301:69424 | Danh sách không có kết quả | Khớp | |
| 2644:141715 | Thêm ghi chú nội bộ | Khớp | Chỉ mở, không lưu |
| 4621:178426 | Lịch sử ghi chú | Khớp footer | Ngày 14/12 người dùng yêu cầu theo Figma: chỉ còn nút "Thêm", bỏ "Sửa ghi chú" và "Xóa ghi chú" |
| 2650:138989 | Lịch sử hình ảnh | Không so được | Khung và tiêu đề khớp; không có ảnh để so nội dung |
| 2659:143247 | Lịch sử video | Không so được | Khung và tiêu đề khớp; không có video |

Ngoài 209 frame:

- Lịch chọn ngày (component `409:30609`): **Lệch**. Ô "Thời gian" ghi "Chọn" (Figma "Từ → Đến"); nút "Đặt lại" dùng biểu tượng kính lúp (Figma: mũi tên tải lại).
- Cột "Kết cấu": Figma là biểu tượng ảnh màu xanh, UI là biểu tượng đồng hồ xám. Cần xác nhận có phải do BĐS không có ảnh.

## Đợt 2: chi tiết, thêm/sửa BĐS, so sánh, bản đồ

Lệch chung của màn chi tiết (trang và modal trên bản đồ, `detail-dialog/index.tsx`): chữ nhãn/giá trị 12px (Figma 14px), tiêu đề mục 13px (16px), tab 12px (14px), cột cố định hẹp; nhãn không có dấu ":"; nút "Chỉnh sửa"/"Đăng tin" không có biểu tượng; thiếu "Tổng DTTT", "Lỗi phong thủy" và hàng kích thước theo công nhận.

| Frame | Nội dung | Kết quả | Sai lệch / ghi chú |
|---|---|---|---|
| 3551:198240 | Chi tiết, Tổng quan (`/admin/property/48966`) | Sửa một phần | Lệch chung; tiêu đề sát mép thanh trên (y≈90, Figma 110); địa chỉ chỉ có địa chỉ cũ, không có địa chỉ mới + "(cũ)" — cỡ chữ 14/16px, nhãn có ":", nút có biểu tượng, tiêu đề xuống 12px; còn: tiêu đề vẫn cao hơn Figma, thiếu địa chỉ mới (dữ liệu), chưa đối chiếu "Lỗi phong thủy" và kích thước công nhận |
| 3555:200343 | Tab Hình ảnh / video | Sửa một phần | "Video (0/1)", Figma tối đa 3; "Chưa có video" 16px, "Chưa có hình ảnh" 12px. Không có ảnh để so lưới ảnh — còn: video tối đa 1 (Figma 3) là giới hạn dữ liệu |
| 3555:200946 | Tab Điện thoại | Đã sửa | Lệch chung về cỡ chữ. Không có SĐT để so bảng BĐS liên quan — cỡ chữ đã nâng theo Lệch chung (không kiểm lại riêng tab này) |
| 3555:202419 | Tab Bản đồ | Đã sửa | Thiếu mũi tên thu gọn mục; "Chưa có vị trí bản đồ" bị ép trong khung hẹp. Không có tọa độ để so bản đồ — còn: mũi tên thu gọn mục — mục Bản đồ thu gọn được, rộng hết khung |
| 3555:203007 | Tab Lịch sử | Đã sửa | Thẻ lịch sử kết thúc ở x≈1010, Figma ≈1357 |
| 3555:203660 | Xem ảnh 1 | Không so được | Không có ảnh |
| 3555:203923 | Xem ảnh 2 | Không so được | Không có ảnh |
| 459:27174 | Thêm mới 1 (`/admin/property/add`) | Sửa một phần | Ô "Độ rộng đường", "Số phòng", "Số toilet" bị ép hẹp, chữ tràn; ô Tên đường, Số nhà không có placeholder; "Chi tiết" bị cắt; thừa "Địa chỉ chính thức"; thiếu "1 chiều" khi chưa chọn vị trí; DTTT/DTCN là ô nhập (Figma ô chọn); "Nhập kết cấu" là nút; "Tình trạng nhà" rớt hàng; dấu * đặt trước nhãn — còn: các điểm khác của form (ô chọn DTTT/DTCN, placeholder, thứ tự); đã nới cột và hiện nhãn ở đợt trước |
| 1962:63676 | Thêm mới 3 | Sửa một phần | Cùng các điểm trên — còn: các điểm khác của form (ô chọn DTTT/DTCN, placeholder, thứ tự); đã nới cột và hiện nhãn ở đợt trước |
| 2458:138134 | Modal xác nhận vị trí | Không so được | Khung 1152px và tiêu đề khớp; chưa có tọa độ |
| 1962:63025 | Modal kiểm tra địa chỉ trùng | Chưa làm | Cần nhập địa chỉ trùng |
| 3450:53259 | Modal "Kiểm tra thông tin" | Chưa làm | Cần điền đủ form |
| 3472:151436 | Modal "Thêm mới thất bại" | Không so được | Chỉ hiện sau khi gửi tạo (không được phép) |
| 2003:98507 | Xác nhận đổi trạng thái | Đã sửa | Tiêu đề VIẾT HOA, không có vạch chân, nằm thấp hơn (y 439, Figma ≈356) — đã hết viết hoa và có vạch chân; còn: popup nằm giữa màn hình, thấp hơn Figma — popup đã đặt cao như Figma, kiểm trên giao diện |
| 2003:98614 | Ghi chú logic đổi trạng thái | Không so được | Không phải màn hình |
| 4897:255247 | Xác nhận "Độc quyền" | Đã sửa | Tiêu đề VIẾT HOA, không có vạch chân, nằm thấp hơn (y 440, Figma ≈356) — như 2003:98507 — như 2003:98507 |
| 1566:72991 | Chọn BĐS để so sánh | Khớp | |
| 1798:81973 | So sánh BĐS (`/admin/property/propCompare`) | Đã sửa | Giá và đơn giá dính liền, "Phường 9Quận 3", biểu tượng "Xem vị trí" rớt dòng (xem E6) |
| 2350:128765 | Bản đồ: chi tiết, Tổng quan | Sửa một phần | Lệch chung; khung modal 1152px khớp — đã nâng cỡ chữ trong CSS dùng chung; chưa mở modal bản đồ để kiểm |
| 2350:130010 | Bản đồ: chi tiết, Hình ảnh | Đã sửa | Modal cao cố định 912px (Figma co theo nội dung); không có ảnh |
| 2350:130778 | Bản đồ: chi tiết, Điện thoại | Đã sửa | Modal cao cố định 912px; lệch chung về chữ |
| 4916:282261 | Bản đồ: chi tiết, Lịch sử | Đã sửa | Modal cao cố định 912px (Figma ≈670px) |
| 4090:195860 | Bản đồ, ẩn danh sách | Khớp | Nền bản đồ khác nhà cung cấp; không có ghim vì thiếu tọa độ |
| 3880:155605 | Bản đồ, danh sách + thẻ ghim | Sửa một phần | Thẻ BĐS sát mép khung danh sách. Không so được popup trên ghim — còn: popup trên ghim chưa so |

Cần xem thêm: thanh trên của `/admin/map` khác các trang khác ("Tin đăng" thay vì "Đăng tin", kiểu nút khác).

## Đợt 3: khách hàng, tin tức, văn bản

| Frame | Nội dung | Kết quả | Sai lệch / ghi chú |
|---|---|---|---|
| 1870:91282 | Quản lý khách hàng (`/admin/customer`) | Sửa một phần | Hàng lọc 2 là "Nhân viên chăm sóc, Khu vực" không nhãn (Figma "Nhận diện khách hàng, Giá (tỷ)" có nhãn); bảng ghi "Khu vực: Quận" (Figma "Phường"); icon ghi chú không xanh; bộ lọc và bảng chung một thẻ — còn: hàng lọc 2 khác trường và không nhãn — hàng lọc 2 có nhãn nổi; còn: khác trường lọc so với Figma, cột "Khu vực", màu icon, bố cục thẻ |
| 1870:91451 | Chỉnh sửa khách hàng | Đã sửa | Thân modal cố định 220px: nhãn hàng đầu bị cắt, phần nhu cầu phải cuộn mới thấy; nút "Lưu" (Figma "Cập nhật") (xem E15, E16) |
| 1870:91656 | Thêm khách hàng | Đã sửa | Nhãn hàng đầu bị cắt do thân modal 220px |
| 1870:90585 | Đăng ký thành viên (`/admin/customer/website`) | Lệch | Các cột bảng khớp. Không có ô chọn "Thành viên"; tab không có số đếm và ghi "Nhân viên công ty" (Figma "Công ty"); thêm nút đổi kiểu xem; chân bảng phân trang khác |
| 1870:90775 | Thông tin thành viên | Lệch | Ảnh bìa trống (không nền xanh, không mã QR); mở sẵn tab "Tin đăng" thay vì "Thông tin cá nhân"; thông tin xếp thẻ 3 cột thay vì danh sách dọc, không có "Chứng chỉ hành nghề"; "Ngày đăng ký" lấy từ ngày duyệt nên tài khoản chưa duyệt không hiện |
| 6071:290455 | Kiểm duyệt thành viên | Lệch | Nút "Duyệt/Từ chối" nằm góc phải thẻ (xanh lá/viền đỏ); Figma đặt ở thanh dưới, đỏ và xanh dương |
| 6072:291924 | Kiểm duyệt thành viên | Lệch | Theo code (chưa mở trên giao diện): hộp xác nhận có ô nhập lý do tự do; Figma là hộp "Lý do từ chối" với 3 lựa chọn |
| 1870:91914 | Thành viên: tin đang hiển thị | Lệch | Danh sách hiện tin không thuộc thành viên (E39, đã sửa); ô đếm đều 0; ô "Khu vực" vỡ giao diện; nhãn lọc không nổi; cột "Người ra tin" (Figma "Liên hệ") |
| 1953:92730 | Thành viên: tin từ chối | Lệch | Có đủ cột "Lý do"; cùng các lệch bộ lọc như 1870:91914 (lỗi lọc theo thành viên E39 đã sửa); không có tin bị từ chối để so dòng |
| 2305:126239 | Quản lý tin đăng | Lệch | Tab "Tin đăng" của Khách hàng chuyển sang `/admin/feed` (menu "Tin đăng"), bộ lọc khác Figma; `/admin/feed/website` trống, cột khác |
| 3114:162985 | Thêm bài viết | Sửa một phần | Hai nút đóng chồng nhau; nhãn ô kiểu placeholder; không có nút "Từ chối" — còn: nhãn kiểu placeholder, không có nút "Từ chối" — nhãn luôn nổi trên viền; còn: nút "Từ chối" (nghiệp vụ) |
| 2420:136702 | Chọn loại tin | Đã sửa | Mục không có nút sửa/xoá; thay bằng ô "Thêm loại tin mới" — đã thêm nút sửa/xoá loại tin; loại đang có bài viết thì nút xoá bị khoá — đã kiểm trên giao diện; chưa thử xoá vì mọi loại tin đều đang có bài viết |
| 2420:136745 | Danh sách tin tức (`/admin/config/news`) | Chấp nhận khác Figma | Cột chức năng là ẩn/hiện + xoá (Figma sửa + xoá) — người dùng quyết định giữ tính năng/nhãn hiện có |
| 5102:157268 | Tin tức trống | Khớp | |
| 2747:161420 | Thêm chủ đề | Đã sửa | Ô "Chủ đề" không có nhãn nổi và placeholder "Nhập" |
| 2747:165270 | Loại tin tức | Khớp | |
| 2787:142639 | Sửa loại tin tại dòng | Khớp | Đã mở, không lưu |
| 2420:137594 | Chi tiết bài viết | Lệch theo code | Không có nút "Chỉnh sửa" vì tin đã duyệt không cho sửa |
| 3111:145530 | Chỉnh sửa bài viết | Không so được | Bài đã duyệt bị chặn sửa; UI là trang riêng (Figma là modal) |
| 4715:187706 | Danh sách văn bản (`/admin/config/document`) | Đã sửa | Phân trang "Trước/Sau" và ô chọn kiểu trình duyệt (Figma nút số trang) |
| 4715:189187 | Xem văn bản | Lệch | Không có cột ảnh thu nhỏ và số trang. Nội dung không xem được (dữ liệu mẫu, xem E17) — cần thư viện dựng PDF để có ảnh thu nhỏ và số trang; chưa làm |
| 4715:187992 | Thêm văn bản (đang tải tệp) | Không so được | Tài khoản không có quyền thêm |
| 4715:188828 | Thêm văn bản | Không so được | Tài khoản không có quyền thêm |
| 4715:188410 | Cập nhật văn bản | Không so được | Tài khoản không có quyền sửa |
| 4715:189579 | Duyệt văn bản | Không so được | Tài khoản không có quyền duyệt |
| 4715:189965 | Văn bản bị từ chối | Không so được | Chưa mở được trạng thái này |

## Đợt 4: nhân sự, chi nhánh, nghỉ phép

| Frame | Nội dung | Kết quả | Sai lệch / ghi chú |
|---|---|---|---|
| 2814:143021 | Danh sách nhân sự (`/admin/userAdmin`) | Đã sửa | Bộ lọc không có nhãn, ô tìm kiếm chỉ có icon (Figma nút "Tìm kiếm"), thứ tự ô khác, "Phòng ban" bị khoá — "Phòng ban" vẫn khoá vì API chưa có dữ liệu |
| 2814:143048 | Danh sách nhân sự (`/admin/userAdmin`) | Đã sửa | Bộ lọc không có nhãn, ô tìm kiếm chỉ có icon (Figma nút "Tìm kiếm"), thứ tự ô khác, "Phòng ban" bị khoá — "Phòng ban" vẫn khoá vì API chưa có dữ liệu |
| 2814:143075 | Hồ sơ nhân viên (`/admin/userAdmin/{id}`) | Không so được | Trang trắng vì API chi tiết không trả về (E20) |
| 2814:143581 | Hồ sơ nhân viên (`/admin/userAdmin/{id}`) | Không so được | Trang trắng vì API chi tiết không trả về (E20) |
| 2814:144329 | Hồ sơ nhân viên (`/admin/userAdmin/{id}`) | Không so được | Trang trắng vì API chi tiết không trả về (E20) |
| 2814:144835 | Hồ sơ nhân viên (`/admin/userAdmin/{id}`) | Không so được | Trang trắng vì API chi tiết không trả về (E20) |
| 2814:145334 | Hồ sơ nhân viên (`/admin/userAdmin/{id}`) | Không so được | Trang trắng vì API chi tiết không trả về (E20) |
| 2814:145852 | Hồ sơ nhân viên (`/admin/userAdmin/{id}`) | Không so được | Trang trắng vì API chi tiết không trả về (E20) |
| 2814:146382 | Hồ sơ nhân viên (`/admin/userAdmin/{id}`) | Không so được | Trang trắng vì API chi tiết không trả về (E20) |
| 2814:146954 | Hồ sơ nhân viên (`/admin/userAdmin/{id}`) | Không so được | Trang trắng vì API chi tiết không trả về (E20) |
| 2814:146895 | Chỉnh sửa nhân viên | Không so được | Form mở trống (E20); bố cục khác form thêm mới |
| 2814:147954 | Chi nhánh (`/admin/config/branch`) | Khớp |  |
| 2814:147984 | Thêm / sửa chi nhánh | Đã sửa | Nhãn đè lên placeholder, thân modal bị cắt (E21) |
| 2814:148090 | Thêm / sửa chi nhánh | Đã sửa | Nhãn đè lên placeholder, thân modal bị cắt (E21) |
| 2814:148197 | Thêm nhân viên (`/admin/userAdmin/add`) | Lệch | "Công việc phụ trách", "Lương cơ bản" là ô nhập (Figma ô chọn); thừa "Loại giao dịch"; giới tính không chọn sẵn |
| 2814:148253 | Chọn địa chỉ | Sửa một phần | Địa chỉ là ô nhập thường, không có khung chọn tỉnh/phường/đường — có khung chọn tỉnh/phường/số nhà-đường; Figma là khung thả xuống có công tắc địa chỉ mới, ô Đường và Số nhà riêng |
| 2814:148310 | Chọn lương, công việc | Lệch | Không có danh sách chọn |
| 2814:148368 | Khu vực và khung giá môi giới | Lệch | Không có khối "Môi giới bán / thuê" |
| 2814:148425 | Khu vực và khung giá môi giới | Lệch | Không có khối "Môi giới bán / thuê" |
| 2814:148483 | Form đã điền | Chưa làm | Cần tải ảnh lên |
| 2814:148559 | Thông tin & thao tác | Chấp nhận khác Figma | Nút "Lưu" và radio màu xanh lá (Figma xanh dương); tiêu đề "Thông tin khác & thao tác"; thêm Ghi chú và "Cấp lại mật khẩu" — đã đúng tiêu đề và màu; còn thừa "Ghi chú", "Cấp lại mật khẩu" — người dùng quyết định giữ tính năng/nhãn hiện có |
| 2814:148661 | Thông tin & thao tác | Chấp nhận khác Figma | Nút "Lưu" và radio màu xanh lá (Figma xanh dương); tiêu đề "Thông tin khác & thao tác"; thêm Ghi chú và "Cấp lại mật khẩu" — như 148559 — người dùng quyết định giữ tính năng/nhãn hiện có |
| 2305:120791 | Danh sách nghỉ phép (`/admin/userAdmin/leave-request`) | Đã sửa | Cột Chức vụ bị cắt "Trưởng phò..."; icon đặt lại khác |
| 2305:120792 | Danh sách nghỉ phép (`/admin/userAdmin/leave-request`) | Đã sửa | Cột Chức vụ bị cắt "Trưởng phò..."; icon đặt lại khác |
| 3579:156705 | Danh sách nghỉ phép (`/admin/userAdmin/leave-request`) | Đã sửa | Cột Chức vụ bị cắt "Trưởng phò..."; icon đặt lại khác |
| 3579:156706 | Danh sách nghỉ phép (`/admin/userAdmin/leave-request`) | Đã sửa | Cột Chức vụ bị cắt "Trưởng phò..."; icon đặt lại khác |
| 2305:121009 | Chi tiết đơn đã duyệt | Không so được | Không có đơn đã duyệt |
| 2305:121010 | Chi tiết đơn đã duyệt | Không so được | Không có đơn đã duyệt |
| 3579:156923 | Chi tiết đơn đã duyệt | Không so được | Không có đơn đã duyệt |
| 3579:156924 | Chi tiết đơn đã duyệt | Không so được | Không có đơn đã duyệt |
| 2367:134769 | Chi tiết đơn chờ duyệt | Không so được | Không có đơn chờ duyệt |
| 2367:134770 | Chi tiết đơn chờ duyệt | Không so được | Không có đơn chờ duyệt |
| 3579:162180 | Chi tiết đơn chờ duyệt | Không so được | Không có đơn chờ duyệt |
| 2305:121272 | Chi tiết đơn bị từ chối | Đã sửa | Khung cảnh báo nằm dưới (Figma trên); thiếu dòng Chức vụ; nhãn "Nhân viên" (Figma "Họ và tên"); không có nút "Đóng" |
| 2305:121273 | Chi tiết đơn bị từ chối | Đã sửa | Khung cảnh báo nằm dưới (Figma trên); thiếu dòng Chức vụ; nhãn "Nhân viên" (Figma "Họ và tên"); không có nút "Đóng" |
| 3579:157186 | Chi tiết đơn bị từ chối | Đã sửa | Khung cảnh báo nằm dưới (Figma trên); thiếu dòng Chức vụ; nhãn "Nhân viên" (Figma "Họ và tên"); không có nút "Đóng" |
| 3579:157187 | Chi tiết đơn bị từ chối | Đã sửa | Khung cảnh báo nằm dưới (Figma trên); thiếu dòng Chức vụ; nhãn "Nhân viên" (Figma "Họ và tên"); không có nút "Đóng" |
| 2305:121535 | Tạo đơn nghỉ phép | Khớp | Viền ô ngày khi chọn màu xanh lá |
| 2305:121536 | Tạo đơn nghỉ phép | Khớp | Viền ô ngày khi chọn màu xanh lá |
| 3579:157449 | Tạo đơn nghỉ phép | Khớp | Viền ô ngày khi chọn màu xanh lá |
| 3579:157450 | Tạo đơn nghỉ phép | Khớp | Viền ô ngày khi chọn màu xanh lá |
| 2367:130778 | Tạo đơn đã điền | Chưa làm |  |
| 2367:130780 | Tạo đơn đã điền | Chưa làm |  |
| 3579:157714 | Chỉnh sửa đơn | Khớp | Kiểm với đơn bị từ chối (xem E24) |
| 3579:157715 | Chỉnh sửa đơn | Khớp | Kiểm với đơn bị từ chối (xem E24) |
| 2305:121800 | Chỉnh sửa đơn | Không so được | Figma trả ảnh rỗng hoặc chưa xem được |
| 2305:121801 | Chỉnh sửa đơn | Không so được | Figma trả ảnh rỗng hoặc chưa xem được |

## Đợt 5: thông báo (chuông thông báo, `/admin/config/notifications`)

| Frame | Nội dung | Kết quả | Sai lệch / ghi chú |
|---|---|---|---|
| 2355:129594 | Trung tâm thông báo, Kiểm duyệt | Khớp | Bố cục panel 384px, tab, chip, cỡ chữ khớp. Bấm mục BĐS lỗi (E28) |
| 2355:129674 | Popup BĐS mới chờ duyệt | Không so được | Thông báo gắn với BĐS bấm vào báo lỗi, không mở được popup (E28) |
| 2355:129914 | Popup BĐS đã được duyệt | Không so được | Thông báo gắn với BĐS bấm vào báo lỗi, không mở được popup (E28) |
| 2355:129995 | Popup yêu cầu cập nhật thông tin BĐS | Không so được | Thông báo gắn với BĐS bấm vào báo lỗi, không mở được popup (E28) |
| 2355:130076 | Popup yêu cầu xác minh BĐS | Không so được | Thông báo gắn với BĐS bấm vào báo lỗi, không mở được popup (E28) |
| 2355:130157 | Popup BĐS bị từ chối | Không so được | Thông báo gắn với BĐS bấm vào báo lỗi, không mở được popup (E28) |
| 2355:130237 | Popup BĐS bị gắn cờ vi phạm | Không so được | Thông báo gắn với BĐS bấm vào báo lỗi, không mở được popup (E28) |
| 2355:130317 | Popup yêu cầu chuyển trạng thái | Không so được | Thông báo gắn với BĐS bấm vào báo lỗi, không mở được popup (E28) |
| 2355:130402 | Lý do từ chối (chuyển trạng thái) | Không so được | Thông báo gắn với BĐS bấm vào báo lỗi, không mở được popup (E28) |
| 2355:130546 | Lý do từ chối (BĐS chờ duyệt) | Không so được | Thông báo gắn với BĐS bấm vào báo lỗi, không mở được popup (E28) |
| 2355:131066 | Trung tâm thông báo, Nghỉ phép | Khớp | Panel khớp; dữ liệu chỉ có loại "bị từ chối" |
| 2355:131135 | Popup yêu cầu nghỉ phép mới | Không so được | Không có đơn chờ duyệt trong thông báo |
| 2355:131225 | Popup đơn được phê duyệt | Không so được | Không có dữ liệu |
| 2355:131311 | Popup đơn bị từ chối | Khớp | Khớp. "Chi nhánh/Bộ phận" hiện "Đang tải..." vài giây do API hồ sơ chậm (E20) |
| 2355:131397 | Popup đơn đã hủy | Không so được | Không có dữ liệu |
| 2355:131489 | Trung tâm thông báo, Hoạt động | Khớp | Panel khớp; loại mục theo dữ liệu |
| 2355:131561 | Popup thông báo nghỉ lễ | Đã sửa | Tiêu đề thiếu 🎉 (E27); đoạn tóm tắt bị cắt, in đậm rồi lặp lại nội dung (E26) — đã kiểm trên giao diện |
| 2355:131623 | Popup chúc mừng sinh nhật | Không so được | Không có thông báo sinh nhật |
| 2355:131693 | Trung tâm thông báo, Cảnh báo | Không so được | Mục Cảnh báo không có dữ liệu |
| 2355:131765 | Popup kiểm duyệt báo cáo vi phạm | Chưa làm | Không tìm thấy giao diện "Các loại vi phạm / Người báo cáo" trong code |
| 2355:131875 | Popup người dùng bị báo cáo | Chưa làm | Không tìm thấy giao diện xử lý báo cáo trong code |
| 2355:131978 | Popup sự cố hệ thống | Không so được | Không có dữ liệu; code dùng popup chung |
| 2355:132048 | Khách hàng, Tương tác | Chưa làm | UI chỉ hiện "API tương tác và gợi ý chưa được cung cấp" |
| 2355:132116 | Popup người khác lưu BĐS | Chưa làm | Không tìm thấy trong code; chưa có API |
| 2355:132199 | Popup khách hàng đặt lịch hẹn | Chưa làm | Không tìm thấy trong code; chưa có API |
| 2355:132302 | Khách hàng, Gợi ý | Chưa làm | Như 132048 |
| 2355:132370 | Thông báo nổi (toast) | Không so được | Tài khoản không có thông báo chưa đọc nên toast không hiện |
| 2355:132432 | Quản lý thông báo, danh sách | Đã sửa | Nhãn bộ lọc nằm trên ô thay vì nhãn nổi; tách thành hai thẻ. Cột khớp. Trạng thái đều "Chưa có trạng thái" (dữ liệu) — chiều cao nút bộ lọc kiểm qua CSS đã build, chưa đo lại trên trang |
| 2355:132465 | Quản lý thông báo, danh sách | Đã sửa | Như 132432 — như 132432 |
| 2355:132497 | Thêm thông báo | Đã sửa | Nhãn nhóm radio ghi sai "Báo hiểm" (E25); nhãn "Tiêu đề" nằm trên ô — còn: nhãn "Tiêu đề" nằm trên ô — nhãn "Tiêu đề" đã chuyển thành nhãn nổi — đã kiểm trên giao diện |
| 2355:132654 | Thêm thông báo, chọn nhóm (đã điền) | Đã sửa | Như 132497. Chỉ mở danh sách nhóm, không nhập/tải tệp — còn: nhãn "Tiêu đề" nằm trên ô — như 132497 — đã kiểm trên giao diện |
| 2355:132817 | Thêm thông báo, người nhận cụ thể (chưa chọn) | Đã sửa | Figma có nút "Chọn nhân sự trực tiếp"; UI là ô chọn nhiều — nút "Chọn nhân sự trực tiếp" mở hộp chọn (nút liền nét, Figma nét đứt) |
| 2355:132980 | Thêm thông báo, người nhận cụ thể (đã chọn) | Đã sửa | Figma có nút "Thay đổi danh sách người nhận"; UI là ô chọn nhiều — nút "Thay đổi danh sách người nhận"; có thêm danh sách tên đã chọn |
| 2355:133143 | Popup chọn nhân sự nhận tin (trống) | Chưa làm | Không có popup này, UI dùng ô chọn thả xuống |
| 2355:133408 | Popup chọn nhân sự nhận tin (đã chọn) | Chưa làm | Như 133143 |

## Đợt 6: tra cứu, khu vực, địa giới, cơ quan hành chính

| Frame | Nội dung | Kết quả | Sai lệch / ghi chú |
|---|---|---|---|
| 1758:150528 | Tra cứu, chuyển đổi phường/xã (trống) | Đã sửa | Không có nút "Chuyển đổi ngay" (tự chuyển); tiêu đề "Kết quả" thay "Kết quả chuyển đổi" — tiêu đề khi có kết quả nay là "Kết quả chuyển đổi"; vẫn không có nút "Chuyển đổi ngay" — có nút "Chuyển đổi ngay", tiêu đề "Kết quả chuyển đổi" |
| 1758:150553 | Lớp nền của màn trên | Đã sửa | Như 150528 — như 150528 — như 150528 |
| 1758:150592 | Tra cứu có kết quả (Phường 9, Quận 10) | Sửa một phần | Kết quả đúng phường mới; thiếu dòng "Sáp nhập từ", thiếu nút, tiêu đề lặp "Kết quả" và "Kết quả chuyển đổi" — đã hết lặp tiêu đề; còn thiếu nút "Chuyển đổi ngay", dòng "Sáp nhập từ" không hiện với Phường 9, Quận 10 — có nút "Chuyển đổi ngay"; dòng "Sáp nhập từ" không hiện với Phường 9, Quận 10 (dữ liệu) |
| 1758:150617 | Lớp nền của màn trên | Sửa một phần | Như 150592 — như 150592 — như 150592 |
| 1758:150727 | Tra cứu cơ quan hành chính | Lệch | UI chỉ có 4 ô cơ quan; thiếu công tắc địa chỉ mới, Tỉnh/Quận/Phường và nút "Chuyển đổi ngay". Chưa thử phần kết quả |
| 1758:150752 | Lớp nền của màn trên | Lệch | Như 150727 |
| 3900:182435 | Quản lý khu vực, danh sách | Sửa một phần | Chưa có khu vực nào nên không so dòng dữ liệu; phân trang khác; ô tìm kiếm bị viền kép — còn: phân trang, chưa có dữ liệu để so dòng — dùng phân trang chuẩn; còn: chưa có dữ liệu để so dòng |
| 3900:182461 | Thêm khu vực (trống) | Đã sửa | Nhãn nằm trên ô; nút "Lưu" thay "Lưu thông tin"; thêm dòng phụ dưới công tắc — còn: nhãn nằm trên ô, dòng phụ dưới công tắc; chữ nút chưa kiểm — ba nhãn đã nổi trên viền, đã bỏ dòng phụ dưới công tắc — đã kiểm trên giao diện |
| 3900:182557 | Thêm khu vực, mở danh sách phường | Đã sửa | Figma có ô "Tìm theo tên Phường" trong danh sách; UI gõ trực tiếp vào ô chọn — có ô "Tìm theo tên Phường" trong danh sách |
| 3900:182656 | Thêm khu vực, đã chọn phường | Lệch | Thẻ chỉ hiện tên, không kèm danh sách phường cũ |
| 4918:284415 | Thêm địa giới mới, bước 1 | Khớp | Khớp |
| 4918:284431 | Thêm địa giới mới, bước 2 | Khớp | Khớp |
| 4918:284504 | Thêm địa giới mới, bước 3 | Khớp | Khớp |
| 4837:185346 | Chỉnh sửa phường | Đã sửa | "Thuộc Quận/Huyện cũ" để trống thay vì điền sẵn (E31) |
| 4892:213688 | Lỗi ràng buộc khi xóa | Lệch theo code | Lời giải thích ngắn hơn Figma; hộp này hiện cho mọi loại lỗi (E30) |
| 5390:277069 | Xác nhận xóa đường | Chưa làm | Bấm thùng rác là xóa ngay, không hỏi (E30) |
| 5390:277760 | Thông báo đã xóa | Đã sửa, chưa kiểm | Toast nền tối, giữa trên, "Đã xóa Lê Duẩn"; Figma nền trắng góc phải, "Xoá đường Lê Duẩn thành công!" (xem với lệnh xóa bị chặn) |
| 4854:208545 | Trạng thái trống | Khớp | Khối "Chưa có thông tin hiển thị" khớp (thấy qua ô tìm kiếm cột). Cột Đường không trống theo (E34) |
| 5031:360210 | Thêm đường, địa chỉ mới | Chấp nhận khác Figma | Thêm 2 ô "Nguồn xác minh", "Phân loại tuyến đường"; "Quận/Huyện cũ" để trống — người dùng quyết định giữ tính năng/nhãn hiện có |
| 5031:359450 | Thêm đường, địa chỉ cũ | Chấp nhận khác Figma | Thêm 2 ô "Nguồn xác minh", "Phân loại tuyến đường" — người dùng quyết định giữ tính năng/nhãn hiện có |
| 4854:202968 | Danh sách 3 cột, nút sửa/xóa | Chấp nhận khác Figma | Thêm nút "Đề xuất đường"; phụ đề đường "Chưa phân loại". Chưa so tooltip — người dùng quyết định giữ tính năng/nhãn hiện có |
| 4837:185854 | Gợi ý tìm kiếm tỉnh/thành | Sửa một phần | Gợi ý chỉ là địa chỉ đường, không có tỉnh/phường (E35) — còn: gợi ý tên đường hai dòng và dữ liệu gợi ý |
| 4837:185939 | Đã chọn tỉnh từ gợi ý | Không so được | Không có gợi ý loại tỉnh để chọn (E35) |
| 4837:186004 | Gợi ý tìm kiếm phường/xã | Sửa một phần | "Phường Sài Gòn" không ra gợi ý phường (E35) — còn: gợi ý tên đường hai dòng và dữ liệu gợi ý |
| 4837:186089 | Đã chọn phường từ gợi ý | Không so được | Không có gợi ý loại phường để chọn (E35) |
| 4837:186146 | Gợi ý tìm kiếm tên đường | Sửa một phần | Dạng chuỗi địa chỉ hai dòng; chữ "Thành phố Trung Ương Thành phố ..." lặp (E35) — còn: gợi ý tên đường hai dòng và dữ liệu gợi ý |
| 4837:186233 | Lọc theo đường đã tìm | Khớp | Ba cột lọc còn đúng một dòng mỗi cột |
| 4895:231913 | Thêm địa giới cũ, bước 1 | Khớp | Khớp |
| 4895:231935 | Thêm địa giới cũ, bước 2 | Khớp | Khớp (cùng khối trường) |
| 4895:232008 | Thêm địa giới cũ, bước 3 | Khớp | Khớp (cùng khối trường) |
| 5029:344929 | Thêm địa giới cũ, bước 4 | Khớp | Khớp (cùng khối trường; UI thử với một quận) |
| 5029:345813 | Thêm địa giới cũ, bước 5 | Khớp | Khớp (cùng khối trường; UI thử với một quận) |
| 4895:232178 | Trạng thái trống, địa chỉ cũ | Khớp | Khối trống khớp (thấy ở cột Đường) |
| 4968:329858 | Cơ quan hành chính, danh sách | Lệch | Thiếu dòng "Cập nhật: ngày" trên mỗi thẻ — UI đã có dòng "Cập nhật" nhưng chỉ hiện khi dữ liệu có ngày; dữ liệu hiện tại không có |
| 4984:331975 | Danh sách trống | Đã sửa | UI: "Chưa có cơ quan hành chính" kèm nút "Thêm mới"; Figma: biểu tượng và "Chưa có thông tin hiển thị" — đã kiểm trên giao diện; vẫn giữ nút "Thêm mới" |
| 4984:333382 | Thêm cơ quan, địa chỉ mới (trống) | Đã sửa | Tỉnh/Thành, Phường/Xã không có dấu * |
| 4984:334482 | Thêm cơ quan, địa chỉ mới (đã điền) | Đã sửa | Như 333382; không điền đủ form khi thử |
| 4984:336375 | Thêm cơ quan, địa chỉ cũ (trống) | Đã sửa | Quận/Huyện tự chọn sẵn "Huyện Côn Đảo" (E33) |
| 4984:336379 | Thêm cơ quan, địa chỉ cũ (đã điền) | Đã sửa | Như 336375; không điền đủ form khi thử |
| 4984:335757 | Xác nhận xóa cơ quan | Khớp | Khớp (không bấm "Xóa") |

## Đợt 7: đăng nhập, đăng ký, quên mật khẩu, onboarding

| Frame | Nội dung | Kết quả | Sai lệch / ghi chú |
|---|---|---|---|
| 3952:173527 | Đăng nhập | Lệch theo code | "Nhớ email đăng nhập" thay "Nhớ mật khẩu"; chữ dưới QR khác. Bố cục khớp |
| 3952:173528 | Đăng nhập (bản thứ hai) | Lệch theo code | Như 173527 |
| 5547:91925 | Đăng nhập kiểu số điện thoại, Facebook | Lệch theo code | Code chỉ đăng nhập bằng email; không dựng bản này |
| 6109:355355 | Đăng nhập, ảnh thành phố | Lệch | UI dùng ảnh laptop, không có ảnh thành phố |
| 6109:355356 | Đăng nhập, ảnh thành phố (bản hai) | Lệch | Như 355355 |
| 5292:230546 | Đăng ký tài khoản | Đã sửa | Nhãn đè lên chữ gợi ý trong mọi ô (E36) |
| 5292:230547 | Đăng ký (bản hai) | Đã sửa | Như 230546 |
| 5598:238163 | Đăng ký (bản ba) | Đã sửa | Như 230546 |
| 3952:174115 | Đăng ký, hộp điều khoản | Đã sửa | Thiếu ô đồng ý ở cuối hộp; tiêu đề dài hơn, khoảng cách rộng hơn |
| 5292:233194 | Quên mật khẩu | Đã sửa | Nút xanh lá thay xanh dương, chữ "Gửi mã xác thực" thay "Tiếp tục"; nhãn nằm trên ô (E37) — còn: nhãn nằm trên ô — nhãn đã nổi trên viền |
| 5292:233195 | Quên mật khẩu (bản hai) | Đã sửa | Như 233194 — còn: nhãn nằm trên ô — như 233194 |
| 5292:235363 | Tạo mật khẩu (đặt lại) | Đã sửa | Tiêu đề, mô tả, chữ nút khác; nút xanh lá (E37). Đến bước này bằng phản hồi giả — kiểm bằng phản hồi giả |
| 5292:235364 | Tạo mật khẩu (bản hai) | Đã sửa | Như 235363 — như 235363 |
| 5294:236598 | Onboarding: thông tin cá nhân | Sửa một phần | Email không có ô chọn đuôi @cchouse.vn và dòng cảnh báo; thêm nút "Thoát"; nhãn nằm trên ô — nhãn nổi, dòng cảnh báo, điện thoại và email rộng cả hàng; còn: không có ô chọn đuôi email, giữ nút "Thoát" |
| 5598:237057 | Onboarding: chứng từ | Đã sửa | Bố cục vỡ, khác hẳn Figma (E38) |
| 5598:237246 | Onboarding: mật khẩu | Đã sửa | Ô nhập hẹp, lệch mép với nút; tiêu đề và chữ nút khác — đã kiểm trên giao diện (chuyển thẳng tới bước 3) |

## Lỗi và điểm cần xem từ E2E

| # | Các bước | Kết quả | Mức độ | Phía |
|---|---|---|---|---|
| E1 | Diện tích: Từ 500, Đến 100 → Áp dụng → Tìm kiếm | Không báo lỗi, ra 0 kết quả, tiêu đề "từ 500m² - 100m²" | Trung bình | Frontend |
| E2 | Vào danh sách (10 hàng/trang) → bấm nút làm mới bộ lọc | Số hàng/trang thành 30 (`usePropertyFilter.ts:14` dùng `baseFilter`, `appConst.ts:53`) | Thấp | Frontend |
| E3 | Mở Lịch sử BĐS của 48966 | Ghi nhận thay đổi giá "100.00 Tỷ → 100 Tỷ" (giá trị không đổi) | Thấp | Chưa rõ |
| E4 | Đọc `birthday-notification-popup.tsx:87` | Còn nhánh riêng cho tên mẫu "le thi mai chi" (ẩn nội dung đè lên banner) | Thấp | Frontend (đọc code) |
| E5 | Chi tiết 48979 → Chỉnh sửa → ô "Trạng thái giao dịch" | Nhãn đè lên giá trị đã chọn, không đọc được | Cao | Frontend |
| E6 | Mở trang So sánh BĐS | Style trong `<style jsx>` không áp vào các ô dựng từ mảng `rows` (`prop-compare/index.tsx`), chữ dính liền (nguyên nhân suy ra từ code) | Trung bình | Frontend |
| E7 | Mở Thêm mới BĐS | "Độ rộng đường", "Số phòng" (84px), "Số toilet" bị ép hẹp, chữ tràn | Trung bình | Frontend |
| E8 | Thêm mới → bấm "Thêm mới" khi để trống | Báo lỗi "'Price' không để trống!" (lộ tên trường tiếng Anh) | Thấp | Frontend |
| E9 | Thêm mới | Ô Tên đường, Số nhà trống hoàn toàn, không có nhãn gợi ý | Trung bình | Frontend |
| E10 | Modal Chỉnh sửa BĐS (cao 1024px) | Chữ và nút ở chân modal bị cắt mép | Thấp | Frontend |
| E11 | Chi tiết 48966 | Chỉ hiện địa chỉ cũ, trong khi danh sách hiện phường mới | Trung bình | Cần xác nhận (dữ liệu hay frontend) |
| E12 | Chi tiết 48966 | Không có "Tổng DTTT" dù danh sách hiện DTTT 100m² | Trung bình | Frontend |
| E13 | Danh sách → bấm "+" (so sánh) | Biểu tượng thành chấm xanh đặc, mất dấu | Thấp | Frontend |
| E14 | Khách hàng → Đăng ký thành viên | `GET /api/proxy/UserWebsiteAdmin` trả 500, bảng hiện "Không tìm thấy dữ liệu" như thể rỗng | Cao | Backend (và frontend không báo lỗi) |
| E15 | Khách hàng → Thêm mới hoặc Chỉnh sửa | Thân modal cao cố định 220px (`customer-management.css:92`), nhãn bị cắt, phần lớn form phải cuộn trong khung nhỏ | Cao | Frontend |
| E16 | Chỉnh sửa khách hàng 274 | "Tỉnh/TP" trống và báo lỗi ngay khi mở, muốn lưu phải chọn lại | Trung bình | Cần xác nhận (dữ liệu hay frontend) |
| E17 | Văn bản | Tệp mẫu trỏ tới w3.org `dummy.pdf`, bị CORS/CSP chặn, lỗi console lặp nhiều lần, khung xem trống | Thấp | Dữ liệu mẫu |
| E18 | Tin tức → Viết bài | Hai nút đóng (X) chồng lên nhau | Thấp | Frontend |
| E19 | Tin tức (breadcrumb "Quản lý nội dung") | Tải trước `/admin/config` trả 404 | Thấp | Frontend |
| E20 | Nhân sự → mở hồ sơ một nhân viên (đã thử id 1231, 1191) | `GET /api/proxy/UserAdmin/{id}` không trả về sau 30 giây (danh sách trả trong 90ms). Trang hồ sơ trắng, form sửa mở trống, không có báo lỗi hay vòng chờ. Ở đợt 5, id 1191 trả 200 sau vài giây: độ chậm không ổn định | Nghiêm trọng | Backend (frontend thiếu trạng thái tải/lỗi) |
| E21 | Chi nhánh → Thêm mới | Nhãn đè lên chữ gợi ý, không đọc được; phần cuối form bị cắt | Cao | Frontend |
| E22 | Nhân sự, cột Phòng ban | Hai tên phòng dính liền, không có dấu phân cách | Thấp | Frontend |
| E23 | Nghỉ phép: tạo đơn và sửa đơn | Thời hạn duyệt ghi "03 (ba) tiếng" khi tạo nhưng "06 (sáu) tiếng" khi sửa | Thấp | Cần xác nhận quy định |
| E24 | Nghỉ phép: sửa đơn đã bị từ chối | Mọi ô bị khoá nhưng nút "Cập nhật" vẫn bật (chưa bấm) | Thấp | Frontend |
| E25 | Quản lý thông báo → Thêm mới | Nhóm chọn người nhận mang nhãn "Báo hiểm *" (`add/index.tsx:548`) | Trung bình | Frontend |
| E26 | Chuông → mở thông báo nghỉ lễ 46632 | Đoạn tóm tắt bị cắt ngang ("C.C.House xin") được in đậm, ngay sau đó lặp lại toàn bộ nội dung | Thấp | Frontend/dữ liệu |
| E27 | Như trên | Tiêu đề từ backend ở dạng Unicode tổ hợp (NFD) nên điều kiện `/nghỉ lễ/i` không khớp, popup thiếu 🎉 | Thấp | Frontend (nên chuẩn hóa NFC) |
| E28 | Chuông → bấm "BẤT ĐỘNG SẢN MỚI" hoặc "Thay đổi thông tin BĐS" | Báo "Không thể mở thông báo hoặc tin đăng"; không đánh dấu đã đọc. 243/250 thông báo mới nhất thuộc loại Property; thử 15 mã thì cả 15 `GET /api/proxy/FeedAdmin/GetByPropId/{id}` trả 400 "Không tìm thấy dữ liệu". Loại Feed (mã 48966) trả `data: null` | Cao | Frontend (mọi thông báo BĐS đều bị đưa vào màn duyệt tin, `top-notification.tsx` hàm `openItem`) + Backend |
| E29 | Đọc code, **chưa tái hiện**: `new-notification-popup.tsx` | Khi tài khoản quyền 1/2 mở app, trình duyệt tự gọi tạo thông báo sinh nhật gửi toàn bộ nhân viên; chống trùng chỉ bằng `localStorage`, nên mỗi trình duyệt/admin sẽ gọi tạo lại (chưa kiểm backend có chặn trùng theo `ReferenceId` không). Tài khoản đang thử có quyền 6 nên không chạy | Cao | Frontend (việc này nên ở backend) |
| E30 | Quản lý địa giới → bấm thùng rác ở Tỉnh, Phường hoặc Đường (chế độ "Sau sáp nhập") | **Gửi lệnh xóa ngay, không hỏi lại** (`address-manager/index.tsx`, `deleteItem`). Đã thử với đường Lê Duẩn: `DELETE /api/proxy/Street/78626` bị chặn trong trình duyệt, đường vẫn còn. Mọi lỗi (kể cả mạng) đều hiện hộp "ràng buộc" | Nghiêm trọng | Frontend |
| E31 | Sửa phường "Phường Sài Gòn" | "Thuộc Quận/Huyện cũ" trống dù phường thuộc Quận 1 cũ | Trung bình | Frontend/Backend (chưa xác định) |
| E32 | Thêm phường: để trống hai dòng rồi "Lưu thông tin" | Báo "Vui lòng thêm Phường/Xã trước khi lưu" dù đã thêm dòng, chỉ chưa nhập | Thấp | Frontend |
| E33 | Thêm cơ quan → "Trước sáp nhập" | Quận/Huyện tự chọn "Huyện Côn Đảo" | Thấp | Frontend |
| E34 | Địa giới: gõ từ không có ở ô tìm của cột Phường/Xã | Cột Phường còn 0 nhưng cột Đường vẫn hiện 49 đường cũ | Thấp | Frontend |
| E35 | Địa giới: ô "Tìm kiếm địa chỉ" | Chỉ gợi ý đường; tên tỉnh, phường không ra gợi ý. Nhãn lặp "Thành phố Trung Ương Thành phố ..." | Trung bình | Frontend + dữ liệu |
| E36 | Đăng nhập → "Đăng ký" | Nhãn nổi che nửa trên chữ gợi ý ở cả 5 ô | Trung bình | Frontend |
| E37 | Quên mật khẩu (cả 3 bước) | Nút xanh lá, không đồng màu với nút đăng nhập | Thấp | Frontend |
| E38 | `/onboarding` → bước "Chứng từ" (1440px) | **Vỡ bố cục:** khung tải tệp đè lên nhãn hàng dưới và hai nút; chữ "tải lênJPG" dính liền | Cao | Frontend |
| E39 | Thông tin thành viên → tab "Tin đăng" (thử với thành viên 227, 62 và mã không tồn tại) | `FeedAdmin?UserId=` không lọc theo thành viên: mọi mã đều trả cùng 3 tin, trong khi ô đếm là 0. Nguyên nhân: `FeedService.GetQueryableNoTracking` không dùng `opts.UserId`; chỉ hàm đếm lọc. **Đã sửa** (thêm điều kiện lọc), kiểm sau khi khởi động lại backend: 227, 62 và mã không tồn tại đều 0 tin, `/admin/feed` không lọc vẫn 6 tin; chưa có thành viên nào có tin để thử chiều ngược | Cao | Backend |

Đã thử và chạy đúng: lọc giá, lọc diện tích, tìm từ khóa không có kết quả, mở/đóng các popup. Không có lỗi/cảnh báo console ở lần kiểm sau khi lọc diện tích.

Đợt 2 chạy đúng: báo lỗi bỏ trống ở form thêm mới, huỷ đổi trạng thái trả về "Đang bán", popup Độc quyền huỷ được, thêm/so sánh 2 BĐS, mở chi tiết bằng bấm đúp trên bản đồ. Không có lỗi console ở các lần đã kiểm.

Dữ liệu: khi thử, mình đã bấm "Lưu giỏ hàng" cho 48966 và 48979 (tưởng là nút so sánh), sau đó bỏ lưu cả hai và tải lại trang để xác nhận giỏ trống. Ngoài ra không lưu gì lên backend (form thêm mới chỉ gửi khi để trống và bị chặn bởi kiểm tra; modal sửa đóng không lưu). Đợt 5: khi mở popup thông báo, lệnh `GET Noti/{id}` (đánh dấu đã đọc) bị chặn ngay trong trình duyệt nên trạng thái đã đọc không đổi; không bấm "Lưu nháp", "Gửi duyệt", "Đọc tất cả". Đợt 6: mọi lệnh ghi (khác GET) bị chặn trong trình duyệt trước khi thử thêm/xóa. Đợt 7: chạy trong phiên trình duyệt riêng, chưa đăng nhập; không gửi đăng nhập, đăng ký hay email đặt lại mật khẩu (bước mã và mật khẩu mới dùng phản hồi giả ngay trong trình duyệt). Phần ghi trên bản ghi test trong kế hoạch chưa thực hiện.

## Sửa lỗi nặng (sau đợt kiểm)

| Lỗi | Đã làm | Kiểm chứng |
|---|---|---|
| E30 | Thêm hộp xác nhận trước khi xóa; hộp "ràng buộc" chỉ hiện khi backend trả 400 | Trình duyệt: Huỷ không gửi lệnh, Xoá gửi 1 lệnh (bị chặn) |
| E20 | **Nguyên nhân:** `GET UserAdmin/{id}` chạy `MigrateUserAccessData`, xóa rồi dựng lại quận/phường được phân quyền của **mọi nhân viên** từ cột chuỗi cũ, rồi lưu. Đã bỏ (backend) | Đã chạy sau khi khởi động lại: hồ sơ 1231, 1191 trả về trong khoảng 150ms (trước >30s), phân quyền khu vực trong danh sách không đổi |
| E28 | Thông báo bất động sản mở trang chi tiết | Trình duyệt: chuyển đúng trang. 12/12 mã thử đầu không còn trong dữ liệu nên trang báo "Không tìm thấy dữ liệu" |
| E14 | Frontend hiện thông báo lỗi thay vì danh sách rỗng | Trình duyệt. **Lỗi 500 ở backend chưa sửa**, cần log |
| E29 | Backend bỏ qua thông báo sinh nhật đã gửi (cùng `ReferenceId`); không còn lỗi khi đọc mã chữ trong danh sách thông báo | Build. Chưa kiểm khi chạy |
| E5, E15, E21, E36, E38 | Sửa CSS | Trình duyệt, 1440px |

**Cần kiểm tra dữ liệu:** đoạn di chuyển dữ liệu ở E20 có trong code từ 05/04/2026 và chạy mỗi lần mở hồ sơ, kể cả trong các lần mình thử. Nhân viên được tạo hoặc sửa bằng code hiện tại không có cột chuỗi cũ nên có thể đã mất khu vực được phân quyền. Qua API danh sách: 204 nhân viên có phân quyền, 22 người không có quận/phường nào, không ai có phường. Chưa xác định được bao nhiêu trong số đó do lỗi này.

**Lỗi 500 (E14):** cấu hình EF đặt `tblUserWebsite.Phone` là bắt buộc, trong khi cột DB cho NULL (tài khoản Google chưa có số) nên đọc gặp `SqlNullValueException`. Đã bỏ `IsRequired()`; chạy câu truy vấn của backend đọc đủ 207 bản ghi, backend build 0 lỗi. Đã kiểm sau khi khởi động lại: API và màn hình tải được 206 thành viên. Có 1 bản ghi giới tính = -571911675 (không gây lỗi đọc, chưa sửa).

Khi danh sách tải được, lộ thêm lỗi trang tràn ngang 48px (cột cuối và nút làm mới không tới được). Đã đặt `min-w-0` cho khung nội dung chung; ở 1440px, trang này và danh sách BĐS, khách hàng, nhân sự, tin đăng, chi nhánh, địa giới không còn tràn.

## Sửa lỗi Trung bình

| Lỗi | Đã làm | Kiểm chứng |
|---|---|---|
| E1 | Báo lỗi và không tìm khi diện tích "Từ" lớn hơn "Đến" | Trình duyệt (danh sách BĐS, desktop) |
| E6 | Style trang So sánh chuyển sang `global` | Trình duyệt, 2 BĐS |
| E7 | Nới cột "Độ rộng đường", "Số phòng", "Số toilet" | Trình duyệt, 1440px |
| E9 | Nhãn Tên đường, Số nhà bị ô nhập vẽ đè (`z-index`) | Trình duyệt, 1440px |
| E11 | Backend: lấy chi tiết đổi sang phường mới giống danh sách | Đã kiểm sau khi khởi động lại: 48966 hiện "Phường Nhiêu Lộc (Phường 9, Quận 3 (cũ))" |
| E12 | Thêm "Tổng DTTT" vào chi tiết | Trình duyệt, 48966 |
| E16 | Tỉnh/TP không được lưu theo khách; suy ra từ quận đã chọn, không bắt buộc khi sửa | Trình duyệt, khách 274 (không lưu) |
| E25 | "Báo hiểm" → "Gửi đến" | Trình duyệt |
| E31 | Hiện tên quận cũ theo bảng sáp nhập, giữ nguyên DistrictId khi lưu | Trình duyệt (không lưu) |
| E35 | Gợi ý thêm tỉnh, phường; bỏ lặp "Thành phố" | Trình duyệt |

**E39 (mới, chưa sửa, mức Cao):** Chi tiết 48966 → Chỉnh sửa: Quận/huyện, Phường/xã, Tên đường, Số nhà (cũ) trống và đều bắt buộc, nên muốn lưu phải nhập lại địa chỉ. Bản ghi có `DistrictId`, `WardId`, `StreetId`, `AddressNumber` nhưng các trường `Old*` là null, trong khi form chỉ đọc `Old*`. Mới kiểm 1 bản ghi.

**E39, đã sửa và đã lưu thử:**
- Form sửa điền các ô "(cũ)" từ địa chỉ đang lưu.
- Ở chế độ địa chỉ cũ, lệnh lưu trước đây thiếu `WardId`, `StreetId`, `AddressNumber` (cả sửa lẫn thêm mới); giờ lấy từ các ô "(cũ)". Đã xem nội dung lệnh PUT (bị chặn trong trình duyệt).
- Ô đường hiện tên cả khi đường không nằm trong danh sách của phường.
- Backend: cho giữ nguyên đường/phường đang lưu khi đường chưa được gắn phường. Build 0 lỗi.
- Lưu thử BĐS 48966 sau khi khởi động lại backend: PUT 200. So trước/sau chỉ đổi 4 trường `Old*`, `UpdatedBy`, `UpdatedDate`; số điện thoại giữ nguyên. Chưa thử thêm mới và đổi địa chỉ.

**Còn tồn (dữ liệu):** 0/3636 đường cũ được gắn với phường cũ (`OldWardId`), trong khi backend (phần chưa commit) bắt buộc khớp. Vì vậy ở chế độ địa chỉ cũ, không chọn được đường mới: không đổi đường được, và không thêm mới được BĐS có địa chỉ chính thức. Cần gắn dữ liệu hoặc đổi luật.

**Nới luật đường cũ theo quận (đã duyệt):** đường cũ chưa gắn phường được liệt kê và chấp nhận theo quận; đường đã gắn phường vẫn phải khớp phường. Ô đường ở trang sửa trên 48966 liệt kê đường của Quận 3 và chọn được đường khác (lệnh lưu bị chặn, chưa lưu). Kiểm luật backend trong `tests/SecurityFixSmoke` đạt. Cần khởi động lại backend. Bộ lọc khu vực dùng cùng ô này, chưa kiểm trên giao diện.

**Lưu thử đổi đường (48966):** đổi Vườn Chuối → Đỗ Thị Lời, PUT 200; đổi về, PUT 200. So với trước khi thử chỉ khác `UpdatedDate`. Lịch sử chỉnh sửa có thêm hai lần lưu. Chưa thử thêm mới BĐS và đường đã gắn phường khác.

## Sửa các màn "Lệch"

Trong 96 dòng "Lệch" (chưa kể 6 dòng "Lệch theo code"): 58 đã sửa (gồm cả các lỗi sửa ở đợt trước), 1 đã sửa trong code nhưng chưa kiểm trên giao diện, 16 sửa một phần, 8 chấp nhận khác Figma, 13 còn lệch. Ngoài 96 dòng này, 5 màn thành viên trước đây "Không so được" đã đối chiếu sau khi API chạy và đều lệch, chưa sửa.

Phần còn lệch cần quyết định hoặc dữ liệu, chưa làm:
- Thiếu nghiệp vụ: khối "Môi giới bán / thuê", danh sách chọn lương/công việc, khung chọn địa chỉ, nút "Chuyển đổi ngay", tra cứu cơ quan theo địa chỉ, chọn nhân sự trực tiếp.
- Code đang nhiều hơn Figma, giữ lại vì bỏ sẽ mất chức năng: "Nguồn xác minh", "Phân loại tuyến đường", "Đề xuất đường", ẩn/hiện tin, "Sửa/Xóa ghi chú", "Cấp lại mật khẩu".
- Khác bố cục lớn chưa dựng lại: bộ lọc khách hàng, chi tiết Tổng quan, trang "Tin đăng", xem văn bản (ảnh thu nhỏ), tra cứu.
- Thiếu tài nguyên: ảnh thành phố ở trang đăng nhập.

Đổi kèm cần biết: các trang `/admin/userAdmin/*` chuyển sang bộ màu xanh dương và font Inter.

## Đợt màu sắc và nhiều cỡ màn hình

**Màu và phông (gốc chung `AntProvider.tsx`, `globals.css`):** nhiều trang còn xanh lá; đã đổi sang xanh #0688f0 và Inter như biến Figma. Nút nguy hiểm và lỗi đổi từ cam sang đỏ #dc3e42.

**Cỡ màn hình:** quét 56 route ở 390, 768, 1024, 1280px (thêm 1440px cho một phần). Đã sửa: thanh trên bị cắt ở 1024px; form thêm BĐS vỡ lưới địa chỉ ở màn hẹp; chân bảng tin đăng tràn ở điện thoại; thanh công cụ phòng ban tràn; đầu trang thành viên tràn tên. Bảng rộng cuộn ngang trong thân bảng.

**Màn thành viên:** nền xanh ở ảnh bìa; mở sẵn "Thông tin cá nhân"; "Ngày đăng ký" lấy ngày tạo; nút Chỉnh sửa về bên phải; thanh Từ chối/Duyệt ở đáy; hộp lý do từ chối có 3 lựa chọn (thêm "Khác" để vẫn nhập tự do). Hộp lý do chưa mở thử trên giao diện. Ô lọc "Khu vực" hết vỡ.

**Chưa làm:** ảnh thành phố ở trang đăng nhập (cần bạn cho phép tải), ảnh thu nhỏ trình xem văn bản (cần thư viện PDF), mã QR ở ảnh bìa thành viên, các khác biệt về nghiệp vụ và dữ liệu trong bảng trên.

### Lượt bổ sung

- Đã gom các màu xanh khác tông (liên kết antd, màu viết cứng, màu rê chuột cũ) về #0688f0 / #0d74ce. Rê chuột nút chính đổi sang #0d74ce (kiểm 1 nút ở trang tin tức).
- Quét 56 route ở 1920px: không tràn ngang.
- Đã sửa: thông tin thành viên xếp dọc; cột "Liên hệ"; mã QR ở ảnh bìa (chứa liên kết hồ sơ, Figma không quy định nội dung); tiêu đề chi tiết BĐS thấp xuống; ô "Chi tiết" hết bị cắt; thẻ danh sách bản đồ có lề. Cột "Liên hệ" chưa thấy với dòng tin thật vì không có dữ liệu.

**Còn khác Figma, cần quyết định hoặc dữ liệu:**

| Việc | Cần gì |
|---|---|
| Ảnh thành phố ở trang đăng nhập (6109:355355/6) | Cho phép tải ảnh từ Figma |
| Ảnh thu nhỏ, số trang trình xem văn bản (4715:189187) | Thêm thư viện PDF và file PDF thật |
| Ô chọn lương, công việc; khối "Môi giới bán/thuê" (2814:*) | Danh mục và trường ở backend |
| Tra cứu cơ quan hành chính theo địa bàn (1758:150727) | Nghiệp vụ và API |
| Danh sách phường cũ trên thẻ khu vực (3900:182656) | Dữ liệu sáp nhập trả từ API |
| Đăng nhập bằng số điện thoại/Facebook, nút "Từ chối" tin tức, đuôi email onboarding, bộ chọn "Thành viên" và số đếm tab | Nghiệp vụ |

- Quét hiệu ứng rê chuột (khoảng 3.100 nút, liên kết, tab ở 1440px): đã thêm hiệu ứng cho ô "Vị trí/Khu vực", ô "Nguồn", tiêu đề mục form BĐS, ảnh tin tức, nút phân trang. Kiểm bằng cách đối chiếu luật CSS, chưa rê thử từng nút.

## So bằng mắt từng trang với khung Figma (1440px)

| Trang | Khung Figma | Kết quả |
|---|---|---|
| Khách hàng | 1870:91282 | Đã sửa: nhãn nhận diện nền nhạt, bảng bỏ viền dọc, nút ghi chú tròn xanh, nút đặt lại viền xám |
| Thành viên đăng ký | 1870:90585 | Đã sửa: nút đặt lại tách riêng, biểu tượng đổi dạng xem căn giữa. Còn thiếu số lượng trên tab (cần API) |
| Nhà bán (danh sách) | 255:116087 | Khớp |
| Chi tiết BĐS | 3551:198240 | Khớp |
| Thêm BĐS | 459:27174 | Khớp (giao diện có thêm ô "Địa chỉ chính thức") |
| Nhân sự | 2814:143021 | Khớp |
| Thêm nhân sự | 2814:148197 | Đã sửa: thẻ form mất lề trong |
| Chi nhánh | 2814:147954 | Đã sửa: nút phân trang có viền (áp dụng cho mọi bảng dùng phân trang chung) |
| Nghỉ phép | 2305:120791 | Khớp (phân trang đã sửa chung) |
| Hợp đồng/văn bản | 4715:187706 | Đã sửa: nhãn trạng thái dùng chấm tròn |
| Tin tức | 2420:136745 | Khớp |
| Bảng thông báo | 2355:129594 | Khớp |
| Tra cứu hành chính | 1758:150528 | Đã sửa: mở tab chuyển đổi phường trước, hai nút nằm cạnh nhau |

Toàn hệ thống: mọi trang dùng chung thanh bên có logo chữ và nhãn "Đăng tin"; nút tra cứu không viền.


### Đợt so tiếp (sau bảng trên)

| Màn | Khung Figma | Kết quả |
|---|---|---|
| Quản lý địa giới | 4854:202968 | Khớp (thừa nút "Đề xuất đường") |
| Cơ quan hành chính | 4968:329858 | Khớp |
| Khu vực | 3900:182435 | Đã sửa: cột "Hành động" bị cắt |
| Bản đồ | 3880:155605 | Đã sửa: nút đặt lại viền xám. Không thấy ghim vì dữ liệu thiếu tọa độ |
| So sánh BĐS | 1798:81973 | Đã sửa: nút bỏ BĐS bị cắt |
| Đăng nhập | 3952:173527, 6109:355355 | Khớp bố cục; ảnh nền khác (Figma có 2 bản), chữ "Nhớ email đăng nhập" giữ theo chức năng |
| Popup thêm khu vực | 3900:182461 | Khớp |
| Popup thêm cơ quan | 4984:333382 | Khớp; đã sửa tràn ở 390px |
| Popup đơn nghỉ phép | 2305:121272 | Đã sửa: nền mờ 80% thành 45% (mọi hộp thoại), nhãn trạng thái dạng nhạt |
| Popup tra cứu | 1758:150528 | Đã sửa: tràn tab và nút ở 390px |

Popup khu vực (214:51540), "Lọc thêm" (214:55989), thêm địa giới (4918:284415): đã đối chiếu ở đợt 209 màn, không so lại.

| Màn | Khung Figma | Kết quả |
|---|---|---|
| Phòng ban: danh sách, thêm, xem, sửa | 5851:315082, 5852:324438, 6087:347879 | Đã sửa lại bố cục theo Figma |
| Chức vụ: danh sách, xem, thêm | 5850:177859, 5958:288402, 6087:137271 | Đã sửa: lệch mép phải, nhãn nổi, huy hiệu xanh, mũi tên dòng con |
| So sánh BĐS, các dòng cuối | 1798:81973 | Khớp |
| Popup từ chối thành viên | 6072:291924 | So qua mã (chưa mở): đã viết hoa tiêu đề; thừa lựa chọn "khác" theo nghiệp vụ |
| Popup xóa đường | 5390:277069 | So qua mã (chưa mở): đã đổi tiêu đề "Xoá tên đường" |
| Popup lỗi ràng buộc | 4892:213688 | So qua mã (chưa mở): đã tăng cỡ chữ, thêm dòng chi tiết |

Giỏ hàng căn hộ: không có khung Figma trong kiểm kê 209 khung.

Bản đồ (3880:155605), kiểm thêm bằng dữ liệu mẫu sẵn có (`?mapMock=1`): ghim giá và cụm số khớp. Đã sửa: thẻ thông tin trên ghim đang chọn không hiện, dòng DTTT xuống hàng. Nền bản đồ là OpenStreetMap, Figma vẽ kiểu Google.

Đăng nhập: được duyệt tải ảnh, đã chuyển sang biến thể ảnh thành phố (6109:355355) với logo trắng, bỏ các thẻ biểu đồ nổi của biến thể laptop (3952:173527). Ảnh laptop cũ `login-hero.jpg` vẫn còn trong `public/assets/figma-auth/`, không còn được dùng. Còn lệch: tiêu đề Figma dùng phông Poppins, dự án chưa có phông này.

Đăng nhập (đợt sau): được duyệt thêm Poppins (tự lưu trong `public/assets/fonts/`), tiêu đề đậm 700. Poppins không có bộ chữ tiếng Việt, nên các chữ như Ố, Ấ, Ộ, Ệ dùng phông dự phòng.

## Đối chiếu file "REVIEW UI - CCHouse" (người dùng gửi)

| Mục | Kết quả |
|---|---|
| Địa giới: dòng "Trước sáp nhập" thiếu đơn vị mới | Đã sửa: quận, phường, đường ghi tên đơn vị mới |
| Địa giới: tooltip, icon chọn, chữ chồng, gợi ý địa chỉ, màu chọn | Mã hiện tại đã đúng, ảnh review từ bản cũ |
| Địa giới: tên viết tắt tỉnh, đường không có nhãn | Dữ liệu, chưa sửa |
| Địa giới: popup xóa | Chữ đã theo Figma ở đợt trước, chưa mở trên màn hình |
| Cơ quan: bỏ "Tất cả cơ quan" | Đã sửa |
| Cơ quan: icon, bộ lọc khu vực, popup xóa, form thêm | Mã hiện tại đã đúng |
| Bản đồ: không thấy ghim | Dữ liệu thật chưa có tọa độ; ghim và thẻ chạy đúng với dữ liệu mẫu |
| Mua bán: khung bảng | Đã bo góc 8px |
| Phòng ban: thanh bên chi tiết | Đã đổi thành icon + số tính năng; tiêu đề, ô tìm đã có |
| Chức vụ: điều hướng | Bấm dòng mở chi tiết, bút chì mở chỉnh sửa |
| Chức vụ: cột "Chức năng khác" | Chỉ hiện theo dòng đang chọn |
| Chức vụ: đầu trang chi tiết | Đã chỉnh theo 5958:288402 |

Kiểm thêm ở 390/768/1024px (chức vụ chi tiết, phòng ban chi tiết, cơ quan hành chính): không tràn ngang. Địa giới "Trước sáp nhập": 390px không tràn; nhãn đường chưa xem được vì các phường cũ đã thử (21 quận/huyện) không có đường.
