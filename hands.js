import * as T from "./vendor/three.module.js";
import { GLTFLoader } from "./vendor/GLTFLoader.js";
import {
  V,
  group,
  texture,
  mat,
  metal,
  black,
  ink,
  oval,
  cyl,
  box,
  ring,
  pi,
  face,
  flat,
  textMap,
} from "./geometry.js";
const rubber = mat(0x393838, { roughness: 0.67 }),
  skin = mat(0xbd7651, { roughness: 0.72 });
const wrist = V(0.078, -0.087, 0.014);
const sleeve = mat(0x323032, { map: texture("art/denim_fabric.webp", 3, 3) });
export function hand(parent, left) {
  const mount = group(parent),
    hand = group(mount);
  if (left) mount.scale.x = -1;
  const arm = group(hand, ...wrist.toArray());
  arm.rotation.z = 0.58;
  arm.rotation.x = -0.62;
  oval(arm, 0, -0.012, 0, 0.036, 0.049, 0.031, skin);
  cyl(arm, 0, -0.041, 0, 0.036, 0.087, skin, 0.042);
  const cuff = cyl(arm, 0, -0.072, 0, 0.05, 0.068, sleeve, 0.059);
  for (let i = 0; i < 39; i++) {
    let ang = (i / 39) * pi * 2;
    cyl(
      arm,
      0.055 * Math.cos(ang),
      -0.079,
      0.055 * Math.sin(ang),
      0.0025,
      0.048,
      sleeve,
      0.003,
      6,
    );
  }
  for (let i = 0; i < 7; i++)
    oval(
      arm,
      0,
      -0.136 - i * 0.047,
      0,
      0.076 + i * 0.0027,
      0.058,
      0.077 + i * 0.0028,
      sleeve,
    ).rotation.z = 0.37 * Math.sin(i * 3);
  const band = group(arm, 0, -0.028, 0);
  cyl(band, 0, 0, 0, 0.041, 0.015, left ? black : metal);
  if (left) {
    box(band, 0, 0, 0.039, 0.037, 0.032, 0.008, metal, 0.004);
    box(band, 0, 0, 0.044, 0.034, 0.029, 0.004, black, 0.003);
    face(
      band,
      0,
      0,
      0.0461,
      0.029,
      0.017,
      flat(
        0xffffff,
        textMap("10:09", "#8f9e86", "#222", "bold 130px monospace", 500, 238),
      ),
    );
  }
  let joints;
  new GLTFLoader().load("art/right.glb", (file) => {
    const root = file.scene,
      mesh = root.getObjectByProperty("type", "SkinnedMesh");
    mesh.material = skin;
    mesh.frustumCulled = false;
    hand.add(root);
    joints = mesh.skeleton.bones.map((b) => ({
      bone: b,
      start: b.position.clone(),
      rot: b.quaternion.clone(),
    }));
    pose(1, 0);
  });
  const X = V(1, 0, 0),
    Y = V(0, 1, 0),
    Z = V(0, 0, 1);
  const down = V(0.72, -0.536, 0.445).normalize(),
    across = V(-0.17, -0.91, -0.33);
  const normal = V().crossVectors(down, across).normalize();
  const basis = new T.Quaternion().setFromRotationMatrix(
    new T.Matrix4().makeBasis(normal, down, V().crossVectors(normal, down)),
  );
  // XR joints are siblings. Rotate each local segment from rest to the grip,
  // leaving the metacarpals broad and closing the fingertips around the case.
  function pose(grip, press, aim = "") {
    if (!joints) return;
    const palm = [wrist.clone()];
    const coords = (...a) => V(...a).multiplyScalar(0.001);
    const dst = [
      ...palm,
      coords(48, -44, 12),
      coords(37, -17, 26),
      coords(22, 5, 32 - press * 5),
      coords(10, 17, 25 - press * 7),
    ];
    if (!left && press) {
      const i = +aim.slice(3);
      const [x, y] = aim.startsWith("key")
        ? [((i % 3) - 1) * 16, 61 - Math.floor(i / 3) * 14]
        : aim === "power"
          ? [-17, 80]
          : aim === "prev"
            ? [-14, -22]
            : aim === "next"
              ? [14, -22]
              : [1, 17];
      dst[4].lerp(coords(x, y, 22), press);
      dst[3].lerp(coords(x * 0.72 + 16, y * 0.69, 31), press);
      dst[2].lerp(coords(34, y * 0.32 - 8, 26), press);
    }
    if (left) {
      dst[2] = coords(47, -10, 12);
      dst[3] = coords(46, 11, 19);
      dst[4] = coords(42, 24, 16);
    }
    for (let i = 0; i < 4; i++) {
      const s = [0, 1, 2, 3][i],
        v = i === 3 ? 8 : 0,
        y = 2 - i * 20;
      dst.push(
        coords(58, -57 - i * 14, -10 - i * 3),
        coords(15 + v, y, -29 + v * 0.3),
        coords(-27 + v, y + 6, -20 + v * 0.3),
        coords(-38 + v * 0.4, y + 4, -1),
        coords(-32 + v * 0.6, y + 2, 13),
      );
    }
    if (left)
      for (let i = 1; i < dst.length; i++) {
        if (i < 5) dst[i].x += 0.005;
        else {
          dst[i].x -= 0.012;
          dst[i].z -= 0.012;
        }
      }
    const q = new T.Quaternion(),
      a = V(),
      b = V(),
      u = V();
    for (let i = 0; i < joints.length; i++) {
      const { bone, start, rot } = joints[i];
      u.subVectors(start, joints[0].start).applyQuaternion(basis).add(wrist);
      dst[i].lerp(u, 1 - grip);
      bone.position.copy(dst[i]);
      bone.quaternion.copy(basis).multiply(rot);
    }
    for (let i = 1; i < joints.length - 1; i++) {
      if (i % 5 === 4) continue;
      let j = joints[i],
        k = joints[i + 1];
      a.subVectors(k.start, j.start).applyQuaternion(basis).normalize();
      b.subVectors(dst[i + 1], dst[i]).normalize();
      j.bone.quaternion.premultiply(q.setFromUnitVectors(a, b));
    }
  }
  return { mount, pose, arm };
}
export function remote(parent) {
  const body = group(parent, 0, 0, 0, "remote");
  box(body, 0, 0, 0, 0.063, 0.212, 0.026, black, 0.011);
  box(body, 0, 0, 0.01, 0.058, 0.202, 0.01, ink, 0.006);
  const button = (x, y, w, h, m, label, action = "next") => {
    const b = box(body, x, y, 0.017, w, h, 0.007, m, 0.003);
    b.userData.action = action;
    if (label)
      face(
        body,
        x,
        y,
        0.0206,
        w * 0.81,
        h * 0.75,
        flat(
          0xffffff,
          textMap(label, "#242424", "#ddd", "bold 68px Arial", 120, 92),
        ),
      ).userData.action = action;
  };
  const power = cyl(body, -0.017, 0.082, 0.017, 0.0068, 0.006, flat(0xc83123));
  power.rotation.x = pi / 2;
  power.userData.action = "power";
  face(
    body,
    0.009,
    0.082,
    0.0153,
    0.025,
    0.01,
    flat(
      0xffffff,
      textMap("ST   /   TV", "#222", "#ddd", "bold 47px Arial", 220, 76),
    ),
  );
  for (let i = 0; i < 6; i++)
    button(
      ((i % 3) - 1) * 0.016,
      0.061 - Math.floor(i / 3) * 0.014,
      0.013,
      0.01,
      rubber,
      String(i + 1),
      "key" + i,
    );
  ring(body, 0, 0.017, 0.016, 0.017, 0.004, metal);
  button(0, 0.017, 0.019, 0.019, black, "OK", "next");
  button(-0.014, -0.022, 0.015, 0.017, rubber, "–", "prev");
  button(0.014, -0.022, 0.015, 0.017, rubber, "+", "next");
  for (let i = 0; i < 4; i++)
    button(
      (i - 1.5) * 0.012,
      -0.047,
      0.009,
      0.004,
      [0xce2420, 0x599768, 0xe9a636, 0x487db6][i],
      null,
      "key" + (i + 1),
    );
  const h = hand(body, false);
  return { body, ...h };
}
