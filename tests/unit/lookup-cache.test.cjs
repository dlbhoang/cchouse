const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

function load(file, mocks = {}) {
  const source = ts.transpileModule(fs.readFileSync(path.join(process.cwd(), file), "utf8"), {
    fileName: file,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  const mod = { exports: {} };
  new Function("require", "module", "exports", source)(
    (id) => (Object.hasOwn(mocks, id) ? mocks[id] : require(id)),
    mod,
    mod.exports,
  );
  return mod.exports;
}

const memoryStorage = () => {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
};
globalThis.window = globalThis;
globalThis.sessionStorage = memoryStorage();

const asDefault = (value) => ({ __esModule: true, default: value });

test("lookups are fetched once per user and refetched when stale or forced", async () => {
  let calls = 0;
  const get = async () => {
    calls += 1;
    return { data: [] };
  };
  const STALE = "context-lookups-stale-at";
  const store = load("src/lib/stored/context/index.tsx", {
    "@/services/api/api_config": { axiosClient: { get }, LOOKUPS_STALE_KEY: STALE },
    "@/services/api/branch/branchApi": asDefault({ get }),
    "@/services/api/districtApi": asDefault({ get }),
    "@/services/api/lookupApi": asDefault({ getUserAdmin: get }),
    "@/services/api/property/propTypeApi": asDefault({ get }),
    "@/services/api/provinceApi": asDefault({ get }),
    "@/services/api/roleApi": asDefault({ get }),
    "@/services/api/userAdmin/userAdminApi": asDefault({ getUserAdminPublic: get }),
    "@/services/api/utilsApi": asDefault({ enumList: get }),
    "@/constants/routes/me-routes": { meRoutes: { managedUsers: "Me/managed-users" } },
  }).useAdminContext;
  const perLoad = 9;

  await store.getState().init({ userId: 0 });
  assert.equal(calls, perLoad - 1, "no role request without the role permission");
  calls = 0;

  await store.getState().init({ userId: 1, readRoles: true });
  assert.equal(calls, perLoad);
  await store.getState().init({ userId: 1 });
  assert.equal(calls, perLoad, "fresh cache for the same user is reused");

  await store.getState().init({ userId: 2 });
  assert.equal(calls, 2 * perLoad, "another user reloads");

  await new Promise((r) => setTimeout(r, 2));
  sessionStorage.setItem(STALE, String(Date.now()));
  await store.getState().init({ userId: 2 });
  assert.equal(calls, 3 * perLoad, "a saved lookup makes the cache stale");

  await store.getState().init({ force: true });
  assert.equal(calls, 4 * perLoad, "force always reloads");
});

test("both popups share one unread request, started by the new-notification popup", async () => {
  let calls = 0;
  const shared = load("src/services/api/notifications/unread-on-load.ts", {
    "@/services/api/userAdmin/userAdminApi": asDefault({
      getNotifications: async () => {
        calls += 1;
        return { data: [calls] };
      },
    }),
  });

  let birthdayDone = false;
  const birthday = shared.waitUnreadOnLoad(7).then((r) => {
    birthdayDone = true;
    return r;
  });
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(birthdayDone, false, "birthday popup waits until the request is started");
  assert.equal(calls, 0);

  const fromNew = await shared.loadUnreadOnLoad(7);
  assert.deepEqual(await birthday, fromNew);
  assert.equal(calls, 1);

  await shared.loadUnreadOnLoad(8);
  assert.equal(calls, 2, "a different user gets its own request");
});
