// Short, locally synthesised cues. Frequencies are in Hz, times in seconds.
const rate = 24000,
  tau = Math.PI * 2;
function note(samples, start, length, hz, volume, end = hz, harmonic = 0.1) {
  const offset = Math.round(start * rate),
    size = Math.round(length * rate);
  let phase = 0;
  for (let i = 0; i < size && offset + i < samples.length; i++) {
    const u = i / size;
    phase += (tau * (hz + (end - hz) * u)) / rate;
    const gain = volume * Math.min(1, i / 180) * (1 - u) ** 3;
    samples[offset + i] +=
      gain * (Math.sin(phase) + harmonic * Math.sin(2.01 * phase));
  }
}
const cues = {
  sit: [
    [0, 0.22, 235, 0.15, 128],
    [0.06, 0.24, 165, 0.1, 190],
  ],
  sleep: [
    [0, 0.65, 659, 0.11],
    [0.22, 0.72, 523, 0.1],
    [0.46, 1.1, 392, 0.09],
  ],
  switch: [
    [0, 0.05, 250, 0.18, 130],
    [0.03, 0.29, 1047, 0.11],
  ],
  release: [[0, 0.14, 520, 0.15, 285]],
  correct: [
    [0, 0.32, 659, 0.25],
    [0.105, 0.48, 988, 0.22],
  ],
  retry: [
    [0, 0.23, 392, 0.16, 350],
    [0.115, 0.3, 330, 0.13, 294],
  ],
  complete: [
    [0, 0.4, 523, 0.24],
    [0.12, 0.42, 659, 0.24],
    [0.24, 0.5, 784, 0.23],
    [0.42, 0.84, 1047, 0.21],
    [0.42, 0.85, 523, 0.12],
    [0.59, 0.66, 1319, 0.095],
  ],
  fox: [
    [0, 0.13, 610, 0.18, 1120],
    [0.1, 0.22, 840, 0.16, 530],
  ],
  marmot: [
    [0, 0.22, 420, 0.19, 620],
    [0.14, 0.28, 530, 0.17, 740],
  ],
  bat: [
    [0, 0.1, 990, 0.13, 1640],
    [0.09, 0.12, 1240, 0.11, 1840],
    [0.18, 0.16, 1320, 0.09, 1050],
  ],
  eat: [
    [0, 0.1, 240, 0.21, 100, 0.46],
    [0.12, 0.1, 310, 0.19, 140, 0.46],
    [0.24, 0.26, 784, 0.14, 930],
  ],
  bounce: [[0, 0.2, 410, 0.25, 105, 0.24]],
  build: [
    [0, 0.15, 170, 0.36, 85, 0.42],
    [0.13, 0.14, 235, 0.29, 130, 0.42],
    [0.26, 0.15, 290, 0.24, 165, 0.35],
    [0.34, 0.4, 659, 0.16],
    [0.44, 0.55, 988, 0.15],
  ],
  place: [
    [0, 0.145, 215, 0.27, 490],
    [0.06, 0.24, 690, 0.14, 840],
  ],
  enter: [
    [0, 0.16, 157, 0.21, 92, 0.42],
    [0.09, 0.62, 784, 0.16],
    [0.18, 0.68, 1175, 0.12],
  ],
};
export function effectSamples(name) {
  const notes = cues[name];
  const data = new Float32Array(
    Math.ceil(rate * Math.max(...notes.map(([at, d]) => at + d))),
  );
  for (const args of notes) note(data, ...args);
  return data;
}

// One seamless loop per place. The slow swells, leaf rustle and little
// melodic details are generated only if the player enables background sound.
export function natureSamples(place) {
  const length = 24;
  const data = new Float32Array(rate * length);
  let low = 0,
    mid = 0;
  const sea = place === "sea",
    forest = place === "forest",
    caves = place === "caves";
  for (let i = 0; i < data.length; i++) {
    const t = i / data.length;
    const wave =
      0.5 +
      0.5 * Math.sin(tau * t * (sea ? 4 : 2) + 0.55 * Math.sin(tau * t * 3));
    const noise = Math.random() * 2 - 1;
    low += (noise - low) * 0.042;
    mid += (noise - mid) * (forest ? 0.48 : 0.24);
    const wash = sea
      ? low * 0.48 + (mid - low) * (0.04 + 0.14 * wave)
      : forest
        ? mid * 0.085 + low * 0.1
        : caves
          ? low * 0.11
          : low * 0.36;
    data[i] =
      wash *
      (0.44 + 0.56 * wave) *
      Math.min(1, i / 600, (data.length - 1 - i) / 600);
  }
  if (forest) {
    for (const [at, hz] of [
      [0.5, 1620],
      [6.3, 2070],
      [14, 1720],
      [19.4, 1920],
    ]) {
      note(data, at, 0.21, hz, 0.068, hz * 1.52, 0);
      note(data, at + 0.18, 0.25, hz * 1.22, 0.05, hz * 0.84, 0);
    }
  } else if (caves) {
    for (const [at, hz] of [
      [0.4, 750],
      [3, 990],
      [3.4, 875],
      [9, 660],
      [14.5, 895],
      [20, 730],
    ]) {
      note(data, at, 0.16, hz * 0.6, 0.083, hz * 1.6);
      for (let j = 0; j < 3; j++)
        note(data, at + 0.06 + j * 0.19, 0.68, hz, 0.023 / (j + 1));
    }
  } else if (!sea) {
    [880, 1320, 1175, 784, 988].forEach((hz, i) =>
      note(data, [1, 1.4, 8, 15, 16.3][i], 2, hz, 0.026),
    );
  }
  return data;
}

const key = "maths.audio";
function preferences() {
  const defaults = { effects: 55, nature: 0, muted: false };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved) {
      for (const field of ["effects", "nature"]) {
        if (Number.isFinite(saved[field]))
          defaults[field] = Math.min(100, Math.max(0, saved[field]));
      }
      defaults.muted = saved.muted === true;
    }
  } catch {}
  return defaults;
}

export function createSound() {
  const settings = preferences();
  let context,
    fx,
    bg,
    loop,
    place = "sea";
  const cache = new Map();
  function buffer(name, ambient = false) {
    if (!cache.has(name)) {
      const samples = ambient ? natureSamples(name) : effectSamples(name);
      const data = context.createBuffer(1, samples.length, rate);
      data.getChannelData(0).set(samples);
      cache.set(name, data);
    }
    return cache.get(name);
  }
  function update() {
    // Optional audio must never interrupt a save or a screen change.
    try {
      refreshMix();
    } catch {}
  }
  function refreshMix() {
    if (!context) return;
    const now = context.currentTime;
    const quiet = settings.muted || document.hidden;
    fx.gain.setTargetAtTime(quiet ? 0 : settings.effects / 100, now, 0.012);
    bg.gain.setTargetAtTime(quiet ? 0 : settings.nature / 100, now, 0.055);
    const target = !quiet && settings.nature && place;
    if (loop && loop.place !== target) {
      loop.gain.gain.setTargetAtTime(0, now, 0.08);
      loop.source.stop(now + 0.45);
      loop = null;
    }
    if (!target || loop) return;
    const source = context.createBufferSource(),
      gain = context.createGain();
    source.buffer = buffer(target, true);
    source.loop = true;
    source.connect(gain).connect(bg);
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(1, context.currentTime, 0.12);
    source.start();
    loop = { source, gain, place: target };
  }
  // Start or resume only from user input, including a hardware keyboard.
  function unlock() {
    if (
      document.hidden ||
      settings.muted ||
      (!settings.effects && !settings.nature)
    )
      return;
    try {
      if (!context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        context = new Audio();
        fx = context.createGain();
        bg = context.createGain();
        fx.gain.value = settings.effects / 100;
        bg.gain.value = settings.nature / 100;
        fx.connect(context.destination);
        bg.connect(context.destination);
        update();
      }
      if (context.state !== "running") context.resume().catch(() => {});
    } catch {}
  }
  function play(name) {
    if (!context || settings.muted || !settings.effects || document.hidden)
      return;
    try {
      const source = context.createBufferSource();
      source.buffer = buffer(name);
      source.connect(fx);
      source.start();
    } catch {}
  }
  function set(field, value) {
    settings[field] = value;
    try {
      localStorage.setItem(key, JSON.stringify(settings));
    } catch {}
    unlock();
    update();
  }
  function scene(next) {
    if (place === next) return;
    place = next;
    update();
  }
  document.addEventListener("click", unlock, true);
  document.addEventListener("keydown", unlock, true);
  document.addEventListener("visibilitychange", () => {
    if (!context) return;
    update();
    if (document.hidden) context.suspend().catch(() => {});
    else if (!settings.muted) context.resume().catch(() => {});
  });
  return { settings, play, set, scene };
}
