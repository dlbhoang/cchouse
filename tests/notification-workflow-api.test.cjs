const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

test("notification HTML is not rendered as raw tags in text surfaces", () => {
  const popupSource = fs.readFileSync(
    path.join(__dirname, "../src/components/layouts/new-notification-popup.tsx"),
    "utf8",
  );
  const detailSource = fs.readFileSync(
    path.join(__dirname, "../src/components/layouts/notification-detail-dialog.tsx"),
    "utf8",
  );
  assert.match(popupSource, /notificationPlainText\(item\.Description\)/);
  assert.match(detailSource, /notificationPlainText\(notification\.Description\)/);
  const listSource = fs.readFileSync(
    path.join(__dirname, "../src/components/layouts/top-notification.tsx"),
    "utf8",
  );
  assert.match(listSource, /notificationPlainText\(item\.Notification\.Description\)/);
});

test("notification plain text decodes report entities and preserves block, line-break and image-alt text", () => {
  const helperSource = fs.readFileSync(
    path.join(__dirname, "../src/services/api/notifications/notification-types.ts"),
    "utf8",
  );
  const compiledHelper = ts.transpileModule(helperSource, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const helperSandbox = {
    exports: {},
    require() {
      return {};
    },
  };
  vm.runInNewContext(compiledHelper, helperSandbox);

  const html =
    '<div>THÔNG BÁO NGHỈ LỄ VĂN HÓA VIỆT NAM 2026</div>' +
    '<div><span>&Agrave; &Uacute; &eacute; &nbsp; &amp;</span></div>' +
    '<div>Dòng một<br>Dòng hai<img src="banner.jpg" alt="Ảnh lịch nghỉ"></div>';

  assert.equal(
    helperSandbox.exports.notificationPlainText(html),
    "THÔNG BÁO NGHỈ LỄ VĂN HÓA VIỆT NAM 2026\nÀ Ú é &\nDòng một\nDòng hai Ảnh lịch nghỉ",
  );
});

test("notification categories cover activity, warning, review and leave notices", () => {
  const helperSource = fs.readFileSync(
    path.join(__dirname, "../src/services/api/notifications/notification-types.ts"),
    "utf8",
  );
  const compiledHelper = ts.transpileModule(helperSource, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const helperSandbox = {
    exports: {},
    require() {
      return {};
    },
  };
  vm.runInNewContext(compiledHelper, helperSandbox);

  const categorize = helperSandbox.exports.getNotificationCategory;
  const activityTitles = [
    "Báo cáo hoạt động tài khoản ngày",
    "Thông báo lịch nghỉ lễ",
    "Lịch họp mới",
    "Hội thảo sắp diễn ra",
    "Khóa đào tạo mới",
    "Sự kiện nội bộ sắp diễn ra",
    "Chúc mừng sinh nhật",
    "Nhắc lịch: Sự kiện công ty",
  ];
  for (const Title of activityTitles) {
    assert.equal(categorize({ Title, Description: "" }), "activity", Title);
  }

  const warningTitles = [
    "Người dùng bị báo cáo",
    "Tin đăng bị báo cáo",
    "Phát hiện nội dung nghi ngờ spam",
    "Phát hiện sự cố hệ thống",
    "Dịch vụ ngừng phản hồi",
    "Phát hiện truy cập bất thường",
    "Phát hiện hoạt động bất thường",
  ];
  for (const Title of warningTitles) {
    assert.equal(categorize({ Title, Description: "" }), "warning", Title);
  }

  assert.equal(categorize({ Title: "Báo xấu tin đăng", Description: "", ReferenceTypeName: "ReportSpam" }), "warning");
  assert.equal(categorize({ Title: "Cảnh báo", Description: "Có dấu hiệu bất thường" }), "warning");
  assert.equal(categorize({ Title: "Bất động sản bị báo cáo vi phạm", Description: "", ReferenceTypeName: "Feed" }), "review");
  assert.equal(categorize({ Title: "Yêu cầu bị từ chối", Description: "", ReferenceTypeName: "LeaveRequest" }), "leave");
});

const source = fs.readFileSync(
  path.join(__dirname, "../src/services/api/notifications/notiApi.ts"),
  "utf8"
);
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;

function createApi() {
  const calls = [];
  const axiosClient = {
    get: (...args) => calls.push({ method: "get", args }),
    post: (...args) => calls.push({ method: "post", args }),
    put: (...args) => calls.push({ method: "put", args }),
  };
  const sandbox = {
    exports: {},
    require(name) {
      if (name === "swr") return { __esModule: true, default: () => undefined };
      if (name === "../api_config") return { axiosClient };
      if (name === "./INoti") {
        return {
          ENotiStatus: { PendingReview: 0, Approved: 1, Draft: 2, Rejected: 3 },
        };
      }
      throw new Error(`Unexpected dependency: ${name}`);
    },
  };
  vm.runInNewContext(compiled, sandbox);
  return { api: sandbox.exports.default, calls };
}

test("notification drafts persist with status 2 for both create and edit", async () => {
  const { api, calls } = createApi();
  const request = {
    Id: 0,
    Title: "Bản nháp",
    Summary: "",
    Description: "Nội dung",
    Thumbnail: "/thumbnail.jpg",
  };

  api.saveDraft(request);
  api.saveDraft({ ...request, Id: 19 });

  assert.equal(calls[0].method, "post");
  assert.equal(calls[0].args[0], "Noti");
  assert.equal(calls[0].args[1].Status, 2);
  assert.equal(calls[1].method, "put");
  assert.equal(calls[1].args[0], "Noti/19");
  assert.equal(calls[1].args[1].Status, 2);
});

test("submitting a notification uses pending-review status 0", async () => {
  const { api, calls } = createApi();
  api.submitForApproval({
    Id: 0,
    Title: "Thông báo",
    Summary: "",
    Description: "Nội dung",
    Thumbnail: "/thumbnail.jpg",
  });

  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, "post");
  assert.equal(calls[0].args[1].Status, 0);
});
