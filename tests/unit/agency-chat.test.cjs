const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const mods = {};
function load(rel) {
  if (mods[rel]) return mods[rel];
  const src = ts.transpileModule(fs.readFileSync(path.join(process.cwd(), `src/lib/core/utils/${rel}.ts`), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const mod = { exports: {} };
  mods[rel] = mod.exports;
  new Function("require", "module", "exports", src)((id) => (id.startsWith("./") ? load(id.slice(2)) : require(id)), mod, mod.exports);
  return mod.exports;
}
const a = load("agencyChat");
// Dữ liệu thật của tab Cơ quan hành chính.
const wardsFile = path.join(__dirname, "../../../cchouse_api_core_v2/cchouse.api/Resources/ward-agencies.json");
const hasApi = fs.existsSync(wardsFile);
const wards = hasApi ? JSON.parse(fs.readFileSync(wardsFile, "utf8")) : [];
const needsApi = { skip: !hasApi && "needs cchouse_api_core_v2 next to this repo" };

const ask = (q) => a.answerAgency(q, a.agencyType(q), wards);

test("land office of old District 10", needsApi, () => {
  const r = ask("văn phòng chi nhánh đất đai quận 10 hiện tại ở đâu?");
  assert.match(r, /Chi nhánh VPĐK Đất đai Quận 10: 1A Thành Thái, phường Diên Hồng/);
  assert.equal(r.match(/^• /gm).length, 1);
});

test("q10 shorthand, no diacritics, District 1 vs 10, named district", needsApi, () => {
  assert.match(ask("vpdk dat dai q10 o dau"), /Quận 10: 1A Thành Thái/);
  assert.doesNotMatch(ask("văn phòng đất đai quận 1"), /Quận 10/);
  assert.match(ask("văn phòng đất đai Bình Thạnh ở đâu"), /Chi nhánh VPĐK Đất đai Bình Thạnh/);
});

test("other agency types and new ward names", needsApi, () => {
  assert.match(ask("công chứng quận 10"), /VP Công chứng Quận 10/);
  assert.match(ask("UBND phường Diên Hồng ở đâu"), /ủy ban nhân dân phường Diên Hồng:\n• UBND Phường Diên Hồng: 01A Thành Thái/);
  assert.match(ask("chi cục thuế quận 10"), /Thuế cơ sở/);
});

test("rent questions are not mistaken for tax office, missing place asks back", () => {
  assert.equal(a.agencyType("nhà cho thuê quận 10 dưới 15 triệu"), undefined);
  assert.match(ask("văn phòng đất đai ở đâu"), /ở quận hoặc phường nào/);
});
