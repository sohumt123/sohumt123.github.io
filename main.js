import { track } from "./analytics.js";
import { cue } from "./foley.js";
import { pov } from "./stage.js";
import * as media from "./media.js";
const $ = (q) => document.querySelector(q);

const page = $("#page"),
  caption = $("#caption"),
  hint = $("#hint"),
  game = $("#game"),
  back = $("#back");
let mode = "",
  piece = 0,
  dish = 0;
const actions = {
  blinds: "Pull the blinds",
  denim: "Sewing corner",
  clock: "Local time",
  ipod: "iPod",
  crate: "Dig through records",
  light: "Switch the lights",
  work: "About Sohum",
  tv: "Lean in",
  coffee: "Make a latte",
  food: "Things to cook",
  photos: "Travel bucket list",
  phone: "Pick up the phone",
  style: "Lookbook",
  stereo: "Stereo",
  vinyl: "Turntable",
  next: "Channel up",
  remote: "Channel up",
  prev: "Channel down",
  power: "Power",
};
function tune(dir) {
  const { station, playingClip } = media.state();
  // During the intro the first channel is queued, not yet playing.
  media.tune(playingClip === -1 && dir > 0 ? 0 : station + dir);
}
function describe(title, detail, url) {
  const source = $("#source");
  const text = [title, detail].filter(Boolean).join(" · ");
  const print = ["food", "photos", "crate"].includes(mode);
  source.classList.toggle("print", print);
  $("#print-title").textContent = print ? title : "";
  $("#print-credit").textContent =
    mode === "food" ? "by " + detail : mode === "crate" ? detail : "";
  $("#what").textContent = text;
  source.hidden = !url;
  if (url) {
    source.href = url;
    source.title = text;
    source.setAttribute("aria-label", "Source for " + text);
  }
}
const { weather, objects, crate } = pov;
function prompt(text) {
  const tip = $("#prompt");
  if (tip.textContent !== text) tip.textContent = text;
  tip.hidden = !text;
}
function update() {
  const { station, side, photo, off } = media.state(),
    song = records[side],
    item = looks[piece],
    food = media.foods[dish],
    ch = media.channels[station];
  objects.update(song, media.play());
  prompt(mode === "coffee" ? pov.coffee.prompt : "");
  $("#inspiration").hidden = !!mode;
  $("#guide").hidden = !!mode;
  back.hidden = !mode;
  back.textContent = mode === "phone" ? "Put down" : "Back";
  caption.hidden =
    !mode || ["phone", "denim", "clock", "blinds", "coffee"].includes(mode);

  if (mode === "tv") {
    const { playingClip } = media.state();
    const highlight = station === 0 && window.falcons[playingClip];
    if (off || playingClip === -1) describe(off ? "TV off" : "Sohum Trivedi");
    else describe(ch.name, highlight?.name, highlight?.url || ch.web);
  }
  if (mode === "photos") {
    const { place, credit, url } = media.photos[photo];
    describe(place, credit, url);
  }
  if (mode === "crate") {
    const lp = records[crate.index];
    describe(lp.title, lp.artist, lp.url);
    prompt("Swipe to dig · Tap the sleeve to play");
  }
  if (mode === "denim") prompt("Tap the swatches for the lookbook");
  if (mode === "clock" && !weather.automatic)
    prompt("Tap the clock for automatic lighting");
  if (mode === "vinyl" || mode === "ipod")
    describe(song.artist, song.title + " · Apple Music", song.url);
  if (mode === "style") describe(item.brand, item.name, item.url);
  if (mode === "food") describe(food.name, food.credit, food.url);
}
// Called only when the visitor opens or changes an item, never on media refresh.
function browse() {
  if (mode === "photos")
    track("travel-view", { place: media.photos[media.state().photo].place });
  if (mode === "food") track("dish-view", { dish: media.foods[dish].name });
  if (mode === "style")
    track("lookbook-view", {
      brand: looks[piece].brand,
      item: looks[piece].name,
    });
  if (mode === "crate")
    track("sleeve-view", {
      title: records[crate.index].title,
      artist: records[crate.index].artist,
    });
}
function leave() {
  if (page.open) {
    page.close();
    return;
  }
  if (!mode) {
    pov.reset();
    return;
  }
  if (mode === "coffee") pov.coffee.leave();
  if (mode === "phone") pov.phone(false);
  else pov.zoom("");
  mode = "";

  update();
}
function sheet(id) {
  track("room-open", { object: id === "bio" ? "About" : "Guide" });
  hint.hidden = true;
  $("#bio").hidden = id !== "bio";
  $("#menu").hidden = id !== "menu";
  page.showModal();
  page.scrollTop = 0;
}
function canonical(id) {
  if (id?.startsWith("ipod")) return "ipod";

  return id;
}
function act(id) {
  if (id?.startsWith("swatch")) {
    piece = Number(id.slice(-1));
    media.spread(piece);
    id = "style";
  }
  id = canonical(id);
  hint.hidden = true;
  if (!id) return;
  if (page.open) page.close();
  if (id === "light") {
    cue(id);
    weather.lamp();
    return update();
  }
  if (id === "rain" || (mode === "blinds" && id === "blinds"))
    return weather.toggle();
  if (id === "work") return sheet("bio");
  if (id === "reset") return pov.reset();
  if (id === "stereo") {
    track("room-open", { object: "Speakers" });
    return media.toggle();
  }
  if (id === "power") {
    track("tv-power", { state: media.state().off ? "on" : "off" });
    media.power();
    return update();
  }
  if (id.startsWith("key")) {
    track("room-open", { object: "Channel shortcut" });
    return media.tune(Number(id.slice(-1)));
  }
  if (["remote", "next", "prev"].includes(id)) {
    const dir = id === "prev" ? -1 : 1;
    if (["coffee", "denim", "clock", "blinds"].includes(mode)) return;
    if (mode === "crate") {
      cue("paper");
      crate.flip(dir);
    } else if (mode === "vinyl" || mode === "ipod")
      media.start(media.state().side + dir);
    else if (mode === "style") {
      piece = media.wrap(piece + dir, looks.length);
      media.spread(piece, dir);
    } else if (mode === "food") {
      dish = media.wrap(dish + dir, media.foods.length);
      media.meal(dish, dir);
    } else if (mode === "photos")
      media.photoChange(media.state().photo + dir, dir);
    else tune(dir);
    browse();
    update();
    return;
  }
  if (mode) {
    leave();
    return;
  }
  if (/^photo[0-3]$/.test(id)) {
    media.photoChange(Number(id.slice(-1)));
    id = "photos";
  } else if (id === "photos") media.photoChange(media.state().photo);
  mode = id;
  track("room-open", { object: actions[mode] || mode });
  browse();
  if (id === "phone") cue(id);

  if (id === "phone") {
    if (media.state().off) media.power();
    pov.phone(true);
  } else {
    if (id === "vinyl" && !media.play()) media.start();
    if (id === "tv" && media.state().off) media.power();
    if (id === "coffee") pov.coffee.enter();
    if (id === "blinds") weather.toggle();
    pov.zoom(id);
  }
  update();
}
window.hint = (id, x, y) => {
  id = canonical(id);
  hint.hidden = !id || !!mode;
  if (hint.hidden) return;
  hint.textContent = id.startsWith("swatch")
    ? looks[+id.slice(-1)].brand
    : id === "blinds" && weather.raining
      ? "Lower the blinds"
      : /^photo[0-3]$/.test(id)
        ? actions.photos + " · " + media.photos[Number(id.slice(-1))].place
        : id.startsWith("key")
          ? media.channels[+id.slice(-1)].name
          : id === "tv" && media.state().off
            ? "Turn on"
            : id === "remote" && media.state().off
              ? "Wake TV"
              : actions[id];
  hint.style.left = Math.min(innerWidth - hint.offsetWidth - 8, x + 14) + "px";
  hint.style.top = Math.max(y - 40, 6) + "px";
};
window.inspectObject = (id) => {
  if (mode === "phone") {
    leave();
    return;
  }
  if (mode === "blinds" && id === "blinds") return weather.toggle();
  if (mode === "clock" && id === "clock") {
    if (!weather.automatic) {
      weather.auto();
      return update();
    }
    return leave();
  }
  if (
    mode === "denim" &&
    (id === "style" || id === "denim" || id.startsWith("swatch"))
  ) {
    if (id.startsWith("swatch")) {
      piece = Number(id.slice(-1));
      media.spread(piece);
    }
    mode = "style";
    browse();
    pov.zoom(mode);
    return update();
  }
  if (mode === "crate") {
    if (id === "crate") {
      crate.select();
      media.start(crate.index);
      return update();
    }
  }
  if (mode === "ipod") {
    if (id === "ipodNext" || id === "ipodPrev")
      return act(id === "ipodNext" ? "next" : "prev");
    if (id === "ipodMenu") return leave();
    if (id === "ipod") return media.toggle();
  }
  if (mode === "vinyl" && id === "vinyl") {
    media.toggle();
    return;
  }
  if (mode === "style" && id === "turnBack") {
    act("prev");
    return;
  }
  if (mode === "style" && id === "style") {
    act("next");
    return;
  }
  if (mode === "food" && id === "food") {
    act("next");
    return;
  }
  if (mode === "coffee") {
    if (!pov.coffee.tap(id)) leave();
    return;
  }
  if (
    (mode === "photos" && id === "photos") ||
    (mode === "tv" && id === "tv")
  ) {
    act("next");
    return;
  }
  leave();
};
Object.assign(window, { act, update, showStep: prompt });
$("#guide").onclick = () => sheet("menu");
$("#about").onclick = () => sheet("bio");
$("#audio").onclick = () => media.toggle();
$("#source").addEventListener("click", () =>
  track("source-click", { section: mode }),
);
$("#close").onclick = back.onclick = leave;
page.onclick = (e) => {
  if (e.target === page) page.close();
};
document
  .querySelectorAll("[data-action]")
  .forEach((b) => (b.onclick = () => act(b.dataset.action)));
function keys(e) {
  if (page.open || e.altKey || e.ctrlKey || e.metaKey) return;
  const key = e.key.toLowerCase();
  if (key === "escape" || (key === "p" && mode === "phone")) {
    leave();
    return;
  }
  if (key === "r" && !e.repeat && mode !== "phone") return act("rain");
  if (key === "m") return media.toggle();
  if (key === "l") return act("light");
  if (key === "p" && !mode) return act("phone");
  if (/^[1-6]$/.test(key)) return media.tune(Number(key) - 1);
  if (mode === "phone") return;
  if (
    (key === " " || key === "Enter") &&
    !["BUTTON", "A"].includes(e.target.tagName) &&
    ["crate", "coffee", "clock", "blinds", "denim", "ipod"].includes(mode)
  ) {
    e.preventDefault();
    if (!e.repeat) window.inspectObject(mode);
    return;
  }
  if (key === " " && e.target.tagName !== "BUTTON") {
    e.preventDefault();
    if (mode === "vinyl") media.toggle();
    else media.pauseTV();
  }
  if (key === "arrowright" || key === "arrowup") act("next");
  if (key === "arrowleft" || key === "arrowdown") act("prev");
}
window.addEventListener("keydown", keys);
game.addEventListener("load", () =>
  game.contentWindow.addEventListener("keydown", keys),
);
update();
