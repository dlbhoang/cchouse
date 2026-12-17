# Báo cáo kiểm thử: Quản lý nhà bán

## Phạm vi

- Trang: `http://localhost:3003/admin/property`
- Kiểm tra danh sách, tìm kiếm, bộ lọc, chi tiết, lịch sử media, tìm chủ, so sánh và hiển thị responsive.
- Không lưu, sửa, xóa hoặc gửi duyệt bất động sản thật.

## Kết quả

- Danh sách tải được 6 bất động sản; tìm theo mã trả về kết quả phù hợp.
- Bộ lọc nâng cao, khu vực, vị trí và khoảng giá mở được. Preset giá dưới 10 tỷ trả về 4 kết quả.
- Trang chi tiết và các tab Tổng quan, Hình ảnh/video, Bản đồ, Lịch sử mở được. Bản ghi mẫu được kiểm tra không có media hoặc tọa độ bản đồ.
- Lịch sử ảnh và video mở đúng hộp thoại; bản ghi mẫu hiển thị trạng thái chưa có lịch sử.
- Hộp thoại Tìm chủ mở được và hiển thị 3 kết quả. Không chọn hay lưu kết quả.
- So sánh thêm/bỏ một bất động sản hoạt động; sau khi bỏ mục cuối, khay tự ẩn.
- Nút “Thêm mới” mở được biểu mẫu tại `/admin/property/add`; đã thoát mà không gửi biểu mẫu.
- Ở viewport 390×844, danh sách chuyển sang thẻ mobile, hiển thị 6 mục và không tràn ngang.

## Lỗi đã khắc phục

### Popup khoảng giá ở viewport thấp

- Trước khi sửa, ở viewport 840×559 popup cao 572px và nút “Áp dụng” nằm ngoài màn hình.
- Popup hiện co theo chiều cao khả dụng; danh sách preset cuộn khi cần, còn các nút luôn nằm trong popup.
- Đã xác minh ở viewport 840×559: popup cao 463px, nút “Áp dụng” nằm trong vùng nhìn thấy (y=503–543) và preset “Dưới 10 tỷ” áp dụng thành công.

### Khay so sánh khi danh sách trống

- Trước khi sửa, bỏ mục cuối vẫn để khay hiện `0/5`.
- Hiện khay tự ẩn khi mục cuối được bỏ; đồng thời không render khay nếu trạng thái lưu cũ còn `visible` nhưng danh sách rỗng.

## Cảnh báo không chặn luồng

Console ghi nhận các cảnh báo thư viện/UI, gồm API Ant Design deprecated, React `findDOMNode`, thiếu `key` ở `RenderPhone`, `rc-collapse` dùng `children` deprecated và ảnh logo có kích thước hiển thị không đồng nhất. Chưa ghi nhận lỗi nào trong số này làm hỏng luồng đã kiểm tra.

## Kiểm tra sau sửa

- `npm run type-check`: đạt.
- Biome lint các tệp TypeScript đã sửa: đạt.
- React Doctor quét workspace: ghi nhận 21 vấn đề hiện có ở các khu vực khác; không có chẩn đoán mới ở các tệp được sửa.

## Chưa kiểm thử

Các thao tác có thể thay đổi dữ liệu hoặc trạng thái tài khoản chưa chạy: lưu/bỏ lưu giỏ hàng, sửa ghi chú, xóa, đổi trạng thái, gửi tin, phát video thực tế và chọn/lưu chủ. Chưa có đủ dữ liệu để kiểm tra phân trang sang trang tiếp theo.
