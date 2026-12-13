import { track } from "./analytics.js";
import { cue } from "./foley.js";
import { pov } from "./stage.js";
import { texture, paint, pi } from "./geometry.js";
import * as T from "./vendor/three.module.js";
const { screen, pages, vinyl, record } = pov.room;
const $ = (s) => document.querySelector(s);
export const wrap = (i, len) => (i + len) % len;
const pad = (i) => String(i).padStart(2, "0");
const gifs = (ids) =>
  ids
    .split(" ")
    .map((id) => "https://media.giphy.com/media/" + id + "/giphy.mp4");
export const channels = [
  {
    name: "Atlanta Falcons",
    urls: window.falcons
      .map((clip) => clip.src)
      .concat(
        gifs(
          "3oz8xLUV9Tvud7FWve 8j5E3bLG5K8iRQJPQ7 1nQbiL884nGSElFNIB l3vR4075rSU66UHPq xZchggBlA6qeS1hSQb 3oz8xsZsq1VbTg6whO",
        ),
      ),
    web: "https://www.atlantafalcons.com/video/top-10-plays-of-2024-highlights",
  },
  {
    name: "Breaking Bad",
    urls: gifs(
      "3gvOGxUoOXfZHHxqTI PwLYfy05MBVVm VSGo8jRxzsmQw NcToAw9vkn8go QVgU7wEY0RlV6 eKl8sgKzJIzklQjtGv kbCOCUKMuwe9fM8bBL",
    ),
    web: "https://www.amc.com/shows/breaking-bad",
  },
  {
    name: "Attack on Titan",
    urls: window.anime.aot,
    web: window.anime.sources.aot,
  },
  {
    name: "Hunter × Hunter",
    urls: window.anime.hxh,
    web: window.anime.sources.hxh1999,
  },
  {
    name: "The Bear",
    urls: gifs(
      "7b7QO6NM7zi8NKLJIY PPVW16h1Ck7gwXItbf EG4rzVkuc42WpD69ZV z6TvaLvwVfMIhmVKLE 0yfqTgulyAxxjqdXlI OjRcmE7oPsHsUKlw1S PQclFngUADH8ByQHer",
    ),
    web: "https://www.youtube.com/watch?v=1ABxxKbqXhc",
  },
  { name: "Stereo", urls: [] },
];
const image = (src) => {
  const a = new Image();
  a.src = src;
  return a;
};
export const foods = [
  {
    name: "Red snapper ceviche",
    id: "snapper",
    credit: "@jerrycooked",
    url: "https://www.tiktok.com/@jerrycooked/video/7657717577010924830",
  },
  {
    name: "Aloo tikki chaat",
    id: "chaat",
    credit: "@stephhh_lau",
    url: "https://www.tiktok.com/@stephhh_lau/video/7690322143871126814",
    positionY: 0.3,
  },
  {
    name: "Miso cod",
    id: "cod",
    credit: "@mile_pupovac",
    url: "https://www.tiktok.com/@mile_pupovac/video/7674698750119382304",
  },
  {
    name: "Gochujang butter steak",
    id: "gochujang",
    credit: "@goosetheory05",
    url: "https://www.tiktok.com/@goosetheory05/video/7654517248710692117",
    positionY: 0.31,
  },
  {
    name: "Pork loin & sweet peppers",
    id: "pork",
    credit: "@twonenn",
    url: "https://www.tiktok.com/@twonenn/video/7676326869708410126",
  },
  {
    name: "Entrecôte au vin rouge",
    id: "entrecote",
    credit: "@nathanael.berhanu",
    url: "https://www.tiktok.com/@nathanael.berhanu/video/7673496898019331350",
  },
  {
    name: "Cherry & almond pavlova",
    id: "pavlova",
    credit: "@dinnerbyben",
    url: "https://www.tiktok.com/@dinnerbyben/video/7652276900756311318",
  },
];
export const photos = window.roll;

const covers = records.map((_, i) => image("art/cover" + i + ".jpg"));
const mats = records.map((_, i) => texture("art/cover" + i + ".jpg"));
const surface = paint(960, 540, () => {});
surface.minFilter = T.LinearFilter;
surface.generateMipmaps = false;
screen.material.map = surface;
screen.material.needsUpdate = true;
const c = surface.image.getContext("2d");
let playingClip = 0,
  station = 0,
  live,
  buffer,
  lost = 0,
  tuned = -5,
  last = -1,
  off = true,
  photo = 0,
  side = 8,
  paused = false;
const audio = new Audio();
audio.volume = 0.47;
export const state = () => ({
  station,
  side,
  live,
  photo,
  off,
  paused,
  playingClip,
});
export const play = () => !audio.paused || Ambience.playing;
let rendered = -1;
export function musicUI() {
  const song = records[side];
  window.spinning = play();
  $("#audio").setAttribute("aria-label", play() ? "Pause music" : "Play music");
  $("#audio").classList.toggle("on", play());
  $("#now").textContent = play()
    ? song.artist + " · " + song.title.split(" (")[0]
    : "";
  if (Ambience.playing)
    $("#now").textContent = "Blue hour · Offline instrumental";
  record.material.map = mats[side];
  vinyl.material.map = mats[side];
  vinyl.material.color.set(0xffffff);
  if (rendered !== side) vinyl.material.needsUpdate = true;
  rendered = side;
  window.update?.();
}
let pendingRecord;
export function start(i = side, automatic = false) {
  Ambience.stop();
  side = wrap(i, records.length);
  const song = records[side];
  if (audio.src !== song.preview || audio.paused || audio.ended) {
    pendingRecord = { song, automatic };
  }
  if (audio.src !== song.preview) audio.src = song.preview;
  audio.play().catch((e) => {
    if (audio.error && e.name !== "AbortError") {
      Ambience.play();
      musicUI();
    }
  });
  musicUI();
}
export function toggle() {
  if (play()) {
    audio.pause();
    Ambience.stop();
    musicUI();
  } else start();
}
audio.onended = () => start(side + 1, true);
audio.onpause = musicUI;
audio.onplaying = () => {
  musicUI();
  if (!pendingRecord || audio.currentSrc !== pendingRecord.song.preview) return;
  const { song, automatic } = pendingRecord;
  pendingRecord = null;
  if (!document.hidden)
    track("record-play", {
      artist: song.artist,
      title: song.title,
      source: automatic ? "Autoplay" : "Selected",
    });
};
let channelReported = false;
function watched() {
  if (channelReported || document.hidden) return;
  channelReported = true;
  track("channel-watch", { channel: channels[station].name });
}
function makeClip(src) {
  const v = document.createElement("video");
  v.crossOrigin = "anonymous";
  v.playsInline = true;
  v.muted = true;
  v.preload = "auto";
  v.src = src;
  return v;
}
function clear() {
  for (const v of [live, buffer])
    if (v) {
      v.onended = v.onerror = v.onplaying = null;
      v.pause();
      v.removeAttribute("src");
      v.load();
      v.remove();
    }
  live = buffer = null;
}
// The intro leads into the Falcons on every power-on.
const identStill = image("art/sohum-trivedi.png");
function roll(i) {
  const list = channels[station].urls;
  const opening = i === -1;
  const v = buffer || makeClip(opening ? "art/sohum-trivedi.mp4" : list[i]);
  live = v;
  buffer = null;
  playingClip = i;
  window.update?.();
  v.onplaying = () => {
    if (!opening && v === live) watched();
    lost = 0;
    if (list.length && !buffer) buffer = makeClip(list[(i + 1) % list.length]);
  };
  function advance() {
    if (v !== live) return;
    if (list.length) roll((i + 1) % list.length);
    else {
      clear();
      playingClip = 0;
      window.update?.();
    }
  }
  v.onerror = () => {
    if (v !== live) return;
    if (opening || ++lost < list.length) advance();
    else clear();
  };
  v.onended = advance;
  if (v.error) v.onerror();
  else
    v.play().catch(() => {
      if (v === live && opening && !paused) advance();
    });
}
export function tune(i) {
  cue("remote");
  const waking = off;
  channelReported = false;
  clear();
  off = false;
  station = waking ? 0 : wrap(i, channels.length);
  paused = false;
  lost = 0;
  tuned = performance.now() / 1000;
  pov.press();
  playingClip = 0;
  if (waking) roll(-1);
  else if (channels[station].urls.length) roll(0);
  if (station === 5) {
    watched();
    if (!play()) start();
  }
  window.update?.();
}
export function power() {
  if (off) tune(station);
  else {
    cue("remote");
    clear();
    off = true;
    pov.press();
  }
}
export function pauseTV() {
  if (off) {
    tune(station);
    return;
  }
  if (!live) {
    if (station === 5) toggle();
    else tune(station);
    return;
  }
  if (live.paused) {
    live.play().catch(() => {});
    paused = false;
  } else {
    live.pause();
    paused = true;
  }
}
// Use the source pixels directly. Cropping changes UVs, never the image resolution.
function printTexture(img) {
  const map = new T.Texture(img);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}
export function photoChange(i, dir = 0) {
  photo = wrap(i, photos.length);
  const id = photo;
  const img = image(photos[id].src);
  img.onload = () => {
    if (id !== photo) return;
    pov.picture(printTexture(img), img.width / img.height, dir);
    if (dir) cue("paper");
  };
}
function drawFill(s, w, h) {
  const a = s.videoWidth || s.naturalWidth,
    b = s.videoHeight || s.naturalHeight;
  if (!a || !b) return;
  const r = Math.max(w / a, h / b);
  c.drawImage(s, (w - a * r) * 0.5, (h - b * r) * 0.5, a * r, b * r);
}
function type(s, x, y, font, align = "left", color = "#fff9e4", mw = 920) {
  c.textAlign = align;
  c.font = font;
  c.fillStyle = color;
  c.fillText(s, x, y, mw);
}
const reduce = matchMedia("(prefers-reduced-motion:reduce)");
function standby(t) {
  const glow = reduce.matches
    ? 0.58
    : 0.5 + 0.23 * Math.sin(t * 2.6) + 0.06 * Math.sin(t * 8);
  const glass = c.createLinearGradient(70, 0, 590, 520);
  glass.addColorStop(0, "#2d2827");
  glass.addColorStop(0.45, "#141317");
  glass.addColorStop(1, "#1a191c");
  c.fillStyle = glass;
  c.fillRect(0, 0, 960, 540);
  c.save();
  c.transform(1, -0.12, -0.42, 1, 25, 0);
  c.fillStyle = "#deb78709";
  for (let j = 0; j < 15; j++) c.fillRect(0, 20 + j * 16, 345, 8);
  c.restore();
  const reflection = c.createRadialGradient(896, 414, 0, 896, 414, 188);
  reflection.addColorStop(0, "#fb7b3725");
  reflection.addColorStop(1, "#ff731000");
  c.fillStyle = reflection;
  c.fillRect(0, 0, 960, 540);
  c.save();
  c.translate(480, 270);
  c.shadowBlur = 24;
  c.shadowColor = "#fff2d9";
  c.lineCap = "round";
  c.lineWidth = 6;
  c.strokeStyle = "rgba(255,244,223," + glow + ")";
  c.beginPath();
  c.arc(0, 0, 34, -1.02, Math.PI + 1.02);
  c.stroke();
  c.beginPath();
  c.moveTo(0, -39);
  c.lineTo(0, -6);
  c.stroke();
  c.restore();
  if (!reduce.matches) {
    const y = (t * 177) % 944;
    c.fillStyle = "rgba(178,201,224,.037)";
    c.fillRect(0, y, 960, 2);
    if (t % 5.6 < 0.26) {
      c.fillStyle = "rgba(178,201,224,.042)";
      for (let i = 0; i < 245; i++)
        c.fillRect(
          Math.random() * 960,
          y + Math.random() * 41,
          Math.random() * 120,
          1,
        );
    }
  }
}
window.animateMedia = (t) => {
  if (t - last < 1 / (live ? 30 : 16)) return;
  last = t;
  if (off) {
    standby(t);
    surface.needsUpdate = true;
    return;
  } else if (playingClip === -1) {
    const frame = live?.readyState >= 2 && !reduce.matches ? live : identStill;
    c.fillStyle = "#fff";
    c.fillRect(0, 0, 960, 540);
    if (frame.videoWidth || frame.naturalWidth)
      c.drawImage(frame, 0, 47, 960, 446);
    surface.needsUpdate = true;
    return;
  } else if (station === 5) {
    c.fillStyle = "#341807";
    c.fillRect(0, 0, 960, 540);
    if (covers[side].naturalWidth) c.drawImage(covers[side], 55, 90, 380, 380);
    type(
      records[side].artist,
      488,
      212,
      "bold italic 72px Times New Roman",
      "left",
      "#ffe7cb",
      438,
    );
    type(
      records[side].title.split(" (")[0],
      490,
      288,
      "40px Arial",
      "left",
      "#fff8de",
      420,
    );
    type(play() ? "▶ PLAYING" : "Ⅱ PAUSED", 490, 416, "bold 26px Courier New");
    for (let i = 0; i < 22; i++)
      c.fillRect(
        490 + i * 17,
        364,
        10,
        play() ? -10 - 32 * Math.abs(Math.sin(t * 4 + i * 0.57)) : -3,
      );
  } else {
    if (live?.readyState >= 2) drawFill(live, 960, 540);
    else {
      c.fillStyle = "#101726";
      c.fillRect(0, 0, 960, 540);
      type(
        !live ? "NO SIGNAL" : channels[station].name,
        480,
        257,
        "bold 41px Courier New",
        "center",
      );
    }
    if (paused) type("Ⅱ", 900, 500, "bold 30px Arial", "right");
  }
  if (
    t - tuned < 0.13 &&
    !matchMedia("(prefers-reduced-motion:reduce)").matches
  ) {
    for (let i = 0; i < 430; i++) {
      c.fillStyle = "rgba(216,217,209," + Math.random() * 0.48 + ")";
      c.fillRect(
        Math.random() * 960,
        Math.random() * 540,
        Math.random() * 565,
        Math.random() * 5,
      );
    }
  }
  c.fillStyle = "rgba(8,10,20,.155)";
  for (let i = 0; i < 540; i += 5) c.fillRect(0, i, 960, 1);
  surface.needsUpdate = true;
};
let lastMeal;
export function meal(i, dir = 0) {
  lastMeal = i;
  const { id, positionY = 0.5 } = foods[i];
  const img = image("food/" + id + ".jpg");
  img.onload = () => {
    if (i !== lastMeal) return;
    const ratio = 0.82;
    const map = printTexture(img);
    map.repeat.y = img.width / img.height / ratio;
    map.offset.y = (1 - map.repeat.y) * (1 - positionY);
    if (dir) cue("paper");
    pov.print(map, ratio, dir);
  };
}
let turn, requested;
export function spread(index, direction) {
  requested = index;
  const item = window.looks[index];
  const img = image(item.src);
  img.onload = () => {
    if (index !== requested) return;
    const map = paint(1560, 1053, (c) => {
      c.scale(1.3, 1.3);
      const title = item.brand;
      const ink = "#201e19",
        red = "#ca351d";
      const shirt = /jacket|shirt|flannel|button/i.test(item.name);
      const crop = /poolhouse-(tokyo|indigo|newport)/.test(item.src);
      const [x, y, w, h] = crop ? [0.16, 0.165, 0.68, 0.652] : [0, 0, 1, 1];
      const W = img.width,
        H = img.height;
      c.fillStyle = "#fffaf1";
      c.fillRect(0, 0, 1200, 810);
      c.save();
      c.beginPath();
      c.rect(0, 0, 600, 810);
      c.clip();
      const u = shirt ? 0.5 : 0.404,
        v = shirt ? 0.342 : 0.29;
      const width = Math.min(w * W * 0.306, h * H * 0.291);
      c.fillStyle = "#453b31";
      c.fillRect(0, 0, 600, 810);
      c.drawImage(
        img,
        u * W - width / 2,
        v * H - width * 0.675,
        width,
        width * 1.35,
        0,
        0,
        600,
        810,
      );
      const vignette = c.createLinearGradient(0, 0, 0, 810);
      vignette.addColorStop(0, "#08071386");
      vignette.addColorStop(0.34, "#18131f0a");
      vignette.addColorStop(1, "#100709c9");
      c.fillStyle = vignette;
      c.fillRect(0, 0, 600, 810);
      c.fillStyle = "#fff9df";
      c.font = "bold 24px Courier New";
      c.fillText("Nº " + pad(index + 1) + " / " + pad(looks.length), 34, 54);
      c.textAlign = "right";
      c.fillText(shirt ? "TOPS" : "DENIM", 563, 54);
      c.textAlign = "left";
      const titleLines =
        title === "The Hidden Rivet"
          ? ["The Hidden", "Rivet"]
          : title === "Pool House New York"
            ? ["Pool House", "New York"]
            : [title];
      c.font = "italic bold 145px Times New Roman";
      c.letterSpacing = "-7px";
      titleLines.forEach((line, i) =>
        c.fillText(line, 29, 696 - (titleLines.length - 1 - i) * 101, 536),
      );
      c.letterSpacing = "0px";
      c.font = "600 37px Caveat";
      c.fillText(item.detail || item.name, 36, 758, 508);
      c.restore();
      const f = Math.min(537 / (w * W), 577 / (h * H)) * (crop ? 1.09 : 1);
      c.save();
      c.translate(901, 386);
      c.rotate(index % 2 === 0 ? 0.048 : -0.046);
      c.globalCompositeOperation = "multiply";
      c.drawImage(
        img,
        x * W,
        y * H,
        w * W,
        h * H,
        (-w * W * f) / 2,
        (-h * H * f) / 2,
        w * W * f,
        h * H * f,
      );
      c.restore();
      c.font = "bold 22px Courier New";
      c.fillStyle = ink;
      c.fillText("IN ROTATION", 637, 51);
      c.font = "bold 26px Arial";
      c.textAlign = "center";
      c.fillText(item.name, 905, 757, 510);
      c.strokeStyle = red;
      c.lineWidth = 4;
      c.save();
      c.translate(1112, 71);
      c.rotate(-0.15);
      c.beginPath();
      c.ellipse(0, 0, 61, 41, 0, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.ellipse(1, -2, 64, 37, -0.1, 0.5, 5.8);
      c.stroke();
      c.font = "bold 55px Caveat";
      c.fillStyle = red;
      c.fillText(pad(index + 1), 0, 15);
      c.restore();
      const seam = c.createLinearGradient(542, 0, 677, 0);
      for (const [p, a] of [
        [0, 0],
        [0.36, 0.1],
        [0.43, 0.32],
        [0.48, 0.19],
        [0.66, 0.05],
        [1, 0],
      ])
        seam.addColorStop(p, "rgba(33,23,13," + a + ")");
      c.fillStyle = seam;
      c.fillRect(540, 0, 140, 810);
    });
    if (turn) turn();
    const old = pages.material.map;
    pages.material.map = map;
    pages.material.needsUpdate = true;
    if (!old || !direction) {
      old?.dispose();
      return;
    }
    cue("paper");
    // The facing sides of the leaf carry the old and new print.
    const hinge = new T.Group();
    pages.parent.add(hinge);
    hinge.position.copy(pages.position);
    hinge.position.y += 0.001;
    hinge.rotation.copy(pages.rotation);
    const pivot = new T.Group();
    hinge.add(pivot);
    const sides = [];
    for (const side of [1, -1]) {
      const tex = (side === 1 ? old : map).clone();
      tex.repeat.x = 0.5;
      tex.offset.x = side * direction > 0 ? 0.5 : 0;
      tex.needsUpdate = true;
      const sheet = new T.Mesh(
        new T.PlaneGeometry(0.2275, 0.302, 28, 1),
        new T.MeshStandardMaterial({ map: tex }),
      );
      sheet.position.x = direction * 0.11375;
      if (side < 0) sheet.rotation.y = Math.PI;
      pivot.add(sheet);
      sides.push(sheet);
    }
    let id;
    const start = performance.now();
    function frame(now) {
      const t = Math.min((now - start) / 510, 1);
      pivot.rotation.y = -direction * pi * t * t * (3 - 2 * t);
      for (const s of sides) {
        const a = s.geometry.attributes.position;
        for (let i = 0; i < a.count; i++)
          a.setZ(
            i,
            Math.cos((pi * a.getX(i)) / 0.2275) *
              0.023 *
              Math.sin(t * pi) *
              (s.rotation.y ? -1 : 1),
          );
        a.needsUpdate = true;
        s.geometry.computeVertexNormals();
      }
      if (t < 1) id = requestAnimationFrame(frame);
      else turn();
    }
    turn = () => {
      cancelAnimationFrame(id);
      hinge.removeFromParent();
      sides.forEach((s) => {
        s.material.map.dispose();
        s.material.dispose();
        s.geometry.dispose();
      });
      old.dispose();
      turn = null;
    };
    id = requestAnimationFrame(frame);
  };
}
meal(0);
if (window.looks?.length) {
  spread(0);
  document.fonts.load("600 37px Caveat").then(() => {
    if (requested === 0) spread(0);
  });
}
musicUI();
