const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

// OCR dùng pdftoppm + tesseract tiếng Việt cài trên máy; thiếu thì bỏ qua test.
const hasOcr = (() => {
  try {
    execFileSync('pdftoppm', ['-v'], { stdio: 'ignore' });
    return execFileSync('tesseract', ['--list-langs'], { encoding: 'utf8' }).split('\n').includes('vie');
  } catch {
    return false;
  }
})();

const sandbox = { exports: {}, require };
vm.runInNewContext(ts.transpileModule(
  fs.readFileSync(path.join(__dirname, '..', 'src/lib/core/utils/pdfOcr.ts'), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } },
).outputText, sandbox);

test('reads Vietnamese text from a scanned regulation PDF', { skip: !hasOcr && 'thiếu pdftoppm hoặc tesseract vie' }, async () => {
  const pdf = fs.readFileSync(path.join(__dirname, '..', 'public/rule/trang-phuc.pdf'));
  const text = await sandbox.exports.ocrPdf(new Uint8Array(pdf));
  assert.match(text, /TRANG PHỤC/);
  assert.match(text, /dép lê/);
});
