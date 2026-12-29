const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../src/lib/dev/admin-ui-fixtures.ts'), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const sandbox = { exports: {}, URLSearchParams };
vm.runInNewContext(compiled, sandbox);
const { adminUiQaEnabled, getAdminUiFixture } = sandbox.exports;
const get = (route, query = '') => getAdminUiFixture(route, new URLSearchParams(query));

test('feed fixtures cover status counts, filtering and long, short and empty descriptions', () => {
  const feeds = get('FeedAdmin', 'pageSize=100').data;
  assert.equal(feeds.length, 12);
  assert.ok(feeds[0].Content.split('\n').length > 6);
  assert.equal(feeds[1].Content, '');
  assert.ok(feeds[2].Content.split('\n').length < 6);
  for (const count of get('FeedAdmin/CountStatus').data) {
    const filtered = get('FeedAdmin', `Status=${count.Id}&pageSize=100`);
    assert.equal(filtered.totalRow, count.Count);
    assert.ok(filtered.data.every(row => row.Status === count.Id));
  }
  assert.equal(get('FeedAdmin/7001').data.Property.RefPropId, feeds[0].Property.RefPropId);
  assert.equal(get('FeedAdmin', 'Search=__empty__').totalRow, 0);
});

test('apartment unit list filters by the parameter the API reads', () => {
  const all = get('ApartmentUnit', 'pageSize=10');
  assert.equal(all.totalRow, 68);
  const duplex = get('ApartmentUnit', 'UnitTypeIds=2&pageSize=100').data;
  assert.ok(duplex.length > 0 && duplex.every(row => row.ApartmentUnitType === 2));
});

test('holiday fixtures cover a one-day holiday and an inactive one', () => {
  const rows = get('HolidaySchedule').data;
  assert.ok(rows.some(row => row.EndDate === null));
  assert.ok(rows.some(row => !row.IsActive));
  assert.ok(rows.every(row => row.ReminderDays.length > 0));
});

test('fixtures require development and an explicit server opt-in', () => {
  assert.equal(adminUiQaEnabled({ NODE_ENV: 'production', ADMIN_UI_QA: '1' }), false);
  assert.equal(adminUiQaEnabled({ NODE_ENV: 'development' }), false);
  assert.equal(adminUiQaEnabled({ NODE_ENV: 'development', ADMIN_UI_QA: '1' }), true);
});
test('branch fixtures match the API response shape and paginate/search like the branch page', () => {
  const first = get('Branch', 'pageIndex=1&pageSize=10');
  const second = get('Branch', 'pageIndex=2&pageSize=10');
  assert.equal(first.totalRow, 68);
  assert.equal(first.data.length, 10);
  assert.equal(second.data.length, 10);
  assert.equal(new Set([...first.data, ...second.data].map(row => row.Id)).size, 20);
  assert.ok(first.data.every(row =>
    row.Code && row.Name && typeof row.NumberOfUsers === 'number' &&
    row.Address.DisplayAddress && row.Contact.Name && row.Contact.Email.endsWith('@example.test')
  ));
  assert.equal(get('Branch', 'search=CN68&pageIndex=1&pageSize=10').data[0].Id, 68);
  assert.equal(get('Branch', 'search=__empty__').data.length, 0);
});
test('branch filter options and server-like filters use explicit branch, contact and position values', () => {
  const options = get('Branch/filter-options').data;
  assert.equal(options.Branches.length, 68);
  assert.equal(options.Contacts.length, 68);
  assert.deepEqual(
    [...options.Positions].sort(),
    ['QA - Hành chính', 'QA - Điều phối', 'QA - Quản lý'].sort()
  );

  const managerPosition = 'QA - Quản lý';
  const filtered = get(
    'Branch',
    `BranchId=1&ContactName=${encodeURIComponent(options.Contacts[0])}&ContactPosition=${encodeURIComponent(managerPosition)}&pageIndex=1&pageSize=10`
  );
  assert.equal(filtered.totalRow, 1);
  assert.equal(filtered.data[0].Id, 1);
  assert.ok(filtered.data[0].CreatedDate);
  assert.equal(filtered.data[0].ContactPosition, managerPosition);
});
test('employee fixture supports the existing branch filter used by the branch staff link', () => {
  const employees = get('UserAdmin', 'BranchId=1');
  assert.equal(employees.totalRow, 6);
  assert.ok(employees.data.every(employee => employee.BranchId === 1));
});
test('property pagination exposes unique populated rows across pages', () => {
  const first = get('Property', 'pageIndex=1&pageSize=10');
  const second = get('Property', 'pageIndex=2&pageSize=10');
  assert.equal(first.totalRow, 68);
  assert.equal(first.data.length, 10);
  assert.equal(second.data.length, 10);
  assert.equal(new Set([...first.data, ...second.data].map(x => x.Id)).size, 20);
  assert.equal(get('Property', 'pageIndex=7&pageSize=10').data.length, 8);
});
test('property detail access is allowed for a matching local fixture', () => {
  assert.equal(get('Property/41906/access-info').data.IsAllowed, true);
  assert.equal(get('Property/41906/access-info').data.Prop.Id, get('Property/41906').data.Id);
  assert.ok(get('Property/41906').data.PropAddress.Lat > 0);
  assert.equal(get('Property/999999/access-info').data.IsAllowed, false);
});
test('address lookups and duplicate check can exercise the matching property dialog', () => {
  const address = get('Property/41906').data.PropAddress;
  assert.equal(get(`Ward/${address.WardId}`).data.Name, 'Phường Cầu Kiệu');
  assert.equal(get(`Street/${address.StreetId}`).data.Name, 'Hoa Cau');
  const match = get('Property/CheckAddress', 'DistrictId=5&WardId=8&StreetId=8&AddressNumber=1').data;
  assert.equal(match.Duplicate[0].Id, 41906);
  assert.equal(get('Property/CheckAddress', 'DistrictId=5&WardId=8&StreetId=8&AddressNumber=2').data.Duplicate.length, 0);
});
test('customer phone lookup shows three related properties in detail', () => {
  const related = get('Property', 'search=0900000000&pageSize=100');
  assert.equal(related.totalRow, 3);
  assert.equal(related.data.length, 3);
  assert.equal(get('Images').data.length, 3);
});
test('customer phone suggestions return a matching local sample only', () => {
  const matching = get('Customer', 'search=0900000000&pageSize=10&pageIndex=1');
  assert.equal(matching.totalRow, 1);
  assert.equal(matching.data[0].Name, 'Khách hàng mẫu');
  assert.equal(matching.data[0].Phone.length, 1);
  assert.equal(matching.data[0].Phone[0], '0900000000');
  assert.equal(get('Customer', 'search=1234567890&pageSize=10&pageIndex=1').data.length, 0);
});
test('notification admin fixtures expose Figma statuses, filters and pagination', () => {
  const first = get('Noti', 'pageIndex=1&pageSize=10');
  const second = get('Noti', 'pageIndex=2&pageSize=10');
  assert.equal(first.totalRow, 68);
  assert.equal(first.data.length, 10);
  assert.equal(second.data.length, 10);
  assert.equal(new Set([...first.data, ...second.data].map(row => row.Id)).size, 20);
  assert.equal(new Set(get('Noti', 'pageSize=100').data.map(row => row.Code)).size, 68);
  assert.deepEqual(
    [...new Set(get('Noti', 'pageSize=100').data.map(row => row.StatusName))].sort(),
    ['Chờ duyệt', 'Đã duyệt', 'Nháp', 'Từ chối'].sort()
  );
  assert.ok(get('Noti', 'Status=1&pageSize=100').data.every(row => row.Status === 1));
  assert.ok(get('Noti', 'CategoryName=Pháp lý&pageSize=100').data.every(row => row.CategoryName === 'Pháp lý'));
  assert.equal(get('Noti', 'Search=__empty__').data.length, 0);
});
test('fixture rows have the nested values required by the actual property columns', () => {
  for (const row of get('Property').data) {
    assert.ok(row.PropAddress.DisplayAddress);
    assert.ok(Array.isArray(row.CustomerPhone));
    assert.ok(row.Area > 0);
  }
});
test('explicit empty search can exercise the actual empty component', () => {
  assert.equal(get('Property', 'Search=__empty__').data.length, 0);
  assert.equal(get('News', 'Search=__empty__').totalRow, 0);
  assert.equal(get('News/count', 'Search=__empty__').data, 0);
});
test('news category filtering preserves selected types', () => {
  assert.ok(get('News', 'NewsTypeIds=2').data.every(x => x.NewsTypeId === 2));
});
test('old/new address scenarios maintain linked wards and streets', () => {
  const old = get('Ward', 'IsNew=false').data;
  const current = get('Ward', 'IsNew=true').data;
  assert.ok(old.every(x => !x.IsNew));
  assert.ok(current.every(x => x.IsNew));
  for (const merge of get('MergeWard').data) {
    assert.ok(old.some(x => x.Id === merge.OldWardId));
    assert.ok(current.some(x => x.Id === merge.NewWardId));
  }
  assert.equal(get('Street', 'WardId=999').data.length, 0);
});
test('shared lookup fixtures populate the form controls', () => {
  assert.ok(get('PropType').data.every(type => type.IsActive));
  assert.ok(get('Role').data.some(role => role.Code === 'NVKD'));
  assert.ok(get('Branch').data.length > 0);
  assert.ok(get('Document').data.every(row => row.CreatedBy));
  assert.equal(get('Unknown'), null);
});

test('author status counts are scoped to the selected author, including zero and empty mode', () => {
  const feeds = get('FeedAdmin', 'pageSize=100').data;
  for (const [route, key] of [['FeedAdmin/CountStatus', 'UserAdminId'], ['FeedAdmin/CountStatusWebsite', 'UserId']]) {
    for (const authorId of [feeds[0].Author.Id, feeds[1].Author.Id, 999999]) {
      const counts = get(route, `${key}=${authorId}`).data;
      assert.equal(counts.reduce((total, item) => total + item.Count, 0), feeds.filter(row => row.Author.Id === authorId).length);
    }
    assert.equal(get(route, `${key}=${feeds[0].Author.Id}&Search=__empty__`).data.reduce((total, item) => total + item.Count, 0), 0);
  }
});

test('project fixtures cover merged and unmerged addresses, empty stock and search', () => {
  const first = get('Apartment', 'pageIndex=1&pageSize=10');
  assert.equal(first.totalRow, 68);
  assert.equal(first.data.length, 10);
  assert.ok(first.data.some(row => row.NewWardName) && first.data.some(row => !row.NewWardName));
  assert.ok(first.data.some(row => row.SellCount + row.RentCount === 0));
  assert.ok(get('Apartment', 'search=landmark&pageSize=100').data.every(row => /landmark/i.test(row.Name)));
  assert.equal(get('Apartment/2').data.Id, 2);
  assert.ok(get('Apartment', 'ProjectStatus=2&pageSize=100').data.every(row => row.Status === 2));
});
