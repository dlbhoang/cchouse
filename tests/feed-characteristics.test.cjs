const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const root = path.join(__dirname, '..');
const compile = source => ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
const fixtures = { exports: {} };
vm.runInNewContext(compile(fs.readFileSync(path.join(root, 'src/lib/dev/admin-ui-fixtures.ts'), 'utf8')), fixtures);
const get = route => fixtures.exports.getAdminUiFixture(route, new URLSearchParams());
const sandbox = { exports: {}, require(name) {
  if (name.endsWith('.css')) return {};
  if (name.includes('RenderArea')) return { default: ({ area }) => React.createElement('span', null, `${area} m²`) };
  if (name.includes('myFormat')) return { CombineStructures: (_, data) => `trệt, ${data.Floors} lầu` };
  return require(name);
} };
vm.runInNewContext(compile(fs.readFileSync(path.join(root, 'src/lib/components/admin/feed/modal/preview/Characteristics/index.tsx'), 'utf8')), sandbox);
const Component = sandbox.exports.default;
const render = data => renderToStaticMarkup(React.createElement(Component, { data, enums: get('Utils/EnumList').data }));

test('populated feed renders supported characteristics with disclosure and local design icons', () => {
  const html = render(get('FeedAdmin/7001').data.Property);
  assert.equal((html.match(/<dt>/g) || []).length, 14);
  assert.match(html, /Căn góc hẻm/);
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /data-desktop="true"/);
  assert.match(html, /Số phòng/);
  assert.match(html, /Số toilet/);
  assert.match(html, /Diện tích sàn/);
  for (const [, asset] of html.matchAll(/src="(\/images\/feed-detail\/[^"]+)"/g)) {
    const svg = fs.readFileSync(path.join(root, 'public', asset), 'utf8');
    const size = asset.endsWith('chevron-down.svg') ? 16 : 24;
    assert.match(svg, new RegExp(`<svg[^>]*width="${size}"[^>]*height="${size}"`));
  }
});
test('corner location respects the persisted flag and street location', () => {
  assert.match(render({ IsCorner: true, Location: 1 }), /Căn góc MT/);
  assert.match(render({ IsCorner: true, Location: 2 }), /Căn góc hẻm/);
  assert.doesNotMatch(render({ IsCorner: false, Location: 2 }), /Đặc điểm vị trí/);
});
test('stored features replace the corner fallback and split into two rows', () => {
  const html = render({ LocationName: 'Hẻm', IsOneWay: true, IsCorner: true, Location: 2, LocationFeatures: [2, 3, 6] });
  assert.match(html, /Hẻm \(1 chiều\)/);
  assert.match(html, /Căn góc hẻm, Có hẻm sau/);
  assert.match(html, /Đặc điểm nổi bật.*Khu compound/);
  assert.doesNotMatch(render({ IsCorner: true, Location: 2, LocationFeatures: [] }), /Đặc điểm vị trí/);
});
test('apartment details show only for apartments', () => {
  const unit = { ApartmentName: 'Landmark 1', ApartmentUnitType: 1, Block: 'L2', FloorNumber: '5', Code: 'CH-05', BalconyDirection: 3 };
  const html = render({ PropTypeId: 3, ...unit });
  for (const row of ['Tên dự án.*Landmark 1', 'Loại hình.*Chung cư / Căn hộ', 'Tháp / Block.*L2', 'Tầng số.*5', 'Mã căn hộ.*CH-05', 'Hướng ban công.*Nam'])
    assert.match(html, new RegExp(row));
  assert.equal(render({ PropTypeId: 1, ...unit }), '');
  assert.equal(render({ PropTypeId: 3 }), '');
});
test('missing values produce no blank rows or disclosure', () => {
  const html = render({ PropTypeName: '  ', LocationName: '', DirectionName: '', Furniture: ' ', Area: 0, FloorArea: 0, Structures: [], Floors: 0, Basement: 0, Utils: [9999], Equipments: [], Bedroom: 0, Bathroom: 0 });
  assert.equal(html, '');
});
test('short field lists have no unnecessary disclosure', () => {
  const html = render({ PropTypeName: 'Nhà phố', Bedroom: 3, Bathroom: 2 });
  assert.equal((html.match(/<dt>/g) || []).length, 3);
  assert.doesNotMatch(html, /<button/);
});
