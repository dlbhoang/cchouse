const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const load = (file, modules = {}) => {
  const source = fs.readFileSync(path.join(__dirname, "../src", file), "utf8");
  const context = { exports: {}, require: (name) => modules[name] ?? {} };
  vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, context);
  return context.exports;
};

test("so sánh: giá lệch tối đa 10% với mọi BĐS đã chọn", () => {
  const { isComparablePrice } = load("lib/stored/PropStored/CompareSlice/price-range.ts");
  assert.equal(isComparablePrice(5.2, []), true);
  assert.equal(isComparablePrice(11, [10]), true);
  assert.equal(isComparablePrice(9, [10]), true);
  assert.equal(isComparablePrice(11.01, [10]), false);
  assert.equal(isComparablePrice(1.87, [5.2]), false);
  assert.equal(isComparablePrice(10.9, [10, 9.5]), false);
  assert.equal(isComparablePrice(0, [10]), false);
});

test("đã giao dịch: ẩn liên hệ theo dữ liệu API và bắt SĐT mới khi bán lại", () => {
  const phone = load("lib/components/shared/MyFormItem/MultiplePhoneNumber/phone-validation.ts");
  const rules = load("lib/core/utils/sold-contact.ts", { "@/lib/components/shared/MyFormItem/MultiplePhoneNumber/phone-validation": phone });
  assert.equal(rules.isSoldContactHidden({ Status: 2, CustomerPhone: ["****"] }), true);
  assert.equal(rules.isSoldContactHidden({ Status: 3, CustomerPhone: ["****"] }), true);
  assert.equal(rules.isSoldContactHidden({ Status: 2, CustomerPhone: ["0912345678"] }), false);
  assert.equal(rules.isSoldContactHidden({ Status: 1, CustomerPhone: ["091234****"] }), false);
  assert.equal(rules.needsNewPhone(2, 1), true);
  assert.equal(rules.needsNewPhone(2, 3), false);
  assert.equal(rules.needsNewPhone(1, 2), false);
  assert.equal(rules.needsNewPhone(3, 1), false);
  assert.equal(rules.needsNewPhone(3, 1, true), true);
  assert.equal(rules.needsNewPhone(3, 5, true), false);
  assert.equal(rules.parseNewPhone("+84 987 654 321", ["0912345678"]), "0987654321");
  assert.equal(rules.parseNewPhone("0912 345 678", ["0912345678"]), undefined);
  assert.equal(rules.parseNewPhone("123", ["****"]), undefined);
  assert.equal(rules.parseNewPhone("0987654321", ["****"]), "0987654321");
});

test("tóm tắt bộ lọc ghi đúng trạng thái đang lọc", () => {
  const { buildFilterSummary } = load("lib/pages/property/filter-summary.ts", { "@/lib/core/enum": { ETransType: { sell: 1, rent: 2 } } });
  assert.equal(buildFilterSummary({ Status: "2" }, 1), "Đã giao dịch");
  assert.equal(buildFilterSummary({ Status: "1" }, 2), "Đang cho thuê");
  assert.equal(buildFilterSummary({ Status: "1,3", PriceTo: 10 }, 1), "Đang bán + Tạm ngưng, giá dưới 10 tỷ");
  assert.equal(buildFilterSummary({}, 1), "Đang bán");
  assert.equal(buildFilterSummary({ Status: "" }, 1), "Tất cả trạng thái");
});

test("giờ làm việc: giờ kết thúc phải sau giờ bắt đầu, ca chiều được nối ca sáng", () => {
  const { isTimeOrderValid } = load("lib/core/utils/work-time.ts");
  assert.equal(isTimeOrderValid("08:00", "12:00"), true);
  assert.equal(isTimeOrderValid("09:30", "10:00"), true);
  assert.equal(isTimeOrderValid("12:00", "12:00"), false);
  assert.equal(isTimeOrderValid("12:00", "12:00", true), true);
  assert.equal(isTimeOrderValid("17:00", "13:30"), false);
  assert.equal(isTimeOrderValid(undefined, "12:00"), true);
});
