import test from "node:test";
import assert from "node:assert/strict";
import {
  formatPhotoFilename,
  createCameraState,
  toggleGrid,
  addPhotoToGallery
} from "../src/camera-core.js";

test("formatPhotoFilename が日時入りの PNG ファイル名を生成する", () => {
  const name = formatPhotoFilename(new Date(2026, 11, 2, 9, 5, 3));
  assert.equal(name, "snaplite-20261202-090503.png");
});

test("toggleGrid が三分割グリッドの ON/OFF を切り替える", () => {
  const s0 = createCameraState();
  assert.equal(s0.gridEnabled, false);
  const s1 = toggleGrid(s0);
  assert.equal(s1.gridEnabled, true);
  assert.equal(toggleGrid(s1).gridEnabled, false);
});

test("addPhotoToGallery が先頭に写真を追加し最大件数を守る", () => {
  let st = createCameraState();
  st = addPhotoToGallery(st, { filename: "a.png" }, 2);
  st = addPhotoToGallery(st, { filename: "b.png" }, 2);
  st = addPhotoToGallery(st, { filename: "c.png" }, 2);
  assert.deepEqual(st.photos.map((p) => p.filename), ["c.png", "b.png"]);
});
