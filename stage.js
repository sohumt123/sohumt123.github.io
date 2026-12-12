import * as T from "./vendor/three.module.js";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";
import {
  V,
  pi,
  group,
  box,
  oval,
  denim,
  shade,
  face,
  flat,
  ink,
  black,
  metal,
  mat,
  texture,
  paint,
} from "./geometry.js";
import { buildEspresso } from "./espresso.js";
import { buildCrate } from "./crate.js";
import { details } from "./objects.js";
import { buildWeather } from "./window.js";
import { buildRoom } from "./loft.js";
import { hand, remote } from "./hands.js";
const $ = (q) => document.querySelector(q);
const canvas = $("canvas");
const gl = new T.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: "high-performance",
});
gl.shadowMap.enabled = true;
gl.shadowMap.type = T.PCFSoftShadowMap;
gl.shadowMap.autoUpdate = false;
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(58, 1, 0.016, 30);
scene.background = new T.Color(0x3f2420);
scene.add(camera);
const pm = new T.PMREMGenerator(gl);
const env = new RoomEnvironment();
scene.environment = pm.fromScene(env, 0.04).texture;
scene.environmentIntensity = 0.265;
env.dispose();
pm.dispose();
const sun = new T.DirectionalLight(0xffd0a0, 1.4),
  fill = new T.HemisphereLight(0xffebd8, 0xb27856, 0.81);
sun.position.set(-3.6, 3.25, 2.3);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {
  left: -5,
  right: 5,
  top: 4,
  bottom: -4,
  near: 0.1,
  far: 14,
});
sun.shadow.normalBias = 0.006;
sun.shadow.bias = -0.00015;
sun.shadow.radius = 3;
scene.add(sun, fill);
const room = buildRoom(scene);
const coffee = buildEspresso(room),
  objects = details(room),
  crate = buildCrate(room);
const stack = group(camera, 0, 0, -0.31, "food");
for (let i = 2; i > 0; i--) {
  const card = face(
    stack,
    0,
    0.007 * i,
    -0.002 * i,
    1,
    1,
    flat(i === 2 ? 0xe4d3be : 0xfcf2e4),
  );
  card.rotation.z = i === 2 ? -0.104 : 0.083;
}
face(stack, 0, 0, -0.0005, 1, 1, flat(0xfff9e9));
const snapshot = face(stack, 0, 0, 0, 0.954, 0.962, flat(0xffffff));
let aspect = 1,
  printTime = -1,
  direction = 0;
stack.visible = false;
const picture = group(camera, 0, 0, -0.39, "photos");
box(picture, 0, 0, -0.012, 1.02, 1.022, 0.015, ink);
face(picture, 0, 0, -0.004, 1, 1, flat(0xfff7eb));
const imageArea = face(picture, 0, 0, 0, 0.925, 0.919, flat(0xffffff));
let photoRatio = 1,
  frameTime = -1,
  flip = 0;
picture.visible = false;

const controller = remote(camera);
const tablePos = V(-0.054, 0.579, 1.913),
  phone = group(scene, 0, 0, 0, "phone");
const device = group(phone),
  grasp = hand(phone, true);
box(device, 0, 0, 0, 0.093, 0.185, 0.011, metal, 0.005);
box(device, 0, 0, 0.0025, 0.092, 0.184, 0.009, black, 0.004);
const lockMap = paint(330, 640, () => {});
const lock = face(device, 0, 0, 0.0076, 0.085, 0.172, flat(0xffffff, lockMap));
const weather = buildWeather(room, scene, gl, sun, fill, (time) => {
  const c = lockMap.image.getContext("2d");
  const g = c.createLinearGradient(25, 0, 290, 640);
  g.addColorStop(0, "#243e72");
  g.addColorStop(0.59, "#fa4c1c");
  g.addColorStop(1, "#321c37");
  c.fillStyle = g;
  c.fillRect(0, 0, 330, 640);
  c.textAlign = "center";
  c.fillStyle = "white";
  c.font = "bold 90px Arial";
  c.fillText(time, 165, 155);
  c.font = "42px Arial";
  c.fillText("▶", 165, 348);
  c.fillRect(104, 603, 122, 6);

  lockMap.needsUpdate = true;
});
const cellShadow = shade(scene, tablePos.x, 0.565, tablePos.z, 0.186, 0.263);
const knees = group(scene, 0, 0, 3.035);
for (const side of [-1, 1]) {
  const leg = group(knees, side * 0.21, 0.547, -0.264);
  leg.rotation.y = -side * 0.31;
  oval(leg, 0, 0, 0, 0.103, 0.123, 0.295, denim);
  oval(leg, 0, -0.019, -0.197, 0.099, 0.108, 0.121, denim);
  oval(leg, 0, -0.211, -0.193, 0.089, 0.259, 0.098, denim);
}
const game = $("#game");
let yaw = 0,
  pitch = -0.184,
  targetYaw = 0,
  targetPitch = pitch,
  mouseX = 0,
  mouseY = 0,
  focus = "",
  p = 0,
  goal = 0,
  press = 0,
  zoom = 0,
  zoomTarget = 0;
const views = {
  blinds: [-2.49, 2.22, 0.49, -3.35, 2.11, -0.58],
  denim: objects.denimView,
  ipod: objects.ipodView,
  crate: crate.view,
  clock: [-1.376, 1.303, -0.088, -1.435, 1.18, -0.625],
  food: [0.32, 1.266, 1.86, 0.315, 0.535, 1.57],
  vinyl: [-1.94, 1.67, 0.23, -2.22, 0.9, -0.4],
  coffee: coffee.view,
  style: [-0.48, 1.125, 1.883, -0.489, 0.61, 1.745],
  work: [-0.62, 1.191, 1.61, -0.67, 0.603, 1.34],
  photos: [-0.91, 1.775, 1.296, -1.4, 1.93, -1.2],
  tv: [0, 1.288, 1.61, 0, 1.288, -0.63],
};
let W, H, narrow, transition;
function resize() {
  W = innerWidth;
  H = innerHeight;
  narrow = W / H < 0.95;
  // Spend the extra pixels on the detail views, including high-DPI phones.
  const detail = zoomTarget && ["photos", "food", "style"].includes(focus);
  const budget = detail ? 8400000 : 3600000;
  const ratio = Math.min(
    devicePixelRatio,
    detail ? 3 : 2,
    Math.sqrt(budget / (W * H)),
  );
  if (gl.getPixelRatio() !== ratio) gl.setPixelRatio(ratio);
  if (
    canvas.width !== Math.floor(W * ratio) ||
    canvas.height !== Math.floor(H * ratio)
  )
    gl.setSize(W, H, false);
  camera.aspect = W / H;
  camera.fov = T.MathUtils.clamp(67 + (0.98 - W / H) * 23, 62, 82);
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();
const held = new Set();
addEventListener("keydown", (e) => held.add(e.key.toLowerCase()));
addEventListener("keyup", (e) => held.delete(e.key.toLowerCase()));
addEventListener("blur", () => held.clear());
let last = 0,
  firstFrame = true;
const pos = V(),
  q = new T.Quaternion(),
  rotation = new T.Euler(0, 0, 0, "YXZ");
function ease(a, b, t) {
  t = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
function local(v) {
  return v.applyQuaternion(camera.quaternion).add(camera.position);
}
function pose(t, dt) {
  const smooth = 1 - Math.exp(-dt * 9);
  if (!goal && !zoomTarget && !document.querySelector("dialog").open) {
    targetYaw = T.MathUtils.clamp(
      targetYaw +
        ((held.has("a") ? 1 : 0) - (held.has("d") ? 1 : 0)) * dt * 1.4,
      -1.32,
      1.32,
    );
    targetPitch = T.MathUtils.clamp(
      targetPitch +
        ((held.has("w") ? 1 : 0) - (held.has("s") ? 1 : 0)) * dt * 1.05,
      -0.935,
      0.395,
    );
  }
  yaw += (targetYaw - yaw) * smooth;
  pitch += (targetPitch - pitch) * smooth;
  const old = p;
  p = T.MathUtils.clamp(p + (Math.sign(goal - p) * dt) / 1.4, 0, 1);
  const lean = Math.sin(pi * ease(0.01, 0.89, p)),
    lift = ease(0.44, 1, p),
    reach = ease(0, 0.425, p),
    hide = ease(0.02, 0.37, p);
  const sway = Math.sin(t * 1.27);
  zoom += T.MathUtils.clamp(zoomTarget - zoom, -dt * 1.36, dt * 1.36);
  const z = ease(0, 1, zoom);
  const wide = T.MathUtils.clamp(67 + (0.98 - W / H) * 23, 62, 82);
  const film = (2 * Math.atan(Math.max(0.38, (0.588 * H) / W)) * 180) / pi;
  const album = (2 * Math.atan(Math.max(0.432, (0.51 * H) / W)) * 180) / pi;
  let f =
    focus === "tv"
      ? wide + (film - wide) * z
      : focus === "style"
        ? wide + (album - wide) * z
        : wide;
  if (transition) {
    transition.t = Math.min(1, transition.t + dt * 1.55);
    transition.k = ease(0, 1, transition.t);
    f = T.MathUtils.lerp(transition.fov, f, transition.k);
  }
  if (f !== camera.fov) {
    camera.fov = f;
    camera.updateProjectionMatrix();
  }
  const cy =
    yaw * (1 - hide) +
    (narrow ? 0 : 0.187) * lift +
    (1 - hide) * mouseX * 0.038;
  const cp =
    pitch * (1 - hide) -
    0.667 * lean -
    (narrow ? 0.47 : 0.129) * lift +
    (1 - hide) * mouseY * 0.027;
  camera.position.set(
    0.043 * mouseX - 0.026 * lean,
    1.234 - 0.178 * lean + 0.003 * sway,
    3.035 - 0.458 * lean,
  );
  camera.rotation.set(cp, cy, 0, "YXZ");
  if (z && views[focus]) {
    const [x, y, d, a, b, c] = views[focus];
    pos.set(x, y, d);
    if (narrow) {
      const aim = V(a, b, c);
      pos
        .sub(aim)
        .multiplyScalar(focus === "tv" || focus === "style" ? 1 : 1.29)
        .add(aim);
    }
    camera.position.lerp(pos, z);
    q.setFromRotationMatrix(
      new T.Matrix4().lookAt(pos, V(a, b, c), V(0, 1, 0)),
    );
    camera.quaternion.slerp(q, z);
  }
  if (transition) {
    camera.position.lerp(transition.pos, 1 - transition.k);
    camera.quaternion.slerp(transition.q, 1 - transition.k);
    if (transition.t === 1) transition = null;
  }
  const k = Math.tan((camera.fov * pi) / 360),
    hx = (k * W) / H;
  picture.visible = focus === "photos" && z > 0.4 && !!imageArea.material.map;
  if (picture.visible) {
    const ratio = photoRatio,
      up = ease(0.4, 1, z);
    const turn = flip * (1 - ease(0, 0.35, t - frameTime));
    const h = Math.min(
      k * 0.78 * (H < 560 ? 0.61 : 0.75),
      (hx * 0.78 * 0.85) / ratio,
    );
    picture.scale.set(h * ratio, h, 1);
    picture.position.set(turn * h * 0.8, k * 0.016, -0.39 - (1 - up) * 0.85);
    picture.rotation.set(0, turn * 0.35, turn * 0.082);
  }
  stack.visible = focus === "food" && z > 0.31;
  if (stack.visible) {
    const up = ease(0.31, 1, z),
      h = Math.min(
        k * 0.62 * (H < 560 ? 0.58 : 0.72),
        (hx * 0.62 * 0.83) / aspect,
      );
    const turn = direction * (1 - ease(0, 0.33, t - printTime));
    stack.scale.set(h * aspect, h, 1);
    stack.position.set(turn * h * 0.77, k * 0.014 - (1 - up) * k * 0.62, -0.31);
    stack.rotation.set(
      -0.3 * (1 - up),
      turn * 0.58,
      -0.045 + turn * 0.25 + 0.009 * sway,
    );
  }
  const rx = Math.min(0.224, 0.435 * hx * 0.55);
  controller.body.position.set(
    rx + 0.003 * sway,
    -0.46 * k * (0.525 + hide * 1.27 + z * 1.33) + 0.003 * sway,
    -0.459,
  );
  controller.body.rotation.set(
    -0.711 + 0.022 * sway - press * 0.091,
    -0.401,
    0.211 + 0.018 * Math.cos(t),
    "YXZ",
  );
  controller.body.visible = hide < 0.9 && z < 0.88;
  controller.pose(1, Math.sin(press * pi), aim);
  press = Math.max(0, press - dt * 3.6);
  phone.position.copy(tablePos);
  const depth = Math.max(
    0.181 / (2 * k * (narrow ? 0.55 : 0.79)),
    0.093 / (2 * hx * 0.77),
  );
  const phoneY = narrow ? -0.036 : -0.007;
  const phoneX = narrow ? 0 : -Math.min(depth * hx * 0.365, 0.093);
  const anchor = local(V(phoneX, phoneY, -depth));
  phone.position.lerp(anchor, lift);
  phone.position.y += 0.092 * Math.sin(pi * lift);
  phone.quaternion.setFromEuler(rotation.set(-pi / 2, 0.109, 0));
  phone.quaternion.slerp(camera.quaternion, lift);
  if (p < 0.44) {
    const start = local(V(-0.19, -0.33, -0.415));
    phone.worldToLocal(start);
    grasp.mount.position.copy(start).multiplyScalar(1 - reach);
    grasp.mount.position.z += Math.sin(reach * pi) * 0.103;
  } else grasp.mount.position.set(0, 0, 0);
  // Keep the resting hand off the table until the fingers close.
  grasp.mount.visible = p > 0.035;
  grasp.pose(ease(0.23, 0.49, p), 0);
  lock.visible = p < 1;
  cellShadow.visible = lift < 0.18;
  if (!press) aim = "";
  if (p === 1) {
    // The screen is parallel to the camera once the arm settles.
    const scale = H / (2 * k * (depth - 0.0074));
    game.style.width = 0.086 * scale + "px";
    game.style.height = 0.174 * scale + "px";
    game.style.left = W * 0.5 + (phoneX - 0.043) * scale + "px";
    game.style.top = H * 0.5 + (-phoneY - 0.087) * scale + "px";
    if (old !== 1) {
      game.hidden = false;
      game.focus({ preventScroll: true });
      game.contentWindow?.dispatchEvent(new Event("pickup"));
    }
  } else if (old === 1) {
    game.hidden = true;
  }
  room.needle.rotation.y +=
    ((window.spinning ? -0.59 : 0) - room.needle.rotation.y) * smooth;
  if (window.spinning) room.vinyl.rotation.z -= dt * 2.4;
}
const ray = new T.Raycaster(),
  pointer = new T.Vector2();
function rayAt(x, y) {
  pointer.set((x / W) * 2 - 1, 1 - (y / H) * 2);
  ray.setFromCamera(pointer, camera);
  return ray;
}
function hit(x, y) {
  rayAt(x, y);
  for (const h of ray.intersectObjects(
    [room.root, phone, controller.body, stack, picture],
    true,
  )) {
    if (!h.object.visible || h.object.material.transparent) continue;
    let seen = true;
    for (let a = h.object.parent; a; a = a.parent)
      if (!a.visible) {
        seen = false;
        break;
      }
    if (!seen) continue;
    if (zoomTarget && focus === "ipod" && h.object === objects.controls) {
      if (h.uv.x < 0.3) return "ipodPrev";
      if (h.uv.x > 0.7) return "ipodNext";
      if (h.uv.y > 0.7) return "ipodMenu";
    }
    if (
      zoomTarget &&
      focus === "style" &&
      h.object === room.pages &&
      h.uv.x < 0.5
    )
      return "turnBack";
    for (let o = h.object; o; o = o.parent)
      if (o.userData.action) return o.userData.action;
    break;
  }
  return "";
}
let drag,
  over = "",
  aim = "";
canvas.addEventListener("pointerdown", (e) => {
  drag = { x: e.clientX, y: e.clientY, yaw: targetYaw, pitch: targetPitch };
  canvas.setPointerCapture(e.pointerId);
  if (zoomTarget && focus === "coffee")
    drag.moved = coffee.draw(rayAt(e.clientX, e.clientY), true);
  if (!zoomTarget && !goal)
    drag.blinds = hit(e.clientX, e.clientY) === "blinds";
});
canvas.onpointercancel = () => (drag = null);
canvas.onpointermove = (e) => {
  if (goal) return;
  if (
    drag?.blinds &&
    !drag.pulled &&
    Math.abs(e.clientY - drag.y) > 18 &&
    Math.abs(e.clientX - drag.x) < 18
  ) {
    targetPitch = drag.pitch;
    targetYaw = drag.yaw;
    drag.moved = drag.pulled = true;
    window.act("blinds");
    return;
  }
  if (zoomTarget) {
    if (
      focus === "blinds" &&
      drag &&
      !drag.moved &&
      Math.abs(e.clientY - drag.y) > 25
    ) {
      drag.moved = true;
      weather.toggle();
      return;
    }
    if (focus === "coffee" && drag) {
      if (coffee.draw(rayAt(e.clientX, e.clientY), false)) drag.moved = true;
      return;
    }
    if (["coffee", "blinds", "clock", "denim"].includes(focus)) return;
    if (!drag) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    const delta = focus === "crate" && Math.abs(dy) > Math.abs(dx) ? dy : dx;
    if (Math.abs(delta) > 35 && !drag.moved) {
      drag.moved = true;
      window.act(delta > 0 ? "prev" : "next");
    }
    return;
  }
  if (drag) {
    window.hint?.("");
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    targetYaw = T.MathUtils.clamp(drag.yaw + (dx / H) * 1.58, -1.32, 1.32);
    targetPitch = T.MathUtils.clamp(
      drag.pitch + (dy / H) * 1.32,
      -0.935,
      0.395,
    );
  } else {
    mouseX = (e.clientX / W) * 2 - 1;
    mouseY = (e.clientY / H) * 2 - 1;
    over = hit(e.clientX, e.clientY);
    canvas.style.cursor = over ? "pointer" : "grab";
    window.hint?.(over, e.clientX, e.clientY);
  }
};
canvas.onpointerup = (e) => {
  if (drag && !drag.moved) {
    if (goal || zoomTarget) window.inspectObject(hit(e.clientX, e.clientY));
    else {
      aim = hit(e.clientX, e.clientY);
      window.act(aim);
      if (!press) aim = "";
    }
  }
  drag = null;
};
canvas.onpointerleave = () => window.hint?.("");
let wheelAt = 0;
window.addEventListener(
  "wheel",
  (e) => {
    if (e.ctrlKey || goal || $("#page").open) return;
    e.preventDefault();
    if (Math.abs(e.deltaY) > 3 && performance.now() - wheelAt > 395) {
      wheelAt = performance.now();
      window.act(e.deltaY > 0 ? "next" : "prev");
    }
  },
  { passive: false },
);

export const pov = {
  picture(map, ratio, dir) {
    photoRatio = ratio;
    flip = dir;
    frameTime = performance.now() / 1000;
    imageArea.material.map?.dispose();
    imageArea.material.map = map;
    imageArea.material.needsUpdate = true;
  },
  print(map, ratio, dir) {
    aspect = ratio;
    direction = dir;
    printTime = performance.now() / 1000;
    snapshot.material.map?.dispose();
    snapshot.material.map = map;
    snapshot.material.needsUpdate = true;
  },
  phone(on) {
    goal = on ? 1 : 0;
    // Prepare the scene during the reach. The run starts only when the hand settles.
    if (on) {
      game.onload = () => {
        if (goal && p === 1) game.focus({ preventScroll: true });
      };
      game.src = "./game/index.html";
    } else {
      game.hidden = true;
      game.src = "about:blank";
    }
    if (on) {
      targetYaw = 0;
      targetPitch = -0.184;
    }
  },
  zoom(name) {
    if (name && zoom > 0 && focus !== name) {
      transition = {
        pos: camera.position.clone(),
        q: camera.quaternion.clone(),
        fov: camera.fov,
        t: 0,
      };
    }
    if (name) focus = name;
    zoomTarget = name ? 1 : 0;
    resize();
  },
  reset() {
    targetYaw = 0;
    targetPitch = -0.184;
  },
  press() {
    press = 1;
  },
  weather,
  objects,
  crate,
  coffee,
  room,
};
function draw(now) {
  const t = now / 1000;
  if (p === 1 && goal && t - last < 1 / 25) {
    requestAnimationFrame(draw);
    return;
  }
  const dt = Math.min(0.085, t - last);
  last = t;
  coffee.update(t, dt);
  crate.update(t, dt, zoomTarget && focus === "crate");
  pose(t, dt);
  weather.update(t, dt);
  room.steam(t);
  window.animateMedia?.(t);
  if (firstFrame) {
    gl.shadowMap.needsUpdate = true;
    firstFrame = false;
  }
  gl.render(scene, camera);
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
