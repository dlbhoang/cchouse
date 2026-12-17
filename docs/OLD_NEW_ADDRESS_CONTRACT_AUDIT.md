# Kiem toan hop dong dia chi OLD/NEW cho bat dong san

Ngay kiem toan: 2026-11-25. Pham vi: ma nguon frontend `cchouse_admin_website_v2`, backend `cchouse_api_core_v2`, EF model snapshot. Khong goi API ghi, khong chay SQL ghi, khong tao migration. Cac duong dan backend duoi day tinh tu goc `../cchouse_api_core_v2/`.

## Ket luan nhanh

Hop dong hien tai **khong tao duoc OLD-only**. `tblPropAddresses.DistrictId/WardId/StreetId` la `int NOT NULL` theo EF snapshot, validator bat buoc ca ba, va service luon tai ba quan he NEW khi tao. OLD hien luu rieng bang bon cot nullable, khong co FK OLD duoc cau hinh trong EF. Khong the chi sua validator; can migration cho rieng ba cot `tblPropAddresses` va xu ly doc, quyen, tim kiem, cap nhat.

**Chua du can cu de thuc thi migration**: khong co ket noi database DEV trong cau hinh local (`cchouse.api/appsettings.Development.json:25-27` deu rong). EF snapshot khong chung minh schema hoac du lieu DEV dang chay. Quy tac quyen theo quan OLD cung can owner san pham xac nhan truoc khi cho record OLD-only hien thi voi nhan vien.

## Luong hien tai

```mermaid
flowchart LR
  F[Form OLD bat buoc; NEW tuy chon] --> P[POST/PUT Property]
  P --> D[PropRequest.PropAddress]
  D --> V[PropAddressValidator + AddressBaseDtoValidator: NEW bat buoc]
  V --> S[PropService.AddOrUpdate]
  S -->|Create: load District/Ward/Street NEW| E[tblPropAddresses]
  S -->|Update: load entity theo address Id, bo qua map address request| E
  E --> R[PropAddressMapper: DisplayAddress tu NEW]
  R --> L[List/detail/search/map/access]
```

Frontend nap response vao form va gui lai `PropAddress` day du (`src/lib/components/admin/property/form/propAddEdit/index.tsx:188-208,214-261`). OLD fields bat buoc tren UI khi chua bat cong tac NEW; NEW fields duoc an/hien bang cong tac (`.../addressInfo/index.tsx:54-76`). `DistrictId` la hidden input; form khong the hien tai phan biet NEW vang mat, null do UI, hay xoa NEW co chu y. `propertyApi.add/update` goi API that (`src/services/api/property/propertyApi.ts:78-84`). Backend `PropertyController.cs:53-68` chay `CheckExist` truoc `Post/Put`, sau do base controller moi goi service.

## Lu tru va nullability

| Bang/cot | EF snapshot | Nguon / y nghia |
| --- | --- | --- |
| `tblPropAddresses.OldAddressNumber` | `nvarchar(max) NULL` | So nha OLD, `tblPropAddress.cs:30` |
| `tblPropAddresses.OldDistrictId`, `OldWardId`, `OldStreetId` | `int NULL` | ID danh muc OLD, `tblPropAddress.cs:31-33`; khong co navigation/FK OLD trong model |
| `tblPropAddresses.AddressNumber` | `nvarchar(max) NULL` | So nha NEW hien tai (`AddressBase.cs:11`) |
| `tblPropAddresses.DistrictId`, `WardId`, `StreetId` | `int NOT NULL`; FK required | NEW (`AddressBase.cs:12-14`); snapshot `:1830,1925,1943,4453-4475` |
| `tblPropAddresses.SecondStreetName`, `SecondAddressNumber` | nullable | Dia chi duong thu hai; migration `20261123000100_AddPropertySecondAddress.cs:11-12` |
| `tblProps` -> `tblPropAddresses` | Quan he property/address | `tblProp.PropAddress`; xac minh FK va cardinality tren DEV truoc migration |

Nguon schema: `cchouse.Infrastructure/Migrations/cchouseContextModelSnapshot.cs:1792-1959,4453-4475`. OLD columns da co trong snapshot migration dau (`20250117061542_InitialMigration.Designer.cs:1235-1244`), khong phai schema moi. `AddressBaseConfiguration.cs:20-33` cau hinh FK chung theo district/ward/street; snapshot property hien ghi cascade required, can doi chieu configuration runtime va `sys.foreign_keys` DEV. Chi co ID va ten trong danh muc OLD: neu danh muc duoc sua, ten hien thi khong phai snapshot nguyen van. Can xac minh yeu cau "bao toan nguyen van" co can them textual snapshot rieng hay khong; khong tu tao mapping.

## Phu thuoc va tac dong

| Thanh phan | Phu thuoc hien tai / rui ro OLD-only | Thay doi toi thieu de de xuat |
| --- | --- | --- |
| DTO/validation | `AddressBaseDto.cs:8-10` la `int`; `AddressBaseDtoValidator.cs:10-22` bat buoc NEW; `PropAddressValidator.cs:10-20` bat buoc so nha NEW hoac thua/to; `PropAddressDtoValidator.cs:19` dung validator chung | Tao quy tac property rieng: OLD district/ward/street va so nha OLD (hoac thua/to theo loai dat) bat buoc; NEW la ca bo hop le hoac khong co. Khong no'i long validator Apartment. |
| Entity/EF | `AddressBase.cs:12-14` la non-null `int`, `tblPropFeed` cung ke thua (`tblPropFeed.cs:10`); snapshot property FK required | Chi property duoc nullable; khong doi base/Feed/Branch hang loat. Can xac minh cach override EF property va navigation rieng hoac tach property address model truoc khi code. |
| Create | `PropService.cs:783-811` luon load NEW; `:814-839` tao property, images | Khi NEW vang mat, luu null; khi NEW day du, validate ID ton tai va quan he province/district/ward/street. Khong suy ra NEW tu OLD. |
| Update | `PropService.cs:786-798` map request roi thay bang entity cu; `:808-810` lai tao keys tu request; `:842-877` khong map address request vao entity loaded | Load address cua `id` property va kiem tra ownership; apply OLD truong nao duoc phep sua, giu NEW cu neu request khong co NEW; cap nhat NEW chi khi explicit. Dong bo address number keys tu gia tri thuc su da luu; history dung before/after thuc. |
| Duplicate | `PropertyController.cs:53-68` goi `CheckExist`; `PropService.cs:732-762` chi so NEW + district/street | Dinh nghia duplicate OLD-only bang OLD district/ward/street/number (hoac thua/to) va TransType; khong gop ban ghi chi do null NEW. |
| Read/list | `PropAddressMapper.cs:20-24,35-59` dereference NEW, `DisplayAddress` tu NEW; `PropService.cs:287-375` tra list va ghi de ward/district response theo merge | Null-safe mapping; OLD la display chinh. Khong ghi de ten NEW/OLD theo merge trong response. Detail `PropService.cs:462-474` dung mapper cung. |
| Search/filter/map | `PropService.cs:191-242,496-546` search/filter NEW; `:581-645` check-address/access projection; `:905-930` map projection NEW | Them tim kiem OLD rieng; dinh nghia bo loc OLD/NEW ro rang. Null-safe projection. Ban ghi khong co toa do khong nen duoc dua vao map. |
| Quyen | `PropService.cs:217-278,649-655` va `UserAdminService.Policy.cs:36-70` dua vao NEW DistrictId | Quyet dinh quyen OLD-only theo OLD district ID hay hidden cho role han che; kiem tra catalog ID cung he quyen. Khong cho null bo qua gioi han. |
| Shared consumers | `AddressBase` dung boi `tblPropFeed`, validator chung dung boi Apartment; `AddressBaseConfiguration` dung Feed | Khong sua shared base/validator neu chua co regression test Feed/Apartment. |
| Export/website | Khong thay endpoint export property rieng trong `PropertyController.cs`; website/clipboard/compare frontend doc `DisplayAddress`, `DistrictName` | Tim toan bo consumers duoc trien khai va test gia tri null/OLD-primary truoc release; khong xem viec khong co export endpoint la khong co export o he thong ngoai. |

## Hop dong de xuat

1. **Create, khong gui NEW:** `PropAddress.NewAddress` vang mat (contract moi), luu ca bo NEW null. OLD bat buoc: `OldDistrictId`, `OldWardId`, `OldStreetId` hop le; `OldAddressNumber` khong rong cho nha, hoac cap thua/to dat theo quy tac nghiep vu duoc xac nhan. `ProvinceId` hien la response DTO khong phai cot trong `tblPropAddresses`; xac minh province qua old district.
2. **Create, NEW du:** gui object NEW day du; validate ca ba ID va so nha/land rule, tinh nhat quan catalog, luu dung gia tri nguoi dung gui. Khong lay OLD de bo sung NEW.
3. **Update, khong gui NEW:** giu nguyen toan bo NEW trong DB. Voi API `PUT` form day du hien tai, can presence indicator ro rang (`NewAddressUpdateMode`/object nullable) hoac endpoint PATCH rieng; khong dung `0`/null de doan y dinh. Tuong thich client cu: payload NEW hop le van duoc xu ly nhu hien tai.
4. **Update NEW co chu y:** chi thay bo NEW khi explicit mode + du cac truong, giu OLD nguyen van neu khong co OLD update. Xoa NEW (neu cho phep) phai la thao tac explicit rieng, khong suy tu omit/null.
5. **NEW thieu mot phan:** tra validation 400 voi ten truong cu the, khong ghi mot phan. **OLD thieu/sai:** tra 400, khong tao/cap nhat. Chinh sach cap nhat OLD can xac nhan: neu cho phep, chi thay truong OLD nguoi dung chu dong sua va ghi audit; neu "khong thay doi OLD" la tuyet doi, cam OLD update sau create.

Can giu API `POST/PUT Property` va response shape tuong thich, bo sung truong contract cho y dinh NEW o DTO property. Tranh bien property OLD thanh NEW theo `MergedToWards`. Mappers phai giu ID/ten OLD va NEW tach biet, `DisplayAddress` uu tien OLD; fallback NEW chi cho legacy record chua co OLD, khong ghi DB.

## Migration va rollback (chua thuc hien)

Truoc khi duyet, chay **chi doc tren DEV**: `sys.columns` (`tblPropAddresses` nullability), `sys.foreign_keys` (delete action), `__EFMigrationsHistory`, dem record theo to hop OLD/NEW null, dem ID OLD khong tim thay danh muc, kiem tra FK property-address va record NEW khong day du. Doi chieu snapshot voi schema DEV; connection `devContext` hien rong (`IServiceCollectionExtensions.cs:123-125`). Tuyet doi khong in credential ra bao cao.

Neu DEV xac nhan giong snapshot: migration chi `ALTER COLUMN DistrictId/WardId/StreetId NULL` cho `tblPropAddresses`, drop/recreate FK/index neu SQL Server/EF yeu cau, giu nguyen du lieu va delete behavior sau khi quyet dinh. Khong sua cot Feed/Apartment, khong backfill NEW. Deploy code null-safe va quyen theo thu tu tranh doc loi truoc khi tao OLD-only; chay smoke test tren DEV. Rollback code truoc; rollback schema ve `NOT NULL` **chi khi khong co ban ghi NEW null**, hoac sau khi da di chuyen/luu ban ghi OLD-only bang quy trinh duoc duyet. Khong tu gan ID gia de rollback. Can backup/snapshot DEV truoc migration; production nam ngoai pham vi giai doan nay.

## Test matrix de trien khai sau phe duyet

| Tinh huong | Ket qua can xac minh |
| --- | --- |
| Create OLD-only | 201; DB OLD dung gia tri nhap, NEW ca bo null; detail/list OLD-primary |
| Create OLD + NEW day du | Ca hai bo dung gia tri nhap; khong tu doi/ghi de |
| Create OLD thieu/sai; NEW thieu mot phan | 400, khong co property/address/file moi |
| Update metadata, omit NEW | NEW va OLD byte-for-byte giu nguyen |
| Update OLD co chu y | OLD doi dung truong duoc phep; NEW giu nguyen; history dung |
| Update NEW co chu y | NEW doi du bo, OLD giu nguyen; keys/duplicate/history dung |
| Read NEW null / NEW thieu mot phan (fixture DB) | Detail/list/check-address/map khong exception, khong hien `null`/`undefined` |
| Tim kiem/loc OLD-only | Ket qua dung OLD criteria va quyen; khong lo record ngoai pham vi |
| Legacy NEW-only | Hien thi fallback, update khong lam mat NEW/OLD |
| Feed, Apartment, branch | Create/update/read nhu truoc; FK/validator khong doi |
| Sell/Rent, image/video | POST/PUT va media relation nhu cu; idempotency `ClientRequestId` khong doi |

API regression: `GET/POST/PUT Property`, `GET Property/{id}`, `GET Property/CheckAddress`, `GET Property/{id}/access-info`, `GET Property/GetCoordinates`, `PUT Property/{id}/QuickUpdate`, duplicate check, Count/filters/search, website property consumers va cac API Feed/Apartment. Test permission owner/admin/mod/role han che theo district va trans type.

## Rui ro / thong tin can chot

- Schema, FK, migration history, phan bo du lieu DEV **chua duoc kiem chung truc tiep** vi khong co connection trong phien nay. Khong duoc coi EF snapshot la database truth.
- OLD IDs tham chieu danh muc nhung khong co FK OLD trong snapshot; neu danh muc thay ten/xoa thi khong bao toan duoc ten nguyen van. Can quyet dinh co can snapshot text bat bien hay quy dinh "nguyen van" chi la cac cot OLD hien co.
- Quyen district hien chi dung NEW ID. Phai chot OLD district co cung khong gian ID voi policy hay khong, va quy tac hien thi cho user han che.
- PUT hien khong bieu dat duoc su khac nhau giua omit, null, va xoa NEW; contract explicit can duoc chot voi frontend/client khac.
- Update address hien co kha nang khong luu thay doi du request; can regression test voi DB that, tranh sua loi nay theo cach ghi de NEW/OLD cu.
- Duplicate OLD-only, filter theo NEW hay OLD, va quy tac so nha cho dat can duoc product owner xac nhan. Khong tu gan tu NEW sang OLD hay nguoc lai.

**Trang thai:** du can cu ma nguon de thiet ke phuong an toi thieu; **chua du can cu de phe duyet trien khai/migration** cho den khi kiem chung database DEV va chot quyen, contract update, y nghia snapshot OLD.
