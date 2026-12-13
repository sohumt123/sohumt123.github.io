import { track } from "./analytics.js";
import * as T from "./vendor/three.module.js";
import {
  V,
  group,
  box,
  cyl,
  disc,
  pipe,
  ring,
  metal,
  gold,
  black,
  oak,
  paint,
  flat,
  shade,
} from "./geometry.js";
import { cue } from "./foley.js";

export function buildEspresso({ machine, handle, cup, crema, pour }) {
  const { lerp, smoothstep, clamp } = T.MathUtils;
  const coffee = group(machine, 0.397, 0, 0.185);
  box(coffee, 0, 0.013, 0, 0.225, 0.026, 0.211, black, 0.012);
  box(coffee, 0, 0.178, -0.069, 0.091, 0.069, 0.122, metal, 0.008);
  cyl(coffee, 0, 0.145, -0.025, 0.031, 0.049, black, 0.022);
  const grounds = cyl(coffee, 0, 0.092, -0.025, 0.012, 0.079, 0x4a2310);
  grounds.visible = false;
  const puck = disc(handle, 0, 0.021, 0, 0.061, 0x392010);
  puck.visible = false;
  const tamper = group(coffee, 0.184, 0, -0.025);
  cyl(tamper, 0, 0.01, 0, 0.056, 0.019, metal, 0.057);
  cyl(tamper, 0, 0.063, 0, 0.026, 0.095, oak, 0.018);
  cyl(tamper, 0, 0.105, 0, 0.038, 0.027, oak, 0.03);
  cyl(tamper, 0, 0.026, 0, 0.024, 0.015, gold);
  const jug = group(machine, -0.398, 0, 0.079);
  shade(jug, 0, 0.002, 0, 0.283, 0.252);
  cyl(jug, 0, 0.079, 0, 0.061, 0.156, metal, 0.072);
  disc(jug, 0, 0.158, 0, 0.06, 0xfff6dc);
  ring(jug, 0, 0.158, 0, 0.062, 0.003, metal).rotation.x = Math.PI / 2;
  pipe(
    jug,
    [
      [-0.058, 0.123, 0],
      [-0.106, 0.115, 0],
      [-0.11, 0.049, 0],
      [-0.065, 0.032, 0],
    ],
    0.007,
    metal,
  );
  const home = V(0, 0.245, 0.111),
    grind = V(0.397, 0.051, 0.16),
    rest = V(0.184, 0, -0.025);
  box(machine, -0.106, 0.039, 0.287, 0.21, 0.078, 0.135, metal, 0.007);
  const base = V(0, 0.081, 0.116),
    serve = V(-0.106, 0.081, 0.301);
  const foam = paint(512, 512, () => {});
  const surface = disc(cup, 0, 0.096, 0, 0.043, flat(0xffffff, foam));
  const c = foam.image.getContext("2d");
  function fill() {
    const g = c.createRadialGradient(243, 238, 27, 256, 256, 258);
    g.addColorStop(0, "#a75a2b");
    g.addColorStop(0.81, "#b96c35");
    g.addColorStop(0.93, "#d09454");
    g.addColorStop(0.978, "#efc083");
    g.addColorStop(1, "#8b4723");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1650; i++) {
      const r = 253 * (1 - Math.pow(Math.random(), 3) * 0.98),
        a = Math.random() * 6.283;
      c.fillStyle = i % 3 ? "#ffc99769" : "#53291355";
      c.beginPath();
      c.arc(
        256 + Math.sin(a) * r,
        256 + Math.cos(a) * r,
        Math.random() * 2.6,
        0,
        6.283,
      );
      c.fill();
    }
    foam.needsUpdate = true;
  }
  // Keep the freshly poured surface with the cup as it slides off the tray.
  const first = [2.77, 1.473, 0.213, 2.855, 1.117, -0.36];
  const view = first.slice();
  const shot = [2.509, 1.196, 0.038, 2.602, 1.144, -0.395];
  const cupCenter = machine.localToWorld(V(serve.x, serve.y + 0.096, serve.z));
  const drawView = [
    cupCenter.x,
    cupCenter.y + 0.133,
    cupCenter.z + 0.037,
    ...cupCenter.toArray(),
  ];
  let active = false,
    step = 0,
    time = 0,
    previous,
    marks = 0;
  const prompts = [
    "Tap the grinder",
    "Grinding…",
    "Tap to tamp",
    "Tamping…",
    "Tap to pull the shot",
    "Pulling the shot…",
    "Drag in the cup to pour milk",
    "Drag to add milk · Tap the saucer to clear",
  ];
  function change(i) {
    step = i;
    time = 0;
    if (active) window.showStep?.(prompts[i]);
    const stage = { 1: "Grind", 3: "Tamp", 5: "Pull shot", 7: "Latte art" }[i];
    if (active && stage) track("coffee-step", { stage });
  }
  function reset() {
    pour.visible =
      surface.visible =
      puck.visible =
      grounds.visible =
      crema.visible =
        false;
    handle.position.copy(home);
    handle.rotation.y = 0;
    tamper.position.copy(rest);
    cup.position.copy(base);
    marks = 0;
    previous = null;
  }
  reset();
  return {
    view,
    get prompt() {
      return prompts[step];
    },
    enter() {
      reset();
      fill();
      active = true;
      view.splice(0, 6, ...first);
      handle.position.copy(grind);
      handle.rotation.y = -0.39;
      change(0);
    },
    leave() {
      active = false;
      reset();
    },
    tap(id) {
      if (step >= 6) {
        if (id !== "coffee") return false;
        fill();
        marks = 0;
        change(6);
        return true;
      }
      if (step % 2) return true;
      cue(["grind", "tamp", "coffee"][step / 2]);
      change(step + 1);
      return true;
    },
    draw(ray, begin) {
      if (!active || step < 6) return false;
      if (begin) previous = null;
      const hit = ray.intersectObject(surface, false)[0];
      if (!hit) {
        previous = null;
        return false;
      }
      const x = 512 * hit.uv.x,
        y = 512 * (1 - hit.uv.y);
      const d = previous ? Math.hypot(x - previous.x, y - previous.y) : 0;
      c.strokeStyle = "#ffefcf";
      c.lineCap = "round";
      c.lineWidth = clamp(35 - 0.4 * d, 10, 35);
      c.beginPath();
      c.moveTo(previous?.x ?? x - 0.1, previous?.y ?? y);
      c.lineTo(x, y);
      c.stroke();
      foam.needsUpdate = true;
      previous = { x, y };
      if (++marks === 1) change(7);
      return true;
    },
    update(t, dt) {
      if (!active) return;
      time += dt;
      if (step === 1) {
        grounds.visible = time < 1.43;
        grounds.scale.x = grounds.scale.z = 0.78 + 0.22 * Math.sin(time * 98);
        handle.position.x = grind.x + 0.0015 * Math.sin(time * 100);
        puck.visible = true;
        puck.scale.setScalar(smoothstep(time, 0, 1.43));
        if (time >= 1.55) change(2);
      }
      if (step === 3) {
        const m = smoothstep(time, 0, 0.38) - smoothstep(time, 0.92, 1.21);
        // Slide clear of the grinder spout before bringing the tamper down.
        tamper.position.z = rest.z + 0.119 * m;
        tamper.position.x = rest.x * (1 - m);
        tamper.position.y =
          0.16 * (smoothstep(time, 0, 0.21) - smoothstep(time, 1.17, 1.42)) -
          0.087 * (smoothstep(time, 0.36, 0.62) - smoothstep(time, 0.72, 0.97));
        const q = smoothstep(time, 1.19, 2.03);
        handle.position.lerpVectors(grind, home, q);
        handle.position.z +=
          0.119 * smoothstep(time, 0, 0.31) * (1 - q) +
          0.175 * Math.sin(q * Math.PI);
        handle.rotation.y = -0.39 * (1 - q);
        if (time >= 2.05) change(4);
      }
      if (step === 5) {
        const progress = smoothstep(time, 0.46, 3.6);
        pour.visible = time > 0.44 && time < 3.68;
        pour.position.y = 0.192;
        pour.scale.y = 0.34;
        pour.scale.x = pour.scale.z = 0.87 + 0.13 * Math.sin(38 * t);
        surface.visible = true;
        surface.scale.setScalar(progress);
        const q = smoothstep(time, 3.74, 4.68);
        cup.position.lerpVectors(base, serve, q);
        cup.position.y += 0.012 * Math.sin(Math.PI * q);
        if (time > 4.87) change(6);
      }
      const close =
        step >= 6 ? 1 : step === 5 ? smoothstep(time, 3.93, 4.91) : 0;
      const target = step < 4 ? first : shot;
      for (let i = 0; i < 6; i++)
        view[i] = lerp(
          view[i],
          lerp(target[i], drawView[i], close),
          1 - Math.exp(-dt * 9),
        );
    },
  };
}
