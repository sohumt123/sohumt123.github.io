import * as T from "../vendor/three.module.js";
import { mergeGeometries } from "../vendor/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "../vendor/RoundedBoxGeometry.js";
const $ = (id) => document.getElementById(id),
  canvas = $("game");
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(54, 1, 0.1, 105),
  renderer = new T.WebGLRenderer({ canvas, antialias: true });
scene.background = new T.Color(0x54c8ff);
scene.fog = new T.Fog(0xc0edff, 17, 82);
scene.add(new T.HemisphereLight(0xfff9ff, 0xb3bdff, 1.88));
let sun = new T.DirectionalLight(0xffebcb, 2.05);
sun.position.set(-6, 12, 7);
scene.add(sun);
camera.position.set(0, 5.25, 10.1);
camera.lookAt(0, 1.1, -14);
function resize() {
  if (!innerWidth || !innerHeight) return;
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = T.MathUtils.radToDeg(
    2 * Math.atan(Math.max(0.452, 0.363 / camera.aspect)),
  );
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
}
const solids = new Map(),
  unit = new T.BoxGeometry(),
  ball = new T.SphereGeometry(1, 12, 10);
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent?.add(g);
  return g;
}
function put(g, geo, col, x, y, z, w = 1, h = 1, d = 1) {
  if (!solids.has(col))
    solids.set(col, new T.MeshLambertMaterial({ color: col }));
  const o = new T.Mesh(geo, solids.get(col));
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  g.add(o);
  return o;
}
function box(g, col, x, y, z, w, h, d) {
  return put(g, unit, col, x, y, z, w, h, d);
}
function soft(g, col, x, y, z, w, h, d) {
  return put(g, new RoundedBoxGeometry(w, h, d, 2, 0.12), col, x, y, z);
}
function round(g, col, x, y, z, w, h, d) {
  return put(g, ball, col, x, y, z, w, h, d);
}
const tint = new T.MeshLambertMaterial({ vertexColors: true });
function flatten(g) {
  g.updateWorldMatrix(true, true);
  const inverse = g.matrixWorld.clone().invert(),
    geos = [];
  g.traverse((o) => {
    if (!o.isMesh) return;
    const geo = o.geometry.index
      ? o.geometry.toNonIndexed()
      : o.geometry.clone();
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld));
    const a = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < a.length; i += 3) o.material.color.toArray(a, i);
    geo.setAttribute("color", new T.BufferAttribute(a, 3));
    geos.push(geo);
  });
  g.clear();
  g.add(new T.Mesh(mergeGeometries(geos), tint));
  geos.forEach((o) => o.dispose());
  return g;
}
const navy = 0x1c213c,
  cream = 0xfff2ce,
  amber = 0xffbd09,
  rose = 0xe62343,
  steel = 0x92a2c3,
  blue = 0x1450ad;
const tiles = [],
  lane = (i) => 2.35 * (i - 1);
box(scene, 0x817787, 0, -0.21, -37, 40, 0.3, 112);
for (let i = 0; i < 3; i++)
  for (const sign of [-1, 1])
    box(scene, steel, lane(i) + sign * 0.61, 0.065, -35, 0.112, 0.129, 95);
for (let i = 0; i < 9; i++) {
  const tile = group(scene, 0, 0, 6 - i * 12);
  for (let j = 0; j < 10; j++)
    box(tile, 0x524044, 0, -0.013, j * 1.2 - 6, 7.1, 0.12, 0.34);
  for (const s of [-1, 1]) {
    box(tile, 0x444365, 4.5 * s, 0.48, 0, 1.24, 1.15, 12);
    box(tile, 0xe9972b, 3.84 * s, 0.9, 0, 0.13, 0.15, 12);
    for (let j = 0; j < 2; j++) {
      const h = 4 + Math.random() * 12,
        z = -3 + j * 6;
      const col = [0x0b8f99, 0xf7ae51, 0xf06444, 0x9387cb, 0xc8524f, 0xeb9363][
        Math.floor(Math.random() * 6)
      ];
      box(tile, col, 10 * s, h * 0.5, z, 6, h, 5.97);
      box(tile, cream, 10 * s, h, z, 6.36, 0.33, 6.1);
      box(tile, 0x484775, 10 * s, h + 0.4, z, 3, 0.9, 3);
      for (let level = 2; level < h - 0.4; level += 2.15)
        for (let off of [-1.89, 0, 1.89]) {
          box(tile, 0x254569, 6.96 * s, level, z + off, 0.15, 1.36, 1.16);
          box(tile, 0x76c8dc, 6.875 * s, level + 0.28, z + off, 0.05, 0.66, 1);
          box(tile, cream, 6.9 * s, level - 0.67, z + off, 0.34, 0.115, 1.4);
        }
    }
    box(tile, navy, s * 4.22, 3.66, 0, 0.19, 7.4, 0.19);
    box(tile, navy, s * 3.22, 7.18, 0, 2.24, 0.18, 0.18);
    box(tile, cream, s * 2.33, 7.01, 0, 0.75, 0.19, 0.55);
    if (i % 2) {
      box(tile, 0x613624, s * 5, 2, -3, 0.42, 4, 0.42);
      for (let j = 0; j < 4; j++)
        round(
          tile,
          [0x1d8954, 0x49ba50, 0x8dd735, 0x4ec952][j],
          5.3 * s,
          3.6 + j * 0.6,
          -3 + Math.sin(j * 3.8),
          1.4,
          1.34,
          1.57,
        );
    }
  }
  if (i % 3 === 0) {
    box(tile, navy, 0, 7, 0, 8.6, 0.44, 0.44);
    box(tile, 0x16755e, 0, 6, 0, 4.62, 1.44, 0.35);
    for (let j = -1; j <= 1; j++)
      for (const side of [-1, 1])
        box(
          tile,
          cream,
          j * 1.41 + side * 0.22,
          6,
          0.21,
          0.67,
          0.17,
          0.1,
        ).rotation.z = -side * 0.83;
  }
  tiles.push(flatten(tile));
}
function character(police) {
  const root = group(scene),
    torso = group(root),
    dark = police ? 0x172642 : 0x21203d,
    coat = police ? blue : rose;
  soft(torso, coat, 0, 1.19, 0, 0.83, 0.94, 0.54);
  soft(torso, dark, 0, 0.8, 0, 0.78, 0.29, 0.63);
  round(torso, 0xa45f41, 0, 1.83, 0, 0.39, 0.42, 0.38);
  round(torso, dark, 0, 2.02, 0, 0.48, 0.4, 0.47);
  soft(torso, dark, 0, 1.86, 0.04, 0.96, 0.19, 0.94);
  if (police) {
    soft(torso, blue, 0, 2.25, 0, 1, 0.23, 1);
    box(torso, amber, 0, 1.23, 0.28, 0.48, 0.14, 0.04);
    box(torso, navy, 0, 1.23, 0.31, 0.37, 0.06, 0.04);
  } else {
    round(torso, rose, 0, 2.41, 0, 0.14, 0.13, 0.14);
    soft(torso, 0xe9ac4c, 0.08, 1.2, 0.35, 0.69, 0.78, 0.39);
    soft(torso, 0x733517, 0.08, 1.09, 0.565, 0.52, 0.29, 0.055);
    box(torso, amber, 0.08, 1.12, 0.6, 0.12, 0.12, 0.04);
    for (let j = 0; j < 3; j++)
      box(torso, cream, 0.08, 1.39 + j * 0.066, 0.552, 0.37, 0.033, 0.03);
  }
  flatten(torso);
  const parts = [];
  for (const s of [-1, 1]) {
    const leg = group(root, s * 0.21, 0.84, 0),
      arm = group(root, s * 0.51, 1.52, 0);
    soft(leg, dark, 0, -0.345, 0, 0.32, 0.69, 0.39);
    soft(leg, police ? navy : amber, 0, -0.67, 0, 0.38, 0.28, 0.62);
    box(leg, cream, 0, -0.766, 0, 0.4, 0.079, 0.64);
    soft(arm, coat, 0, -0.288, 0, 0.27, 0.68, 0.33);
    round(arm, dark, 0, -0.6, -0.07, 0.159, 0.181, 0.17);
    if (!police)
      for (let j = 0; j < 2; j++)
        box(arm, cream, 0, -0.27 - j * 0.15, 0.004, 0.278, 0.08, 0.33);
    parts.push({ leg: flatten(leg), arm: flatten(arm), s });
  }
  const shadow = round(scene, 0x41394e, 0, 0.136, 0, 0.68, 0.04, 0.5);
  return { root, parts, shadow };
}
const runner = character(false),
  cop = character(true);
cop.root.scale.setScalar(0.88);
function model(kind) {
  const g = group();
  if (kind === "train") {
    soft(g, cream, 0, 1.55, -4.5, 2.18, 2.95, 9);
    soft(g, blue, 0, 2.87, -4.5, 2.22, 0.52, 9.08);
    soft(g, navy, 0, 2.03, 0, 2.12, 1.14, 0.17);
    box(g, 0x2776a0, 0, 2.03, 0.1, 1.76, 0.77, 0.06);
    box(g, navy, 0, 2.03, 0.16, 0.09, 0.98, 0.06);
    box(g, rose, 0, 0.84, -4.45, 2.22, 0.58, 9.14);
    box(g, navy, 0, 0.26, -4.45, 2.23, 0.42, 9.1);
    box(g, amber, 0, 2.85, 0.06, 0.73, 0.21, 0.06);
    for (const s of [-1, 1]) {
      round(g, 0xfffcaf, s * 0.76, 0.91, 0.14, 0.2, 0.2, 0.07);
      for (let i = 0; i < 6; i++)
        box(g, navy, 1.09 * s, 2.04, -0.78 - i * 1.47, 0.09, 1.02, 1.19);
    }
  } else if (kind === "coin") {
    put(
      g,
      new T.CylinderGeometry(0.38, 0.38, 0.12, 18),
      amber,
      0,
      0,
      0,
    ).rotation.x = Math.PI / 2;
    round(g, 0xffed5a, 0, 0, 0, 0.3, 0.3, 0.095);
    box(g, 0xff9f19, 0, 0, 0, 0.13, 0.45, 0.205);
  } else {
    const high = kind === "beam",
      y = high ? 1.96 : 0.71;
    for (const s of [-1, 1]) box(g, navy, s * 0.88, y / 2, 0, 0.14, y, 0.25);
    box(g, high ? 0x1679cd : rose, 0, y, 0, 2.03, high ? 1.22 : 0.72, 0.25);
    for (const x of [-0.63, 0, 0.63])
      for (const s of [-1, 1])
        box(g, cream, x + s * 0.121, y, 0.145, 0.37, 0.127, 0.08).rotation.z =
          s * (high ? 0.73 : -0.73);
  }
  return flatten(g);
}
const models = Object.fromEntries(
  ["train", "coin", "beam", "barrier"].map((k) => [k, model(k)]),
);
const objects = [];
let mode = "ready",
  elapsed,
  score,
  velocity,
  best = 0,
  target = 1,
  track = 1,
  height = 0,
  vy = 0,
  duck = 0,
  spacing,
  phase = 0,
  nextOpen = 1;
try {
  best = +localStorage.getItem("attentionSpanBest") || 0;
} catch {}
const pad = (n) => ("00000" + Math.floor(n)).slice(-5);
$("best").textContent = pad(best);
function add(kind, index, z) {
  const o = models[kind].clone();
  o.position.set(lane(index), kind === "coin" ? 1.07 : 0, z);
  o.userData = { kind, index };
  scene.add(o);
  objects.push(o);
}
function wave(z) {
  const safe = Math.max(
    0,
    Math.min(2, nextOpen + Math.floor(Math.random() * 3) - 1),
  );
  nextOpen = safe;
  const a = (safe + 1 + Math.floor(Math.random() * 2)) % 3,
    b = 3 - safe - a;
  const r = Math.random();
  add(r < 0.53 ? "train" : r < 0.81 ? "barrier" : "beam", a, z);
  if (Math.random() < 0.6)
    add(
      Math.random() < 0.52 ? "train" : Math.random() < 0.5 ? "beam" : "barrier",
      b,
      z,
    );
  for (let i = 0; i < 4; i++) add("coin", safe, z + 3 - i * 2.53);
}
function reset() {
  objects.forEach((o) => scene.remove(o));
  objects.length = 0;
  height = vy = duck = score = elapsed = phase = 0;
  target = track = nextOpen = 1;
  // Give the player an open stretch to take control as the phone comes up.
  for (let i = 0; i < 5; i++) add("coin", 1, -4 - i * 2.7);
  for (const z of [-31, -49, -67]) wave(z);
  spacing = 20;
  velocity = 11;
  runner.root.scale.y = 1;
  runner.root.position.set(0, 0.13, 0);
  cop.root.position.set(-1.28, 0.13, 2.35);
  $("score").textContent = pad(score);
  animate(0);
}
let last = 0,
  raf;
function switchMode(to) {
  if (to === "run" && mode !== "pause") {
    reset();
    window.frameElement?.dispatchEvent(new Event("run-start"));
  }
  mode = to;
  for (const [id, key] of [
    ["pauseScreen", "pause"],
    ["gameOver", "over"],
  ])
    $(id).classList.toggle("hidden", to !== key);
  cancelAnimationFrame(raf);
  if (to === "run") {
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  if (to === "over") {
    best = Math.max(best, Math.floor(score));
    try {
      localStorage.setItem("attentionSpanBest", best);
    } catch {}
    $("best").textContent = pad(best);
    $("resultText").textContent = Math.floor(score) + " points";
  }
}
function input(action) {
  if (mode !== "run") return;
  if (action === "left" || action === "right")
    target = Math.min(2, Math.max(0, target + (action === "left" ? -1 : 1)));
  if (action === "up" && height <= 0) {
    vy = 9.5;
    duck = 0;
  }
  if (action === "down") {
    duck = 0.72;
    vy = -14;
  }
}
function animate(dt) {
  const x = lane(track);
  runner.root.position.set(x, 0.13 + height, 0);
  runner.root.scale.y +=
    ((duck > 0 ? 0.4 : 1) - runner.root.scale.y) * Math.min(1, dt * 29);
  runner.root.rotation.z = (track - target) * 0.32;
  cop.root.position.y = 0.13;
  cop.root.position.x += (x * 0.46 - 0.88 - cop.root.position.x) * dt * 3;
  cop.root.position.z = 2.17 + 0.17 * Math.sin(elapsed * 2);
  for (const { root, shadow, parts } of [runner, cop]) {
    const jumping = root === runner && height > 0,
      run = jumping ? 0.8 : Math.sin(phase + (root === cop ? 1.73 : 0));
    shadow.position.x = root.position.x;
    shadow.position.z = root.position.z;
    root.position.y += Math.abs(run) * 0.09;
    root.rotation.x = -0.106;
    for (const { leg, arm, s } of parts) {
      leg.rotation.x = run * s * 0.88;
      arm.rotation.x = -run * s * 0.92 + 0.23;
    }
  }
  camera.position.x = x * 0.29;
  camera.lookAt(x * 0.26, 1.1, -14);
}
function update(dt) {
  elapsed += dt;
  velocity = Math.min(23, 11 + elapsed * 0.34);
  score += dt * 11;
  const dist = velocity * dt;
  phase += dt * (10 + velocity * 0.24);
  track += (target - track) * (1 - Math.exp(-dt * 15));
  height = Math.max(0, height + vy * dt - 12.6 * dt * dt);
  vy = height > 0 ? vy - 25.2 * dt : 0;
  duck = Math.max(0, duck - dt);
  spacing -= dist;
  if (spacing <= 0) {
    wave(-65 + Math.abs(spacing));
    spacing += 16 + Math.random() * 6;
  }
  for (const t of tiles) {
    t.position.z += dist;
    if (t.position.z > 14) t.position.z -= 108;
  }
  animate(dt);
  for (let i = objects.length - 1; i >= 0; i--) {
    const o = objects[i],
      { kind, index } = o.userData;
    const z = (o.position.z += dist);
    let discard = z > 18;
    if (kind === "coin") {
      o.rotation.y = elapsed * 4 + z * 0.19;
      o.position.y = 1.12 + Math.sin(phase * 0.4 + z) * 0.08;
    }
    if (
      Math.abs(track - index) < 0.53 &&
      z > -0.57 &&
      z < (kind === "train" ? 9.22 : 0.57)
    ) {
      if (kind === "coin") {
        if (height < 1.4) {
          score += 20;
          discard = true;
        }
      } else if (!o.userData.clear) {
        if (
          (kind === "barrier" && height > 0.76) ||
          (kind === "beam" && duck > 0)
        )
          o.userData.clear = true;
        else {
          switchMode("over");
          break;
        }
      }
    }
    if (discard) {
      scene.remove(o);
      objects.splice(i, 1);
    }
  }
  $("score").textContent = pad(score);
}
function frame(t) {
  let dt = Math.min(0.12, (t - last) / 1000);
  last = t;
  while (dt > 0 && mode === "run") {
    const step = Math.min(dt, 1 / 60);
    update(step);
    dt -= step;
  }
  renderer.render(scene, camera);
  if (mode === "run") raf = requestAnimationFrame(frame);
}
function pointerControls() {
  let p = null;
  canvas.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary) return;
    p = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointerup", (e) => {
    if (!p || !e.isPrimary) return;
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 20) {
      if (Math.abs(dx) > Math.abs(dy)) input(dx > 0 ? "right" : "left");
      else if (dy < 0) input("up");
      else input("down");
    } else input(e.clientX < innerWidth / 2 ? "left" : "right");
    p = null;
  });
}
pointerControls();
for (const name of ["resumeBtn", "retryBtn"])
  $(name).onclick = () => switchMode("run");
$("pause").onclick = () => switchMode("pause");
addEventListener("keydown", (e) => {
  if (e.repeat) return;
  const action = {
    ArrowLeft: "left",
    KeyA: "left",
    ArrowRight: "right",
    KeyD: "right",
    ArrowUp: "up",
    KeyW: "up",
    ArrowDown: "down",
    KeyS: "down",
  }[e.code];
  if (action) {
    e.preventDefault();
    input(action);
  }
  if (e.code === "Space" || e.code === "Enter") {
    e.preventDefault();
    switchMode(mode === "run" ? "pause" : "run");
  }
});
addEventListener("blur", () => {
  if (mode === "run") switchMode("pause");
});
addEventListener("resize", resize);
function pickup() {
  if (
    mode !== "ready" ||
    window.frameElement?.hidden ||
    !innerWidth ||
    !innerHeight
  )
    return;
  resize();
  switchMode("run");
}
addEventListener("pickup", pickup);
addEventListener("resize", pickup);
pickup();
