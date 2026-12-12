import * as T from "./vendor/three.module.js";
import {
  V,
  pi,
  group,
  box,
  cyl,
  face,
  disc,
  texture,
  flat,
  black,
  gold,
  oak,
  walnut,
  paper,
  batch,
  shade,
  textMap,
} from "./geometry.js";
const { smoothstep, clamp, lerp } = T.MathUtils;
export function buildCrate(room) {
  const root = group(room.root, -2.22, 0.012, 0.407, "crate");
  root.rotation.y = 0.45;
  shade(root, 0, 0, 0, 1.14, 1.012);
  box(root, 0, 0.035, 0, 0.683, 0.065, 0.574, walnut, 0.007);
  for (const sign of [-1, 1]) {
    for (const i of [0, 1]) {
      const y = 0.135 + i * 0.146;
      box(root, sign * 0.321, y, 0, 0.047, 0.126, 0.565, oak, 0.006);
      box(root, 0, y, sign * 0.295, 0.685, 0.126, 0.033, walnut, 0.005);
      for (const x of [-0.31, 0.31])
        cyl(root, x, y, sign * 0.316, 0.009, 0.009, gold).rotation.x = pi / 2;
    }
    for (const z of [-0.251, 0.251])
      box(root, sign * 0.292, 0.192, z, 0.048, 0.285, 0.048, oak, 0.004);
  }
  box(root, 0, 0.239, 0.314, 0.26, 0.088, 0.012, gold, 0.003);
  face(
    root,
    0,
    0.239,
    0.321,
    0.236,
    0.068,
    flat(
      0xffffff,
      textMap(
        "12”    SINGLES",
        "#ebdbb9",
        "#41281a",
        "bold 54px Courier",
        450,
        130,
      ),
    ),
  );
  batch(root);

  const covers = records.map((_, i) => texture("art/cover" + i + ".jpg"));
  const n = covers.length;
  const sleeves = covers.map((cover, i) => {
    const s = group(root, 0, 0.339, 0.222 - 0.019 * i);
    s.rotation.x = -0.09;
    const edge = [paper, black, walnut][i % 3];
    box(s, 0, 0, 0, 0.526, 0.526, 0.014, edge);
    face(s, 0, 0, 0.0075, 0.52, 0.52, flat(0xffffff, cover));
    return s;
  });
  const vinyl = group(room.root);
  cyl(vinyl, 0, 0, 0, 0.233, 0.006, black);
  const label = disc(vinyl, 0, 0.004, 0, 0.082, flat(0xffffff, covers[0]));
  for (let i = 0; i < 8; i++) {
    const ring = new T.Mesh(
      new T.RingGeometry(0.113 + 0.015 * i, 0.115 + 0.015 * i, 64),
      flat(0x282626),
    );
    ring.position.y = 0.0035;
    ring.rotation.x = -pi / 2;
    vinyl.add(ring);
  }
  vinyl.visible = false;
  const deck = room.vinyl.getWorldPosition(V());
  let current = 0,
    raised = 0,
    travel = 0;
  const view = [-1.698, 1.254, 1.473, -2.197, 0.698, 0.493];
  const deckView = [-1.766, 1.776, 0.474, -2.285, 0.962, -0.338];
  const camera = view.slice(),
    start = V();
  let follow = 0;
  function update(t, dt, active) {
    raised = clamp(raised + dt * (active ? 1 : -1) * 2.4, 0, 1);
    for (let i = 0; i < n; i++) {
      const s = sleeves[i];
      const rank = (i - current + n) % n;
      const h = rank === 0 ? smoothstep(raised, 0, 1) : 0;
      const dest = 0.339 + h * 0.345;
      const smooth = 1 - Math.exp(-dt * 12);
      s.position.y += smooth * (dest - s.position.y);
      s.position.z += smooth * (0.222 - 0.019 * rank - s.position.z);
      s.rotation.x += smooth * (-0.09 - 0.39 * h - s.rotation.x);
    }
    if (vinyl.visible) {
      travel = Math.min(1, travel + dt * 0.81);
      const u = smoothstep(travel, 0.1, 1);
      vinyl.position.lerpVectors(start, deck, u);
      vinyl.position.y += 0.55 * Math.sin(u * pi);
      vinyl.rotation.x = 1.11 * (1 - smoothstep(u, 0, 0.76));
      vinyl.rotation.y = 0.45 * (1 - u);
      if (travel === 1) vinyl.visible = false;
    }
    const watch = vinyl.visible ? smoothstep(travel, 0.08, 0.64) : 0;
    follow += (watch - follow) * (1 - Math.exp(-dt * (watch > follow ? 7 : 3)));
    for (let i = 0; i < 6; i++) camera[i] = lerp(view[i], deckView[i], follow);
  }
  return {
    view: camera,
    update,
    get index() {
      return current;
    },
    flip(dir) {
      if (vinyl.visible) return;
      current = (current + dir + n) % n;
    },
    select() {
      if (vinyl.visible) return;
      sleeves[current].getWorldPosition(start);
      start.z += 0.036;
      start.x += 0.023;
      vinyl.visible = true;
      label.material.map = covers[current];
      travel = 0;
    },
  };
}
