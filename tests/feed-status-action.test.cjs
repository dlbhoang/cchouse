const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const source = fs.readFileSync('src/lib/components/admin/feed/modal/preview/index.tsx','utf8');
const parsed = ts.createSourceFile('preview.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
let action;
function visit(node) { if(ts.isVariableDeclaration(node)&&node.name.getText(parsed)==='handleStatus') action=node.initializer.getText(parsed); ts.forEachChild(node,visit); }
visit(parsed);
function setup(changeStatus, moderationNotification, getById = async () => ({ data: { Id: 7001 } })) {
  let closed=0;
  let refreshed;
  const scope={exports:{},feedApi:{changeStatus,getById},liveData:{Id:7001},reason:'  Cần bổ sung hình ảnh  ',moderationNotification,setLiveData:value=>{refreshed=value;},handleCancel:()=>closed++};
  vm.runInNewContext(ts.transpileModule(`exports.run = ${action}`,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,scope);
  return {run:scope.exports.run,closed:()=>closed,refreshed:()=>refreshed};
}
test('status action awaits persistence, trims reason and closes only on success',async()=>{
  let resolve;
  let received;
  const pending=new Promise(done=>resolve=done);
  const action=setup(value=>{received=value;return pending;});
  const result=action.run(3);
  assert.equal(action.closed(),0);
  assert.equal(received.Id,7001);
  assert.equal(received.Status,3);
  assert.equal(received.ReasonDeny,'Cần bổ sung hình ảnh');
  resolve(); await result;
  assert.equal(action.closed(),1);
});
test('failed status update preserves the detail and reason for retry',async()=>{
  const action=setup(async()=>{throw new Error('API unavailable');});
  await assert.rejects(action.run(3),/API unavailable/);
  assert.equal(action.closed(),0);
});
test('moderation actions refresh the result state and keep the Figma review open',async()=>{
  const review = { Id: 7001, Status: 1, StatusName: 'Đang hiển thị' };
  const action=setup(async()=>{}, { Id: 42 }, async id => {
    assert.equal(id,7001);
    return { data: review };
  });
  await action.run(1);
  assert.equal(action.closed(),0);
  assert.equal(action.refreshed(),review);
});
