const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const sandbox = { exports: {} };
vm.runInNewContext(ts.transpileModule(
  fs.readFileSync(path.join(__dirname, '..', 'src/lib/core/utils/paperUrl.ts'), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
).outputText, sandbox);
const { viewUrl } = sandbox.exports;

test('private staff papers are shown through the authenticated API', () => {
  const paper = 'https://batdongsan.blob.core.windows.net/cchouse-private//UserPaper/202612/a.jpg';
  assert.equal(viewUrl(paper), `/api/proxy/Images/Private?url=${encodeURIComponent(paper)}`);
});

test('public images and local previews are left alone', () => {
  for (const url of [
    'https://batdongsan.blob.core.windows.net/cchouse/Property/202612/a.jpg',
    'https://evil.example/cchouse-private/a.jpg',
    'blob:http://localhost:3003/abc',
    '/images/image-unavailable.svg',
    undefined,
  ]) assert.equal(viewUrl(url), url);
});
