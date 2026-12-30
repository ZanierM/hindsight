// The chalkboard: put men where you want them, draw where they should run, and tell them what they're for.
import { S, C, POS, PNAME, name, last, clamp, suits, fitNow, jobLevel, quals, BENCH } from './core.js';
import * as PP from './threads.js';
import { SHAPES, STY, eff } from './squad.js';
import * as G_ from './game.js';
import { $, $$, esc, act, slip, shut, toast, cloth, dress, bar, posS } from './ui.js';
import { KEYS, merged } from './live.js';
import { ROLES, ASKS, rolesFor, roleOf, plain, asksFor, suitsRole, howGood, natural } from './roles.js';
import * as DR from './drill.js';
import * as GR from './grass.js';
import * as PA from './pat.js';
import * as Z from './season.js';
import * as Save from './save.js';
import { fit } from './fit.js';
/* everything a plan can say. v the places on the dial, w what each of them means; c instead of a dial, a choice */
const SET = {
  ment: {
    l: 'Attack',
    v: [-2, -1, 0, 1, 2],
    w: ['Shut the door and lock it', 'Careful', 'Balanced', 'On the front foot', 'Everybody forward, even Sheila']
  },
  press: {
    l: 'Pressing',
    v: [-2, -1, 0, 1, 2],
    w: [
      'Stand off them',
      'Wait for them',
      "Press when it's on",
      'Press high. It costs legs',
      'Hunt in packs. It costs a lot of legs'
    ]
  },
  line: {
    l: 'Back line',
    v: [-2, -1, 0, 1, 2],
    w: ['On the edge of our own box', 'Deep', 'Normal', 'High. Mind the space behind', 'On the halfway line, whistling']
  },
  direct: { l: 'Passing', v: [-2, -1, 0, 1, 2], w: ['Every ball along the floor', 'Short', 'Mixed', 'Long', 'Get rid'] },
  width: { l: 'Width', v: [-2, -1, 0, 1, 2], w: ['Through a letterbox', 'Narrow', 'Normal', 'Wide', 'Chalk on their boots'] },
  tempo: { l: 'Tempo', v: [-2, -1, 0, 1, 2], w: ['Walking pace', 'Patient', 'Normal', 'Quick', 'As if the bus is leaving'] },
  cmp: {
    l: 'How tight',
    v: [-2, -1, 0, 1, 2],
    w: ['Spread out. Cover every blade', 'Loose', 'Normal', 'Close together', 'You could throw a tablecloth over them']
  },
  ctr: { l: 'We win it', v: [-1, 0, 1, 2], w: ['Keep it. Breathe', "See what's on", 'Go, if you can', 'Go. All of you'] },
  cps: {
    l: 'We lose it',
    v: [-1, 0, 1, 2],
    w: ['Get home first', 'Use your heads', 'Nearest man wins it back', 'Everybody wins it back']
  },
  wst: {
    l: "We're in front",
    v: [0, 1, 2],
    w: ['Carry on', 'No hurry at throw-ins', 'Tie every bootlace. The referee will notice']
  },
  trg: {
    l: 'Go when',
    c: ['Any time', 'He miscontrols it', "It's out wide", 'It goes backwards'],
    w: [
      'Press whenever they fancy it',
      'Wait for a bad touch, then go together',
      'Trap them against the line',
      'Go when they pass it back'
    ]
  },
  bld: {
    l: 'Way out',
    c: ['Any', 'Middle', 'Sides', 'Left', 'Right'],
    w: ['Whichever is open', 'Through the middle, if we have the passers', 'Down the sides', 'Down our left', 'Down our right']
  },
  off: { l: 'Offside trap', c: ['No', 'Yes'], w: ['No trap', 'All step up together, or the whole thing is a disaster'] }
};
const GROUPS = [
  ["When we've got it", ['ment', 'direct', 'tempo', 'width', 'bld']],
  ["When they've got it", ['press', 'trg', 'line', 'off', 'cmp']],
  ['When it changes hands', ['ctr', 'cps', 'wst']]
];
const row = (k, t, a, mine) => {
  const q = SET[k],
    v = t[k] || 0,
    new_ = mine && v && DR.set(k, v) < 56 ? ' <i class="nw">New to them</i>' : '';
  return q.c
    ? `<div class="dial"><b>${q.l}</b><div class="opts" role="group" aria-label="${q.l}">${q.c.map((c, n) => `<button data-a="${a}:${k}:${n}" aria-pressed="${v === n}">${esc(c)}</button>`).join('')}</div><small>${esc(q.w[v])}${new_}</small></div>`
    : `<div class="dial"><b>${q.l}</b><div class="stops" style="--n:${q.v.length}" role="group" aria-label="${q.l}">${q.v.map((x, n) => `<button data-a="${a}:${k}:${x}" aria-pressed="${v === x}" aria-label="${esc(q.w[n])}"></button>`).join('')}</div><small>${esc(q.w[q.v.indexOf(v)] ?? '')}${new_}</small></div>`;
};
export const dials = (t, a = 'dial', mine = 1) =>
  GROUPS.map(([h, l]) => `<div class="paper grp"><h3 class="sub">${h}</h3>${l.map(k => row(k, t, a, mine)).join('')}</div>`).join(
    ''
  );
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
  /* the board's gone back in the cupboard. What you changed is changed, there's just nothing to draw on */
  if (!e?.isConnected) return;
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
let tab = 'shape';
const TABS = [
  ['shape', 'Shape'],
  ['plan', 'Plan'],
  ['dead', 'Set pieces'],
  ['dr', 'Envelopes'],
  ['week', 'The week']
];
/* one thing he's worried about, and a way of making him stop */
const worry = () => {
  const l = PA.before(Z.nextFor(S.G.me));
  if (!l.length) return '';
  const x = l[0];
  return `<div class="paper pat"><p><b>Pat:</b> “${esc(x.t)}”</p>${x.do ? `<button class="chip" data-a="patdo:0">${esc(x.do.l)}</button>` : ''}</div>`;
};
const chip = (a, l, on, x = '') => `<button class="chip" data-a="${a}" aria-pressed="${!!on}"${x}>${esc(l)}</button>`;
const plan = () =>
  `<div class="cbs pane">${worry()}<div class="seg tabs">${TABS.map(([k, l]) => `<button data-a="ctab:${k}" aria-pressed="${tab === k}">${l}</button>`).join('')}</div>${{ shape: shapeTab, plan: planTab, dead: deadTab, dr: drTab, week: weekTab }[tab]()}</div>`;
const shapeTab = () => {
  const G = S.G,
    t = G.tac,
    o = t.out != null && t.out !== t.sh ? t.out : -1,
    l = G.sys || [];
  return `<div class="chips">${SHAPES.map((s, k) => chip('shape:' + k, s.n, k === t.sh)).join('')}</div><p style="margin:9px 0 14px;font-size:15px">${esc(SHAPES[t.sh].d)} <span class="soft">${DR.inWords(G_.coh())}</span></p>
  <div class="paper grp"><h3 class="sub">Without the ball</h3><div class="chips">${chip('shout:-1', 'The same', o < 0)}${SHAPES.map((s, k) => (k === t.sh ? '' : chip('shout:' + k, s.n, k === o))).join('')}</div>${o >= 0 ? `<p class="soft" style="margin-top:9px;font-size:14px">${esc(DR.inWords(G.coh[o] ?? 25))} Every man goes to the nearest place, and the walking costs nothing if they know the way.</p>` : ''}</div>
  <div class="paper grp"><h3 class="sub">Plans you've kept</h3>${l.length ? l.map((q, k) => `<div class="kept"><button data-a="sysload:${k}"><b>${esc(q.n)}</b><small>${esc(sums(q.t))}</small></button><button class="lnk" data-a="sysdel:${k}" aria-label="Bin ${esc(q.n)}">Bin it</button></div>`).join('') : '<p class="soft" style="font-size:14.5px">None yet. Keep one for the big sides and one for the small ones.</p>'}${l.length < 5 ? `<div class="btns"><button class="btn alt sm" data-a="syskeep">Keep this one</button></div>` : ''}</div>
  ${G.pat ? '<p style="margin-top:14px;font-size:15px">Pat picks the side and rests tired legs. Move or swap anybody and it\'s yours until you hand it back. If it\'s only one man you disagree about, tell Pat and he\'ll pick the rest.</p><div class="btns"><button class="btn dark" data-a="why">Why this team?</button></div>' : '<div class="btns"><button class="btn dark" data-a="patpick">Let Pat pick the side again</button></div>'}`;
};
/* a plan in a line */
const sums = t => {
  const l = [SHAPES[t.sh].n];
  if (t.out != null && t.out !== t.sh) l[0] += ` and ${SHAPES[t.out].n} without it`;
  for (const k of ['ment', 'press', 'line', 'direct', 'ctr', 'cps', 'cmp'])
    if (Math.abs(t[k] || 0) > 0 && l.length < 4) l.push(SET[k].w[SET[k].v.indexOf(t[k])].split('.')[0].toLowerCase());
  return l.join(', ');
};
const planTab = () => {
  const x = DR.grasp();
  return `<p class="know"><span>How well they know all this</span>${bar(x, 45, 70)}<b>${x}</b></p>${dials(S.G.tac)}`;
};
// ---- set pieces
const TAKE = {
  ct: ['Corners', 9],
  ft: ['Free kicks', 11],
  tt: ['Long throws', 2],
  near: ['At the near post', 3],
  far: ['At the far post', 3],
  keep: ['On the goalkeeper', 2],
  edge: ['Edge of the box', 11]
};
const who = (k, n = 0) => {
  const sp = S.G.tac.sp || {},
    i = k === 'pt' ? sp.pt?.[n] : sp[k];
  return `<button class="who" data-a="spwho:${k}:${n}"><span>${k === 'pt' ? ['First penalty', "If he isn't on", 'And after him'][n] : TAKE[k][0]}</span><b>${i != null && S.G.P.club[i] === S.G.me ? esc(last(i)) : "Whoever's best"}</b></button>`;
};
const opt = (k, l, d, dflt = 0) => {
  const v = S.G.tac.sp?.[k] ?? dflt;
  return `<div class="dial"><b>${l}</b><div class="opts" role="group" aria-label="${l}">${d.map(([n, t]) => `<button data-a="spset:${k}:${n}" aria-pressed="${v === n}">${esc(t)}</button>`).join('')}</div></div>`;
};
const deadTab = () => {
  const D = DR.dr(),
    sp = S.G.tac.sp || {},
    w = x => (x > 78 ? 'Drilled to the bone' : x > 58 ? 'Well practised' : x > 40 ? 'Ordinary' : x > 26 ? 'Rusty' : 'A rumour');
  return `<div class="paper grp"><h3 class="sub">Ours</h3><p class="know"><span>${w(D.sa)}</span>${bar(D.sa, 38, 58)}</p>${who('ct')}${opt(
    'cd',
    'Aim it',
    [
      [0, 'Anywhere'],
      [1, 'Near post'],
      [2, 'Far post'],
      [3, 'On the keeper'],
      [4, 'Short']
    ]
  )}${[1, 2, 3]
    .filter(n => sp.cd === n || sp.fd === n)
    .map(n => who(['', 'near', 'far', 'keep'][n]))
    .join('')}${who('edge')}${who('ft')}${opt('fd', 'From wide', [
    [0, 'Anywhere'],
    [1, 'Near post'],
    [2, 'Far post'],
    [3, 'On the keeper']
  ])}${opt('fs', 'In range', [
    [0, "If it's on"],
    [1, 'Always shoot'],
    [-1, 'Cross it']
  ])}${opt('th', 'Throw-ins', [
    [0, 'Normal'],
    [1, 'Quick'],
    [2, 'Long']
  ])}${sp.th === 2 ? who('tt') : ''}</div>
  <div class="paper grp"><h3 class="sub">Penalties</h3>${[0, 1, 2].map(n => who('pt', n)).join('')}</div>
  <div class="paper grp"><h3 class="sub">Theirs</h3><p class="know"><span>${w(D.sd)}</span>${bar(D.sd, 38, 58)}</p>${opt(
    'dm',
    'Marking',
    [
      [0, 'A bit of both'],
      [1, 'Man for man'],
      [2, 'Zones']
    ]
  )}${opt('dp', 'On the posts', [
    [0, 'Nobody'],
    [1, 'One'],
    [2, 'Both']
  ])}${opt(
    'du',
    'Stay up',
    [
      [0, 'None'],
      [1, 'One'],
      [2, 'Two'],
      [3, 'Three']
    ],
    1
  )}<p class="soft" style="font-size:14px;margin-top:8px">Men on the posts stop some and play everybody onside. Men up the pitch keep theirs at home.</p></div>
  <div class="btns"><button class="btn alt sm" data-a="spwipe">Let Pat sort it out</button></div>`;
};
// ---- what's in Pat's sock
const LATER = {
  lead: [
    ['Take the sting out', { ment: -1, tempo: -1, wst: 1 }],
    ['Shut the door', { ment: -2, line: -1, cmp: 1, wst: 1 }],
    ['Five at the back', { sh: 5, ment: -1, wst: 1 }],
    ['Hit them on the break', { ment: -1, line: -1, ctr: 2 }]
  ],
  trail: [
    ['Push on', { ment: 1, tempo: 1 }],
    ['Everybody up', { ment: 2, line: 2, press: 1 }],
    ['Get it in the box', { ment: 1, direct: 2, width: 1 }],
    ['Three at the back', { sh: 4, ment: 1 }]
  ],
  ten: [
    ['Dig in', { ment: -2, cmp: 2, line: -1 }],
    ['Two banks of four', { sh: 2, ment: -1, cmp: 1 }],
    ['Keep having a go', { ctr: 2, cmp: 1 }]
  ]
};
const same = (a, b) => JSON.stringify(a || 0) === JSON.stringify(b || 0);
const drTab = () => {
  const t = S.G.tac,
    d = t.dr || {},
    kept = (S.G.sys || []).map((q, k) => [q.n, k]);
  return `<p style="font-size:15px;margin:2px 0 12px">Pat keeps three envelopes in his sock. He opens one when it's needed, unless you've changed the plan yourself by then.</p>${[
    ['lead', "When we're winning"],
    ['trail', "When we're losing"],
    ['ten', 'When there are ten of us']
  ]
    .map(
      ([w, h]) =>
        `<div class="paper grp"><h3 class="sub">${h}</h3><div class="chips">${chip(`drset:${w}:-1`, 'Nothing in it', !d[w])}${LATER[w].map(([n, x], k) => chip(`drset:${w}:${k}`, n, same(d[w], x))).join('')}${kept.map(([n, k]) => chip(`drsys:${w}:${k}`, n, same(d[w], S.G.sys[k] && slim(S.G.sys[k].t)))).join('')}</div>${d[w] ? `<p class="soft" style="margin-top:9px;font-size:14px">${esc(says(d[w]))}</p>` : ''}</div>`
    )
    .join(
      ''
    )}${d.lead || d.trail ? `<div class="paper grp"><h3 class="sub">Not before</h3><div class="chips">${[50, 60, 70, 80].map(m => chip('drat:' + m, m + ' minutes', (d.at || 70) === m)).join('')}</div></div>` : ''}`;
};
const slim = t => {
  const o = { sh: t.sh };
  for (const k of KEYS) o[k] = t[k] || 0;
  if (Object.keys(t.ro || {}).length) o.ro = t.ro;
  if (Object.keys(t.ins || {}).length) o.ins = t.ins;
  if (t.out != null) o.out = t.out;
  return o;
};
const says = x => {
  const l = x.sh != null && x.sh !== S.G.tac.sh ? [`Go to ${SHAPES[x.sh].n}`] : [];
  for (const k of KEYS)
    if (x[k] != null && x[k] !== (S.G.tac[k] || 0))
      l.push(
        SET[k].c
          ? SET[k].w[x[k]]
          : `${{ ctr: 'When we win it', cps: 'When we lose it', wst: 'In front' }[k] || SET[k].l}: ${SET[k].w[SET[k].v.indexOf(x[k])].split('.')[0].toLowerCase()}`
      );
  return l.length ? l.join('. ') + '.' : 'That’s what we do anyway.';
};
// ---- what they do all week
const weekTab = () => {
  const D = DR.dr(),
    g = DR.grasp(),
    lv = (l, x, a, b) => `<p class="know"><span>${l}</span>${bar(x, a, b)}<b>${Math.round(x)}</b></p>`;
  return GR.week(
    `<div class="paper weeks">${Object.entries(DR.WEEK)
      .map(
        ([k, w]) =>
          `<button class="pick" data-a="wk:${k}" aria-pressed="${D.wk === k}"><span>${esc(w.n)}<br><small class="soft" style="font-weight:450">${esc(w.d)}</small></span></button>`
      )
      .join(
        ''
      )}</div><div class="paper grp"><h3 class="sub">Where that's got them</h3>${lv('The plan', g, 45, 70)}${lv('Set pieces, going forward', D.sa, 38, 58)}${lv('Set pieces, at the back', D.sd, 38, 58)}${lv('Lungs', D.leg, 38, 58)}</div>`
  );
};
const man = (i, k, sl) => {
  const [x, y] = at(k);
  return `<div class="man ${i >= 0 && suits(i, sl[k].p) < 0.93 ? 'off' : ''}" data-k="${k}" style="left:${X(y)}%;top:${Y(x, k)}%" role="button" tabindex="0" aria-label="${i >= 0 ? esc(name(i)) + ', ' + PNAME[POS[sl[k].p]] : 'Empty'}">${i >= 0 ? cloth(i, 132, k % 3) : ''}<span>${i >= 0 ? esc(last(i)) : 'Nobody'}${tag(k, sl[k].p)}</span></div>`;
};
/* what he's been told, if it isn't the ordinary thing */
const tag = (k, sp) => {
  const t = S.G.tac,
    r = roleOf(t, k, sp),
    n = Object.values(t.ins?.[k] || {}).filter(Boolean).length;
  return r !== plain(sp) ? `<em>${esc(ROLES[r].n)}${n ? '*' : ''}</em>` : n ? '<em>has a job*</em>' : '';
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
/* tap a man: what's he for, what have you told him, and who else is there */
let more = 0;
export const askRows = (t, k, sp, a) =>
  asksFor(sp)
    .map(([q, l, lo, hi]) => {
      const v = t.ins?.[k]?.[q] || 0;
      return `<div class="ask"><b>${l}</b><div class="opts" role="group" aria-label="${l}"><button data-a="${a}:${q}:-1" aria-pressed="${v < 0}">${esc(lo)}</button><button data-a="${a}:${q}:0" aria-pressed="${!v}" aria-label="Whatever he likes">–</button><button data-a="${a}:${q}:1" aria-pressed="${v > 0}">${esc(hi)}</button></div></div>`;
    })
    .join('');
function choose(k, keep) {
  const G = S.G,
    P = G.P,
    t = G.tac,
    sp = SHAPES[t.sh].s[k].p,
    cur = G.xi[k],
    r0 = roleOf(t, k, sp),
    rs = rolesFor(sp).sort((a, b) => (b === plain(sp)) - (a === plain(sp)));
  if (sel !== k) more = 0;
  sel = k;
  const l = G.sq[G.me]
    .filter(i => i !== cur && fitNow(i) && (k ? P.p1[i] !== 0 : P.p1[i] === 0))
    .sort((a, b) => eff(b, sp) - eff(a, sp));
  const r = i =>
    `<button class="row pl" style="grid-template-columns:34px 1fr 58px 34px" data-a="put:${i}"><span class="pos">${posS(i)}</span><span><b>${esc(name(i))}</b><small>${G.xi.includes(i) ? 'Already playing. Swap them' : G.sub.includes(i) ? 'On the bench' : 'Not in the squad for this one'}${suits(i, sp) < 0.93 ? '. Out of position' : ''}${r0 !== plain(sp) && suitsRole(i, r0) > 2 ? `. A natural ${ROLES[r0].n.toLowerCase()}` : ''}</small></span><span>${bar(P.fit[i], 65, 82)}</span><span class="lv r">${Math.round(jobLevel(i, sp))}</span></button>`;
  const kn = cur >= 0 ? DR.job(cur, r0, sp) : 100,
    n = Object.values(t.ins?.[k] || {}).filter(Boolean).length;
  slip(
    `<h2>${PNAME[POS[sp]]}</h2>${cur >= 0 ? `<button class="row pl" style="grid-template-columns:34px 1fr 58px 34px" data-a="man:${cur}"><span class="pos">${posS(cur)}</span><span><b>${esc(name(cur))}</b><small>Playing now. Tap to see him</small></span><span>${bar(P.fit[cur], 65, 82)}</span><span class="lv r">${Math.round(jobLevel(cur, sp))}</span></button>` : ''}
    <h3 class="sub">His job</h3><div class="chips">${rs.map(q => chip('role:' + q, ROLES[q].n, q === r0)).join('')}</div><p style="margin:9px 0 2px;font-size:15px">${esc(ROLES[r0].d)}</p>${cur >= 0 ? `<p class="soft" style="font-size:14px">${r0 === plain(sp) ? (natural(cur, sp) !== r0 && suitsRole(cur, natural(cur, sp)) > 2 ? `Pat thinks he'd make a good ${ROLES[natural(cur, sp)].n.toLowerCase()}.` : 'What he does anyway.') : `${howGood(suitsRole(cur, r0))}. ${kn > 88 ? 'Knows it backwards.' : kn > 65 ? 'Getting the hang of it.' : 'Still learning it.'}`}</p>` : ''}
    <button class="lnk tell" data-a="cmore" aria-expanded="${!!more}">${more ? 'That will do' : n ? `You've told him ${n === 1 ? 'one thing' : `${n} things`}. Change it` : 'Tell him something'}</button>${more ? `<div class="asks">${askRows(t, k, sp, 'ask')}</div>` : ''}
    <h3 class="sub">Or put in</h3>${l.slice(0, 22).map(r).join('') || '<p class="empty">Nobody else can.</p>'}`,
    { keep }
  );
}
const changed = () => {
  chalk(el, true);
  Save.save();
};
act.role = r => {
  const G = S.G,
    sp = SHAPES[G.tac.sh].s[sel].p,
    ro = { ...G.tac.ro };
  if (r === plain(sp)) delete ro[sel];
  else ro[sel] = r;
  G.tac = { ...G.tac, ro };
  changed();
  choose(sel, true);
};
act.ask = (q, v) => {
  const G = S.G,
    o = { ...G.tac.ins?.[sel], [q]: +v };
  if (!+v) delete o[q];
  const ins = { ...G.tac.ins, [sel]: o };
  if (!Object.keys(o).length) delete ins[sel];
  G.tac = { ...G.tac, ins };
  changed();
  choose(sel, true);
};
act.cmore = () => {
  more = more ? 0 : 1;
  choose(sel, true);
};
/* Pat's button */
act.patdo = k => patDo(PA.before(Z.nextFor(S.G.me))[+k]?.do);
export function patDo(y) {
  const G = S.G;
  if (!y) return;
  PP.did('pat', 2.4, 'You did what he said');
  if (y.wk) {
    DR.pick(y.wk);
    tab = 'week';
  } else if (y.swap) {
    const [a, b] = y.swap,
      j = G.xi.indexOf(a);
    if (j < 0) return;
    const o = G.xi.indexOf(b);
    if (o >= 0) G.xi[o] = a;
    else {
      G.sub = [a, ...G.sub.filter(i => i !== b)].slice(0, BENCH());
    }
    G.xi[j] = b;
    G.pat = 0;
    G_.link();
  } else G.tac = PA.doing(G.tac, y);
  Save.save();
  if (el?.isConnected) chalk(el, true);
}
act.ctab = k => {
  tab = k;
  chalk(el, true);
};
act.shout = o => {
  const G = S.G;
  G.tac = { ...G.tac, out: +o < 0 ? null : +o };
  if (+o >= 0) G.coh[o] ??= 25;
  changed();
};
act.syskeep = () => {
  const G = S.G,
    l = (G.sys ||= []),
    t = slim(G.tac),
    n0 = SHAPES[t.sh].n;
  let n = n0,
    k = 2;
  while (l.some(q => q.n === n)) n = `${n0}, version ${k++}`;
  l.push({ n, t: JSON.parse(JSON.stringify({ ...t, sp: G.tac.sp, dr: G.tac.dr, move: G.tac.move, arrow: G.tac.arrow })) });
  changed();
  toast('Kept. Pat has written it on the back of a parking ticket.');
};
act.sysload = k => {
  const G = S.G,
    q = G.sys?.[+k];
  if (!q) return;
  if (q.t.sh !== G.tac.sh) G_.setShape(q.t.sh);
  G.tac = { ...STY, move: {}, arrow: {}, ro: {}, ins: {}, out: null, ...JSON.parse(JSON.stringify(q.t)) };
  if (G.pat) G_.auto();
  changed();
};
act.sysdel = k => {
  S.G.sys.splice(+k, 1);
  changed();
};
act.drset = (w, k) => {
  const G = S.G,
    d = { ...G.tac.dr };
  if (+k < 0) delete d[w];
  else d[w] = LATER[w][+k][1];
  G.tac = { ...G.tac, dr: d.lead || d.trail || d.ten ? { at: 70, ...d } : null };
  changed();
};
act.drsys = (w, k) => {
  const G = S.G;
  G.tac = { ...G.tac, dr: { at: 70, ...G.tac.dr, [w]: slim(G.sys[+k].t) } };
  changed();
};
act.drat = m => {
  const G = S.G;
  G.tac = { ...G.tac, dr: { ...G.tac.dr, at: +m } };
  changed();
};
act.wk = k => {
  DR.pick(k);
  changed();
};
act.spset = (k, v) => {
  const G = S.G;
  G.tac = { ...G.tac, sp: { ...G.tac.sp, [k]: +v } };
  changed();
};
act.spwipe = () => {
  S.G.tac = { ...S.G.tac, sp: null };
  changed();
  toast('Pat has sorted it out. He used to take corners himself, once.');
};
act.spwho = (k, n) => {
  const G = S.G,
    P = G.P,
    a = k === 'pt' ? null : TAKE[k][1],
    v = i =>
      a == null ? quals(i)[10] * 0.7 + quals(i)[12] * 0.45 : a === 11 ? quals(i)[11] * 0.8 + quals(i)[9] * 0.25 : quals(i)[a],
    l = [...G.sq[G.me]].filter(i => P.p1[i]).sort((x, y) => v(y) - v(x) + (G.xi.includes(y) - G.xi.includes(x)) * 3);
  slip(
    `<h2>${k === 'pt' ? 'Penalties' : TAKE[k][0]}</h2><p class="soft" style="margin:4px 0 6px">Best first. If he isn't on the pitch, whoever's best does it.</p><button class="row pl" style="grid-template-columns:1fr" data-a="spput:${k}:${n}:-1"><b>Whoever's best</b></button>${l
      .slice(0, 16)
      .map(
        i =>
          `<button class="row pl" style="grid-template-columns:34px 1fr auto" data-a="spput:${k}:${n}:${i}"><span class="pos">${posS(i)}</span><span><b>${esc(name(i))}</b><small>${G.xi.includes(i) ? 'In the side' : 'Not in the side'}</small></span><small>${grade(v(i), a == null ? 1.15 : a === 11 ? 1.05 : 1)}</small></button>`
      )
      .join('')}`
  );
};
const grade = (v, w) => {
  const l = v / w - S.G.sq[S.G.me].reduce((s, i) => s + S.G.P.ab[i] / 10, 0) / S.G.sq[S.G.me].length;
  return l > 6 ? 'Lovely at it' : l > 1 ? 'Good at it' : l > -5 ? 'Can do it' : l > -12 ? 'If you must' : 'No';
};
act.spput = (k, n, i) => {
  const G = S.G,
    sp = { ...G.tac.sp };
  i = +i;
  if (k === 'pt') {
    const p = [...(sp.pt || [])];
    p[+n] = i < 0 ? null : i;
    sp.pt = p;
  } else if (i < 0) delete sp[k];
  else sp[k] = i;
  G.tac = { ...G.tac, sp };
  shut();
  changed();
};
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
  changed();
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
  changed();
};
act.patpick = () => {
  G_.auto();
  chalk(el, true);
  toast('Pat has picked it. Pat has also apologised for it.');
  Save.save();
};
