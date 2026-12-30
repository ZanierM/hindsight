// The bits every screen shares: drawing, tapping, sliding paper, shirts on demand.
import { S, C, POS, PNAME, name, last, short, age, money, fitNow, clamp, hash, fmt, yrsLeft } from './core.js';
import { shirt, load, kitOf, hex, lum, contrast, numberInk, rgb } from './shirt.js';
import { guess, pots, know } from './game.js';
import { suits } from './core.js';
import * as Z from './season.js';
import { crestPack } from './home.js';
import { fit } from './fit.js';
export const $ = (q, e = document) => e.querySelector(q),
  $$ = (q, e = document) => [...e.querySelectorAll(q)];
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const act = {},
  still = matchMedia('(prefers-reduced-motion:reduce)').matches,
  wait = ms => new Promise(r => setTimeout(r, ms));
document.addEventListener('click', e => {
  const t = e.target.closest('[data-a]');
  if (!t || t.disabled) return;
  const [k, ...a] = t.dataset.a.split(':');
  act[k]?.(...a, t, e);
});
export const page = () => $('#page');
/* side by side, each page scrolls by itself */
const panes = () => [page(), ...$$('.pane', page())];
export function paint(html, keep) {
  const p = page(),
    y = panes().map(e => e.scrollTop);
  p.innerHTML = html;
  panes().forEach((e, k) => {
    e.scrollTop = keep ? y[k] || 0 : 0;
  });
  dress(p);
}
export const toTop = () => panes().forEach(e => (e.scrollTop = 0));
/* ---- shirts are drawn when they come into view */
let io = null;
export function dress(root) {
  io ||= new IntersectionObserver(
    es => {
      for (const e of es)
        if (e.isIntersecting) {
          io.unobserve(e.target);
          hang(e.target);
        }
    },
    { rootMargin: '300px' }
  );
  for (const c of $$('canvas[data-k]', root)) io.observe(c);
}
export function hang(c) {
  const [kit, nm, no, w, v] = c.dataset.k.split('|');
  load()
    .then(() => {
      const s = shirt(kit, nm, no, +w, +v);
      c.width = s.width;
      c.height = s.height;
      c.getContext('2d').drawImage(s, 0, 0);
    })
    .catch(() => {});
}
export const kitFor = (i, c = S.G.P.club[i]) => {
  const k = c >= 0 ? C(c).kit : 'p e w k k';
  return S.G.P.p1[i] === 0 ? keeper(k) : k;
};
export const keeper = k => {
  const a = kitOf(k).a,
    o = ['g', 'o', 'k', 'Y', 'A'].map(c => [c, contrast(a, c)]).sort((x, y) => y[1] - x[1])[0][0];
  return o === 'k' ? 'p k k k k' : `p ${o} k ${o} ${o}`;
};
export const cloth = (i, w = 240, v = 0, c) =>
  `<canvas data-k="${esc([kitFor(i, c), last(i), S.G.P.no[i], w, v].join('|'))}" width="${w}" height="${Math.round((w * 0.82) / 0.66)}" aria-hidden="true"></canvas>`;
export const blank = (kit, w = 160, v = 0) =>
  `<canvas data-k="${esc([kit, '', '', w, v].join('|'))}" width="${w}" height="${Math.round((w * 0.82) / 0.66)}" aria-hidden="true"></canvas>`;
// Historic scenarios reuse team numbers. Names and codes stay with the actual club.
// Older career summaries only contain a short name, so skip ambiguous matches.
const badges = new Map(), shorts = new Map();
let loading;
export function loadCrests() {
  return loading ||= crestPack().then(pack => {
    for (const [key, [shortName, data]] of Object.entries(pack)) {
      badges.set(key, data);
      shorts.set(shortName, shorts.has(shortName) ? null : key);
    }
  }).catch(() => { loading = null; });
}
function crest(c, cls, size, style = '') {
  const key = c.n && c.k ? c.n + '|' + c.k : shorts.get(c.s);
  let src = badges.get(key);
  if (!src) return '';
  if (!src.startsWith('blob:')) {
    const bytes = Uint8Array.from(atob(src), x => x.charCodeAt(0));
    src = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }));
    badges.set(key, src);
  }
  const dimension = size ? `width:${size}px;height:${size}px;flex:none;` : '';
  return `<img class="crest ${cls}" style="${dimension}${style}object-fit:contain;vertical-align:middle;pointer-events:none" alt="" src="${src}">`;
}
export const clubMark = (c, size) => crest(c, '', size) || blank(c.kit, size * 3);
export const scoreMark = c => crest(c, 'kit s', 21, 'background:white;border-radius:4px;padding:1px;margin:0 3px;');
/* ---- a little shirt for tables */
const mk = new Map();
export function mini(team, cls = '') {
  const image = crest(team, 'kit ' + cls);
  if (image) return image;
  const kit = team.kit;
  const id = kit + cls;
  if (mk.has(id)) return mk.get(id);
  const k = kitOf(kit),
    a = hex(k.a),
    b = hex(k.b),
    body = 'M8 3l2.2 1.6h3.6L16 3l5 3.2-2.2 4.4-2.3-1V21h-9V9.600l-2.300 1L3 6.200z',
    c = `c${mk.size}`;
  let p = `<rect width="24" height="24" fill="${a}"/>`;
  const r = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${b}"/>`;
  p +=
    {
      s: r(8.6, 0, 2, 24) + r(13.4, 0, 2, 24) + r(4, 0, 2, 24) + r(18, 0, 2, 24),
      h: r(0, 6.5, 24, 3) + r(0, 12.5, 24, 3) + r(0, 18.5, 24, 3),
      v: r(12, 0, 12, 24),
      q: r(12, 0, 12, 12) + r(0, 12, 12, 12),
      b: r(0, 9, 24, 4),
      z: r(9.4, 0, 5.2, 24),
      c: `<path d="M0 0h7.500v11H0zM16.500 0H24v11h-7.500z" fill="${b}"/>`,
      l: `<path d="M7 2l3 0 8 17-1 3z" fill="${b}"/>`,
      d: `<path d="M0 0h22L4 24H0z" fill="${b}"/>`
    }[k.p] || '';
  const s = `<svg class="kit ${cls}" viewBox="0 0 24 24" aria-hidden="true"><clipPath id="${c}"><path d="${body}"/></clipPath><g clip-path="url(#${c})">${p}</g><path d="${body}" fill="none" stroke="rgba(0,0,0,.42)" stroke-width=".9"/></svg>`;
  mk.set(id, s);
  return s;
}
/* the same clip ids repeat across a page, which is fine: they're the same shape */
export const club = (c, cls = 's') => `${mini(C(c), cls)}${esc(C(c).s)}`;
/* ---- the club's colours, everywhere */
export function colours(c) {
  const r = document.documentElement.style,
    k = kitOf(c == null || c < 0 ? 'p e k k k' : C(c).kit);
  let m = k.a;
  if (lum(m) > 0.62 && lum(k.b) < 0.5) m = k.b;
  else if (lum(m) > 0.62) m = lum(kitOf(C(c)?.kit).c) < 0.5 ? k.c : 'k';
  const mh = hex(m);
  r.setProperty('--club', mh);
  r.setProperty('--on', contrast(m, '#ffffff') > 3.2 ? '#fff' : '#16181a');
  r.setProperty('--club-lit', lum(m) < 0.11 ? (lum(k.b) > 0.2 ? hex(k.b) : '#fff') : mh);
  const [flat, hung] = scarf(k);
  r.setProperty('--scarf', `url(${flat})`);
  r.setProperty('--scarfv', `url(${hung})`);
}
const sc = {};
function scarf(k) {
  const id = k.a + k.b;
  if (sc[id]) return sc[id];
  const c = document.createElement('canvas'),
    S_ = 3,
    W = 56,
    H = 14;
  c.width = W * S_;
  c.height = H * S_;
  const x = c.getContext('2d');
  x.scale(S_, S_);
  const A = hex(k.a),
    B = contrast(k.a, k.b) < 1.25 ? (lum(k.a) > 0.4 ? '#1d2124' : '#f4f3ee') : hex(k.b);
  x.fillStyle = '#111';
  x.fillRect(0, 0, W, H);
  for (let i = 0; i < W / 3.5; i++)
    for (let j = -1; j < H / 3; j++) {
      const X = i * 3.5,
        Y = j * 3;
      x.lineWidth = 2;
      x.lineCap = 'round';
      for (const s of [0, 1]) {
        x.strokeStyle = X < W / 2 ? A : B;
        x.beginPath();
        x.moveTo(X + (s ? 3.2 : 0.3), Y);
        x.lineTo(X + 1.75, Y + 2.7);
        x.stroke();
        x.lineWidth = 0.5;
        x.strokeStyle = s ? 'rgba(0,0,0,.30)' : 'rgba(255,255,255,.26)';
        x.beginPath();
        x.moveTo(X + (s ? 3.6 : 0.1), Y + 0.2);
        x.lineTo(X + (s ? 2.1 : 1.3), Y + 2.6);
        x.stroke();
        x.lineWidth = 2;
      }
    }
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(255,255,255,.16)');
  g.addColorStop(0.5, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,.42)');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  const v = document.createElement('canvas'),
    y = v.getContext('2d');
  v.width = c.height;
  v.height = c.width;
  y.translate(c.height, 0);
  y.rotate(Math.PI / 2);
  y.drawImage(c, 0, 0);
  return (sc[id] = [c.toDataURL(), v.toDataURL()]);
}
export function grain() {
  const c = document.createElement('canvas');
  c.width = c.height = 160;
  const x = c.getContext('2d'),
    d = x.createImageData(160, 160);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.random() < 0.5 ? 0 : 255;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = Math.random() * 11;
  }
  x.putImageData(d, 0, 0);
  document.documentElement.style.setProperty('--grain', `url(${c.toDataURL()})`);
}
/* ---- paper that slides up */
let last_ = null;
export function slip(html, o = {}) {
  const v = $('#over');
  if (!v.firstChild) last_ = document.activeElement;
  const y = o.keep ? $('.slip .in')?.scrollTop : 0;
  v.innerHTML = `<div class="veil" data-a="shut"></div><div class="slip ${o.cls || ''}" role="dialog" aria-modal="true" tabindex="-1"><button class="x" data-a="shut" aria-label="Close">×</button><div class="in">${html}</div></div>`;
  dress(v);
  /* it slides in once. Whatever comes after it, an answer or another letter, turns up in the same place */
  if (o.keep || v.classList.contains('on')) {
    v.classList.add('on');
    $('.slip .in').scrollTop = o.keep ? y : 0;
  } else {
    v.classList.remove('on');
    void v.offsetWidth;
    v.classList.add('on');
  }
  $('.slip').focus({ preventScroll: true });
  slip.done = o.done || null;
}
export const open_ = () => !!$('#over').firstChild;
export function shut() {
  const v = $('#over'),
    f = slip.done;
  slip.done = null;
  v.classList.remove('on');
  at();
  setTimeout(
    () => {
      if (!v.classList.contains('on')) v.innerHTML = '';
    },
    still ? 0 : 260
  );
  last_?.focus?.({ preventScroll: true });
  f?.();
}
act.shut = () => shut();
/* which row on the left is the page on the right about? */
export function at(a) {
  for (const e of $$('#page .at')) e.classList.remove('at');
  if (a && fit.two) for (const e of $$(`#page [data-a="${a}"]`)) e.classList.add('at');
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && open_()) shut();
});
let tt;
export function toast(t) {
  const b = $('#toast');
  b.innerHTML = `<div>${esc(t)}</div>`;
  clearTimeout(tt);
  tt = setTimeout(
    () => {
      b.innerHTML = '';
    },
    2600 + t.length * 28
  );
}
/* ---- small words and pictures */
export const lev = i => {
  const g = guess(i);
  return g.lo === g.hi ? `<span class="lv">${g.mid}</span>` : `<span class="lv" title="Scouted level">${g.lo}–${g.hi}</span>`;
};
export const bar = (v, a = 45, b = 70) =>
  `<span class="bar"><i class="${v < a ? 'low' : v < b ? 'mid' : ''}" style="width:${clamp(v, 2, 100)}%"></i></span>`;
export const dots = c => {
  const r = Z.runOf(c, 5).reverse();
  return r.length
    ? `<span class="fmd">${r
        .map(([m]) => {
          const x = Z.resOf(m, c);
          return `<i class="${x}">${x}</i>`;
        })
        .join('')}</span>`
    : '<span class="soft">Not played yet</span>';
};
export const seg = (a, items, on) =>
  `<div class="seg" role="group">${items.map(([k, l]) => `<button data-a="${a}:${k}" aria-pressed="${k === on}">${l}</button>`).join('')}</div>`;
export const moodWord = v =>
  v > 84 ? 'Flying' : v > 68 ? 'Happy' : v > 52 ? 'Fine' : v > 36 ? 'Unsettled' : v > 22 ? 'Unhappy' : 'Wants out';
export const posN = i => PNAME[POS[S.G.P.p1[i]]],
  posS = i => POS[S.G.P.p1[i]];
export const plural = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`;
/* ---- a tap you can hear, if the page is allowed to */
let ac = null;
export const audio = () => {
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    return ac;
  } catch {
    return null;
  }
};
export function whistle(long) {
  const a = S.mute ? null : audio();
  if (!a) return;
  const t = a.currentTime,
    blow = (s, d) => {
      const g = a.createGain(),
        f = a.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 2900;
      f.Q.value = 1.2;
      g.gain.setValueAtTime(0, t + s);
      g.gain.linearRampToValueAtTime(0.1, t + s + 0.015);
      g.gain.setValueAtTime(0.1, t + s + d - 0.05);
      g.gain.linearRampToValueAtTime(0, t + s + d);
      for (const [h, v] of [
        [2760, 0.5],
        [2925, 0.5],
        [5600, 0.12]
      ]) {
        const o = a.createOscillator(),
          l = a.createOscillator(),
          m = a.createGain(),
          w = a.createGain();
        o.frequency.value = h;
        l.frequency.value = 31;
        m.gain.value = 120;
        w.gain.value = v;
        l.connect(m).connect(o.frequency);
        o.connect(w).connect(f);
        o.start(t + s);
        l.start(t + s);
        o.stop(t + s + d);
        l.stop(t + s + d);
      }
      f.connect(g).connect(a.destination);
    };
  if (long === 3) {
    blow(0, 0.22);
    blow(0.32, 0.22);
    blow(0.64, 0.8);
  } else blow(0, long ? 0.7 : 0.16);
}
