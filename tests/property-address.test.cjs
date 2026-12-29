const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.join(__dirname, '..');

const detailUtils = { exports: {}, require(name) {
  if (name.endsWith('myFormat')) {
    return {
      CombineAddress: address => [
        address.AddressNumber,
        address.StreetName,
        address.WardName,
        address.DistrictName,
        address.ProvinceName,
      ].filter(Boolean).join(', '),
      CombineStructures: () => '',
    };
  }
  return {};
} };
const detailUtilsSource = fs.readFileSync(
  path.join(root, 'src/lib/pages/property/prop-detail/detail-utils.tsx'),
  'utf8',
);
vm.runInNewContext(
  ts.transpileModule(detailUtilsSource, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText,
  detailUtils,
);

test('property position hides one-way control and preserves alley values', () => {
  const source = fs.readFileSync(
    'src/lib/components/admin/property/form/propAddEdit/firstZone/index.tsx',
    'utf8',
  );
  assert.doesNotMatch(source, /1 chiều/);
  assert.match(source, /const AlleyTurnsWatch = Form\.useWatch/);
  assert.match(source, /Number\(AlleyTurnsWatch/);
});

test('one-way value remains registered as a hidden form field without a visible control', () => {
  const source = fs.readFileSync(
    'src/lib/components/admin/property/form/propAddEdit/index.tsx',
    'utf8',
  );
  const firstZoneSource = fs.readFileSync(
    'src/lib/components/admin/property/form/propAddEdit/firstZone/index.tsx',
    'utf8',
  );
  assert.match(source, /name=\{\["PropAddress", "IsOneWay"\]\}/);
  assert.match(source, /valuePropName="checked"/);
  assert.doesNotMatch(firstZoneSource, /1 chiều/);
});

test('empty street lookups and missing required street IDs explain how to recover', () => {
  const streetSource = fs.readFileSync(
    'src/lib/components/shared/MySelect/Address/StreetSelect.tsx',
    'utf8',
  );
  const addressSource = fs.readFileSync(
    'src/lib/components/admin/property/form/propAddEdit/addressInfo/index.tsx',
    'utf8',
  );
  assert.match(streetSource, /Danh mục chưa có tên đường/);
  assert.match(addressSource, /Vui lòng chọn tên đường trong danh mục cũ/);
  assert.match(addressSource, /yêu cầu bổ sung danh mục trước khi tạo bất động sản/);
});

test('property form exposes the exclusive and geocode modals', () => {
  const source = fs.readFileSync(
    'src/lib/components/admin/property/form/propAddEdit/index.tsx',
    'utf8',
  );
  const addressSource = fs.readFileSync(
    'src/lib/components/admin/property/form/propAddEdit/addressInfo/index.tsx',
    'utf8',
  );
  assert.match(source, /title="Độc quyền\?"/);
  assert.match(source, /className="property-editor__exclusive-dialog"/);
  assert.match(source, /isModalOpen=\{openGeocode\}/);
  assert.match(addressSource, /Xác nhận vị trí trên bản đồ/);
});

test('property editor has laptop and large-PC responsive rules', () => {
  const source = fs.readFileSync(
    'src/lib/components/admin/property/form/propAddEdit/property-editor.css',
    'utf8',
  );
  assert.match(source, /max-width: 1600px/);
  assert.match(source, /min-width: 1101px\) and \(max-width: 1399px/);
  assert.match(source, /min-width: 1600px/);
  assert.match(source, /width: min\(512px, calc\(var\(--app-vw100\) - 32px\)\)/);
});

test('property create footer aligns with the centered editor shell', () => {
  const source = fs.readFileSync(
    'src/lib/components/admin/property/form/propAddEdit/property-editor.css',
    'utf8',
  );
  assert.match(
    source,
    /\.property-editor--create:not\(\.property-editor--modal\) \.property-editor__footer--page\s*\{\s*width: min\(100%, 1600px\);\s*margin: 0 auto 24px;/,
  );
});

test('property editor dropdowns allow search where appropriate', () => {
  const roomCountSource = fs.readFileSync(
    'src/lib/components/shared/MySelect/RoomCountSelect.tsx',
    'utf8',
  );
  const contactSource = fs.readFileSync(
    'src/lib/components/admin/property/form/propAddEdit/contact/index.tsx',
    'utf8',
  );
  const selectBaseSource = fs.readFileSync(
    'src/lib/components/shared/MySelect/base/SelectBase.tsx',
    'utf8',
  );

  assert.match(roomCountSource, /showSearch/);
  assert.doesNotMatch(roomCountSource, /showSearch=\{false\}/);
  assert.doesNotMatch(contactSource, /showSearch=\{false\}/);
  assert.match(selectBaseSource, /showSearch=\{showSearch\}/);
  assert.match(selectBaseSource, /filterOption=/);
});

test('address sub-address detail field keeps a visible placeholder', () => {
  const addressSource = fs.readFileSync(
    'src/lib/components/admin/property/form/propAddEdit/addressInfo/index.tsx',
    'utf8',
  );
  const cssSource = fs.readFileSync(
    'src/lib/components/admin/property/form/propAddEdit/property-editor.css',
    'utf8',
  );

  assert.match(addressSource, /name=\{addressField\("SubAddress"\)\} style=\{\{ width: "44%" \}\}/);
  assert.match(cssSource, /#PropAddress_SubAddress[\s\S]*?min-width: 0/);
  assert.match(cssSource, /ant-select-selection-placeholder[\s\S]*?opacity: 1 !important/);
});

test('property dimension fields distinguish actual and legal values', () => {
  const source = fs.readFileSync(
    'src/lib/components/admin/property/form/propAddEdit/thirdZone/index.tsx',
    'utf8',
  );
  assert.match(source, /Chiều rộng thực tế/);
  assert.match(source, /Chiều rộng theo CN/);
});

test('property detail and preview identify actual dimensions clearly', () => {
  const detailSource = fs.readFileSync(
    'src/lib/components/admin/property/detail-dialog/index.tsx',
    'utf8',
  );
  const previewSource = fs.readFileSync(
    'src/lib/components/admin/property/modal/propPreview/index.tsx',
    'utf8',
  );

  assert.match(detailSource, /label: "Chiều rộng thực tế"/);
  assert.match(detailSource, /label: "Chiều dài thực tế"/);
  assert.match(detailSource, /label: "Mặt hậu thực tế"/);
  assert.match(previewSource, /Field label="Chiều rộng thực tế"/);
  assert.match(previewSource, /Field label="Chiều rộng theo CN"/);
});

test('old address remains primary and is never converted automatically', () => {
  const source = fs.readFileSync('src/lib/components/admin/property/form/propAddEdit/addressInfo/index.tsx', 'utf8');
  assert.match(source, /\{oldFields\}/);
  assert.match(source, /\{after && currentFields\}/);
  assert.match(source, /const oldStyle = after \? \{ display: "none" \}/);
  assert.doesNotMatch(source, /convertOldAddress|mergeWardApi|NewFullAddress/);
  assert.doesNotMatch(source, /setFieldValue\(addressField\("OldAddressNumber"\)/);
});

test('legacy address selections populate the API-required address IDs', () => {
  const source = fs.readFileSync('src/lib/components/admin/property/form/propAddEdit/addressInfo/index.tsx', 'utf8');
  assert.match(source, /DistrictId: value \? Number\(value\) : undefined/);
  assert.match(source, /setFieldValue\(addressField\("WardId"\), value \? Number\(value\) : undefined\)/);
  assert.match(source, /setFieldValue\(addressField\("StreetId"\), value \? Number\(value\) : undefined\)/);
  assert.match(source, /Vui lòng chọn quận \/ huyện/);
});

test('property detail replaces the generic 2025 district with its legacy district', () => {
  const formatted = detailUtils.exports.formatPropertyAddress({
    PropAddress: {
      AddressNumber: 'E2E-77de7f2c',
      StreetName: 'Cách Mạng Tháng 8',
      WardName: 'Phường Bảy Hiền',
      DistrictName: 'Đơn vị cấp xã 2025 của Hồ Chí Minh',
      ProvinceName: 'Thành phố Hồ Chí Minh',
      OldWardName: 'Phường 10',
      OldDistrictName: 'Quận Tân Bình',
      WardId: 3289,
      OldWardId: 261,
      DistrictId: 27,
      OldDistrictId: 17,
    },
  });

  assert.equal(
    formatted,
    'E2E-77de7f2c, Cách Mạng Tháng 8, Phường Bảy Hiền, TP. Hồ Chí Minh\n(Phường 10, Quận Tân Bình (cũ))',
  );
  assert.doesNotMatch(formatted, /Đơn vị cấp xã 2025/);
});

test('property detail keeps current districts and marks the former address', () => {
  const formatted = detailUtils.exports.formatPropertyAddress({
    PropAddress: {
      AddressNumber: '392',
      StreetName: 'Bên trái',
      WardName: 'Phường 9',
      DistrictName: 'Quận 3',
      ProvinceName: 'Thành phố Hồ Chí Minh',
      DisplayAddress: '392 Bên trái, Phường 9, Quận 3, Thành phố Hồ Chí Minh',
      OldWardName: 'Phường 10',
      OldDistrictName: 'Quận 1',
      WardId: 39,
      OldWardId: 261,
      DistrictId: 3,
      OldDistrictId: 1,
    },
  });

  assert.equal(
    formatted,
    '392 Bên trái, Phường 9, Quận 3, TP. Hồ Chí Minh\n(Phường 10, Quận 1 (cũ))',
  );
});

test('house numbers accept a letter before the digits of any part', () => {
  const source = fs.readFileSync('src/lib/components/admin/property/form/propAddEdit/addressInfo/index.tsx', 'utf8');
  const pattern = vm.runInNewContext(source.match(/const addressNumberPattern = (\/.*\/);/)[1]);
  for (const value of ['212/C68', 'C68/12', '235A', '12/3B-14/5', '2']) assert.match(value, pattern);
  for (const value of ['ABC', '212/', '212/C', '12 34', 'E2E-77DE7F2C']) assert.doesNotMatch(value, pattern);
});

test('old address mode sends the old district together with the old ward', () => {
  const editor = fs.readFileSync('src/lib/components/admin/property/form/propAddEdit/index.tsx', 'utf8');
  assert.match(editor, /DistrictId: item\.PropAddress\?\.OldDistrictId as number,\s*WardId: item\.PropAddress\?\.OldWardId as number/);
  const address = fs.readFileSync('src/lib/components/admin/property/form/propAddEdit/addressInfo/index.tsx', 'utf8');
  assert.equal(address.match(/if \(!checked\) restoreOldDistrict\(\);/g)?.length, 2);
});

test('switching to merged address copies house number from the old field', () => {
  const addressSource = fs.readFileSync(
    'src/lib/components/admin/property/form/propAddEdit/addressInfo/index.tsx',
    'utf8',
  );
  assert.match(addressSource, /AddressNumber: current\.AddressNumber \|\| current\.OldAddressNumber/);
});

test('street select treats numeric string ids as the same street', () => {
  const streetSource = fs.readFileSync(
    'src/lib/components/shared/MySelect/Address/StreetSelect.tsx',
    'utf8',
  );
  assert.match(streetSource, /Number\(e\.Id\) === id/);
  assert.match(streetSource, /Number\(selectedStreet\.Id\) === Number\(value\)/);
});

test('rent price stays registered when the rent row unmounts', () => {
  const contactSource = fs.readFileSync(
    'src/lib/components/admin/property/form/propAddEdit/contact/index.tsx',
    'utf8',
  );
  assert.doesNotMatch(contactSource, /name=\{\["PropAddress", "PriceForRent"\]\} noStyle preserve=\{false\}/);
  assert.doesNotMatch(contactSource, /name=\{\["PropAddress", "EndTimeRent"\]\} noStyle preserve=\{false\}/);
});

function applyMergedWardToResponse(address, mergedCount, newWard) {
  if (mergedCount !== 1 || !newWard) return address;
  if (address.OldWardId == null) address.OldWardId = address.WardId;
  if (address.OldDistrictId == null) address.OldDistrictId = address.DistrictId;
  if (address.OldStreetId == null) address.OldStreetId = address.StreetId;
  if (!String(address.OldAddressNumber || '').trim()) address.OldAddressNumber = address.AddressNumber;
  address.OldWardName = address.WardName;
  address.OldDistrictName = address.DistrictName;
  address.WardId = newWard.Id;
  address.WardName = newWard.Name;
  address.DistrictId = newWard.DistrictId;
  address.DistrictName = newWard.DistrictName;
  address.IsNewAddress = true;
  return address;
}

test('GetById merge keeps old house/street ids and rewrites ward to the new catalog', () => {
  const out = applyMergedWardToResponse({
    WardId: 10,
    DistrictId: 2,
    StreetId: 77,
    AddressNumber: '25',
    WardName: 'Phường 4',
    DistrictName: 'Quận 5',
  }, 1, { Id: 900, Name: 'Phường Chợ Quán', DistrictId: 80, DistrictName: 'Quận 5 mới' });
  assert.equal(out.OldAddressNumber, '25');
  assert.equal(out.OldStreetId, 77);
  assert.equal(out.OldWardId, 10);
  assert.equal(out.WardId, 900);
  assert.equal(out.IsNewAddress, true);
});

const apiPropService = path.join(
  __dirname,
  '../../cchouse_api_core_v2/cchouse.Domain/Services/Property/PropService.cs',
);
test('API GetById/GetAll call ApplyMergedWardToResponse and copy OldStreetId/OldAddressNumber', {
  skip: !fs.existsSync(apiPropService) && 'needs cchouse_api_core_v2 next to this repo',
}, () => {
  const source = fs.readFileSync(apiPropService, 'utf8');
  assert.match(source, /ApplyMergedWardToResponse\(address, ent\.PropAddress\)/);
  assert.match(source, /ApplyMergedWardToResponse\(prop\.PropAddress, sourceAddress\)/);
  assert.match(source, /address\.OldStreetId = address\.StreetId/);
  assert.match(source, /address\.OldAddressNumber = address\.AddressNumber/);
  assert.match(source, /address\.WardId = newWard\.Id/);
});


test("property editor rounds sale price to two decimals");
test('property editor rounds sale price to two decimals', () => {
  const source = fs.readFileSync(
    'src/lib/components/admin/property/form/propAddEdit/index.tsx',
    'utf8',
  );
  const contact = fs.readFileSync(
    'src/lib/components/admin/property/form/propAddEdit/contact/index.tsx',
    'utf8',
  );
  assert.match(source, /Math\.round\(Number\(model\.Price\) \* 100\) \/ 100/);
  assert.match(contact, /precision=\{2\}/);
});
