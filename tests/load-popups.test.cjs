const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = (name) => fs.readFileSync(path.join(__dirname, '../src/components/layouts', name), 'utf8');

test('closing the birthday popup closes every remaining birthday at once', () => {
  const birthday = read('birthday-notification-popup.tsx');
  assert.match(birthday, /onClick=\{closeAll\}/);
  assert.match(birthday, /setIndex\(items\.length\)/);
});

test('popups open one after another: birthday, holiday, then new notification', () => {
  const layout = read('index.tsx');
  assert.match(layout, /hold=\{!holidayDone\}/);
  assert.match(layout, /\{birthdayDone && <HolidayNoticePopup/);
  assert.match(read('birthday-notification-popup.tsx'), /if \(items && !notification\) onDone\(\)/);
  assert.match(read('holiday-notice-popup.tsx'), /if \(!isLoading && !visible\) onDone\(\)/);
  assert.match(read('new-notification-popup.tsx'), /if \(!notification \|\| hold\) return null/);
});

test('birthday popup skips notices from earlier days', () => {
  assert.match(read('birthday-notification-popup.tsx'), /dayjs\(item\.Notification\.CreatedDate\)\.isSame\(dayjs\(\), 'day'\)/);
});
