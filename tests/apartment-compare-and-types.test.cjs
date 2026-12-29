const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const load = (file, modules = {}) => {
  const context = { exports: {}, require: (name) => modules[name] };
  vm.runInNewContext(
    ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText,
    context,
  );
  return context.exports;
};
const plain = (value) => JSON.parse(JSON.stringify(value));

const { buildTypeTree, toPaths, splitPaths } = load('src/lib/components/shared/MySelect/Property/prop-type-tree.ts');
const props = ['Nhà phố', 'Biệt thự', 'Chung cư', 'Nhà hàng', 'Tòa nhà', 'Nhà phố (đất trống)', 'Bệnh viện', 'Khách sạn', 'Kho xưởng']
  .map((Name, index) => ({ Id: index + 1, Name, IsActive: Name !== 'Khách sạn' }));
const units = [[1, 'Chung cư / Căn hộ'], [2, 'Duplex'], [5, 'Nhà phố'], [6, 'Biệt thự']].map(([Value, Name]) => ({ Value, Name }));
const tree = buildTypeTree(props, units);

test('property types are grouped by name and none is lost', () => {
  const shape = plain(tree).map((e) => `${e.label}: ${(e.children ?? []).map((c) => c.label).join(', ')}`);
  assert.deepEqual(shape, [
    'Chung cư: Chung cư / Căn hộ, Duplex',
    'Nhà ở (thấp tầng): Nhà phố, Biệt thự',
    'Đất: Nhà phố (đất trống)',
    'Thương mại & văn phòng: Nhà hàng, Tòa nhà, Khách sạn',
    'Kho & Nhà xưởng: Kho xưởng',
    'Bệnh viện: ',
    'Khác: Chung cư',
  ]);
});

test('apartment type 1 and property type 1 stay different, whole groups expand to active types', () => {
  assert.deepEqual(plain(toPaths(tree, [1], true)), [['chung-cu', 'u1']]);
  assert.deepEqual(plain(toPaths(tree, ['1', 7, 99], false)), [['nha-o', 'p1'], ['p7']]);
  assert.deepEqual(plain(splitPaths(tree, [['chung-cu', 'u2'], ['p7']])), { unitIds: [2], propIds: [7] });
  assert.deepEqual(plain(splitPaths(tree, [['thuong-mai']])), { unitIds: [], propIds: [4, 5] });
});

test('apartments and houses are compared separately', () => {
  const messages = [];
  const { CompareSlice, compareItems } = load('src/lib/stored/PropStored/CompareSlice/index.ts', {
    '@/lib/components/shared/NotiBase': { NotiBase: (type) => messages.push(type) },
    './price-range': load('src/lib/stored/PropStored/CompareSlice/price-range.ts'),
  });
  let state;
  const set = (next) => { state = { ...state, ...next }; };
  state = CompareSlice(set, () => state);
  const ids = (isUnit) => plain(compareItems(state.listCompare, isUnit).map((x) => x.Id));

  state.toggleCompare({ Id: 1, PriceVnd: 50e9 });
  state.toggleCompare({ Id: 1, PriceVnd: 4e9, IsUnit: true });
  state.toggleCompare({ Id: 2, PriceVnd: 4.2e9, IsUnit: true });
  assert.deepEqual([ids(false), ids(true)], [[1], [1, 2]]);

  state.toggleCompare({ Id: 3, PriceVnd: 12e6, IsUnit: true });
  assert.equal(messages.at(-1), 'error');
  state.toggleCompare({ Id: 1, PriceVnd: 4e9, IsUnit: true });
  assert.deepEqual([ids(false), ids(true)], [[1], [2]]);
  state.reset(true);
  assert.deepEqual([ids(false), ids(true)], [[1], []]);
});
