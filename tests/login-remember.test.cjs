const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '../src/lib/pages/login/login-form/index.tsx'), 'utf8');

test('login form never writes the password to browser storage', () => {
  const writes = src.match(/localStorage\.setItem\([^;]*\);/g) ?? [];
  assert.ok(writes.length > 0);
  for (const w of writes) assert.doesNotMatch(w, /password/i, w);
});

test('login form rewrites legacy entries so only the email is kept', () => {
  assert.match(src, /localStorage\.setItem\(\s*rememberedLoginKey,\s*JSON\.stringify\(\{ email: values\.email \?\? '' \}\)\s*\)/);
});

test('checkbox label says it remembers the email, not the password', () => {
  assert.match(src, /Nhớ email đăng nhập/);
  assert.doesNotMatch(src, /Nhớ mật khẩu/);
});

test('failed login never calls logout, which would reload the page and wipe the message', () => {
  assert.doesNotMatch(src, /performLogout|signOut/);
});
