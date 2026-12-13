// The public Umami website ID belongs here. Dashboard access stays in Umami.
const websiteId = "b67c2ee1-d3ac-4176-8345-013957c8c2e4";
const domain = "sohumt123.github.io";
let queue = null;

export function track(name, data) {
  if (!queue) return;
  if (!window.umami?.track) {
    if (queue.length < 40) queue.push([name, data]);
    return;
  }
  // Analytics must never interrupt playback, navigation or the game.
  try {
    window.umami.track(name, data)?.catch?.(() => {});
  } catch {}
}

function install() {
  queue = [];
  const script = document.createElement("script");
  script.src = "https://cloud.umami.is/script.js";
  script.async = true;
  script.referrerPolicy = "origin";
  Object.assign(script.dataset, {
    websiteId,
    domains: domain,
    excludeSearch: "true",
    excludeHash: "true",
    doNotTrack: "true",
  });
  script.onload = () => {
    if (!window.umami?.track) {
      queue = null;
      return;
    }
    for (const event of queue.splice(0)) track(...event);
  };
  script.onerror = () => {
    queue = null;
  };
  document.head.append(script);

  // On a single-page site, record foreground intervals even without navigation.
  let start = document.hidden ? null : performance.now();
  function endInterval() {
    if (start === null) return;
    const seconds = Math.round((performance.now() - start) / 1000);
    start = null;
    if (seconds > 0) track("room-time", { seconds });
  }
  function visibility() {
    if (document.hidden) endInterval();
    else start ??= performance.now();
  }
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("pagehide", endInterval);
  window.addEventListener("pageshow", visibility);

  // Send only the contact label, never the address or destination URL.
  for (const link of document.querySelectorAll("#bio footer a")) {
    const destination = link.textContent.replace("↗", "").trim();
    const click = () => track("contact-click", { destination });
    link.addEventListener("click", click);
    link.addEventListener("auxclick", (e) => {
      if (e.button === 1) click();
    });
  }
  document
    .getElementById("game")
    .addEventListener("run-start", () => track("game-start"));
}

if (
  websiteId &&
  location.hostname === domain &&
  !navigator.globalPrivacyControl &&
  navigator.doNotTrack !== "1" &&
  window.doNotTrack !== "1"
)
  install();
