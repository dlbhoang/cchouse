const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const { JSDOM } = require("jsdom");

const { window } = new JSDOM("<div id=root></div>", { pretendToBeVisual: true });
Object.assign(globalThis, { window, document: window.document, HTMLElement: window.HTMLElement, SVGElement: window.SVGElement, Element: window.Element, ShadowRoot: window.ShadowRoot, getComputedStyle: window.getComputedStyle, IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(globalThis, "navigator", { value: window.navigator, configurable: true });
window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });

const React = require("react");
const { createRoot } = require("react-dom/client");
const { Form, Input } = require("antd");

const calls = [];
const mocks = {
  "@/lib/components/antd-lucide": { Modal: () => null },
  "@/lib/core/enum": { ETransType: { sell: 1, rent: 2 } },
  "@/services/api/property/propertyApi": { __esModule: true, default: { checkAddress: async (params) => { calls.push(params); return { data: {} }; } } },
  "next/link": {},
  "./check-address.css": {},
};
const source = ts.transpileModule(fs.readFileSync(path.join(process.cwd(), "src/lib/components/admin/property/modal/checkAddress/index.tsx"), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const mod = { exports: {} };
new Function("require", "module", "exports", source)((id) => mocks[id] ?? require(id), mod, mod.exports);

test("editing a listing only checks duplicates after its address changes", async () => {
  // Địa chỉ cũ: form chỉ gắn các ô "cũ", còn WardId đang giữ mã phường mới.
  const PropAddress = { DistrictId: 1, OldDistrictId: 1, WardId: 20, OldWardId: 2, StreetId: 30, OldStreetId: 3, AddressNumber: "12", OldAddressNumber: "12", SubAddress: null };
  let form;
  const field = (name) => React.createElement(Form.Item, { key: name, name: ["PropAddress", name] }, React.createElement(Input));
  const App = () => {
    [form] = Form.useForm();
    return React.createElement(Form, { form, initialValues: { PropAddress } },
      ["DistrictId", "OldWardId", "OldStreetId", "OldAddressNumber", "SubAddress"].map(field),
      React.createElement(mod.exports.default, { form, model: { Id: 7, PropAddress }, transType: 1 }));
  };
  const root = createRoot(document.getElementById("root"));
  const settle = (action) => React.act(async () => { action(); await new Promise((r) => setTimeout(r, 50)); });
  const setNumber = (value) => settle(() => form.setFieldValue(["PropAddress", "OldAddressNumber"], value));

  await settle(() => root.render(React.createElement(App)));
  assert.equal(calls.length, 0, "opening the form");
  await setNumber("14");
  assert.deepEqual(calls.map((x) => [x.PropertyId, x.WardId, x.AddressNumber]), [[7, 2, "14"]]);
  await setNumber("12");
  assert.equal(calls.length, 1, "back to the saved address");
  await settle(() => root.unmount());
});
