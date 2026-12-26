const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(
  path.join(__dirname, '../src/lib/components/shared/MyCheckbox/StructuresCbx/index.tsx'),
  'utf8',
);
const Structures = [
  { Name: 'Sân thượng', Value: 0 },
  { Name: 'Hầm', Value: 4 },
];
const loadedModule = { exports: {} };
vm.runInNewContext(
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText,
  {
    module: loadedModule,
    exports: loadedModule.exports,
    require: (name) =>
      name === 'react/jsx-runtime' ? { jsx: (_type, props) => props }
      : name === 'antd' ? { Checkbox: { Group: 'group' } }
      : { useAdminContext: () => ({ enumList: { Structures } }) },
  },
);
const labels = (value) =>
  Array.from(loadedModule.exports.StructuresCbx({ value }).options, (o) => o.label);

test('Kết cấu thêm hides the Hầm chip because the basement field already covers it', () => {
  assert.deepEqual(labels(undefined), ['Sân thượng']);
  assert.deepEqual(labels([0]), ['Sân thượng']);
});

test('Kết cấu thêm keeps the Hầm chip when saved data has it, so it can be unticked', () => {
  assert.deepEqual(labels([4]), ['Sân thượng', 'Hầm']);
});
