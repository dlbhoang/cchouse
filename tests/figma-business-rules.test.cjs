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
