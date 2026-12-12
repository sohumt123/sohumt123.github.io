import * as T from "./vendor/three.module.js";
import {
  pi,
  tau,
  group,
  paint,
  mat,
  flat,
  mesh,
  box,
  cyl,
  oval,
  face,
  pipe,
  metal,
  gold,
  ink,
  paper,
  walnut,
  oak,
  shade,
  batch,
  disc,
} from "./geometry.js";

function pennant(root) {
  const flag = group(root, 2.77, 2.535, -1.19, "key0");
  flag.rotation.z = -0.076;
  const print = paint(960, 330, (c) => {
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(960, 165);
    c.lineTo(0, 330);
    c.closePath();
    c.clip();
    c.fillStyle = "#b71720";
    c.fillRect(0, 0, 960, 330);
    c.strokeStyle = "#efce99";
    c.lineWidth = 25;
    c.stroke();
    c.fillStyle = "#251c1b";
    c.fillRect(0, 0, 48, 330);
    c.fillStyle = "#fff1c7";
    c.font = "bold 48px Georgia";
    c.fillText("A T L A N T A", 74, 109, 325);
    c.font = "italic 1000 110px Arial";
    c.strokeStyle = "#211815";
    c.lineWidth = 13;
    c.strokeText("FALCONS", 66, 222, 495);
    c.fillText("FALCONS", 66, 217, 495);
    for (let i = 0; i < 20000; i++) {
      c.fillStyle = i % 2 ? "#eee5b821" : "#190d0d29";
      c.fillRect(Math.random() * 960, Math.random() * 330, 2, 1);
    }
  });
  face(
    flag,
    0,
    0,
    0,
    1.29,
    0.455,
    mat(0xfffbf1, { map: print, alphaTest: 0.45 }),
  );
  for (const y of [-0.18, 0.18])
    oval(flag, -0.61, y, 0.009, 0.014, 0.014, 0.009, gold);
}

// Each leg follows the same fabric path over the back rail and onto the seat.
function denimChair(root) {
  const chair = group(root, -2.58, 0, 1.53, "denim");
  chair.rotation.y = 0.98;
  shade(chair, 0, 0.008, 0, 1.05, 0.97);
  box(chair, 0, 0.47, 0, 0.611, 0.088, 0.555, oak, 0.04);
  for (const sign of [-1, 1]) {
    for (const z of [-0.21, 0.21]) {
      const leg = cyl(chair, sign * 0.25, 0.22, z, 0.035, 0.46, walnut, 0.024);
      leg.rotation.z = sign * 0.12;
      leg.rotation.x = -z * 0.52;
    }
    cyl(chair, sign * 0.25, 0.788, -0.207, 0.031, 0.83, walnut, 0.029);
  }
  box(chair, 0, 1.123, -0.207, 0.621, 0.169, 0.075, oak, 0.044);
  box(chair, 0, 0.802, -0.207, 0.548, 0.066, 0.034, walnut, 0.01);
  const denim = paint(768, 1560, (c, w, h) => {
    c.fillStyle = "#253f63";
    c.fillRect(0, 0, w, h);
    for (let i = -h; i < w; i += 4) {
      c.beginPath();
      c.strokeStyle = i % 8 ? "#81acd95c" : "#0a183e55";
      c.lineWidth = 1.6;
      c.moveTo(i, 0);
      c.lineTo(i + h, h);
      c.stroke();
    }
    function line(points, col = "#e7a754", width = 3, dashes = [7, 4]) {
      c.setLineDash(dashes);
      c.strokeStyle = col;
      c.lineWidth = width;
      c.beginPath();
      points.forEach(([x, y]) => c.lineTo(x, y));
      c.stroke();
    }
    c.fillStyle = "#132941";
    c.fillRect(0, 0, w, 88);
    for (const y of [7, 79, 91, 153, 161])
      line([
        [0, y],
        [w / 2, y * 1.32],
        [w, y],
      ]);
    for (const x of [5, 13, 376, 388, 755, 763])
      line([
        [x, 0],
        [x, h],
      ]);
    for (const x of [59, 449]) {
      c.fillStyle = "#243655";
      c.fillRect(x, 253, 262, 223);
      for (const a of [0, 8])
        line([
          [x + a, 253],
          [x + a, 469 - a],
          [x + 131, 516 - a],
          [x + 262 - a, 469 - a],
          [x + 262 - a, 253],
          [x + a, 253],
        ]);
      line([
        [x, 275],
        [x + 262, 275],
      ]);
      line(
        [
          [x, 349],
          [x + 131, 380],
          [x + 262, 349],
        ],
        "#f6c864",
        6,
      );
    }
    c.fillStyle = "#ce2a21";
    c.fillRect(708, 283, 24, 44);
    c.fillStyle = "#cb864e";
    c.fillRect(505, 17, 189, 105);
    c.fillStyle = "#50280f";
    c.font = "bold 31px Georgia";
    c.fillText("岡山  •  14oz", 518, 78, 160);
    for (const x of [40, 363, 701]) {
      c.fillStyle = "#253d59";
      c.fillRect(x, 0, 32, 135);
      line([
        [x + 5, 0],
        [x + 5, 135],
      ]);
    }
    c.fillStyle = "#718299";
    c.fillRect(0, h - 115, w, 115);
    for (const x of [20, w - 20]) {
      c.fillStyle = "#f7eddd";
      c.fillRect(x - 10, h - 115, 20, 115);
      c.fillStyle = "#cf2424";
      c.fillRect(x - 3, h - 115, 6, 115);
    }
    line([
      [0, h - 111],
      [w, h - 111],
    ]);
    line([
      [0, h - 11],
      [w, h - 11],
    ]);
  });
  const cloth = mat(0xffffff, { map: denim, side: T.DoubleSide });
  const path = new T.CatmullRomCurve3(
    [
      [0.951, -0.288],
      [1.18, -0.273],
      [1.233, -0.216],
      [1.198, -0.125],
      [1.03, -0.08],
      [0.61, 0.015],
      [0.567, 0.096],
      [0.57, 0.237],
      [0.54, 0.312],
      [0.383, 0.334],
    ].map(([y, z]) => new T.Vector3(0, y, z)),
  );
  for (const side of [-1, 1]) {
    const geo = new T.PlaneGeometry(1, 1, 22, 80);
    const { position, uv } = geo.attributes;
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i),
        v = 1 - uv.getY(i),
        split = T.MathUtils.smoothstep(v, 0.49, 0.98);
      const point = path.getPointAt(v);
      const x = (side * 0.5 + u - 0.5) * 0.47 * 0.5;
      const ridge = Math.sin(28 * x + v * 4) + 0.55 * Math.sin(71 * x - v * 8);
      position.setXYZ(
        i,
        x * (1 - 0.16 * split) + side * split * 0.036 + 0.018 * Math.sin(v * 6),
        point.y + 0.012 * ridge + 0.028 * split * side,
        point.z + 0.015 * ridge + 0.012 * Math.sin(v * 25),
      );
      uv.setX(i, (side === 1 ? 0.5 : 0) + u * 0.5);
    }
    geo.computeVertexNormals();
    mesh(chair, geo, cloth);
  }
  const scraps = group(root, -3.27, 0.797, 2.39, "denim");
  for (let i = 0; i < 4; i++) {
    box(
      scraps,
      0,
      i * 0.013,
      0,
      0.203,
      0.012,
      0.195,
      [0x922e22, 0x243557, 0x808080, 0xab5023][i],
      0.004,
    ).rotation.y = 0.44 * i;
  }
}

function keepsakes(root) {
  const table = group(root, -0.155, 0.566, 1.506, "ipod");
  table.rotation.y = -0.16;
  shade(table, 0, 0, 0, 0.245, 0.311);
  const ipod = group(table, 0, 0.014, 0);
  ipod.rotation.x = -pi / 2;
  box(ipod, 0, 0, 0, 0.126, 0.209, 0.022, metal, 0.011);
  box(ipod, 0, 0, 0.008, 0.124, 0.206, 0.012, 0xfff9ed, 0.006);
  box(ipod, 0, 0.048, 0.014, 0.107, 0.084, 0.003, ink, 0.001);
  const lcd = paint(480, 360, () => {});
  face(ipod, 0, 0.048, 0.016, 0.101, 0.076, flat(0xffffff, lcd));
  const wheel = paint(512, 512, (c) => {
    c.fillStyle = "#cdcac6";
    c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#575455";
    c.font = "bold 46px Arial";
    c.textAlign = "center";
    c.fillText("MENU", 256, 83);
    c.fillText("▶ Ⅱ", 256, 462);
    for (let s of [-1, 1]) {
      c.save();
      c.translate(256, 256);
      c.scale(s, 1);
      for (let x of [151, 178]) {
        c.beginPath();
        c.moveTo(x, -20);
        c.lineTo(x + 27, 0);
        c.lineTo(x, 20);
        c.fill();
      }
      c.fillRect(204, -20, 7, 40);
      c.restore();
    }
  });
  const controls = disc(ipod, 0, -0.045, 0.0146, 0.048, flat(0xffffff, wheel));
  controls.rotation.x = 0;
  cyl(ipod, 0, -0.045, 0.015, 0.018, 0.004, paper).rotation.x = pi / 2;
  for (let i = 0; i < 3; i++) {
    const book = group(
      table,
      -0.16 + 0.03 * i,
      0.008 + i * 0.014,
      -0.14 + i * 0.007,
    );
    book.rotation.y = -0.45 + i * 0.57;
    box(book, 0, 0, 0, 0.079, 0.015, 0.102, paper, 0.003);
    const cover = paint(260, 340, (c, w, h) => {
      c.fillStyle = ["#99332a", "#122f54", "#efe4c8"][i];
      c.fillRect(0, 0, w, h);
      c.fillStyle = i === 2 ? "#bf241a" : "#ffe09a";
      c.textAlign = "center";
      c.font = "bold 60px serif";
      c.fillText(["東京", "銀座", "純喫茶"][i], 130, 81);
      c.beginPath();
      c.arc(130, 177, 61, 0, tau);
      c.fill();
      c.font = "bold 25px Georgia";
      c.fillText("K I S S A", 130, 283);
      c.fillStyle = "#38231d";
      c.fillRect(0, 307, w, 30);
    });
    face(book, 0, 0.0077, 0, 0.078, 0.101, flat(0xffffff, cover), -pi / 2);
  }
  const football = group(root, -1.525, 0.148, 0.858, "key0");
  shade(football, 0, -0.141, 0, 0.79, 0.47);
  const ball = group(football);
  ball.rotation.set(-0.57, 0.49, -0.15);
  const hide = paint(512, 256, (c, w, h) => {
    c.fillStyle = "#70331e";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 12000; i++) {
      c.fillStyle = i % 2 ? "#dda07566" : "#2c1d1199";
      c.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    for (let x of [0, 128, 256, 384]) {
      c.fillStyle = "#31170f";
      c.fillRect(x, 0, 2, h);
    }
    for (let y of [61, 181]) {
      c.fillStyle = "#eedfc0";
      c.fillRect(0, y, w, 13);
    }
  });
  oval(
    ball,
    0,
    0,
    0,
    0.145,
    0.241,
    0.145,
    mat(0xffffff, { map: hide }),
  ).rotation.z = pi / 2;
  pipe(
    ball,
    [
      [-0.095, 0, 0.135],
      [0, 0, 0.147],
      [0.095, 0, 0.135],
    ],
    0.005,
    paper,
  );
  for (let i = -3; i <= 3; i++)
    box(
      ball,
      i * 0.025,
      0,
      0.149 - i * i * 0.0009,
      0.009,
      0.048,
      0.006,
      paper,
      0.003,
    );
  return { lcd, controls };
}

function popeye(root) {
  const mags = group(root, -0.853, 0.563, 1.769, "style");
  shade(mags, 0, 0, 0, 0.315, 0.408);
  for (let i = 0; i < 4; i++) {
    const issue = group(mags, 0, 0.005 + 0.011 * i, 0);
    issue.rotation.y = -0.099 + 0.033 * i;
    box(issue, 0, 0, 0, 0.201, 0.01, 0.273, paper, 0.002);
    box(
      issue,
      0,
      0.005,
      0,
      0.204,
      0.002,
      0.274,
      [0x862f23, 0x276358, 0xf4b83a, 0x8dc4e0][i],
    );
    box(
      issue,
      -0.101,
      0,
      0,
      0.005,
      0.011,
      0.274,
      [0x862f23, 0x276358, 0xf4b83a, 0x8dc4e0][i],
    );
  }
  const cover = paint(396, 536, (c) => {
    c.fillStyle = "#a9cfd6";
    c.fillRect(0, 0, 396, 536);
    c.fillStyle = "#1d2930";
    c.font = "bold 20px Georgia";
    c.fillText("Magazine for City Boys", 18, 31);
    c.font = "1000 110px Arial";
    c.fillText("POPEYE", 11, 131, 376);
    c.fillStyle = "#bf3421";
    c.beginPath();
    c.arc(255, 293, 101, 0, tau);
    c.fill();
    for (let i = 0; i < 4; i++) {
      c.fillStyle = ["#417588", "#fff6df", "#2c5365", "#122932"][i];
      c.beginPath();
      c.moveTo(0, 540);
      for (let x = 0; x < 410; x += 4)
        c.lineTo(x, 320 + i * 46 + 27 * Math.cos(x * 0.019 + i));
      c.lineTo(400, 540);
      c.fill();
    }
    c.fillStyle = "#fff7e5";
    c.font = "italic bold 51px Georgia";
    c.fillText("Summer trip", 19, 498, 360);
  });
  face(mags, 0, 0.0443, 0, 0.204, 0.274, flat(0xffffff, cover), -pi / 2);
}

export function details(room) {
  const root = group(room.root);
  denimChair(root);
  pennant(root);
  popeye(root);
  const { lcd, controls } = keepsakes(root);
  controls.userData.moving = true;
  batch(root);
  let last;
  return {
    controls,
    ipodView: [-0.145, 0.854, 1.576, -0.155, 0.582, 1.494],
    denimView: [-1.14, 1.5, 2.68, -3.03, 1.135, 1.61],
    update(song, playing) {
      const id = records.indexOf(song);
      if (last === id + ":" + playing) return;
      last = id + ":" + playing;
      const c = lcd.image.getContext("2d");
      c.fillStyle = "#d3dfd1";
      c.fillRect(0, 0, 480, 360);
      c.fillStyle = "#25313a";
      c.font = "bold 34px Arial";
      c.textAlign = "center";
      c.fillText("Now Playing", 240, 45);
      c.fillText(playing ? "▶" : "Ⅱ", 40, 44);
      c.fillRect(397, 20, 51, 23);
      c.fillRect(448, 26, 5, 11);
      c.fillRect(0, 58, 480, 3);
      c.font = "28px Arial";
      c.fillText(id + 1 + " of " + records.length, 240, 104);
      c.font = "bold 43px Arial";
      c.fillText(song.title, 240, 180, 441);
      c.font = "35px Arial";
      c.fillText(song.artist, 240, 232, 444);
      c.strokeStyle = "#25313a";
      c.lineWidth = 4;
      c.strokeRect(36, 280, 408, 26);
      c.fillRect(39, 283, (402 * (id + 1)) / records.length, 20);
      lcd.needsUpdate = true;
    },
  };
}
