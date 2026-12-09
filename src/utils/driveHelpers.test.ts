import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDriveListQuery,
  dataUrlToBlob,
  escapeDriveQueryLiteral,
  formatDriveFileSize,
  isImageMimeType,
  isSafeExternalUrl,
  sanitizeDriveFileName,
} from "./driveHelpers";

test("escapeDriveQueryLiteral escapes backslashes and single quotes", () => {
  assert.equal(escapeDriveQueryLiteral("flor's \\ foto"), "flor\\'s \\\\ foto");
});

test("buildDriveListQuery composes trashed, folderId, imagesOnly, and search clauses", () => {
  assert.equal(buildDriveListQuery({}), "trashed = false");
  assert.equal(
    buildDriveListQuery({
      folderId: "folder-123",
      imagesOnly: true,
      searchTerm: "O'Connor comedor",
    }),
    "trashed = false and 'folder-123' in parents and mimeType contains 'image/' and name contains 'O\\'Connor comedor'"
  );
});

test("sanitizeDriveFileName strips forbidden filesystem characters", () => {
  assert.equal(sanitizeDriveFileName("  Mi / arreglo: *nuevo*?.png  "), "Mi - arreglo- -nuevo--.png");
  assert.equal(sanitizeDriveFileName("   ", "respaldo.png"), "respaldo.png");
});

test("isSafeExternalUrl permits only http and https links", () => {
  assert.equal(isSafeExternalUrl("https://drive.google.com/file/d/abc/view"), true);
  assert.equal(isSafeExternalUrl("javascript:alert(1)"), false);
  assert.equal(isSafeExternalUrl("data:text/html,<script>"), false);
  assert.equal(isSafeExternalUrl(undefined), false);
});

test("isImageMimeType and formatDriveFileSize return readable values", () => {
  assert.equal(isImageMimeType("image/png"), true);
  assert.equal(isImageMimeType("application/pdf"), false);
  assert.equal(formatDriveFileSize("2048"), "2 KB");
  assert.equal(formatDriveFileSize("1572864"), "1.5 MB");
  assert.equal(formatDriveFileSize(undefined), "—");
});

test("dataUrlToBlob converts base64 PNG data URL into Blob", async () => {
  const samplePng = "data:image/png;base64,iVBORw0KGgo=";
  const blob = dataUrlToBlob(samplePng);
  assert.equal(blob.type, "image/png");
  assert.ok(blob.size > 0);
});
