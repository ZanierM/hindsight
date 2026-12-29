// What you've taught them. A plan's only as good as the number of wet Tuesdays you've spent on it.
import { S, C, clamp, isMe, dow, sum, age } from './core.js';
import { SHAPES, easing, frail } from './squad.js';
import * as Z from './season.js';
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
/* the same grass, by the hour. l is how hard it is on the legs, one being an ordinary half-day */
export const SESS = {
  rest: { n: 'Rest', d: 'Nobody comes in.', g: 'Easy', l: -1.2 },
  rec: { n: 'Recovery', d: 'Baths, bikes and complaining.', g: 'Easy', l: -0.7 },
  vid: {
    n: 'Films',
    d: 'Last week’s match, with the bad bits left in. They learn a bit of the plan sitting down.',
    g: 'Easy',
    l: -0.3,
    all: 0.9,
    prep: 0.3
  },
  bond: { n: 'Five-a-side', d: 'No lessons. They like each other more by Friday.', g: 'Easy', l: 0.3, bond: 1 },
  tac: {
    n: 'The plan',
    d: 'All of it, at walking pace, until they stop bumping into each other.',
    g: 'The team',
    l: 0.6,
    all: 2.4
  },
  def: {
    n: 'Defending',
    d: 'The line, the gaps, and who shouts.',
    g: 'The team',
    l: 0.7,
    only: ['line', 'cmp', 'off'],
    m: 3.4,
    sk: 'dfn'
  },
  att: {
    n: 'Attacking',
    d: 'Who runs, who waits, and who gets shouted at for waiting.',
    g: 'The team',
    l: 0.8,
    only: ['ment', 'width'],
    m: 3.4,
    sk: 'fin',
    k: 0.5
  },
  pos: {
    n: 'Keeping it',
    d: 'Small squares, two touches, no shooting.',
    g: 'The team',
    l: 0.6,
    only: ['bld', 'tempo', 'direct'],
    m: 3.4
  },
  prs: {
    n: 'Pressing',
    d: 'Chasing it in packs. Hard on the legs.',
    g: 'The team',
    l: 1.2,
    only: ['press', 'trg', 'cps'],
    m: 3.4
  },
  brk: { n: 'Breaking', d: 'Win it, and be gone.', g: 'The team', l: 1, only: ['ctr', 'direct'], m: 3.4 },
  set: { n: 'Set pieces', d: 'Corners, both ends.', g: 'The team', l: 0.3, set: 1 },
  opp: {
    n: 'The next lot',
    d: 'The reserves pretend to be them. Good for one match, then it’s gone.',
    g: 'The team',
    l: 0.4,
    prep: 1
  },
  fin: { n: 'Finishing', d: 'Two hundred shots, and somebody fetching them.', g: 'The men', l: 0.6, sk: 'fin' },
  one: {
    n: 'On their own',
    d: 'Everybody works on his own thing. The young ones get the most out of it.',
    g: 'The men',
    l: 0.5,
    kids: 1
  },
  cond: { n: 'Running', d: 'Short, sharp and horrible.', g: 'The body', l: 1.3, leg: 1.3 },
  end: { n: 'Long running', d: 'Longer, and just as horrible. Lungs like bagpipes.', g: 'The body', l: 1.6, leg: 2.2 },
  str: { n: 'Weights', d: 'Fewer of them break. Slowly.', g: 'The body', l: 1, str: 1 }
};
/* Sunday first, morning and afternoon */
export const TPL = {
  one: {
    n: 'One match',
    s: ['rest', 'rec', 'rec', 'vid', 'tac', 'cond', 'def', 'att', 'one', 'fin', 'set', 'opp', 'rest', 'rest']
  },
  two: {
    n: 'Two matches',
    s: ['rest', 'rec', 'vid', 'set', 'opp', 'rest', 'rec', 'rest', 'rec', 'tac', 'set', 'opp', 'rest', 'rest']
  },
  pre: {
    n: 'Pre-season',
    s: ['rest', 'rest', 'end', 'tac', 'str', 'pos', 'cond', 'bond', 'end', 'def', 'tac', 'att', 'one', 'rest']
  },
  soft: {
    n: 'Easy week',
    s: ['rest', 'rest', 'rec', 'bond', 'tac', 'rest', 'vid', 'rec', 'set', 'rest', 'opp', 'rest', 'rest', 'rest']
  },
  kids: {
    n: 'For the young ones',
    s: ['rest', 'rec', 'one', 'pos', 'one', 'tac', 'str', 'one', 'fin', 'one', 'set', 'opp', 'rest', 'rest']
  }
};
const PUSH = [
  { n: 'Gentle', l: 0.85, r: 1.1, h: 0.8 },
  { n: 'Normal', l: 1, r: 1, h: 1 },
  { n: 'Hard', l: 1.12, r: 0.88, h: 1.3 }
];
export { PUSH };
export const cal = () => dr().cal;
/* start from what most people do, and go from there */
export function plan(on) {
  const D = dr();
  if (on === undefined) return D.cal;
  if (on) {
    D.cal ||= { on: 1, s: [...TPL.one.s], auto: 'fit' };
    D.cal.on = 1;
    monday();
  } else if (D.cal) D.cal.on = 0;
  tell();
  return D.cal;
}
export const busy = () => {
  const G = S.G,
    d0 = G.day - ((dow(G.day) + 6) % 7);
  let n = 0;
  for (const id in G.cp)
    if (G.cp[id].t !== 'F') for (const m of G.cp[id].m) if ((m[1] === G.me || m[2] === G.me) && m[0] >= d0 && m[0] < d0 + 7) n++;
  return n;
};
export const temps = () => [
  ...Object.entries(TPL).map(([k, t]) => ({ k, ...t })),
  ...(dr().tp || []).map((t, j) => ({ k: 'u' + j, own: 1, ...t }))
];
export const use = k => {
  const t = temps().find(t => t.k === k),
    c = plan(1);
  if (t) c.s = [...t.s];
  tell();
};
/* Monday morning: whoever's in charge of it puts the week up */
export function monday() {
  const c = dr().cal,
    G = S.G;
  if (!c?.on || c.auto === 'no') return;
  const n = busy(),
    nx = Z.nextFor(G.me),
    k = n > 1 ? 'two' : !n && (!nx || nx.id === 'FRI') ? 'pre' : 'one';
  c.s = [...(temps().find(t => t.k === (c.by?.[k] || k)) || TPL[k]).s];
  c.why = '';
  if (c.auto !== 'pat') return;
  /* Pat looks at them first */
  const D = dr(),
    l = G.sq[G.me],
    legs = sum(l.map(i => G.P.fit[i])) / (l.length || 1);
  if (legs < 80 && k !== 'pre') {
    c.s = [...TPL.soft.s];
    c.why = 'They’re tired, so it’s an easy one. I’ve told them it’s science.';
  } else if (Math.min(D.sa, D.sd) < 33) {
    c.s[4] = c.s[7] = 'set';
    c.why = 'Corners. We’ve forgotten how to do corners.';
  } else if (grasp() < 48) {
    c.s[6] = c.s[8] = 'tac';
    c.why = 'They don’t know the plan, so we’re walking through it till they do.';
  } else if (D.leg < 32 && n < 2) {
    c.s[7] = 'cond';
    c.why = 'A bit more running. They won’t thank me. They never do.';
  } else c.why = 'Nothing wrong with them that I can see. An ordinary week.';
}
/* what a day's worth: how hard it was, and so how well they get over it */
export const load = (a, b) => (SESS[a]?.l ?? 0) + (SESS[b]?.l ?? 0);
export const recFor = l => clamp(1.36 - 0.28 * l, 0.62, 1.42);
export const hurtFor = l => clamp(0.55 + 0.4 * l, 0.5, 1.5);
export const today = (d = dow(S.G.day)) => {
  const c = dr().cal;
  return [c.s[d * 2], c.s[d * 2 + 1]];
};
export const week = () => sum([0, 1, 2, 3, 4, 5, 6].map(d => load(...today(d))));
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
  const D = b ? {} : dr();
  const q = b?.q || dr().q;
  let v = (shape(t, b?.coh) - 55) * 0.0007 + ((D.fin ?? 40) + (D.dfn ?? 40) - 80) * 0.00008 + (D.prep || 0) * 0.0016;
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
function teach(b, t, m, only) {
  const sh = [t.sh];
  if (t.out != null && t.out !== t.sh) sh.push(t.out);
  if (!only) for (const f of sh) b.coh[f] = r1(up(coh(f, b.coh), 1.3 * m));
  for (const k in HARD) if (t[k] && (!only || only.includes(k))) b.q[k + ':' + t[k]] = r1(up(set(k, t[k], b.q), 1.6 * m));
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
      if (!w || P.inj[i] > G.day || D.skip?.[i]) continue;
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
    D = dr();
  if (dow(G.day) === 1) monday();
  D.snap ||= snap();
  const byHour = D.cal?.on ? today() : null,
    w = byHour ? 'cal' : D.wk in WEEK ? D.wk : 'mix',
    o = other(),
    ps = PUSH[D.int ?? 1],
    good = 0.78 + (C(G.me).tr || 50) / 230;
  let m = (LEARN[w] || 0) * hard * good * ps.l;
  if (byHour) {
    m = 0;
    for (const k of byHour) {
      const s = SESS[k] || SESS.rest,
        h = 0.5 * hard * good * ps.l;
      if (s.all) {
        all(G.tac, s.all * h, real());
        men(G.tac, s.all * h);
      }
      if (s.only) teach(real(), G.tac, s.m * h, s.only);
      if (s.sk) D[s.sk] = r1(up(D[s.sk] ?? 40, 2.6 * h * (s.k || 1)));
      if (s.prep) D.prep = Math.min(5, r1((D.prep || 0) + s.prep * 1.25 * hard));
      if (s.str) D.str = r1(up(D.str ?? 40, 2.4 * h));
      if (s.kids) D.kd += 0.5;
      D.sa = r1(s.set ? up(D.sa, 3.4 * h) : D.sa);
      D.sd = r1(s.set ? up(D.sd, 3.4 * h) : D.sd);
      if (s.leg) D.leg = r1(up(D.leg, 2.6 * h * s.leg));
    }
    /* and all of it wears off, a bit, every day you do something else */
    if (!byHour.includes('set')) for (const q of ['sa', 'sd']) D[q] = r1(D[q] + (30 - D[q]) * 0.022);
    if (!byHour.some(k => SESS[k]?.leg)) D.leg = r1(D.leg + (30 - D.leg) * 0.02);
    for (const q of ['fin', 'dfn', 'str']) if (D[q] != null) D[q] = r1(D[q] + (40 - D[q]) * 0.02);
    D.ld = load(...byHour) * hard;
    /* a heavy day comes out of their legs the same day. They sleep it off, if there's a night to spare before the match */
    const cost = Math.max(0, D.ld * ps.l - 0.8) * 5.5;
    if (cost)
      for (const i of G.sq[G.me])
        if (!D.skip?.[i] && G.P.fit[i] > 72) G.P.fit[i] = Math.max(70, Math.round(G.P.fit[i] - cost * (age(i) > 31 ? 1.25 : 1)));
  } else {
    all(G.tac, m, real());
    men(G.tac, m);
    for (const q of ['fin', 'dfn', 'str']) if (D[q] != null) D[q] = r1(D[q] + (40 - D[q]) * 0.03);
  }
  spare(byHour);
  all(G.tac, hard * good, o);
  if (!byHour) drift(D, w);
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
  o.f = clamp(o.f + 6.5 * ((byHour ? recFor(D.ld) : REC[w] || 1) * ps.r - 1), -14, 14);
  if (w !== 'mix') {
    D.n++;
    (D.w ||= {})[w] = (D.w[w] || 0) + 1;
  }
  tell();
  if (dow(G.day) === 0) wrap();
  return byHour ? (byHour.includes('bond') ? 'bond' : 'cal') : w;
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
/* the ones you've told to stay off the grass, and the ones who've only just come back to it */
function spare(byHour) {
  const G = S.G,
    P = G.P,
    D = dr();
  for (const i of G.sq[G.me]) {
    if (D.skip?.[i]) {
      P.fit[i] = Math.min(100, P.fit[i] + 2);
      if (byHour ? hash7(i) : G.day % 7 === 2) P.form[i] = Math.max(20, P.form[i] - 1);
    } else if (D.care === 0 && easing(i) && G.day % 2) P.inj[i] = Math.max(1, P.inj[i] - 1);
  }
  for (const i in D.skip || {}) if (P.club[i] !== G.me) delete D.skip[i];
}
const hash7 = i => (S.G.day + i) % 7 === 0;
/* how things stand, so there's something to compare with on Sunday */
const snap = () => {
  const G = S.G,
    P = G.P,
    D = dr(),
    l = G.sq[G.me];
  return {
    d: G.day,
    g: grasp(),
    coh: coh(G.tac.sh),
    sh: G.tac.sh,
    sa: D.sa,
    sd: D.sd,
    leg: D.leg,
    fin: D.fin ?? 40,
    dfn: D.dfn ?? 40,
    fit: Math.round(sum(l.map(i => P.fit[i])) / (l.length || 1)),
    ab: Object.fromEntries(l.map(i => [i, P.ab[i]])),
    hurt: l.filter(i => P.inj[i] > G.day)
  };
};
/* Sunday night: what the week did to them */
function wrap() {
  const G = S.G,
    P = G.P,
    D = dr(),
    a = D.snap,
    b = snap();
  D.snap = b;
  if (!a || G.day - a.d < 3 || a.d > G.day) return;
  const tr = G.room?.tr || {},
    l = G.sq[G.me].filter(i => tr[i] != null).sort((x, y) => tr[y] - tr[x]),
    ch = G.sq[G.me].filter(i => a.ab[i] != null && a.ab[i] !== P.ab[i]).sort((x, y) => P.ab[y] - a.ab[y] - (P.ab[x] - a.ab[x]));
  D.rp = {
    d: G.day,
    a: { ...a, ab: 0, hurt: 0 },
    b: { ...b, ab: 0, hurt: 0 },
    up: ch.filter(i => P.ab[i] > a.ab[i] + 1).slice(0, 4),
    dn: ch
      .filter(i => P.ab[i] < a.ab[i] - 1)
      .slice(-3)
      .reverse(),
    best: l.slice(0, 3),
    bad: l.filter(i => tr[i] < 5.4).slice(-3),
    hurt: b.hurt.filter(i => !a.hurt.includes(i)),
    risk: G.sq[G.me].filter(i => P.inj[i] <= G.day && P.fit[i] < 76 && frail(i) > 1.2).slice(0, 4),
    ld: D.cal?.on ? Math.round(week() * 10) / 10 : null,
    w: D.cal?.on ? 'cal' : D.wk
  };
}
/* what the night shift needs to know */
export function tell() {
  const D = dr();
  const p = PUSH[D.int ?? 1],
    c = D.cal?.on;
  TRAIN.rec = (c ? recFor(D.ld ?? 1) : REC[D.wk] || 1) * p.r;
  TRAIN.inj = (c ? hurtFor(D.ld ?? 1) : HURTS[D.wk] || 1) * p.h * (1 - ((D.str ?? 40) - 40) * 0.003);
  TRAIN.skip = i => !!D.skip?.[i] || (D.care !== 0 && easing(i) > 0);
  TRAIN.kids = D.md ? D.kd / D.md : 0;
}
/* ninety minutes of it for real is worth a week of cones */
export function played(t = S.G.tac) {
  const D = dr();
  for (const b of [real(), other()]) teach(b, t, 3);
  men(t, 3);
  D.o.f = 0;
  D.prep = 0;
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
/* weights: fewer of them go down on the day */
LV.hook.tough = () => 1 - ((dr().str ?? 40) - 40) * 0.004;
LV.hook.drill = () => {
  const D = dr();
  return { sa: sets(D.sa), sd: sets(D.sd), eng: lungs(D.leg) };
};
