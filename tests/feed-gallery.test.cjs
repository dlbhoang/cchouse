const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const root = path.join(__dirname, '..');
const Image = props => React.createElement('img', { src: props.src, alt: props.alt });
Image.PreviewGroup = ({ children }) => children;
const sandbox = { exports: {}, require(name) {
  if (name.endsWith('.css')) return {};
  if (name === 'antd') return { Image, Empty: ({ description }) => React.createElement('p', null, description) };
  if (name === 'next/dynamic') return { default: () => () => null };
  if (name === 'react-player') return { default: ({ url }) => React.createElement('video', { src: url, controls: true }) };
  return require(name);
} };
const source = fs.readFileSync(path.join(root, 'src/lib/components/admin/feed/modal/preview/ImageZone/index.tsx'), 'utf8');
vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText, sandbox);
const render = props => renderToStaticMarkup(React.createElement(sandbox.exports.default, props));
test('gallery counts images and video together and exposes selectable thumbnails', () => {
  const html = render({ images: ['/one.jpg', '/two.jpg', '/three.jpg'], video: '/video.mp4' });
  assert.match(html, /1 \/ 4/);
  assert.match(html, /Xem ảnh bất động sản 3/);
  assert.match(html, /Xem video bất động sản/);
  assert.equal((html.match(/aria-pressed="true"/g) || []).length, 1);
  for (const asset of ['previous.svg', 'next.svg']) {
    const svg = fs.readFileSync(path.join(root, 'public/images/feed-detail', asset), 'utf8');
    assert.match(svg, /<svg[^>]*width="16"[^>]*height="16"/);
  }
});
test('single video is playable and single item navigation is disabled', () => {
  const html = render({ images: [], video: '/video.mp4' });
  assert.match(html, /1 \/ 1/);
  assert.match(html, /controls/);
  assert.equal((html.match(/disabled=""/g) || []).length, 2);
});
test('empty and blank image inputs render a real empty state without a false counter', () => {
  const html = render({ images: ['', '  '] });
  assert.match(html, /Chưa có hình ảnh \/ video/);
  assert.doesNotMatch(html, /feed-gallery-counter|Xem ảnh bất động sản/);
});
