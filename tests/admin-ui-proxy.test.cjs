const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const compile = (file) => ts.transpileModule(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const fixtureSandbox = { exports: {}, URLSearchParams };
const clientIpSandbox = { exports: {} };
const originSandbox = { exports: {}, URL };
vm.runInNewContext(compile('src/lib/core/utils/requestOrigin.ts'), originSandbox);
vm.runInNewContext(compile('src/lib/core/utils/clientIp.ts'), clientIpSandbox);
vm.runInNewContext(compile('src/lib/dev/admin-ui-fixtures.ts'), fixtureSandbox);

function harness({ mode = 'development', signedIn = true, qa = '1', upstreamBody = new ArrayBuffer(0), acceptEncoding, origin, internalUrl, upstreamHeaders = {} } = {}) {
  const calls = [];
  class Response {
    constructor(body, options = {}) { this.body = body; this.status = options.status ?? 200; this.headers = options.headers; }
    static json(body, options) { return new Response(body, options); }
  }
  const sandbox = {
    exports: {}, Headers, URLSearchParams, Blob, AbortSignal, console,
    process: { env: { NODE_ENV: mode, ADMIN_UI_QA: qa, NEXT_PUBLIC_API_URL: 'http://test-api.invalid/api', ...(internalUrl ? { API_INTERNAL_URL: internalUrl } : {}) } },
    require(name) {
      if (name === '@/lib/core/utils/clientIp') return clientIpSandbox.exports;
      if (name === '@/lib/core/utils/requestOrigin') return originSandbox.exports;
      if (name === 'next/server') return { NextResponse: Response };
      if (name === 'next-auth/jwt') return { getToken: async () => signedIn ? { token: 'unit-test-token' } : null };
      if (name === '@/services/auth/auth.config') return { authConfig: { secret: 'unit-test-secret' } };
      if (name === '@/lib/dev/admin-ui-fixtures') return fixtureSandbox.exports;
      if (name === 'node:util' || name === 'node:zlib') return require(name);
      throw new Error(`Unexpected dependency: ${name}`);
    },
    fetch: async (...args) => {
      calls.push(args);
      return { status: 200, headers: new Headers({ 'content-type': 'application/json', ...upstreamHeaders }), arrayBuffer: async () => upstreamBody };
    },
  };
  vm.runInNewContext(compile('src/app/api/proxy/[...path]/route.ts'), sandbox);
  const request = (method, route = "Property", body) => sandbox.exports[method]({
    method, body, cookies: { getAll: () => [] }, headers: new Headers({ 'x-forwarded-for': '1.2.3.4, 203.0.113.7', host: 'localhost:3003', ...(acceptEncoding ? { 'accept-encoding': acceptEncoding } : {}), ...(origin ? { origin } : {}) }), nextUrl: new URL('http://localhost:3003/api/proxy/Property?pageSize=10'),
  }, { params: Promise.resolve({ path: route.split('/') }) });
  return { request, calls };
}

test('authenticated local QA read returns fixtures without contacting backend', async () => {
  const h = harness(); const r = await h.request('GET');
  assert.equal(r.status, 200); assert.equal(r.body.data.length, 10);
  assert.equal(r.headers['X-Admin-UI-Fixture'], '1'); assert.equal(h.calls.length, 0);
});
test('QA write is blocked before reaching backend', async () => {
  const h = harness(); const r = await h.request('POST');
  assert.equal(r.status, 405); assert.equal(h.calls.length, 0);
});
test('QA mode does not provide mock records without an authenticated session', async () => {
  const h = harness({ signedIn: false }); const r = await h.request('GET');
  assert.equal(r.status, 401); assert.equal(h.calls.length, 0);
});
test('production ignores the QA flag and preserves normal proxy forwarding', async () => {
  const h = harness({ mode: 'production' }); const r = await h.request('GET');
  assert.equal(r.status, 200); assert.equal(h.calls.length, 1);
  assert.equal(h.calls[0][0], 'http://test-api.invalid/api/Property?pageSize=10');
  assert.equal(h.calls[0][1].headers.get('Authorization'), 'Bearer unit-test-token');
  assert.equal(h.calls[0][1].headers.get('X-Forwarded-For'), '203.0.113.7');
});

test('unmapped QA reads stay within the mock dataset', async () => {
  const h = harness(); const response = await h.request('GET', 'UnknownEndpoint');
  assert.equal(response.status, 200); assert.equal(response.body.data.length, 0);
  assert.equal(response.headers['X-Admin-UI-Fixture'], '1'); assert.equal(h.calls.length, 0);
});

test('the session sent to the browser never carries the backend token', async () => {
  const sandbox = { exports: {}, process: { env: {} } };
  vm.runInNewContext(compile('src/services/auth/auth.config.ts'), sandbox);
  const { callbacks } = sandbox.exports.authConfig;
  const jwt = await callbacks.jwt({ token: {}, user: { Id: 1, token: 'secret-backend-token' } });
  const session = await callbacks.session({ session: {}, token: jwt });
  assert.equal(jwt.token, 'secret-backend-token');
  assert.ok(!JSON.stringify(session).includes('secret-backend-token'));
});

const stream = (...sizes) => new ReadableStream({
  start(c) { for (const n of sizes) c.enqueue(new Uint8Array(n)); c.close(); },
});

test('a body without content-length is capped at 50MB', async () => {
  const h = harness({ qa: '0' });
  const tooBig = await h.request('POST', 'Property', stream(50 * 1024 * 1024, 1));
  assert.equal(tooBig.status, 413); assert.equal(h.calls.length, 0);
  await h.request('POST', 'Property', stream(3, 4));
  assert.equal(h.calls[0][1].body.size, 7);
  assert.ok(h.calls[0][1].signal);
});

test('large JSON is gzipped only when the browser accepts gzip', async () => {
  const zlib = require('node:zlib');
  const json = JSON.stringify({ data: Array.from({ length: 500 }, (_, i) => ({ Id: i, Name: 'Phường ' + i })) });
  const upstreamBody = new TextEncoder().encode(json).buffer;
  const gz = await harness({ qa: '0', upstreamBody, acceptEncoding: 'gzip, deflate, br' }).request('GET');
  assert.equal(gz.headers['Content-Encoding'], 'gzip');
  assert.equal(zlib.gunzipSync(gz.body).toString(), json);
  assert.ok(gz.body.byteLength < json.length / 3);
  const plain = await harness({ qa: '0', upstreamBody }).request('GET');
  assert.equal(plain.headers['Content-Encoding'], undefined);
  const small = await harness({ qa: '0', upstreamBody: new TextEncoder().encode('{"data":[]}').buffer, acceptEncoding: 'gzip' }).request('GET');
  assert.equal(small.headers['Content-Encoding'], undefined);
});

test('cross-site writes are refused; same-site writes and cross-site reads pass', async () => {
  const evil = harness({ qa: '0', origin: 'https://evil.example' });
  assert.equal((await evil.request('POST', 'Property', stream(2))).status, 403);
  assert.equal(evil.calls.length, 0);
  assert.equal((await evil.request('GET')).status, 200);
  const same = harness({ qa: '0', origin: 'http://localhost:3003' });
  assert.equal((await same.request('POST', 'Property', stream(2))).status, 200);
});

test('signed-out writes are capped at the backend 8MiB upload limit, an 8MB onboarding upload still passes', async () => {
  const h = harness({ qa: '0', signedIn: false });
  assert.equal((await h.request('POST', 'Utils/Upload', stream(8 * 1024 * 1024, 1))).status, 413);
  assert.equal(h.calls.length, 0);
  assert.equal((await h.request('POST', 'Utils/Upload', stream(8_000_000 + 4096))).status, 200);
});

test('proxied responses carry nosniff', async () => {
  const r = await harness({ qa: '0' }).request('GET');
  assert.equal(r.headers['X-Content-Type-Options'], 'nosniff');
});

test('backend CSP and cache policy reach the browser', async () => {
  const r = await harness({ qa: '0', upstreamHeaders: { 'content-security-policy': "default-src 'none'; sandbox", 'cache-control': 'private, max-age=300' } }).request('GET');
  assert.equal(r.headers['content-security-policy'], "default-src 'none'; sandbox");
  assert.equal(r.headers['cache-control'], 'private, max-age=300');
});

test('the server calls the API on its internal address when one is configured', async () => {
  const h = harness({ qa: '0', internalUrl: 'http://127.0.0.1:5224/api' });
  await h.request('GET');
  assert.equal(h.calls[0][0], 'http://127.0.0.1:5224/api/Property?pageSize=10');
  assert.equal(h.calls[0][1].headers.get('X-Forwarded-For'), '203.0.113.7');
});
