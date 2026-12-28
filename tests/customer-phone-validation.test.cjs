const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const sourcePath = path.join(
  __dirname,
  "../src/lib/components/shared/MyFormItem/MultiplePhoneNumber/phone-validation.ts",
);
const source = fs.readFileSync(sourcePath, "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;
const sandbox = { exports: {} };
vm.runInNewContext(compiled, sandbox);

test("Vietnamese mobile validation normalizes country code and separators", () => {
  assert.equal(
    sandbox.exports.normalizeVietnamesePhoneNumber("+84 912-345-678"),
    "0912345678",
  );
  assert.equal(
    sandbox.exports.isValidVietnameseMobileNumber("+84 912-345-678"),
    true,
  );
  assert.equal(
    sandbox.exports.isValidVietnameseMobileNumber("0084 (0912) 345 678"),
    true,
  );
});

test("Vietnamese mobile validation rejects placeholders and invalid prefixes", () => {
  assert.equal(
    sandbox.exports.isValidVietnameseMobileNumber("0000000000"),
    false,
  );
  assert.equal(
    sandbox.exports.isValidVietnameseMobileNumber("0281234567"),
    false,
  );
  assert.equal(
    sandbox.exports.isValidVietnameseMobileNumber("0912abc4567"),
    false,
  );
  assert.equal(
    sandbox.exports.findInvalidVietnameseMobileNumber([
      "0912345678",
      "0000000000",
    ]),
    "0000000000",
  );
  assert.deepEqual(
    Array.from(
      sandbox.exports.getValidVietnameseMobileNumbers([
        "0912345678",
        "0000000000",
      ]),
    ),
    ["0912345678"],
  );
});

test("legacy property edits keep phone tags optional", () => {
  const contactSource = fs.readFileSync(
    path.join(__dirname, "../src/lib/components/admin/property/form/propAddEdit/contact/index.tsx"),
    "utf8",
  );

  assert.match(contactSource, /required=\{isNewProperty\}/);
  assert.match(contactSource, /validatePhoneNumbers=\{isNewProperty\}/);
});

const apiValidator = path.join(
  __dirname,
  "../../cchouse_api_core_v2/cchouse.Domain/DTOs/Property/Validators/PropValidator.cs",
);
test("the API skips create-only format validation for legacy property edits", {
  skip: !fs.existsSync(apiValidator) && "needs cchouse_api_core_v2 next to this repo",
}, () => {
  assert.match(fs.readFileSync(apiValidator, "utf8"), /\.When\(x => x\.Id <= 0\);/);
});
