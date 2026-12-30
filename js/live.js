// Your match, from the technical area.
import { hook } from './hook.js';
import { S, R, clamp, C, POS, last, suits, quals, isMe, hash, jobLevel, SUBS, BENCH } from './core.js';
import { trait } from './mind.js';
import { habits, roleOf, ROLES, ASKS } from './roles.js';
import { SHAPES, STY, pickXI, bench, styleOf, power, stamp, hurt, frail, pace, shootout } from './squad.js';
import * as M_ from './match.js';
import * as RV from './rivals.js';
import * as Z from './season.js';
import { settle, after } from './life.js';
const { EV, ST, NS, NA, AT, TSI } = M_,
  NT = 13;
export let V = null;
export const drop = () => {
    V = null;
  },
  /* he was only borrowing the pitch */
  back = v => {
    V = v;
  };
/* the match has its own dice. What the other bench does, and nothing that only decides what gets said, so a match that was
   interrupted can be played again to the same minute */
const vr = () => {
    let t = (V.rs = (V.rs + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), 1 | t);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  },
  luck = p => vr() < p,
  pick = a => a[Math.floor(Math.random() * a.length)],
  maybe = p => Math.random() < p;
/* does it have to be settled on the night? */
const tieOf = (q, m, k) => {
  const ko = q.t === 'K' || (q.t === 'E' && m[5] > 50);
  return [ko, ko ? q.rd.at(-1).ties.find(t => t[2] === k || t[3] === k) : null];
};
export const decides = fx => {
  const q = S.G.cp[fx.id],
    [ko, tie] = tieOf(q, fx.m, fx.k);
  return ko && (!tie || tie[3] < 0 || tie[3] === fx.k);
};
/* tonight's match: whose dice, how big a night it is, and who's asking. Set when the teams come out */
export const dice = () => vr();
let NOW = { seed: 0, big: 0, xi: null };
/* the dressing room knows things about your lot that this file doesn't */
export { hook };
/* some men are the same every week and some of them aren't, and some of them like a big night */
const tonight = i => {
  const s = NOW.seed,
    d = s ? (hash(i, s & 0xffff) + hash(i, (s >>> 12) & 0xffff) - 1) * (0.006 + (20 - trait(i, 'cst')) * 0.0026) : 0;
  return d + (NOW.big ? (trait(i, 'pre') - 10.5) * 0.0032 * NOW.big : 0);
};
const atOf = (i, sp, ease = 0, less = 0) => {
  if (i < 0) return new Float32Array(NA).fill(34);
  const P = S.G.P,
    q = quals(i),
    o = new Float32Array(NA),
    f =
      suits(i, sp) *
      (1 +
        (P.form[i] - 65) * 0.0006 +
        (P.mor[i] - 65) * 0.0004 +
        tonight(i) +
        (isMe(P.club[i]) && NOW.xi ? hook.edge?.(i, NOW.xi) || 0 : 0));
  for (let a = 0; a < NA; a++) o[a] = q[a] * (f - less) + ease;
  if (POS[sp] === 'GK' && P.p1[i]) {
    o[16] = 30;
    o[17] = 25;
  }
  return o;
};
/* where each of them stands without the ball, and how much further on (and in, or out) he is with it. If there's one shape for having it and
   another for not having it, whoever's nearest goes to the nearest place */
const track = (s, x) => {
  const p = POS[s.p];
  return p === 'AM'
    ? M_.K.ta * clamp((x - 0.5) / 0.26, 0, 1)
    : p === 'LW' || p === 'RW'
      ? M_.K.tw * clamp((x - 0.5) / 0.3, 0, 1)
      : 0;
};
export const shapeOf = t => {
  const sl = SHAPES[t.sh].s,
    { mv } = habits(t, sl),
    out = t.out != null && t.out !== t.sh ? SHAPES[t.out].s : null,
    to = out ? pairUp(sl, out) : null;
  return sl.map((s, k) => {
    const a = t.arrow?.[k],
      m = t.move?.[k],
      d = a || dflt(s, t),
      x = m ? m[0] : s.x,
      y = m ? m[1] : s.y,
      q = out && k ? out[to[k]] : null,
      /* the ones up the front walk back when it's lost. Not far, and not happily */
      ox = (q ? q.x : x - track(s, x)) + (k ? mv[k][2] : 0),
      oy = q ? q.y : y,
      ix = x + d[0] + (k ? mv[k][0] : 0),
      iy = y + d[1] - Math.sign(y) * Math.min(mv[k][1], Math.abs(y));
    return { x: ox, y: oy, ax: ix - ox, ay: iy - oy };
  });
};
/* ten men, ten places, the least walking. Good enough is good enough: the nearest pair first, and so on */
const PAIRS = {};
export function pairUp(a, b) {
  const id = a.map(s => s.x + ',' + s.y).join(';') + '|' + b.map(s => s.x + ',' + s.y).join(';');
  if (PAIRS[id]) return PAIRS[id];
  const l = [],
    to = new Array(11).fill(0),
    used = new Set();
  for (let i = 1; i < 11; i++) for (let j = 1; j < 11; j++) l.push([Math.hypot((a[i].x - b[j].x) * 1.3, a[i].y - b[j].y), i, j]);
  l.sort((x, y) => x[0] - y[0]);
  for (const [, i, j] of l)
    if (!to[i] && !used.has(j)) {
      to[i] = j;
      used.add(j);
    }
  /* then swap any two who'd both be better off */
  const c = (i, j) => Math.hypot((a[i].x - b[j].x) * 1.3, a[i].y - b[j].y);
  for (let n = 0; n < 3; n++)
    for (let i = 1; i < 11; i++)
      for (let j = i + 1; j < 11; j++)
        if (c(i, to[j]) + c(j, to[i]) < c(i, to[i]) + c(j, to[j]) - 1e-6) [to[i], to[j]] = [to[j], to[i]];
  return (PAIRS[id] = to);
}
/* short fuses get booked */
const heat = i => clamp(1.55 - trait(i, 'tem') * 0.052, 0.45, 1.5);
const dflt = (s, t) => {
  const p = POS[s.p];
  return p === 'LB' || p === 'RB'
    ? [0.2 + 0.08 * (t.ment || 0), 0]
    : p === 'CM'
      ? [0.12 + 0.05 * (t.ment || 0), 0]
      : p === 'AM'
        ? [0.1, 0]
        : p === 'LW'
          ? [0.12, 0.1]
          : p === 'RW'
            ? [0.12, -0.1]
            : p === 'DM'
              ? [0.02, 0]
              : [0, 0];
};
/* a class apart is a class apart, but nobody wins by four every week: past a point the better side eases off and the other one digs in */
export const eased = (X, T) => {
  const [a, b] = X.map((x, k) => power(x, SHAPES[T[k].sh].s)),
    s = (a.o + a.d - b.o - b.d) / 2,
    e = Math.sign(s) * Math.max(0, Math.abs(s) - 4) * EASE;
  return [-e / 2, e / 2];
};
const EASE = 0.5;
/* everything a plan can say about a team, apart from who's in it */
export const KEYS = ['ment', 'press', 'line', 'direct', 'width', 'tempo', 'cmp', 'trg', 'ctr', 'cps', 'bld', 'off', 'wst'];
export const sideOf = (xi, t, ease = 0) => {
  const sl = SHAPES[t.sh].s,
    tac = { sh: t.sh };
  for (const k of KEYS) tac[k] = t[k] || 0;
  return {
    at: xi.map((i, k) => atOf(i, sl[k].p, ease, hook.green?.(t, k, i, sl[k].p) || 0)),
    shape: shapeOf(t),
    tac,
    fit: xi.map(i => (i < 0 ? 60 : S.G.P.fit[i])),
    be: habits(t, sl).be,
    sp: dead(t.sp, xi)
  };
};
/* set pieces are written down by name. If he isn't out there, whoever's best does it */
const dead = (q, xi) => {
  if (!q) return M_.SP0;
  const at = i => (i == null || i < 0 ? -1 : xi.indexOf(i));
  return {
    ...M_.SP0,
    cd: q.cd || 0,
    dm: q.dm || 0,
    dp: q.dp || 0,
    du: q.du ?? 1,
    fs: q.fs || 0,
    fd: q.fd || 0,
    th: q.th || 0,
    sa: q.sa || 0,
    sd: q.sd || 0,
    ct: at(q.ct),
    near: at(q.near),
    far: at(q.far),
    keep: at(q.keep),
    edge: at(q.edge),
    ft: at(q.ft),
    pt: (q.pt || []).map(at).find(k => k > 0) ?? -1,
    tt: at(q.tt)
  };
};
/* another plan for the same eleven, in the places they're standing in now: each of them goes to the job in the new shape he's best at */
export function relay(xi, was, t, ease) {
  if (t.sh === was) return sideOf(xi, t, ease);
  const sl = SHAPES[t.sh].s,
    to = [0],
    left = [...Array(10).keys()].map(k => k + 1);
  for (const k of left) {
    let b = -1,
      bv = -1;
    for (let j = 1; j < 11; j++)
      if (to[j] == null) {
        const v = xi[j] < 0 ? 0 : jobLevel(xi[j], sl[k].p);
        if (v > bv) {
          bv = v;
          b = j;
        }
      }
    to[b] = k;
  }
  const y = new Array(11);
  to.forEach((k, j) => (y[k] = xi[j]));
  const T = sideOf(y, t, ease),
    be = new Float32Array(T.be.length);
  to.forEach((k, j) => be.set(T.be.subarray(k * M_.NB, k * M_.NB + M_.NB), j * M_.NB));
  const sp = { ...T.sp };
  for (const k of ['ct', 'near', 'far', 'keep', 'edge', 'ft', 'pt', 'tt']) if (sp[k] > 0) sp[k] = to.indexOf(sp[k]);
  return { ...T, at: to.map(k => T.at[k]), shape: to.map(k => T.shape[k]), be, sp };
}
/* a plan with another one laid over it. A different shape is a different set of jobs, so the old jobs come off */
export const merged = (t, d) => ({
  ...t,
  ...(d.sh != null && d.sh !== t.sh ? { move: {}, arrow: {}, ro: {}, ins: {}, out: null } : {}),
  ...d
});
/* what's in the drawer, ready for the engine */
export const drawn = (xi, t, ease, d, sp) => {
  if (!d) return null;
  const with_ = T => ({ ...T, sp: { ...T.sp, sa: sp?.sa ?? T.sp.sa, sd: sp?.sd ?? T.sp.sd } }),
    o = { at: (d.at || 70) * 60, base: with_(relay(xi, t.sh, t, ease)) };
  let n = 0;
  for (const w of ['lead', 'trail', 'ten'])
    if (d[w]) {
      n++;
      o[w] = with_(relay(xi, t.sh, merged(t, d[w]), ease));
    }
  return n ? o : null;
};
/* a final, a semi, two sides after the same thing in April. Not many nights a year, and everybody knows which */
/* a derby's never just another one */
export const bigNight = (id, m) => {
  const v = big_(id, m);
  return S.G.cp[id].t !== 'F' && RV.derby(m[1], m[2]) ? Math.max(0.5, v) : v;
};
function big_(id, m) {
  const q = S.G.cp[id];
  if (q.t === 'F') return 0;
  if (q.t !== 'L') {
    const r = q.rd?.at(-1);
    if (!r || (q.t === 'E' && m[5] < 50)) return q.t === 'E' ? 0.3 : 0;
    const n = r.ties.length;
    return n === 1 ? 1 : n === 2 ? 0.8 : n <= 4 ? 0.5 : 0.1;
  }
  const t = Z.tab(id),
    a = t.findIndex(x => x.c === m[1]),
    b = t.findIndex(x => x.c === m[2]),
    X = Z.LGX[id] || {},
    left = q.teams.length * 2 - 2 - t[Math.max(0, a)].p,
    gap = Math.abs(t[Math.max(0, a)].pts - t[Math.max(0, b)].pts),
    dn = q.teams.length - (X.d || 3) - 3;
  if (left > 9 || t[0].p < 10) return a < 4 && b < 4 && t[0].p > 8 ? 0.35 : 0;
  return (a < 5 && b < 5) || (a >= dn && b >= dn) ? (gap < 7 ? 0.75 : 0.4) : a < 3 || b < 3 || a >= dn || b >= dn ? 0.35 : 0;
}
/* set the match up. me is 0 at home, 1 away. A rehearsal is played on nobody's best day and nobody's worst */
export function make(id, k, xi, tac, sub, seed, plain) {
  const G = S.G,
    q = G.cp[id],
    m = q.m[k],
    me = isMe(m[1]) ? 0 : 1,
    op = me ? m[1] : m[2],
    sd = seed ?? (R() * 2 ** 31) | 0,
    /* the man in the other dugout has had a think. A rehearsal only knows what he usually does */
    foe = hook.foe?.(op, { plain, seed: sd, id, m }) || { t: styleOf(op) },
    os = { ...STY, ...foe.t },
    ox = foe.xi || pickXI(op, os.sh, { rest: 1 }),
    ob = bench(op, ox, BENCH()),
    X = me ? [ox, xi] : [xi, ox],
    T = me ? [os, tac] : [tac, os],
    ez = eased(X, T).map((e, s) => e + (s === me ? 0 : C(op).bz || 0)),
    big = bigNight(id, m);
  NOW = { seed: plain ? 0 : sd, big, xi };
  const M = M_.newMatch(sideOf(X[0], T[0], ez[0]), sideOf(X[1], T[1], ez[1]), sd, {
    neutral: m[6] === 'n',
    tempo: pace(id, m[1])
  });
  const [ko, tie] = tieOf(q, m, k);
  let agg = null;
  if (tie && tie[3] === k) {
    const f = q.m[tie[2]];
    agg = [f[4], f[3]];
  }
  X.forEach((x, s) =>
    x.forEach((i, j) => {
      if (i < 0) M.on[s * 11 + j] = 0;
    })
  );
  X.forEach((x, s) =>
    x.forEach((i, j) => {
      M.frag[s * 11 + j] = i < 0 ? 1 : frail(i) * (s === me ? hook.tough?.() || 1 : 1);
      M.hot[s * 11 + j] = i < 0 ? 1 : heat(i);
    })
  );
  for (const s of [0, 1]) {
    const l = X[s].filter(i => i >= 0),
      /* you can see it in a side when it goes behind */
      g = l.length ? l.reduce((a, i) => a + trait(i, 'det') - 10.5, 0) / l.length : 0;
    M.grit[s] = g * 0.004 + (s === me ? hook.grit?.() || 0 : foe.grit || 0);
    if (s !== me) M.boost[s] += (Math.max(...l.map(i => trait(i, 'lea'))) - 15) * 0.001;
  }
  const kn = hook.know?.(tac) || 0,
    dq = hook.drill?.();
  M.boost[me] += kn;
  if (dq) {
    M.sp[me] = { ...M.sp[me], sa: dq.sa, sd: dq.sd };
    M.eng[me] = dq.eng;
  }
  M_.tire(M);
  /* both dugouts have a drawer. Yours is whatever you put in it */
  M.dr = [0, 1].map(s => drawn(X[s], T[s], ez[s], T[s].dr, M.sp[s]));
  M.fr = [];
  M_.opening(M);
  M.live = 1;
  V = {
    id,
    k,
    m,
    q,
    me,
    op,
    M,
    xi: X.map(x => [...x]),
    start: X.map(x => [...x]),
    sub: me ? [ob, sub] : [sub, ob],
    used: [0, 0],
    max: q.t === 'F' ? 9 : SUBS(),
    T: T.map(t => ({ ...STY, ...t })),
    /* the plan you went out with, whatever you've done to it since */
    T0: { ...STY, ...tac },
    who: {},
    off: [[], []],
    voice: 3,
    say: [],
    marks: [],
    hl: 0,
    seen: 0,
    evi: 0,
    f0: 0,
    h0: 1,
    ko,
    dec: ko && (!tie || tie[3] < 0 || tie[3] === k),
    agg,
    min: 0,
    mom: [],
    last5: [0, 0],
    shout: null,
    cards: {},
    pens: null,
    plan: G.plan || null,
    calls: 0,
    ease: ez,
    big: big >= 0.5,
    /* what they know of the plan you're on, and what the other man's up to */
    kn,
    foe,
    hand: 0,
    seed: sd,
    rs: sd ^ 0x5bd1e995,
    /* goes up whenever anybody's in a different place, so the cameras know to look again */
    who_: 0,
    /* steps played, and what you did at which step */
    n: 0,
    tape: []
  };
  for (const s of [0, 1])
    V.xi[s].forEach((i, j) => {
      if (i >= 0) V.who[i] = { on: 0, off: 0, s, j, ps: null };
    });
  return V;
}
export const pid = p => (p < 0 ? -1 : V.xi[p < 11 ? 0 : 1][p % 11]),
  sideP = p => (p < 11 ? 0 : 1),
  mine = p => p >= 0 && sideP(p) === V.me;
export const minute = (t = V.M.t, h = V.M.half) => {
  const b = h === 1 ? 45 : h === 2 ? 90 : h === 3 ? 105 : 120,
    m = Math.floor(t / 60) + 1;
  return m > b ? `${b}+${m - b}` : String(Math.max(1, m));
};
const flush = p => {
  const i = pid(p),
    w = V.who[i];
  if (!w) return;
  const a = V.M.ps.slice(p * NS, p * NS + NS);
  if (!w.ps) w.ps = a;
  else for (let j = 0; j < NS; j++) w.ps[j] += a[j];
};
/* change a man */
export function swap(s, j, inn, auto) {
  if (s === V.me) V.tape.push([V.n, auto ? 'auto' : 'swap', j, inn]);
  const p = s * 11 + j,
    out = V.xi[s][j],
    sl = SHAPES[V.T[s].sh].s;
  flush(p);
  if (V.who[out]) V.who[out].off = Math.max(1, Math.round(V.M.t / 60));
  V.off[s].push(out);
  V.xi[s][j] = inn;
  V.sub[s] = V.sub[s].filter(x => x !== inn);
  V.who[inn] = { on: Math.max(1, Math.round(V.M.t / 60)), off: 0, s, j, ps: null };
  V.used[s]++;
  V.who_++;
  M_.putOn(
    V.M,
    p,
    atOf(inn, sl[j].p, V.ease[s], s === V.me ? hook.green?.(V.T[s], j, inn, sl[j].p) || 0 : 0),
    Math.max(80, S.G.P.fit[inn])
  );
  V.M.fitk[p] = 1;
  V.M.frag[p] = frail(inn);
  V.M.hot[p] = heat(inn);
  if (s === V.me) NOW.xi = V.xi[s];
  redraw(s);
  V.say.push([V.M.t, V.M.half, s === V.me ? 'sub' : 'osub', `${last(inn)} on for ${last(out)}.`]);
}
export function retactic(s, t, plan) {
  if (plan === true && s === V.me) V.tape.push([V.n, 'tac', t]);
  V.T[s] = { ...V.T[s], ...t };
  if (plan && s === V.me && V.shout) {
    /* a new plan while they can still hear you: that's what they go back to */
    for (const a in t) if (a in V.shout.was) V.shout.was[a] = t[a];
    if (V.M.ex) for (const a in V.M.ex.was) if (a in t) V.M.ex.was[a] = t[a];
  }
  const T = sideOf(V.xi[s], V.T[s], V.ease[s]);
  T.sp = { ...T.sp, sa: V.M.sp[s].sa, sd: V.M.sp[s].sd };
  M_.setSide(V.M, s, T);
  if (plan && s === V.me) {
    /* a new plan is only worth what they know of it */
    const n = hook.know?.(V.T[s]) || 0;
    V.M.boost[s] += n - V.kn;
    V.kn = n;
    /* a word in one man's ear isn't a new plan, so the envelopes still stand */
    if (plan === true) {
      if (Object.keys(t).every(k => ['ins', 'ro', 'sp', 'bld', 'trg'].includes(k))) V.T0 = { ...V.T0, ...t };
      else V.hand = 1;
    }
  }
  redraw(s);
  M_.tire(V.M);
}
const dialsIn = t => Object.fromEntries(KEYS.map(k => [k, t[k] || 0]));
/* the drawer's for the plan you came with. Once you've changed it by hand, you're the drawer */
const redraw = s => {
  const t = V.T[s],
    b = s === V.me ? V.T0 : V.foe.t;
  V.M.dr[s] =
    !b.dr || (s === V.me && V.hand)
      ? null
      : drawn(V.xi[s], b.sh === t.sh ? { ...STY, ...b } : { ...t, ...dialsIn(b) }, V.ease[s], b.dr, V.M.sp[s]);
};
/* another shape: the same men, moved to where they fit best */
export function reshape(f, me = V.me, how = true) {
  const sl = SHAPES[f].s,
    xi = V.xi[me],
    P = S.G.P,
    M = V.M;
  if (V.T[me].sh === f) return;
  if (how === true && me === V.me) V.tape.push([V.n, 'shape', f]);
  const old = [...xi],
    slots = [...Array(10).keys()].map(k => k + 1),
    to = {};
  for (const k of slots) {
    let b = -1,
      bv = -1;
    for (const j of slots)
      if (!(j in to)) {
        const s = old[j] < 0 ? 0 : jobLevel(old[j], sl[k].p);
        if (s > bv) {
          bv = s;
          b = j;
        }
      }
    to[b] = k;
  }
  const move = (A, n) => {
    const s = A.slice(me * 11 * n, (me * 11 + 11) * n);
    for (const j in to) for (let q = 0; q < n; q++) A[(me * 11 + to[j]) * n + q] = s[j * n + q];
  };
  for (const A of [M.px, M.py, M.on, M.fit, M.fitk, M.yel, M.frag, M.hot]) move(A, 1);
  move(M.ps, NS);
  V.who_++;
  for (const j in to) {
    xi[to[j]] = old[j];
    if (V.who[old[j]]) V.who[old[j]].j = to[j];
  }
  const t = V.tape;
  V.tape = [];
  retactic(me, { sh: f, move: {}, arrow: {}, ro: {}, ins: {}, out: null }, me === V.me ? how : false);
  V.tape = t;
}
/* they believe it a bit more, or a bit less */
export function lift(x) {
  V.tape.push([V.n, 'lift', x]);
  V.M.boost[V.me] += x;
  M_.tire(V.M);
}
export const mark = (what, before, kind = 'plan', x = null, own) => {
  if (kind !== 'shout' && !own) V.tape.push([V.n, 'mark', what, kind, x]);
  V.marks.push({ t: V.M.t, half: V.M.half, what, kind, x, a: before, b: M_.clone(V.M), g: [...V.M.g] });
  V.calls++;
};
/* what's different about the plan, in as few words as he'd use */
export const DIFF = [
    ['ment', 'more attack', 'less attack'],
    ['press', 'more pressing', 'less pressing'],
    ['line', 'higher line', 'deeper line'],
    ['direct', 'longer passing', 'shorter passing'],
    ['width', 'more width', 'less width'],
    ['tempo', 'more tempo', 'less tempo'],
    ['cmp', 'tighter without it', 'looser without it'],
    ['ctr', 'breaking quicker', 'breaking slower'],
    ['cps', 'hunting it straight back', 'dropping off when we lose it'],
    ['off', 'an offside trap', 'no offside trap'],
    ['wst', 'taking our time in front', 'no messing about in front'],
    ['trg', 'pressing when you said', 'pressing when it suits'],
    ['bld', 'a way out they all know', 'any way out']
  ],
  TRG = ['', 'pressing on a bad touch', 'pressing out wide', 'pressing the ball backwards'],
  BLD = ['', 'out through the middle', 'out down the sides', 'out down our left', 'out down our right'];
export const differs = (a, b) => {
  const ch = [];
  if (a.sh !== b.sh) ch.push(SHAPES[b.sh].n);
  for (const [k, up, down] of DIFF)
    if ((b[k] || 0) !== (a[k] || 0))
      ch.push(k === 'trg' && b.trg ? TRG[b.trg] : k === 'bld' && b.bld ? BLD[b.bld] : (b[k] || 0) > (a[k] || 0) ? up : down);
  const o = t => (t.out != null && t.out !== t.sh ? t.out : -1);
  if (o(a) !== o(b) && a.sh === b.sh) ch.push(o(b) < 0 ? 'one shape for everything' : `${SHAPES[o(b)].n} without the ball`);
  if (JSON.stringify(a.sp || {}) !== JSON.stringify(b.sp || {})) ch.push('set pieces your way');
  if (!a.dr && b.dr) ch.push("an envelope in Pat's sock");
  return ch;
};
/* and what's different about what the men have been told */
export const told = (a, b, xi, sh) => {
  const o = [];
  SHAPES[sh].s.forEach((s, k) => {
    if (xi[k] < 0) return;
    const r = roleOf(b, k, s.p);
    if (roleOf(a, k, s.p) !== r) o.push(`${last(xi[k])} to ${ROLES[r].n.toLowerCase()}`);
    const p = a.ins?.[k] || {},
      q = b.ins?.[k] || {};
    for (const [w, , lo, hi] of ASKS)
      if ((p[w] || 0) !== (q[w] || 0) && q[w]) o.push(`${last(xi[k])}: ${(q[w] > 0 ? hi : lo).toLowerCase()}`);
  });
  return o;
};
export const snap = () => M_.clone(V.M);
/* a match that was cut off: do again what you did, when you did it */
let held = null;
export function redo([, op, x, y, z]) {
  if (['swap', 'tac', 'shape', 'lift'].includes(op)) held ||= snap();
  if (op === 'swap') swap(V.me, x, y);
  else if (op === 'auto') swap(V.me, x, y, 1);
  else if (op === 'tac') retactic(V.me, x, true);
  else if (op === 'shape') reshape(x);
  else if (op === 'lift') lift(x);
  else if (op === 'shout') shout(x);
  else if (op === 'mark') {
    mark(x, held || snap(), y, z);
    held = null;
  }
}
// ---------- what you can shout. Three proper ones a game: after that you're just noise.
export const SHOUTS = [
  { k: 'push', l: 'Push up!', d: 'Higher line, more bodies forward', t: { line: 1, ment: 1 } },
  { k: 'press', l: 'Get after them!', d: 'Press all over the pitch. Tiring', t: { press: 1, tempo: 1 } },
  { k: 'calm', l: 'Calm down!', d: 'Slow it, keep it, breathe', t: { tempo: -1, direct: -1 } },
  { k: 'deep', l: 'Drop off!', d: 'Deeper and narrower', t: { line: -1, ment: -1, width: -1 } },
  { k: 'long', l: 'Get it forward!', d: 'Skip the midfield', t: { direct: 1, ment: 1 } },
  { k: 'heart', l: 'Come on!', d: 'No plan. Just feeling', b: 0.1 }
];
export function shout(k, info) {
  const x = SHOUTS.find(s => s.k === k),
    before = snap(),
    pow = [0.35, 0.75, 1, 1][V.voice] ?? 0;
  V.voice = Math.max(0, V.voice - 1);
  if (V.shout) endShout();
  const s = V.me;
  V.shout = { k, was: { ...V.T[s] }, b: x.b ? x.b * pow * (hook.heart?.() ?? 1) : 0 };
  const was = {};
  if (x.b) {
    V.M.boost[s] += V.shout.b;
    M_.tire(V.M);
  } else {
    const t = {};
    for (const a in x.t) {
      was[a] = V.T[s][a] || 0;
      t[a] = clamp(was[a] + x.t[a], -2, 2);
    }
    retactic(s, t);
  }
  V.M.ex = { t: V.M.t + 600, k: s, b: V.shout.b, was };
  V.tape.push([V.n, 'shout', k]);
  mark(`“${x.l}”`, before, 'shout', { d: V.M.g[s] - V.M.g[1 - s], ...info, k, pow });
  V.say.push([
    V.M.t,
    V.M.half,
    'shout',
    pow < 0.5
      ? `You shout “${x.l}” Nobody looks round. They've heard enough from you.`
      : `You shout “${x.l}” ${pick(['Heads turn.', 'They heard that one. So did row Z.', 'The fourth official takes a step back.', 'Two of them nod.', 'Your voice cracks slightly. It counts.'])}`
  ]);
}
function endShout() {
  const s = V.me,
    x = V.shout;
  if (!x) return;
  /* the match itself may have dropped it already */
  if (V.M.ex) M_.hush(V.M);
  if (!x.b) {
    const d = SHOUTS.find(z => z.k === x.k).t,
      t = {};
    for (const a in d) t[a] = x.was[a] || 0;
    retactic(s, t);
  }
  V.shout = null;
}
// ---------- the plan you left with Pat, for when it's needed
function drawer() {
  const M = V.M,
    s = V.me,
    d = V.T0.dr;
  if (!d || V.hand || M.over || M.half > 2 || M.t < (V.dt || 0)) return;
  V.dt = M.t + 20;
  let n = 0;
  for (let j = 0; j < 11; j++) n += M.on[s * 11 + j];
  const g = M.g[s] - M.g[1 - s],
    w = n < 11 && d.ten ? 'ten' : M.half > 1 && M.t > (d.at || 70) * 60 ? (g > 0 ? 'lead' : g < 0 ? 'trail' : 'level') : '';
  if (!w || w === M.was[s]) return;
  const t = w === 'level' ? (M.was[s] ? V.T0 : null) : d[w] ? merged(V.T0, d[w]) : null;
  if (t) {
    const b = snap(),
      was = { ...V.T[s] };
    if (V.shout) endShout();
    if (t.sh !== V.T[s].sh) reshape(t.sh, s, 'drawer');
    retactic(s, { ...dialsIn(t), ro: t.ro || {}, ins: t.ins || {}, out: t.out ?? null }, 'drawer');
    M.was[s] = w;
    const ch = differs(was, V.T[s]);
    if (ch.length) {
      mark(
        `Pat's envelope: ${ch.join(', ')}`,
        b,
        'plan',
        {
          a: { sh: was.sh, ...dialsIn(was) },
          b: { sh: V.T[s].sh, ...dialsIn(V.T[s]) },
          dr: w,
          d: g,
          men: [n, 11],
          legs: 74,
          coh: 60,
          pace: 0
        },
        1
      );
      V.say.push([
        M.t,
        M.half,
        'drawer',
        {
          lead: `Pat opens the envelope marked “winning”. He's had it in his sock.`,
          trail: `Pat opens the envelope marked “losing”. It's the one with tea on it.`,
          ten: `Pat opens the envelope marked “ten men”. He's been saving it since August.`,
          level: `Pat puts the envelope back in his sock.`
        }[w]
      ]);
    }
  } else if (M.was[s]) M.was[s] = w;
}
// ---------- the other dugout
function other() {
  if (hook.think) return hook.think();
  const s = 1 - V.me,
    G = S.G,
    M = V.M,
    m = M.t / 60,
    d = M.g[s] - M.g[1 - s] + (V.agg ? V.agg[s] - V.agg[1 - s] : 0),
    T = V.T[s];
  if (m > 54 && V.used[s] < 5 && luck(m > 78 ? 0.5 : 0.3)) {
    const sl = SHAPES[T.sh].s;
    let b = -1,
      bv = 0;
    for (let j = 1; j < 11; j++) {
      const p = s * 11 + j,
        i = V.xi[s][j];
      if (!M.on[p] || i < 0) continue;
      const c = V.sub[s]
        .filter(x => G.P.p1[x])
        .map(x => [x, jobLevel(x, sl[j].p)])
        .sort((x, y) => y[1] - x[1])[0];
      if (!c) continue;
      const v = c[1] - jobLevel(i, sl[j].p) + (78 - M.fit[p]) * 0.42 + (M.yel[p] ? 2 : 0) + (M.fitk[p] < 1 ? 20 : 0) + vr() * 2;
      if (v > bv) {
        bv = v;
        b = [j, c[0]];
      }
    }
    if (b !== -1 && bv > 3.2) swap(s, b[0], b[1]);
  }
  const w = m > 82 ? (d < 0 ? 2 : d > 0 ? -1 : 0) : m > 62 ? (d < 0 ? 1 : d > 1 ? -1 : 0) : 0,
    base = styleOf(V.op).ment || 0,
    want = clamp(base + w, -2, 2);
  if (want !== T.ment && !(V.oM === want)) {
    V.oM = want;
    retactic(s, { ment: want, line: clamp((styleOf(V.op).line || 0) + (w > 0 ? 1 : w < 0 ? -1 : 0), -1, 1) });
    if (w)
      V.say.push([
        M.t,
        M.half,
        'opp',
        w > 0
          ? pick([`${C(V.op).s} are throwing bodies forward.`, `${C(V.op).mgr.n} waves ${C(V.op).s} up the pitch.`])
          : pick([
              `${C(V.op).s} drop in. They'd take this now.`,
              `${C(V.op).mgr.n} has seen enough football for one day. ${C(V.op).s} sit back.`
            ])
      ]);
  }
}
// ---------- time passes until something worth seeing happens
const BIG = new Set([EV.GOAL, EV.SAVE, EV.POST, EV.WIDE, EV.BLOCK]);
export function go(secs = 150, level = 1) {
  const M = V.M,
    t0 = M.t;
  let g = 0;
  for (;;) {
    /* one step can hold several events (a goal with the last kick, then the whistle): each gets its turn */
    if (V.evi >= M.ev.length) {
      if (M.over || g++ >= 900 || M.t - t0 > secs) break;
      V.f0 = M.fr.length;
      V.h0 = M.half;
      if (V.n === V.stop) break;
      M_.step(M);
      V.n++;
      drawer();
      if (V.shout && !M.ex) endShout();
      if (M.t > (V.nextAI ||= 600)) {
        V.nextAI = M.t + 240;
        other();
      }
    }
    while (V.evi < M.ev.length) {
      const x = M.ev[V.evi++],
        ty = x[1],
        h0 = V.h0,
        f0 = V.f0;
      if (ty === EV.HT) {
        V.nextAI = 0;
        const y = V.M.half;
        V.nextAI = M.t + 400;
        momentum(true);
        return { k: 'ht', half: y };
      }
      if (ty === EV.INJ) {
        const p = x[2],
          i = pid(p);
        if (i >= 0) {
          V.hurtK = hurt(i);
          noted('inj', x, i);
        }
        V.say.push([x[0], h0, mine(p) ? 'inj' : 'oinj', `${last(i)} is down, and he's not getting up quickly.`]);
        if (mine(p)) return { k: 'inj', p, i };
        else {
          const s = sideP(p),
            j = p % 11,
            c = V.sub[s].filter(z => (S.G.P.p1[z] === 0) === (j === 0))[0];
          if (c != null && V.used[s] < 5) swap(s, j, c);
        }
      }
      if (ty === EV.RED) {
        const i = pid(x[2]);
        noted('red', x, i);
        V.say.push([x[0], h0, 'red', `Red card! ${last(i)} is off.`]);
        if (i >= 0) V.cards[i] = 'r';
        return { k: 'red', p: x[2], i };
      }
      if (ty === EV.YEL) {
        const i = pid(x[2]);
        if (i >= 0) V.cards[i] = V.cards[i] === 'r' ? 'r' : 'y';
        if (level > 1 || maybe(0.5)) V.say.push([x[0], h0, 'yel', say('yel', { a: x[2] })]);
      }
      if (ty === EV.PEN) V.pen = { p: x[2], d: x[3] };
      if (ty === EV.GOAL) {
        (V.goalBy ||= new Map()).set(x, pid(x[2]));
        (V.asBy ||= new Map()).set(x, x[4]?.as >= 0 ? pid(x[4].as) : -1);
      } else if (x[4]?.pen && BIG.has(ty)) noted('miss', x, pid(x[2]), { saved: ty === EV.SAVE });
      if (BIG.has(ty)) {
        const inf = x[4] || {},
          big =
            ty === EV.GOAL ||
            inf.pen ||
            ty === EV.POST ||
            inf.xg > (level > 1 ? 0.07 : 0.15) ||
            (ty === EV.SAVE && inf.xg > 0.11) ||
            (inf.one && inf.xg > 0.2);
        if (big && (level > 0 || ty === EV.GOAL)) {
          let to = M.fr.length - 1;
          for (let q = f0; q < M.fr.length; q++)
            if (M.fr[q].e === ty) {
              to = q;
              break;
            }
          let fr = to,
            n = 0;
          while (fr > 0 && n < (inf.pen ? 1 : 8) && ![EV.KICK].includes(M.fr[fr].e) && M.fr[fr].t > M.fr[to].t - 34) {
            fr--;
            n++;
            if ([EV.CORNER, EV.FK, EV.GK, EV.THROW].includes(M.fr[fr].e)) break;
            if (M.fr[fr].k !== M.fr[to].k && n > 2) break;
          }
          V.hl++;
          momentum();
          const tx = goalText(ty, x, inf);
          V.say.push([x[0], h0, ty === EV.GOAL ? (mine(x[2]) ? 'goal' : 'ogoal') : mine(x[2]) ? 'chance' : 'ochance', tx]);
          return {
            k: 'hl',
            from: fr,
            to,
            e: ty,
            p: x[2],
            by: x[3],
            inf,
            t: x[0],
            half: h0,
            text: tx,
            goal: ty === EV.GOAL,
            mine: mine(x[2]),
            g: [x[7], x[8]]
          };
        } else if (ty !== EV.GOAL && maybe(0.35)) V.say.push([x[0], h0, 'bit', goalText(ty, x, inf)]);
      }
    }
  }
  momentum();
  return M.over ? { k: 'ft' } : { k: 'tick' };
}
function momentum(end) {
  const M = V.M,
    m = Math.floor(M.t / 300);
  const a = [M.ts[2] * 6 + M.ts[8] * 0.35 + M.ts[12] * 0.1, M.ts[NT + 2] * 6 + M.ts[NT + 8] * 0.35 + M.ts[NT + 12] * 0.1],
    q = (V.half5 ||= []);
  const idx = (M.half - 1) * 12 + m;
  const l = V.m0 || [0, 0];
  if (V.mi !== idx || end) {
    V.mom.push([a[0] - l[0], a[1] - l[1]]);
    V.m0 = a;
    V.mi = idx;
  }
}
/* things people will want to read about */
const noted = (k, x, i, o) => (V.log ||= []).push({ k, t: x[0], at: minute(x[0], V.h0), s: sideP(x[2]), i, ...o });
const zone = (x, y) =>
  Math.abs(y - 34) > 14
    ? 'from the angle'
    : x > 97
      ? 'from close in'
      : x > 88
        ? 'from ten yards'
        : x > 82
          ? 'from the edge of the box'
          : 'from distance';
const pk = a => a[Math.floor(Math.random() * a.length)];
export const SAY = {
  goalM: [
    '{a} scores. Bedlam in the away end of your chest.',
    '{a}! In off nothing but belief.',
    '{a} {z}. Pat hugs a substitute, then apologises.',
    'It’s in! {a} {z}, and the bench is on the pitch.',
    '{a} sweeps it home. Somebody’s spilled your tea. It might have been you.',
    '{a} buries it. You pretend you knew.',
    'Goal! {a}, cool as a cellar.',
    '{a} doesn’t miss those. Well, he does. But not that one.'
  ],
  goalO: [
    '{a} scores {z}. It goes very quiet round your bit of the pitch.',
    '{a}, and nobody near him. You’ll be watching that one again.',
    '{a} finds the corner. Pat writes something down and underlines it.',
    'They’ve scored. {a}. You look at your shoes. Good shoes.',
    '{a} {z}. The fourth official says “unlucky”. He doesn’t mean it.',
    'It’s {a}. Of course it’s {a}.'
  ],
  saveM: [
    '{a} {z}: brilliant save.',
    '{a} hits it well. The keeper hits it away.',
    'Saved! {a} had both hands on his head before it landed.',
    '{a} makes the keeper earn his money.'
  ],
  saveO: [
    '{a} {z}, and your keeper gets a glove on it.',
    'Big save. {a} was already turning to celebrate.',
    'Your keeper goes full length to keep out {a}.',
    '{a} shoots, your keeper says no.'
  ],
  wideM: [
    '{a} {z}. Wide. You kick a water bottle. It’s a good strike.',
    '{a} drags it past the post.',
    'Over the bar from {a}. A man in row M catches it and gets a round of applause.',
    '{a} should do better. {a} knows it.'
  ],
  wideO: [
    '{a} puts it wide. You start breathing again.',
    '{a} {z}, over the top. Let off.',
    '{a} misses. Pat crosses himself. He isn’t religious.'
  ],
  postM: [
    'Off the post! {a} can’t believe it. Nor can the post.',
    '{a} hits the woodwork, and four thousand people say the same word.'
  ],
  postO: [
    '{a} rattles the bar. You’re still in this by the width of some paint.',
    'Off the post from {a}. The luck’s with you, for now.'
  ],
  blockM: ['{a} shoots, and it’s blocked. Bodies everywhere.', '{a} {z}: charged down.'],
  blockO: ['{a} shoots, somebody throws himself in front of it. Lovely.', 'Blocked! That’s going to bruise.'],
  penM: ['Penalty! {a} puts it on the spot and looks at nobody.'],
  penO: ['Penalty to them. {a} has the ball under his arm already.'],
  penMissM: ['{a} from the spot… missed! You could hear a pin drop, then a lot of language.'],
  penMissO: ['{a} from the spot… missed! Your keeper is under a pile of people.'],
  penGoalM: ['{a} from the spot. No fuss. One-nil to nerves.'],
  penGoalO: ['{a} sends your keeper the wrong way from the spot.'],
  yel: [
    '{a} goes in the book.',
    'Yellow card for {a}. He asks what for. He knows what for.',
    '{a} is booked for a bit of everything.',
    'The referee has a word with {a}, then shows him a yellow one.'
  ]
};
const say = (k, o) =>
  pk(SAY[k])
    .replace(/\{a\}/g, last(pid(o.a)))
    .replace('{z}', o.z || '');
function goalText(ty, x, inf) {
  const s = mine(x[2]) ? 'M' : 'O',
    z = zone(inf.X || 90, inf.Y || 34),
    k = inf.pen
      ? ty === EV.GOAL
        ? 'penGoal'
        : 'penMiss'
      : ty === EV.GOAL
        ? 'goal'
        : ty === EV.SAVE
          ? 'save'
          : ty === EV.POST
            ? 'post'
            : ty === EV.BLOCK
              ? 'block'
              : 'wide';
  let t = say(k + s, { a: x[2], z });
  if (ty === EV.GOAL && !inf.pen && inf.as >= 0 && pid(inf.as) >= 0)
    t += ` ${pk(['Made by', 'Set up by', 'The pass came from', 'Put on a plate by'])} ${last(pid(inf.as))}.`;
  return t.replace(/ +/g, ' ');
}
// ---------- it's over
export const stat = k => {
    const a = V.M.ts,
      n = NT;
    return [a[TSI[k]], a[n + TSI[k]]];
  },
  poss = () => {
    const [a, b] = stat('time');
    return Math.round((a / (a + b || 1)) * 100);
  };
export const scoreNow = () => {
  const g = V.M.g;
  return V.agg ? [g[0] + V.agg[0], g[1] + V.agg[1]] : g;
};
export const level_ = () => {
  const [a, b] = scoreNow();
  return a === b;
};
export function needMore() {
  if (!V.dec || !level_()) return null;
  return V.M.half <= 2 ? 'et' : 'pens';
}
export const extraTime = () => {
  M_.extra(V.M);
  if (SUBS() === 5) V.max = 6;
  V.nextAI = V.M.t + 200;
};
export function penalties() {
  V.pens = shootout(V.xi[0], V.xi[1]);
  return V.pens;
}
export function rate(i) {
  const w = V.who[i],
    p = w.s * 11 + w.j,
    a = new Float32Array(NS);
  if (w.ps) a.set(w.ps);
  if (V.xi[w.s][w.j] === i) for (let j = 0; j < NS; j++) a[j] += V.M.ps[p * NS + j];
  const g = V.M.g[w.s] - V.M.g[1 - w.s],
    pos = S.G.P.p1[i],
    mn = mins(i),
    sh = Math.min(1, 0.35 + mn / 90),
    con = V.M.g[1 - w.s];
  let r =
    6.35 +
    a[ST.goal] * 0.95 +
    a[ST.asst] * 0.6 +
    a[ST.key] * 0.1 +
    (a[ST.won] - a[ST.lost]) * 0.035 +
    a[ST.beat] * 0.05 -
    a[ST.beaten] * 0.05 +
    a[ST.int] * 0.035 +
    (a[ST.air] - a[ST.airl]) * 0.05 -
    a[ST.yel] * 0.15 -
    a[ST.red] * 1.4 -
    a[ST.err] * 0.07 +
    (a[ST.ok] - (a[ST.pass] - a[ST.ok]) * 2.2) * 0.005 +
    Math.sign(g) * 0.22 * sh;
  if (pos === 0) r = 6.3 + a[ST.save] * 0.24 - con * 0.28 + (con ? 0 : 0.5) + Math.sign(g) * 0.15;
  else if (pos < 4) r += (con === 0 && mn > 60 ? 0.4 : 0) - con * 0.1;
  return [clamp(Math.round(r * 10) / 10, 3, 10), a, mn];
}
export const mins = i => {
  const w = V.who[i],
    end = Math.max(90, Math.round(V.M.t / 60));
  return w ? Math.max(1, (w.off || (V.M.over ? end : Math.round(V.M.t / 60))) - w.on) : 0;
};
export function finish() {
  const G = S.G,
    P = G.P,
    M = V.M;
  if (V.fin) return V.fin;
  const all = Object.keys(V.who).map(Number),
    rs = all.map(i => {
      const [r, a, m] = rate(i);
      return { i, r, a, m, s: V.who[i].s };
    });
  const ev = [];
  for (const e of M.ev) if (e[1] === EV.GOAL) ev.push([Math.min(120, Math.floor(e[0] / 60) + 1), e[2] < 11 ? 0 : 1, 0, 0, e]);
  const goals = V.goals || [],
    fr = V.q.t === 'F';
  for (const x of rs) {
    const w = V.who[x.i],
      p = w.s * 11 + w.j;
    if (fr) {
      /* a friendly goes in the legs and nowhere else */
      P.last[x.i] = G.day;
      P.form[x.i] = clamp(Math.round(P.form[x.i] * 0.85 + x.r * 1.5), 20, 99);
      P.fit[x.i] = Math.max(25, Math.min(P.fit[x.i], Math.round(V.xi[w.s][w.j] === x.i ? M.fit[p] : 72)));
      continue;
    }
    for (let q = 0; q < x.a[ST.goal]; q++) {
      P.gls[x.i]++;
      P.cgls[x.i]++;
    }
    P.ast[x.i] += Math.round(x.a[ST.asst]);
    const cs = M.g[1 - x.s] === 0 && P.p1[x.i] < 4;
    stamp(x.i, x.m, x.r, cs);
    P.fit[x.i] = Math.max(25, Math.min(P.fit[x.i], Math.round(V.xi[w.s][w.j] === x.i ? M.fit[p] : 72)));
    if (x.a[ST.yel]) {
      P.yel[x.i]++;
      if (P.yel[x.i] % 5 === 0) P.ban[x.i]++;
    }
    if (x.a[ST.red]) {
      P.red[x.i]++;
      P.ban[x.i] += x.a[ST.yel] > 1 ? 1 : 3;
    }
  }
  const m = V.m,
    day = G.day;
  const r = { h: M.g[0], w: M.g[1], ev: goals, pens: V.pens };
  V.tie = settle(V.id, V.k, r);
  after(V.id);
  rs.sort((a, b) => b.r - a.r);
  return (V.fin = { rs, motm: rs[0], r, d: day });
}
