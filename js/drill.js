// What you've taught them. A plan's only as good as the number of wet Tuesdays you've spent on it.
import { S, C, clamp, isMe } from './core.js';
import { SHAPES } from './squad.js';
import { roleOf, plain, suitsRole } from './roles.js';
import { trait } from './mind.js';
import * as LV from './live.js';
import { TRAIN } from './life.js';

/* what the week's for. n on the button, d what it does, h who says so */
export const WEEK = {
  mix: { n: 'A bit of everything', d: 'What most clubs do. Nobody has ever been sacked for it.' },
  plan: {
    n: 'The plan',
    d: 'Walking through it until they stop bumping into each other. They learn it more than twice as fast.'
  },
  sets: { n: 'Set pieces', d: 'Corners, both ends, until somebody cries. It wears off if you stop.' },
  legs: {
    n: 'Running',
    d: "They'll last longer on Saturday. They'll be slower to get over the last one, and one of them will pull something."
  },
  rest: { n: 'Rest', d: 'Legs come back quicker and fewer of them break. Nobody learns a thing.' },
  kids: { n: 'The young ones', d: 'An extra hour for anybody under twenty-one. The rest of them play cards.' },
  five: { n: 'Five-a-side', d: 'No lessons. They laugh, they argue about a bib, and they like each other a bit more by Friday.' }
};
const LEARN = { mix: 1, plan: 2.3, sets: 0.45, legs: 0.5, rest: 0, kids: 0.6, five: 0.45 },
  REC = { rest: 1.4, legs: 0.68 },
  HURTS = { rest: 0.5, legs: 1.35 };
const blank = () => ({ r: {}, q: {}, sa: 34, sd: 34, leg: 40, wk: 'mix', n: 0, kd: 0, md: 0 });
export function dr() {
  const G = S.G;
  if (!G.drl) {
    G.drl = blank();
    /* whatever they were doing before anybody started counting, they know how to do it */
    for (const k in HARD) if (G.tac?.[k]) G.drl.q[k + ':' + G.tac[k]] = 78;
  }
  return G.drl;
}
/* how much there is to learn in each of them */
const HARD = {
    ment: 0.5,
    press: 1,
    line: 0.9,
    direct: 0.6,
    width: 0.4,
    tempo: 0.6,
    cmp: 0.7,
    trg: 0.9,
    ctr: 0.7,
    cps: 1,
    bld: 0.5,
    off: 1.4
  },
  WHOLE = { trg: 1, bld: 1, off: 1 };
/* how well they know one of the settings, out of a hundred. Being ordinary needs no practice */
export function set(k, v, q = dr().q) {
  if (!v || !HARD[k]) return 100;
  const e = q[k + ':' + v];
  if (e != null) return e;
  /* half of it they know already, if they've been doing half of it */
  const near = WHOLE[k] ? null : q[k + ':' + (Math.abs(v) > 1 ? Math.sign(v) : v * 2)];
  return Math.round((Math.abs(v) > 1 || k === 'off' ? 34 : 52) + (near || 0) * 0.32);
}
/* and how well he knows a job. The ordinary one he's been doing since he was nine */
export const job = (i, r, sp) =>
  i < 0 || r === plain(sp)
    ? 100
    : (dr().r[i]?.[r] ?? clamp(Math.round(46 + suitsRole(i, r) * 3.5 + (trait(i, 'ada') - 10) * 1.2), 18, 84));
export const asked = (i, a, v) =>
  i < 0 || !v ? 100 : (dr().r[i]?.[a + (v > 0 ? '+' : '-')] ?? clamp(44 + trait(i, 'pro'), 40, 66));
/* a man doing something he hasn't learnt yet is thinking about it, and that's when they run past him */
export function green(t, k, i, sp) {
  if (i < 0 || !isMe(S.G.P.club[i])) return 0;
  const r = roleOf(t, k, sp);
  let c = (100 - job(i, r, sp)) * 0.00035;
  /* practice only gets you so far. Some jobs are his and some never will be */
  if (r !== plain(sp)) {
    const v = suitsRole(i, r);
    c += v < 0 ? Math.min(0.014, -v * 0.0016) : -Math.min(0.006, Math.max(0, v - 1.5) * 0.0014);
  }
  const q = t.ins?.[k];
  for (const a in q) c += (100 - asked(i, a, q[a])) * 0.00008;
  return c;
}
const coh = (sh, c = S.G.coh) => c[sh] ?? 25;
/* the shape, with the ball and without it */
export const shape = (t, c) => (t.out != null && t.out !== t.sh ? coh(t.sh, c) * 0.6 + coh(t.out, c) * 0.4 : coh(t.sh, c));
/* what all that's worth on the day, for the whole side */
export function lift(t, b) {
  const q = b?.q || dr().q;
  let v = (shape(t, b?.coh) - 55) * 0.0007;
  for (const k in HARD) if (t[k]) v -= (100 - set(k, t[k], q)) * HARD[k] * (WHOLE[k] ? 1 : Math.abs(t[k]) / 2) * 0.00014;
  return v;
}
/* one number for the whole thing, for people who like one number */
export function grasp(t = S.G.tac, xi = S.G.xi) {
  const sl = SHAPES[t.sh].s;
  let a = 0,
    n = 0;
  for (const k in HARD)
    if (t[k]) {
      const w = HARD[k] * (WHOLE[k] ? 1 : Math.abs(t[k]) / 2);
      a += set(k, t[k]) * w;
      n += w;
    }
  let b = 0,
    m = 0;
  xi.forEach((i, k) => {
    const r = roleOf(t, k, sl[k].p);
    if (i >= 0 && r !== plain(sl[k].p)) {
      b += job(i, r, sl[k].p);
      m++;
    }
  });
  const s = shape(t),
    wn = Math.min(1.6, n * 0.5),
    wm = Math.min(1, m * 0.2);
  return Math.round((s * 1.4 + (n ? (a / n) * wn : 0) + (m ? (b / m) * wm : 0)) / (1.4 + wn + wm));
}
export const inWords = x =>
  x > 88
    ? 'They could do it asleep. One or two of them will.'
    : x > 70
      ? 'They know it well.'
      : x > 52
        ? "They're getting there."
        : x > 36
          ? "They've seen it on a board."
          : "It's news to them.";

// ---------- the training ground
const up = (x, d) => Math.min(100, x + d * (1.2 - x / 100)),
  r1 = x => Math.round(x * 10) / 10;
/* b is a book of what they know: the real one, or the one where every week was a bit of everything */
function teach(b, t, m) {
  const sh = [t.sh];
  if (t.out != null && t.out !== t.sh) sh.push(t.out);
  for (const f of sh) b.coh[f] = r1(up(coh(f, b.coh), 1.3 * m));
  for (const k in HARD) if (t[k]) b.q[k + ':' + t[k]] = r1(up(set(k, t[k], b.q), 1.6 * m));
}
function men(t, m) {
  const G = S.G,
    P = G.P,
    D = dr(),
    sl = SHAPES[t.sh].s;
  sl.forEach((s, k) => {
    const r = roleOf(t, k, s.p),
      q = t.ins?.[k];
    if (r === plain(s.p) && !q) return;
    /* him, and at half speed anybody who might have to be him one day */
    for (const i of G.sq[G.me]) {
      const w = i === G.xi[k] ? 1 : P.p1[i] === s.p ? 0.5 : 0;
      if (!w || P.inj[i] > G.day) continue;
      const o = (D.r[i] ||= {}),
        sp = m * w * (0.7 + trait(i, 'pro') * 0.03);
      if (r !== plain(s.p)) o[r] = r1(up(job(i, r, s.p), 1.8 * sp));
      if (w === 1) for (const a in q) if (q[a]) o[a + (q[a] > 0 ? '+' : '-')] = r1(up(asked(i, a, q[a]), 2.4 * sp));
    }
  });
}
/* the plans for later are practised too, on the small pitch */
const all = (t, m, b) => {
  teach(b, t, m);
  if (t.dr) for (const w of ['lead', 'trail', 'ten']) if (t.dr[w]) teach(b, { ...t, ...t.dr[w] }, m * 0.4);
};
const real = () => {
  const D = dr();
  return { coh: S.G.coh, q: D.q };
};
/* the same club, where nobody ever chose anything. It's how Nish knows what your Tuesdays were worth */
const other = () => {
  const D = dr(),
    G = S.G;
  return (D.o ||= { coh: { ...G.coh }, q: { ...D.q }, sa: D.sa, sd: D.sd, leg: D.leg, f: 0 });
};
const drift = (b, w) => {
  b.sa = r1(w === 'sets' ? up(b.sa, 3) : b.sa + (w === 'mix' ? (46 - b.sa) * 0.05 : (26 - b.sa) * 0.02));
  b.sd = r1(w === 'sets' ? up(b.sd, 3) : b.sd + (w === 'mix' ? (46 - b.sd) * 0.05 : (26 - b.sd) * 0.02));
  b.leg = r1(
    w === 'legs'
      ? up(b.leg, 2.6)
      : b.leg + (w === 'mix' ? (46 - b.leg) * 0.04 : w === 'rest' ? (22 - b.leg) * 0.03 : (30 - b.leg) * 0.02)
  );
};
/* a day on the grass. hard: how much of a day it is. The one after a match is mostly baths */
export function morning(hard = 1) {
  const G = S.G,
    D = dr(),
    w = D.wk in WEEK ? D.wk : 'mix',
    o = other(),
    m = LEARN[w] * hard * (0.78 + (C(G.me).tr || 50) / 230);
  all(G.tac, m, real());
  men(G.tac, m);
  all(G.tac, m / (LEARN[w] || 1) || hard * (0.78 + (C(G.me).tr || 50) / 230), o);
  drift(D, w);
  drift(o, 'mix');
  /* nobody remembers what they aren't doing */
  forget(D.q);
  forget(o.q);
  for (const i in D.r) {
    if (G.P.club[i] !== G.me) {
      delete D.r[i];
      continue;
    }
  }
  D.md++;
  if (w === 'kids') D.kd++;
  o.f = clamp(o.f + 6.5 * ((REC[w] || 1) - 1), -14, 14);
  if (w !== 'mix') {
    D.n++;
    (D.w ||= {})[w] = (D.w[w] || 0) + 1;
  }
  tell();
  return w;
}
function forget(q) {
  const t = S.G.tac,
    now = new Set();
  for (const x of [t, ...['lead', 'trail', 'ten'].map(w => t.dr?.[w]).filter(Boolean)])
    for (const k in HARD) if (x[k]) now.add(k + ':' + x[k]);
  for (const k in q)
    if (!now.has(k)) {
      q[k] = r1(q[k] - 0.3);
      if (q[k] < 36) delete q[k];
    }
}
/* what the night shift needs to know */
export function tell() {
  const D = dr();
  TRAIN.rec = REC[D.wk] || 1;
  TRAIN.inj = HURTS[D.wk] || 1;
  TRAIN.kids = D.md ? D.kd / D.md : 0;
}
/* ninety minutes of it for real is worth a week of cones */
export function played(t = S.G.tac) {
  const D = dr();
  for (const b of [real(), other()]) teach(b, t, 3);
  men(t, 3);
  D.o.f = 0;
}
export const month = () => {
  const D = dr();
  D.kd = D.md = 0;
};
/* set pieces and lungs, as the engine likes them */
export const sets = x => (x - 40) * 0.006,
  lungs = x => 1.056 - x * 0.0014;
/* if every week had been a bit of everything. Nothing to say until you've chosen something */
export const instead = t => {
  const D = dr(),
    o = D.o;
  if (!o || D.n < 5) return null;
  return {
    o,
    lift: lift(t) - lift(t, o),
    sa: sets(o.sa),
    sd: sets(o.sd),
    eng: lungs(o.leg),
    fit: -o.f,
    wk: Object.entries(D.w || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || D.wk,
    days: D.n
  };
};
export const pick = w => {
  dr().wk = w;
  tell();
};
LV.hook.know = t => lift(t);
LV.hook.green = green;
LV.hook.drill = () => {
  const D = dr();
  return { sa: sets(D.sa), sd: sets(D.sd), eng: lungs(D.leg) };
};
