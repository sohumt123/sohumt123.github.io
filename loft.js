import * as T from "./vendor/three.module.js";
import {
  V,
  pi,
  tau,
  group,
  texture,
  paint,
  mat,
  flat,
  mesh,
  box,
  cyl,
  oval,
  face,
  pipe,
  ring,
  metal,
  gold,
  black,
  ink,
  paper,
  walnut,
  oak,
  denim,
  shade,
  textMap,
  disc,
  batch,
} from "./geometry.js";
let seed = 144;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const colors = [
  0x9a2715, 0xe4bd7c, 0x2c393b, 0xf1ead7, 0x50352a, 0x474931, 0x222022,
  0x19181d, 0x725648, 0xd68823,
];
const pick = () => colors[Math.floor(rand() * colors.length)];
const print = (map) => mat(0xffffff, { map });
const front = (...args) => {
  let o = cyl(...args);
  o.rotation.x = pi / 2;
  return o;
};
const lamp = flat(0xffdd91),
  led = flat(0xff5028);
function stack(g, x, y, z, n, w) {
  for (let i = 0; i < n; i++) {
    let h = 0.016 + rand() * 0.04,
      d = w * (0.61 + rand() * 0.18);
    let b = group(g, x, y + h / 2, z);
    b.rotation.y = rand() * 0.18 - 0.09;
    const m = pick();
    box(b, 0, 0, 0, w, h, d, m);
    box(b, 0.003, 0, -0.003, w + 0.003, h * 0.76, d - 0.015, paper);
    box(b, -w * 0.29, 0, d * 0.501, w * 0.2, 0.003, 0.001, gold);
    box(b, w * 0.4, 0, d * 0.501, 0.018, h * 0.72, 0.001, paper);
    y += h;
    w *= 0.97;
  }
  return y;
}
function rows(g, x, y, z, w, h = 0.315) {
  let l = x - w / 2;
  while (l < x + w / 2 - 0.01) {
    const d = h * (0.92 + rand() * 0.09),
      a = 0.009 + rand() * 0.016;
    box(
      g,
      l + a / 2,
      y + d / 2,
      z + rand() * 0.018,
      a * 0.94,
      d,
      d,
      pick(),
    ).rotation.z = (0.48 - rand()) * 0.024;
    l += a;
  }
}
function photoTexture(src, w, h) {
  const t = texture(src),
    img = new Image();
  img.onload = () => {
    const ratio = img.width / img.height / (w / h);
    t.repeat.set(Math.min(1, 1 / ratio), Math.min(1, ratio));
    t.offset.set((1 - t.repeat.x) / 2, (1 - t.repeat.y) / 2);
  };
  img.src = src;
  return t;
}
function frame(g, x, y, w, h, img, margin = 0.025) {
  shade(g, x, y, -1.228, w * 1.48, h * 1.5, 0.66, true);
  box(g, x, y, -1.2, w, h, 0.052, black);
  box(g, x, y, -1.171, w - 0.027, h - 0.027, 0.005, paper);
  face(
    g,
    x,
    y,
    -1.166,
    w - margin * 2,
    h - margin * 2,
    print(
      typeof img === "string"
        ? photoTexture(img, w - 2 * margin, h - 2 * margin)
        : img,
    ),
  );
}
function flag(g) {
  const geo = new T.PlaneGeometry(2.15, 1.12, 92, 30),
    p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i);
    p.setY(i, y - 0.085 * (1 - x * x) + 0.012 * Math.cos(x * 17 + y * 3));
    p.setZ(
      i,
      0.02 * Math.sin(x * 23 + y * 2) +
        0.008 * Math.sin(55 * x + 6 * y) +
        0.022 * Math.cos(8 * x - 2 * y),
    );
  }
  geo.computeVertexNormals();
  mesh(
    g,
    geo,
    mat(0xd5aa80, {
      map: texture("art/flag.png"),
      bumpMap: texture("art/denim_fabric.webp", 3, 2),
      bumpScale: 0.022,
    }),
    0,
    2.76,
    -1.155,
  );
  shade(g, 0, 2.32, -1.23, 3.3, 1.45, 0.58, true);
  for (const x of [-1, 1]) front(g, x, 2.23, -1.09, 0.016, 0.01, gold);
}
function rug(g) {
  const map = paint(1024, 768, (c, w, h) => {
    c.fillStyle = "#7d2922";
    c.fillRect(0, 0, w, h);
    const colors = [
      "#dfb179",
      "#232836",
      "#cc7446",
      "#62251e",
      "#f0cea1",
      "#36382e",
    ];
    function motif(x, y, r, i) {
      c.save();
      c.translate(x, y);
      c.rotate(pi / 4);
      c.fillStyle = colors[i % 6];
      c.fillRect(-r / 2, -r / 2, r, r);
      c.fillStyle = colors[(i + 1) % 6];
      c.fillRect(-r * 0.32, -r * 0.32, r * 0.64, r * 0.64);
      c.fillStyle = colors[(i + 4) % 6];
      c.fillRect(-r * 0.14, -r * 0.14, r * 0.28, r * 0.28);
      c.restore();
    }
    for (let x = 0; x < 32; x++)
      for (let y = 0; y < 24; y++) {
        const i = x + y;
        motif(16 + x * 32, 16 + y * 32, i % 2 ? 7 : 13, i % 2 ? 1 : 3);
      }
    for (let i = 0; i < 3; i++) {
      const d = 90 + i * 95;
      motif(512, 384, 360 - i * 64, i + 1);
      for (const a of [-1, 1])
        for (const b of [-1, 1])
          motif(512 + a * d, 384 + b * 50, 40 + i * 32, i);
    }
    for (let [d, t, k] of [
      [6, 10, 1],
      [13, 3, 4],
      [29, 26, 3],
      [45, 4, 0],
      [66, 36, 1],
      [88, 6, 0],
      [100, 6, 5],
    ]) {
      c.strokeStyle = colors[k];
      c.lineWidth = t;
      c.strokeRect(d, d, w - 2 * d, h - 2 * d);
    }
    for (let x = 66; x <= 958; x += 32) {
      motif(x, 66, 18, 2);
      motif(x, h - 66, 18, 2);
    }
    for (let y = 66; y < h - 66; y += 32) {
      motif(66, y, 18, 2);
      motif(w - 66, y, 18, 2);
    }
    for (let i = 0; i < 160000; i++) {
      c.fillStyle = rand() > 0.5 ? "#fbebb32a" : "#05041038";
      c.fillRect(rand() * w, rand() * h, 2, 2);
    }
  });
  face(g, 0, 0.009, 1.48, 4.1, 3.07, print(map), -pi / 2);
}
function architecture(g) {
  const plaster = mat(0xf3d2a7, {
    map: texture("art/grey_plaster_02.webp", 2.1, 1),
  });
  plaster.name = "plaster";
  box(g, 0, 1.8, -1.31, 8.4, 3.6, 0.15, plaster);
  box(g, 4.12, 1.8, 2, 0.14, 3.6, 7, plaster);
  box(g, 0, 3.55, 1.9, 8.4, 0.08, 7, plaster);
  box(
    g,
    0,
    -0.06,
    1.9,
    8.4,
    0.12,
    7,
    mat(0xb89270, { map: texture("art/oak_wood_planks.webp", 3, 2) }),
  );
  box(g, 0, 0.07, -1.21, 8.2, 0.14, 0.1, walnut);
  // Tall corner window and steel casements.
  const win = group(g, -3.35, 0, -0.58, "blinds");
  win.name = "window";
  win.rotation.y = 0.68;
  box(win, 0, 0.2, 0, 2.1, 0.4, 0.14, walnut);
  for (let i = -2; i <= 2; i++)
    box(win, i * 0.51, 1.9, 0, 0.035, 3.23, 0.09, ink);
  for (const y of [0.44, 1.34, 2.38, 3.43])
    box(win, 0, y, 0, 2.09, 0.056, 0.1, ink);
  box(win, 0, 0.42, 0, 2.23, 0.065, 0.4, oak);
  const side = group(g, -4, 1.8, 2);
  box(side, 0, 0, 0, 0.1, 3.6, 5.4, plaster);
  flag(g);
  const gallery = group(g, 0, 0, 0, "photos");
  frame(
    group(gallery, 0, 0, 0, "photo0"),
    -1.81,
    2.12,
    0.85,
    1.1,
    window.roll[0].src,
    0.06,
  );
  frame(
    group(gallery, 0, 0, 0, "photo1"),
    -1.36,
    1.38,
    0.41,
    0.62,
    window.roll[1].src,
  );
  frame(
    group(gallery, 0, 0, 0, "photo2"),
    1.72,
    2.12,
    0.78,
    1.08,
    window.roll[2].src,
    0.06,
  );
  frame(
    group(gallery, 0, 0, 0, "photo3"),
    1.58,
    1.24,
    0.48,
    0.47,
    window.roll[3].src,
  );
  const poster = paint(500, 630, (c) => {
    c.fillStyle = "#cf3c20";
    c.fillRect(0, 0, 500, 630);
    c.fillStyle = "#f8dea3";
    c.font = "italic bold 104px Times";
    c.fillText("Blue Note", 26, 106, 448);
    for (let i = 0; i < 10; i++) {
      c.fillStyle = i % 2 ? "#bd321c" : "#25201a";
      c.beginPath();
      c.arc(250, 341, 217 - 20 * i, 0, tau);
      c.fill();
    }
    c.fillStyle = "#ffedcd";
    c.font = "bold 40px Arial";
    c.fillText("NEW YORK    1957", 38, 608, 418);
  });
  frame(group(gallery, 0, 0, 0, "vinyl"), 2.36, 1.93, 0.41, 0.57, poster);
  rug(g);
}
function speakers(g) {
  for (const x of [-1.435, 1.435]) {
    const sp = group(g, x, 0.04, -0.694, "stereo");
    sp.rotation.y = -x * 0.085;
    shade(sp, 0, -0.033, 0.06, 1.05, 0.95);
    box(sp, 0, 0.52, 0, 0.495, 1.06, 0.44, walnut, 0.016);
    box(sp, 0, 0.526, 0.219, 0.455, 1.008, 0.022, 0x352720);
    for (let [y, r] of [
      [0.29, 0.207],
      [0.691, 0.134],
      [0.916, 0.06],
    ]) {
      front(sp, 0, y, 0.249, r, 0.044, black);
      ring(sp, 0, y, 0.276, r * 0.93, 0.004, metal);
      ring(sp, 0, y, 0.273, r * 0.81, r * 0.08, ink);
      front(sp, 0, y, 0.264, 0.71 * r, 0.03, 0x302c2b);
      oval(sp, 0, y, 0.276, r * 0.36, r * 0.36, r * 0.19, black);
      for (let i = 0; i < 6; i++)
        front(
          sp,
          Math.cos((i * pi) / 3) * r * 0.86,
          y + Math.sin((i * pi) / 3) * r * 0.86,
          0.281,
          0.004,
          0.006,
          metal,
          0.004,
          8,
        );
    }
    box(sp, 0, 0.034, 0.234, 0.09, 0.023, 0.003, gold);
  }
}
function stereo(g) {
  const unit = group(g, 0, 0, -0.69);
  shade(unit, 0, 0.009, 0.02, 3.6, 1.3);
  for (const x of [-0.964, 0.964])
    for (const z of [-0.23, 0.23])
      cyl(unit, x, 0.08, z, 0.04, 0.16, walnut, 0.025);
  box(unit, 0, 0.357, 0, 2.26, 0.43, 0.59, walnut, 0.014);
  box(unit, 0, 0.36, 0.285, 2.17, 0.335, 0.025, black);
  for (const x of [-0.485, 0.485])
    box(unit, x, 0.36, 0.306, 0.034, 0.35, 0.03, walnut);
  for (const x of [-0.763, 0.763]) rows(unit, x, 0.195, 0.164, 0.505);
  const amp = group(unit, 0, 0.353, 0.305, "vinyl");
  box(amp, 0, 0, 0, 0.89, 0.271, 0.04, metal, 0.008);
  box(amp, -0.097, 0.043, 0.022, 0.626, 0.104, 0.01, black);
  for (let i = 0; i < 39; i++)
    box(
      amp,
      -0.387 + i * 0.014,
      0.045,
      0.031,
      0.002,
      i % 5 ? 0.013 : 0.028,
      0.003,
      lamp,
    );
  box(amp, -0.156, 0.046, 0.034, 0.004, 0.07, 0.003, led);
  for (let i = 0; i < 8; i++)
    front(amp, i * 0.078 - 0.374, -0.068, 0.04, 0.026, 0.038, metal);
  front(amp, 0.31, 0.012, 0.045, 0.088, 0.05, ink);
  front(amp, 0.31, 0.012, 0.064, 0.082, 0.062, metal);
  for (const x of [-0.78, 0.78])
    box(unit, x, 0.631, 0.09, 0.056, 0.03, 0.3, black).rotation.x = -0.32;
  const tv = group(unit, 0, 1.28, 0, "tv");
  box(tv, 0, 0, 0, 2.24, 1.302, 0.127, black, 0.034);
  box(tv, 0, 0, 0.062, 2.2, 1.26, 0.018, ink, 0.012);
  box(tv, 0, -0.632, 0.073, 0.031, 0.003, 0.006, led);
  const screen = face(tv, 0, 0.009, 0.073, 2.145, 1.207, flat(0xffffff));
  screen.userData.moving = true;
  speakers(g);
  return screen;
}
function turntable(g) {
  const t = group(g, -2.22, 0, -0.41, "vinyl");
  t.rotation.y = 0.16;
  shade(t, 0, 0.012, 0, 1.7, 1.2);
  box(t, 0, 0.388, 0, 0.94, 0.76, 0.65, walnut, 0.018);
  box(t, 0, 0.36, 0.32, 0.834, 0.586, 0.036, black);
  rows(t, -0.05, 0.081, 0.211, 0.68, 0.45);
  box(t, 0, 0.846, 0, 0.82, 0.119, 0.551, oak, 0.018);
  box(t, 0, 0.911, 0, 0.8, 0.013, 0.54, ink);
  cyl(t, -0.078, 0.93, 0, 0.24, 0.04, metal);
  cyl(t, -0.078, 0.957, 0, 0.239, 0.023, black);
  for (let i = 0; i < 9; i++)
    ring(t, -0.078, 0.971, 0, 0.115 + i * 0.014, 0.0017, ink).rotation.x =
      pi / 2;
  const vinyl = disc(t, -0.078, 0.974, 0, 0.081, flat(0xdb4a29));
  vinyl.userData.moving = true;
  cyl(t, -0.078, 0.98, 0, 0.008, 0.022, metal);
  cyl(t, 0.306, 0.964, -0.171, 0.046, 0.084, metal);
  const needle = group(t, 0.306, 1.01, -0.171);
  needle.userData.moving = true;
  pipe(
    needle,
    [
      [0, 0, 0],
      [0, 0, 0.28],
      [-0.061, -0.006, 0.35],
    ],
    0.009,
    metal,
  );
  box(needle, -0.061, -0.012, 0.35, 0.04, 0.032, 0.059, black).rotation.y =
    -0.63;
  cyl(t, -0.352, 0.932, 0.22, 0.024, 0.02, gold);
  return { vinyl, needle };
}
function lights(g) {
  const globe = group(g, -2.46, 0, -0.92, "light");
  cyl(globe, 0, 0.023, 0, 0.26, 0.045, ink);
  cyl(globe, 0, 0.921, 0, 0.014, 1.82, gold);
  const paper = paint(64, 512, (c, w, h) => {
    for (let y = 0; y < h; y++) {
      const v = Math.sin((pi * y) / h) * 0.3 + 0.68 - (y % 12 < 2 ? 0.095 : 0);
      c.fillStyle = "rgb(" + [255 * v, 212 * v, 149 * v].join(",") + ")";
      c.fillRect(0, y, w, 1);
    }
  });
  const bulb = flat(0xffffff, paper);
  oval(globe, 0, 1.81, 0, 0.391, 0.382, 0.391, bulb);
  const mushroom = group(g, 1.938, 0.917, -0.63, "light");
  cyl(mushroom, 0, 0.085, 0, 0.043, 0.19, 0xcc3812, 0.105);
  const red = flat(0xff591c);
  mesh(
    mushroom,
    new T.SphereGeometry(0.201, 48, 24, 0, tau, 0, pi / 2),
    red,
    0,
    0.194,
    0,
  ).scale.y = 0.76;
  cyl(mushroom, 0, 0.193, 0, 0.199, 0.007, lamp);
  const nodes = [];
  for (const [x, y, z, power, color] of [
    [-2.43, 1.78, -0.64, 6.7, 0xffa351],
    [2.02, 1.135, -0.33, 4.9, 0xff7223],
    [0, 1.25, -0.34, 1.2, 0x87c5ff],
  ]) {
    const l = new T.PointLight(color, power, 4, 2);
    l.position.set(x, y, z);
    g.add(l);
    nodes.push([l, power]);
  }
  return (on, level = on ? 1 : 0) => {
    bulb.color.set(on ? 0xffffff : 0xbcab99);
    red.color.set(on ? 0xff591c : 0xb83f18);
    nodes
      .slice(0, 2)
      .forEach(([l, power]) => (l.intensity = 0.04 + (power - 0.04) * level));
  };
}
function plant(g, x, z, size = 1) {
  const p = group(g, x, 0, z);
  p.scale.setScalar(size);
  shade(p, 0, 0.01, 0, 1.15, 1.15);
  cyl(p, 0, 0.237, 0, 0.215, 0.47, oak, 0.159);
  cyl(p, 0, 0.46, 0, 0.225, 0.043, oak);
  cyl(p, 0, 0.482, 0, 0.206, 0.003, black);
  for (let i = 0; i < 27; i++) {
    const b = group(p);
    b.rotation.y = i * 2.39;
    const a = 0.13 + rand() * 0.36,
      h = 0.8 + rand() * 0.91;
    pipe(
      b,
      [
        [0, 0.34, 0],
        [0.05, h * 0.76, 0],
        [a, h, 0],
      ],
      0.006,
      0x39472a,
      7,
    );
    const leaf = oval(
      b,
      a + 0.072,
      h + 0.024,
      0,
      0.174,
      0.014,
      0.083,
      [0x2d5920, 0x466c2a, 0x496526, 0x265233][i % 4],
    );
    leaf.rotation.z = rand() * 0.96 - 0.52;
    leaf.rotation.x = 0.6;
  }
}
function cafe(g) {
  const counter = group(g, 2.52, 0, -0.58);
  counter.rotation.y = -0.135;
  box(counter, 0, 0.44, 0, 1.6, 0.876, 0.688, oak, 0.016);
  box(counter, 0, 0.886, 0, 1.69, 0.055, 0.739, walnut, 0.015);
  for (let i = 0; i < 43; i++)
    box(counter, i * 0.036 - 0.75, 0.439, 0.354, 0.022, 0.778, 0.019, walnut);
  shade(counter, 0, 0.014, 0, 2.7, 1.41);
  const m = group(counter, 0.101, 0.916, 0.044, "coffee");
  shade(m, 0, 0.001, 0, 0.84, 0.66);
  const enamel = mat(0x7e1d13, { metalness: 0.42, roughness: 0.24 });
  box(m, 0, 0.253, -0.123, 0.481, 0.49, 0.219, enamel, 0.036);
  box(m, 0, 0.04, 0, 0.501, 0.079, 0.437, metal, 0.012);
  box(m, 0, 0.39, 0.023, 0.49, 0.215, 0.432, enamel, 0.029);
  box(m, 0, 0.397, 0.24, 0.433, 0.15, 0.018, metal, 0.007);
  for (const x of [-0.157, 0.157])
    front(m, x, 0.395, 0.27, 0.038, 0.053, black);
  front(m, 0, 0.401, 0.266, 0.048, 0.027, ink);
  front(m, 0, 0.401, 0.284, 0.044, 0.012, paper);
  box(m, 0, 0.408, 0.293, 0.003, 0.042, 0.002, black).rotation.z = 0.6;
  for (let i = -8; i <= 8; i++)
    box(m, i * 0.024, 0.08, 0.107, 0.011, 0.003, 0.208, black);
  cyl(m, 0, 0.272, 0.111, 0.067, 0.084, metal);
  const handle = group(m, 0, 0.245, 0.111);
  handle.userData.moving = true;
  cyl(handle, 0, 0, 0, 0.07, 0.037, metal, 0.058);
  cyl(handle, 0, 0.014, 0, 0.074, 0.012, ink);
  cyl(handle, 0, -0.027, 0, 0.016, 0.023, metal);
  pipe(
    handle,
    [
      [-0.044, 0, 0.03],
      [-0.119, 0, 0.095],
      [-0.195, 0, 0.154],
    ],
    0.012,
    metal,
  );
  pipe(
    handle,
    [
      [-0.123, 0, 0.098],
      [-0.196, 0, 0.155],
      [-0.264, 0, 0.207],
    ],
    0.021,
    black,
  );
  pipe(
    m,
    [
      [0.164, 0.311, 0.152],
      [0.194, 0.186, 0.204],
      [0.206, 0.127, 0.171],
    ],
    0.009,
    metal,
  );
  for (const x of [-0.117, 0, 0.117])
    cyl(m, x, 0.537, -0.04, 0.039, 0.079, paper, 0.049);
  const cup = group(m, 0, 0.081, 0.116);
  cup.userData.moving = true;
  cyl(cup, 0, 0.018, 0, 0.083, 0.014, paper, 0.069);
  cyl(cup, 0, 0.056, 0, 0.048, 0.074, paper, 0.034);
  ring(cup, 0.048, 0.063, 0, 0.021, 0.0065, paper);
  const crema = cyl(cup, 0, 0.094, 0, 0.043, 0.003, 0x4b2010);
  const pour = cyl(m, 0, 0.19, 0.111, 0.003, 0.11, 0x6f2c0d);
  pour.userData.moving = crema.userData.moving = true;
  pour.visible = false;
  cyl(m, 0.397, 0.105, 0, 0.094, 0.21, metal);
  cyl(m, 0.397, 0.212, 0, 0.092, 0.02, black);
  cyl(m, 0.397, 0.275, 0, 0.09, 0.108, 0x41220e, 0.046);
  cyl(m, 0.397, 0.334, 0, 0.098, 0.012, black);
  const rack = group(g, 3.74, 0, -0.56);
  rack.rotation.y = -0.44;
  for (let x of [-0.34, 0.34]) box(rack, x, 1.6, 0, 0.028, 3.2, 0.41, ink);
  for (let i = 0; i < 7; i++) {
    let y = 0.24 + i * 0.44;
    box(rack, 0, y, 0, 0.717, 0.039, 0.43, walnut);
    if (i % 3 === 1) stack(rack, 0, y + 0.02, 0, 7, 0.47);
    else if (i % 3 === 0) rows(rack, 0, y + 0.02, 0, 0.63);
    else {
      cyl(rack, 0, y + 0.173, 0, 0.071, 0.31, oak, 0.133);
      ring(rack, 0.093, y + 0.22, 0, 0.083, 0.018, oak);
    }
  }
  return { machine: m, handle, cup, pour, crema };
}
export const tableHeight = 0.563;
function table(g) {
  const t = group(g, 0, 0, 1.59);
  box(t, 0, 0.511, 0, 1.88, 0.1, 1.016, walnut, 0.041);
  shade(t, 0, 0.014, 0, 2.76, 1.6);
  for (const x of [-0.74, 0.74])
    box(t, x, 0.238, 0, 0.09, 0.46, 0.73, oak, 0.014);
  const books = group(t, -0.67, 0.565, -0.23, "work");
  shade(books, 0, 0, 0, 0.75, 0.58);
  const top = stack(books, 0, 0, 0, 3, 0.395);
  face(
    books,
    0,
    top + 0.002,
    0,
    0.359,
    0.21,
    print(
      textMap(
        "S. TRIVEDI    /    WORK",
        "#f4ead7",
        "#2c2019",
        "bold 34px Courier",
        492,
        320,
      ),
    ),
    -pi / 2,
  );
  const book = group(t, -0.489, 0.569, 0.155, "style");
  book.rotation.y = 0.18;
  shade(book, 0, -0.004, 0, 0.943, 0.511);
  box(book, 0, 0.02, 0, 0.466, 0.043, 0.309, 0x351a15, 0.009);
  box(book, 0, 0.032, 0, 0.449, 0.035, 0.298, paper);
  const pages = face(book, 0, 0.05, 0, 0.455, 0.302, print(null), -pi / 2);
  pages.userData.moving = true;
  const dinner = group(t, 0.316, 0.569, -0.016, "food");
  shade(dinner, 0, 0, 0, 0.595, 0.604);
  ramen(dinner);
  const steam = makeSteam(dinner);
  const cup = group(t, 0.68, 0.565, -0.212, "coffee");
  shade(cup, 0, 0, 0, 0.27, 0.249);
  cyl(cup, 0, 0.066, 0, 0.067, 0.133, 0xbb4b1b, 0.053);
  cyl(cup, 0, 0.133, 0, 0.062, 0.003, 0x351409);
  ring(cup, 0.069, 0.077, 0, 0.038, 0.009, 0xbb4b1b);
  const sleeve = group(t, 0.724, 0.57, 0.155, "vinyl");
  sleeve.rotation.y = -0.22;
  box(sleeve, 0, 0.01, 0, 0.307, 0.022, 0.306, black);
  const record = face(
    sleeve,
    0,
    0.023,
    0,
    0.304,
    0.304,
    print(texture("art/cover0.jpg")),
    -pi / 2,
  );
  record.userData.moving = true;
  return { pages, record, steam };
}
export function buildRoom(scene) {
  const root = group(scene);
  architecture(root);
  sewing(root);
  plant(root, -3.51, 0.32, 1.03);
  plant(root, 3.57, 0.57, 0.83);
  const screen = stereo(root),
    deck = turntable(root),
    machine = cafe(root),
    light = lights(root),
    objects = table(root);
  // The couch stays in place when the viewer leans forward.
  for (const x of [-0.83, 0.83])
    box(root, x, 0.536, 2.979, 0.22, 0.483, 1.435, 0x663524, 0.103);
  box(root, 0, 0.271, 3, 1.59, 0.297, 1.172, 0x56341c, 0.097);
  box(root, 0, 0.858, 3.388, 1.73, 0.947, 0.265, 0x55321b, 0.097);
  batch(root);
  // The casements and blinds cast shadows through the opening in the plaster.
  root.traverse((o) => {
    if (o.material?.name === "plaster") o.castShadow = false;
  });
  return { root, screen, ...deck, ...machine, light, ...objects };
}

// A small workbench by the window, to the left of the couch.
function sewing(g) {
  const bench = group(g, -3.377, 0, 1.89, "denim");
  bench.rotation.y = 1.33;
  box(bench, 0, 0.746, 0, 1.46, 0.073, 0.693, oak, 0.018);
  for (const x of [-0.618, 0.618])
    for (const z of [-0.24, 0.24])
      box(bench, x, 0.369, z, 0.047, 0.735, 0.047, walnut);
  const m = group(bench, -0.021, 0.785, -0.053);
  m.rotation.y = -0.185;
  const enamel = mat(0x25483d, { metalness: 0.49, roughness: 0.27 });
  shade(m, 0, 0.003, 0, 0.94, 0.52);
  box(m, 0, 0.052, 0, 0.59, 0.103, 0.305, enamel, 0.036);
  box(m, -0.113, 0.105, 0, 0.184, 0.004, 0.196, metal);
  box(m, 0.166, 0.222, 0, 0.181, 0.36, 0.179, enamel, 0.033);
  box(m, 0, 0.38, 0, 0.537, 0.133, 0.187, enamel, 0.05);
  box(m, -0.191, 0.317, 0, 0.118, 0.182, 0.163, enamel, 0.034);
  cyl(m, -0.193, 0.204, 0, 0.012, 0.116, metal);
  cyl(m, -0.193, 0.143, 0, 0.002, 0.075, black);
  box(m, -0.19, 0.117, 0, 0.033, 0.01, 0.05, metal);
  box(m, 0, 0.38, 0.096, 0.175, 0.045, 0.003, gold);
  face(
    m,
    0,
    0.38,
    0.098,
    0.17,
    0.04,
    flat(
      0xffffff,
      textMap("S I N G E R", "#bf9144", "#21130c", "bold 67px Georgia"),
    ),
  );
  front(m, 0.163, 0.272, 0.097, 0.043, 0.035, paper);
  cyl(m, 0.28, 0.346, 0, 0.082, 0.047, paper).rotation.z = pi / 2;
  cyl(m, 0.31, 0.346, 0, 0.057, 0.027, metal).rotation.z = pi / 2;
  const spool = (x, y, z, c) => {
    cyl(m, x, y + 0.056, z, 0.029, 0.09, c);
    for (let h of [0.005, 0.104]) cyl(m, x, y + h, z, 0.034, 0.011, paper);
    cyl(m, x, y + 0.056, z, 0.008, 0.128, metal);
  };
  spool(0.126, 0.439, 0, 0xb8281c);
  spool(0.388, 0, 0.155, 0x243454);
  spool(0.468, 0, 0.076, 0xaf4023);
  pipe(
    m,
    [
      [0.113, 0.51, 0.027],
      [-0.185, 0.443, 0.02],
      [-0.198, 0.344, 0.093],
      [-0.195, 0.115, 0.004],
    ],
    0.0015,
    0xac2712,
  );
  const fabric = group(m, -0.337, 0.111, 0.079);
  fabric.rotation.y = 0.26;
  box(fabric, 0, 0, 0, 0.41, 0.013, 0.266, denim, 0.006);
  for (let i = 0; i < 4; i++)
    box(
      bench,
      0.497,
      0.82 + i * 0.068,
      -0.053,
      0.31,
      0.069,
      0.391,
      i % 2 ? paper : denim,
      0.032,
    ).rotation.y = -0.048 * i;
  const board = group(g, -3.905, 1.893, 1.94);
  board.rotation.y = pi / 2;
  box(board, 0, 0, 0, 1.52, 1.16, 0.071, walnut);
  box(
    board,
    0,
    0,
    0.04,
    1.432,
    1.078,
    0.036,
    mat(0xbd9664, { map: texture("art/grey_plaster_02.webp") }),
  );
  for (let i = 0; i < 6; i++) {
    const swatch = group(
      board,
      ((i % 3) - 1) * 0.428,
      0.249 - Math.floor(i / 3) * 0.484,
      0.06,
    );
    swatch.userData.action = "swatch" + i;
    swatch.rotation.z = i % 2 ? 0.064 : -0.083;
    box(swatch, 0, 0, 0, 0.37, 0.426, 0.008, paper);
    face(
      swatch,
      0,
      0.013,
      0.006,
      0.304,
      0.348,
      print(texture(window.looks[i].src)),
    );
    front(swatch, 0, 0.189, 0.015, 0.013, 0.02, 0xa93616);
  }
  board.userData.action = "style";
}
function ramen(g) {
  const glaze = mat(0xfff4db, { roughness: 0.27 });
  const navy = 0x152950;
  cyl(g, 0, 0.016, 0, 0.093, 0.03, glaze);
  cyl(g, 0, 0.074, 0, 0.173, 0.114, glaze, 0.084, 64);
  for (const [h, r] of [
    [0.053, 0.113],
    [0.059, 0.118],
    [0.119, 0.164],
    [0.13, 0.172],
  ])
    ring(g, 0, h, 0, r, 0.0024, navy).rotation.x = pi / 2;
  ring(g, 0, 0.13, 0, 0.173, 0.006, glaze).rotation.x = pi / 2;
  cyl(
    g,
    0,
    0.132,
    0,
    0.166,
    0.007,
    mat(0x9d4616, { roughness: 0.19 }),
    0.165,
    64,
  );
  const noodle = mat(0xffcf72, { roughness: 0.4 });
  for (let i = 0; i < 33; i++) {
    const a = i * 2.39,
      pts = [];
    for (let j = 0; j <= 14; j++) {
      const r =
          0.078 + Math.sin(j * 2 + i) * 0.009 + Math.cos(j * 3 + i * 2) * 0.037,
        theta = a + j * 0.237;
      pts.push([
        0.018 + r * Math.cos(theta),
        0.135 + 0.005 * Math.sin(i + j * 1.33) + 0.004 * Math.cos(i),
        0.013 + r * Math.sin(theta),
      ]);
    }
    pipe(g, pts, 0.0025, noodle, 28);
  }
  for (let i = 0; i < 3; i++) {
    const leaf = box(
      g,
      -0.079 + i * 0.058,
      0.184,
      -0.104,
      0.073,
      0.12,
      0.003,
      0x1f311c,
    );
    leaf.rotation.set(-0.4, -0.2 + i * 0.16, 0.27 - i * 0.3);
  }
  for (let i = 0; i < 3; i++) {
    const chashu = group(g, -0.091 + i * 0.054, 0.157, 0.038 + i * 0.032);
    chashu.rotation.x = 0.24;
    chashu.rotation.z = -0.16;
    cyl(chashu, 0, 0, 0, 0.048, 0.014, 0x78321b);
    cyl(chashu, 0, 0.008, 0, 0.044, 0.004, 0xd28961);
    const fat = [];
    for (let k = 0; k < 46; k++)
      fat.push([
        Math.sin(k * 0.27) * 0.00091 * k,
        0.011,
        Math.cos(k * 0.27) * 0.00091 * k,
      ]);
    pipe(chashu, fat, 0.0034, 0xffcd99, 70);
  }
  for (let i = 0; i < 2; i++) {
    const egg = group(g, 0.101 - i * 0.019, 0.148, 0.014 - i * 0.081);
    egg.rotation.z = 0.21;
    egg.rotation.y = 0.5;
    oval(egg, 0, 0, 0, 0.031, 0.017, 0.043, 0xfffbd6);
    oval(egg, 0, 0.015, 0, 0.02, 0.006, 0.021, 0xff8400);
  }
  for (let i = 0; i < 67; i++) {
    const onion = ring(
      g,
      (rand() - 0.5) * 0.084,
      0.16 + rand() * 0.012,
      (rand() - 0.5) * 0.063 - 0.018,
      0.006,
      0.002,
      i % 2 ? 0x4b8828 : 0x95b746,
    );
    onion.rotation.set(1.34 + rand(), 0.75 * rand(), rand());
  }
  box(g, 0.212, 0.009, -0.052, 0.065, 0.018, 0.028, glaze, 0.006);
  for (let i = 0; i < 2; i++) {
    const chop = cyl(
      g,
      0.216 + i * 0.02,
      0.019,
      0.02,
      0.0058,
      0.33,
      0x673321,
      0.0028,
      10,
    );
    chop.rotation.set(1.615, 0, 0.046);
  }
}

function makeSteam(parent) {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return () => {};
  const mist = paint(96, 96, (c) => {
    const grad = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    grad.addColorStop(0, "#fff5e1");
    grad.addColorStop(0.52, "#fff5e165");
    grad.addColorStop(1, "#fff5e100");
    c.fillStyle = grad;
    c.fillRect(0, 0, 96, 96);
  });
  const wisps = Array.from({ length: 21 }, () => {
    const mote = new T.Sprite(
      new T.SpriteMaterial({ map: mist, transparent: true, depthWrite: false }),
    );
    parent.add(mote);
    return mote;
  });
  return (t) =>
    wisps.forEach((s, i) => {
      const strand = i % 3,
        age = (i / 21 + t * (0.43 + 0.07 * strand)) % 1;
      const x =
        0.037 * (strand - 1) +
        Math.sin(age * 6 + t * 1.67 + (i % 3)) * 0.018 +
        age * 0.013;
      s.position.set(x, 0.174 + age * 0.196, 0.022 * strand - 0.01);
      s.material.opacity = 0.055 * Math.sin(Math.PI * age);
      s.scale.set(0.025 + 0.069 * age, 0.079 + 0.082 * age, 1);
    });
}
