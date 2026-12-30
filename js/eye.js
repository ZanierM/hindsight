// What the cameras saw, boiled down: every shot, every pass, who stood where. All of it is counted off the match that was played, frame by frame.
import { S, C, clamp, last, sum, POS } from './core.js';
import { EV, ST } from './match.js';
import { SHAPES } from './squad.js';
import * as LV from './live.js';

export const GX = 12,
  GY = 8,
  L = 105,
  W = 68;
const KEEP = 6,
  r1 = v => Math.round(v * 10) / 10,
  OUT = { [EV.GOAL]: 'g', [EV.SAVE]: 's', [EV.WIDE]: 'w', [EV.POST]: 'p', [EV.BLOCK]: 'b' };
export const HOW = { g: 'Goal', s: 'Saved', w: 'Missed', p: 'Hit the post', b: 'Blocked' };
export const KIND = {
  pen: 'Penalty',
  fk: 'Free kick',
  head: 'Header',
  one: 'One against one',
  far: 'From outside the box',
  near: 'Shot'
};
const kindOf = x =>
  x.pen ? 'pen' : x.fk ? 'fk' : x.head ? 'head' : x.one ? 'one' : Math.hypot(L - x.X, x.Y - 34) > 18 ? 'far' : 'near';
/* which half each frame belongs to: the clock goes back a bit when they come out again */
const halves = l => {
  let h = 1,
    p = -1;
  return l.map(t => {
    if (t < p - 20) h++;
    p = t;
    return h;
  });
};
/* who had that shirt on at that minute */
function wearer(v) {
  const by = Array.from({ length: 22 }, () => []);
  for (const k in v.who) {
    const w = v.who[k];
    by[w.s * 11 + w.j].push([w.on ? w.on * 60 : 0, +k]);
  }
  by.forEach(l => l.sort((a, b) => a[0] - b[0]));
  return (p, t) => {
    if (p < 0) return -1;
    let i = -1;
    for (const [on, k] of by[p]) if (on <= t + 30 || i < 0) i = k;
    return i;
  };
}
const pack = (a, top) => {
  const m = top || Math.max(1, ...a);
  return a.map(x => Math.min(35, Math.round((x / m) * 35)).toString(36)).join('');
};
export const open = s => [...s].map(c => parseInt(c, 36) / 35);
/* the whole match, small enough to keep */
/* chances are kept in hundredths of a goal and read out in tenths. One way of doing it, for every page */
export const tenths = h => (Math.round(Math.round(h) / 10) / 10).toFixed(1);
export function digest(v = LV.V, me = v.me) {
  const M = v.M,
    who = wearer(v),
    F = M.fr || [],
    FH = halves(F.map(f => f.t)),
    EH = halves(M.ev.map(e => e[0])),
    d = {
      c: S.G.me,
      o: v.m[me ? 1 : 2],
      h: me ? 0 : 1,
      d: v.m[0],
      id: v.id,
      g: [M.g[me], M.g[1 - me]],
      sh: [],
      ev: [],
      t: Math.round(M.t),
      hf: M.half
    };
  const side = p => (p < 11 === (me === 0) ? 0 : 1);
  /* shots, all seen as if everybody were going left to right */
  M.ev.forEach((e, n) => {
    const [t, k, p, q, x] = e;
    if (OUT[k] && x && x.xg != null)
      d.sh.push([
        Math.round(t),
        EH[n],
        side(p),
        who(p, t),
        r1(x.X),
        r1(x.Y),
        Math.round(x.xg * 100),
        OUT[k],
        kindOf(x),
        k === EV.GOAL && x.as >= 0 ? who(x.as, t) : -1
      ]);
    if (k === EV.RED) d.ev.push([Math.round(t), EH[n], 'red', side(p), last(who(p, t))]);
    if (k === EV.INJ) d.ev.push([Math.round(t), EH[n], 'inj', side(p), last(who(p, t))]);
  });
  for (const k in v.who) {
    const w = v.who[k];
    if (w.on && side(w.s * 11) === 1) d.ev.push([w.on * 60, w.on > 45 ? 2 : 1, 'osub', 1, last(+k)]);
  }
  for (const m of v.marks) d.ev.push([Math.round(m.t), m.half, m.kind, 0, m.what]);
  d.ev.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  /* where they stood: with the ball, without it, before half-time and after it */
  const cell = (x, y) => clamp(Math.floor((x / L) * GX), 0, GX - 1) * GY + clamp(Math.floor((y / W) * GY), 0, GY - 1),
    N = GX * GY,
    team = [0, 1].map(() => [0, 1].map(() => [0, 1].map(() => new Float32Array(N)))),
    men = {},
    pas = {},
    prog = {},
    rec = {};
  F.forEach((f, n) => {
    const w = clamp(f.dt || 1, 0.3, 6),
      hf = FH[n] > 1 ? 1 : 0;
    for (let p = 0; p < 22; p++) {
      if (!f.on[p]) continue;
      const s = side(p),
        ball = f.k === (p < 11 ? 0 : 1) ? 0 : 1,
        x = p < 11 ? f.px[p] : L - f.px[p],
        y = p < 11 ? f.py[p] : W - f.py[p],
        c = cell(x, y);
      if (p % 11) team[s][ball][hf][c] += w;
      const i = who(p, f.t);
      if (i < 0) continue;
      const m = (men[i] ||= { s, h: [new Float32Array(N), new Float32Array(N)], a: Array.from({ length: 4 }, () => [0, 0, 0]) });
      m.h[ball][c] += w;
      const q = m.a[ball + hf * 2];
      q[0] += x * w;
      q[1] += y * w;
      q[2] += w;
    }
    if ((f.e === EV.PASS || f.e === EV.THRU || f.e === EV.CROSS) && f.b >= 0 && f.a >= 0 && f.a < 11 === f.b < 11) {
      const a = who(f.a, f.t),
        b = who(f.b, f.t),
        z = F[n - 1];
      if (a < 0 || b < 0) return;
      const k = a + '-' + b;
      pas[k] = (pas[k] || 0) + 1;
      rec[b] = (rec[b] || 0) + 1;
      if (z && (f.a < 11 ? f.bx - z.bx : z.bx - f.bx) > 12) prog[a] = (prog[a] || 0) + 1;
    }
  });
  d.tm = team.map(a => a.map(b => b.map(c => pack([...c]))));
  d.men = {};
  for (const k in v.who) {
    const i = +k,
      m = men[i],
      [rt, a, mn] = LV.rate(i),
      s = side(v.who[k].s * 11);
    d.men[i] = {
      s,
      j: v.who[k].j,
      p: S.G.P.p1[i],
      m: mn,
      r: r1(rt),
      /* passes tried, passes that got there, forward ones, received, shots, chances made, men beaten, times he was stopped, tackles, cut out, lost, crosses that count */
      n: [ST.pass, ST.ok, -1, -2, ST.shot, ST.key, ST.beat, ST.lost, ST.tkl, ST.int].map(q =>
        q === -1 ? prog[i] || 0 : q === -2 ? rec[i] || 0 : Math.round(a[q])
      ),
      x: +a[ST.xg].toFixed(2),
      g: a[ST.goal],
      as: Math.round(a[ST.asst]),
      ...(m
        ? {
            h: s ? pack([...m.h[0]].map((x, q) => x + m.h[1][q])) : m.h.map(x => pack([...x])),
            a: m.a.map(q => (q[2] > 40 ? [Math.round(q[0] / q[2]), Math.round(q[1] / q[2])] : 0))
          }
        : {})
    };
  }
  d.pas = Object.entries(pas)
    .filter(([, n]) => n > 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 90)
    .map(([k, n]) => [...k.split('-').map(Number), n]);
  /* the sums on the side of it */
  const ts = q => [M.ts[me * 13 + q], M.ts[(1 - me) * 13 + q]].map(Math.round);
  d.st = {
    poss: Math.round(me ? 100 - LV.poss() : LV.poss()),
    pass: ts(3),
    ok: ts(4),
    corner: ts(5),
    foul: ts(6),
    left: ts(9),
    mid: ts(10),
    right: ts(11),
    high: ts(12)
  };
  d.sys = [SHAPES[v.T[me].sh].n, SHAPES[v.T[1 - me].sh].n];
  d.du = duels(v, me, who);
  d.say = worked(v, me, d);
  return d;
}
/* one man against one man */
function duels(v, me, who) {
  const o = {};
  for (const [t, k, a, b, x] of v.M.ev) {
    if (k !== EV.BEAT && !(k === EV.LOST && x === 1)) continue;
    const i = who(a, t),
      j = who(b, t);
    if (i < 0 || j < 0) continue;
    const q = (o[i + '-' + j] ||= [i, j, a < 11 === (me === 0) ? 0 : 1, 0, 0]);
    q[4]++;
    if (k === EV.BEAT) q[3]++;
  }
  return Object.values(o)
    .filter(q => q[4] > 2)
    .sort((a, b) => b[4] - a[4])
    .slice(0, 14);
}
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
  num = n => NUM[n] || String(n),
  pl = (n, a, b) => `${num(n)} ${n === 1 ? a : b || a + 's'}`,
  tm = n => (n === 1 ? 'once' : n === 2 ? 'twice' : `${num(n)} times`),
  Cap = s => s.replace(/^./, c => c.toUpperCase());
/* what you asked for, and what came of it. Only things that can be counted */
function worked(v, me, d) {
  const t = v.T0,
    o = [],
    M = v.M,
    add = (k, ok, s) => o.push([k, ok, s]),
    sh = d.sh,
    us = sh.filter(x => x[2] === 0),
    them = sh.filter(x => x[2] === 1),
    x_ = l => sum(l.map(q => q[6])) / 100,
    thru = [0, 0],
    off = [0, 0],
    cr = [0, 0];
  for (const [, k, a] of M.ev) {
    if (k === EV.THRU) thru[a < 11 === (me === 0) ? 0 : 1]++;
    if (k === EV.OFF) off[a < 11 === (me === 0) ? 0 : 1]++;
  }
  for (const f of M.fr || [])
    if (f.e === EV.CROSS) {
      const s = f.a < 11 === (me === 0) ? 0 : 1;
      if (f.b >= 0 && f.b < 11 === f.a < 11) cr[s]++;
    }
  d.st.off = off;
  d.st.thru = thru;
  d.st.cross = cr;
  const clear = them.filter(q => q[8] === 'one');
  if (t.line > 0 || t.off > 0)
    add(
      'line',
      clear.length < 2 ? 1 : -1,
      `You pushed up. ${off[1] ? `It caught them offside ${tm(off[1])}` : 'It never caught them offside'}, and they got in behind it ${clear.length ? `for ${pl(clear.length, 'clear chance')}, worth ${tenths(x_(clear) * 100)} of a goal` : 'for no clear chances at all'}.`
    );
  if (t.line < 0)
    add(
      'line',
      clear.length < 2 ? 1 : 0,
      `You sat deep. They had ${pl(clear.length, 'clear run', 'clear runs')} at goal, and ${pl(them.filter(q => q[8] === 'far').length, 'shot')} from outside the box.`
    );
  if (t.press > 0 || t.cps > 0)
    add(
      'press',
      d.st.high[0] > d.st.high[1] ? 1 : -1,
      `You pressed. You won it back in their half ${tm(d.st.high[0])}, and they won it back in yours ${tm(d.st.high[1])}.`
    );
  if (t.width > 0)
    add(
      'width',
      cr[0] >= 4 ? 1 : 0,
      `You went wide. ${cr[0] ? `${Cap(pl(cr[0], 'cross', 'crosses'))} found somebody` : 'No cross found anybody'}, and ${pl(us.filter(q => q[8] === 'head').length, 'header')} came of it.`
    );
  if (t.direct > 0)
    add(
      'direct',
      thru[0] >= 4 ? 1 : 0,
      `You went long. ${Cap(pl(thru[0], 'ball'))} got in behind them, and you kept ${Math.round((d.st.ok[0] / Math.max(1, d.st.pass[0])) * 100)}% of your passes.`
    );
  if (t.direct < 0 || t.tempo < 0)
    add(
      'keep',
      d.st.ok[0] / Math.max(1, d.st.pass[0]) > 0.8 ? 1 : 0,
      `You kept it. ${d.st.ok[0]} of ${d.st.pass[0]} passes got there, and it came to ${pl(us.length, 'shot')}.`
    );
  if (t.ctr > 0)
    add(
      'ctr',
      0,
      `You broke quickly. ${Cap(pl(us.filter(q => q[8] === 'one').length, 'break'))} ended with somebody on his own against the goalkeeper.`
    );
  /* the men you told to run at people */
  const sl = SHAPES[v.T0.sh].s;
  for (const [i, j, s, w, n] of d.du) {
    if (n < 4) continue;
    if (s === 0) {
      const k = v.start[me].indexOf(i),
        told = k > 0 && t.ins?.[k]?.drb > 0,
        y = k > 0 ? sl[k].y : 0,
        made = us.filter(q => (y < -0.4 ? q[5] < 28 : y > 0.4 ? q[5] > 40 : true)).length;
      if (told || n > 5)
        add(
          'duel',
          w * 2 >= n ? 1 : -1,
          `${last(i)} took on ${last(j)} ${num(n)} times and ${w ? `got past him ${tm(w)}` : 'never got past him'}.${told ? ' You told him to.' : ''}${Math.abs(y) > 0.4 && made ? ` ${Cap(pl(made, 'shot'))} came from that side.` : ''}`
        );
    } else if (w >= 3) add('beaten', -1, `${last(i)} went past ${last(j)} ${tm(w)} in ${num(n)} goes.`);
  }
  /* and the ones nobody passed to */
  const mine = Object.entries(d.men).filter(([, m]) => m.s === 0 && m.m > 55 && m.p),
    av = sum(mine.map(([, m]) => m.n[3] / m.m)) / (mine.length || 1);
  const alone = mine.filter(([, m]) => m.n[3] / m.m < av * 0.5).sort((a, b) => a[1].n[3] / a[1].m - b[1].n[3] / b[1].m)[0];
  if (alone)
    add(
      'alone',
      -1,
      `${last(+alone[0])} was on his own. ${Cap(pl(alone[1].n[3], 'pass', 'passes'))} reached him in ${alone[1].m} minutes. The rest averaged ${Math.round(av * alone[1].m)}.`
    );
  return o.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 7);
}
/* either side of something you did: a quarter of an hour of chances before it, and a quarter of an hour after */
export function around(d, e, span = 900) {
  const at = q => q[0] + (q[1] - 1) * 1e5,
    t = at(e),
    f = (a, b, s) => sum(d.sh.filter(q => q[2] === s && at(q) >= a && at(q) < b).map(q => q[6])) / 100;
  return { b: [f(t - span, t, 0), f(t - span, t, 1)], a: [f(t, t + span, 0), f(t, t + span, 1)] };
}
export const keep = d => {
  const l = (S.G.eye ||= []);
  l.unshift(d);
  l.length = Math.min(KEEP, l.length);
};
export const list = () => S.G.eye || [];
export const title = d => `${C(d.o).s} ${d.h ? 'at home' : 'away'}, ${d.g[0]}–${d.g[1]}`;
export const posOf = m => POS[m.p];
