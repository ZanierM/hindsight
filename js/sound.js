// A crowd made of noise. It breathes, it swells, it groans.
import { S } from './core.js';
import { audio } from './ui.js';
let n = null;
export function crowdOn(v = 0.5) {
  if (S.mute) return;
  const a = audio();
  if (!a) return;
  crowdOff();
  const L = a.sampleRate * 4,
    b = a.createBuffer(2, L, a.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let p = 0,
      q = 0;
    for (let i = 0; i < L; i++) {
      const w = Math.random() * 2 - 1;
      p = p * 0.985 + w * 0.13;
      q = q * 0.7 + w * 0.3;
      d[i] = p * 0.8 + q * 0.16;
    }
    for (let i = 0; i < 4000; i++) {
      const t = i / 4000;
      d[i] = d[i] * t + d[L - 4000 + i] * (1 - t);
    }
  }
  const s = a.createBufferSource();
  s.buffer = b;
  s.loop = true;
  s.loopEnd = 4 - 4000 / a.sampleRate;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 520;
  f.Q.value = 0.55;
  const h = a.createBiquadFilter();
  h.type = 'peaking';
  h.frequency.value = 1150;
  h.gain.value = 4;
  const g = a.createGain();
  g.gain.value = 0;
  s.connect(f).connect(h).connect(g).connect(a.destination);
  s.start();
  g.gain.linearRampToValueAtTime(0.07 * v + 0.02, a.currentTime + 1.5);
  n = { a, s, f, g, b: 0.07 * v + 0.02 };
}
export function swell(k, t = 2) {
  if (!n) return;
  const { a, g, f, b } = n,
    x = a.currentTime;
  g.gain.cancelScheduledValues(x);
  g.gain.setValueAtTime(g.gain.value, x);
  f.frequency.cancelScheduledValues(x);
  f.frequency.setValueAtTime(f.frequency.value, x);
  if (k === 'goal') {
    g.gain.linearRampToValueAtTime(0.46, x + 0.22);
    g.gain.setValueAtTime(0.46, x + 1.6);
    g.gain.exponentialRampToValueAtTime(b * 1.4, x + 7);
    f.frequency.linearRampToValueAtTime(980, x + 0.25);
    f.frequency.linearRampToValueAtTime(520, x + 6);
  } else if (k === 'groan') {
    g.gain.linearRampToValueAtTime(0.17, x + 0.2);
    g.gain.linearRampToValueAtTime(b * 0.5, x + 2.4);
    f.frequency.linearRampToValueAtTime(300, x + 0.8);
    f.frequency.linearRampToValueAtTime(500, x + 5);
  } else if (k === 'ooh') {
    g.gain.linearRampToValueAtTime(0.25, x + 0.16);
    g.gain.linearRampToValueAtTime(b, x + 1.9);
    f.frequency.linearRampToValueAtTime(760, x + 0.14);
    f.frequency.linearRampToValueAtTime(430, x + 1.1);
    f.frequency.linearRampToValueAtTime(520, x + 2.6);
  } else {
    g.gain.linearRampToValueAtTime(b * (1 + 1.5 * k), x + t);
  }
}
export function crowdOff() {
  if (!n) return;
  const { a, g, s } = n;
  n = null;
  try {
    g.gain.cancelScheduledValues(a.currentTime);
    g.gain.setValueAtTime(g.gain.value, a.currentTime);
    g.gain.linearRampToValueAtTime(0, a.currentTime + 0.8);
    s.stop(a.currentTime + 1);
  } catch {}
}
export function thump(v = 1) {
  if (S.mute) return;
  const a = audio();
  if (!a) return;
  const t = a.currentTime,
    o = a.createOscillator(),
    g = a.createGain();
  o.frequency.setValueAtTime(170, t);
  o.frequency.exponentialRampToValueAtTime(48, t + 0.09);
  g.gain.setValueAtTime(0.32 * v, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + 0.15);
}
