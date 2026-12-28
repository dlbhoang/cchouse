const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const ast = ts.createSourceFile(
  'fileServices.ts',
  fs.readFileSync(path.join(__dirname, '../src/services/api/services/fileServices.ts'), 'utf8'),
  ts.ScriptTarget.Latest,
  true
);
const wanted = ['handleFilesV2', 'uploadImages', 'processFiles'];
const code = ast.statements
  .filter((node) => ts.isVariableStatement(node)
    && node.declarationList.declarations.some((item) => wanted.includes(item.name.getText(ast))))
  .map((node) => node.getText(ast))
  .join('\n');

const sent = [];
const sandbox = {
  exports: {},
  FormData,
  console: { log() {}, error() {} },
  NotiBase() {},
  compressImage: async (file) => file,
  utilsApi: { upload: async (form) => { sent.push(form); return { data: ['/new.jpg'] }; } },
};
vm.runInNewContext(
  ts.transpileModule(`${code}; exports.uploadImages = uploadImages;`, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText,
  sandbox
);
const { uploadImages } = sandbox.exports;
const originFileObj = new File(['x'], 'a.jpg', { type: 'image/jpeg' });

test('images uploaded on selection are not uploaded again', async () => {
  const urls = await uploadImages([
    { url: '/old.jpg' },
    { status: 'done', originFileObj, response: { data: ['/stamped.jpg'] } },
  ], 'ApartmentUnit', true);
  assert.deepEqual([...urls], ['/old.jpg', '/stamped.jpg']);
  assert.equal(sent.length, 0);
});

test('an unfinished upload is sent on save and keeps the watermark', async () => {
  const urls = await uploadImages([{ status: 'uploading', originFileObj }], 'ApartmentUnit', true);
  assert.deepEqual([...urls], ['/new.jpg']);
  assert.equal(sent[0].get('Watermark'), 'true');
});
