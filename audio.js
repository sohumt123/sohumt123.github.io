/*
 * SOHUM / blue-hour radio
 * An original, offline Web Audio sketch. Nothing is fetched and nothing starts
 * until the listener asks for it. The small API is intentionally boring so the
 * page can wire it to any button: Ambience.toggle(), Ambience.play(), stop().
 */
(function () {
  "use strict";

  var audio = null;
  var isPlaying = false;
  var clock = null;
  var transport = 0;
  var scheduled = [];

  var NOTES = {
    C: 261.626,
    Db: 277.183,
    D: 293.665,
    Eb: 311.127,
    E: 329.628,
    F: 349.228,
    Gb: 369.994,
    G: 391.995,
    Ab: 415.305,
    A: 440,
    Bb: 466.164,
    B: 493.883,
  };
  var progression = [
    ["D", "F", "A", "C"],
    ["Bb", "D", "F", "A"],
    ["C", "E", "G", "Bb"],
    ["A", "C", "E", "G"],
  ];

  function note(name, octave) {
    return NOTES[name] * Math.pow(2, octave - 4);
  }

  function makeImpulse(ctx, seconds, decay) {
    var length = Math.floor(ctx.sampleRate * seconds);
    var buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (var channel = 0; channel < 2; channel++) {
      var data = buffer.getChannelData(channel);
      for (var i = 0; i < length; i++) {
        var envelope = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * envelope * 0.38;
      }
    }
    return buffer;
  }

  function makeAudio() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    var ctx = new Ctx();
    var master = ctx.createGain();
    var compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -22;
    compressor.knee.value = 24;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.012;
    compressor.release.value = 0.32;
    master.gain.value = 0.0001;
    master.connect(compressor);
    compressor.connect(ctx.destination);

    var reverb = ctx.createConvolver();
    reverb.buffer = makeImpulse(ctx, 3.8, 2.8);
    var reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.31;
    reverb.connect(reverbGain);
    reverbGain.connect(master);

    var echo = ctx.createDelay(1.5);
    echo.delayTime.value = 0.37;
    var echoGain = ctx.createGain();
    echoGain.gain.value = 0.12;
    echo.connect(echoGain);
    echoGain.connect(master);

    return { ctx: ctx, master: master, reverb: reverb, echo: echo };
  }

  function send(node, t, duration, amount) {
    var wet = audio.ctx.createGain();
    wet.gain.setValueAtTime(amount, t);
    node.connect(wet);
    wet.connect(audio.reverb);
    return wet;
  }

  function pad(chord, t, length) {
    var ctx = audio.ctx;
    chord.forEach(function (name, index) {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      var filter = ctx.createBiquadFilter();
      osc.type = index === 0 ? "triangle" : "sine";
      osc.frequency.value =
        note(name, 4 + (index === 3 ? 1 : 0)) * (index === 1 ? 1.002 : 1);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(850 + index * 140, t);
      filter.frequency.linearRampToValueAtTime(
        1700,
        t + Math.min(2.2, length * 0.55),
      );
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(
        0.032 / (index === 0 ? 1 : 1.6),
        t + 1.05,
      );
      gain.gain.setValueAtTime(
        0.027 / (index === 0 ? 1 : 1.6),
        t + length - 1.2,
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audio.master);
      send(gain, t, length, 0.16);
      osc.start(t);
      osc.stop(t + length + 0.08);
      scheduled.push(osc);
    });
  }

  function bass(freq, t, length) {
    var ctx = audio.ctx;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    var filter = ctx.createBiquadFilter();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);
    filter.type = "lowpass";
    filter.frequency.value = 380;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.07, t + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audio.master);
    osc.start(t);
    osc.stop(t + length + 0.05);
    scheduled.push(osc);
  }

  function click(t, level, tone) {
    var ctx = audio.ctx;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    var filter = ctx.createBiquadFilter();
    osc.type = "square";
    osc.frequency.setValueAtTime(tone, t);
    filter.type = "highpass";
    filter.frequency.value = tone > 3000 ? 2400 : 700;
    gain.gain.setValueAtTime(level, t);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      t + (tone > 3000 ? 0.035 : 0.12),
    );
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audio.master);
    gain.connect(audio.echo);
    osc.start(t);
    osc.stop(t + 0.14);
    scheduled.push(osc);
  }

  function pluck(freq, t, length) {
    var ctx = audio.ctx;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    var filter = ctx.createBiquadFilter();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, t);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2600, t);
    filter.frequency.exponentialRampToValueAtTime(900, t + length);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.026, t + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audio.master);
    send(gain, t, length, 0.34);
    osc.start(t);
    osc.stop(t + length + 0.04);
    scheduled.push(osc);
  }

  function scheduleBar(bar, at) {
    var beat = 0.53; // 113-ish BPM, a little slower than a club track
    var chord = progression[bar % progression.length];
    pad(chord, at, beat * 8.05);
    bass(note(chord[0], 2), at, beat * 1.8);
    bass(note(chord[0], 2), at + beat * 4, beat * 1.8);
    for (var b = 0; b < 8; b++) {
      click(
        at + b * beat,
        b === 0 || b === 4 ? 0.018 : 0.01,
        b === 0 || b === 4 ? 82 : 62,
      );
      if (b % 2 === 1) click(at + b * beat + beat * 0.5, 0.009, 4800);
    }
    // An intentionally sparse, slightly different top-line per bar.
    var melody = [chord[2], chord[3], chord[1], chord[2], chord[0], chord[1]];
    var offsets =
      bar % 2 ? [1.5, 2.25, 3.25, 5.5, 6.25] : [0.75, 2.5, 4.75, 6.0, 7.25];
    offsets.forEach(function (offset, i) {
      pluck(
        note(melody[(i + bar) % melody.length], 5),
        at + beat * offset,
        beat * 0.62,
      );
    });
  }

  function tick() {
    if (!audio || !isPlaying) return;
    var now = audio.ctx.currentTime;
    var ahead = now + 0.08;
    while (transport < ahead) {
      scheduleBar(Math.floor(transport / (0.53 * 8)), transport);
      transport += 0.53 * 8;
    }
  }

  function play() {
    if (isPlaying) return true;
    if (!audio) audio = makeAudio();
    if (!audio) return false;
    isPlaying = true;
    audio.master.gain.cancelScheduledValues(audio.ctx.currentTime);
    audio.master.gain.setValueAtTime(
      Math.max(audio.master.gain.value, 0.0001),
      audio.ctx.currentTime,
    );
    audio.master.gain.exponentialRampToValueAtTime(
      0.22,
      audio.ctx.currentTime + 1.4,
    );
    transport = audio.ctx.currentTime + 0.06;
    audio.ctx.resume();
    tick();
    clock = window.setInterval(tick, 160);
    return true;
  }

  function stop() {
    if (!audio || !isPlaying) {
      isPlaying = false;
      return false;
    }
    var now = audio.ctx.currentTime;
    audio.master.gain.cancelScheduledValues(now);
    audio.master.gain.setValueAtTime(
      Math.max(audio.master.gain.value, 0.0001),
      now,
    );
    audio.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    if (clock) window.clearInterval(clock);
    clock = null;
    isPlaying = false;
    return false;
  }

  window.Ambience = {
    play: play,
    stop: stop,
    toggle: function () {
      return isPlaying ? stop() : play();
    },
  };
  Object.defineProperty(window.Ambience, "playing", {
    get: function () {
      return isPlaying;
    },
  });
})();
