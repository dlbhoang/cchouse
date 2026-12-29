const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const mods = {};
function load(file) {
  if (mods[file]) return mods[file];
  const source = ts.transpileModule(fs.readFileSync(path.join(process.cwd(), file), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  }).outputText;
  const mod = { exports: {} };
  mods[file] = mod.exports;
  new Function("require", "module", "exports", source)((id) => {
    if (id.startsWith("@/")) return load(`src/${id.slice(2)}${id.endsWith("enum") ? "/index" : ""}.ts`);
    if (id.startsWith("./")) return load(path.join(path.dirname(file), `${id}.ts`));
    return id === "lucide-react" ? {} : require(id);
  }, mod, mod.exports);
  return mod.exports;
}
const { canOpenPage } = load("src/components/layouts/navigation/page-access.ts");

test("staff cannot open manager pages by URL, but keep their own pages", () => {
  for (const url of ["/admin/config/role", "/admin/config/branch", "/admin/sim", "/admin/feed/pricing", "/admin/dashboard/overview"])
    assert.equal(canOpenPage(url, 3, 0), false, url);
  for (const url of ["/admin/property", "/admin/property/123", "/admin/apartment/unit", "/admin/customer", "/admin/feed", "/admin/property-verify", "/admin/config/document", "/admin/config/notifications/47252"])
    assert.equal(canOpenPage(url, 3, 0), true, url);
});

test("roles with a management permission are left to the API, except the dashboard", () => {
  assert.equal(canOpenPage("/admin/config/role", 2, 508), true);
  assert.equal(canOpenPage("/admin/config/news", 10, 16), true);
  assert.equal(canOpenPage("/admin/dashboard/overview", 2, 508), false);
  assert.equal(canOpenPage("/admin/dashboard/overview", 6, 2), true);
});
