const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(
  path.join(__dirname, '../src/services/api/services/fileServices.ts'),
  'utf8'
);
const ast = ts.createSourceFile('fileServices.ts', source, ts.ScriptTarget.Latest, true);
const statement = ast.statements.find(
  (node) =>
    ts.isVariableStatement(node) &&
    node.declarationList.declarations.some(
      (item) => item.name.getText(ast) === 'areFilesUploaded'
    )
);
const compiled = ts.transpileModule(
  `${statement.getText(ast)}; exports.areFilesUploaded = areFilesUploaded;`,
  { compilerOptions: { module: ts.ModuleKind.CommonJS } }
).outputText;
const sandbox = { exports: {} };
vm.runInNewContext(compiled, sandbox);

test('requires every required file to finish uploading with a stored URL', () => {
  const { areFilesUploaded } = sandbox.exports;

  assert.equal(areFilesUploaded(undefined), false);
  assert.equal(areFilesUploaded([]), false);
  assert.equal(areFilesUploaded([{ status: 'uploading', url: 'blob:pending' }]), false);
  assert.equal(areFilesUploaded([{ status: 'error', url: '/failed.jpg' }]), false);
  assert.equal(areFilesUploaded([{ status: 'done' }]), false);
  assert.equal(areFilesUploaded([{ status: 'done', response: { data: ['/uploaded.jpg'] } }]), true);
  assert.equal(areFilesUploaded([{ url: '/stored.jpg' }]), true);
  assert.equal(
    areFilesUploaded([
      { status: 'done', response: { data: ['/front.jpg'] } },
      { status: 'uploading', url: 'blob:back' },
    ]),
    false
  );
});
