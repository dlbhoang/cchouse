# Thiết kế: chăm sóc khách hàng (lịch sử, lịch hẹn, giai đoạn)

Trạng thái: **đợt 1 đã code** (chưa chạy trên database thật, chưa deploy); đợt 2 và 3 chưa làm. Ngày: 2026-12-14.
Ô "BĐS" và cột "Hẹn tiếp theo" trong phác thảo thuộc đợt 2.

## Mục tiêu

Với mỗi khách, nhân viên trả lời được: đang ở giai đoạn nào, lần cuối ai làm gì, hẹn tiếp theo lúc nào.

## Màn hình

### 1. Danh sách khách hàng (màn hiện có)

Thêm hai cột và một bộ lọc:

```
Mã | Họ và tên | Giai đoạn ▼ | Hẹn tiếp theo | ...các cột cũ... | [Chăm sóc]
```

### 2. Ngăn "Chăm sóc" (antd Drawer, mở từ danh sách)

```
┌ Nguyễn Văn A · 09xx ─────────────────────────┐
│ Giai đoạn: [ Đã xem nhà ▼ ]                  │
│ [Cuộc gọi][Nhắn tin][Gặp mặt][Xem nhà][Ghi chú]
│ Nội dung: ______________________             │
│ Hẹn lúc: [ tuỳ chọn ]   BĐS: [ tuỳ chọn ]   │
│                                   [ Lưu ]    │
│ ── Lịch sử (mới nhất trên cùng) ──           │
│ ● 16/12 09:00  Xem nhà #1234  [Xong][Huỷ]    │
│ ● 14/12 10:12  Cuộc gọi · Lan · "..."        │
│ ● 14/12 10:12  Mới → Đã liên hệ              │
└──────────────────────────────────────────────┘
```

Người không có quyền (xem mục Quyền) không thấy nút "Chăm sóc".

### 3. Lịch hẹn (trang mới `/admin/customer/appointments`)

Danh sách nhóm theo ngày, mặc định "hẹn của tôi, 7 ngày tới", có mục "quá hạn".
Quản lý lọc được theo nhân viên. Chưa làm lịch dạng ô tháng.

## Giai đoạn

`Mới → Đã liên hệ → Đã xem nhà → Đàm phán → Đã chốt`, và `Không thành` (bắt buộc ghi lý do).

- Được chuyển tự do giữa các giai đoạn; mỗi lần chuyển ghi một dòng lịch sử.
- Giai đoạn gắn với **khách**, không gắn với từng nhu cầu mua/thuê.
- Khách cũ mặc định là `Mới`.
- `ERequimentStatus` (tìm mua, tìm thuê, tạm ngưng, hết nhu cầu) giữ nguyên, không đụng tới.

## Dữ liệu

Một bảng mới. Lịch hẹn chỉ là một dòng lịch sử có giờ hẹn.

`tblCustomer` thêm: `Stage` (int, mặc định 0).

`tblCustomerActivity` (kế thừa `AuditEntity`, xoá mềm):

| Cột | Ghi chú |
|---|---|
| CustomerId | khách |
| UserAdminId | người thực hiện hoặc người được hẹn |
| Type | Call, Message, Meeting, Viewing, Note, StageChange |
| Content | tối đa 2000 ký tự |
| ScheduledAt | null = việc đã xảy ra |
| Status | Done, Planned, Cancelled |
| PropertyId | tuỳ chọn |
| RemindedAt | đã nhắc hay chưa |

Index: `(CustomerId, CreatedDate)` và `(Status, ScheduledAt)`.

Giờ lưu theo giờ Việt Nam. Server có thể chạy UTC, nên mọi phép so sánh dùng UTC+7 rõ ràng
(như `AdminReminderBackgroundService`).

`Stage` **không đưa vào `CustomerRequest`**: chỉ đổi qua API riêng, để mỗi lần sửa khách không
ghi đè giai đoạn và luôn có dòng lịch sử.

## API

| Method | Đường dẫn | Việc |
|---|---|---|
| GET | `api/Customer/{id}/Activities` | lịch sử, phân trang |
| POST | `api/Customer/{id}/Activities` | thêm ghi chú hoặc hẹn |
| PUT | `api/Customer/{id}/Activities/{activityId}` | xong, huỷ, đổi giờ, ghi kết quả |
| PUT | `api/Customer/{id}/Stage` | đổi giai đoạn |
| GET | `api/Customer/Appointments?from&to&userAdminId` | trang lịch hẹn |

`GET api/Customer` thêm tham số `Stage`, trả thêm `Stage` và `NextAppointmentAt`.

## Quyền

Quy tắc xem khách hiện tại khá rộng: chỉ cần khoảng giá phù hợp là xem được. Ghi chú chăm sóc
nhạy cảm hơn, nên dùng quy tắc chặt của chức năng xoá:

- Đọc và ghi lịch sử, đổi giai đoạn: quản lý (`PhoneVisibility.SeesAll`), người tạo khách,
  hoặc người được chia sẻ khách. Tách thành `CustomerService.EnsureOwns(id)` và dùng chung với xoá.
- Sửa thông tin khách (kể cả nhu cầu, ghi chú và danh sách "Nhân sự chăm sóc"): cũng chỉ ba nhóm trên. Người khác chỉ xem.
- `activityId` phải thuộc đúng `{id}` trên đường dẫn.
- Nội dung đã ghi không sửa được. Chỉ lịch hẹn đang `Planned` được đổi giờ hoặc trạng thái.
- Trang lịch hẹn: nhân viên chỉ thấy hẹn của mình; `userAdminId` khác chỉ dành cho quản lý.
- Cột `Hẹn tiếp theo` để trống với người không có quyền.

## Nhắc hẹn

Một `BackgroundService` chạy 5 phút một lần: lấy hẹn `Planned`, còn dưới 60 phút,
`RemindedAt` trống; gửi bằng `SendNotiService.SendToUserAdmin` (chuông trong admin, và Telegram
nếu nhân viên đã gắn), rồi ghi `RemindedAt`. Đổi giờ hẹn thì xoá `RemindedAt`.

Lưu ý: `SendToUserAdmin` lỗi nếu `referenceIds` để trống, nên luôn truyền `CustomerId`
với `ETableName.Customer`.

Chuông thông báo (`top-notification.tsx`) mới xử lý bấm vào cho đơn nghỉ và tin đăng; cần thêm
trường hợp `Customer` để mở ngăn "Chăm sóc".

## Triển khai theo đợt

Mỗi đợt dùng được ngay.

1. **Lịch sử và giai đoạn:** bảng, API, quyền, ngăn "Chăm sóc", cột và lọc giai đoạn.
2. **Lịch hẹn:** giờ hẹn, trang lịch hẹn, cột "Hẹn tiếp theo".
3. **Nhắc hẹn:** dịch vụ nền và thông báo.

Kiểm thử đợt 1: nhân viên không được chia sẻ bị từ chối; sửa khách không làm mất giai đoạn;
`activityId` của khách khác bị từ chối.

`deploy.sh` **không chạy migration**, nên phải chạy migration trên database trước khi deploy API.

## Chưa làm

Đặt cọc, hợp đồng, hoa hồng, doanh thu, nguồn khách, tổng đài/Zalo, lịch dạng tháng,
app mobile, báo cáo phễu theo giai đoạn.

## Cần bạn quyết

1. Danh sách giai đoạn ở trên có đúng cách công ty đang làm không?
2. Vai trò 6 (admin coi là quản lý, backend thì không) có được xem lịch sử của mọi khách không?
   Mặc định trong thiết kế: **không**.
3. Nhắc trước 60 phút có hợp lý không?
