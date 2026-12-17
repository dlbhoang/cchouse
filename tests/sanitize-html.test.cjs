const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const { JSDOM } = require('jsdom');
const createDOMPurify = require('dompurify');

const source = fs.readFileSync(path.join(__dirname, '../src/lib/core/utils/sanitizeHtml.ts'), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText;

function load(withDom) {
  const purify = createDOMPurify(new JSDOM('').window);
  const sandbox = {
    exports: {},
    require: (name) => (name === 'dompurify' ? purify : require(name)),
    window: withDom ? {} : undefined,
  };
  vm.runInNewContext(compiled, sandbox);
  return sandbox.exports.sanitizeHtml;
}

const browser = load(true);
const server = load(false);

test('removes script tags and inline event handlers', () => {
  const out = browser('<p onclick="alert(1)">Hi</p><script>alert(1)</script><img src="a.jpg" onerror="alert(1)">');
  assert.doesNotMatch(out, /<script|onclick|onerror|alert/i);
  assert.match(out, /<p>Hi<\/p>/);
  assert.match(out, /<img src="a\.jpg">/);
});

test('removes javascript: links', () => {
  assert.doesNotMatch(browser('<a href="javascript:alert(1)">x</a>'), /javascript:/i);
});

test('keeps normal article markup', () => {
  const out = browser('<h2>Tiêu đề</h2><p><strong>Đậm</strong> <a href="https://example.com">link</a></p><ul><li>1</li></ul><table><tbody><tr><td>a</td></tr></tbody></table>');
  assert.match(out, /<h2>Tiêu đề<\/h2>/);
  assert.match(out, /<strong>Đậm<\/strong>/);
  assert.match(out, /<table>/);
});

test('removes iframes, forms, objects, style attributes and srcdoc', () => {
  const out = browser('<iframe src="https://www.youtube.com/embed/a"></iframe><form action="x"><input></form><object data="x"></object><p style="position:fixed">x</p>');
  assert.doesNotMatch(out, /<iframe|<form|<object|style=/i);
});

test('removes svg script payloads', () => {
  assert.doesNotMatch(browser('<svg><script>alert(1)</script></svg>'), /<script|alert/i);
});

test('server fallback strips every tag instead of returning raw HTML', () => {
  const out = server('<script>alert(1)</script><p onclick="x">Hi</p>');
  assert.doesNotMatch(out, /[<>]/);
  assert.match(out, /Hi/);
});
