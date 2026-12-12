// Short mechanical sounds, synthesized locally on the first gesture.
let ctx, noise;
function begin() {
  if (!window.AudioContext || !navigator.userActivation?.hasBeenActive)
    return false;
  if (!ctx) {
    ctx = new AudioContext();
    noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") ctx.resume();
  return true;
}
function sound(start, length, f0, f1, volume, attack = 0.003, type = "noise") {
  const t = ctx.currentTime + start;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.00001, t + length);
  gain.connect(ctx.destination);
  const source =
    type === "noise" ? ctx.createBufferSource() : ctx.createOscillator();
  let filter = source;
  if (type === "noise") {
    source.buffer = noise;
    filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.2;
    source.connect(filter);
  } else source.type = type;
  filter.frequency.setValueAtTime(f0, t);
  filter.frequency.exponentialRampToValueAtTime(f1, t + length);
  filter.connect(gain);
  source.start(t);
  source.stop(t + length);
}
export function cue(id) {
  if (!begin()) return;
  if (id === "grind") {
    sound(0, 1.54, 102, 87, 0.028, 0.89, "sawtooth");
    sound(0, 1.56, 1255, 643, 0.13, 1.12);
  } else if (id === "tamp") {
    sound(0.52, 0.25, 287, 101, 0.09, 0.018);
    sound(1.91, 0.23, 750, 340, 0.07, 0.015);
  } else if (id === "paper") {
    sound(0, 0.41, 700, 2600, 0.044, 0.075);
    sound(0.15, 0.34, 2700, 480, 0.046, 0.082);
  } else if (id === "coffee") {
    sound(0.46, 3.58, 91, 79, 0.017, 1.1, "triangle");
    sound(0.61, 3.19, 1480, 2500, 0.039, 1.36);
    for (let i = 0; i < 18; i++)
      sound(0.75 + i * 0.167, 0.143, 610 + i * 19, 1155, 0.007, 0.035, "sine");
  } else if (id === "phone") {
    sound(0.47, 0.21, 845, 217, 0.096);
    sound(0.55, 0.14, 235, 181, 0.034, 0.004, "triangle");
  } else {
    sound(0, 0.039, 1090, 475, 0.095);
    sound(0.074, 0.044, 1640, 1260, 0.067);
  }
}

// Rain on the sill plus the low rumble of tires passing below the window.
let weather;
export function street(open) {
  if (!begin()) return;
  const now = ctx.currentTime;
  if (weather) {
    weather.gain.gain.setTargetAtTime(0, now, 0.22);
    for (const src of weather.sources) src.stop(now + 1.5);
    clearTimeout(weather.timer);
    weather = null;
  }
  if (!open) return;
  const gain = ctx.createGain();
  gain.connect(ctx.destination);
  gain.gain.value = 0;
  gain.gain.setTargetAtTime(1, now, 0.52);
  weather = { gain, sources: [] };
  function layer(freq, rate, level) {
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      volume = ctx.createGain();
    src.buffer = noise;
    src.loop = true;
    src.playbackRate.value = rate;
    filter.type = "lowpass";
    filter.frequency.value = freq;
    volume.gain.value = level;
    src.connect(filter).connect(volume).connect(gain);
    src.start(now, Math.random() * 3);
    weather.sources.push(src);
    return volume.gain;
  }
  layer(3200, 1, 0.038);
  layer(820, 0.73, 0.085);
  layer(130, 0.39, 0.13);
  const tires = layer(490, 0.57, 0);
  function driveBy() {
    const t = ctx.currentTime;
    tires.linearRampToValueAtTime(0.11, t + 1.9);
    tires.exponentialRampToValueAtTime(0.0001, t + 5);
    weather.timer = setTimeout(driveBy, 7000 + Math.random() * 9800);
  }
  driveBy();
}
