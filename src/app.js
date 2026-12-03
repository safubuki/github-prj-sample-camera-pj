import {
  formatPhotoFilename,
  createCameraState,
  toggleGrid,
  toggleMirror,
  toggleFacingMode,
  addPhotoToGallery
} from "./camera-core.js";

let state = createCameraState();
let mediaStream = null;
let demoFrameId = null;
let isCountingDown = false;

const videoEl = document.getElementById("cameraVideo");
const demoCanvas = document.getElementById("demoCanvas");
const captureCanvas = document.getElementById("captureCanvas");
const gridOverlay = document.getElementById("gridOverlay");
const countdownBadge = document.getElementById("countdownBadge");
const flashLayer = document.getElementById("flashLayer");
const statusPill = document.getElementById("cameraStatus");
const statusHint = document.getElementById("statusHint");
const galleryGrid = document.getElementById("galleryGrid");
const photoCount = document.getElementById("photoCount");
const btnGrid = document.getElementById("btnGrid");
const btnMirror = document.getElementById("btnMirror");
const btnFacing = document.getElementById("btnFacing");

function applyMirrorView() {
  videoEl.classList.toggle("mirrored", state.mirrorEnabled);
  demoCanvas.classList.toggle("mirrored", state.mirrorEnabled);
  btnMirror.textContent = "🪞 ミラー反転: " + (state.mirrorEnabled ? "ON" : "OFF");
  btnMirror.classList.toggle("on", state.mirrorEnabled);
}

// デモ映像の描画（カメラがない環境でもすぐ撮影体験できる）
function startDemoLoop() {
  stopMediaStream();
  state.mode = "demo";
  videoEl.hidden = true;
  demoCanvas.hidden = false;
  statusPill.textContent = "🎨 デモ映像モード";
  statusHint.textContent = "仮想カメラ映像で動作中です。「📸 撮影する」で PNG 保存まで試せます。";

  const ctx = demoCanvas.getContext("2d");
  const draw = (t) => {
    const w = demoCanvas.width;
    const h = demoCanvas.height;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(0.5, "#1e3a8a");
    grad.addColorStop(1, "#0f766e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2 + Math.cos(t / 900) * 140;
    const cy = h / 2 + Math.sin(t / 700) * 70;
    ctx.beginPath();
    ctx.arc(cx, cy, 68, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
    ctx.fill();
    ctx.strokeStyle = "#7dd3fc";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 28px 'Yu Gothic UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SnapLite Demo Camera", w / 2, 72);

    ctx.font = "20px Consolas, monospace";
    ctx.fillStyle = "#cbd5e1";
    ctx.fillText(new Date().toLocaleTimeString("ja-JP"), w / 2, h - 36);

    demoFrameId = requestAnimationFrame(draw);
  };
  cancelAnimationFrame(demoFrameId);
  demoFrameId = requestAnimationFrame(draw);
}

function stopMediaStream() {
  if (mediaStream) {
    mediaStream.getTracks().forEach((tr) => tr.stop());
    mediaStream = null;
  }
}

async function startRealCamera() {
  try {
    cancelAnimationFrame(demoFrameId);
    stopMediaStream();
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: state.facingMode } },
      audio: false
    });
    videoEl.srcObject = mediaStream;
    videoEl.hidden = false;
    demoCanvas.hidden = true;
    state.mode = "live";
    statusPill.textContent = "🟢 実カメラ起動中（" + (state.facingMode === "user" ? "前面" : "背面") + "）";
    statusHint.textContent = "実カメラのプレビューを表示しています。";
  } catch (err) {
    statusHint.textContent = "カメラへアクセスできなかったためデモ映像モードで継続します（" + err.name + "）";
    startDemoLoop();
  }
}

function triggerFlash() {
  flashLayer.classList.add("active");
  requestAnimationFrame(() => {
    setTimeout(() => flashLayer.classList.remove("active"), 80);
  });
}

function captureNow() {
  const source = state.mode === "live" ? videoEl : demoCanvas;
  const w = state.mode === "live" ? (videoEl.videoWidth || 960) : demoCanvas.width;
  const h = state.mode === "live" ? (videoEl.videoHeight || 540) : demoCanvas.height;

  captureCanvas.width = w;
  captureCanvas.height = h;
  const ctx = captureCanvas.getContext("2d");
  ctx.save();
  if (state.mirrorEnabled) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, 0, 0, w, h);
  ctx.restore();

  triggerFlash();
  const dataUrl = captureCanvas.toDataURL("image/png");
  const filename = formatPhotoFilename(new Date());
  state = addPhotoToGallery(state, {
    filename,
    dataUrl,
    capturedAt: new Date().toLocaleTimeString("ja-JP")
  });
  renderGallery();
}

function captureWithTimer(seconds = 3) {
  if (isCountingDown) return;
  isCountingDown = true;
  let remain = seconds;
  countdownBadge.textContent = String(remain);
  countdownBadge.hidden = false;

  const timer = setInterval(() => {
    remain -= 1;
    if (remain <= 0) {
      clearInterval(timer);
      countdownBadge.hidden = true;
      isCountingDown = false;
      captureNow();
    } else {
      countdownBadge.textContent = String(remain);
    }
  }, 1000);
}

function renderGallery() {
  photoCount.textContent = String(state.photos.length);
  if (state.photos.length === 0) {
    galleryGrid.innerHTML = '<p class="empty-msg">まだ写真がありません。「📸 撮影する」を押してみましょう。</p>';
    return;
  }
  galleryGrid.innerHTML = state.photos
    .map(
      (p) =>
        '<article class="photo-item">' +
          '<img src="' + p.dataUrl + '" alt="' + p.filename + '" />' +
          '<div class="photo-meta">' +
            '<span>' + p.capturedAt + '</span>' +
            '<a href="' + p.dataUrl + '" download="' + p.filename + '">⬇ 保存</a>' +
          '</div>' +
        '</article>'
    )
    .join("");
}

document.getElementById("btnStartCam").addEventListener("click", startRealCamera);
document.getElementById("btnDemoMode").addEventListener("click", startDemoLoop);
document.getElementById("btnShutter").addEventListener("click", captureNow);
document.getElementById("btnTimer").addEventListener("click", () => captureWithTimer(3));
btnGrid.addEventListener("click", () => {
  state = toggleGrid(state);
  gridOverlay.hidden = !state.gridEnabled;
  btnGrid.textContent = "📐 グリッド: " + (state.gridEnabled ? "ON" : "OFF");
  btnGrid.classList.toggle("on", state.gridEnabled);
});
btnMirror.addEventListener("click", () => {
  state = toggleMirror(state);
  applyMirrorView();
});
btnFacing.addEventListener("click", () => {
  state = toggleFacingMode(state);
  btnFacing.textContent = "🔄 カメラ切替: " + (state.facingMode === "user" ? "前面" : "背面");
  if (state.mode === "live") startRealCamera();
});
document.getElementById("btnClearGallery").addEventListener("click", () => {
  state.photos = [];
  renderGallery();
});

// 初期起動は誰でもすぐ確認できるデモ映像モード
applyMirrorView();
startDemoLoop();
