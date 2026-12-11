import * as T from "./vendor/three.module.js";
import { RoundedBoxGeometry } from "./vendor/RoundedBoxGeometry.js";
import { mergeGeometries } from "./vendor/BufferGeometryUtils.js";
export const V = (...a) => new T.Vector3(...a),
  pi = Math.PI,
  tau = pi * 2;
export function group(p, x = 0, y = 0, z = 0, action) {
  const g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  if (action) g.userData.action = action;
  return g;
}
const loader = new T.TextureLoader();
export function texture(name, rx = 1, ry = 1) {
  const t = loader.load(name);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 6;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}
export function paint(w, h, fn) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  fn(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 6;
  return t;
}
export const mat = (color, props = {}) =>
  new T.MeshStandardMaterial({ color, roughness: 0.7, ...props });
export const flat = (color, map = null) =>
  new T.MeshBasicMaterial({ color, map, toneMapped: false });
const colors = new Map(),
  shapes = new Map();
export function mesh(g, geo, m, x = 0, y = 0, z = 0) {
  if (!m?.isMaterial) {
    if (!colors.has(m)) colors.set(m, mat(m));
    m = colors.get(m);
  }
  const obj = new T.Mesh(geo, m);
  obj.position.set(x, y, z);
  g.add(obj);
  obj.castShadow = obj.receiveShadow = !m.isMeshBasicMaterial;
  return obj;
}
const cube = new T.BoxGeometry();
export function box(g, x, y, z, w, h, d, m, r = 0) {
  let shape = cube;
  if (r) {
    const key = [w, h, d, r].join();
    if (!shapes.has(key))
      shapes.set(key, new RoundedBoxGeometry(w, h, d, 2, r));
    shape = shapes.get(key);
  }
  const o = mesh(g, shape, m, x, y, z);
  if (!r) o.scale.set(w, h, d);
  return o;
}
export function cyl(g, x, y, z, r, h, m, b = r, n = 32) {
  const key = "c" + [r, h, b, n].join();
  if (!shapes.has(key)) shapes.set(key, new T.CylinderGeometry(r, b, h, n));
  return mesh(g, shapes.get(key), m, x, y, z);
}
const sphere = new T.SphereGeometry(1, 26, 16),
  quad = new T.PlaneGeometry();
export function oval(g, x, y, z, w, h, d, m) {
  const o = mesh(g, sphere, m, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
export function face(g, x, y, z, w, h, m, angle = 0) {
  const o = mesh(g, quad, m, x, y, z);
  o.scale.set(w, h, 1);
  o.rotation.x = angle;
  return o;
}
export function pipe(g, points, r, m, steps = 18) {
  return mesh(
    g,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(points.map((a) => V(...a))),
      steps,
      r,
      8,
      false,
    ),
    m,
  );
}
export function ring(g, x, y, z, r, d, m) {
  return mesh(g, new T.TorusGeometry(r, d, 8, 44), m, x, y, z);
}
export const metal = mat(0xcac6bd, { metalness: 0.84, roughness: 0.22 }),
  gold = mat(0xbf803c, { metalness: 0.6, roughness: 0.25 }),
  black = mat(0x141312),
  ink = mat(0x29272a),
  paper = mat(0xf9ecd2);
export const walnut = mat(0xffdec1, {
    map: texture("art/dark_wood.webp"),
    roughness: 0.45,
  }),
  oak = mat(0xc08852, { map: texture("art/american_walnut_veneer.webp") }),
  denim = mat(0x58576c, { map: texture("art/denim_fabric.webp") });
const shadeMap = paint(128, 128, (c) => {
  const grad = c.createRadialGradient(64, 64, 3, 64, 64, 64);
  grad.addColorStop(0, "#140600eb");
  grad.addColorStop(0.53, "#13060077");
  grad.addColorStop(1, "#15070200");
  c.fillStyle = grad;
  c.fillRect(0, 0, 128, 128);
});
export function shade(g, x, y, z, w, d, opacity = 0.9, wall = false) {
  const m = flat(0xffffff, shadeMap);
  m.transparent = true;
  m.depthWrite = false;
  m.opacity = opacity;
  return face(g, x, y + 0.001, z, w, d, m, wall ? 0 : -pi / 2);
}
export function textMap(
  text,
  bg = "#111",
  fg = "#fef1dd",
  font = "bold 64px Arial",
  w = 512,
  h = 110,
) {
  return paint(w, h, (c) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.fillStyle = fg;
    c.font = font;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, w / 2, h * 0.53, w * 0.95);
  });
}
export function disc(g, x, y, z, r, m) {
  const o = mesh(g, new T.CircleGeometry(r, 64), m, x, y, z);
  o.rotation.x = -pi / 2;
  return o;
}
// Combine stationary details by material without losing raycast targets.
export function batch(root) {
  root.updateWorldMatrix(true, true);
  const groups = new Map(),
    inverse = root.matrixWorld.clone().invert();
  function visit(node) {
    if (node.userData.moving || (node !== root && node.userData.action)) {
      if (!node.userData.moving) batch(node);
      return;
    }
    if (node.isMesh && !node.material.transparent) {
      if (!groups.has(node.material)) groups.set(node.material, []);
      groups.get(node.material).push(node);
    }
    node.children.forEach(visit);
  }
  visit(root);
  for (const [m, nodes] of groups) {
    if (nodes.length < 3) continue;
    const geos = nodes.map((n) => {
      const a = n.geometry.index
        ? n.geometry.toNonIndexed()
        : n.geometry.clone();
      a.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, n.matrixWorld));
      n.removeFromParent();
      return a;
    });
    mesh(root, mergeGeometries(geos), m);
    geos.forEach((x) => x.dispose());
  }
}
