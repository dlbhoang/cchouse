const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const sandbox = { exports: {} };
vm.runInNewContext(ts.transpileModule(
  fs.readFileSync(path.join(__dirname, '..', 'src/lib/core/utils/ruleSearch.ts'), 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
).outputText, sandbox);
const { buildIndex, searchRules } = sandbox.exports;
const docs = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src/data/rule-docs.json'), 'utf8'));
// Nội quy được API đọc lúc chạy; ở đây dùng đoạn mẫu để kiểm tra nó tìm được cùng các PDF cố định.
const noiQuy = {
  title: 'Thời gian làm việc',
  url: '/admin/rule',
  text: 'QUY ĐỊNH VỀ THỜI GIAN LÀM VIỆC\nII. QUY ĐỊNH NGHỈ PHÉP\nMỗi nhân viên được nghỉ 02/tháng (có lý do cụ thể và báo trước 1 ngày).\nIII. MỨC PHẠT VI PHẠM\n1. Đối với trường hợp đi trễ trong tháng (không lý do)\nKhông lý do Phạt 100.000 VNĐ/buổi\n3. Đối với trường hợp vắng họp đầu tuần\nKhông lý do Phạt 200.000 VNĐ/buổi',
};
const index = buildIndex([noiQuy, ...docs]);
const top = (q) => searchRules(index, q)[0]?.title;

test('finds the right regulation, with or without diacritics', () => {
  assert.equal(top('thứ bảy mặc đồng phục gì'), 'Trang phục đi làm');
  assert.equal(top('di dep le co bi phat khong'), 'Trang phục đi làm');
  assert.equal(top('hỗ trợ chi phí marketing mỗi tháng bao nhiêu'), 'Marketing');
  assert.match(top('hoa hồng nhân sự chưa có kinh nghiệm') ?? '', /^Hoa hồng/);
  assert.equal(top('khóa tài khoản phần mềm'), 'Sử dụng phần mềm');
  assert.equal(top('đi trễ bị phạt bao nhiêu'), 'Thời gian làm việc');
  assert.equal(top('mỗi tháng được nghỉ phép mấy ngày'), 'Thời gian làm việc');
  assert.equal(top('vắng họp đầu tuần'), 'Thời gian làm việc');
});

test('returns nothing for questions outside CCHouse regulations', () => {
  assert.deepEqual(searchRules(index, 'thời tiết hôm nay thế nào'), []);
  assert.deepEqual(searchRules(index, '???'), []);
});
