const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

test("saved property toggle uses the Me controller route", () => {
  const source = fs.readFileSync(
    path.join(__dirname, "../src/services/api/userAdmin/userAdminApi.ts"),
    "utf8",
  );

  assert.match(
    source,
    /toggleSaveProp\(id: number\)\s*\{\s*return axiosClient\.put\(`\$\{meUrl\}\/ToggleSaveProp\/\$\{id\}`\);/,
  );
});
