const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const compile = source => ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText;
function shareScope(writeText) {
  let fallback, success=0;
  const scope={exports:{},window:{location:{origin:'http://localhost:3005'}},navigator:{clipboard:{writeText}},require:name=>{
    if(name==='antd')return {Input:()=>null,message:{success:()=>success++}};
    if(name.includes('antd-lucide'))return {Modal:{info:args=>fallback=args}};
    return require(name);
  }};
  vm.runInNewContext(compile(fs.readFileSync('src/lib/components/admin/feed/modal/preview/share-feed.tsx','utf8')),scope);
  return {run:scope.exports.shareFeed,fallback:()=>fallback,success:()=>success};
}
test('share copies the same-origin detail URL; invalid/unsaved identifiers do nothing',async()=>{
  const links=[];const action=shareScope(async link=>links.push(link));
  for(const id of [0,-1,NaN,1.5])await action.run(id);
  assert.equal(links.length,0);
  await action.run(7001);
  assert.deepEqual(links,['http://localhost:3005/admin/feed/7001/detail']);
  assert.equal(action.success(),1);
});
test('clipboard failure exposes a read-only selectable link instead of reporting false success',async()=>{
  const action=shareScope(async()=>{throw new Error('clipboard blocked')});await action.run(7001);
  assert.equal(action.success(),0);
  assert.equal(action.fallback().content.props.value,'http://localhost:3005/admin/feed/7001/detail');
  assert.equal(action.fallback().content.props.readOnly,true);
});
const source=fs.readFileSync('src/lib/components/admin/feed/modal/preview/GalleryActions/index.tsx','utf8');
const parsed=ts.createSourceFile('actions.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
let toggle;
function visit(node){if(ts.isVariableDeclaration(node)&&node.name.getText(parsed)==='toggleCart')toggle=node.initializer.getText(parsed);ts.forEachChild(node,visit)}visit(parsed);
function cart(propertyId, fail=false){const calls=[], loading=[];let mutated=0;const scope={exports:{},propertyId,saving:false,setSaving:value=>loading.push(value),userAdminApi:{toggleSaveProp:async id=>{calls.push(id);if(fail)throw new Error('blocked')}},mutate:async()=>mutated++};vm.runInNewContext(compile(`exports.run=${toggle}`),scope);return {run:scope.exports.run,calls,loading,mutated:()=>mutated};}
test('cart targets the linked property, refreshes shared saved data only after success and ignores unlinked feeds',async()=>{
  const action=cart(9001);await action.run();assert.deepEqual(action.calls,[9001]);assert.equal(action.mutated(),1);assert.deepEqual(action.loading,[true,false]);
  const missing=cart(null);await missing.run();assert.equal(missing.calls.length,0);
});
test('failed cart persistence keeps prior shared state and releases loading',async()=>{
  const action=cart(9001,true);await action.run();assert.equal(action.mutated(),0);assert.deepEqual(action.loading,[true,false]);
});
