const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../src/services/api/services/fileServices.ts'), 'utf8');
const ast = ts.createSourceFile('fileServices.ts', source, ts.ScriptTarget.Latest, true);
const statement = ast.statements.find(node => ts.isVariableStatement(node) && node.declarationList.declarations.some(item => item.name.getText(ast) === 'processFiles'));
const compiled = ts.transpileModule(`${statement.getText(ast)}; exports.processFiles = processFiles;`, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const sandbox = { exports: {}, NotiBase: () => {} };
vm.runInNewContext(compiled, sandbox);
const formSource = fs.readFileSync(path.join(__dirname, '../src/lib/components/admin/feed/form/addEdit/index.tsx'), 'utf8');
const formAst = ts.createSourceFile('form.tsx', formSource, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
let previewDeclaration;
function visit(node) {
  if (ts.isVariableDeclaration(node) && node.name.getText(formAst) === 'previewVideo') previewDeclaration = node;
  ts.forEachChild(node, visit);
}
visit(formAst);
sandbox.fileServices = { processFiles: sandbox.exports.processFiles };
const previewCompiled = ts.transpileModule(`exports.preview = data => { const ${previewDeclaration.getText(formAst)}; return previewVideo; };`, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
vm.runInNewContext(previewCompiled, sandbox);
test('video preview file processing resolves stored and newly uploaded URLs', () => {
  const preview = Video => sandbox.exports.preview({ Property: { Video } });
  assert.equal(preview('/direct.mp4'), '/direct.mp4');
  assert.equal(preview([{ url: '/stored.mp4' }]), '/stored.mp4');
  assert.equal(preview([{ response: { data: ['/uploaded.mp4'] } }]), '/uploaded.mp4');
  assert.equal(preview([]), '');
  assert.equal(preview(undefined), '');
  assert.equal(preview([{ status: 'error', url: '/failed.mp4' }]), '');
});
