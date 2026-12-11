/*
 * Motion references for the room's anime reel.
 *
 * GIPHY's media host serves these as short MP4 loops. Keep the source URL
 * next to the clip ID so the reel can credit the page that supplied it.
 * The media host is anonymous-CORS friendly for a muted <video> or WebGL
 * VideoTexture in current browsers.
 */
const giphy = (id) => `https://media.giphy.com/media/${id}/giphy.mp4`;

window.anime = {
  aot: [
    giphy("RjzB3e2voU7iE"),
    giphy("hFjJh67sGixO4qXTH3"),
    giphy("A8sLH7FL2tLms86GZT"),
    giphy("LonVvLNgQEziyptKCO"),
    giphy("dZM79MRKyHygw97Lmc"),
    giphy("zgZueUdg4XpfK13DfU"),
  ],
  hxh: [
    // Explicitly tagged "1999 / Yorknew City / Chrollo" on GIPHY.
    giphy("LeBQJd3mYYRdZoOYa3"),
    // Chrollo and the city skyline. The upload does not specify a year.
    giphy("L0Qul7Flbejb5y5k3s"),
    giphy("Ci4vIzBJxofxI8xbgh"),
  ],
  sources: {
    aot: "https://giphy.com/gifs/funimation-attack-on-titan-eren-mikasa-RjzB3e2voU7iE",
    hxh1999:
      "https://giphy.com/gifs/zoldyck-hunter-x-1999-yorknew-city-LeBQJd3mYYRdZoOYa3",
    hxh: "https://giphy.com/gifs/hxh-chrollo-lucilfer-Ci4vIzBJxofxI8xbgh",
  },
};
