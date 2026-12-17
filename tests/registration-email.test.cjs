const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync(path.join(__dirname, "../src/lib/pages/login/registration-email.ts"), "utf8");
const context = { exports: {} };
vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, context);
const { registrationEmail, splitEmail } = context.exports;

test("ghép và tách đuôi email đăng ký", () => {
  assert.equal(registrationEmail(" an ", "@cchouse.vn"), "an@cchouse.vn");
  assert.equal(registrationEmail("an@yahoo.com", "@cchouse.vn"), "an@yahoo.com");
  assert.deepEqual({ ...splitEmail("an@cchouse.vn") }, { Email: "an", EmailExt: "@cchouse.vn" });
  assert.deepEqual({ ...splitEmail("an@yahoo.com") }, { Email: "an@yahoo.com" });
});
