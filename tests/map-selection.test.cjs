const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const ts = require("typescript");

const source = fs.readFileSync("src/lib/components/shared/EmblededGoong/map-selection.ts", "utf8");
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const moduleRef = { exports: {} };
new Function("module", "exports", code)(moduleRef, moduleRef.exports);
const { hasSelectedCoordinates } = moduleRef.exports;

test("map summary requires a place and valid coordinates", () => {
  assert.equal(hasSelectedCoordinates("place-1", 10.829452, 106.684167), true);
  assert.equal(hasSelectedCoordinates("", 10.829452, 106.684167), false);
  assert.equal(hasSelectedCoordinates("place-1", "", 106.684167), false);
  assert.equal(hasSelectedCoordinates("place-1", "not-a-latitude", 106.684167), false);
  assert.equal(hasSelectedCoordinates("place-1", 91, 106.684167), false);
  assert.equal(hasSelectedCoordinates("place-1", 10.829452, 181), false);
});
