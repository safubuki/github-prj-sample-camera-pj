/**
 * カメラアプリの純粋ロジック（Node.js テストからもブラウザからも利用可能）
 */

export function formatPhotoFilename(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return (
    "snaplite-" +
    date.getFullYear() +
    pad(date.getMonth() + 1) +
    pad(date.getDate()) +
    "-" +
    pad(date.getHours()) +
    pad(date.getMinutes()) +
    pad(date.getSeconds()) +
    ".png"
  );
}

export function createCameraState(overrides = {}) {
  return {
    mode: "demo",       // "demo" | "live"
    gridEnabled: false,
    mirrorEnabled: true,
    facingMode: "user", // "user" | "environment"
    timerSeconds: 0,    // 0 | 3
    photos: [],
    ...overrides
  };
}

export function toggleGrid(state) {
  return { ...state, gridEnabled: !state.gridEnabled };
}

export function toggleMirror(state) {
  return { ...state, mirrorEnabled: !state.mirrorEnabled };
}

export function toggleFacingMode(state) {
  return {
    ...state,
    facingMode: state.facingMode === "user" ? "environment" : "user"
  };
}

export function addPhotoToGallery(state, photoItem, maxItems = 24) {
  const next = [photoItem, ...state.photos].slice(0, maxItems);
  return { ...state, photos: next };
}
