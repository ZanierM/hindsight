// The chalkboard: put men where you want them, draw where they should run.
import { S, C, POS, PNAME, name, last, age, clamp, suits, fitNow, isMe } from './core.js';
import { SHAPES, eff } from './squad.js';
import * as G_ from './game.js';
import { $, $$, esc, act, slip, shut, toast, cloth, dress, bar, posS, posN } from './ui.js';
import { shapeOf } from './live.js';
import * as Save from './save.js';
import { fit } from './fit.js';
export const DIALS = [
  ['ment', 'Attack', ['Shut the door and lock it', 'Careful', 'Balanced', 'On the front foot', 'Everybody forward, even Sheila']],
  [
    'press',
    'Pressing',
    [
      'Stand off them',
      'Wait for them',
      "Press when it's on",
      'Press high. It costs legs',
      'Hunt in packs. It costs a lot of legs'
    ]
  ],
  [
    'line',
    'Back line',
    ['On the edge of our own box', 'Deep', 'Normal', 'High. Mind the space behind', 'On the halfway line, whistling']
  ],
  ['direct', 'Passing', ['Every ball along the floor', 'Short', 'Mixed', 'Long', 'Get rid']],
  ['width', 'Width', ['Through a letterbox', 'Narrow', 'Normal', 'Wide', 'Chalk on their boots']],
  ['tempo', 'Tempo', ['Walking pace', 'Patient', 'Normal', 'Quick', 'As if the bus is leaving']]
];
export const dials = (t, a = 'dial') =>
  DIALS.map(
    ([k, l, w]) =>
      `<div class="dial"><b>${l}</b><div class="stops" role="group" aria-label="${l}">${[-2, -1, 0, 1, 2].map(v => `<button data-a="${a}:${k}:${v}" aria-pressed="${(t[k] || 0) === v}" aria-label="${w[v + 2]}"></button>`).join('')}</div><small>${w[(t[k] || 0) + 2]}</small></div>`
  ).join('');
let el = null,
  mode = 'move',
  sel = -1;
const SY = 60,
  X = y => 50 + y * 36.5,
  Y = (x, k) => (k ? 72 - x * SY : 88);
const at = k => {
  const G = S.G,
    s = SHAPES[G.tac.sh].s[k],
    m = G.tac.move?.[k];
  return m || [s.x, s.y];
};
/* on a big screen the board stays put on the left and the other half of the page can be something else */
let beside = null;
export function chalk(e, keep, o = beside) {
  el = e;
  beside = o;
  const G = S.G,
    sl = SHAPES[G.tac.sh].s,
    all = () => [$('#page'), ...$$('.pane', e)],
    y = keep ? all().map(x => x.scrollTop) : [];
  e.innerHTML = `<div class="cbw"><div class="cb" id="cb"><canvas id="ck" width="780" height="1075"></canvas>${G.xi.map((i, k) => man(i, k, sl)).join('')}</div>${modes()}</div>${o && fit.two ? o() : plan()}`;
  dress(e);
  draw();
  hands();
  if (keep)
    all().forEach((x, k) => {
      x.scrollTop = y[k] || 0;
    });
}
const modes = () =>
  `<div class="mode"><button data-a="cmode:move" aria-pressed="${mode === 'move'}">Move the men</button><button data-a="cmode:run" aria-pressed="${mode === 'run'}">Draw their runs</button><button data-a="wipe">Wipe it</button></div>`;
const plan = () => {
  const G = S.G;
  return `<div class="cbs pane"><div class="chips run">${SHAPES.map((s, k) => `<button class="chip" data-a="shape:${k}" aria-pressed="${k === G.tac.sh}">${s.n}</button>`).join('')}</div><p style="margin:9px 0 10px;font-size:15px">${esc(SHAPES[G.tac.sh].d)} <span class="soft">${G_.coh() > 85 ? 'They could do it asleep.' : G_.coh() > 60 ? 'They know it well.' : G_.coh() > 35 ? "They're still learning it." : "They've never done it before."}</span></p>
  <div class="paper" style="padding:6px 14px 8px">${dials(G.tac)}</div>${G.pat ? '<p style="margin-top:14px;font-size:15px">Pat picks the side and rests tired legs. Move or swap anybody and it\'s yours until you hand it back.</p>' : '<div class="btns"><button class="btn dark" data-a="patpick">Let Pat pick the side again</button></div>'}</div>`;
};
const man = (i, k, sl) => {
  const [x, y] = at(k);
  return `<div class="man ${i >= 0 && suits(i, sl[k].p) < 0.93 ? 'off' : ''}" data-k="${k}" style="left:${X(y)}%;top:${Y(x, k)}%" role="button" tabindex="0" aria-label="${i >= 0 ? esc(name(i)) + ', ' + PNAME[POS[sl[k].p]] : 'Empty'}">${i >= 0 ? cloth(i, 132, k % 3) : ''}<span>${i >= 0 ? esc(last(i)) : 'Nobody'}</span></div>`;
};
// chalk is dust: a line is a few thousand specks
function line(c, pts, w, col = '244,244,236', a = 0.62) {
  for (let k = 1; k < pts.length; k++) {
    const [x0, y0] = pts[k - 1],
      [x1, y1] = pts[k],
      d = Math.hypot(x1 - x0, y1 - y0),
      n = Math.max(2, d * w * 0.55);
    for (let i = 0; i < n; i++) {
      const t = Math.random(),
        r = (Math.random() + Math.random() - 1) * w * 0.62,
        nx = -(y1 - y0) / d,
        ny = (x1 - x0) / d;
      c.fillStyle = `rgba(${col},${a * (0.35 + Math.random() * 0.65)})`;
      const s = 0.7 + Math.random() * 1.5;
      c.fillRect(x0 + (x1 - x0) * t + nx * r, y0 + (y1 - y0) * t + ny * r, s, s);
    }
  }
}
const arc = (cx, cy, r, a, b, n = 26) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = a + ((b - a) * i) / n;
    return [cx + Math.cos(t) * r, cy + Math.sin(t) * r];
  });
let base = null;
function pitch(c, W, H) {
  if (!base) {
    base = document.createElement('canvas');
    base.width = W;
    base.height = H;
    const b = base.getContext('2d'),
      x = p => (p / 100) * W,
      y = p => (p / 100) * H,
      J = p => p.map(([a, q]) => [a + (Math.random() - 0.5) * 3, q + (Math.random() - 0.5) * 3]),
      l = (...p) => line(b, J(p.map(([a, q]) => [x(a), y(q)])), 4.2, '236,238,230', 0.42);
    l([9, 6], [91, 6.4]);
    l([91, 6.4], [90.6, 93]);
    l([90.6, 93], [9.4, 92.7]);
    l([9.4, 92.7], [9, 6]);
    l([9, 49.5], [91, 49.2]);
    line(b, arc(x(50), y(49.4), x(13), 0, 6.283), 4, '236,238,230', 0.42);
    for (const [a, q] of [
      [6.2, 1],
      [92.8, -1]
    ]) {
      l([27, a], [27, a + 13 * q]);
      l([27, a + 13 * q], [73, a + 13 * q]);
      l([73, a + 13 * q], [73, a]);
      l([38.5, a], [38.5, a + 5 * q]);
      l([38.5, a + 5 * q], [61.5, a + 5 * q]);
      l([61.5, a + 5 * q], [61.5, a]);
      line(b, arc(x(50), y(a + 9 * q), x(12), q > 0 ? 0.62 : -0.62, q > 0 ? 2.52 : -2.52, 14), 4, '236,238,230', 0.42);
    }
  }
  c.drawImage(base, 0, 0);
}
function draw(live) {
  const cv = $('#ck');
  if (!cv) return;
  const c = cv.getContext('2d'),
    W = cv.width,
    H = cv.height,
    G = S.G;
  c.clearRect(0, 0, W, H);
  pitch(c, W, H);
  for (let k = 1; k < 11; k++) {
    const a = live?.k === k ? live.a : G.tac.arrow?.[k];
    if (!a) continue;
    const [x, y] = at(k),
      x0 = (X(y) / 100) * W,
      y0 = (Y(x, k) / 100) * H - 30,
      x1 = (X(y + a[1]) / 100) * W,
      y1 = (Y(x + a[0], k) / 100) * H - 30,
      d = Math.hypot(x1 - x0, y1 - y0);
    if (d < 16) continue;
    const ux = (x1 - x0) / d,
      uy = (y1 - y0) / d,
      mx = (x0 + x1) / 2 - uy * d * 0.1,
      my = (y0 + y1) / 2 + ux * d * 0.1,
      p = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      p.push([(1 - t) ** 2 * x0 + 2 * t * (1 - t) * mx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * my + t * t * y1]);
    }
    line(c, p, 7, '255,232,140', 0.85);
    const e = Math.atan2(y1 - my, x1 - mx);
    for (const s of [2.55, -2.55])
      line(
        c,
        [
          [x1, y1],
          [x1 + Math.cos(e + s) * 25, y1 + Math.sin(e + s) * 25]
        ],
        7,
        '255,232,140',
        0.85
      );
  }
}
function hands() {
  const cb = $('#cb');
  let g = null;
  cb.onpointerdown = e => {
    const m = e.target.closest('.man');
    if (!m) return;
    e.preventDefault();
    const k = +m.dataset.k,
      r = cb.getBoundingClientRect();
    g = { m, k, x: e.clientX, y: e.clientY, r, moved: 0 };
    try {
      cb.setPointerCapture(e.pointerId);
    } catch {}
  };
  cb.onpointermove = e => {
    if (!g) return;
    const dx = ((e.clientX - g.x) / g.r.width) * 100,
      dy = ((e.clientY - g.y) / g.r.height) * 100;
    if (!g.moved && Math.hypot(dx, dy) < 1.8) return;
    g.moved = 1;
    const k = g.k;
    if (!k && mode === 'move') return;
    const [x, y] = at(k);
    if (mode === 'run') {
      if (!k) return;
      g.a = [
        clamp(-dy / SY, -0.2, Math.min(0.42, 1.1 - x)),
        clamp(dx / 36.5, Math.max(-0.8, -1.04 - y), Math.min(0.8, 1.04 - y))
      ];
      draw({ k, a: g.a });
    } else {
      g.p = [x - dy / SY, y + dx / 36.5];
      g.m.style.left = X(g.p[1]) + '%';
      g.m.style.top = Y(g.p[0], k) + '%';
      g.m.style.zIndex = 5;
      let h = -1;
      for (const o of $$('.man', cb))
        if (o !== g.m && +o.dataset.k) {
          const q = at(+o.dataset.k),
            d = Math.hypot(X(q[1]) - X(g.p[1]), (Y(q[0], 1) - Y(g.p[0], 1)) * 1.35);
          o.classList.toggle('sel', d < 7.5);
          if (d < 7.5) h = +o.dataset.k;
        }
      g.h = h;
    }
  };
  cb.onpointerup = cb.onpointercancel = () => {
    if (!g) return;
    const G = S.G,
      { k, moved } = g;
    if (!moved) {
      const kk = k;
      g = null;
      return choose(kk);
    }
    if (mode === 'run') {
      if (g.a) {
        G.tac.arrow = { ...G.tac.arrow, [k]: Math.hypot(g.a[0], g.a[1]) < 0.05 ? undefined : g.a };
        if (!G.tac.arrow[k]) delete G.tac.arrow[k];
      }
    } else if (g.p) {
      if (g.h > 0) {
        [G.xi[k], G.xi[g.h]] = [G.xi[g.h], G.xi[k]];
        G.pat = 0;
        G_.link();
      } else {
        const s = SHAPES[G.tac.sh].s[k];
        G.tac.move = {
          ...G.tac.move,
          [k]: [clamp(g.p[0], s.x - 0.17, s.x + 0.17), clamp(g.p[1], Math.max(-1, s.y - 0.34), Math.min(1, s.y + 0.34))]
        };
      }
    }
    g = null;
    Save.save();
    chalk(el, true);
  };
  cb.onkeydown = e => {
    const m = e.target.closest('.man');
    if (m && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      choose(+m.dataset.k);
    }
  };
}
/* tap a man to change him */
function choose(k) {
  const G = S.G,
    P = G.P,
    sp = SHAPES[G.tac.sh].s[k].p,
    cur = G.xi[k];
  sel = k;
  const l = G.sq[G.me]
    .filter(i => i !== cur && fitNow(i) && (k ? P.p1[i] !== 0 : P.p1[i] === 0))
    .sort((a, b) => eff(b, sp) - eff(a, sp));
  const r = i =>
    `<button class="row pl" style="grid-template-columns:34px 1fr 58px 34px" data-a="put:${i}"><span class="pos">${posS(i)}</span><span><b>${esc(name(i))}</b><small>${G.xi.includes(i) ? 'Already playing. Swap them' : G.sub.includes(i) ? 'On the bench' : 'Not in the squad for this one'}${suits(i, sp) < 0.93 ? '. Out of position' : ''}</small></span><span>${bar(P.fit[i], 65, 82)}</span><span class="lv r">${Math.round((P.ab[i] / 10) * suits(i, sp))}</span></button>`;
  slip(
    `<h2>${PNAME[POS[sp]]}</h2>${cur >= 0 ? `<button class="row pl" style="grid-template-columns:34px 1fr 58px 34px" data-a="man:${cur}"><span class="pos">${posS(cur)}</span><span><b>${esc(name(cur))}</b><small>Playing now. Tap to see him</small></span><span>${bar(P.fit[cur], 65, 82)}</span><span class="lv r">${Math.round((P.ab[cur] / 10) * suits(cur, sp))}</span></button>` : ''}<h3 class="sub">Or put in</h3>${l.slice(0, 22).map(r).join('') || '<p class="empty">Nobody else can.</p>'}`
  );
}
act.put = i => {
  i = +i;
  const G = S.G,
    j = G.xi.indexOf(i),
    cur = G.xi[sel];
  if (j >= 0) G.xi[j] = cur;
  else {
    G.sub = G.sub.filter(x => x !== i);
    if (cur >= 0) {
      G.sub.unshift(cur);
      G.sub.length = Math.min(9, G.sub.length);
    }
  }
  G.xi[sel] = i;
  G.pat = 0;
  G_.link();
  shut();
  chalk(el, true);
  Save.save();
};
act.cmode = m => {
  mode = m;
  chalk(el, true);
};
act.wipe = () => {
  const t = S.G.tac;
  t.move = {};
  t.arrow = {};
  chalk(el, true);
  Save.save();
};
act.shape = f => {
  if (+f === S.G.tac.sh) return;
  G_.setShape(+f);
  if (S.G.pat) G_.auto();
  chalk(el, true);
  Save.save();
};
act.dial = (k, v) => {
  S.G.tac = { ...S.G.tac, [k]: +v };
  chalk(el, true);
  Save.save();
};
act.patpick = () => {
  G_.auto();
  chalk(el, true);
  toast('Pat has picked it. Pat has also apologised for it.');
  Save.save();
};
