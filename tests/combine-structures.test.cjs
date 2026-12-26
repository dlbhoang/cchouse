const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(
  path.join(__dirname, '../src/lib/core/utils/myFormat.ts'),
  'utf8',
);
const loadedModule = { exports: {} };
vm.runInNewContext(
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
  { module: loadedModule, exports: loadedModule.exports, require: () => ({}) },
);
const { CombineStructures } = loadedModule.exports;

const structures = [
  { Name: 'Sân thượng', Value: 0 },
  { Name: 'Lửng', Value: 1 },
  { Name: 'Hầm', Value: 4 },
];

test('CombineStructures does not repeat hầm when both basement count and Hầm chip are set', () => {
  assert.equal(
    CombineStructures(structures, { Basement: 1, Floors: 1, Structures: [4] }),
    '1 hầm, trệt, 1 lầu',
  );
});

test('CombineStructures keeps the Hầm chip when no basement count is set', () => {
  assert.equal(
    CombineStructures(structures, { Basement: 0, Floors: 1, Structures: [4] }),
    'trệt, 1 lầu, hầm',
  );
});

test('CombineStructures keeps lửng before floors without repeating it', () => {
  assert.equal(
    CombineStructures(structures, { Basement: 0, Floors: 1, Structures: [1, 0] }),
    'trệt, lửng, 1 lầu, sân thượng',
  );
});
