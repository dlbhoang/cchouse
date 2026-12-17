const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const source = fs.readFileSync(path.join(__dirname, '../src/lib/components/admin/feed/modal/preview/Description/index.tsx'), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
const sandbox = { exports: {}, require(name) {
  if (name.includes('phone-btn')) return { default: ({ phone, revealLabel }) => React.createElement('button', null, phone, revealLabel) };
  return require(name);
} };
vm.runInNewContext(compiled, sandbox);
const Component = sandbox.exports.default;
const render = props => renderToStaticMarkup(React.createElement(Component, props));
test('description preserves plain text safely and associates the phone with the supplied record', () => {
  const html = render({ content: 'Dòng 1\n<script>alert(1)</script>', phone: '0900000000' });
  assert.match(html, /Dòng 1\n&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /SĐT liên hệ/);
  assert.match(html, /0900000000Hiện SĐT/);
  assert.match(html, /data-expanded="false"/);
});
test('absent description has no card and absent phone has no empty contact row', () => {
  assert.equal(render({ content: '  \n ', phone: '0900000000' }), '');
  assert.doesNotMatch(render({ content: 'Mô tả ngắn', phone: ' ' }), /SĐT liên hệ/);
});
