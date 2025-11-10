// js/main.js

import {
  I,
  T,
  S,
  Rx,
  Ry,
  Rz,
  mul4,
  perspective,
  orthographic,
} from "./math.js";
import { OrbitCamera } from "./camera.js";
import { Renderer } from "./renderer.js";
import { bezierPoint, sampleCurve } from "./bezier.js";

// ---------- Setup ----------

const canvas = document.getElementById("gl");
const r = new Renderer(canvas);
await r.init();

const cam = new OrbitCamera();

// Ana küp ve küçük küp (Bézier üzerindeki marker)
r.createCube("cube", 1.0);
r.createCube("cubeSmall", 0.3);

// Bézier kontrol noktaları
const P0 = [-2, 0, 0];
const P1 = [-1, 1.5, 1];
const P2 = [1, 1.5, -1];
const P3 = [2, 0, 0];

buildBezierMeshes();

// ---------- UI Helpers ----------

const $ = (id) => document.getElementById(id);

// Transform
const txEl = $("tx"),
  tyEl = $("ty"),
  tzEl = $("tz");
const rxEl = $("rx"),
  ryEl = $("ry"),
  rzEl = $("rz");
const sEl = $("s");
const orderEl = $("order");

// Camera
const camTheta = $("camTheta");
const camPhi = $("camPhi");
const camR = $("camR");

// Projection
const projSel = $("projMode");
const fovEl = $("fov");
const nearEl = $("near");
const farEl = $("far");

// Bézier
const tEl = $("t");
const animEl = $("anim");
const resetBtn = $("reset");

// Extra controls
const showAxesEl = $("showAxes");
const showFrustumEl = $("showFrustum"); // şimdilik placeholder
const viewSpaceBtn = $("viewSpace");
const matTextEl = $("matText");

function valOr(el, def) {
  return el ? +el.value : def;
}

// ---------- Slider Değerlerini Yazdırma ----------

function bindSliderDisplay(inputId, displayId, digits = 2) {
  const input = document.getElementById(inputId);
  const display = document.getElementById(displayId);
  if (!input || !display) return;
  const update = () => {
    const v = Number(input.value);
    display.textContent = v.toFixed(digits);
  };
  input.addEventListener("input", update);
  update(); // başlangıç değeri
}

// Transform
bindSliderDisplay("tx", "txVal", 2);
bindSliderDisplay("ty", "tyVal", 2);
bindSliderDisplay("tz", "tzVal", 2);
bindSliderDisplay("rx", "rxVal", 0);
bindSliderDisplay("ry", "ryVal", 0);
bindSliderDisplay("rz", "rzVal", 0);
bindSliderDisplay("s", "sVal", 2);

// Camera
bindSliderDisplay("camTheta", "camThetaVal", 0);
bindSliderDisplay("camPhi", "camPhiVal", 0);
bindSliderDisplay("camR", "camRVal", 2);

// Projection
bindSliderDisplay("fov", "fovVal", 0);
bindSliderDisplay("near", "nearVal", 2);
bindSliderDisplay("far", "farVal", 1);

// Bézier t
bindSliderDisplay("t", "tVal", 3);

// ---------- Kamera Sliderları ----------

if (camTheta)
  camTheta.addEventListener("input", () => {
    cam.theta = +camTheta.value;
  });

if (camPhi)
  camPhi.addEventListener("input", () => {
    cam.phi = +camPhi.value;
  });

if (camR)
  camR.addEventListener("input", () => {
    cam.r = +camR.value;
  });

// ---------- Reset Butonu ----------

if (resetBtn) {
  resetBtn.addEventListener("click", () => {
    if (txEl) txEl.value = 0;
    if (tyEl) tyEl.value = 0;
    if (tzEl) tzEl.value = -3;
    if (rxEl) rxEl.value = 0;
    if (ryEl) ryEl.value = 0;
    if (rzEl) rzEl.value = 0;
    if (sEl) sEl.value = 1;
    if (orderEl) orderEl.value = "TRS";

    if (camTheta) camTheta.value = 40;
    if (camPhi) camPhi.value = 35;
    if (camR) camR.value = 4;

    if (projSel) projSel.value = "perspective";
    if (fovEl) fovEl.value = 60;
    if (nearEl) nearEl.value = 0.1;
    if (farEl) farEl.value = 20;

    if (tEl) tEl.value = 0;
    if (animEl) animEl.checked = false;

    tVal = 0;

    // değer label'larını güncelle
    [
      txEl,
      tyEl,
      tzEl,
      rxEl,
      ryEl,
      rzEl,
      sEl,
      camTheta,
      camPhi,
      camR,
      fovEl,
      nearEl,
      farEl,
      tEl,
    ].forEach((el) => {
      if (el) el.dispatchEvent(new Event("input"));
    });
  });
}

// ---------- View Space Toggle (sadece label & JSON) ----------

let spaceMode = 0; // 0: Camera, 1: Clip, 2: Screen

if (viewSpaceBtn) {
  updateViewSpaceButton();
  viewSpaceBtn.addEventListener("click", () => {
    spaceMode = (spaceMode + 1) % 3;
    updateViewSpaceButton();
  });
}

function updateViewSpaceButton() {
  if (!viewSpaceBtn) return;
  if (spaceMode === 0) viewSpaceBtn.textContent = "Mode: Camera space";
  else if (spaceMode === 1) viewSpaceBtn.textContent = "Mode: Clip space";
  else viewSpaceBtn.textContent = "Mode: Screen space";
}

// ---------- Matrisler ----------

function computeM() {
  const tx = valOr(txEl, 0);
  const ty = valOr(tyEl, 0);
  const tz = valOr(tzEl, -3);

  const rx = valOr(rxEl, 0);
  const ry = valOr(ryEl, 0);
  const rz = valOr(rzEl, 0);

  const s = valOr(sEl, 1);

  const M_T = T(tx, ty, tz);
  const M_R = mul4(Rz(rz), mul4(Ry(ry), Rx(rx))); // Rz * Ry * Rx
  const M_S = S(s, s, s);

  const order = orderEl ? orderEl.value : "TRS";

  // TRS: T * R * S
  // RTS: R * T * S
  // STR: S * T * R
  switch (order) {
    case "RTS":
      return mul4(M_R, mul4(M_T, M_S));
    case "STR":
      return mul4(M_S, mul4(M_T, M_R));
    case "TRS":
    default:
      return mul4(M_T, mul4(M_R, M_S));
  }
}

function computeV() {
  return cam.view();
}

function computeP() {
  const gl = r.gl;
  const w = gl.canvas.clientWidth || 800;
  const h = gl.canvas.clientHeight || 600;
  let aspect = w / h;
  if (!isFinite(aspect) || aspect <= 0) aspect = 16 / 9;

  const mode = projSel ? projSel.value : "perspective";

  let fov = fovEl ? +fovEl.value : 60;
  let near = nearEl ? +nearEl.value : 0.1;
  let far = farEl ? +farEl.value : 20;

  fov = Math.max(1, Math.min(fov, 170));
  near = Math.max(0.001, near);
  far = Math.max(near + 0.001, far);

  if (mode === "orthographic") {
    const s = 3;
    return orthographic(-s * aspect, s * aspect, -s, s, near, far);
  } else {
    return perspective(fov, aspect, near, far);
  }
}

// ---------- Bézier ----------

function buildBezierMeshes() {
  const curve = sampleCurve(P0, P1, P2, P3, 100);
  r.createLines("bezier", curve);

  const ctrl = new Float32Array([...P0, ...P1, ...P1, ...P2, ...P2, ...P3]);
  r.createLines("ctrl", ctrl);
}

let tVal = tEl ? +tEl.value : 0;

if (tEl) {
  tEl.addEventListener("input", () => {
    tVal = +tEl.value;
  });
}

function tickBezier(dt) {
  if (!animEl || !animEl.checked) return;
  tVal += dt * 0.3;
  if (tVal > 1) tVal = 0;
  if (tEl) tEl.value = tVal;
  if (tEl) tEl.dispatchEvent(new Event("input")); // label güncelle
}

// ---------- Matris JSON gösterimi ----------

function updateMatText(M, V, P) {
  if (!matTextEl) return;

  const label =
    spaceMode === 0
      ? "Camera space (M, V, P)"
      : spaceMode === 1
      ? "Clip space (P·V·M)"
      : "Screen space (after perspective divide)";

  const clipMat = mul4(P, mul4(V, M));

  const obj = {
    mode: label,
    M: Array.from(M).map((x) => +x.toFixed(3)),
    V: Array.from(V).map((x) => +x.toFixed(3)),
    P: Array.from(P).map((x) => +x.toFixed(3)),
    PV_M: Array.from(clipMat).map((x) => +x.toFixed(3)),
  };

  matTextEl.textContent = JSON.stringify(obj, null, 2);
}

// ---------- Render Loop ----------

let last = performance.now();

function loop() {
  const now = performance.now();
  const dt = (now - last) / 1000;
  last = now;

  tickBezier(dt);

  const M = computeM();
  const V = computeV();
  const P = computeP();

  r.clear();

  // 1) Ana küp
  if (r.meshes.cube) {
    r.drawMesh(r.meshes.cube, M, V, P);
  }

  // 2) Dünya eksenleri
  const showAxes = showAxesEl ? showAxesEl.checked : true;
  if (showAxes && r.meshes.axes) {
    r.drawMesh(r.meshes.axes, I(), V, P);
  }

  // 3) Bézier eğrisi & kontrol poligonu
  if (r.meshes.bezier) {
    r.drawMesh(r.meshes.bezier, I(), V, P);
  }
  if (r.meshes.ctrl) {
    r.drawMesh(r.meshes.ctrl, I(), V, P);
  }

  // 4) Bézier üzerindeki küçük küp
  const pt = bezierPoint(tVal, P0, P1, P2, P3);
  const markerM = mul4(T(pt[0], pt[1], pt[2]), S(0.3, 0.3, 0.3));
  if (r.meshes.cubeSmall) {
    r.drawMesh(r.meshes.cubeSmall, markerM, V, P);
  }

  // 5) Matrisleri JSON olarak göster
  updateMatText(M, V, P);

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
