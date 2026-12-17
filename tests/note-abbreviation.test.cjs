const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync(
  path.join(__dirname, "../src/lib/components/shared/noteModal/abbreviation.ts"),
  "utf8",
);
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const sandbox = { exports: {} };
vm.runInNewContext(compiled, sandbox);
// Giống dữ liệu GET api/Lookup/note-abbreviations trả về.
const list = {
  Honorifics: { a: "Anh", c: "Chị", e: "Em" },
  Words: { ko: "không", đc: "được" },
};
const findAbbreviation = (text, l = list) => sandbox.exports.findAbbreviation(text, l);

test("blocks honorific abbreviations before a name", () => {
  assert.deepEqual({ ...findAbbreviation("Gọi A Trung lúc 3h") }, { abbr: "A", full: "Anh" });
  assert.deepEqual({ ...findAbbreviation("c.Lan hẹn xem nhà") }, { abbr: "c", full: "Chị" });
  assert.deepEqual({ ...findAbbreviation("E Hoà đã cọc") }, { abbr: "E", full: "Em" });
});

test("blocks common chat abbreviations", () => {
  assert.equal(findAbbreviation("khách ko nghe máy").full, "không");
  assert.equal(findAbbreviation("Chủ nhà đồng ý, đc giảm giá").full, "được");
});

test("allows full words and letters that are not honorifics", () => {
  assert.equal(findAbbreviation("Anh Trung hẹn xem căn Block A"), null);
  assert.equal(findAbbreviation("Khách không nghe máy, gọi lại sau"), null);
  assert.equal(findAbbreviation("Hạng A, tầng 5"), null);
  assert.equal(findAbbreviation(""), null);
});

test("does not block before the list has loaded", () => {
  assert.equal(sandbox.exports.findAbbreviation("A Trung ko nghe", undefined), null);
});
