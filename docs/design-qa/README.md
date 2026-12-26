Cập nhật mới nhất: [Kiểm thử tổng hợp các nhóm màn hình](#kiem-thu-tong-hop).

# C.C.House Admin — Figma audit và kiểm chứng

## Kiểm thử tổng hợp các nhóm màn hình

<a id="kiem-thu-tong-hop"></a>

Ngày rà soát: 04/12/2026. Bảng dưới đây kiểm kê 10 mục đã nêu; mục 5 và 8 cùng là Quản lý khu vực. **PASS** chỉ áp dụng cho hành vi hoặc phép đo được ghi rõ, không đồng nghĩa mọi trạng thái đã khớp pixel với Figma.

Ghi chú: Bộ Playwright E2E và các route/harness kiểm thử đã được gỡ khỏi dự án ngày 05/12/2026. Những kết quả E2E bên dưới là ghi nhận lịch sử, không còn lệnh hoặc test để chạy lại.

| # | Nhóm màn hình | Trạng thái | Bằng chứng và việc còn thiếu |
|---|---|---|---|
| 1 | Bất động sản: thêm mới, trạng thái, modal, dropdown | **PARTIAL — authenticated route PASS** | Danh sách mua/bán, cho thuê và form `/admin/property/add?TransType=1` tải được sau đăng nhập; form hiển thị đủ các nhóm trường. Nút “Thêm mới” mở form khi bộ lọc phụ đã đóng; bộ lọc phụ mở/đóng được. Không lưu, upload hoặc đổi trạng thái để tránh ghi dữ liệu thật. Chi tiết: [property-entry report](../figma-implementation/batch-9-designs/full-ui-fidelity-pass/implementation-report.md), [gap closure](../figma-implementation/batch-9-designs/full-ui-fidelity-pass/final-gap-closure/README.md). |
| 2 | Danh sách nhà bán: lọc, tìm kiếm, toast | **PARTIAL — authenticated route/filter PASS** | Hai route mua bán/cho thuê tải được; filter phụ mở/đóng được và nút thêm mới tới form. Số dòng dữ liệu thay đổi giữa các lần tải (có lúc rỗng, có lúc có dữ liệu), nên chưa dùng làm assertion cố định. Chưa chạy hết tổ hợp tìm kiếm/toast hoặc pixel comparison trên ảnh production. Chi tiết: [mock comparison](mock-ui-comparison.md), [visual differences](visual-differences.md), [property-entry report](../figma-implementation/batch-9-designs/full-ui-fidelity-pass/implementation-report.md). |
| 3 | Thông báo: quản lý thông báo, khách hàng, kiểm duyệt nội bộ | **PARTIAL — authenticated route PASS; visual chưa xác minh** | `/admin/config/notifications`, `/admin/customer` và `/admin/feed` tải được, không bị chuyển về login. Không tạo khách hàng, gửi duyệt hoặc thay đổi dữ liệu. Unit/E2E mock trước đó vẫn là bằng chứng cho các luồng tạo-sửa; chưa có pixel comparison production. Đã xác định frame thông báo [2355:132432](https://www.figma.com/design/210ENIOGEJaZnz6be1e2Az/C.C.House?node-id=2355-132432) và kiểm duyệt [2355:129594](https://www.figma.com/design/210ENIOGEJaZnz6be1e2Az/C.C.House?node-id=2355-129594). |
| 4 | Tài khoản: đăng nhập, đăng ký, quên mật khẩu, onboarding | **PARTIAL — FIXES APPLIED** | Form auth rộng 528px; hero login có logo và đủ bốn card trang trí; logo trong panel được căn giữa, QR/liên hệ/copyright được đặt theo frame; quên mật khẩu ẩn QR/footer và CTA cao 48px; đăng ký bỏ helper text, suffix `@gmail.com` không tràn; onboarding shell/rail/content khớp số đo chính. E2E kiểm tra geometry ở 1440×1024. Biến thể logo hero vẫn dùng asset màu có sẵn thay cho logo trắng trong Figma. |
| 5 | Quản lý khu vực | **E2E PASS — geometry fixed; route/modal smoke PASS** | Route tải được và hiển thị empty state 0 khu vực. Modal “Thêm mới” mở được; không lưu. Search/status/button lần lượt 480/200/132px; cột 200/840/120/144px; action icons bỏ ô viền. Tọa độ/pixel parity production chưa được đo. |
| 6 | Tài liệu: văn bản | **SOURCE ALIGNED; authenticated route PASS** | `/admin/config/document` tải được. JSX/CSS dùng filter 249/241/230/326px, gap 8px và nút tìm/reset riêng. Chưa kiểm tra đủ thao tác, trạng thái bảng hoặc pixel parity. |
| 7 | So sánh BĐS: chọn BĐS để so sánh | **SOURCE REVIEW; authenticated route PASS** | Route tải được; trạng thái hiện tại là 0 BĐS đã chọn. Frame [1566:72991](https://www.figma.com/design/210ENIOGEJaZnz6be1e2Az/C.C.House?node-id=1566-72991). Chưa chọn BĐS hoặc xác nhận pixel parity. |
| 8 | Quản lý khu vực (mục trùng) | **Trùng mục 5** | Không tính là màn hình hoặc phạm vi kiểm thử riêng. |
| 9 | Quản lý khách hàng | **E2E chức năng PASS (mock); authenticated route PASS** | `/admin/customer` tải được và render bảng. E2E mock trước đó mở modal/tạo khách hàng/refresh list. Không tạo dữ liệu thật trong lần kiểm tra này. Node `1870:90585` là đăng ký thành viên, không phải quản lý khách hàng; cần frame đúng để kết luận visual parity. |
| 10 | Quản lý chi nhánh | **SOURCE REVIEW; authenticated route PASS** | `/admin/config/branch` tải được và render bảng. Frame [2814:147954](https://www.figma.com/design/210ENIOGEJaZnz6be1e2Az/C.C.House?node-id=2814-147954). Chưa kiểm tra CRUD hoặc pixel parity; không thay đổi dữ liệu. |

### Kiểm tra browser sau khi đăng nhập

- Đăng nhập vào app thật tại `localhost:3003` thành công; session vào `/admin/property?TransType=1`. Không lưu thông tin đăng nhập vào source hoặc báo cáo.
- Các route sau trả về giao diện admin (HTTP 200, không redirect về login): `/admin/property?TransType=1`, `/admin/property?TransType=2`, `/admin/property/add?TransType=1`, `/admin/config/notifications`, `/admin/customer`, `/admin/feed`, `/admin/config/area-manager`, `/admin/config/document`, `/admin/property/propCompare`, `/admin/config/branch`, `/admin/customer/website`, `/admin/customer/website/7`, `/admin/map`, `/admin/config/news`, `/admin/config/address-manager`, `/admin/config/agency-manager`. `/admin/config/banner` cũng render được.
- Đã mở/đóng bộ lọc phụ nhà bán; nút “Thêm mới” tới form thêm BĐS; modal thêm khu vực mở được. Chỉ kiểm tra UI đọc/mở; không submit form, upload, tạo/sửa/xóa, duyệt hoặc chuyển trạng thái.
- Trạng thái động tại thời điểm kiểm tra: danh sách BĐS có kết quả thay đổi giữa các lần tải; khu vực và cơ quan hành chính hiển thị empty state; bản đồ 0 kết quả; so sánh 0 BĐS đã chọn. Đây là trạng thái dữ liệu/API, không kết luận là sai lệch thiết kế.
- Trang banner render được nhưng ba ảnh mobile không tải do image host `187.127.120.146:3010` từ chối kết nối; giao diện vẫn hiện tên file và trạng thái ảnh.
- Đây là route/interaction smoke test đã đăng nhập, không phải nghiệm thu pixel. Phạm vi tập trung vào 10 nhóm Figma và route liên quan; repo có 61 admin page entrypoints nên đây chưa phải lượt smoke-test toàn bộ 61 route. Chưa chụp và đo mọi route ở desktop/mobile; không tính trang ngoài danh sách đã thử là PASS.

### Kết quả chạy kiểm thử

- Lần chạy E2E lịch sử trước khi gỡ: **15/15 PASS** với harness mock, **3/3 PASS** trên app thật `http://localhost:3003`.
- Đăng nhập thủ công vào `localhost:3003` đã thành công ở lần kiểm tra tiếp theo; các route admin trong danh sách ở trên đã được mở bằng session thật.
- `npm run type-check`: **PASS** sau các sửa UI.
- Biome lint chọn 19 file UI/test đã sửa: **PASS**. Đây không phải lần lint toàn repo.
- `node --test tests/*.test.cjs`: **89/89 PASS** ở vòng kiểm tra trước; không chạy lại trong vòng sửa này.

### Độ phủ E2E lịch sử theo từng nhóm

Trước khi gỡ, có hai bộ chạy: một dùng mock `SessionProvider`/API ở port 3004, một chạy trực tiếp app thật tại port 3003. Bảng dưới chỉ ghi lại phạm vi lịch sử, không phải test hiện có trong repo.

| # | Nhóm trong báo cáo | E2E hiện có | Trạng thái và phần chưa test |
|---|---|---|---|
| 1 | Bất động sản: thêm mới, trạng thái, modal, dropdown | Automated local suite chỉ test route guard khi chưa đăng nhập; manual smoke đã mở list, filter phụ và form thêm thật. | **PARTIAL** — chưa tự động hóa interaction trên app thật; không submit/upload/đổi trạng thái. |
| 2 | Danh sách nhà bán: lọc, tìm kiếm, toast | Automated local suite chỉ test route guard; manual smoke đã mở/đóng bộ lọc phụ. | **PARTIAL** — chưa kiểm tra đủ filter/search/toast hoặc responsive trên app thật. |
| 3 | Thông báo, khách hàng, kiểm duyệt | Automated local suite kiểm tra route guard; manual smoke đã tải ba route. Harness có một case tạo khách hàng bằng API mock. | **PARTIAL** — không tạo/duyệt dữ liệu thật; pixel parity chưa xác minh. |
| 4 | Đăng nhập, đăng ký, quên mật khẩu, onboarding | Port 3003 test login validation, forgot mode và suffix đăng ký; harness kiểm tra geometry và onboarding. Manual login tạo session thành công. | **E2E PASS (phạm vi chọn lọc)** — chưa test email reset thật, submit đăng ký/onboarding hoặc mọi breakpoint. |
| 5 | Quản lý khu vực | Harness test list/modal/hover/focus/filter/cột; manual route và modal thêm đã mở được. | **PARTIAL** — không lưu/sửa/xóa hoặc đổi trạng thái; chưa đo pixel production. |
| 6 | Tài liệu: văn bản | Automated local suite chỉ test route guard; manual route tải được. | **PARTIAL** — chưa test filter/table/empty/error/modal/responsive đầy đủ trên app thật. |
| 7 | So sánh BĐS | Automated local suite chỉ test route guard; manual route tải với 0 lựa chọn. | **PARTIAL** — chưa chọn/xóa slot hoặc so sánh dữ liệu thật. |
| 8 | Quản lý khu vực (trùng mục 5) | Dùng chung route guard và hai case UI của mục 5. | **TRÙNG** — không tạo bộ test trùng lặp. |
| 9 | Quản lý khách hàng | Harness tạo khách hàng bằng mock, đóng modal và kiểm tra refresh list; manual route admin tải được. | **E2E PASS (mock)** — không tạo dữ liệu thật; cần frame Figma đúng để xác nhận parity. |
| 10 | Quản lý chi nhánh | Automated local suite chỉ test route guard; manual route tải được và render bảng. | **PARTIAL** — chưa test filter/CRUD/modal hoặc trạng thái lỗi/rỗng trên app thật. |

Ngoài 10 nhóm, browser smoke đã tải **quản lý tin đăng** (`/admin/feed`) và **tin đăng thành viên** (`/admin/customer/website` cùng trang chi tiết); harness có hai case UI cho status pills/cột/filter/lý do từ chối. Chúng chưa bao phủ mọi filter field, pagination hoặc pixel comparison trên app thật. Sáu case nghỉ phép chạy cùng suite nhưng không tính là coverage Figma của README.

Các spec, harness và cấu hình Playwright được nhắc trong báo cáo này đã được gỡ; kiểm tra UI hiện được thực hiện thủ công.

### Ưu tiên còn lại

1. Hoàn tất các filter riêng cho quản lý tin đăng khi có hợp đồng API cho bộ lọc khách hàng/nhận diện khách hàng; xác nhận URL bài viết công khai và URL hồ sơ QR.
2. Bổ sung luồng chỉnh sửa thành viên thật hoặc gỡ nút đang quay lại cùng route; xác nhận nội dung lựa chọn lý do từ chối với nghiệp vụ.
3. Có session/fixture an toàn để chụp production các route admin còn thiếu; xác minh thông báo, kiểm duyệt, chi nhánh, tài liệu và so sánh bằng browser.
4. Tìm đúng frame Figma cho quản lý khách hàng; không dùng frame đăng ký thành viên thay thế.
5. Sửa các sai khác đã xác nhận ở form thêm BĐS; sau đó kiểm tra lại với backend/storage test có thể ghi an toàn để xác nhận lưu, upload và trạng thái.

## Tiếp tục rà soát thị giác

<a id="tiep-tuc-ra-soat-thi-giac"></a>

Ngày rà soát: 04/12/2026. Public auth pages được mở ở 1440×1024. Ghi chú ban đầu về route guard được thực hiện khi chưa đăng nhập; sau đó đã mở được các route admin bằng session thật (xem phần kiểm thử browser phía trên). Việc route render không thay thế screenshot production hoặc pixel comparison.

### Sai khác xác nhận và trạng thái sau sửa

| Ưu tiên | Màn hình | Khác với Figma | Hướng sửa |
|---|---|---|---|
| Cao | Đăng nhập — [frame 3952:173527](https://www.figma.com/design/210ENIOGEJaZnz6be1e2Az/C.C.House?node-id=3952-173527) | Đã thêm logo hero, chỉnh heading 46px/ngắt dòng, bổ sung bốn card chart/stat; logo bên phải căn giữa; form 528px, CTA 48px; QR, khối liên hệ và copyright được đặt gần các tọa độ Figma. E2E đo x/width form, căn tâm logo, QR (y≈603), tiêu đề liên hệ (y≈802) và copyright (y≈945). | **Đã so ảnh local với frame và sửa geometry chính**. Còn khác biến thể logo hero (asset sẵn có là màu, Figma dùng trắng) và nhãn siêu nhỏ trong chart trang trí chưa xác thực được nguyên văn. |
| Cao | Quên mật khẩu — [frame 5292:233194](https://www.figma.com/design/210ENIOGEJaZnz6be1e2Az/C.C.House?node-id=5292-233194) | Trước sửa: form 460px, căn trái; CTA 40px; QR/footer thừa. Hiện form 528px, tiêu đề/mô tả căn giữa, CTA 48px, QR/footer được ẩn ở mode này. E2E xác nhận width, CTA và phần phụ đã ẩn. | **Đã sửa theo số đo/DOM**; chưa có screenshot production mới để đánh giá toàn bộ khoảng cách dọc. |
| Vừa | Đăng ký — [frame 5292:230546](https://www.figma.com/design/210ENIOGEJaZnz6be1e2Az/C.C.House?node-id=5292-230546) | Đã bỏ helper paragraph dưới CTA và tăng vùng suffix email; E2E xác nhận `@gmail.com` đầy đủ, không tràn. | **Đã sửa và kiểm thử**; các khoảng cách phía dưới chưa được đối chiếu pixel bằng screenshot mới. |
| Cao | Onboarding bước 1 — [frame 5294:236598](https://www.figma.com/design/210ENIOGEJaZnz6be1e2Az/C.C.House?node-id=5294-236598) | CSS và E2E hiện đo shell `(144,24)`, `1152×976`, rail `418px`, content bắt đầu `x=664`, rộng `560px` — khớp các kích thước khung Figma. | **Đã sửa hình học bước 1**; typography/form states và hai bước còn lại vẫn cần visual regression. |
| Cao | Quản lý khu vực — [frame 3900:182435](https://www.figma.com/design/210ENIOGEJaZnz6be1e2Az/C.C.House?node-id=3900-182435) | Filter 480/200/132px, gap 4px; cột 200/840/120/144px; action buttons không còn ô viền. E2E xác nhận đúng width của controls/cột. Padding được chỉnh để title nằm tại x=108/y≈200 trong production shell. | **Đã sửa và kiểm thử kích thước**; tọa độ title production chưa xác nhận vì fixture E2E không render app shell. |
| Vừa | Văn bản — [frame 4715:187706](https://www.figma.com/design/210ENIOGEJaZnz6be1e2Az/C.C.House?node-id=4715-187706) | JSX hiện có filter `249/241/230/326px`, gap 8px và nút riêng; CSS global route đã được đồng bộ cùng giá trị. | **Source đã khớp frame**; route đã tải nhưng chưa có screenshot production để pixel comparison. |

### Đã đối chiếu cấu trúc, chưa đủ bằng chứng browser

- **Chi nhánh:** Figma `2814:147954` và source cùng dùng 4 trường filter; CSS đặt grid 4 cột và bảng có cấu hình cột theo thiết kế. Chưa xác nhận font, trạng thái hover/empty/loading hoặc modal bằng screenshot đã đăng nhập.
- **Chọn BĐS để so sánh:** Figma `1566:72991`; component có 5 slot, bộ đếm, note, xóa tất cả và nút so sánh. Chưa xác nhận pixel parity hoặc thao tác với dữ liệu thật.
- **Thông báo/kiểm duyệt:** đã xác định Figma `2355:132432` và `2355:129594`; route thông báo/kiểm duyệt đã tải trong session thật nhưng chưa chụp/đo đối chiếu Figma.
- **Văn bản:** route đã tải trong session thật; ngoài sai khác filter ở trên, chưa kết luận bảng, trạng thái rỗng/lỗi, modal và responsive vì chưa có pixel comparison.
- **Quản lý khách hàng:** chưa tìm thấy frame Figma đúng chức năng; `1870:90585` là màn đăng ký thành viên.

Các số đo trong bảng là kết quả rà soát ban đầu và trạng thái sau vòng sửa. Những route admin chưa có ảnh production vẫn được ghi rõ là chưa xác minh trực quan; E2E chức năng không được xem là bằng chứng pixel parity.

## Figma QA — Quản lý tin đăng và Tin đăng thành viên

<a id="figma-qa-feed-member"></a>

Ngày kiểm tra: 04/12/2026. Phạm vi là các màn hình được triển khai theo bốn node trong yêu cầu Figma: [Quản lý tin đăng — 2305:126239](https://www.figma.com/design/210ENIOGEJaZnz6be1e2Az/C.C.House?node-id=2305-126239), [Thành viên / Tin đăng / Đang hiển thị — 1870:91914](https://www.figma.com/design/210ENIOGEJaZnz6be1e2Az/C.C.House?node-id=1870-91914), [Thành viên / Tin đăng / Từ chối — 1953:92730](https://www.figma.com/design/210ENIOGEJaZnz6be1e2Az/C.C.House?node-id=1953-92730) và [sticky note về lý do từ chối — 1870:92599](https://www.figma.com/design/210ENIOGEJaZnz6be1e2Az/C.C.House?node-id=1870-92599).

Đã áp dụng các sửa đổi có thể xác nhận trực tiếp từ frame/source và kiểm thử chúng. Các điểm thiếu nguồn dữ liệu, hợp đồng API, route nghiệp vụ hoặc session production được giữ lại dưới đây thay vì giả định giải pháp.

### Trạng thái sửa và sai lệch còn lại

| Ưu tiên | Màn hình | Đã sửa | Còn thiếu / cần xác nhận |
|---|---|---|---|
| Cao | Quản lý tin đăng | Đã thêm filter panel nhiều hàng dùng các trường có sẵn trong `IFeedFilter`; heading đổi thành “QUẢN LÝ TIN ĐĂNG”, pill status được chọn nền đen; bảng có layout/cột riêng, thumbnail lấy từ dữ liệu tin. E2E xác nhận các pill và cột chính. | API chưa có filter khách hàng/nhận diện khách hàng. Cột “Link bài viết” hiện dùng route chi tiết nội bộ vì response không có permalink công khai. |
| Cao | Thành viên / Tin đăng | Đã thêm filter với các trường query hiện được API hỗ trợ; status tabs có sáu pill theo thứ tự status; pagination/filter cập nhật cùng query state. E2E xác nhận trạng thái và bảng. | Còn thiếu filter đặc thù khách hàng/nhận diện khách hàng do chưa có API contract; route đã tải trong session thật nhưng chưa chụp để pixel comparison. |
| Cao | Thành viên / Tin đăng / Từ chối | Lý do từ chối đã tách thành cột riêng trong cấu hình bảng member thay vì nằm trong ô mã tin. E2E xác nhận header/cột. | Cần xác nhận màu sắc, nội dung và wrap dài bằng screenshot production và nghiệp vụ. |
| Vừa | Thông tin thành viên | Đã đổi thứ tự heading/breadcrumb, banner xanh-trắng, wrapper 1324px; bỏ số “Tin đăng” và fallback cứng `22` cho giỏ hàng. | QR chưa thể tạo chính xác vì response không có public profile URL. Camera hiện là badge trang trí, chưa có hành động upload/avatar. |
| Vừa | Chỉnh sửa thành viên | Chưa thay đổi nút vì hiện chưa tìm thấy luồng chỉnh sửa riêng. | Nút “Chỉnh sửa” vẫn trỏ về chính URL `/admin/customer/website/{id}`; cần route/modal nghiệp vụ chính xác trước khi nối. |
| Cao | Lý do từ chối — node ghi chú | Chưa thay đổi danh sách lựa chọn; không tự suy diễn nội dung nghiệp vụ từ note. | Xác nhận mục số 4 (“Kinh nghiệm”) với nghiệp vụ và quyết định có cần bảng cấu hình riêng thay cho danh sách hard-code hiện tại. |

### Kiểm tra đã chạy và giới hạn

- Đã xem cấu trúc, screenshot Figma của cả ba frame màn hình và note; đối chiếu với `FeedPage`, `FeedTable`, `FeedFilter` và `UserWebsiteDetailPage`.
- Lần chạy E2E lịch sử trước khi gỡ: **15/15 PASS**; các test xác nhận login hero/logo/form/QR/footer, onboarding, hình học/filter khu vực, feed/status/cột member.
- `npm run type-check`: **PASS**; Biome lint 19 file UI/test đã sửa: **PASS**.
- Trước khi đăng nhập, direct request tới `/admin/feed` và `/admin/customer/website/7` trả **307** do route guard. Trong lần kiểm tra có session, cả hai route đã tải.
- Đã có session để tiếp tục kiểm tra, nhưng chưa chụp screenshot production cho ba màn hình mục tiêu, chưa đo pixel/viewport và chưa xác minh hết tương tác. Cần chạy visual regression ở 1440px và mobile; không coi route smoke là pixel parity.

### Source đã sửa hoặc còn liên quan

- Quản lý tin đăng: [`src/lib/pages/feed/index.tsx`](../../src/lib/pages/feed/index.tsx), [`src/lib/components/admin/feed/filter/index.tsx`](../../src/lib/components/admin/feed/filter/index.tsx), [`src/lib/components/admin/feed/table/columns.tsx`](../../src/lib/components/admin/feed/table/columns.tsx), [`src/lib/pages/feed/feed-management.css`](../../src/lib/pages/feed/feed-management.css).
- Trang thành viên: [`src/lib/pages/userWebsite/detail/index.tsx`](../../src/lib/pages/userWebsite/detail/index.tsx), [`src/lib/pages/userWebsite/detail/user-website-detail.css`](../../src/lib/pages/userWebsite/detail/user-website-detail.css).
- Lý do từ chối: [`src/lib/components/admin/feed/modal/preview/index.tsx`](../../src/lib/components/admin/feed/modal/preview/index.tsx), [`src/lib/components/admin/feed/modal/preview/feed-detail-page.css`](../../src/lib/components/admin/feed/modal/preview/feed-detail-page.css).

> **Cập nhật lịch sử:** các phần bên dưới ghi lại vòng triển khai ban đầu, không phải kết quả kiểm thử cuối cho các sửa đổi ở trên. Các điểm chủ quan không xác nhận pixel-perfect. Xem [audit mới](figma-audit.md), [đối chiếu và số đo](visual-differences.md), [triển khai responsive](implementation-report.md) và [kiểm thử](regression-report.md) cho báo cáo tương ứng.

Ngày: 15/11/2026 (Asia/Ho_Chi_Minh). Phạm vi duy nhất: `/Users/dlb/cchouse/test/cchouse_admin_website_v2`.

Đã chỉnh giao diện của cả bốn route, tái sử dụng Next.js App Router, Ant Design, sidebar, API clients và các form hiện có. Không thay dữ liệu bằng mock, không sửa backend/public website, không thay xác thực hay quyền. Các thay đổi chưa commit có sẵn được giữ lại.

## Node → route và điểm thiết kế

Điểm là đánh giá trực quan chủ quan trên thang 10, dựa trên layout, typography, hình học component và trạng thái hiển thị; không phải phép đo pixel tự động. Không chấm nội dung/tổng số từ API giống dữ liệu mẫu Figma. Điểm không chứng minh mọi trạng thái trong section đã khớp tuyệt đối.

- **132:14425 → `/admin/property?TransType=1`: 6 → 8.5/10.** Đối chiếu màn hình chính `214:48004` và no-results `2301:69424`. Sửa nền/padding trang, nút và active sidebar, table header 44px/row 124px ở desktop, vùng cuộn, empty state đúng SVG Figma. API hiện trả 0 kết quả ở bộ lọc mặc định; chưa kiểm chứng trực quan hàng BĐS có dữ liệu.
- **2420:136701 → `/admin/config/news`: 7 → 8.5/10.** Đối chiếu `5102:157268`, body `5102:157270`, và form `3114:162988`. Sửa breadcrumb 16px, nhãn filter luôn nổi trên viền, placeholder, empty state 128px/căn giữa, trạng thái chọn category, thao tác bàn phím của dropdown nguồn. Bảng dùng dữ liệu thật: 1.269 bài trong phiên kiểm tra.
- **4837:185121 → `/admin/config/address-manager`: 6.5 → 9/10.** Đối chiếu `4837:196672`, modal `4918:287152`. Sửa heading 24px, header cột 60px, tên dòng 16px, chi tiết 14px, dòng khoảng 80px, input 40px, khoảng cách; mobile cuộn ngang từng cột và xếp riêng mô tả/chuyển chế độ.
- **4939:291895 → `/admin/config/agency-manager`: 7 → 9/10.** Đối chiếu `4968:329858`, modal `4984:334401`. Bỏ padding lặp, dùng typography/theme chung, giữ card và trạng thái động. Bộ lọc mobile xếp toàn chiều rộng. Phiên sau sửa tải 57 cơ quan; ảnh baseline được chụp khi danh sách ban đầu còn rỗng.

Hai frame địa giới/cơ quan chứa **78px browser chrome**. Ảnh Figma gốc là 1440×1024; ảnh app sau sửa của hai route là 1440×946 để bỏ phần browser chrome. Baseline được chụp ở 1440×1024 trước khi chuẩn hóa này; so sánh vị trí app cần bù phần chiều cao đó. Property/news kiểm tra ở 1440×1024. Mobile: 390×844. Không có frame mobile được chỉ định, nên mobile là kiểm tra thích nghi, không chấm pixel với Figma.

## Các sai lệch ban đầu và xử lý

- **Chung / mức vừa:** shell mới chưa có CSS dùng chung; font, primary và focus không đồng nhất. File: `src/components/layouts/index.tsx`, `src/lib/components/AntProvider.tsx`. Đã thêm token chung và CSS chỉ áp dụng bốn route.
- **132:14425 / mức cao:** no-results vẫn là table trống nhỏ, khác panel/illustration Figma. File: `src/lib/components/admin/property/table/index.tsx`. Đã dùng hai SVG đúng kích thước gốc 117×146.947 và 138×136; giữ nhánh loading/error/cart riêng.
- **2420:136701 / mức vừa:** illustration bị CSS thu còn 64px, nhãn filter nằm trong ô, breadcrumb 13px. File: `src/lib/components/admin/news/listing/index.tsx`, `src/lib/components/admin/news/filter/index.tsx`. Đã sửa geometry, placeholder và keyboard, dùng file SVG mới để giữ nguyên asset chưa commit của người dùng.
- **4837:185121 / mức vừa:** chữ/cột/dòng nhỏ hơn spec; mobile ép mô tả thành cột hẹp. File: `src/lib/pages/config/address/address-manager/index.tsx`. Đã sửa các kích thước và xác nhận lại bằng screenshot mobile sau khi phát hiện lỗi thực tế.
- **4939:291895 / mức vừa:** padding lặp đẩy nội dung lệch; mobile filter chia cột khó đọc. File: `src/lib/pages/config/agency-manager/index.tsx`. Đã sửa padding và bố cục mobile; xác nhận lại screenshot.

## Ảnh trước và sau

Ảnh baseline được tạo bằng cách tạm khôi phục HEAD cộng patch chưa commit ban đầu đã lưu, chụp trình duyệt thực, rồi khôi phục toàn bộ phần triển khai. Không dùng ảnh Figma làm ảnh sản phẩm.

### Bất động sản

Trước:
![Property trước](property-before.jpg)
Sau:
![Property sau](property-after.jpg)

### Tin tức

Trước:
![News trước](news-before.jpg)
Sau (dữ liệu thật):
![News sau](news-after.jpg)
Trạng thái không tìm thấy dữ liệu qua truy vấn thật:
![News empty sau](news-empty-after.jpg)

### Địa giới

Trước:
![Address trước](address-before.jpg)
Sau:
![Address sau](address-after.jpg)

### Cơ quan hành chính

Trước (danh sách còn rỗng lúc chụp):
![Agency trước](agency-before.jpg)
Sau (dữ liệu đã tải):
![Agency sau](agency-after.jpg)

### Mobile và modal

- [BĐS mobile](property-mobile.jpg)
- [Tin tức mobile](news-mobile.jpg) · [Form mobile](news-form-mobile.jpg)
- [Địa giới mobile](address-mobile.jpg) · [Modal](address-form-after.jpg)
- [Cơ quan mobile](agency-mobile.jpg) · [Modal](agency-form-after.jpg)
- [Form tin tức desktop](news-form-after.jpg)

Bốn PNG tham chiếu Figma nằm trong `figma/`; đây chỉ là bằng chứng QA, không được dùng trong UI.

## Component/token dùng chung và file

Tạo mới:

- `src/lib/core/configs/admin-design.ts`: token Ant Design/CSS cho bốn route, gồm primary mobile.
- `src/lib/styles/admin-design.css`: typography, layout, empty state, focus và responsive có scope.
- `src/lib/components/shared/AdminEmptyState.tsx`: trạng thái rỗng có thông báo screen reader, dùng cho property/news.
- `public/assets/admin/news-empty-figma.svg`, `property-empty-documents.svg`, `property-empty-search.svg`: asset tải từ Figma; giữ nguyên `news-empty.svg` có sẵn của người dùng.
- `docs/design-qa/`: ảnh, log và báo cáo này.

Sửa:

- `src/components/layouts/index.tsx`
- `src/lib/components/AntProvider.tsx`
- `src/lib/components/admin/news/filter/index.tsx`
- `src/lib/components/admin/news/listing/index.tsx`
- `src/lib/components/admin/property/table/index.tsx`
- `src/lib/pages/config/address/address-manager/index.tsx`
- `src/lib/pages/config/agency-manager/index.tsx`

Không thêm dependency vào package.json/lockfile. Giữ các file `.github/` và asset chưa commit có sẵn.

## Regression và giới hạn

Đã kiểm tra thực trong trình duyệt:

- Đăng nhập bằng tài khoản được cung cấp; cả bốn route có xác thực mở được.
- GET qua proxy trả 200 cho dữ liệu property, news, province và các lookup; xác nhận news và agency có dữ liệu thật.
- BĐS: mở/đóng bộ lọc nâng cao và form thêm mới; no-results hiển thị đúng; hai SVG có geometry thực gần đúng kích thước native, không bị ép toàn khung.
- News: tìm kiếm trả empty state; nguồn mở bằng Enter, chọn giá trị đóng menu (`aria-expanded=false`) và URL có `SourceType=write`; mở/đóng editor; SVG empty đo đúng 128×128.
- Địa giới: chuyển trước/sau sáp nhập; modal thêm mới mở/đóng; nội dung cột tải được.
- Cơ quan: modal mở/đóng; chế độ địa chỉ cũ hiện Quận/Huyện và Phường/Xã cũ; nút lưu form trống bị disabled.
- Bốn trang mobile không gây overflow toàn document: width đo được 390px trên viewport 390px. Bảng news và cột địa giới có cuộn ngang bên trong theo thiết kế thích nghi.

Chưa thực hiện ghi/xóa/duyệt bài, upload, thay quyền hoặc thay mật khẩu để tránh thay dữ liệu thật. Chưa kiểm thử các role ngoài admin, toàn bộ bộ lọc kết hợp, và toàn bộ trạng thái con của các section lớn. Trạng thái có dữ liệu của bảng BĐS còn cần kiểm chứng khi API trả bản ghi cho bộ lọc đang dùng.

Console có cảnh báo Ant Design deprecated props/findDOMNode, circular references, TinyMCE evaluation/license và Next Image logo. Các cấu hình/callsite gốc này đã tồn tại; không coi console là sạch. Không quan sát crash trong các luồng đã kiểm tra. Chi tiết thông báo: `browser-console.json`.

Có URL asset Figma tạm thời tồn tại sẵn ở `src/lib/pages/home/index.tsx`, ngoài bốn route đang triển khai; không sửa ngoài phạm vi. Asset mới của lần này đều là file local.

## Kết quả kiểm tra tự động

- Production smoke: bốn route admin trả 307 khi chưa đăng nhập; ba SVG mới trả 200 (`production-smoke.json`).
- TypeScript: **PASS**, `npm run type-check` (`typecheck.log`).
- Test hiện có: **22/22 PASS**, news validation và client-error permissions/persistence (`tests.log`). Đây không phải bộ E2E đầy đủ của bốn trang.
- Lint toàn repo: **FAIL có sẵn — 17 errors, 43 warnings** (`lint.log`). Đã so với bản nguồn ban đầu: cùng 17/43; không thêm diagnostic mới. Sáu file mới/sửa được kiểm riêng: PASS (`changed-files-lint.log`); news listing vẫn có warning `handleInputConfirm` chưa dùng từ trước.
- Production build: **PASS**, `next build` (`build.log`). Đã chạy `bun copy-files.ts` và xác nhận asset/static được copy vào standalone (`package.log`); bỏ qua bước `npm i` không cần thiết của script build.
- React Doctor: lần chạy bổ sung không hoàn thành do registry không resolve trong sandbox; log ở `react-doctor.log`. Một lần retry trước đó bị automatic approval review chặn vì hạn mức, không phải đánh giá thao tác không an toàn. Không báo điểm React Doctor.

Build có cảnh báo không tải được stylesheet Google Fonts để tối ưu trong môi trường build; đây không làm build thất bại. Font web hiện vẫn phụ thuộc tài nguyên ngoài như cấu hình ban đầu.

Không tuyên bố pixel-perfect. Các khác biệt dữ liệu, tài khoản/avatar, tổng số và ảnh bài viết tiếp tục lấy từ API; không sửa nội dung động để bắt chước mẫu Figma.
# Cập nhật mới nhất

Vòng dùng mock data theo yêu cầu mới của người dùng: xem [UI comparison](mock-ui-comparison.md), ảnh `screenshots/mock-before/`, `screenshots/mock-after/` và overlay `screenshots/mock-comparison/`. Các nội dung bên dưới là lịch sử các vòng trước.

