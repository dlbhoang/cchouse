const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const load = (file, require) => {
  const box = { exports: {}, require };
  const source = fs.readFileSync(path.join(__dirname, '..', 'src/lib/components', file), 'utf8');
  vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, box);
  return box.exports;
};
const phone = load('shared/MyFormItem/MultiplePhoneNumber/phone-validation.ts');
const { parseContact, groupContacts, maskPhone } = load('admin/apartment/investor-contacts.ts', () => phone);

test('investor input accepts the ways people type a name and phone', () => {
  for (const [typed, saved] of [
    ['Anh Duy - 0767593456', 'Anh Duy - 0767593456'],
    ['Anh Duy-0767593456', 'Anh Duy - 0767593456'],
    ['Chị Liên 0396 378 348', 'Chị Liên - 0396378348'],
    ['Anh Duy - +84 767 593 456', 'Anh Duy - 0767593456'],
    ['Vingroup - 1900 232389', 'Vingroup - 1900232389'],
    ['Vingroup', 'Vingroup'],
    ['Novaland 2', 'Novaland 2'],
  ]) assert.equal(parseContact(typed).contact, saved, typed);
  for (const typed of ['0767593456', 'Anh Duy - 12345', 'A|B - 0767593456', ' - 0767593456'])
    assert.ok(parseContact(typed).error, typed);
});

test('contacts are grouped by person and masked', () => {
  const groups = groupContacts(['Anh Duy - 0767593456', 'Anh Duy - 0767593457', 'Vingroup']);
  assert.deepEqual(JSON.parse(JSON.stringify(groups)), [{ name: 'Anh Duy', phones: ['0767593456', '0767593457'] }, { name: 'Vingroup', phones: [] }]);
  assert.equal(maskPhone('0767593456'), '0767593***');
});
