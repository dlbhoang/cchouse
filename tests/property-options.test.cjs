const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const context = { exports: {} };
vm.runInNewContext(
  ts.transpileModule(fs.readFileSync('src/lib/components/shared/MySelect/property-options.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
  context,
);
const { hcmFirst, sortDistricts, needsPropName } = context.exports;
const names = (items) => Array.from(items, (item) => item.Name).join('|');
const list = (...values) => values.map((Name) => ({ Name }));

test('HCM and numbered districts come first', () => {
  assert.equal(names(hcmFirst(list('Hà Nội', 'Thành phố Hồ Chí Minh'))), 'Thành phố Hồ Chí Minh|Hà Nội');
  assert.equal(names(sortDistricts(list('Quận Bình Tân', 'Quận 10', 'Huyện Củ Chi', 'Quận 2'))), 'Quận 2|Quận 10|Huyện Củ Chi|Quận Bình Tân');
});

test('property name is only asked for buildings, hotels and restaurants', () => {
  assert.ok(['Chung cư', 'Tòa nhà', 'Khách sạn', 'Nhà hàng'].every(needsPropName));
  assert.equal(needsPropName('Nhà phố'), false);
});
