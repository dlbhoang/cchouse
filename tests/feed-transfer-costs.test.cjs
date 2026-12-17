const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const source = fs.readFileSync('src/lib/components/admin/feed/modal/preview/TransferCosts/calculate.ts', 'utf8');
const sandbox = { exports: {}, Intl };
vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, sandbox);
const { calculateTransferCosts, displayCost } = sandbox.exports;
const property = { TransType: 1, HiddenPrice: false, PaymentMethod: 1, FullPrice: 110e9 };

test('110 billion design example calculates each fee and total, retaining unrounded total internally', () => {
  const costs = calculateTransferCosts(property);
  assert.equal(costs.incomeTax, 2.2e9);
  assert.equal(costs.registration, 550e6);
  assert.equal(costs.notary, 34.2e6);
  assert.equal(costs.total, 2784200000);
  assert.equal(displayCost(costs.total), '2.78 tỷ');
});
test('notary bands handle exact boundaries, jump at 50 million and maximum cap', () => {
  for (const [price, expected] of [[49999999,50000],[50e6,100000],[100e6,100000],[1e9,1e6],[3e9,2.2e6],[5e9,3.2e6],[10e9,5.2e6],[100e9,32.2e6],[110e9,34.2e6],[1e12,70e6]]) {
    assert.equal(calculateTransferCosts({ ...property, FullPrice: price }).notary, expected, String(price));
  }
});
test('hidden, unknown, rental and unconverted foreign currency prices do not reveal a cost estimate', () => {
  for (const overrides of [{ HiddenPrice: true }, { TransType: 2 }, { TransType: 0 }, { PaymentMethod: 4 }, ...[0,-1,NaN,Infinity,1.5,Number.MAX_SAFE_INTEGER+1].map(FullPrice => ({ FullPrice }))]) {
    assert.equal(calculateTransferCosts({ ...property, ...overrides }), null);
  }
});
