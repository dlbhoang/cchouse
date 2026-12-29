const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync(
  path.join(__dirname, "../src/lib/components/admin/property/form/propAddEdit/quickNote/parse-note.ts"),
  "utf8",
);
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const sandbox = { exports: {} };
vm.runInNewContext(compiled, sandbox);
const { parseNote } = sandbox.exports;

test("parses a typical chat message", () => {
  const r = parseNote("Bán nhà hẻm 4,5x18m, DT 81m2, 3PN 2WC. Giá 5 tỷ 2. LH chị Lan 0912.345.678 hoặc +84 987 654 321");
  assert.deepEqual([...r.phones], ["0912345678", "0987654321"]);
  assert.equal(r.width, 4.5);
  assert.equal(r.length, 18);
  assert.equal(r.area, 81);
  assert.equal(r.bedroom, 3);
  assert.equal(r.bathroom, 2);
  assert.equal(r.price, 5.2);
  assert.equal(r.priceUnit, "tỷ");
  assert.equal(r.customerName, "Lan");
});

test("parses rent price in triệu and ignores words inside names", () => {
  const r = parseNote("Cho thuê 15tr5/tháng, chủ nhà Thanh Tùng sđt 0901234567");
  assert.equal(r.price, 15.5);
  assert.equal(r.priceUnit, "triệu");
  assert.equal(r.customerName, "Thanh Tùng");
});

test("empty text gives nothing", () => {
  const r = parseNote("nhà đẹp");
  assert.equal(r.phones.length, 0);
  assert.equal(r.price, undefined);
  assert.equal(r.customerName, undefined);
});

test("parses old-style address parts", () => {
  const r = parseNote("Bán nhà 123/4A Nguyễn Trãi, P.02, Q5, TP.HCM. 3pn 2wc giá 5 tỷ");
  assert.equal(r.addressNumber, "123/4A");
  assert.equal(r.street, "Nguyễn Trãi");
  assert.equal(r.ward, "02");
  assert.equal(r.district, "5");
  assert.equal(r.province, "Hồ Chí Minh");
});

test("keeps a letter before the digits after a slash", () => {
  const r = parseNote("Bán nhà 212/C68 Nguyễn Trãi, Q1");
  assert.equal(r.addressNumber, "212/C68");
  assert.equal(r.street, "Nguyễn Trãi");
});

test("parses spelled-out address with street keyword", () => {
  const r = parseNote("nhà hẻm đường Lê Văn Sỹ, phường Tân Định, quận Bình Thạnh. Xa lộ Hà Nội gần");
  assert.equal(r.addressNumber, undefined);
  assert.equal(r.street, "Lê Văn Sỹ");
  assert.equal(r.ward, "Tân Định");
  assert.equal(r.district, "Bình Thạnh");
  assert.equal(r.province, undefined);
});

test("matches catalog names ignoring prefixes, accents and leading zeros", () => {
  const { findByName, normalizeName } = sandbox.exports;
  const wards = [{ Name: "Phường 2" }, { Name: "Phường 12" }];
  assert.equal(findByName(wards, "02").Name, "Phường 2");
  assert.equal(findByName([{ Name: "Quận Bình Thạnh" }], "binh thanh").Name, "Quận Bình Thạnh");
  assert.equal(normalizeName("Đồng Khởi"), "dong khoi");
  assert.equal(normalizeName("Thành phố Hồ Chí Minh"), "ho chi minh");
  assert.equal(findByName(wards, "Tân Định"), undefined);
});

test("expands district abbreviations without breaking bedroom count", () => {
  assert.equal(parseNote("Nhà Q.BT 3PN 2WC").district, "Bình Thạnh");
  assert.equal(parseNote("bán gấp quận PN, 3 PN").district, "Phú Nhuận");
  const r = parseNote("Nhà 45 Hoàng Văn Thụ, P.4, TB, 3PN");
  assert.equal(r.district, "Tân Bình");
  assert.equal(r.bedroom, 3);
  assert.equal(parseNote("căn 2PN nhà đẹp").district, undefined);
  assert.equal(parseNote("nhà hẻm Q BTân").district, "Bình Tân");
});

test("reads Q1, Q7 and TP as Tân Phú without breaking city names", () => {
  assert.equal(parseNote("Căn hộ Q1, 2PN").district, "1");
  assert.equal(parseNote("nhà phố Q7 giá 12 tỷ").district, "7");
  assert.equal(parseNote("Nhà 12 Lũy Bán Bích, TP, 3PN").district, "Tân Phú");
  assert.equal(parseNote("Nhà hẻm Q.TP 4x16").district, "Tân Phú");
  const city = parseNote("Nhà Q1 TP.HCM");
  assert.equal(city.district, "1");
  assert.equal(city.province, "Hồ Chí Minh");
  assert.equal(parseNote("đất TP Thủ Đức").district, "Thủ Đức");
  assert.equal(parseNote("nhà TP HCM đẹp").district, undefined);
});

test("reads Q.TB, Q.GV and TĐ", () => {
  assert.equal(parseNote("Nhà 45 Hoàng Văn Thụ Q.TB 3PN").district, "Tân Bình");
  assert.equal(parseNote("bán nhà Q.GV, 4x15").district, "Gò Vấp");
  assert.equal(parseNote("Q. GV hẻm xe hơi").district, "Gò Vấp");
  assert.equal(parseNote("Đất nền TĐ, 100m2").district, "Thủ Đức");
  assert.equal(parseNote("Nhà Q.TĐ giá 7 tỷ").district, "Thủ Đức");
  assert.equal(parseNote("nhà TP.TĐ đẹp").district, "Thủ Đức");
  assert.equal(parseNote("Bán nhà Thủ Đức gần chợ").district, "Thủ Đức");
  assert.equal(parseNote("Nhà 12 Võ Văn Ngân, Thủ Đức").street, "Võ Văn Ngân");
});

test("reads BC, HM, NB", () => {
  assert.equal(parseNote("Đất nền BC, 5x20").district, "Bình Chánh");
  assert.equal(parseNote("Nhà H.HM giá 3 tỷ").district, "Hóc Môn");
  assert.equal(parseNote("Nhà vườn HM 200m2").district, "Hóc Môn");
  assert.equal(parseNote("Căn hộ Q.NB 2PN").district, "Nhà Bè");
  assert.equal(parseNote("huyện NB, LH 0901234567").district, "Nhà Bè");
});

test("reads CC as Củ Chi but not chung cư", () => {
  assert.equal(parseNote("Đất vườn CC, 1000m2").district, "Củ Chi");
  assert.equal(parseNote("Nhà H.CC giá 2 tỷ").district, "Củ Chi");
  assert.equal(parseNote("huyện CC 5x30").district, "Củ Chi");
  assert.equal(parseNote("Đất thổ cư ở CC").district, "Củ Chi");
  assert.equal(parseNote("Bán CC 2PN giá 3 tỷ").district, undefined);
  assert.equal(parseNote("Căn hộ CC Sunrise Q7").district, "7");
});

test("parses structure, direction, location and legal details", () => {
  const r = parseNote(
    "Bán nhà hẻm xe hơi 6m, 1 sẹc, 4x18m nở hậu 4,5m. DT 72m2, DTCN 70m2, DT sàn 250m2. 1 hầm 1 trệt 3 lầu lửng ST. " +
    "Hướng TB, căn góc. Sổ hồng riêng, thổ cư. Đang cho thuê 20tr/tháng HĐ còn 2 năm. Giá 9 tỷ 5. HH 1%. MG Anh Tuấn 0901234567",
  );
  assert.equal(r.price, 9.5);
  assert.equal(r.priceIsRent, false);
  assert.equal(r.rentPrice, 20);
  assert.deepEqual({ ...r.rentTerm }, { value: 2, unit: "Năm" });
  assert.equal(r.area, 72);
  assert.equal(r.areaLegal, 70);
  assert.equal(r.floorArea, 250);
  assert.equal(r.backSide, 4.5);
  assert.equal(r.basement, 1);
  assert.equal(r.floors, 3);
  assert.deepEqual([...r.structures], ["Lửng", "Sân thượng"]);
  assert.equal(r.direction, "Tây Bắc");
  assert.equal(r.district, undefined);
  assert.equal(r.location, 2);
  assert.equal(r.alleyWidth, 6);
  assert.equal(r.alleyTurns, 1);
  assert.equal(r.locationFeature, "Căn góc hẻm");
  assert.deepEqual([...r.laws], ["Sổ hồng"]);
  assert.equal(r.usageLaw, "Đất ở tại đô thị");
  assert.equal(r.statusUsage, "Đang cho thuê");
  assert.equal(r.commission, "1");
  assert.equal(r.customerType, "Môi giới");
  assert.equal(r.customerName, "Tuấn");
  assert.equal(r.propTypes[0], "Nhà phố");
});

test("legal negatives, storeys, street width and project names", () => {
  const r = parseNote("Căn hộ Vinhomes Central Park Q.BT, chưa có sổ hồng, hướng Đông Nam, nhà trống, miễn môi giới");
  assert.deepEqual([...r.laws], ["Chưa có Sổ"]);
  assert.equal(r.direction, "Đông Nam");
  assert.equal(r.statusUsage, "Để trống");
  assert.equal(r.propTypes[0], "Chung cư");
  assert.equal(r.propName, "Vinhomes Central Park");
  assert.equal(r.customerType, undefined);
  assert.equal(r.district, "Bình Thạnh");

  const m = parseNote("Nhà mặt tiền đường 20m, có hẻm sau, 3 tầng, giá 15 tỷ");
  assert.equal(m.location, 1);
  assert.equal(m.streetWidth, 20);
  assert.equal(m.locationFeature, "Có hẻm sau");
  assert.equal(m.floors, 2);
  assert.equal(parseNote("nhà cấp 4 hẻm 3m").floors, 0);
  assert.equal(parseNote("nhà hẻm cách mặt tiền 50m").distanceToFront, 50);
  assert.equal(parseNote("Bán đất nền 5x20 thổ cư").propTypes[0], "Đất trống");
});

test("property types use exact catalog names", () => {
  const first = (t) => parseNote(t).propTypes[0];
  assert.equal(first("Cho thuê CHDV 20 phòng"), "Căn hộ dịch vụ");
  assert.equal(first("Bán căn hộ Duplex Q2"), "Căn hộ Duplex");
  assert.equal(first("Bán khách sạn 10 tầng, chủ nhà Lan"), "Khách sạn");
  assert.equal(first("Bán biệt thự cổ Q3"), "Biệt thự cổ");
  assert.equal(first("Cho thuê kho 500m2"), "Nhà xưởng, kho");
  assert.equal(first("Bán đất dự án"), "Đất dự án");
});

test("matches real catalog spellings", () => {
  const { findByName } = sandbox.exports;
  // Tên lấy từ danh mục thật: dấu thanh đặt khác chỗ, có/không tiền tố "Đường", "Thành phố", "Huyện".
  assert.equal(findByName([{ Name: "Luỹ Bán Bích" }], "Lũy Bán Bích").Name, "Luỹ Bán Bích");
  assert.equal(findByName([{ Name: "Đường Lê Lợi" }], "Lê Lợi").Name, "Đường Lê Lợi");
  assert.equal(findByName([{ Name: "Thành phố Thủ Đức" }], "Thủ Đức").Name, "Thành phố Thủ Đức");
  assert.equal(findByName([{ Name: "Huyện Củ Chi" }], "Củ Chi").Name, "Huyện Củ Chi");
  assert.equal(findByName([{ Name: "Phường Võ Thị Sáu" }], "Võ Thị Sáu").Name, "Phường Võ Thị Sáu");
});

test("expands note abbreviations so the internal note passes the no-abbreviation rule", () => {
  const src = fs.readFileSync(path.join(__dirname, "../src/lib/components/shared/noteModal/abbreviation.ts"), "utf8");
  const sb = { exports: {} };
  vm.runInNewContext(ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, sb);
  // Bản sao danh sách backend Shared.Domain/Utils/NoteAbbreviation.cs.
  const list = {
    Honorifics: { a: "Anh", c: "Chị", e: "Em" },
    Words: { k: "không", ko: "không", kg: "không", kh: "không", khg: "không", hk: "không", dc: "được", "đc": "được",
      ng: "người", nhg: "nhưng", vs: "với", j: "gì", bh: "bây giờ", r: "rồi", ntn: "như thế nào", mn: "mọi người" },
  };
  const note = "LH A Tuấn, c.Lan 0901234567. Ko qua MG, Dc ở liền, nhà Block A sổ hồng";
  const out = sb.exports.expandAbbreviations(note, list);
  assert.equal(out, "LH Anh Tuấn, Chị Lan 0901234567. Không qua MG, Được ở liền, nhà Block A sổ hồng");
  assert.equal(sb.exports.findAbbreviation(out, list), null);
});

test("strips honorific letter from name and treats 'Ko qua MG' as negation", () => {
  const r = parseNote("Ko qua MG, LH A Tuấn 0901234567");
  assert.equal(r.customerName, "Tuấn");
  assert.equal(r.customerType, undefined);
  assert.equal(parseNote("LH C. Lan Anh").customerName, "Lan Anh");
  assert.equal(parseNote("Bên MG gửi, LH Anh Minh").customerType, "Môi giới");
  assert.equal(parseNote("không nhận môi giới").customerType, undefined);
});

test("drops a full honorific after LH so names are consistent", () => {
  assert.equal(parseNote("LH Anh Bình 0903111222").customerName, "Bình");
  assert.equal(parseNote("liên hệ: Chị Mai").customerName, "Mai");
  assert.equal(parseNote("chủ nhà Thanh Tùng").customerName, "Thanh Tùng");
});

test("reads apartment notes: empty unit, furniture, unit floor is not building floors", () => {
  const r = parseNote("Bán căn hộ chung cư Sunrise City, Q7. DT 76m2, 2PN 2WC, tầng 15, nội thất cao cấp, đang trống. Giá 4 tỷ 2");
  assert.equal(r.statusUsage, "Để trống");
  assert.equal(r.furniture, "Nội thất cao cấp");
  assert.deepEqual([...r.propTypes], ["Chung cư"]);
  assert.equal(r.floors, undefined);
  assert.equal(parseNote("căn hộ không nội thất").furniture, "Nhà không nội thất");
  assert.equal(parseNote("đầy đủ nội thất").furniture, undefined);
});
