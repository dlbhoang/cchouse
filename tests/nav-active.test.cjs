const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const source = fs.readFileSync(path.join(__dirname, "../src/components/layouts/navigation/navigation-utils.ts"), "utf8");
const fn = source.match(/export function isPathActive[\s\S]*?\n}\n/)[0].replace("export ", "");
const isPathActive = new Function(`${ts.transpile(fn, { target: ts.ScriptTarget.ES2020 })}; return isPathActive;`)();

test("property list without TransType highlights the sale menu only", () => {
  assert.equal(isPathActive("/admin/property", "/admin/property?TransType=1"), true);
  assert.equal(isPathActive("/admin/property", "/admin/property?TransType=2"), false);
  assert.equal(isPathActive("/admin/property?TransType=2", "/admin/property?TransType=1"), false);
  assert.equal(isPathActive("/admin/apartment/unit", "/admin/apartment/unit?TransType=1"), false);
});
