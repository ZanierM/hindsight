// From the tunnel to the back page.
import {
  S,
  C,
  L,
  F,
  POS,
  PNAME,
  name,
  last,
  age,
  clamp,
  hash,
  dow,
  month,
  fmt,
  fmtL,
  isMe,
  pick,
  chance,
  suits,
  seasonOf,
  seasonName,
  money,
  Cap
} from './core.js';
import { SHAPES, pickXI, power, styleOf, avgRat } from './squad.js';
import * as LV from './live.js';
import * as E from './match.js';
import * as Z from './season.js';
import * as W from './life.js';
import * as G_ from './game.js';
import * as H from './hind.js';
import * as Save from './save.js';
import {
  $,
  $$,
  esc,
  act,
  slip,
  shut,
  open_,
  toast,
  mini,
  club,
  blank,
  dots,
  bar,
  dress,
  posS,
  plural,
  wait,
  still,
  whistle,
  seg
} from './ui.js';
import { kitOf, hex, rgb, lum, contrast } from './shirt.js';
import { compName, V as SV, sgn2, refresh } from './screens.js';
import { dials } from './chalk.js';
import { Flat } from './flat.js';
import { crowdOn, crowdOff, swell, thump } from './sound.js';
import { fit } from './fit.js';
const { EV } = E,
  pct = v => Math.round(v * 100) + '%',
  el = () => $('#md');
let st = null;
export const now = () => st;
// ---------- the dress rehearsal
const maxQ = () => 3 + (S.G.nish || 0);
let ask = null;
export function prep() {
  const G = S.G,
    n = Z.nextFor(G.me);
  if (!n) return;
  const m = n.m,
    o = C(isMe(m[1]) ? m[2] : m[1]),
    P = G.P,
    k3 = [...G.sq[o.id]]
      .filter(i => P.inj[i] <= G.day)
      .sort((a, b) => P.ab[b] - P.ab[a])
      .slice(0, 3),
    h = isMe(m[1]);
  if (!G.reh || G.reh.id !== n.id || G.reh.k !== n.k) G.reh = { id: n.id, k: n.k, asks: [] };
  slip(
    `<div class="from"><b>${esc(compName(n.id, m))}</b><span style="margin-right:42px">${fmt(m[0])}</span></div><div class="card-top" style="margin-top:4px">${blank(o.kit, 330, 0)}<div><h2>${h ? '' : 'at '}${esc(o.s)}</h2><p>${o.mgr ? `${esc(o.mgr.n)}, ${esc(o.mgr.tag)}<br>` : ''}Usually a ${SHAPES[styleOf(o.id).sh].n}</p><p style="margin-top:7px">${dots(o.id)}</p></div></div><p><b>Watch:</b> ${k3.map(i => `<button data-a="man:${i}" style="text-decoration:underline;text-underline-offset:3px;padding:7px 0">${esc(last(i))}</button>`).join(', ')}</p><div class="lap" style="margin-top:16px" id="lap">${lap()}</div><div class="btns"><button class="btn alt sm" data-a="toboard">Go to the chalkboard</button></div>`
  );
}
act.toboard = () => {
  shut();
  SV.team = 'board';
  act.tab('team');
};
function lap() {
  const r = S.G.reh;
  if (!r || r.w == null)
    return `<h3>Dress rehearsal</h3><p style="margin:5px 0 11px">Nish can play this match ${260} times tonight and tell you how it goes. He can only guess at the other lot, give or take ${['quite a lot', 'a fair bit', 'a bit', 'very little'][S.G.nish || 0]}.</p><button class="btn sm" data-a="reh">Run it</button>`;
  const P = S.G.P,
    w = r.w,
    line =
      w > 0.62
        ? "We win most of them. I've checked the plugs."
        : w > 0.45
          ? "We win it more than they do. I'd still wear a coat."
          : w > 0.3
            ? "It's a coin with three sides."
            : w > 0.16
              ? "We win some of them. I've saved the videos."
              : "I've seen the future and I'd like a lie down.";
  const side = Math.max(r.la, r.ma, r.ra),
    sd = side === r.la ? 'their left' : side === r.ra ? 'their right' : 'the middle',
    av = SHAPES[S.G.tac.sh].s;
  return `<h3>${r.n} matches later</h3><div class="wdl" style="grid-template-columns:${[r.w, r.d, r.l].map(x => `minmax(38px,${Math.max(x, 0.01)}fr)`).join(' ')}"><i>${pct(r.w)}</i><i>${pct(r.d)}</i><i>${pct(r.l)}</i></div><p style="display:flex;justify-content:space-between;font-size:13px"><span>We win</span><span>Draw</span><span>They win</span></p><p style="margin-top:8px;color:#dce8f1">${line}</p><p style="margin-top:6px">Most common score, us first: ${r.top.replace('-', '–')}. ${r.danger.i >= 0 ? `${esc(last(r.danger.i))} scores in about ${Math.round((1 - Math.exp(-r.danger.sc)) * 100)}% of them. ` : ''}They come down ${sd}${side > 0.4 ? ` a lot (${pct(side)})` : ''}. ${r.weak.i >= 0 ? `${esc(last(r.weak.i))} has the hardest night.` : ''}</p>
  <div class="ans"><p style="margin-bottom:8px">${r.asks.length < maxQ() ? `Ask him “what if”. ${plural(maxQ() - r.asks.length, 'question')} left.` : `That\'s all ${['three', 'four', 'five', 'six'][S.G.nish || 0]} laptops asleep.`}</p>${r.asks.map((a, k) => `<div style="margin-bottom:10px"><b style="color:#fff">${esc(a.l)}</b><p>${pct(a.a)} to win becomes <b style="color:${a.b > a.a + 0.008 ? '#7fe0a6' : a.b < a.a - 0.008 ? '#ff9f94' : '#fff'}">${pct(a.b)}</b>. ${esc(a.t)}</p>${a.done ? '<p>Done.</p>' : `<button class="chip" data-a="doit:${k}" style="margin-top:6px">Do it</button>`}</div>`).join('')}${
    ask
      ? '<div class="spin"></div>'
      : r.asks.length < maxQ()
        ? `<div class="chips">${qs()
            .map((q, k) => `<button class="chip" data-a="askn:${k}">${esc(q.l)}</button>`)
            .join('')}</div>`
        : ''
  }</div>`;
}
function qs() {
  const G = S.G,
    t = G.tac,
    P = G.P,
    had = new Set((G.reh?.asks || []).map(a => a.l)),
    q = [];
  const add = (l, x) => {
    if (!had.has(l)) q.push({ l, ...x });
  };
  const up = (k, l, m) => {
    if ((t[k] || 0) < 2) add(l, { t: { [k]: (t[k] || 0) + 1 } });
    if ((t[k] || 0) > -2 && m) add(m, { t: { [k]: (t[k] || 0) - 1 } });
  };
  const alt = SHAPES.map((s, f) => {
    if (f === t.sh) return null;
    const xi = pickXI(G.me, f, { rest: 1 }),
      p = power(xi, s.s);
    return { f, xi, v: p.o + p.d };
  })
    .filter(Boolean)
    .sort((a, b) => b.v - a.v)
    .slice(0, 2);
  for (const a of alt) add(`We play ${SHAPES[a.f].n}`, { t: { sh: a.f, move: {}, arrow: {} }, xi: a.xi });
  up('ment', 'We attack more', 'We play it safe');
  up('press', 'We press higher');
  up('line', 'We push up', 'We drop off');
  up('direct', 'We go long');
  const w = G.reh?.weak;
  if (w?.i >= 0) {
    const j = G.xi.indexOf(w.i),
      sl = SHAPES[t.sh].s;
    if (j > 0) {
      const c = G.sub
        .filter(i => P.p1[i])
        .map(i => [i, (P.ab[i] / 10) * suits(i, sl[j].p)])
        .sort((a, b) => b[1] - a[1])[0];
      if (c && c[1] > P.ab[w.i] / 10 - 7) add(`${last(c[0])} plays, not ${last(w.i)}`, { swap: [w.i, c[0]] });
    }
  }
  return q.slice(0, 7);
}
const relap = () => {
  const e = $('#lap');
  if (e) e.innerHTML = lap();
};
act.reh = async () => {
  const G = S.G,
    n = Z.nextFor(G.me),
    e = $('#lap');
  if (!e) return;
  e.innerHTML =
    '<h3>Playing it</h3><p style="margin:8px 0 14px">Three fans have come on. Nish has put his hood up.</p><div class="spin"></div>';
  try {
    const r = await H.rehearse(n);
    G.reh = { id: n.id, k: n.k, asks: [], ...r };
  } catch (x) {
    console.error(x);
    toast('One of the laptops has gone to sleep. Try again.');
  }
  relap();
  Save.save();
};
act.askn = async k => {
  const G = S.G,
    q = qs()[+k],
    n = Z.nextFor(G.me);
  if (ask || !q) return;
  ask = 1;
  relap();
  try {
    const [a, b] = await H.whatIf(n, q),
      d = b.w - a.w;
    G.reh.asks.push({
      l: q.l,
      a: a.w,
      b: b.w,
      q,
      t:
        d > 0.07
          ? pick(['Do it. Please do it.', "I ran it twice because I didn't believe me."])
          : d > 0.02
            ? pick(['Better. A bit better.', 'I like it. The laptop likes it.'])
            : d > -0.02
              ? pick(['Makes no difference. Nothing does, sometimes.', "Same. It's weirdly comforting."])
              : d > -0.07
                ? pick(['Worse, but not embarrassing.', "I wouldn't."])
                : pick(["I've closed that laptop.", 'No. Oh no.'])
    });
  } catch (x) {
    console.error(x);
    toast('That one crashed. Ask again.');
  }
  ask = null;
  relap();
  Save.save();
};
act.doit = k => {
  const G = S.G,
    a = G.reh.asks[+k],
    q = a.q;
  if (q.swap) {
    const [x, y] = q.swap,
      j = G.xi.indexOf(x);
    if (j >= 0) {
      G.xi[j] = y;
      G.sub = G.sub.filter(i => i !== y);
      G.sub.unshift(x);
    }
  }
  if (q.t) {
    G.tac = { ...G.tac, ...q.t };
    if (q.xi) {
      G.xi = [...q.xi];
      G.coh[q.t.sh] ??= 25;
      G.sub = G.sub.filter(i => !G.xi.includes(i));
    }
  }
  G.pat = 0;
  G_.mend();
  a.done = 1;
  relap();
  toast('Done. Nish has gone very pink.');
};
// ---------- kits that don't clash
export function clash(h, a) {
  const A = kitOf(h),
    B = kitOf(a),
    far = (x, y) => Math.hypot(...rgb(x).map((v, i) => v - rgb(y)[i]));
  if (far(A.a, B.a) > 135) return a;
  const o = [B.b, 'w', 'k', 'Y', 'A']
    .map(c => [c, Math.min(far(c, A.a), far(c, A.b) + 60)])
    .sort((x, y) => (y[1] > 135) - (x[1] > 135) || 0)[0][0];
  return `p ${o} ${far(o, B.a) > 90 ? B.a : 'k'} ${lum(o) > 0.4 ? 'k' : 'w'} ${o}`;
}
// ---------- out you go
export async function matchday(fx, done) {
  const G = S.G,
    ch = G_.mend(),
    m = fx.m,
    me = isMe(m[1]) ? 0 : 1,
    h = C(m[1]),
    a = C(m[2]),
    P = G.P,
    tired = G.xi.filter(i => i >= 0 && P.fit[i] < 72);
  st = { fx, done, me, h, a, op: me ? h : a, kits: [h.kit, clash(h.kit, a.kit)], speed: 1, pics: [], ch };
  $('#dock').hidden = true;
  $('#toast').innerHTML = '';
  const ov = $('#over');
  ov.classList.remove('on');
  ov.innerHTML = '';
  /* you like what you like: last time's choice stands */
  st.speed = G.sp || 1;
  st.fast = st.speed === 3;
  let d = el();
  if (!d) {
    d = document.createElement('div');
    d.id = 'md';
    d.className = 'md';
    $('#app').insertBefore(d, ov);
  }
  const xi = G.xi,
    row = i =>
      i >= 0
        ? `<button data-a="man:${i}" style="display:flex;gap:7px;align-items:center;min-height:30px;font-size:15.5px"><b class="num" style="width:22px;text-align:right">${P.no[i]}</b><span>${esc(last(i))}</span>${P.fit[i] < 72 ? '<span style="color:#ffc46b;font-size:13px">tired</span>' : ''}</button>`
        : '<span>Nobody</span>';
  d.innerHTML = `<div class="tun"><div class="tint"></div><div class="z hi"><p style="font-size:15px;text-shadow:0 1px 5px #000">${esc(compName(fx.id, m))}${m[6] === 'n' ? '' : `, ${esc(h.gr || h.s)}`}</p><h1 style="margin-top:6px">${esc(h.s)} <br><span style="font-size:.6em;font-weight:600">against</span> ${esc(a.s)}</h1></div><div class="z lo"><div><p style="font-weight:700;margin-bottom:5px">${SHAPES[G.tac.sh].n}${
    ch.filter(c => c[0] >= 0).length
      ? `. ${esc(
          ch
            .filter(c => c[0] >= 0)
            .map(c => `${last(c[1])} in for ${last(c[0])}`)
            .join(', ')
        )}`
      : ''
  }</p><div style="columns:2;column-gap:14px">${xi.map(row).join('')}</div></div><div><p style="margin:10px 0 12px;font-size:15px;color:#e2ddd2">${esc(patSays(tired, G.cp[fx.id].t === 'F'))}</p><div class="btns" style="margin:0"><button class="btn" data-a="kick">Send them out</button><div class="btns two" style="margin:0"><button class="btn dark sm" data-a="mdback">Change the team</button><button class="btn dark sm" data-a="mdprep">Dress rehearsal</button></div></div></div></div></div>`;
}
const patSays = (t, fr) =>
  fr
    ? pick([
        "Pat: “It's a friendly. I've put the good cones out anyway.”",
        'Pat: “It counts for nothing. I was sick twice.”',
        "Pat: “Use everybody. That's what they're for.”",
        'Pat: “Nobody get hurt. That goes for the bench.”',
        "Pat: “If we lose, it doesn't matter. If we win, I'm telling people.”"
      ])
    : t.length > 2
      ? `Pat: “${plural(t.length, 'of them is', 'of them are').replace(/^\d+/, x => ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven'][x])} running on fumes. I can smell it.”`
      : pick([
          "Pat: “I've got a bad feeling. I've had it since 1987.”",
          "Pat: “Whatever happens, there's a chip shop.”",
          'Pat: “They look bigger than us. Everybody looks bigger than us.”',
          "Pat: “If we go one up I'm going to be sick.”",
          "Pat: “Nice evening for it. I hate it when it's nice.”"
        ]);
act.mdback = () => {
  close();
  act.toboard();
};
act.mdprep = () => prep();
function close() {
  st?.view?.dispose();
  crowdOff();
  el()?.remove();
  $('#dock').hidden = false;
  st = null;
}
const SHOW = ['', 'chances', 'goals only', 'nothing, skip'];
act.kick = async () => {
  const G = S.G,
    { fx, me } = st;
  const tac = { ...G.tac };
  whistle(1);
  const v = LV.make(fx.id, fx.k, [...G.xi], tac, [...G.sub]);
  const lift = (G.lift || 0) + (G_.coh() - 55) * 0.0007 + (G.fan - 55) * 0.0003 * (me ? 0.4 : 1);
  v.M.boost[me] += lift;
  E.tire(v.M);
  st.M0 = E.clone(v.M);
  st.snaps = [{ t: 0, M: st.M0 }];
  st.v = v;
  st.fav = 0.5;
  const p = [power(v.xi[me], SHAPES[tac.sh].s), power(v.xi[1 - me], SHAPES[v.T[1 - me].sh].s)];
  st.fav = clamp(0.5 + (p[0].o + p[0].d - (p[1].o + p[1].d)) * 0.028 + (me ? -0.05 : 0.05), 0.05, 0.95);
  const kc = k => {
    const q = kitOf(k);
    return hex(q.a);
  };
  el().innerHTML = `<div class="view" data-a="skiphl"><canvas id="v3"></canvas><div class="sb"><span class="n" style="--c:${kc(st.kits[0])}">${esc(st.h.k)}</span><span class="s" id="sc" style="grid-column:span 2">0–0</span><span class="n aw" style="--c:${kc(st.kits[1])}">${esc(st.a.k)}</span><span class="ck" id="ck1">0'</span></div><div class="say" id="say"></div></div><div class="pan"><canvas class="mom" id="mom" width="720" height="76"></canvas><div class="ctl"><button data-a="shouts">Shout<small id="vo">3 left</small></button><button data-a="subs">Change a man<small id="su">${v.max} left</small></button><button data-a="tacs">Change the plan<small id="tn">${SHAPES[tac.sh].n}</small></button><button data-a="speed" id="sp">Showing<small>${SHOW[st.speed]}</small></button></div></div>`;
  crowdOn(clamp(st.h.cap / 50000, 0.25, 1));
  const cv = $('#v3');
  const evening = dow(fx.m[0]) !== 6 || month(fx.m[0]) > 9 || month(fx.m[0]) < 3;
  const o = {
    kits: st.kits,
    me,
    xi: v.xi,
    cap: st.h.cap,
    home: st.h,
    away: st.a,
    night: evening,
    rain: hash(fx.k, fx.m[0]) < 0.3 && month(fx.m[0]) !== 7,
    seed: fx.k + fx.m[0],
    club: st.h.s,
    fill: fx.m[6] === 'n' ? 0.97 : W.full(st.h, G.cp[fx.id], me ? 55 : G.fan, fx.m),
    num: i => G.P.no[i],
    nm: last
  };
  /* phones take the 3D away when they need the memory: carry on from above */ o.lost = () => {
    const old = $('#v3');
    if (!st || !old) return;
    const c = document.createElement('canvas');
    c.id = 'v3';
    old.replaceWith(c);
    st.view = new Flat(c, o);
    st.view.drift(st.v.M.fr.at(-1), 0, 1);
    toast("The camera has gone. You're watching from the scaffolding.");
  };
  try {
    const { View } = await import('./view.js');
    st.view = await View.make(cv, o);
  } catch (e) {
    console.warn('3D off:', e);
    st.view = new Flat(cv, o);
  }
  if (!st) return;
  st.view.drift(v.M.fr[0], 0, 1);
  await wait(st.view.isGL ? 700 : 250);
  loop();
};
const free = () =>
  new Promise(r => {
    const f = () => {
      if (!st) return;
      if (!open_() && !st.hold) return r();
      setTimeout(f, 120);
    };
    f();
  });
const sayIt = (t, big) => {
  const e = $('#say');
  if (!e) return;
  t = Cap(t);
  e.className = 'say on' + (big ? ' g' : '');
  e.textContent = t;
  clearTimeout(st.sy);
  st.sy = setTimeout(() => e.classList.remove('on'), big ? 4200 : 3000);
};
const scoreUp = () => {
  const M = st.v.M,
    e = $('#sc');
  if (e) e.textContent = `${M.g[0]}–${M.g[1]}`;
  paintMom();
  const vo = $('#vo');
  if (vo) {
    vo.textContent = st.v.voice ? `${st.v.voice} left` : 'No voice left';
    $('#su').textContent = `${st.v.max - st.v.used[st.me]} left`;
    $('#tn').textContent = SHAPES[st.v.T[st.me].sh].n;
  }
};
function paintMom() {
  const c = $('#mom');
  if (!c) return;
  const x = c.getContext('2d'),
    W_ = c.width,
    H_ = c.height,
    m = st.v.mom,
    w = W_ / Math.max(20, m.length + 1),
    cs = getComputedStyle(document.documentElement),
    mine = cs.getPropertyValue('--club-lit').trim() || '#fff';
  x.clearRect(0, 0, W_, H_);
  x.fillStyle = '#3a4147';
  x.fillRect(0, H_ / 2 - 1, W_, 2);
  m.forEach((q, k) => {
    const a = q[st.me],
      b = q[1 - st.me],
      d = clamp((a - b) * 7.5, -H_ / 2 + 3, H_ / 2 - 3);
    x.fillStyle = d > 0 ? mine : '#8b949b';
    x.fillRect(k * w + 2, d > 0 ? H_ / 2 - d : H_ / 2, w - 4, Math.max(2, Math.abs(d)));
  });
  x.strokeStyle = '#59626a';
  x.setLineDash([4, 4]);
  x.beginPath();
  x.moveTo(9.5 * w, 0);
  x.lineTo(9.5 * w, H_);
  x.stroke();
  x.setLineDash([]);
}
/* a move is shown from a few seconds before; the clock on the wall only goes one way */
const clock = (t, h) => {
  const e = $('#ck1');
  if (!e) return;
  t = Math.max(t, [0, 0, 2700, 5400, 6300][h]);
  if (h === st.ckH && t < st.ckT) return;
  st.ckH = h;
  st.ckT = t;
  e.textContent = LV.minute(t, h) + "'";
};
async function clockTo(t, ms, h = st.v.M.half) {
  const a = st.t ?? 0;
  if (st.fast || still) {
    st.t = t;
    clock(t, h);
    return;
  }
  const t0 = performance.now();
  await new Promise(r => {
    const f = n => {
      if (!st) return;
      const u = Math.min(1, (n - t0) / ms);
      st.t = a + (t - a) * u;
      clock(st.t, h);
      u < 1 ? requestAnimationFrame(f) : r();
    };
    requestAnimationFrame(f);
  });
}
async function loop() {
  const v = st.v,
    M = v.M,
    me = st.me;
  while (st) {
    await free();
    if (!st) return;
    const said = v.say.length;
    const lv = st.speed === 3 ? 0 : st.speed === 2 ? 0 : 1;
    const r = LV.go(150, lv);
    if (st.fast) clock((st.t = M.t), M.half);
    if (Math.floor(M.t / 300) !== st.lastS) {
      st.lastS = Math.floor(M.t / 300);
      st.snaps.push({ t: M.t, M: E.clone(M) });
    }
    const bits = v.say.slice(said).filter(x => !['goal', 'ogoal', 'chance', 'ochance'].includes(x[2]));
    if (r.k === 'tick' || r.k === 'ht' || r.k === 'ft') {
      if (bits.length && !st.fast) sayIt(bits.at(-1)[3]);
      if (!st.fast) {
        st.view.drift(M.fr.at(-1), bits.length ? 1500 : 480);
        swell(clamp((v.mom.at(-1)?.[0] || 0) * 0.1, 0, 1));
        /* the engine has already set its watch for the second half by the time it blows */
        if (r.k === 'ht') await wait(300);
        else await clockTo(M.t, bits.length ? 1500 : 480);
      }
      scoreUp();
      if (r.k === 'ht') {
        await half(r.half === 4);
        if (!st) return;
        continue;
      }
      if (r.k === 'ft') {
        const n = LV.needMore();
        whistle(3);
        if (n === 'et') {
          await wait(700);
          LV.extraTime();
          st.t = 5400;
          sayIt('Level. Extra time. Pat has sat down on the grass.', 1);
          await wait(st.fast ? 300 : 2600);
          st.max = 1;
          continue;
        }
        if (n === 'pens') {
          await pens();
        }
        return ft();
      }
    } else if (r.k === 'hl') {
      if (st.speed === 3) {
        scoreUp();
        if (r.goal) st.snaps.push({ t: M.t, M: E.clone(M) });
        continue;
      }
      st.view.drift(M.fr[r.from], 420);
      await clockTo(Math.max(0, r.t - 16), 420, r.half);
      const f0 = M.fr[r.from].e,
        lead = r.inf.pen
          ? `Penalty to ${r.mine ? C(S.G.me).s : st.op.s}.`
          : f0 === EV.CORNER
            ? `Corner to ${r.mine ? C(S.G.me).s : st.op.s}.`
            : f0 === EV.FK
              ? `Free kick, ${r.mine ? C(S.G.me).s : st.op.s}.`
              : '';
      if (lead) sayIt(lead);
      const ok = await st.view.play(M.fr, r.from, r.to, {
        goal: r.goal,
        mine: r.mine,
        e: r.e,
        inf: r.inf,
        by: r.by,
        p: r.p,
        clock: q => {
          st.t = q;
          clock(q, r.half);
        }
      });
      if (!st) return;
      sayIt(r.text, r.goal);
      scoreUp();
      const homeG = r.p < 11 === true;
      if (r.goal) {
        swell(homeG ? 'goal' : 'groan');
        try {
          const b = await st.view.shot();
          if (b) st.pics.push({ b, mine: r.mine, t: r.t, half: r.half, who: LV.pid(r.p), g: r.g });
        } catch {}
        st.snaps.push({ t: M.t, M: E.clone(M) });
        await st.view.celebrate(r, 2300);
        if (!st) return;
        if (ok !== 'skip' && !still) {
          await st.view.replay(M.fr, r.from, r.to, { goal: 1, inf: r.inf, e: r.e, by: r.by, p: r.p });
        }
      } else {
        swell(homeG ? 'ooh' : 'groan');
        if (!st.pics.length && r.inf.xg > 0.2)
          try {
            const b = await st.view.shot();
            if (b) st.pics.push({ b, mine: r.mine, t: r.t, half: r.half, who: LV.pid(r.p), miss: 1, g: r.g });
          } catch {}
        await wait(1150);
      }
      st && (st.t = M.t);
    } else if (r.k === 'inj') {
      scoreUp();
      st.view.drift(M.fr.at(-1), 300);
      await hurtMan(r);
    } else if (r.k === 'red') {
      scoreUp();
      sayIt(`Red card! ${last(r.i)} is off.`, 1);
      swell('groan');
      await wait(2400);
      if (r.p % 11 === 0 && LV.sideP(r.p) === me) toast('Your goalkeeper is off. Bring one on, or pray.');
    }
  }
}
act.skiphl = () => {
  if (st?.view && !st.fast) st.view.skip();
};
act.speed = () => {
  S.G.sp = st.speed = (st.speed % 3) + 1;
  st.fast = st.speed === 3;
  $('#sp').innerHTML = `Showing<small>${SHOW[st.speed]}</small>`;
  if (st.speed > 1) st.view.skip();
};
// ---------- things you can do about it
act.shouts = () => {
  const v = st.v;
  slip(
    `<h2>Shout something</h2><p class="body">${v.voice === 3 ? "You have three good ones in you. After that you're just a noise." : v.voice ? `${plural(v.voice, 'good one')} left. Then you're just a noise.` : 'Your voice has gone. You can still wave.'}</p>${v.voice ? LV.SHOUTS.map(x => `<button class="pick" data-a="yell:${x.k}"><span>${esc(x.l)}<br><small class="soft" style="font-weight:450">${esc(x.d)}. Lasts ten minutes</small></span></button>`).join('') : ''}`
  );
};
act.yell = k => {
  LV.shout(k);
  shut();
  sayIt(st.v.say.at(-1)[3]);
  scoreUp();
};
act.tacs = () => {
  const v = st.v,
    T = v.T[st.me];
  st.T0 ||= { T: { ...T }, M: LV.snap() };
  slip(
    `<h2>Change the plan</h2><div class="chips run" style="margin:12px -18px 6px;padding:0 18px">${SHAPES.map((s, k) => `<button class="chip" data-a="lsh:${k}" aria-pressed="${k === T.sh}">${s.n}</button>`).join('')}</div>${dials(T, 'ldial')}<div class="btns"><button class="btn" data-a="shut">Back to the match</button></div>`,
    {
      keep: !!$('.slip .stops'),
      done: () => {
        const o = st?.T0;
        if (!st) return;
        st.T0 = null;
        const n = st.v.T[st.me],
          ch = [];
        if (n.sh !== o.T.sh) ch.push(SHAPES[n.sh].n);
        for (const [k, l] of [
          ['ment', 'attack'],
          ['press', 'pressing'],
          ['line', 'line'],
          ['direct', 'passing'],
          ['width', 'width'],
          ['tempo', 'tempo']
        ])
          if ((n[k] || 0) !== (o.T[k] || 0))
            ch.push(
              `${(n[k] || 0) > (o.T[k] || 0) ? 'more' : 'less'} ${l}`
                .replace('more line', 'higher line')
                .replace('less line', 'deeper line')
                .replace('more passing', 'longer passing')
                .replace('less passing', 'shorter passing')
            );
        if (ch.length) {
          LV.mark(
            ch.join(', ').replace(/^./, c => c.toUpperCase()),
            o.M
          );
          sayIt('You draw something in the air. Pat draws it again, properly.');
        }
        scoreUp();
      }
    }
  );
};
act.ldial = (k, v) => {
  LV.retactic(st.me, { [k]: +v }, true);
  act.tacs();
};
act.lsh = f => {
  f = +f;
  const v = st.v,
    me = st.me,
    sl = SHAPES[f].s,
    xi = v.xi[me],
    P = S.G.P;
  if (v.T[me].sh === f) return;
  /* the same men, moved to where they fit best */ const old = [...xi],
    pool = [...Array(10).keys()].map(k => k + 1),
    to = {};
  for (const k of pool) {
    let b = -1,
      bv = -1;
    for (const j of pool)
      if (!(j in to)) {
        const s = old[j] < 0 ? 0 : (P.ab[old[j]] / 10) * suits(old[j], sl[k].p);
        if (s > bv) {
          bv = s;
          b = j;
        }
      }
    to[b] = k;
  }
  const M = v.M,
    cp = (A, n) => {
      const s = A.slice(me * 11 * n, (me * 11 + 11) * n);
      for (const j in to) for (let q = 0; q < n; q++) A[(me * 11 + to[j]) * n + q] = s[j * n + q];
    };
  for (const [A, n] of [
    [M.px, 1],
    [M.py, 1],
    [M.on, 1],
    [M.fit, 1],
    [M.fitk, 1],
    [M.yel, 1],
    [M.ps, E.NS]
  ])
    cp(A, n);
  for (const j in to) {
    xi[to[j]] = old[j];
    if (v.who[old[j]]) v.who[old[j]].j = to[j];
  }
  LV.retactic(me, { sh: f, move: {}, arrow: {} }, true);
  act.tacs();
};
let outJ = null;
act.subs = () => {
  const v = st.v,
    me = st.me,
    P = S.G.P,
    left = v.max - v.used[me];
  if (left <= 0) return toast('No changes left. This is your lot.');
  outJ = null;
  const sl = SHAPES[v.T[me].sh].s;
  slip(
    `<h2>Who comes off?</h2><p class="soft" style="margin:4px 0 6px">${plural(left, 'change')} left</p>${v.xi[me]
      .map((i, j) => {
        const p = me * 11 + j;
        if (!v.M.on[p] || i < 0) return '';
        const [rt] = LV.rate(i);
        return `<button class="row pl" style="grid-template-columns:32px 1fr 62px 38px" data-a="off:${j}"><span class="pos">${POS[sl[j].p]}</span><span><b>${esc(name(i))}</b><small>${v.cards[i] === 'y' ? 'Booked. ' : ''}${v.M.fitk[p] < 1 ? '<span class="bad">Hurt</span>' : ''}</small></span><span>${bar(v.M.fit[p], 60, 74)}<small style="margin-top:2px">legs</small></span><b class="r num">${rt.toFixed(1)}</b></button>`;
      })
      .join('')}`
  );
};
act.off = j => {
  const v = st.v,
    me = st.me,
    P = S.G.P;
  outJ = +j;
  const i = v.xi[me][outJ],
    sp = SHAPES[v.T[me].sh].s[outJ].p;
  const l = v.sub[me]
    .filter(x => (outJ ? P.p1[x] : P.p1[x] === 0 || true))
    .sort((a, b) => P.ab[b] * suits(b, sp) - P.ab[a] * suits(a, sp));
  slip(
    `<h2>${esc(last(i))} off. Who's on?</h2>${l.map(x => `<button class="row pl" style="grid-template-columns:34px 1fr 40px" data-a="onn:${x}"><span class="pos">${posS(x)}</span><span><b>${esc(name(x))}</b><small>${suits(x, sp) < 0.93 ? 'Out of position' : `Fresh. ${Math.floor(age(x))}`}</small></span><span class="lv r">${Math.round((P.ab[x] / 10) * suits(x, sp))}</span></button>`).join('')}<div class="btns"><button class="btn alt sm" data-a="subs">Somebody else comes off</button></div>`,
    { keep: false }
  );
};
act.onn = x => {
  const v = st.v,
    me = st.me,
    out = v.xi[me][outJ],
    b = LV.snap(),
    t = v.M.t;
  LV.swap(me, outJ, +x);
  LV.mark(`${last(+x)} for ${last(out)}`, b);
  if (t < 2700 && v.M.fitk[me * 11 + outJ] >= 1 && chance(0.6)) G_.remember(out, 'dropped');
  st.view.names?.(v.xi);
  shut();
  sayIt(`${last(+x)} on for ${last(out)}.`);
  scoreUp();
  st.hold = 0;
};
async function hurtMan(r) {
  const v = st.v,
    me = st.me,
    i = r.i;
  if (v.used[me] >= v.max || !v.sub[me].length) {
    sayIt(`${last(i)} is hurt, and there's nobody left. He's staying on one leg.`, 1);
    return wait(2000);
  }
  if (st.fast) {
    act_sub(r.p % 11);
    return;
  }
  st.hold = 1;
  outJ = r.p % 11;
  act.off(outJ);
  $('.slip h2').textContent = `${last(i)} is hurt`;
  const b = $('.slip .btns');
  if (b) b.innerHTML = `<button class="btn alt sm" data-a="stay">Leave him on. He says he's fine</button>`;
  slip.done = () => {
    if (st) st.hold = 0;
  };
  await free();
}
act.stay = () => {
  shut();
  if (st) st.hold = 0;
  sayIt("He says he's fine. He is not fine.");
};
function act_sub(j) {
  const v = st.v,
    me = st.me,
    P = S.G.P,
    sp = SHAPES[v.T[me].sh].s[j].p,
    c = v.sub[me].slice().sort((a, b) => P.ab[b] * suits(b, sp) - P.ab[a] * suits(a, sp))[0];
  if (c != null) LV.swap(me, j, c);
}
// ---------- half-time
const STATS = [
  ['shot', 'Shots'],
  ['sot', 'On target'],
  ['xg', 'Goals the chances deserved'],
  ['corner', 'Corners'],
  ['foul', 'Fouls']
];
const statRows = () => {
  const me = st.me,
    p = LV.poss();
  /* home on the left, away on the right, us in our colours wherever we are */
  const col = k => (k === me ? 'var(--club)' : '#a9aeb0');
  const r = (l, a, b, f = x => Math.round(x)) => {
    const t = a + b || 1;
    return `<div style="padding:7px 0"><div style="display:flex;justify-content:space-between;font-size:15px"><b class="num">${f(a)}</b><span class="soft">${l}</span><b class="num">${f(b)}</b></div><div style="display:grid;grid-template-columns:${a + b ? Math.max(0.02, a / t) : 1}fr ${a + b ? Math.max(0.02, b / t) : 1}fr;gap:3px;margin-top:4px"><i style="height:6px;background:${a + b ? col(0) : '#a9aeb0'};border-radius:3px"></i><i style="height:6px;background:${a + b ? col(1) : '#a9aeb0'};border-radius:3px"></i></div></div>`;
  };
  return (
    `<div class="soft" style="display:flex;justify-content:space-between;font-size:13.5px"><span>${esc(st.h.s)}</span><span>${esc(st.a.s)}</span></div>` +
    r('Possession', p, 100 - p, x => x + '%') +
    STATS.map(([k, l]) => {
      const s = LV.stat(k);
      return r(l, s[0], s[1], k === 'xg' ? x => x.toFixed(1) : undefined);
    }).join('')
  );
};
async function half(et) {
  if (et || (st.fast && st.speed === 3 && !st.askHalf)) {
    st.askHalf = 0;
    if (et) return;
  }
  whistle(1);
  st.hold = 1;
  $('#ck1').textContent = 'HT';
  const v = st.v,
    M = v.M,
    me = st.me,
    a = M.g[me],
    b = M.g[1 - me];
  st.talked = 0;
  const body = () =>
    `<h2>Half-time</h2><p style="font-size:20px;font-weight:700;margin:6px 0 4px">${esc(st.h.s)} ${M.g[0]}, ${esc(st.a.s)} ${M.g[1]}</p>${statRows()}<div id="htn" class="lap" style="margin:12px 0 4px"><p>Nish is counting.</p></div>${st.talked ? `<div class="said"><b>${esc(st.talked[0])}</b>${esc(st.talked[1])}</div>` : `<h3 class="sub">What do you say?</h3>${G_.TALKS.map(t => `<button class="pick" data-a="talkt:${t.k}"><span>${t.l}<br><small class="soft" style="font-weight:450">${t.d}</small></span></button>`).join('')}`}<div class="btns"><button class="btn" data-a="second">Second half</button><div class="btns two" style="margin:0"><button class="btn alt sm" data-a="htsub">Change a man</button><button class="btn alt sm" data-a="httac">Change the plan</button></div></div>`;
  st.htBody = body;
  const show = () => {
    slip(body(), {
      done: () => {
        if (st && !st.sub) st.hold = 0;
      }
    });
    nishHalf();
  };
  st.show = show;
  show();
  await free2();
}
const free2 = () =>
  new Promise(r => {
    const f = () => {
      if (!st) return;
      if (!st.hold && !open_()) return r();
      setTimeout(f, 120);
    };
    f();
  });
async function nishHalf() {
  const v = st.v,
    me = st.me;
  if (st.htx) {
    const e = $('#htn');
    if (e) e.innerHTML = st.htx;
    if (st.htg === v.calls) return;
  }
  st.htg = v.calls;
  try {
    const l = await H.look([], [{ t: 2700, M: E.clone(v.M) }], me, 0);
    const [, w, d] = l.line[0];
    if (!st) return;
    st.htx = `<p style="color:#dce8f1"><b>Nish:</b> as it stands we win ${pct(w)} of these and draw ${pct(d)}.</p>`;
    const e = $('#htn');
    if (e) e.innerHTML = st.htx;
  } catch {
    const e = $('#htn');
    if (e) e.remove();
  }
}
act.talkt = k => {
  const v = st.v,
    me = st.me,
    d = v.M.g[me] - v.M.g[1 - me],
    b = LV.snap(),
    [t, x] = G_.talk(k, d, st.fav);
  v.M.boost[me] += x;
  E.tire(v.M);
  LV.mark(`Team talk: ${G_.TALKS.find(q => q.k === k).l.toLowerCase()}`, b);
  st.talked = [G_.TALKS.find(q => q.k === k).l, t];
  $('.slip .in').innerHTML = st.htBody();
  nishHalf();
};
act.second = () => {
  st.hold = 0;
  shut();
  whistle();
  st.t = 2700;
};
act.htsub = () => {
  st.sub = 1;
  act.subs();
  slip.done = back2;
};
act.httac = () => {
  st.sub = 1;
  act.tacs();
  const f = slip.done;
  slip.done = () => {
    f?.();
    back2();
  };
};
const back2 = () => {
  if (!st) return;
  st.sub = 0;
  setTimeout(() => st?.show?.(), 300);
};
// ---------- twelve yards
async function pens() {
  const p = LV.penalties(),
    v = st.v;
  const row = (s, n) =>
    `<div style="display:flex;gap:7px;align-items:center;margin:7px 0;min-height:30px"><b style="width:52px">${esc(s ? st.a.k : st.h.k)}</b>${p.log
      .slice(0, n)
      .filter(x => x[0] === s)
      .map(
        x =>
          `<span style="width:20px;height:20px;border-radius:10px;background:${x[2] ? '#46c07e' : '#d8473c'};display:inline-block"></span>`
      )
      .join('')}</div>`;
  st.hold = 1;
  const say = n => {
    const x = p.log[n - 1];
    return x
      ? `${last(x[1])}: ${x[2] ? pick(['scores.', 'buries it.', 'sends the keeper the wrong way.', 'just creeps in.']) : pick(['saved!', 'over the bar.', 'hits the post!', 'the keeper guessed right.'])}`
      : "Pat can't look. Pat is describing the car park to you.";
  };
  for (let n = 0; n <= p.log.length; n++) {
    slip(`<h2>Penalties</h2>${row(0, n)}${row(1, n)}<p class="body" style="min-height:52px">${esc(say(n))}</p>`, { keep: n > 0 });
    if (n) p.log[n - 1][2] ? thump(0.7) : swell('ooh');
    await wait(n ? 1150 : 1700);
  }
  slip(
    `<h2>${p.a > p.b === (st.me === 0) ? 'You win on penalties' : 'Out on penalties'}</h2>${row(0, 99)}${row(1, 99)}<p class="body">${p.a}–${p.b}. ${p.a > p.b === (st.me === 0) ? "You run on to the pitch. You don't remember deciding to." : 'Nobody says anything on the bus until Watford.'}</p>`,
    { keep: true }
  );
  await wait(2200);
  st.hold = 0;
  shut();
  await wait(300);
}
// ---------- the whistle goes
function ft() {
  const G = S.G,
    v = st.v,
    me = st.me,
    day = G.day;
  st.view.dispose();
  crowdOff();
  const f = LV.finish(),
    M = v.M,
    g = [M.g[me], M.g[1 - me]],
    pw = v.pens ? v.pens.a > v.pens.b === (me === 0) : null,
    res = g[0] > g[1] ? 'W' : g[0] < g[1] ? 'L' : pw == null ? 'D' : pw ? 'W' : 'L';
  st.res = res;
  st.g = g;
  st.f = f;
  const goals = M.ev.filter(e => e[1] === EV.GOAL);
  st.goals = goals.map(e => ({ s: e[2] < 11 ? 0 : 1, i: st.whoAt?.(e) ?? null, e }));
  const mine = f.rs.filter(x => x.s === me);
  st.mine = mine;
  const w = mine.filter(x => x.a[E.ST.goal] > 0);
  const fr = G.cp[v.id].t === 'F';
  if (!fr && res === 'W' && g[0] - g[1] === 1 && w.length) G_.remember(w[0].i, 'hero');
  const pic =
    st.pics.filter(p => p.mine && !p.miss).at(-1) || (res === 'L' ? st.pics.filter(p => !p.miss).at(-1) : null) || st.pics.at(-1);
  if (pic) {
    const id = G.mid++;
    Save.putPic(id, pic.b);
    st.pic = URL.createObjectURL(pic.b);
    st.pi = pic;
    G.album.unshift({ id, d: day, cap: `${st.h.k} ${M.g[0]}–${M.g[1]} ${st.a.k}` });
    while (G.album.length > 40) {
      const x = G.album.pop();
      /* the ones stuck in a season review stay */
      if (!G.my.yrs?.some(y => y.pic === x.id)) Save.delPic(x.id);
    }
  }
  const story = report(st, res, g, pw);
  G.front = { d: day, h: story.h, p: story.p[0] };
  st.story = story;
  st.hind = H.look(
    v.marks,
    st.snaps.filter((_, k, a) => a.length < 16 || k % 2 === 0 || k === a.length - 1),
    me,
    v.dec
  ).catch(e => {
    console.warn(e);
    return null;
  });
  if (!fr) {
    const s0 = st;
    st.hind.then(r => r && S.G === G && tally(r, s0));
  }
  const worst = mine.filter(x => x.m > 60 && G.P.p1[x.i]).sort((a, b) => a.r - b.r)[0];
  st.reg =
    worst && worst.r < 6.5 && v.start[me].includes(worst.i)
      ? H.regret(st.M0, me, v.start[me], G.sub, G.tac.sh, worst.i, v.ease[me]).catch(() => null)
      : null;
  const comp = v.m;
  st.comp = compName(v.id, comp);
  /* the world moves on a day before you've found your coat */ G_.wrapMatch();
  Save.save();
  el().innerHTML = `<div class="newspage back"><div class="mast">The Gazette</div><div class="rule"><span>${fmtL(day)}</span><span>Back page</span></div><h2>${esc(story.h)}</h2><div class="spread ${st.pic ? '' : 'nopic'}">${st.pic ? `<div class="g-pic"><img class="ph" src="${st.pic}" alt="${esc(story.cap)}"><p class="cap">${esc(story.cap)}</p></div>` : ''}<div class="g-tale"><p class="res" style="font-weight:800;font-stretch:76%;font-size:24px;line-height:1.05;margin:4px 0 8px">${esc(st.h.s)} ${M.g[0]}, ${esc(st.a.s)} ${M.g[1]}${v.pens ? ` <small>(${v.pens.a}–${v.pens.b} on penalties)</small>` : ''}</p><div class="txt">${story.p.map(p => `<p>${esc(p)}</p>`).join('')}</div></div><div class="g-marks"><h3 class="sub">Marks out of ten</h3>${mine
    .sort((a, b) => b.r - a.r)
    .map(
      x =>
        `<button class="row" style="grid-template-columns:1fr auto 40px;min-height:42px;border-color:#c9c7c0" data-a="man:${x.i}"><b>${esc(name(x.i))}</b><small>${[x.a[E.ST.goal] ? plural(x.a[E.ST.goal], 'goal') : '', x.a[E.ST.asst] >= 1 ? plural(Math.round(x.a[E.ST.asst]), 'assist') : '', x.a[E.ST.red] ? 'sent off' : x.a[E.ST.yel] ? 'booked' : ''].filter(Boolean).join(', ')}</small><b class="r num">${x.r.toFixed(1)}</b></button>`
    )
    .join(
      ''
    )}</div><div class="g-nums"><h3 class="sub">The numbers</h3>${statRows()}</div></div><div class="btns"><button class="btn" data-a="hindp">See it with hindsight</button><button class="btn alt" data-a="mddone">Back to the desk</button></div></div>`;
}
act.mddone = () => {
  const d = st.done;
  if (st.pic) setTimeout(u => URL.revokeObjectURL(u), 5000, st.pic);
  close();
  LV.drop();
  d();
};
// ---------- hindsight
act.hindp = async () => {
  const G = S.G,
    e = el();
  e.innerHTML = `<div class="sheetpage walnut hindpage"><div class="lap" id="hp"><h3 style="font-size:26px">Hindsight</h3><p style="margin:8px 0 16px">Nish is playing the match again without you in it. It takes a moment. He's sorry.</p><div class="spin"></div></div></div>`;
  const r = await st.hind,
    rg = await st.reg;
  if (!st) return;
  const p = $('#hp');
  if (!p) return;
  if (!r) {
    p.innerHTML =
      '<h3>Hindsight</h3><p style="margin:10px 0">The laptops overheated. We\'ll never know.</p><div class="btns"><button class="btn" data-a="mddone">Back to the desk</button></div>';
    return;
  }
  const fr = st.v.q.t === 'F';
  const tot = r.out.reduce((a, x) => a + x.d, 0);
  p.innerHTML = `<div class="h-l"><h3 style="font-size:26px">Hindsight</h3><p style="margin-top:6px">Our chance of winning, minute by minute.</p><canvas id="wl" width="700" height="${fit.two ? 430 : 300}" style="width:100%;margin:8px 0 2px;display:block"></canvas>${r.out.length ? `<p style="margin:8px 0 2px;color:#fff;font-size:17px">${!r.out.some(x => x.sure) ? `Nothing you did today can be told apart from luck. ${r.out.length > 1 ? 'He tried each of them.' : 'He did try.'}` : tot > 0.15 ? `Your decisions were worth ${sgn2(tot)} points today. You were a genius.` : tot > 0.03 ? `Your decisions helped: ${sgn2(tot)} points.` : tot > -0.03 ? 'Your decisions made no difference. It was a lovely coat, though.' : tot > -0.15 ? `Your decisions cost ${Math.abs(tot).toFixed(2)} points. Sorry.` : `Your decisions cost ${Math.abs(tot).toFixed(2)} points. Pat would like to say he said so.`}</p>` : '<p style="margin:8px 0;color:#fff">You made no changes. Nish respects that. He also has nothing to do now.</p>'}</div><div class="h-r">${r.out.map(x => `<div style="border-top:1px solid #2a3c4c;padding:11px 0"><div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline"><b style="color:#fff;font-size:16px">${LV.minute(x.t, x.half)}' ${esc(x.what)}</b><b style="font-size:19px;color:${!x.sure ? '#dce8f1' : x.d > 0.02 ? '#7fe0a6' : x.d < -0.02 ? '#ff9f94' : '#dce8f1'}">${sgn2(x.d)}</b></div><p>${x.sure ? `Without it: ${pct(x.wa)} to win from there. With it: ${pct(x.wb)}.` : 'Too close to call.'} ${verdict(x.d, x.sure)}</p></div>`).join('')}${fr && r.out.length ? `<p style="border-top:1px solid #2a3c4c;padding:11px 0">It was a friendly, so none of this goes on your record. He's written it down somewhere else.</p>` : ''}${rg ? `<div style="border-top:1px solid #2a3c4c;padding:11px 0"><b style="color:#fff;font-size:16px">What if you'd started ${esc(last(rg.inn))}?</b><p>Instead of ${esc(last(rg.bad))}, from kick-off: ${pct(rg.a)} to win becomes ${pct(rg.b)}. ${rg.b > rg.a + 0.03 ? 'You knew that. Now.' : rg.b < rg.a - 0.02 ? 'Worse. You were right all along.' : 'Same thing. Sleep well.'}</p></div>` : ''}<div class="btns"><button class="btn" data-a="mddone">Back to the desk</button></div></div>`;
  graph($('#wl'), r);
};
/* what your calls were worth goes in the book */
function tally(r, s) {
  const h = S.G.hs;
  for (const x of r.out) {
    h.n++;
    h.pts += x.d;
    if (s.v.q.t === 'L') h.lp = (h.lp ?? h.pts - x.d) + x.d;
    const gl = `${LV.minute(x.t, x.half)}', against ${s.op.s}`,
      e = { d: x.d, t: `${x.what} (${gl}): ${sgn2(x.d)} points` };
    h.log.unshift({ w: x.what, d: x.d, g: gl });
    if (!x.sure) continue;
    if (!h.best || x.d > h.best.d) h.best = e;
    if (!h.worst || x.d < h.worst.d) h.worst = e;
    if (x.d > 0 && !(h.sb?.d >= x.d)) h.sb = e;
    if (x.d < 0 && !(h.sw?.d <= x.d)) h.sw = e;
  }
  h.log.length = Math.min(40, h.log.length);
  Save.save();
}
const verdict = (d, sure) =>
  !sure
    ? pick(["He can't tell. Some weeks nobody can.", "It's inside the wobble.", 'He ran it again and got the same shrug.'])
    : d > 0.2
    ? pick(['Frame that one.', "He's printed it out."])
    : d > 0.06
      ? pick(['Good call.', "He's nodding."])
      : d > -0.06
        ? pick(['Fine.', 'It was something to do with your hands.'])
        : d > -0.2
          ? pick(['Not your best.', "We won't tell the chair."])
          : pick(['Oh dear.', "He's turned that laptop to the wall."]);
function graph(c, r) {
  if (!c) return;
  const x = c.getContext('2d'),
    W_ = c.width,
    H_ = c.height,
    T = Math.max(5700, ...r.line.map(p => p[0])),
    X = t => 46 + (t / T) * (W_ - 60),
    Y = v => H_ - 34 - v * (H_ - 54);
  x.font = '600 20px Archivo';
  x.fillStyle = '#7f95a5';
  x.strokeStyle = '#24394a';
  x.lineWidth = 2;
  for (const v of [0, 0.5, 1]) {
    x.beginPath();
    x.moveTo(46, Y(v));
    x.lineTo(W_ - 14, Y(v));
    x.stroke();
    x.fillText(v * 100 + '', v === 1 ? 4 : v ? 14 : 24, Y(v) + 7);
  }
  for (const m of [15, 30, 45, 60, 75, 90]) x.fillText(m + "'", X(m * 60) - 14, H_ - 8);
  const pts = r.line.concat([[st.v.M.t, st.res === 'W' ? 1 : 0]]);
  x.strokeStyle = '#69d39c';
  x.lineWidth = 5;
  x.lineJoin = 'round';
  x.beginPath();
  pts.forEach((p, k) => (k ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1]))));
  x.stroke();
  const at = t => {
    const k = pts.findIndex(p => p[0] >= t);
    if (k < 1) return pts.at(k ? -1 : 0)[1];
    const [a, b] = [pts[k - 1], pts[k]];
    return b[0] > a[0] ? a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]) : b[1];
  };
  for (const g of st.goals) {
    const mine = g.s === st.me;
    x.fillStyle = mine ? '#fff' : '#ff8a7d';
    x.beginPath();
    x.arc(X(g.e[0]), Y(at(g.e[0])), 9, 0, 7);
    x.fill();
  }
  for (const o of r.out) {
    x.fillStyle = '#ffd35c';
    const a = X(o.t),
      b = Y(at(o.t));
    x.beginPath();
    x.moveTo(a, b - 12);
    x.lineTo(a + 11, b);
    x.lineTo(a, b + 12);
    x.lineTo(a - 11, b);
    x.fill();
  }
}
// ---------- tomorrow's back page
function report(st, res, g, pw) {
  const v = st.v,
    G = S.G,
    me = C(G.me).s,
    op = st.op.s,
    [a, b] = g,
    d = a - b,
    P = G.P,
    best = st.f.rs.filter(x => x.s === st.me).sort((x, y) => y.r - x.r)[0],
    sc = st.f.rs.filter(x => x.s === st.me && x.a[E.ST.goal] > 0).sort((x, y) => y.a[E.ST.goal] - x.a[E.ST.goal]),
    os = st.f.rs.filter(x => x.s !== st.me && x.a[E.ST.goal] > 0).sort((x, y) => y.a[E.ST.goal] - x.a[E.ST.goal]),
    G1 = v.M.ev.filter(e => e[1] === EV.GOAL),
    lateW = G1.length && G1.at(-1)[0] > 5100 ? (G1.at(-1)[2] < 11 ? 0 : 1) : -1,
    late = lateW === st.me ? 1 : lateW === 1 - st.me ? -1 : 0,
    three = sc[0]?.a[E.ST.goal] >= 3,
    away = st.me === 1;
  const n = i => last(i),
    U = s => s.toUpperCase();
  let h;
  const fr = v.q.t === 'F';
  if (fr && three !== true && Math.abs(d) < 4)
    h =
      d > 0
        ? pick([`${me} win, for no reason`, 'Good legs, good lungs', 'A nice run-out', `${n(best.i)} looks ready`])
        : d < 0
          ? pick([`It doesn't count, say ${me}`, 'Only a friendly', 'Good to get that out of the way', `${op} not that friendly`])
          : pick(['Friendly stays friendly', 'Both sides get some air', 'Nobody hurt, nobody happy']);
  else if (pw != null)
    h = pw
      ? pick([`${me} hold their nerve`, `Twelve yards from heaven`, `Spot on`])
      : pick([`${me} miss out`, `Spot of bother`, `Out, on penalties, again`]);
  else if (three) h = pick([`${n(sc[0].i)} takes the ball home`, `Three for ${n(sc[0].i)}`]);
  else if (d >= 4)
    h = pick([
      `${me} run riot`,
      `${['', '', '', '', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][Math.min(9, a)] || a} and easy`,
      `Mercy!`,
      `${op} taken apart`
    ]);
  else if (d <= -4) h = pick([`${me} in pieces`, `Don't look`, `${b} reasons to go home early`, `Horror show`]);
  else if (late === 1 && d >= 0 && d <= 1)
    h = pick([`At the death!`, `${n(LV.pid(G1.at(-1)[2]))} at the last`, `Late, late show`, `Last bus, first class`]);
  else if (late === -1 && d <= 0 && d >= -1)
    h = pick([
      `Cruel`,
      `So close, ${me}`,
      `The ${Math.min(90, Math.floor(G1.at(-1)[0] / 60) + 1)}th minute`,
      `Ninety minutes is a long time`
    ]);
  else if (d > 1)
    h = pick([
      `${me} stroll it`,
      `Job done`,
      `Too good`,
      `${n(best.i)} runs the show`,
      away ? `Smash and drive home` : `Lights, camera, ${me}`,
      `Never in doubt`,
      `${op} sent packing`,
      `Feet up by the hour`
    ]);
  else if (d === 1)
    h = pick([
      `${sc[0] ? n(sc[0].i) : me} does it`,
      `Just enough`,
      `${me} edge it`,
      `One will do`,
      `Winning ugly, still winning`,
      `Three points, one fingernail`,
      `By the skin of their shins`,
      `Phew`
    ]);
  else if (d === 0)
    h =
      a === 0
        ? pick([`Nil, nil, nothing`, `Ninety minutes, no goals`, `Bring a book`, `Goalless and breathless`])
        : a > 2
          ? pick([`Did you see that?`, `${a}–${b} and breathe`, `Bonkers`])
          : pick([`All square`, `Honours even`, `A point each, and home for tea`, `Shared`, `Nothing between them`, `Half a loaf`, `Level best`]);
  else if (d === -1) h = pick([`Not quite`, `${me} fall short`, `${os[0] ? n(os[0].i) : op} the difference`, `Close, no prize`, `So near, so what`, `One short`, `Beaten, just`]);
  else h = pick([`Second best`, `${op} too strong`, `A long way back`, `${os[0] ? n(os[0].i) : op} hurts ${me}`, `One to forget`, `${me} left standing`, `Long coach, short highlights`]);
  const mn = e => LV.minute(e[0], e[0] > 5400 && v.M.half > 2 ? 4 : e[0] > 2700 ? 2 : 1),
    nm = e => st.gn?.[e[0]] || n(LV.pid(e[2]));
  const list = G1.map(e => `${n(whoScored(e))} (${mn(e)})`);
  const p = [];
  const gate =
    away || v.m[6] === 'n'
      ? Math.round(
          st.h.cap * (v.m[6] === 'n' ? 0.97 : Math.min(0.995, W.full(st.h, G.cp[v.id], 55, v.m) + (hash(v.k, 5) - 0.5) * 0.06))
        )
      : G.gate || Math.round(st.h.cap * 0.8);
  p.push(
    Cap(
      `${G1.length ? `${list.slice(0, 5).join(', ')}${list.length > 5 ? ` and ${list.length - 5} more` : ''} scored in front of ${gate.toLocaleString('en-GB')} at ${st.h.gr || st.h.s}.` : `Nobody scored in front of ${gate.toLocaleString('en-GB')} at ${st.h.gr || st.h.s}, although several people tried.`} ${best ? `${name(best.i)} was the best man in a ${me} shirt.` : ''}`
    )
  );
  const xa = LV.stat('xg'),
    ex = xa[st.me] - xa[1 - st.me];
  p.push(
    fr
      ? pick([
          'It was a friendly. It was, on the whole, friendly.',
          'It counted for nothing. The man running the raffle took it very seriously.',
          `Nobody gets points for this. Somebody should have told the bench.`,
          `${G.my.n} said the result didn't matter, and asked twice what the result was.`
        ])
      : ex > 0.8 && d <= 0
        ? pick([
            `${me} made the better chances and will wonder, all the way home, how that happened.`,
            `On another day ${me} win this comfortably. It was not another day.`
          ])
        : ex < -0.8 && d >= 0
          ? pick([
              `${op} had the better of it. ${G.my.n} was seen thanking the goalkeeper, the crossbar and a steward.`,
              `It should have been different. ${me} aren't going to ring anybody about it.`
            ])
          : d > 0
            ? pick([
                `${G.my.n} spent the last ten minutes pointing at things. It seemed to work.`,
                `“I never doubted it,” said nobody in the dugout.`,
                away
                  ? `The away end sang. The home end remembered it had left the oven on.`
                  : `The whole ground sang on the way out, in at least three keys.`,
                away
                  ? `They clapped ${me} back onto the bus, and one man clapped the bus.`
                  : `${op} asked for the ball back at the end, as a souvenir. It was the only time they'd had it.`,
                `${G.my.n} said the lads were “magnificent”, then “fine”, then asked who had moved the car.`,
                `The assistant, Pat Dunmore, was seen smiling. A steward has been told.`,
                `It wasn't always pretty. Nobody has asked for it to be done again more nicely.`
              ])
            : d < 0
              ? pick([
                  `${G.my.n} shook every hand there was to shake and then stood for a while, facing the wrong way.`,
                  `The board watched from row A. Nobody touched the sandwiches.`,
                  `${G.my.n} was asked for three positives. He is still thinking about the second.`,
                  away ? `It's a long way home from ${st.h.s}, and tonight it's longer.` : `They left in ones and twos. The man with the drum left it on his seat.`,
                  `“We go again,” said ${G.my.n}. Nobody asked where.`,
                  `Pat Dunmore said he'd seen it coming. He says that every week, and he's usually right.`
                ])
              : pick([
                  `Neither side did enough to win and both did enough to lose.`,
                  `A draw was fair, in the way that rain is fair.`,
                  `Both managers called it a good point. They can't both be right.`,
                  `${G.my.n} said it was one point gained. The table says it was two dropped, but the table is like that.`,
                  `Everybody went home with something, and nobody could say what it was.`
                ])
  );
  if (v.calls) {
    const w = v.marks.at(-1);
    p.push(
      `The talking point: ${w.what
        .replace(/^“|”$/g, '')
        .replace(/^./, c => (/ for /.test(w.what) ? c : c.toLowerCase()))
        .replace(
          /[.!]$/,
          ''
        )}${/ for /.test(w.what) ? `, on ${LV.minute(w.t, w.half)} minutes` : ''}. The phone-ins open at six.`.replace(
        'The talking point: team talk',
        'The talking point: the half-time team talk'
      )
    );
  }
  const pc = st.pi;
  const cap = pc
    ? pc.miss
      ? `${n(pc.who)} goes close for ${pc.mine ? me : op}`
      : `${n(pc.who)} makes it ${pc.g[0]}–${pc.g[1]}, minute ${LV.minute(pc.t, pc.half)}`
    : '';
  return { h: Cap(h), p, cap: Cap(cap) };
}
/* who was wearing that shirt at the time */
const whoScored = e => {
  const v = st.v,
    s = e[2] < 11 ? 0 : 1,
    j = e[2] % 11;
  const g = st.v.goalBy?.get(e);
  return g ?? v.xi[s][j];
};
