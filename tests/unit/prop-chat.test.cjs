const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const source = ts.transpileModule(fs.readFileSync(path.join(process.cwd(), "src/lib/core/utils/propChat.ts"), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const mod = { exports: {} };
new Function("require", "module", "exports", source)(require, mod, mod.exports);
const c = mod.exports;

const base = c.parseFilter("", []);

test("call-only messages get a greeting, real questions do not", () => {
  assert.ok(c.isCallOnly("Em ơi"));
  assert.ok(c.isCallOnly("em ơi!"));
  assert.ok(!c.isCallOnly("Em ơi, Bình Thạnh đất 75"));
});

test("exact area widens, directions map to enum ids", () => {
  const q = new URLSearchParams(c.propQuery({ ...base, areaFrm: 75, areaTo: 75, priceTo: 10, directions: ["Đông Nam", "Tây"] }, { districtId: 7 }, 5));
  assert.equal(q.get("AreaFrm"), "74.5");
  assert.equal(q.get("AreaTo"), "75.5");
  assert.equal(q.get("PriceTo"), "10");
  assert.equal(q.get("Direction"), "6,2");
  assert.equal(q.get("DistrictId"), "7");
  assert.equal(q.get("TransType"), "1");
  assert.equal(q.get("Status"), "1");
});

test("cheapest reply sorts by price, caps at 5 and shows update time", () => {
  const rows = Array.from({ length: 8 }, (_, i) => ({
    Id: i + 1,
    PriceVnd: 20 - i,
    DisplayPrice: `${20 - i} tỷ`,
    Area: 75,
    UpdatedDate: i === 3 ? "2026-12-18T14:49:00Z" : "2026-12-01T00:00:00Z",
    PropAddress: { DirectionName: "Đông" },
  }));
  const reply = c.formatReply({ ...base, areaFrm: 75, areaTo: 75, cheapest: true }, 75, rows, { district: "Cần Giờ" });
  assert.match(reply, /Cần Giờ, đất 75 m² hiện còn 75 căn \(dữ liệu cập nhật 21:49 18\/12\/2026\)/);
  assert.match(reply, /1\. Mã 8 .* 13 tỷ/);
  assert.equal(reply.match(/^\d\. /gm).length, 5);
});

test("no results suggests loosening", () => {
  assert.match(c.formatReply({ ...base, priceTo: 1 }, 0, []), /không còn căn nào/);
});

const D = [{ Name: "Quận Bình Thạnh" }, { Name: "Quận 7" }, { Name: "Quận 1" }, { Name: "Quận 10" }, { Name: "Huyện Cần Giờ" }, { Name: "Thành phố Thủ Đức" }];

test("parses natural Vietnamese questions", () => {
  const f = c.parseFilter("Em ơi, Bình Thạnh đất 75 dưới 10 tỷ hướng Đông Nam giá tốt", D);
  assert.equal(f.district, "Quận Bình Thạnh");
  assert.deepEqual([f.areaFrm, f.areaTo], [75, 75]);
  assert.deepEqual([f.priceFrm, f.priceTo], [null, 10]);
  assert.deepEqual(f.directions, ["Đông Nam"]);
  assert.ok(f.cheapest && !f.rent);
});

test("handles no diacritics, q7, ranges, decimals and 'tỷ rưỡi' style", () => {
  const f = c.parseFilter("q7 nha 60-80m2 tu 5 den 7 ty", D);
  assert.equal(f.district, "Quận 7");
  assert.deepEqual([f.areaFrm, f.areaTo], [60, 80]);
  assert.deepEqual([f.priceFrm, f.priceTo], [5, 7]);
  assert.deepEqual(c.parseFilter("quận 10 8 tỷ 5", D).district, "Quận 10");
  assert.deepEqual([c.parseFilter("8 tỷ 5", D).priceFrm, c.parseFilter("8 tỷ 5", D).priceTo], [7.65, 9.35]);
  assert.deepEqual(c.parseFilter("đất 80,3 m2", D).areaFrm, 80.3);
  assert.deepEqual(c.parseFilter("dưới 800 triệu", D).priceTo, 0.8);
  assert.equal(c.parseFilter("Thủ Đức", D).district, "Thành phố Thủ Đức");
});

test("rent prices are in triệu", () => {
  const f = c.parseFilter("nhà cho thuê Cần Giờ dưới 15 triệu", D);
  assert.ok(f.rent);
  assert.equal(f.district, "Huyện Cần Giờ");
  assert.equal(f.priceTo, 15);
});

test("follow-up message refines the previous one", () => {
  const f = c.mergeFilters([c.parseFilter("Bình Thạnh đất 75 giá tốt", D), c.parseFilter("hướng Đông thôi", D)]);
  assert.equal(f.district, "Quận Bình Thạnh");
  assert.equal(f.areaFrm, 75);
  assert.deepEqual(f.directions, ["Đông"]);
  assert.ok(f.cheapest);
});

const T = [{ Name: "Nhà phố" }, { Name: "Biệt thự" }, { Name: "Biệt thự cổ" }, { Name: "Chung cư" }, { Name: "Đất trống" }];

test("understands code, type, ward, street, width, location, bedrooms, floors, tỏi, count", () => {
  assert.equal(c.parseFilter("căn mã 48982", D, T).code, 48982);
  assert.equal(c.parseFilter("#48982", D, T).code, 48982);
  assert.equal(c.parseFilter("biệt thự giá tốt", D, T).propType, "Biệt thự");
  assert.equal(c.parseFilter("biet thu co q1", D, T).propType, "Biệt thự cổ");
  const w = c.parseFilter("phường An Khánh giá tốt", D, T);
  assert.equal(w.ward, "An Khánh");
  assert.equal(w.district, null);
  const s = c.parseFilter("nhà đường Trần Não dưới 10 tỷ", D, T);
  assert.equal(s.street, "Trần Não");
  assert.equal(s.priceTo, 10);
  assert.equal(c.parseFilter("đường Cô Giang", D, T).street, "Cô Giang");
  assert.deepEqual([c.parseFilter("có căn nào ngang 5m không", D, T).widthFrm, c.parseFilter("ngang 5m", D, T).widthTo], [5, null]);
  assert.equal(c.parseFilter("nhà mặt tiền Thủ Đức", D, T).location, "Mặt tiền");
  assert.equal(c.parseFilter("nhà hẻm xe hơi dưới 5 tỷ", D, T).location, "Hẻm");
  const b = c.parseFilter("nhà 3 phòng ngủ Quận 7", D, T);
  assert.deepEqual([b.bedrooms, b.district], [3, "Quận 7"]);
  assert.equal(c.parseFilter("nhà Gò Vấp 4 tầng", D, T).floors, 3);
  assert.equal(c.parseFilter("3 lầu", D, T).floors, 3);
  assert.deepEqual([c.parseFilter("nhà khoảng 7 tỏi", D, T).priceFrm, c.parseFilter("nhà khoảng 7 tỏi", D, T).priceTo], [6.3, 7.7]);
  const n = c.parseFilter("còn bao nhiêu căn đang bán", D, T);
  assert.ok(n.askCount && !c.hasFilter(n));
});

test("local filter keeps exact code, min bedrooms and floors", () => {
  const rows = [{ Id: 1, Bedroom: 2, Floors: 3 }, { Id: 2, Bedroom: 4, Floors: 1 }, { Id: 48982, Bedroom: 4, Floors: 4 }];
  assert.deepEqual(c.localFilter({ ...base, bedrooms: 3, floors: 3 }, rows).map((r) => r.Id), [48982]);
  assert.deepEqual(c.localFilter({ ...base, code: 48982 }, rows).map((r) => r.Id), [48982]);
  const q = new URLSearchParams(c.propQuery({ ...base, code: 48982, location: "Hẻm", widthFrm: 5 }, { wardId: 9, propTypeId: 2 }, 200));
  assert.deepEqual([q.get("search"), q.get("Location"), q.get("WidthFrm"), q.get("WardId"), q.get("PropTypeIds")], ["48982", "2", "5", "9", "2"]);
});

test("asking a code starts fresh instead of merging old filters", () => {
  const f = c.mergeFilters([c.parseFilter("Thủ Đức giá tốt", D, T), c.parseFilter("mã 48982", D, T)]);
  assert.deepEqual([f.code, f.district, f.cheapest], [48982, null, false]);
});
