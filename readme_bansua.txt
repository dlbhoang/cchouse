C.C.HOUSE - DANH SACH CAC SUA DOI GIAO DIEN THÊM BĐS
Ngay: 07/12/2026

BAN VE DOI CHIEU
- Frame: https://www.figma.com/design/210ENIOGEJaZnz6be1e2Az/C.C.House?node-id=173-10394&m=dev
- Da doi chieu truc tiep bang anh frame "Thêm mới BĐS / Chỉnh sửa BĐS" trong workspace.

DA SUA
1. Theo ban ve frame 173-10394: bo checkbox "1 chiều" khoi muc "Vị trí" vi giao dien ban ve khong hien thi truong nay.
2. Loai bo ba placeholder mac dinh "Số lần rẽ"/"Lần rẽ 1"/"Lần rẽ 2" khi chua chon vi tri.
3. Chi hien thi "Số lần rẽ" va cac o "Lần rẽ..." khi chon vi tri "Hẻm".
4. Khi doi vi tri "Mặt tiền"/"Hẻm", cach hien thi so duong va cach mat tien chuyen dung.
5. Nhãn diem kich thuoc ro rang: "Chiều rộng thực tế", "Chiều dài thực tế", "Mặt hậu thực tế";
   phan kich thuoc theo chung nhan dung "theo CN".
6. Giu thong tin so lan re va danh sach AlleyValues khi thay doi so lan re.
7. Du lieu khach hang: da co tim kiem so dien thoai va goi y ten/sdt tu danh sach khach hang.
   Khi chon SĐT goi y, ten khach hang tuong ung duoc dien vao form.
8. Anh: da co thao tac xoay trai/xoay phai, lat ngang/dọc, phong to/thu nho trong preview.
9. Hien thi thong bao: bo hien thi HTML raw trong popup va danh sach thong bao; hien thi van ban noi dung sach se hon.
10. Them test kiem tra trang thai vi tri, so lan re, nhan kich thuoc va noi dung thong bao.

E2E MUC 2. LOAI HINH / VI TRI
- Trang thai mac dinh: khong hien thi checkbox "1 chiều".
- Trang thai mac dinh: khong hien thi placeholder "Số lần rẽ"/"Lần rẽ".
- Chon "Hẻm": hien thi "Cách mặt tiền (m)" va "Số lần rẽ".
- Chon "Mặt tiền": tro lai "Độ rộng đường (m)" va an "Số lần rẽ".

E2E DROPDOWN VA MODAL
- Dropdown "Vị trí": da mo thanh cong; co dung 2 lua chon "Mặt tiền", "Hẻm"; popup co the dong bang Esc.
- Dropdown "Loại BĐS": da mo thanh cong va hien danh sach API.
- Da mo/thu modal "Độc quyền?": 512px, co nut "Hủy" va "Xác nhận", dong qua nut Hủy.
- Da mo modal "Xác nhận vị trí trên bản đồ": modal 1152px, toan bo ban do va thanh tim kiem hieu thi.
- Modal ban do gio gioi han theo viewport: rong toi da 1152px va chieu cao iframe co the thu lai tren man hinh nho.

E2E RESPONSIVE LAPTOP VA PC
- 1366x768 (14 inch): khong tran ngang, thong tin van hien trong 4 cot o muc Vi tri va 5 cot o khu Dia chi.
- 1536x864 (15.6 inch): khong tran ngang; padding va kich thuoc cot duoc thu gon.
- 1920x1080 (16 inch/PC 24 inch): khung noi dung gioi han 1600px, noi dung khong trai qua rong.
- 2560x1440 (PC 27 inch): khung noi dung duoc can giua va gioi han 1600px; khong tran ngang.
- Modal ban do: toi da 1152px, tinh toan lai chieu cao theo viewport.
- Modal doc quyen: toi da 512px va luon cach 16px hai ben tren man hinh nho.
- E2E lai trang them moi tren 1366x768, 1536x864, 1920x1080, 1920x1200,
  2560x1440 va 2560x1600; phat hien footer rong hon vung form 28px do width 100%
  cong voi le trai, lam body scrollWidth vuot viewport 12px.
- Sua footer trang tao moi gioi han 1600px va can giua cung shell; khong tran
  ngang va khong lech khoi khung noi dung tren man PC lon.

DROPDOWN CHO NHAP TIM KIEM
- Cac dropdown dung chung SelectBase da bat showSearch va loc theo label/slug.
- Loai BDS, Vi tri, Hướng, Tinh huyen xa, Khach hang, Phap ly, Trang thai nha va Noi that co the nhap de tim.
- Muc Số phòng/Số toilet da bat nhap tim kiem tren danh sach va van giu nut nhap them so moi.
- Don vi gia da bo che readonly; co the mo va nhap/tim don vi.

TRUONG CHI TIET DIA CHI
- Placeholder "Chi tiết" luon hien thi trong dropdown nho, khong bi an khi chua focus.
- Ty le Số nhà / Chi tiết da tang tu 68/32 hoac 70/30 len 62/38 de chu va mui ten du dien tich.
- Khi chua co toa do: modal hien dung trang thai "CHƯA CÓ THÔNG TIN TOẠ ĐỘ".
- Nut "Thêm địa chỉ cũ": hien thi them truong ten duong va so nha thu hai noi tiep trong form, khong mo modal rieng.

PHAM VI CHUA XAC NHAN TU FIGMA
- Figma URL duoc cung cap tra ve 401 trong phien trinh duyet hien tai, nen khong the xac nhan
  pixel-perfect hoac doc thuoc tinh layout/spacing tu frame.
- Doi chieu duoc thuc hien truc tiep tren trang live localhost:3003 va cac ghi chu trong PDF.

Kiem tra:
- node --test tests/property-address.test.cjs tests/notification-workflow-api.test.cjs
- npm run type-check
- npm run lint

E2E KIEM TRA LAI SAU KHI SUA RESPONSIVE
- Trang Quản lý nhà bán va form Thêm mới duoc do lai tai 1366x768, 1536x864,
  1920x1080, 1920x1200, 2560x1440 va 2560x1600.
- Body scrollWidth bang dung viewport o ca 6 kich thuoc; footer trang tao moi
  can cung shell toi da 1600px, khong con tran ngang.
- Khu Loại hình / Vị trí hien 4 cot, Diện tích / Hiện trạng hien 5 cot va
  Khách hàng / Giá hien 4 cot tren cac kich thuoc da thu.
- Chon Hẻm, dat 2 lan re, chuyen sang Mặt tiền roi chon lai Hẻm: so lan re va
  hai truong Lần rẽ duoc giu; checkbox 1 chiều khong xuat hien.
- Bam Thêm mới voi form trong chi hien validation tai cho va khong gui request API.
- Danh sach thong bao hien thi van ban, khong lo the HTML tho.

BO SUNG SUA LOI PDF - ANH VA GIO HANG
- Them nut "Cắt ảnh" tren anh da tai len o form; nguoi dung keo chon vung anh,
  xem truoc va ap dung cat. Anh moi duoc tai len truoc khi thay the anh cu trong form.
- Toa do vung cat duoc gioi han trong anh va quy doi tu kich thuoc hien thi sang
  kich thuoc anh goc; khong cho ap dung neu vung cat khong hop le.
- Nut cat hien loi neu khong tao/tai duoc anh, giu nguyen anh hien tai de nguoi dung
  co the thu lai.
- Nut luu/bo luu BĐS hien trang thai dang xu ly, khoa bam lap lai va dong bo lai
  danh sach sau khi API thanh cong.
- Gio hang hien trang thai dang tai; neu khong tai duoc thi hien loi va nut "Thử lại".
- Sua loi 404 khi luu gio hang: frontend truoc do goi nham
  UserAdmin/ToggleSaveProp; backend khai bao endpoint tai Me/ToggleSaveProp.
  E2E voi API mock da ghi nhan PUT /api/proxy/Me/ToggleSaveProp/48979; khong ghi
  thay doi len gio hang that.

GIOI HAN CHUA THE XAC NHAN / CAN BACKEND
- Da bo sung API va schema cho lich nhac dung chung admin/thu ky; migration moi da tao
  nhung chua apply vao database. Xem phan "GHI CHU & LICH NHAC" ben duoi.
- Tim khach hang theo hai so dien thoai trong PDF nhan HTTP 200 nhung khong co ban ghi
  khop; chua du du lieu de xac nhan tu dong dien ten.
- Chua xac nhan day du upload anh cat voi backend that. Crop geometry va cac kiem tra
  hoi quy frontend ben duoi da chay thanh cong.

KIEM TRA BO SUNG
- node --test tests/image-crop-geometry.test.cjs tests/property-address.test.cjs tests/notification-workflow-api.test.cjs
- npm run type-check
- npm run lint

KET QUA E2E DOI CHIEU PDF - 07/12/2026
- Quan ly nha ban va form them moi khong tran ngang tai 1366x768, 1536x864,
  1920x1080 va 2560x1440.
- Form validation duoc hien tai cho; E2E bam "Thêm mới" tren form trong va ghi nhan
  0 request POST tao BĐS, khong tao du lieu that.
- Vi tri: chon Hẻm, dat 2 lan re va gia tri 3/5, chuyen qua Mặt tiền roi chon lai
  Hẻm van giu cac gia tri; khong co checkbox "1 chiều".
- Crop anh da duoc thao tac voi PNG fixture va route upload gia lap; preview thay doi,
  khong upload fixture len backend that.
- Danh sach thong bao dang hien khong lo HTML raw. Thong bao ID 46632 trong PDF
  khong co trong du lieu hien tai nen chua the xac nhan modal cua dung thong bao do.
- E2E chon duoc tinh Lào Cai (ma 65), huyen Yên Bình (ma 718) va xa Đại Minh
  (ma 5793); danh sach quan/huyen va phuong/xa co du lieu. Dropdown ten duong cua xa
  nay bao "Khong co du lieu", nen chua the xac nhan day du dia chi/ID trong payload tao BĐS.
  Khong gui request tao BĐS; can thu lai voi dia ban co danh muc duong day du.

GHI CHU & LICH NHAC
- Them trang /admin/reminders cho role admin va thu ky (role 1/2), co the tao, sua,
  bat/tat va xoa ghi chu/su kien dung chung.
- Cho phep dat ngay su kien mot lan hoac lap hằng nam; danh dau sinh nhat tu dong bat
  lap hằng nam. Neu sinh nhat 29/02 roi vao nam khong nhuan, ngay nhac duoc tinh la 28/02.
- Cho phep chon nhac trong ung dung truoc 1 ngay va/hoac 14 ngay; worker chay luc 08:00
  gio Viet Nam, chi gui den admin/thu ky va co unique key chong gui trung theo su kien.
- Tao migration 20261207115639_AddAdminReminderSchedule cho hai bang
  tblAdminReminder va tblAdminReminderDispatch; chua ap dung migration vao database.
- Khong gui Telegram; thong bao duoc tao truc tiep trong he thong va gan den tai khoan role 1/2.

KIEM TRA LICH NHAC
- Backend build thanh cong; migration duoc scaffold va tao SQL script, khong ket noi
  hoac thay doi database that.
- Frontend npm run type-check va npm run lint deu thanh cong.
- React Doctor quet workspace va bao cac canh bao ton tai o nhieu file khac; khong phat
  hien chan doan moi tren trang admin-reminders.
- Can apply migration qua quy trinh deploy truoc khi su dung API tren moi truong that.

E2E KIEM TRA TRUC TIEP FORM THEM BDS - 07/12/2026
- Thao tac tren trang /admin/property/add, khong tao hoac cap nhat BĐS that.
- Dropdown Vị trí mo duoc va co dung hai lua chon Mặt tiền/Hẻm.
- Chon Hẻm, dat Số lần rẽ = 2 va Lần rẽ 1/2 = 3/5; chuyen sang Mặt tiền thi an cac truong
  lan re va hien Độ rộng đường (m); chuyen lai Hẻm van giu dung ca 3 gia tri.
- Khong co checkbox "1 chiều" trong form.
- Cac nhan kich thuoc hien ro Chiều rộng thực tế, Chiều dài thực tế, Mặt hậu thực tế
  va cac truong theo CN.
- Tai 1366x768, 1536x864, 1920x1080 va 2560x1440, document/body scrollWidth bang
  chinh viewport; khong tran ngang.
- Bam "Thêm mới" khi form trong chi hien validation tai cho; E2E ghi nhan 0 request
  POST/PUT/DELETE toi /api/proxy/, khong tao du lieu that.
- E2E nhap so test phat hien truong Dien thoai chua phat sinh GET Customer; da bat
  showSearch va tat loc client-side khi co onSearch de goi y tu API duoc hien thi.
  Chua the chay lai browser sau sua vi phien dang nhap het han; can dang nhap va xac
  nhan lai voi so dien thoai co ban ghi duoc chia se de kiem tra auto-fill ten.
- Hai so trong PDF khong co ban ghi khop theo lan kiem tra du lieu truoc; chua the
  xac nhan goi y va auto-fill ten voi chinh hai so nay.
- Sau khi reload de xoa du lieu test, phien dang nhap het han/chuyen huong ve /login;
  khong tiep tuc thao tac cac trang khac. Crop anh, gio hang va tao thong bao khong duoc
  thao tac lai trong phien nay; xem cac ket qua E2E/regression da ghi o cac muc truoc.
- Sau thay doi tim kiem khach hang: npm run type-check, npm run lint va 36 test PDF-related
  deu pass. React Doctor van bao 20 canh bao o cac file khac trong workspace; khong bao
  loi moi tren MultiplePhoneNumber.

KIEM TRA BO SUNG BACKEND VA FORM EDIT - 07/12/2026
- Tao smoke test backend rieng voi repository in-memory, khong ket noi database that:
  validator tu choi SĐT nhan vien trung sau chuan hoa +84, tu choi SĐT SIM cong ty trung,
  chap nhan SĐT hop le khong trung va khong ap quy tac create-only khi sua BĐS cu.
- Lenh: dotnet run --project tests/PropertyPhoneValidationSmoke/PropertyPhoneValidationSmoke.csproj
  trong cchouse_api_core_v2; ket qua pass.
- E2E form sua BĐS 48979: GET chi tiet duoc mock de tra PropAddress.IsOneWay=true; field
  checkbox an co checked=true. Bam "Lưu thay đổi" va bat request PUT gia lap: payload
  gui IsOneWay=true. PUT duoc mock HTTP 200; khong co POST/PUT/DELETE nao khac, khong ghi
  thay doi len backend that.
- Da thay API Ant Design deprecated tren luong Quan ly nha ban/form: popupRender,
  popupMatchSelectWidth, classNames.popup.root, onOpenChange, destroyOnHidden; thay
  InputNumber.addonAfter bang Space.Compact va Card.bordered bang variant.
- Tai lai va thao tac E2E sau sua khong con ghi nhan warning useForm hoac cac warning
  deprecated Ant Design tren luong nay. Anh upload/xoay da duoc kiem tra bang route mock
  o muc E2E truoc; khong gui anh len backend that.
- Kiem tra lai: node --test tests/*.cjs (109 pass, 0 fail), npm run type-check PASS,
  npm run lint PASS (772 files). Backend smoke PASS; dotnet van hien canh bao package
  AutoMapper/ImageSharp da ton tai, khong phat sinh loi build.
- Gioi han: smoke test dung so dien thoai mau va repository in-memory, khong kiem tra
  so nao trong CSDL that; khong truy van Zalo. Muon xac minh so cu the trong he thong
  that can quy trinh test duoc phe duyet, khong dung POST/PUT du lieu that.

KIEM TRA BO SUNG BAO LOI MARKDOWN - 07/12/2026
- Da xem ca 7 anh nhung trong Báo lỗi cchouse.md. Form hien tai khong con checkbox
  "1 chiều"; muc Vị trí va Khách hàng/Giá da duoc kiem tra truc tiep, cac truong canh
  hang tren giao dien desktop.
- Retest tim khach hang bang so test 0000000000: giao dien gui GET
  /api/proxy/Customer?search=0000000000&pageSize=10&pageIndex=1. Dung response API
  gia lap (E2E fixture, khong doc/ghi khach hang that), chon goi y "E2E Khách thử"
  da tu dien dung ten vao "Người liên hệ". Cac so dien thoai that trong bao cao van
  chua co ban ghi khop theo lan tra du lieu truoc.
- Da sua nhan kich thuoc trong modal chi tiet va preview: cac kich thuoc Width/Length/
  BackSide duoc ghi ro la "thực tế"; cac so do phap ly trong preview ghi "theo CN".
  Form them/chinh sua da co nhan phan biet tu truoc.
- Anh thong bao hien thi HTML raw da duoc doi chieu voi component popup/chi tiet:
  ca hai dung notificationPlainText. ID 46632 khong co trong du lieu hien tai theo lan
  kiem tra truoc, nen chua the thao tac truc tiep dung mau thong bao do.
- Loi tao BĐS trong anh 2 chua xac nhan voi backend that. E2E o dia chi cu Lào Cai /
  Huyện Yên Bình / Xã Đại Minh cho thay danh muc duong cu khong co du lieu. Da thu
  luong sau sap nhap voi phuong Bảo Ái, duong Trần Nguyên Đán va so nha test:
  form qua duoc validation dia chi; POST Property duoc chan va mock 422 de khong ghi
  database. Payload co DistrictId=60, WardId=1128, StreetId=124460, ProvinceId=65
  va AddressNumber=E2E-ADDR-01. Luong nay khong gui ID=0; van can kiem tra backend
  that va dung khu vuc trong anh bao loi truoc khi ket luan da fix hoan toan.
- Cac noi dung khac trong bao cao (crop anh, gio hang, lich nhac va bao toan so lan re)
  da co ket qua va gioi han xac minh o cac muc phia tren; khong lap lai thao tac ghi du lieu.
- Bo sung test nhan kich thuoc tren detail/preview va test HTML trong modal chi tiet.
- Kiem tra sau bo sung: node --test tests/property-address.test.cjs
  tests/notification-workflow-api.test.cjs; npm run type-check; npm run lint.
- React Doctor quet lai 151 file, bao 20 canh bao hien huu tren workspace (score 45/100);
  khong co canh bao moi lien quan den thay doi nhan kich thuoc hay xu ly HTML modal.

SIET KIEM TRA SO DIEN THOAI KHI TAO BDS
- Bat buoc nhap so di dong Viet Nam hop le cho moi loai lien he, bao gom "Tim chu";
  da bo gia tri gia lap 0000000000. Luong chinh sua duoc giu tuong thich voi du lieu cu.
- Chuan hoa so nhap co dau cach/ky tu phan tach va ma quoc gia +84/0084 ve dang 0xxxxxxxxx
  truoc khi tao BDS; tu choi so sai dau so, sai do dai va so trung sau chuan hoa.
- Backend doi chieu so da chuan hoa voi so dien thoai nhan vien va SIM cong ty tren moi
  loai lien he khi tao moi; khong tu dong dien so nhan vien khi chon "Nhan vien cong ty".
- Validator frontend hien loi that neu so khong hop le, thay vi goi ca callback loi va thanh cong.
- Chua xac minh so dang hoat dong hay quyen so huu; chinh sach hien tai khong dung OTP.
  Zalo khong co API cong khai de tra cuu tai khoan theo so dien thoai; khong thuc hien
  tra cuu Zalo. Muon xac minh so can tich hop OTP/SMS hoac Zalo OA chinh thuc, co uy quyen.
- Them test helper cho chuan hoa +84/0084 va tu choi placeholder/dau so khong hop le.
- Kiem tra: 18 test Node lien quan deu pass; npm run type-check va npm run lint pass;
  dotnet build cchouse.Domain/cchouse.Domain.csproj thanh cong. Build backend van hien
  cac canh bao NuGet/ImageSharp, AutoMapper va warning C# co san.
- Chua gui request tao BĐS len backend that va chua truy van/ghi du lieu that trong lan nay.

BO SUNG SUA CAC RUI RO QA - 07/12/2026
- G2: Khi danh muc duong rong, dropdown va loi validation noi ro khong the tao BĐS voi
  dia ban nay; can bo sung danh muc thay vi gui ID gia. Chua thay doi co che tao duong tu do.
- G7: Giu IsOneWay trong hidden Form.Item dang checkbox de bao toan gia tri khi sua BĐS cu,
  khong hien checkbox tren form theo lua chon da xac nhan.
- G1/A8: Validator dinh dang va bat buoc so di dong chi ap dung khi tao moi. Luong sua
  khong con chan so legacy sai dinh dang chi vi format; phone duplicate/staff checks van
  duoc backend kiem tra khi tao moi. SĐT + ten moi tiep tuc duoc luu trong contact cua BĐS,
  khong tao Customer rieng.
- G3: Them modal xoay/lật; thao tac duoc render vao canvas va upload thanh file moi truoc
  khi thay the file hien tai. Neu load/canvas/upload loi, file cu duoc giu.
- G5: Them CalendarType Solar/Lunar va cac truong ngay/thang/nam am lich. Lich am duoc
  chuyen sang ngay duong Viet Nam de tinh ngay gui; neu ngay 30 am lich roi vao thang
  29 ngay, lan lap nam do lui ve ngay 29. Migration duoc cap nhat nhung CHUA apply.
- G6: Cot SĐT can tren dau hang va select tag co chieu cao toi thieu 40px; chua do lai
  bang browser qua cac viewport sau thay doi.
- G10: Xu ly ngat dong block/br, alt cua img va entity (bao gom Agrave, Uacute, eacute,
  nbsp, amp) trong browser va fallback khong DOMParser.
- Test moi: notification exact sample, giu IsOneWay, duong rong, phone legacy edit va
  upload transform persistence.
- Kiem tra sau bo sung: node --test tests/*.cjs: 109 pass, 0 fail; npm run type-check
  PASS; npm run lint PASS (772 files); dotnet build cchouse.Domain PASS (86 warnings,
  0 errors); dotnet build cchouse.Infrastructure PASS (102 warnings, 0 errors);
  AdminReminderSmoke PASS cho ngay Tet 2026 (17/02), 10/3 am 2026 (26/04), lap Tet 2027
  (06/02), unique index va SQL migration columns.
- Migration chua apply; khong gui POST/PUT/DELETE den backend that. Chua chay lai browser
  E2E do chua co phien dang nhap hop le; can retest xoay/lật, can hang va edit BĐS legacy.

E2E QUAN LY NHA BAN - CHAN SO DIEN THOAI GIA
- Tim kiem "48979" tren /admin/property: autocomplete tra ve BĐS E2E-20261205-2328;
  chon goi y loc con dung 1 ket qua. Mo trang chi tiet va cac tab Hinh anh/video,
  Dien thoai thao tac duoc.
- Phat hien ban ghi E2E cu co CustomerPhone gia 0000000000: tab Dien thoai truoc day
  hien 0000000*** va truy tim 4 BĐS theo so gia.
- Da loc so khong hop le khoi hien thi dien thoai, va chan goi API/tim kiem BĐS lien quan
  neu khong co so hop le. Tab hien "Chưa cập nhật" va thong bao chua co SĐT hop le.
- Retest E2E tren tab Dien thoai va modal "Tìm chủ": khong hien so gia, khong hien ket qua
  4 BĐS va khong gui truy van tim kiem voi 0000000000. Khong tao/sua/xoa BĐS.
- Ban ghi cu tren backend khong bi sua; thay doi chi ngan UI xem/tra cuu placeholder.
- Retest: 18 test Node pass, npm run type-check va npm run lint pass.

E2E KIEM TRA LAI SAU CAC SUA QA - 07/12/2026 20:42
- Mo trang /admin/property, vao form /admin/property/add va thao tac tren giao dien dang
  nhap. Khong bam "Thêm mới" hoac "Lưu thay đổi"; khong tao hay cap nhat BĐS.
- Chon loai lien he "Tiêu dùng": truong Dien thoai hien thi va cho nhap. Nhap so test
  "123" hien loi "Số điện thoại 123 không hợp lệ"; xoa gia tri hien loi bat buoc. Khong
  kiem tra trung SĐT voi nhan vien tren backend trong lan E2E nay.
- Chon Lào Cai / Huyện Yên Bình / Xã Đại Minh: dropdown Tên đường hien thong bao danh
  muc chua co du lieu; go ten test khong tao lua chon/catalog ID. Khong gui form.
- Mo chi tiet va form chinh sua cua BĐS test 48979: form mo duoc, chi tiet hien "2 chiều",
  khong thay checkbox "1 chiều" tren giao dien va khong co loi phone-format khi mo form.
  Fixture nay khong phai IsOneWay=true, nen chua xac nhan round-trip gia tri true qua luu.
- Khong bam nut gui/lưu; chi thao tac GET va state local cua form. Chua xac nhan POST/PUT
  that, so trung voi nhan vien, upload anh, hay edit du lieu phone legacy bang backend.
- Console co warning useForm chua ket noi Form va mot so API Ant Design deprecated; can
  theo doi rieng, khong lam dung luong smoke test nay.
