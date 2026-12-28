const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.join(__dirname, '..');
const compile = file => ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const fixtures = { exports: {} };
vm.runInNewContext(compile('src/lib/dev/admin-ui-fixtures.ts'), fixtures);
const calls = [];
const client = { get: async (url, { params }) => {
  calls.push({ url, params });
  const query = new URLSearchParams(Object.entries(params || {}).filter(([, value]) => value !== undefined).map(([key, value]) => [key, String(value)]));
  return fixtures.exports.getAdminUiFixture(url, query);
}, post: async (url, data) => { calls.push({ url, data }); return { data: 1 }; }, put: async (url, data) => { calls.push({ url, data }); return { data: true }; } };
const sandbox = { exports: {}, require(name) {
  if (name === 'swr') return { default: (key, fetch) => ({ key, fetch }) };
  if (name === '../api_config') return { axiosClient: client };
  throw new Error(name);
} };
vm.runInNewContext(compile('src/services/api/reportSpam/reportSpamApi.ts'), sandbox);
const api = sandbox.exports.default;
test('report reads combine list and matching filtered total from the versioned API', async () => {
  const result = await api.get({ Status: 0, pageSize: 2, pageIndex: 1 });
  assert.equal(result.data.length, 2);
  assert.equal(result.totalRow, 3);
  assert.ok(result.data.every(row => row.Status === 0 && row.Descriptions));
  const counts = await api.countStatus({ Status: 0 });
  assert.equal(counts.data.length, 2);
  assert.equal(counts.data[1].Count, 3);
});
test('creation sends only feed, reason codes and description to the authenticated endpoint', async () => {
  const payload = { FeedId: 7001, Types: [3], Descriptions: 'Kiểm tra ảnh' };
  await api.add(payload);
  assert.deepEqual(calls.at(-1), { url: 'v1.0/FeedReport', data: payload });
});
test('processing a report sends the matching id and note', async () => {
  await api.process(73, 'Đã gỡ tin');
  assert.deepEqual({ ...calls.at(-1), data: { ...calls.at(-1).data } }, { url: 'v1.0/FeedReport/73/QuickUpdate', data: { Id: 73, Note: 'Đã gỡ tin' } });
});
test('saved-listing notices go to the customer tab, reports stay internal warnings', () => {
  const types = { exports: {} };
  vm.runInNewContext(compile('src/services/api/notifications/notification-types.ts'), types);
  const category = ReferenceTypeName => types.exports.getNotificationCategory({ Title: 'Khách hàng lưu tin đăng', Description: '', ReferenceTypeName });
  assert.equal(category('UserWebsiteAcc'), 'interaction');
  assert.equal(category('ReportSpam'), 'warning');
  assert.equal(category('Feed'), 'review');
});
