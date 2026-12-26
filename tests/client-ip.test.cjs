const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const sandbox = { exports: {} };
vm.runInNewContext(ts.transpileModule(
  fs.readFileSync(path.join(__dirname, '..', 'src/lib/core/utils/clientIp.ts'), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
).outputText, sandbox);
const forwarded = (value) => sandbox.exports.clientIpHeaders(new Headers(value ? { 'x-forwarded-for': value } : {}))['X-Forwarded-For'];

test('only the address appended by our reverse proxy is forwarded', () => {
  assert.equal(forwarded('203.0.113.7'), '203.0.113.7');
  assert.equal(forwarded('1.2.3.4, 203.0.113.7'), '203.0.113.7');
  assert.equal(forwarded(''), undefined);
});

test('the original scheme set by our reverse proxy is forwarded', () => {
  const h = (v) => sandbox.exports.clientIpHeaders(new Headers(v));
  assert.equal(h({ 'x-forwarded-proto': 'https' })['X-Forwarded-Proto'], 'https');
  assert.equal(h({ 'x-forwarded-proto': 'https, http' })['X-Forwarded-Proto'], 'https');
  assert.equal(h({})['X-Forwarded-Proto'], undefined);
});
