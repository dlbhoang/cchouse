const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync(path.join(__dirname, "../src/lib/pages/config/notifications/add/recipient-groups.ts"), "utf8");
const context = { exports: {} };
vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, context);

const staff = [
  { Id: 1, Name: "Nguyễn Văn Hải", Position: "Nhân viên", Department: "Kinh doanh" },
  { Id: 2, Name: "Vũ Thị Hồng", Position: "Chuyên viên", Department: "Pháp lý" },
  { Id: 3, Name: "Lê Nam", RoleName: "Trợ lý" },
];
const ids = (keyword, department) =>
  Array.from(context.exports.groupStaff(staff, keyword, department), ([name, members]) => `${name}:${members.map((p) => p.Id)}`);

test("gom nhân sự theo phòng ban và lọc theo từ khoá", () => {
  assert.deepEqual(ids(""), ["Kinh doanh:1", "Pháp lý:2", "Khác:3"]);
  assert.deepEqual(ids("HỒNG"), ["Pháp lý:2"]);
  assert.deepEqual(ids("chuyên viên"), ["Pháp lý:2"]);
  assert.deepEqual(ids("kinh doanh"), ["Kinh doanh:1"]);
  assert.deepEqual(ids("hải", "Pháp lý"), []);
  // Chưa có chức danh thì tìm theo tên vai trò.
  assert.deepEqual(ids("trợ lý"), ["Khác:3"]);
});
