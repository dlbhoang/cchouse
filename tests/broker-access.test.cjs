const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync(path.join(__dirname, "../src/lib/components/admin/userAdmin/form/userAccess/broker.ts"), "utf8");
const context = { exports: {} };
vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, context);
const { brokerAccess, zoneDistrictIds, zonesFromDistrictIds, accessPayload } = context.exports;
const plain = (value) => JSON.parse(JSON.stringify(value));

const picked = { TransTypes: [2], DistrictIds: [1], DistrictRentIds: [3], PriceFrm: 50, PriceTo: 100, PriceRentFrm: 100, PriceRentTo: 500 };

test("môi giới bán: loại giao dịch suy từ công việc, bỏ phần thuê", () => {
  assert.deepEqual(plain(brokerAccess("Môi giới bán, Pháp lý", picked)), {
    TransTypes: [1], DistrictIds: [1], DistrictRentIds: [], PriceFrm: 50, PriceTo: 100, PriceRentFrm: 0, PriceRentTo: 0,
  });
  assert.deepEqual(plain(brokerAccess("Môi giới bán, Môi giới thuê", picked).TransTypes), [1, 2]);
});

test("không phải môi giới: giữ loại giao dịch đã chọn, không gửi quận và giá", () => {
  assert.deepEqual(plain(brokerAccess("Marketing", picked)), {
    TransTypes: [2], DistrictIds: [], DistrictRentIds: [], PriceFrm: 0, PriceTo: 0, PriceRentFrm: 0, PriceRentTo: 0,
  });
});

test("khu đổi ra quận theo tên, không trùng", () => {
  const districts = [{ Id: 1, Name: "Quận 1" }, { Id: 14, Name: "Quận Bình Thạnh" }, { Id: 16, Name: "Quận Phú Nhuận" }, { Id: 25, Name: "Thành phố Thủ Đức" }, { Id: 734, Name: "Huyện Côn Đảo" }];
  assert.deepEqual(plain(zoneDistrictIds(["A", "C"], districts)), [1, 14, 16]);
  assert.deepEqual(plain(zoneDistrictIds(["F"], districts)), [25]);
  assert.deepEqual(plain(zoneDistrictIds([], districts)), []);
});

test("quận đã lưu đổi ngược ra khu; thiếu một quận thì không tính", () => {
  const districts = [{ Id: 1, Name: "Quận 1" }, { Id: 3, Name: "Quận 3" }, { Id: 25, Name: "Thành phố Thủ Đức" }];
  assert.deepEqual(plain(zonesFromDistrictIds([25], districts)), ["F"]);
  assert.deepEqual(plain(zonesFromDistrictIds([1], districts)), []);
  assert.deepEqual(plain(zonesFromDistrictIds([1, 3], districts)), ["A"]);
});

test("sửa hồ sơ giữ nguyên phần UserAccess không có trên form", () => {
  const stored = { TransTypes: [1], DistrictIds: [5], WardIds: [9], PriceFrm: 3, PriceTo: 7 };
  const other = plain(accessPayload("Kinh doanh", stored, { PriceTo: 8 }));
  assert.deepEqual(other, { ...stored, PriceTo: 8, Locations: [], WorkWeekend: [] });
  const sale = plain(accessPayload("Môi giới bán", stored, {}));
  assert.deepEqual([sale.WardIds, sale.DistrictIds, sale.PriceFrm, sale.PriceTo], [[9], [5], 3, 7]);
});
