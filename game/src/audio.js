// audio.js — synthesized sound: WebAudio chimes, thumps and an ambient pad.
// No audio files; everything is oscillators and filtered noise.

let ctx = null;
let muted = false;
let padNodes = null;

export function setMuted(m) { muted = m; if (m) stopPad(); }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = 'sine', gain = 0.16, slide = 0, delay = 0 } = {}) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function noise(dur, { gain = 0.2, freq = 900, delay = 0 } = {}) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = freq;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  select: () => tone(880, 0.09, { type: 'triangle', gain: 0.08 }),
  summon: () => { tone(392, 0.22, { type: 'triangle', gain: 0.14 }); tone(587, 0.3, { type: 'triangle', gain: 0.12, delay: 0.07 }); noise(0.18, { gain: 0.05, freq: 2400 }); },
  spell: () => { tone(1175, 0.35, { type: 'sine', gain: 0.12, slide: -500 }); tone(1568, 0.3, { gain: 0.08, delay: 0.08 }); },
  hit: () => { noise(0.16, { gain: 0.22, freq: 700 }); tone(140, 0.18, { type: 'square', gain: 0.07, slide: -60 }); },
  faceHit: () => { noise(0.3, { gain: 0.3, freq: 500 }); tone(98, 0.4, { type: 'square', gain: 0.11, slide: -40 }); },
  death: () => tone(520, 0.45, { type: 'sawtooth', gain: 0.06, slide: -380 }),
  heal: () => { tone(659, 0.25, { gain: 0.1 }); tone(988, 0.35, { gain: 0.1, delay: 0.1 }); },
  shield: () => tone(1568, 0.18, { type: 'triangle', gain: 0.12 }),
  freeze: () => { tone(2093, 0.3, { gain: 0.08, slide: -700 }); noise(0.25, { gain: 0.06, freq: 5200 }); },
  draw: () => noise(0.09, { gain: 0.05, freq: 3200 }),
  turn: () => tone(523, 0.16, { type: 'triangle', gain: 0.1 }),
  resonance: () => [659, 880, 1319].forEach((f, i) => tone(f, 0.4, { type: 'triangle', gain: 0.13, delay: i * 0.09 })),
  rebirth: () => { tone(330, 0.5, { type: 'sine', gain: 0.12, slide: 660 }); },
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.5, { type: 'triangle', gain: 0.14, delay: i * 0.13 })),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.55, { type: 'triangle', gain: 0.12, delay: i * 0.17 })),
};

export function startPad() {
  if (muted || padNodes) return;
  const ac = ensure(); if (!ac) return;
  const g = ac.createGain(); g.gain.value = 0.028; g.connect(ac.destination);
  const oscs = [130.81, 196.0, 261.63, 329.63].map((f, i) => {
    const o = ac.createOscillator();
    o.type = i % 2 ? 'triangle' : 'sine';
    o.frequency.value = f;
    o.detune.value = (i - 1.5) * 4;
    o.connect(g); o.start();
    return o;
  });
  const lfo = ac.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ac.createGain(); lfoGain.gain.value = 0.012;
  lfo.connect(lfoGain).connect(g.gain); lfo.start();
  padNodes = { oscs, lfo, g };
}
function stopPad() {
  if (!padNodes) return;
  padNodes.oscs.forEach((o) => o.stop());
  padNodes.lfo.stop();
  padNodes.g.disconnect();
  padNodes = null;
}
