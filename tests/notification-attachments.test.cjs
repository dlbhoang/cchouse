const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const source = fs.readFileSync(
  path.join(__dirname, "../src/lib/pages/config/notifications/add/index.tsx"),
  "utf8",
);

test("attachment limit matches the API and files are sent one per request", () => {
  assert.match(source, /ATTACHMENT_MAX_MB = 10;/);
  assert.doesNotMatch(source, /20 ?MB|20 \* 1024/);
  assert.match(source, /uploadFiles\(\[attachment\], "Notification"\)/);
});

test("a sent notification cannot be saved back as a draft", () => {
  assert.match(source, /setIsSent\(item\.Status !== ENotiStatus\.Draft && !isScheduledNoti\(item\)\)/);
  assert.match(source, /disabled=\{isSubmitting \|\| isSent\}/);
});

test("schedule is sent as server local time, and only when the API supports it", () => {
  assert.match(source, /ScheduleDate: scheduleDate\?\.format\("YYYY-MM-DDTHH:mm:00"\) \?\? null/);
  assert.match(source, /disabled=\{isSent \|\| !canSchedule\}/);
});
