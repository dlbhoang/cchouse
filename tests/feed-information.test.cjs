const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const root = path.join(__dirname, '..');
const compile = file => ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
const fixtures = { exports: {} };
vm.runInNewContext(compile('src/lib/dev/admin-ui-fixtures.ts'), fixtures);
const data = fixtures.exports.getAdminUiFixture('FeedAdmin/7001', new URLSearchParams()).data;
const sandbox = { exports: {}, require };
vm.runInNewContext(compile('src/lib/components/admin/feed/modal/preview/Information/index.tsx'), sandbox);
const render = data => renderToStaticMarkup(React.createElement(sandbox.exports.default, { data }));
test('feed information uses actual type, dates, duration, status and post count', () => {
  const html = render(data);
  for (const expected of ['NB_7001 - Tin thường', '30 ngày', '26/05/2026', '25/06/2026', 'Chờ xử lý', '1 lần']) assert.ok(html.includes(expected), expected);
  const svg = fs.readFileSync(path.join(root, 'public/images/feed-detail/status-dot.svg'), 'utf8');
  assert.match(svg, /<svg[^>]*width="8"[^>]*height="8"/);
});
test('missing post count is unknown, never inferred from automatic renewal settings', () => {
  const html = render({ ...data, PostCount: undefined, AutoRenew: 999, FeedPricingTitle: undefined, StartDate: undefined, ExpiredDate: 'invalid-date' });
  assert.doesNotMatch(html, /999 lần|Invalid Date|Tin thường/);
  assert.match(html, /Số lần đăng tin<\/dt><dd>—/);
  assert.match(html, /Ngày đăng<\/dt><dd>—/);
});
test('explicit zero count stays zero, invalid counts are not displayed', () => {
  assert.match(render({ ...data, PostCount: 0 }), /0 lần/);
  for (const count of [-1, NaN, Infinity, 1.5]) assert.match(render({ ...data, PostCount: count }), /Số lần đăng tin<\/dt><dd>—/);
});
