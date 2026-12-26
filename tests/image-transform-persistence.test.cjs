const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");

test("viewer rotate and flip are rendered into a new image and uploaded before replacement", () => {
  const dialog = fs.readFileSync(
    path.join(root, "src/lib/components/shared/ImagesPreview/image-crop-dialog.tsx"),
    "utf8",
  );
  const upload = fs.readFileSync(
    path.join(root, "src/lib/components/shared/components/app-upload.tsx"),
    "utf8",
  );
  const preview = fs.readFileSync(
    path.join(root, "src/lib/components/shared/ImagesPreview/index.tsx"),
    "utf8",
  );

  assert.match(dialog, /context\.rotate\(\(rotate \* Math\.PI\) \/ 180\)/);
  assert.match(dialog, /context\.scale\(flipX \? -1 : 1, flipY \? -1 : 1\)/);
  assert.match(dialog, /canvas\.toBlob/);
  assert.match(dialog, /await onApply\(\s*new File/);
  assert.match(upload, /await fileServices\.uploadOriginImages/);
  assert.ok(upload.indexOf("await fileServices.uploadOriginImages") < upload.indexOf("const nextFiles"));
  assert.match(preview, /previewProps\(imagesList, onCrop \? openCrop : undefined\)/);
  assert.match(preview, /window\.setTimeout\(\(\) => setCropTarget/);
  assert.match(dialog, /zIndex=\{2000\}/);
});

test("cropping an image already stored on the server does not apply the watermark a second time", () => {
  const upload = fs.readFileSync(
    path.join(root, "src/lib/components/shared/components/app-upload.tsx"),
    "utf8",
  );

  assert.ok(
    upload.includes('const watermark = /^https?:\\/\\//.test(sourcePath ?? "") ? false : model.watermark;'),
    "uploadReplacement must pass watermark=false when the crop source is a stored server URL",
  );
  assert.match(upload, /model\.TableName,\s*model\.resize,\s*watermark,/);
});
