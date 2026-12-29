process.env.TZ = "Asia/Ho_Chi_Minh"; // lỗi lùi ngày chỉ hiện ở múi giờ trước UTC
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const { JSDOM } = require("jsdom");

const { window } = new JSDOM("", { pretendToBeVisual: true });
for (const key of ["document", "HTMLElement", "SVGElement", "Element", "ShadowRoot", "Node", "MutationObserver", "getComputedStyle", "HTMLInputElement", "requestAnimationFrame", "cancelAnimationFrame"]) globalThis[key] = window[key];
Object.assign(globalThis, { window, IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(globalThis, "navigator", { value: window.navigator, configurable: true });
window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
globalThis.ResizeObserver = window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };

const React = require("react");
const { createRoot } = require("react-dom/client");
const { DatePicker } = require("antd");
const { FormProvider } = require("react-hook-form");
const dayjs = require("dayjs");

const sent = [];
const save = async (_url, body) => { sent.push(JSON.parse(JSON.stringify(body))); };
const Pass = ({ children }) => React.createElement(React.Fragment, null, children);
const ui = new Proxy({}, { get: (_, key) => (key === "__esModule" ? true : Pass) });
const mocks = {
  "next-auth/react": { useSession: () => ({ data: { user: {} } }) },
  swr: { mutate() {} },
  "lucide-react": ui,
  "@/components/ui/avatar": ui,
  "@/components/ui/button": ui,
  "@/components/ui/dialog": ui,
  "@/components/ui/form": { Form: FormProvider },
  "@/constants/routes/leave-request-routes": { leaveRequestRoutes: { base: "leave", count: "count" } },
  "@/lib/components/antd-lucide": { DatePicker },
  "@/lib/stored": { useAdminContext: () => ({ managers: [], listUserAdmin: [] }) },
  "@/lib/utils": { calculateDuration: () => 1 },
  "@/services/api/api_config": { axiosClient: { post: save, put: save } },
};
function load(file) {
  const source = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const mod = { exports: {} };
  new Function("require", "module", "exports", source)(
    (id) => mocks[id] ?? (id.startsWith("../types") ? load(path.join(path.dirname(file), `${id}.ts`)) : require(id)), mod, mod.exports);
  return mod.exports;
}

const settle = (action) => React.act(async () => { action(); await new Promise((r) => setTimeout(r, 50)); });
const fire = (element, type) => element.dispatchEvent(new window.MouseEvent(type, { bubbles: true, cancelable: true }));
async function submitForm(name, props, fill) {
  sent.length = 0;
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  const Component = load(path.join(process.cwd(), `src/components/features/leave-request/${name}/index.tsx`)).default;
  await settle(() => root.render(React.createElement(Component, { isOpen: true, onClose() {}, ...props })));
  await fill?.(host);
  await settle(() => host.querySelector("form").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true })));
  await settle(() => root.unmount());
  host.remove();
  return sent.map((x) => [x.StartDate, x.EndDate]);
}

test("creating a leave request sends the picked calendar days", async () => {
  const from = dayjs().format("YYYY-MM-10");
  const to = dayjs().format("YYYY-MM-11");
  const dates = await submitForm("create", {}, async (host) => {
    const input = host.querySelector(".ant-picker input");
    await settle(() => { fire(input, "mousedown"); input.focus(); fire(input, "click"); });
    for (const day of [from, to]) await settle(() => fire(document.querySelector(`td.ant-picker-cell-in-view[title="${day}"]`), "click"));
    const notes = host.querySelector("textarea");
    const setValue = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set; // React bỏ qua notes.value = ...
    await settle(() => { setValue.call(notes, "nghỉ việc gia đình"); notes.dispatchEvent(new window.Event("input", { bubbles: true })); });
  });
  assert.deepEqual(dates, [[from, to]]);
});

test("editing a leave request without touching its dates keeps them", async () => {
  const edit = (start, end) => submitForm("edit", { item: { Id: 1, StatusName: "Chờ duyệt", Type: 6, RequestNotes: "nghỉ việc gia đình", StartDate: start, EndDate: end } });
  assert.deepEqual(await edit("2026-12-30T00:00:00", "2026-12-31T00:00:00"), [["2026-12-30", "2026-12-31"]]);
  // Đơn đã lưu lệch từ trước cũng không lùi thêm.
  assert.deepEqual(await edit("2026-12-29T17:00:00", "2026-12-29T17:00:00"), [["2026-12-29", "2026-12-29"]]);
});
