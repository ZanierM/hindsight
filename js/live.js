// Your match, from the technical area.
import { S, R, ri, rf, pick, chance, clamp, C, L, F, POS, PI, name, last, suits, quals, isMe, hash, age } from './core.js';
import { SHAPES, STY, pickXI, bench, styleOf, power, stamp, hurt, HURT, shootout } from './squad.js';
import * as M_ from './match.js';
import * as Z from './season.js';
import { settle, after } from './life.js';
const { EV, ST, NS, NA, AT, TSI } = M_,
  NT = 13;
export let V = null;
export const drop = () => {
  V = null;
};
const atOf = (i, sp, ease = 0) => {
  if (i < 0) return new Float32Array(NA).fill(34);
  const P = S.G.P,
    q = quals(i),
    o = new Float32Array(NA),
    f = suits(i, sp) * (1 + (P.form[i] - 65) * 0.0006 + (P.mor[i] - 65) * 0.0004);
  for (let a = 0; a < NA; a++) o[a] = q[a] * f + ease;
  if (POS[sp] === 'GK' && P.p1[i]) {
    o[16] = 30;
    o[17] = 25;
  }
  return o;
};
export const shapeOf = t => {
  const sl = SHAPES[t.sh].s;
  return sl.map((s, k) => {
    const a = t.arrow?.[k],
      m = t.move?.[k];
    return { x: m ? m[0] : s.x, y: m ? m[1] : s.y, ax: a ? a[0] : dflt(s, t)[0], ay: a ? a[1] : dflt(s, t)[1] };
  });
};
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
const eased = (X, T) => {
  const [a, b] = X.map((x, k) => power(x, SHAPES[T[k].sh].s)),
    s = (a.o + a.d - b.o - b.d) / 2,
    e = Math.sign(s) * Math.max(0, Math.abs(s) - 4) * EASE;
  return [-e / 2, e / 2];
};
const EASE = 0.5;
export const sideOf = (xi, t, ease = 0) => {
  const sl = SHAPES[t.sh].s;
  return {
    at: xi.map((i, k) => atOf(i, sl[k].p, ease)),
    shape: shapeOf(t),
    tac: { sh: t.sh, ment: t.ment, press: t.press, line: t.line, direct: t.direct, width: t.width, tempo: t.tempo },
    fit: xi.map(i => (i < 0 ? 60 : S.G.P.fit[i]))
  };
};
/* set the match up. me is 0 at home, 1 away */
export function make(id, k, xi, tac, sub, seed) {
  const G = S.G,
    q = G.cp[id],
    m = q.m[k],
    me = isMe(m[1]) ? 0 : 1,
    op = me ? m[1] : m[2],
    os = { ...STY, ...styleOf(op) },
    ox = pickXI(op, os.sh, { rest: 1 }),
    ob = bench(op, ox, 9),
    X = me ? [ox, xi] : [xi, ox],
    T = me ? [os, tac] : [tac, os],
    ez = eased(X, T),
    M = M_.newMatch(sideOf(X[0], T[0], ez[0]), sideOf(X[1], T[1], ez[1]), seed ?? (R() * 2 ** 31) | 0, { neutral: m[6] === 'n' });
  const ko = q.t === 'K' || (q.t === 'E' && m[5] > 50),
    tie = ko ? q.rd.at(-1).ties.find(t => t[2] === k || t[3] === k) : null;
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
  M.fr = [];
  M_.opening(M);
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
    max: q.t === 'F' ? 9 : 5,
    T: T.map(t => ({ ...STY, ...t })),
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
    ease: ez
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
export function swap(s, j, inn) {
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
  M_.putOn(V.M, p, atOf(inn, sl[j].p, V.ease[s]), Math.max(80, S.G.P.fit[inn]));
  V.M.fitk[p] = 1;
  V.say.push([V.M.t, V.M.half, s === V.me ? 'sub' : 'osub', `${last(inn)} on for ${last(out)}.`]);
}
export function retactic(s, t, plan) {
  V.T[s] = { ...V.T[s], ...t };
  if (plan && s === V.me && V.shout) {
    /* a new plan while they can still hear you: that's what they go back to */
    for (const a in t)
      if (a in V.shout.was) V.shout.was[a] = t[a];
    if (V.M.ex) for (const a in V.M.ex.was) if (a in t) V.M.ex.was[a] = t[a];
  }
  M_.setSide(V.M, s, sideOf(V.xi[s], V.T[s], V.ease[s]));
  M_.tire(V.M);
}
export const mark = (what, before) => {
  V.marks.push({ t: V.M.t, half: V.M.half, what, a: before, b: M_.clone(V.M), g: [...V.M.g] });
  V.calls++;
};
export const snap = () => M_.clone(V.M);
// ---------- what you can shout. Three proper ones a game: after that you're just noise.
export const SHOUTS = [
  { k: 'push', l: 'Push up!', d: 'Higher line, more bodies forward', t: { line: 1, ment: 1 } },
  { k: 'press', l: 'Get after them!', d: 'Press all over the pitch. Tiring', t: { press: 1, tempo: 1 } },
  { k: 'calm', l: 'Calm down!', d: 'Slow it, keep it, breathe', t: { tempo: -1, direct: -1 } },
  { k: 'deep', l: 'Drop off!', d: 'Deeper and narrower', t: { line: -1, ment: -1, width: -1 } },
  { k: 'long', l: 'Get it forward!', d: 'Skip the midfield', t: { direct: 1, ment: 1 } },
  { k: 'heart', l: 'Come on!', d: 'No plan. Just feeling', b: 0.1 }
];
export function shout(k) {
  const x = SHOUTS.find(s => s.k === k),
    before = snap(),
    pow = [0.35, 0.75, 1, 1][V.voice] ?? 0;
  V.voice = Math.max(0, V.voice - 1);
  if (V.shout) endShout();
  const s = V.me;
  V.shout = { k, was: { ...V.T[s] }, b: x.b ? x.b * pow : 0 };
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
  mark(`“${x.l}”`, before);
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
// ---------- the other dugout
function other() {
  const s = 1 - V.me,
    G = S.G,
    M = V.M,
    m = M.t / 60,
    d = M.g[s] - M.g[1 - s] + (V.agg ? V.agg[s] - V.agg[1 - s] : 0),
    T = V.T[s];
  if (m > 54 && V.used[s] < 5 && chance(m > 78 ? 0.5 : 0.3)) {
    const sl = SHAPES[T.sh].s;
    let b = -1,
      bv = 0;
    for (let j = 1; j < 11; j++) {
      const p = s * 11 + j,
        i = V.xi[s][j];
      if (!M.on[p] || i < 0) continue;
      const c = V.sub[s]
        .filter(x => G.P.p1[x])
        .map(x => [x, (G.P.ab[x] / 10) * suits(x, sl[j].p)])
        .sort((x, y) => y[1] - x[1])[0];
      if (!c) continue;
      const v =
        c[1] -
        (G.P.ab[i] / 10) * suits(i, sl[j].p) +
        (78 - M.fit[p]) * 0.42 +
        (M.yel[p] ? 2 : 0) +
        (M.fitk[p] < 1 ? 20 : 0) +
        rf(0, 2);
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
      M_.step(M);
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
        V.say.push([x[0], h0, 'red', `Red card! ${last(i)} is off.`]);
        if (i >= 0) V.cards[i] = 'r';
        return { k: 'red', p: x[2], i };
      }
      if (ty === EV.YEL) {
        const i = pid(x[2]);
        if (i >= 0) V.cards[i] = V.cards[i] === 'r' ? 'r' : 'y';
        if (level > 1 || chance(0.5)) V.say.push([x[0], h0, 'yel', say('yel', { a: x[2] })]);
      }
      if (ty === EV.PEN) V.pen = { p: x[2], d: x[3] };
      if (ty === EV.GOAL) (V.goalBy ||= new Map()).set(x, pid(x[2]));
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
        } else if (ty !== EV.GOAL && chance(0.35)) V.say.push([x[0], h0, 'bit', goalText(ty, x, inf)]);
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
  V.max = 6;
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
