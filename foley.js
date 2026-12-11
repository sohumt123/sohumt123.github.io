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
  if (id === "paper") {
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
