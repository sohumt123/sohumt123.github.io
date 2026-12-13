import { track } from "./analytics.js";
import * as T from "./vendor/three.module.js";
import {
  box,
  cyl,
  flat,
  group,
  gold,
  ink,
  oak,
  oval,
  paint,
  face,
  texture,
  walnut,
  pi,
} from "./geometry.js";
import { cue, street } from "./foley.js";

const { smoothstep, lerp } = T.MathUtils;
const vertexShader = `
  varying vec2 tex;
  void main(){
    tex=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;
// Refract the actual street through still beads and slower, joining rivulets.
const fragmentShader = `
uniform sampler2D city;
uniform float wet,day,time;
varying vec2 tex;
float rand(vec2 p) {
  vec3 a=fract(p.xyx*vec3(.1031,.11369,.13787));
  a+=dot(a,a.yzx+19.19);
  return fract((a.x+a.y)*a.z);
}
vec3 beads(vec2 p) {
  vec2 cell=floor(p);
  float r=rand(cell);
  vec2 d=fract(p)-.22-.55*vec2(r,rand(cell.yx+34.));
  float size=.048+.139*r*r;
  float edge=1.-smoothstep(.66,1.,length(d)/size);
  return vec3(d*edge,edge);
}
vec3 rivulets(vec2 p,float speed) {
  float lane=floor(p.x);
  float k=rand(vec2(lane,4.1));
  p.y+=k*65.;
  float x=fract(p.x)-.23-.55*k+.044*sin(p.y*6.5+k*29.)+.032*sin(p.y*17.);
  float t=time*speed*(.54+.65*k)+k*43.;
  float y=mod(p.y+t-.17*sin(4.8*t),4.)-.33;
  vec2 d=vec2(x,y*.69);
  float radius=.064+.056*k;
  float drop=1.-smoothstep(.45,1.,length(d)/radius);
  float trail=(1.-smoothstep(.0,1.8,y))*smoothstep(-.01,.06,y)*(1.-smoothstep(.012,.039,abs(x)));
  return vec3(drop*d+vec2(x*trail,0.),drop+trail*.4);
}
void main(){
  vec2 uv=tex;
  vec2 p=uv*vec2(1.,1.53);
  vec3 rain=vec3(0.);
  float shine=0.;
  if(wet>.001){
    rain=beads(p*31.)*.56+beads(p*76.)*.26+rivulets(p*13.,1.15)+rivulets(p*21.+8.6,.8);
    uv-=rain.xy*wet*.56;
    shine=wet*(max(0.,-rain.y)*1.95+.035*rain.z);
    vec2 streak=p*vec2(115.,7.);
    streak.x-=streak.y*.55;
    streak.y+=time*4.3;
    shine+=.036*wet*step(.88,rand(floor(streak)))*(1.-smoothstep(.0,.1,abs(fract(streak.x)-.5)))*(1.-fract(streak.y));
  }
  vec3 c=texture2D(city,clamp(uv,.002,.998),wet*.78).rgb;
  float sky=smoothstep(.58,.76,uv.y)*smoothstep(.09,.29,c.b);
  float light=smoothstep(.125,.85,dot(c,vec3(.3,.52,.18)))*(1.-sky);
  vec3 night=c*mix(vec3(.37,.56,.88),vec3(.037,.07,.16),sky)+light*vec3(.8,.44,.12);
  vec3 noon=c*vec3(1.8,1.62,1.34)+vec3(.04,.036,.03);
  vec3 color=mix(night,noon,day)+shine*vec3(.65,.8,1.);
  if(uv.y<.52 && wet>0.){
    // Headlamps grow apart as a car approaches the bottom of the avenue.
    float phase=fract(time*.066);
    vec2 offset=uv-vec2(.511-.17*phase*phase,.5-.47*phase*phase);
    offset.x=abs(offset.x)-.025*phase;
    color+=wet*vec3(1.,.81,.39)*smoothstep(0.,.25,phase)*(1.-smoothstep(.8,1.,phase))*
      (.8*exp(-length(offset)*230.)+.085*exp(-length(offset*vec2(6.,1.))*18.));
  }
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`;

function makeWindow(root) {
  const frame = root.getObjectByName("window");
  const uniforms = {
    city: { value: texture("art/city.jpg") },
    wet: { value: 0 },
    day: { value: 0 },
    time: { value: 0 },
  };
  const glass = face(
    frame,
    0,
    1.89,
    -0.052,
    2.08,
    3.18,
    new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader }),
  );
  glass.castShadow = glass.receiveShadow = false;
  const slats = Array.from({ length: 22 }, () =>
    box(frame, 0, 0, 0.097, 2.1, 0.021, 0.115, oak),
  );
  const strings = [-0.74, 0.74].map((x) =>
    box(frame, x, 0, 0.156, 0.006, 1, 0.006, 0x977049),
  );
  box(frame, 0, 3.44, 0.101, 2.15, 0.08, 0.16, walnut, 0.016);
  const pull = group(frame, 0.356, 3.4, 0.175, "blinds");
  const line = cyl(pull, 0, 0, 0, 0.005, 1, 0xedd0a1);
  const finial = group(pull);
  cyl(finial, 0, 0, 0, 0.02, 0.112, oak, 0.039);
  cyl(finial, 0, 0.054, 0, 0.022, 0.024, gold);
  oval(finial, 0, -0.058, 0, 0.04, 0.02, 0.04, gold);
  return (t, rain, day, open) => {
    uniforms.wet.value = rain;
    uniforms.time.value = t;
    uniforms.day.value = day;
    const raised = smoothstep(open, 0, 1);
    const gap = lerp(0.073, 0.023, raised);
    slats.forEach((slat, i) => {
      slat.position.y = 3.4 - i * gap;
      slat.rotation.x = lerp(0.69, 0.118, raised);
    });
    for (const s of strings) {
      s.scale.y = 21 * gap;
      s.position.y = 3.4 - 10.5 * gap;
    }
    pull.rotation.z = Math.sin(10 * t) * 0.043 * Math.sin(pi * open);
    const length = 1.42 + 0.63 * raised;
    line.position.y = -length / 2;
    line.scale.y = length;
    finial.position.y = -length;
  };
}

function clock(root) {
  const g = group(root, -1.435, 1.102, -0.625, "clock");
  g.rotation.y = 0.12;
  for (const x of [-0.135, 0.135])
    box(g, x, 0.001, 0, 0.034, 0.023, 0.117, ink, 0.005);
  box(g, 0, 0.089, 0, 0.39, 0.161, 0.174, walnut, 0.026);
  box(g, 0, 0.089, 0.082, 0.359, 0.137, 0.019, ink, 0.009);
  const map = paint(880, 304, () => {});
  face(g, 0, 0.09, 0.093, 0.346, 0.12, flat(0xffffff, map));
  const c = map.image.getContext("2d");
  let done = false,
    last = "",
    start = -5;
  return (text, t) => {
    if (text !== last) {
      start = t;
      last = text;
    }
    if (t - start > 0.58 && done) return;
    const flip = smoothstep(t - start, 0, 0.48);
    done = flip === 1;
    c.fillStyle = "#100f0f";
    c.fillRect(0, 0, 880, 304);
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(101 + i * 204 + (i > 1 ? 64 : 0), 152);
      if (i === 3) c.scale(1, Math.abs(Math.cos(pi * flip)));
      c.fillStyle = "#272524";
      c.beginPath();
      c.roundRect(-95, -150, 190, 300, 20);
      c.fill();
      c.fillStyle = "#ffe6be";
      c.font = "bold 288px Arial";
      c.textAlign = "center";
      c.fillText(text[i], 0, 101, 168);
      c.fillStyle = "#0003";
      c.fillRect(-95, 0, 190, 150);
      c.fillStyle = "#090806";
      c.fillRect(-95, -4, 190, 8);
      c.restore();
    }
    c.fillStyle = "#ff773b";
    for (const y of [107, 191]) c.fillRect(427, y, 26, 26);
    map.needsUpdate = true;
  };
}

export function buildWeather(room, scene, gl, sun, fill, phone) {
  const warm = new T.Color(0xffdaa3);
  const renderClock = clock(room.root),
    windowView = makeWindow(room.root);
  let minute,
    stamp,
    hour,
    light,
    manual,
    day,
    raining = false,
    rain = 0,
    open = 0,
    level;
  function lamps() {
    light = manual ?? (raining || hour < 7 || hour >= 17);
  }
  function toggle() {
    raining = !raining;
    track("rain", { state: raining ? "on" : "off" });
    cue("switch");
    street(raining);
    lamps();
  }
  function update(t, dt) {
    const now = new Date();
    if (minute !== Math.floor(+now / 60000)) {
      minute = Math.floor(+now / 60000);
      hour = now.getHours() + now.getMinutes() / 60;
      const hrs = String(now.getHours() % 12 || 12),
        min = String(now.getMinutes()).padStart(2, "0");
      stamp = hrs.padStart(2, "0") + min;
      phone(hrs + ":" + min);
      day = smoothstep(hour, 5.5, 8) * (1 - smoothstep(hour, 16.5, 19.75));
      lamps();
      if (level == null) level = light ? 1 : 0;
      const angle = ((hour - 6) * pi) / 13;
      sun.position.set(
        -4,
        2.1 + day * (1 + 1.75 * Math.sin(angle)),
        0.55 + 3.2 * Math.cos(angle),
      );
      gl.shadowMap.needsUpdate = true;
    }
    renderClock(stamp, t);
    const step = (a, b, s) => a + T.MathUtils.clamp(b - a, -s * dt, s * dt);
    const prev = open;
    open = step(open, +raining, 1.14);
    if (prev !== open && open === +raining) gl.shadowMap.needsUpdate = true;
    rain = step(rain, +raining, 0.72);
    level = step(level, +light, 1.6);
    const daylight = day * (1 - rain * 0.97);
    windowView(t, rain, daylight, open);
    room.light(light, level + (1 - level) * daylight * 0.31);
    sun.color.set(0x94bfff).lerp(warm, daylight);
    sun.intensity = 0.36 + daylight * 1.25 + 0.38 * level;
    fill.intensity = 0.352 + level * 0.37 + daylight * 0.46;
    scene.environmentIntensity = 0.136 + level * 0.101 + daylight * 0.122;
  }
  return {
    toggle,
    update,
    lamp() {
      manual = !light;
      track("lights", { state: manual ? "on" : "off" });
      lamps();
    },
    auto() {
      manual = undefined;
      track("lights", { state: "auto" });
      lamps();
    },
    get raining() {
      return raining;
    },
    get automatic() {
      return manual == null;
    },
  };
}
