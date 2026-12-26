const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const root = path.join(__dirname, '..');
const compile = file => ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
const fixture = { exports: {} };
vm.runInNewContext(compile('src/lib/dev/admin-ui-fixtures.ts'), fixture);
const get = route => fixture.exports.getAdminUiFixture(route, new URLSearchParams()).data;
const sandbox = { exports: {}, require(name) {
  if (name.includes('antd-lucide')) return { Modal: () => null };
  if (name.includes('share-feed')) return { shareFeed: () => {} };
  if (name.includes('reportSpamApi')) return { default: {} };
  return require(name);
} };
vm.runInNewContext(compile('src/lib/components/admin/feed/modal/preview/Summary/index.tsx'), sandbox);
const Summary = sandbox.exports.default;
const render = (data, moderationReview = false) => renderToStaticMarkup(React.createElement(Summary, { data, enums: get('Utils/EnumList'), moderationReview }));
test('summary renders real metrics, views and local design assets', () => {
  const html = render(get('FeedAdmin/7001'));
  for (const value of ['49.5 Tỷ', '105', 'Sổ hồng', 'Nhà phố', '120', 'Chia sẻ', 'Báo xấu']) assert.ok(html.includes(value), value);
  for (const [, asset] of html.matchAll(/src="(\/images\/feed-detail\/[^"]+)"/g)) {
    const svg = fs.readFileSync(path.join(root, 'public', asset), 'utf8');
    const size = asset.endsWith('map-pin.svg') ? 24 : 16;
    assert.match(svg, new RegExp(`<svg[^>]*width="${size}"[^>]*height="${size}"`));
  }
});
test('hidden price and hidden house number do not leak through the summary', () => {
  const data = get('FeedAdmin/7001');
  const html = render({ ...data, Property: { ...data.Property, AddressNumber: 'SECRET-NUMBER', ShowAddressNumber: false, HiddenPrice: true, DisplayPrice: '987654 Tỷ', PricePerSquareMeter: 'SECRET-PRICE' } });
  assert.match(html, /Thoả thuận/);
  assert.doesNotMatch(html, /SECRET-NUMBER|987654|SECRET-PRICE|Thương lượng/);
});
test('unsaved preview has no share or report action and rental price has the right label', () => {
  const data = get('FeedAdmin/7001');
  const html = render({ ...data, Id: 0, Property: { ...data.Property, TransType: 2 } });
  assert.match(html, /Giá thuê/);
  assert.doesNotMatch(html, /Chia sẻ|Báo xấu/);
});
test('moderation summary omits sharing and reporting actions', () => {
  const data = get('FeedAdmin/7001');
  const html = render(data, true);
  assert.doesNotMatch(html, /Chia sẻ|Báo xấu|Lượt xem/);
});
