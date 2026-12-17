const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(
  path.join(
    __dirname,
    '../src/lib/components/shared/ImagesPreview/crop-geometry.ts',
  ),
  'utf8',
);
const loadedModule = { exports: {} };
vm.runInNewContext(
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
  { module: loadedModule, exports: loadedModule.exports },
);
const { createCropRect, toNaturalCropRect } = loadedModule.exports;

test('crop selection clamps a reverse drag to image bounds', () => {
  const crop = createCropRect(
    { x: 120, y: 80 },
    { x: -10, y: 15 },
    100,
    60,
  );

  assert.deepEqual(JSON.parse(JSON.stringify(crop)), {
    x: 0,
    y: 15,
    width: 100,
    height: 45,
  });
});

test('crop selection maps displayed pixels to natural image pixels', () => {
  const crop = toNaturalCropRect(
    { x: 25, y: 10, width: 50, height: 25 },
    100,
    50,
    400,
    200,
  );

  assert.deepEqual(JSON.parse(JSON.stringify(crop)), {
    sx: 100,
    sy: 40,
    sw: 200,
    sh: 100,
  });
});

test('crop selection rejects invalid image dimensions', () => {
  assert.equal(createCropRect({ x: 0, y: 0 }, { x: 10, y: 10 }, 0, 20), undefined);
  assert.equal(
    toNaturalCropRect(
      { x: 0, y: 0, width: 10, height: 10 },
      10,
      10,
      0,
      20,
    ),
    undefined,
  );
});
