const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(path.join(__dirname, '../src/app/api/image-proxy/route.ts'), 'utf8');
const ast = ts.createSourceFile('route.ts', source, ts.ScriptTarget.Latest, true);
const pick = name => ast.statements.find(node => ts.isVariableStatement(node) && node.declarationList.declarations.some(item => item.name.getText(ast) === name)).getText(ast);
const compiled = ts.transpileModule(`${pick('IMAGE_TYPES')}\n${pick('imageContentType')}\nexports.imageContentType = imageContentType;`, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const sandbox = { exports: {} };
vm.runInNewContext(compiled, sandbox);
const { imageContentType } = sandbox.exports;

test('image proxy keeps real image types', () => {
  assert.equal(imageContentType('image/webp', '/cchouse/a.bin'), 'image/webp');
});

test('image proxy infers type for legacy octet-stream blobs from the extension', () => {
  assert.equal(imageContentType('application/octet-stream', '/cchouse/User/1/a.PNG'), 'image/png');
  assert.equal(imageContentType('application/octet-stream', '/cchouse/p/a.jpeg'), 'image/jpeg');
  assert.equal(imageContentType('', '/cchouse/p/a.jpg'), 'image/jpeg');
});

test('image proxy rejects non-images', () => {
  assert.equal(imageContentType('application/octet-stream', '/cchouse/p/a.html'), null);
  assert.equal(imageContentType('application/octet-stream', '/cchouse/p/noext'), null);
  assert.equal(imageContentType('text/html', '/cchouse/p/a.png'), null);
});

test('image proxy rejects SVG, which can run scripts on the admin origin', () => {
  assert.equal(imageContentType('image/svg+xml', '/cchouse/p/a.svg'), null);
  assert.equal(imageContentType('image/svg+xml; charset=utf-8', '/cchouse/p/a.png'), null);
  assert.equal(imageContentType('application/octet-stream', '/cchouse/p/a.svg'), null);
});
