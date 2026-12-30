// The dressing room. Who trusts you and why, who they listen to, who eats lunch with whom, and what happens when enough of them stop listening.
// It only exists for the club you're at. Everything in here moves because of something you did, or didn't.
import {
  S,
  C,
  F,
  R,
  POS,
  PNAME,
  name,
  last,
  age,
  hash,
  clamp,
  sum,
  pick,
  chance,
  suits,
  fitNow,
  yrsLeft,
  Cap,
  month,
  LMON
} from './core.js';
import { SHAPES, easing } from './squad.js';
import { ST } from './match.js';
import * as Z from './season.js';
import * as W from './life.js';
import * as LV from './live.js';
import { trait, known, learn, grow, inWords } from './mind.js';
import { TALK, LATER, ROWS, GRIPE } from './talks.js';
import { fresh } from './paper.js';

const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
  num = n => WORD[n] || String(n),
  list = a => (a.length < 2 ? a[0] || '' : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
/* letters go through the front office, which tells us how */
export const post = { mail: null, fill: null, vow: null, remember: null, fx: null, check: null };

// ---------- the room itself
export function room() {
  const G = S.G;
  if (!G || G.me < 0) return null;
  if (G.room?.c === G.me) return G.room;
  const r = (G.room = { c: G.me, d: G.day, t: {}, s: {}, at: {}, ties: [], men: [], due: [], last: {}, h: [], cap: -1, low: 0 });
  /* a big name walks in with some credit. Then it's up to him */
  const st = clamp((G.my.rep - C(G.me).rep) * 0.5, -5, 9);
  for (const i of G.sq[G.me]) {
    r.t[i] = Math.round(50 + st + (hash(i, 400) - 0.5) * 9);
    /* Pat has known most of them for years and tells you what he can remember */
    learn(i, trait(i, 'lea') > 13 ? 'lea' : 1);
    learn(i, 1 + Math.floor(hash(i, 401) * 3));
  }
  r.cap = heir();
  return r;
}
export const trust = i => S.G.room?.t[i] ?? 50;
/* he thinks a bit more of you, or a bit less, and he knows why */
export function bump(i, d, why) {
  const r = room();
  if (!r || !d) return;
  r.t[i] = clamp(Math.round((trust(i) + d) * 10) / 10, 3, 97);
  if (why && Math.abs(d) >= 1) {
    const l = (r.at[i] ||= []);
    if (l[0]?.[0] === why) l[0] = [why, Math.round((l[0][1] + d) * 10) / 10, S.G.day];
    else l.unshift([why, d, S.G.day]);
    l.length = Math.min(4, l.length);
  }
}
export const settled = i => S.G.room?.s[i] ?? 100;
const mine = i => S.G.P.club[i] === S.G.me,
  has = (i, w, days) => (S.G.mem[i] || []).some(m => m[0] === w && m[2] === S.G.me && S.G.day - m[1] < days);

// ---------- who's who
/* what he thinks he is, which is what matters: a star, a regular, one of the squad, a kid or somebody Pat keeps forgetting */
export function standing(i) {
  const G = S.G,
    P = G.P,
    lv = W.levelOf(G.me),
    ab = P.ab[i] / 10,
    a = age(i),
    /* the ambitious ones round up */
    v = ab - lv + (trait(i, 'amb') - 10.5) * 0.09;
  return a < 21 && v < -0.5 ? 'kid' : v > 3.2 ? 'star' : v > -1.2 ? 'first' : v > -5 ? 'squad' : 'fringe';
}
const DUE = { star: 0.8, first: 0.62, squad: 0.3, kid: 0.1, fringe: 0.08 };
export const STAND = {
  star: 'Thinks he should always play',
  first: 'Expects to play',
  squad: 'Expects his share',
  kid: 'Learning',
  fringe: 'Expects very little'
};
/* how much he's played lately, of what there was */
export function share(i, n = 7) {
  const h = (S.G.room?.h || []).slice(0, n).filter(m => !m.out?.includes(i) && m.d >= (S.G.P.since[i] || 0));
  if (h.length < 3) return null;
  let v = 0,
    s = 0,
    late = 0;
  for (const m of h) {
    if (m.s.includes(i)) {
      s++;
      v += m.o[i] ? m.o[i] / 90 : 1;
    } else if (m.b[i]) {
      v += Math.max(0, 92 - m.b[i]) / 90;
      if (m.b[i] >= 74) late++;
    }
  }
  return { v: v / h.length, s, late, n: h.length };
}
/* how many weeks since he started, as he'd count it */
const idle = i => {
  const h = S.G.room?.h || [],
    k = h.find(m => m.s.includes(i));
  return Math.round((S.G.day - Math.max(k?.d || 0, h.at(-1)?.d ?? S.G.day, S.G.P.since[i] || 0)) / 7);
};
export function weight(i) {
  const G = S.G,
    P = G.P,
    ab = P.ab[i] / 10 - W.levelOf(G.me),
    here = Math.min(5, (G.day - (P.since[i] || -900)) / 365);
  return Math.max(
    1,
    (trait(i, 'lea') - 4) * 1.5 +
      clamp(ab, -6, 6) * 1.1 +
      here * 1.3 +
      (age(i) > 27 ? 4 : age(i) < 22 ? -5 : 0) +
      (G.room?.cap === i ? 9 : 0)
  );
}
/* the three or four the others look at before they laugh */
export const leaders = (n = 4) =>
  S.G.sq[S.G.me]
    .filter(i => S.G.P.par[i] < 0)
    .map(i => [i, weight(i)])
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(x => x[0]);
/* if there's no captain, it's whoever they'd follow and who plays most weeks */
const heir = () => {
  const G = S.G,
    lv = W.levelOf(G.me),
    l = G.sq[G.me]
      .filter(i => G.P.par[i] < 0 && age(i) > 21)
      .map(i => [
        i,
        trait(i, 'lea') * 1.4 + clamp(G.P.ab[i] / 10 - lv, -8, 5) * 1.6 + trait(i, 'loy') * 0.25 + (G.P.since[i] ? 0 : 3)
      ]);
  return l.sort((a, b) => b[1] - a[1])[0]?.[0] ?? -1;
};
export function armband(i) {
  const r = room(),
    was = r.cap;
  if (i === was) return;
  r.cap = i;
  if (was >= 0 && mine(was)) {
    bump(was, -13 - (trait(was, 'com') > 13 ? 4 : 0), 'band-');
    S.G.P.mor[was] = clamp(S.G.P.mor[was] - 12, 5, 99);
    post.remember(was, 'stripped');
    for (const j of friends(was)) bump(j, -2.5, 'mate');
  }
  bump(i, 9, 'band');
  S.G.P.mor[i] = clamp(S.G.P.mor[i] + 9, 5, 99);
  post.remember(i, 'captain');
  /* the room has a view */
  const ok = weight(i) >= weight(leaders(5).at(-1));
  for (const j of leaders(5)) if (j !== i && j !== was) bump(j, ok ? 0.6 : -2.5, ok ? null : 'band?');
  post.check(i);
  return ok;
}
export const captain = () => {
  const r = room();
  if (!r) return -1;
  if (r.cap < 0 || !mine(r.cap)) r.cap = heir();
  return r.cap;
};

/* and who has it when he isn't there: whoever you said, or whoever they'd turn to */
export const vice = () => {
  const r = room();
  if (!r) return -1;
  if (r.vc != null && r.vc !== r.cap && mine(r.vc)) return r.vc;
  return leaders(3).find(i => i !== r.cap) ?? -1;
};
// ---------- who gets on with whom
const tie = (a, b) => S.G.room?.ties.find(t => (t[0] === a && t[1] === b) || (t[0] === b && t[1] === a));
/* same country (and a long way from it), same age, same few years at the club, and then whatever it is that makes people get on */
export function bond(a, b) {
  const G = S.G,
    P = G.P,
    t = tie(a, b),
    home = W.natOf ? W.natOf(C(G.me).cc) : -1,
    lo = Math.min(a, b),
    hi = Math.max(a, b);
  return (
    (P.nat[a] === P.nat[b] ? (P.nat[a] === home ? 1 : 5.5) : 0) +
    (Math.abs(age(a) - age(b)) < 2.5 ? 2 : Math.abs(age(a) - age(b)) > 9 ? -1 : 0) +
    (hash(lo * 3 + 1, (hi * 7) & 0x7fff) - 0.55) * 11 +
    (t ? t[2] : 0)
  );
}
export const friends = (i, n = 3) =>
  S.G.sq[S.G.me]
    .filter(j => j !== i)
    .map(j => [j, bond(i, j)])
    .filter(x => x[1] > 6)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(x => x[0]);
export const rows = i =>
  (S.G.room?.ties || [])
    .filter(t => t[2] <= -7 && (t[0] === i || t[1] === i))
    .map(t => (t[0] === i ? t[1] : t[0]))
    .filter(mine);
function mix(a, b, d) {
  const r = room(),
    t = tie(a, b);
  if (t) {
    t[2] = clamp(t[2] + d, -14, 9);
    t[3] = S.G.day;
  } else r.ties.push([a, b, d, S.G.day]);
  r.ties = r.ties.filter(t => mine(t[0]) && mine(t[1]) && Math.abs(t[2]) > 0.6).slice(-60);
}

// ---------- are they with you?
export function support() {
  const G = S.G;
  if (G.me < 0) return 50;
  let a = 0,
    b = 0;
  for (const i of G.sq[G.me]) {
    const w = weight(i);
    a += w * trust(i);
    b += w;
  }
  return b ? a / b : 50;
}
export const supWord = v =>
  v > 74
    ? "They'd run through a wall"
    : v > 62
      ? "They're with you"
      : v > 53
        ? 'Mostly with you'
        : v > 44
          ? 'Waiting to see'
          : v > 34
            ? 'Muttering'
            : v > 25
              ? "They've stopped listening"
              : "They're talking without you";
export const trustWord = v =>
  v > 80
    ? 'He trusts you with everything'
    : v > 66
      ? 'He trusts you'
      : v > 56
        ? "He's coming round to you"
        : v > 44
          ? 'He hasn’t made his mind up about you'
          : v > 32
            ? 'He has his doubts about you'
            : v > 18
              ? "He doesn't trust you"
              : "He wouldn't believe you if you told him the time";

// ---------- how he feels, and every reason for it
/* [what, how much, in words]. The words go on his page, so nothing moves him that you can't see */
export function why(i) {
  const G = S.G,
    P = G.P,
    r = room(),
    o = [],
    st = standing(i),
    add = (k, v, t) => Math.abs(v) >= 1 && o.push({ k, v: Math.round(v), t });
  const run = r.h.slice(0, 5);
  if (run.length > 2) {
    const v = sum(run.map(m => m.got - m.exp)) / run.length;
    add(
      'form',
      clamp(v * 13, -14, 13) * (0.55 + trait(i, 'com') * 0.045),
      v > 0 ? 'Results have been good' : 'Results have been bad'
    );
  }
  const sh = share(i);
  if (sh && fitNow(i) && !easing(i)) {
    const gap = sh.v - DUE[st];
    if (gap < -0.12)
      add(
        'play',
        gap * 34 * (0.5 + (trait(i, 'com') + trait(i, 'amb')) * 0.03),
        st === 'kid'
          ? 'He wants a chance'
          : st === 'star' || st === 'first'
            ? "He isn't playing, and he thinks he should be"
            : 'He expected to play more'
      );
    else if (sh.v > 0.45) add('play', 5 + (st === 'kid' || st === 'squad' ? 5 : 0), "He's playing");
    if (sh.late >= 3 && sh.s === 0) add('cameo', -4, 'He only ever gets ten minutes');
  }
  const six = r.h.slice(0, 6),
    off = six.filter(m => m.o[i] && m.o[i] < 62 && !m.hurt?.includes(i)).length,
    oop = six.filter(m => m.x?.includes(i)).length;
  if (off > 1) add('hook', -off * 1.7 * (1.6 - trait(i, 'tem') * 0.06), 'He keeps getting taken off');
  if (oop > 1) add('place', -oop * 2.2 * (1.5 - trait(i, 'ada') * 0.05), "He's being played out of position");
  if (has(i, 'broke', 300)) add('broke', -13, 'You broke a promise');
  else if (has(i, 'kept', 200)) add('kept', 5, 'You kept a promise');
  if (P.par[i] < 0 && yrsLeft(i) < 0.95 && ['star', 'first', 'squad'].includes(st))
    add('deal', -4 - (yrsLeft(i) < 0.55 ? 3 : 0), "His contract's running down and nobody's rung him");
  if (has(i, 'renewed', 200)) add('deal', 7, "He's got a new contract");
  const pay = envy(i);
  if (pay) add('pay', -3 - Math.min(5, pay[1] * 1.6) * (0.4 + trait(i, 'amb') * 0.05), `He knows what ${last(pay[0])} earns`);
  if (has(i, 'blocked', 150))
    add('block', -5 - trait(i, 'amb') * 0.35 + trait(i, 'loy') * 0.2, 'You stopped him moving to a bigger club');
  if (has(i, 'captain', 240) && r.cap === i) add('band', 7, 'He has the armband');
  if (has(i, 'stripped', 240) && r.cap !== i) add('band', -9, 'You took the armband off him');
  const nu = G.sq[G.me].find(j => j !== i && P.p1[j] === P.p1[i] && has(j, 'signed', 60) && P.ab[j] > P.ab[i]);
  if (nu != null)
    add(
      'rival',
      trait(i, 'com') > 13 ? 2 : -(2 + (12 - trait(i, 'con')) * 0.35),
      trait(i, 'com') > 13 ? `${last(nu)} has made him sharper` : `You've signed ${last(nu)} for his position`
    );
  if (has(i, 'praise', 30)) add('said', 5, 'You told him he was playing well');
  if (has(i, 'telling', 30)) add('said', -4, 'You had words with him');
  if (settled(i) < 70) add('settle', -(100 - settled(i)) * 0.09, "He hasn't settled in yet");
  if (has(i, 'mate', 90)) add('mate', -4, 'A friend of his has gone');
  const foe = rows(i);
  if (foe.length) add('row', -4, `He and ${last(foe[0])} aren't speaking`);
  if (P.lst[i]) add('list', -9, "You've put him up for sale");
  add('trust', (trust(i) - 50) * 0.22, trust(i) > 50 ? 'He trusts you' : "He doesn't trust you");
  return o.sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
}
/* somebody no better than him on a lot more */
function envy(i) {
  const G = S.G,
    P = G.P;
  if (P.par[i] >= 0 || P.wage[i] < 900) return null;
  let b = null;
  for (const j of G.sq[G.me]) {
    if (j === i || P.par[j] >= 0 || P.ab[j] > P.ab[i] + 12) continue;
    const x = P.wage[j] / P.wage[i];
    if (x > 1.5 && (!b || x > b[1])) b = [j, x];
  }
  return b;
}

// ---------- the match, from where they were sitting
export function played(st) {
  const G = S.G,
    P = G.P,
    r = room(),
    v = st.v,
    me = st.me;
  if (!r || v.q.t === 'F') return;
  const sl = SHAPES[v.T0.sh].s,
    xi = v.start[me].filter(i => i >= 0),
    o = {},
    b = {},
    x = [],
    prev = r.h[0],
    hurt = (v.log || []).filter(l => l.k === 'inj').map(l => l.i);
  for (const i in v.who) {
    const w = v.who[i];
    if (w.s !== me) continue;
    if (w.on) b[i] = w.on;
    else if (w.off) o[i] = w.off;
  }
  v.start[me].forEach((i, k) => {
    /* unless he's told you he doesn't mind */
    if (i >= 0 && k && suits(i, sl[k].p) < 0.93 && r.yes?.[i] !== sl[k].p) x.push(i);
  });
  const got = st.res === 'W' ? 3 : st.res === 'D' ? 1 : 0,
    exp = 0.35 + clamp(st.fav ?? 0.5, 0.05, 0.95) * 2.1;
  r.h.unshift({
    d: st.day ?? G.day,
    s: xi,
    b,
    o,
    x,
    got,
    exp: +exp.toFixed(2),
    hurt,
    big: v.big ? 1 : 0,
    cry: v.marks.some(m => m.x?.k === 'heart') ? 1 : 0,
    out: G.sq[G.me].filter(i => !fitNow(i) && !xi.includes(i))
  });
  r.h.length = Math.min(12, r.h.length);
  const rs = Object.fromEntries(st.f.rs.map(q => [q.i, q]));
  for (const i of G.sq[G.me]) {
    /* winning makes everybody cleverer, the manager most of all */
    bump(i, (got - exp) * 0.45 * (0.5 + trait(i, 'com') * 0.05));
    const q = rs[i];
    if (o[i] && o[i] < 60 && !hurt.includes(i) && q && q.r > 5.9 && !q.a[ST.red])
      bump(i, -2.2 * (1.7 - trait(i, 'tem') * 0.07), 'hook');
    if (x.includes(i)) bump(i, -0.9 * (1.6 - trait(i, 'ada') * 0.06), 'place');
    if (xi.includes(i) && q) {
      if (P.fit[i] < 45 && trait(i, 'pro') < 14) bump(i, -0.8);
      if (q.r >= 7.6) P.mor[i] = clamp(P.mor[i] + 2, 5, 98);
    }
    /* best man on the pitch last week, sitting down this week */
    if (prev && prev.good?.includes(i) && !xi.includes(i) && fitNow(i) && !easing(i) && P.fit[i] > 78)
      bump(i, -2.4 * (0.4 + trait(i, 'com') * 0.05), 'drop');
  }
  r.h[0].good = st.f.rs.filter(q => q.s === me && q.r >= 7.6).map(q => q.i);
  /* a sending-off tells you something about a man */
  for (const l of v.log || []) if (l.k === 'red' && l.s === me && l.i >= 0) learn(l.i, 'tem');
  /* and so does how he played when it mattered */
  if (v.big) for (const i of xi) if (rs[i] && (rs[i].r > 7.5 || rs[i].r < 5.7) && chance(0.3)) learn(i, 'pre');
}
/* what a man takes on to the pitch with him that isn't football: whether he's settled, who he's playing with, whether he's listening */
LV.hook.edge = (i, xi) => {
  const r = S.G.room;
  if (!r || r.c !== S.G.me) return 0;
  let v = -(100 - (r.s[i] ?? 100)) * 0.00042 + (trust(i) - 50) * 0.00022;
  let f = 0;
  for (const j of xi)
    if (j >= 0 && j !== i) {
      const b = bond(i, j);
      if (b > 6 && f < 2) {
        f++;
        v += 0.0028;
      } else if (b < -7) v -= 0.007;
    }
  return clamp(v, -0.05, 0.025);
};
/* and what they take on together */
export const together = () => {
  const r = room(),
    cap = captain(),
    G = S.G;
  return r
    ? (support() - 50) * 0.0005 +
        (G.xi.includes(cap)
          ? (trait(cap, 'lea') - 9) * 0.0011
          : G.xi.includes(vice())
            ? (trait(vice(), 'lea') - 11) * 0.0008
            : -0.004)
    : 0;
};
/* “Come on!” works because it's you, and because you don't say it every week */
LV.hook.heart = () => {
  const r = room();
  return r ? clamp(0.5 + support() / 105, 0.5, 1.2) / (1 + 0.3 * r.h.slice(0, 5).filter(m => m.cry).length) : 1;
};
/* being behind is easier with a room like that */
export const grit = () => (S.G.room ? clamp((support() - 50) * 0.0006, -0.018, 0.02) : 0);

LV.hook.grit = grit;

// ---------- every Monday
export function weekly() {
  const G = S.G,
    P = G.P,
    r = room();
  if (!r) return;
  captain();
  /* what they were like last Monday, so you can see which way it's going */
  r.mw = Object.fromEntries(G.sq[G.me].map(i => [i, P.mor[i]]));
  for (const i of G.sq[G.me]) {
    /* everybody forgets, a bit, in both directions */
    r.t[i] = Math.round((trust(i) + (50 - trust(i)) * 0.026) * 10) / 10;
    /* nothing says you rate a man like picking him, and nothing says you don't like not picking him */
    const sq = share(i);
    if (sq && P.par[i] < 0) {
      const gap = sq.v - DUE[standing(i)];
      if (gap >= -0.08) bump(i, 0.35 + Math.min(0.4, Math.max(0, gap)));
      else if (fitNow(i) && !easing(i)) bump(i, Math.max(-1.9, gap * 2.9 * (0.55 + trait(i, 'com') * 0.045)));
    }
    const to = clamp(63 + sum(why(i).map(w => w.v)), 8, 94);
    P.mor[i] = clamp(Math.round(P.mor[i] + (to - P.mor[i]) * 0.24), 5, 98);
    /* how he's trained. It goes on the wall, and a little of it goes on the pitch */
    if (P.inj[i] > G.day || G.drl?.skip?.[i]) delete (r.tr ||= {})[i];
    else {
      const v = clamp(
        6.4 +
          (trait(i, 'eth') - 10.5) * 0.13 +
          (trait(i, 'pro') - 10.5) * 0.05 +
          (P.mor[i] - 62) * 0.016 +
          (hash(i, 9000 + G.day) - 0.5) * 2.4,
        3,
        9.6
      );
      (r.tr ||= {})[i] = Math.round(v * 10) / 10;
      if (v >= 7.8) P.form[i] = clamp(P.form[i] + 2, 20, 99);
      else if (v < 5) P.form[i] = clamp(P.form[i] - 2, 20, 99);
    }
    if (r.s[i] != null) {
      const f = friends(i).length,
        sh = share(i);
      r.s[i] = Math.min(
        100,
        r.s[i] + 1.6 + trait(i, 'ada') * 0.32 + f * 1.4 + (sh ? sh.v * 4 : 1) + (r.men.some(m => m[1] === i) ? 3 : 0)
      );
      if (r.s[i] >= 100) delete r.s[i];
    }
    /* you see somebody every day and in the end you know him */
    if (chance(0.3)) learn(i, 1);
    /* a man who's had enough says so to his agent first */
    if (P.mor[i] < 20 && trust(i) < 34 && chance(0.18 + trait(i, 'amb') * 0.01)) P.flag[i] |= F.WANTS;
    if (P.mor[i] > 64 && trust(i) > 55 && P.flag[i] & F.WANTS && chance(0.2)) P.flag[i] &= ~F.WANTS;
  }
  for (const k in r.t) if (!mine(+k)) (delete r.t[k], delete r.at[k], delete r.s[k]);
  r.men = r.men.filter(m => mine(m[0]) && mine(m[1]) && age(m[1]) < 24);
  /* two men with short fuses, one shirt, and a bad month */
  if (chance(0.05 + (50 - support()) * 0.0025)) quarrel();
  for (const t of r.ties) if (t[2] < 0) t[2] = Math.round((t[2] + 0.25) * 100) / 100;
  r.low = support() < 33 ? r.low + 1 : 0;
}
export function monthly() {
  const G = S.G,
    r = room();
  if (!r) return;
  for (const [a, b] of r.men) {
    /* the lad gets a bit of what the old man's got. It goes the other way as well, now and then */
    for (const k of ['pro', 'eth', 'det', 'tem']) {
      const d = trait(a, k) - trait(b, k);
      if (d > 2 && chance(0.4)) grow(b, k, 0.5);
      else if (d < -4 && chance(0.15)) grow(b, k, -0.3);
    }
    if (G.P.pot[b] > G.P.ab[b] + 8) G.P.ab[b] += 1 + (chance((trait(a, 'pro') - 6) * 0.05) ? 1 : 0);
    bump(a, 0.8);
    bump(b, 0.8);
    mix(a, b, 0.6);
  }
  const s = support();
  if (s < 32) {
    W.board(-3.5);
    post.mail({
      from: 'chair',
      t: "I'm hearing things",
      b: `I had a call from somebody who had a call from somebody. The players aren't happy, I'm told, and it isn't about the food. I don't run the dressing room. I do run the club, and I'd like it to stop ringing me.`,
      big: 1
    });
  }
}
/* which two, and what about */
function quarrel() {
  const G = S.G,
    P = G.P,
    r = room(),
    l = G.sq[G.me].filter(i => fitNow(i) && age(i) > 19);
  let b = null;
  for (let k = 0; k < 60; k++) {
    const i = pick(l),
      j = pick(l);
    if (i === j || bond(i, j) > 4 || rows(i).includes(j)) continue;
    const v =
      (20 - trait(i, 'tem')) * 0.5 +
      (20 - trait(j, 'tem')) * 0.5 +
      (P.p1[i] === P.p1[j] ? 5 : 0) +
      (120 - P.mor[i] - P.mor[j]) * 0.08 +
      R() * 5;
    if (!b || v > b.v) b = { i, j, v };
  }
  if (!b || b.v < 12) return;
  const w =
    P.p1[b.i] === P.p1[b.j]
      ? 'place'
      : r.h.slice(0, 3).every(m => m.got < 3)
        ? 'blame'
        : trait(b.i, 'tem') < 9 && trait(b.j, 'tem') < 9
          ? 'hot'
          : 'old';
  mix(b.i, b.j, -6 - (w === 'hot' ? 3 : 0));
  r.row = { i: b.i, j: b.j, w, d: G.day };
}

// ---------- who's at the door
/* everybody with something to say, how badly he wants to say it, and what about */
/* loose: would he still be saying it, never mind whether he's said it lately */
export function queue(loose) {
  const G = S.G,
    P = G.P,
    r = room(),
    o = [];
  if (!r) return o;
  const lv = W.levelOf(G.me),
    sup = support(),
    ago = k => G.day - (r.last[k] ?? -999),
    add = (k, i, w, x) => {
      /* the same man not twice in three weeks, the same subject not twice in a month, and the same man on the same subject not for ages */
      if (loose || (ago('i' + i) > 24 && ago(k) > Math.min(30, TALK[k].gap * 0.6) && ago(k + ':' + i) > TALK[k].gap))
        o.push({ k, i, w, x });
    };
  if (r.low >= 2) {
    const l = leaders(5).filter(i => trust(i) < 42);
    if (l.length > 1) add('revolt', l[0], 12, { others: list(l.slice(1, 3).map(last)), gripe: GRIPE[gripe()] });
  }
  if (sup < 41) {
    const l = G.sq[G.me].filter(i => trust(i) < 38).sort((a, b) => trait(a, 'med') - trait(b, 'med'))[0];
    if (l != null && trait(l, 'med') < 11) add('leak', l, 5 + (41 - sup) * 0.3, { gripe: GRIPE[gripe()] });
    const cap = captain();
    if (cap >= 0 && trust(cap) > 36) {
      const u = G.sq[G.me].filter(i => i !== cap && P.mor[i] < 38).sort((a, b) => weight(b) - weight(a))[0];
      add('morale', cap, 7, { who: u != null ? `He mentioned ${last(u)}. ` : '' });
    }
  }
  if (r.row && G.day - r.row.d < 6 && mine(r.row.i) && mine(r.row.j))
    add('row', r.row.i, 9, { other: last(r.row.j), j: r.row.j, why: ROWS[r.row.w] });
  for (const i of G.sq[G.me]) {
    if (!fitNow(i) || P.par[i] >= 0 || G.vow?.[i]) continue;
    const st = standing(i),
      sh = share(i),
      a = age(i),
      m = P.mor[i];
    if (sh && r.h.length > 3) {
      if (
        (st === 'star' || st === 'first' ? sh.v < 0.36 && idle(i) >= 2 : st === 'squad' && sh.v < 0.1 && idle(i) >= 4) &&
        a > 20 &&
        !easing(i)
      )
        add('omit', i, (st === 'star' ? 7 : st === 'first' ? 4.5 : 1.8) + (60 - m) * 0.06, {
          weeks: num(clamp(idle(i), 3, 12)),
          knows: known(i, 'tem') && trait(i, 'tem') < 8 ? "He's trying very hard to be calm about it." : ''
        });
      if (a < 21 && sh.v < 0.08 && P.ab[i] / 10 > lv - 12 && trait(i, 'amb') > 8 && r.h.length > 5)
        add('kid', i, 1.8 + trait(i, 'amb') * 0.1, { age: Math.floor(a) });
      if (sh.late >= 2 && sh.s === 0 && sh.v < 0.16 && st !== 'fringe') add('cameo', i, 3 + sh.late * 0.5, { n: num(sh.late) });
      const oop = r.h.slice(0, 6).filter(q => q.x?.includes(i)).length;
      if (oop >= 2 && trait(i, 'ada') < 15)
        add('place', i, 3 + oop * 0.5, { n: num(oop), pos: PNAME[POS[P.p1[i]]].toLowerCase() });
      const off = r.h.slice(0, 6).filter(q => q.o[i] && q.o[i] < 62 && !q.hurt?.includes(i)).length;
      if (off >= (trait(i, 'tem') < 9 ? 2 : 3)) add('hooked', i, 1.4 + off * 0.6 + (20 - trait(i, 'tem')) * 0.1, { n: num(off) });
      if (P.form[i] < 57 && sh.v > 0.35 && P.p1[i]) add('slump', i, 2 + (57 - P.form[i]) * 0.25);
    }
    if (
      st === 'star' &&
      P.ab[i] / 10 > lv + 3 &&
      trait(i, 'amb') > 11 &&
      a < 31 &&
      C(G.me).rep < 90 &&
      G.day - (P.since[i] || -400) > 200 &&
      m < 78
    )
      add('bigger', i, 1.6 + (trait(i, 'amb') - 11) * 0.4 + (P.ab[i] / 10 - lv - 3) * 0.4, {
        knows: known(i, 'loy') && trait(i, 'loy') > 13 ? "He looks sad about it, which isn't like him." : ''
      });
    const e = envy(i);
    if (e && e[1] > 1.9 && (st === 'star' || st === 'first') && trait(i, 'amb') > 8 && yrsLeft(i) < 3.4)
      add('payslip', i, 1.8 + Math.min(4, e[1]) * 0.5, {
        other: last(e[0]),
        x: e[1] > 2.8 ? 'three times' : e[1] > 2.2 ? 'more than twice' : 'twice'
      });
    if (r.s[i] != null && r.s[i] < 62 && G.day - P.since[i] > 34)
      add('adrift', i, 3.5, {
        weeks: num(clamp(Math.round((G.day - P.since[i]) / 7), 4, 12)),
        leader: last(leaders(3).find(j => j !== i) ?? i)
      });
    if (
      a > 30 &&
      trait(i, 'lea') > 12 &&
      trait(i, 'pro') > 11 &&
      r.men.length < 2 &&
      !r.men.some(q => q[0] === i) &&
      trust(i) > 45
    ) {
      const k = pupil(i);
      if (k != null) add('wing', i, 1.6, { other: last(k), j: k });
    }
    if (a > 34.2 && yrsLeft(i) < 0.9 && P.capps[i] > 60 && G.day - (P.since[i] || -900) > 500 && [2, 3, 4].includes(month(G.day)))
      add('farewell', i, 6, { age: Math.floor(a) });
  }
  if (sup > 69 && r.h.length > 8) add('grand', captain(), 1.5);
  return o.sort((a, b) => b.w - a.w);
}
const pupil = i => {
  const G = S.G,
    P = G.P;
  return G.sq[G.me]
    .filter(
      j =>
        age(j) < 21.5 &&
        P.pot[j] - P.ab[j] > 40 &&
        !room().men.some(m => m[1] === j) &&
        (P.p1[j] === P.p1[i] || bond(i, j) > 3 || Math.abs(P.p1[j] - P.p1[i]) < 2)
    )
    .sort((a, b) => P.pot[b] - P.pot[a])[0];
};
/* what most of them are fed up with */
function gripe() {
  const n = {};
  for (const i of S.G.sq[S.G.me]) for (const w of why(i)) if (w.v < 0) n[w.k] = (n[w.k] || 0) + w.v * weight(i);
  const k = Object.entries(n).sort((a, b) => a[1] - b[1])[0]?.[0];
  return { play: 'play', cameo: 'play', broke: 'promise', form: 'form', pay: 'money', place: 'place', hook: 'play' }[k] || 'form';
}
/* the one who wants it most knocks first. At most one of them in any few days, and never the same conversation twice running */
export function knock(force) {
  const G = S.G,
    r = room();
  if (!r || (!force && G.day - (r.last.any ?? -99) < 5)) return false;
  const q = queue();
  if (!q.length) return false;
  /* nearly always the one who wants it most */
  const a = q[chance(0.72) ? 0 : Math.min(q.length - 1, 1 + Math.floor(R() * 3))];
  if (!force && !chance(clamp(0.07 + a.w * 0.035, 0.08, 0.6))) return false;
  return say(a);
}
function say({ k, i, x = {} }) {
  const G = S.G,
    r = room(),
    T = TALK[k],
    t = tr => trait(i, tr),
    c = { bd: G.bd, over: over(), sup: support() },
    F_ = s => post.fill(s, i, x);
  /* he's been in about this before, and he remembers what you said */
  const was = G.inbox.find(m => m.talk === k && m.i === i && m.said?.[0] && G.day - m.d > 40 && G.day - m.d < 900),
    then_ = was
      ? `\n\n${pick(['He was in about the same thing in', 'You had this talk in', 'Same chair, same subject, in'])} ${LMON[month(was.d) - 1]}. You said: ${/^[“"]/.test(was.said[0]) ? was.said[0] : `“${was.said[0]}”`}${/[.?!”"]$/.test(was.said[0]) ? '' : '.'}${pick([" He hasn't forgotten.", ' He can do your voice.', " He's brought it back with him.", ''])}`
      : '';
  r.last.any = r.last[k] = r.last['i' + i] = r.last[k + ':' + i] = G.day;
  if (k === 'row') r.row = null;
  post.mail({
    from: T.from || (k === 'row' ? 'pat' : name(i)),
    t: F_(pick(T.t)),
    b: F_(fresh(T.b)) + then_,
    i,
    j: x.j,
    talk: k,
    ask: 1,
    big: ['revolt', 'farewell', 'leak', 'morale'].includes(k) ? 1 : undefined,
    ch: T.ch(c, i, t).map(([l, res, f]) => [
      F_(l),
      F_(res),
      f.roll ? { ...f, roll: [+f.roll[0].toFixed(2), [F_(f.roll[1][0]), f.roll[1][1]], [F_(f.roll[2][0]), f.roll[2][1]]] } : f
    ])
  });
  return true;
}
/* how it's going against what the chair asked for */
const over = () => {
  const G = S.G;
  return (G.aim?.n ?? 10) - Z.place(G.me);
};

// ---------- what an answer does. The parts of a choice that belong to the dressing room
export function fx(f, m) {
  const G = S.G,
    P = G.P,
    i = m?.i;
  if (f.tru && i != null) bump(i, f.tru, m.talk ? 'talk' : null);
  if (f.sup) for (const j of G.sq[G.me]) bump(j, f.sup);
  if (f.form && i != null) P.form[i] = clamp(P.form[i] + f.form, 20, 99);
  if (f.form_all) for (const j of G.sq[G.me]) P.form[j] = clamp(P.form[j] + f.form_all, 20, 99);
  if (f.hisfit && i != null) P.fit[i] = clamp(P.fit[i] + f.hisfit, 25, 100);
  if (f.settle && i != null && room().s[i] != null) room().s[i] = clamp(room().s[i] + f.settle, 5, 100);
  if (f.grow && i != null) grow(i, ...f.grow);
  if (i != null && m.talk) learn(i, f.kn || 1);
  if (f.vow && i != null) post.vow(i, f.vow);
  if (f.due) room().due.push({ d: G.day + f.due[0], k: f.due[1], i });
  if (i != null && m.talk) for (const j of friends(i, 2)) bump(j, clamp((f.tru || 0) * 0.18, -2.5, 1.5));
}
export const DO = {
  meeting: () => {
    const G = S.G,
      s = support(),
      cap = captain(),
      p = clamp(0.32 + (s - 35) * 0.011 + (trait(cap, 'lea') - 9) * 0.02, 0.15, 0.85);
    room().last.meet = G.day;
    if (chance(p)) {
      for (const j of G.sq[G.me]) {
        bump(j, 5);
        G.P.mor[j] = clamp(G.P.mor[j] + 6, 5, 98);
      }
      return `It lasts forty minutes. ${last(cap)} says more than you do. Two people say things that have needed saying since August. When they file out, somebody's laughing.`;
    }
    for (const j of G.sq[G.me]) bump(j, trait(j, 'pro') > 12 ? 1.5 : -2);
    return 'You ask if anybody has anything to say. A radiator ticks. Afterwards you hear them all talking, in the car park, about the meeting.';
  },
  mentor: m => {
    const r = room();
    if (m.j == null || !mine(m.j) || !mine(m.i)) return "One of them has gone. You can't mentor a man in Portugal.";
    r.men.push([m.i, m.j, S.G.day]);
    bump(m.i, 7, 'talk');
    bump(m.j, 6);
    mix(m.i, m.j, 4);
  },
  buddy: m => {
    const r = room(),
      l = leaders(3).find(j => j !== m.i);
    if (l == null) return;
    mix(l, m.i, 5);
    if (r.s[m.i] != null) r.s[m.i] = Math.min(100, r.s[m.i] + 14);
    bump(m.i, 7, 'talk');
    bump(l, 2);
  },
  rowboth: m => {
    const a = m.i,
      b = m.j,
      p = clamp(0.35 + (support() - 45) * 0.012 + (trait(a, 'pro') + trait(b, 'pro') - 20) * 0.015, 0.15, 0.85);
    learn(a, 'tem');
    learn(b, 'tem');
    if (chance(p)) {
      mix(a, b, 9);
      bump(a, 3, 'talk');
      bump(b, 3, 'talk');
      return `You let them both go first. By the end of it they're agreeing that the drill was stupid, and that it was your drill. They leave as friends, more or less.`;
    }
    mix(a, b, 2);
    bump(a, -1);
    bump(b, -1);
    return "They shake hands because you're watching. It's the kind of handshake you could keep fish on.";
  },
  rowhim: m => {
    mix(m.i, m.j, 1);
    bump(m.i, -9, 'side');
    bump(m.j, 5, 'side');
    for (const j of friends(m.i)) bump(j, -2);
  },
  rowother: m => {
    mix(m.i, m.j, 1);
    bump(m.j, -9, 'side');
    bump(m.i, 5, 'side');
    for (const j of friends(m.j)) bump(j, -2);
  },
  rowleave: m => {
    if (chance(0.3 + (trait(m.i, 'pro') + trait(m.j, 'pro')) * 0.012)) {
      mix(m.i, m.j, 8);
      return "By Thursday they're sharing a lift. Nobody knows what happened. Nobody asks.";
    }
    mix(m.i, m.j, -4);
    for (const j of S.G.sq[S.G.me]) bump(j, -1);
    return "They don't sort it out. They stop passing to each other, which is worse, because it takes you a fortnight to notice.";
  },
  leakhunt: () => {
    const G = S.G,
      l = G.sq[G.me].filter(i => trust(i) < 40).sort((a, b) => trait(a, 'med') - trait(b, 'med'))[0];
    if (l != null && chance(0.45)) {
      learn(l, 'med');
      bump(l, -6, 'side');
      for (const j of G.sq[G.me]) if (j !== l) bump(j, 0.8);
      return `It takes Sheila an afternoon. It was ${last(l)}, and he owns up to it. He says he thought it was off the record. There's no such thing, says Sheila, and she'd know.`;
    }
    for (const j of G.sq[G.me]) bump(j, -3);
    return "You ask all of them, one at a time. Nobody knows anything. Now they're all annoyed, including the ones who weren't before.";
  },
  wantsloan: m => {
    S.G.P.lst[m.i] = 0;
    (room().loan ||= {})[m.i] = S.G.day;
    post.vow(m.i, 'loan');
  },
  learnspot: m => {
    /* he goes away and learns it: next time it isn't out of position */
    const P = S.G.P,
      sl = SHAPES[S.G.tac.sh].s,
      k = S.G.xi.indexOf(m.i);
    if (k > 0 && P.p3[m.i] >= 99 && suits(m.i, sl[k].p) >= 0.85) P[P.p2[m.i] >= 99 ? 'p2' : 'p3'][m.i] = sl[k].p;
  }
};
/* the things that come back */
export function daily() {
  const G = S.G,
    r = room();
  if (!r) return;
  for (const x of r.due.filter(x => x.d <= G.day)) {
    const L_ = LATER[x.k];
    if (x.k === 'lastone' && mine(x.i)) {
      post.mail({
        from: 'sheila',
        t: `${last(x.i)} told me`,
        b: `He came down to the laundry to tell me himself. I've washed that lad's shirts since I don't know when. I said I had something in my eye, and he said he did as well.\n\nI'm keeping his peg.`,
        i: x.i
      });
      continue;
    }
    if (!L_ || !mine(x.i)) continue;
    const sh = share(x.i),
      ok = {
        saved: () => r.h.some(m => m.big && m.s.includes(x.i) && m.d > x.d - 40) || (sh && sh.v > 0.5),
        building: () => over() >= 0 && trust(x.i) > 45,
        summer: () => yrsLeft(x.i) > 1.2 || has(x.i, 'renewed', 160),
        after: () => support() > 42
      }[x.k]();
    const [t, b, f] = L_[ok ? 'yes' : 'no'];
    if (!t) continue;
    post.mail({ from: 'pat', t: post.fill(t, x.i), b: post.fill(b, x.i), i: x.i });
    if (f) {
      post.fx(f, { i: x.i });
    }
  }
  r.due = r.due.filter(x => x.d > G.day);
}

// ---------- you go to him
export const canTalk = i => S.G.day - (room()?.last['u' + i] ?? -99) >= 12;
export const TELL = [
  { k: 'praise', l: "You've been playing well" },
  { k: 'telling', l: "You've not been good enough" },
  { k: 'ask', l: "What's on your mind?" },
  { k: 'start', l: "You'll start soon" }
];
/* what you say and what he makes of it, which depends on whether it's true */
export function tell(i, k) {
  const G = S.G,
    P = G.P,
    r = room(),
    f = P.form[i],
    sh = share(i),
    n = last(i);
  r.last['u' + i] = G.day;
  if (k === 'praise') {
    learn(i, 'con');
    if (f > 68 && sh) {
      post.remember(i, 'praise');
      bump(i, 3.5, 'said');
      P.mor[i] = clamp(P.mor[i] + 4, 5, 98);
      return fresh([
        `${n} says thanks, looks at the ceiling, and goes out taller.`,
        `He says it's the lads around him. He's very pleased.`
      ]);
    }
    if (f > 58) {
      bump(i, trait(i, 'con') < 9 ? 3 : 0.5, 'said');
      return trait(i, 'con') < 9
        ? `Nobody had told ${n} that for a while. You can see it land.`
        : `“Have I?” says ${n}. It was kind of you, anyway.`;
    }
    bump(i, -2.5, 'said');
    return `${n} has seen the videos. He asks if you have.`;
  }
  if (k === 'telling') {
    learn(i, trait(i, 'tem') < 9 ? 'tem' : 'det');
    post.remember(i, 'telling');
    const fair = f < 58,
      up = 0.18 + trait(i, 'det') * 0.02 + trait(i, 'pro') * 0.014 + (fair ? 0.16 : -0.22) + (trust(i) - 50) * 0.004;
    if (chance(up)) {
      P.form[i] = clamp(P.form[i] + 9, 20, 99);
      bump(i, fair ? 2 : -1, 'said');
      return fresh([
        `${n} takes it. He doesn't enjoy it, and he takes it, and he's sharp all week.`,
        `“Fair,” says ${n}. He's out there after everybody's gone, hitting them against a wall.`
      ]);
    }
    P.mor[i] = clamp(P.mor[i] - 6, 5, 98);
    bump(i, fair ? -3.5 : -8, 'said');
    return fair
      ? `${n} says nothing at all, which goes on for longer than you'd planned.`
      : `${n} asks you which match you were watching. Two of the others back him up.`;
  }
  if (k === 'ask') {
    learn(i, 1);
    bump(i, 2.5, 'said');
    const w = why(i).find(w => w.v < 0),
      k2 = learn(i, 1)[0],
      l = k2 && inWords(i, k2);
    return `${w ? `It takes a while to get to it. ${Cap(w.t)}.` : `Nothing, he says, and he seems to mean it. ${n} asks how you are.`}${l ? ` You notice something else about him. ${l}.` : ''}`;
  }
  post.vow(i, 'start');
  bump(i, 3, 'said');
  P.mor[i] = clamp(P.mor[i] + 11, 5, 98);
  return `${n} asks when. You say soon. He says he'll hold you to that, and he will.`;
}
/* everybody in the room at once. It can work, and it can't work twice a month */
export const canMeet = () => S.G.day - (room()?.last.meet ?? -99) >= 42;
export const meet = () => DO.meeting();
/* will he even sit down with you about money? */
export function wont(i) {
  const G = S.G;
  if (!mine(i) || !G.room) return '';
  const t = trust(i);
  if (has(i, 'broke', 420) && t < 40)
    return `${last(i)} won't discuss it. The last thing you promised him didn't happen, and he'd like to see a few things happen before he signs any more of your paper.`;
  if (t < 17) return `${last(i)}'s agent has rung to say he won't be coming in. He was polite about it. ${last(i)} wasn't.`;
  if (trait(i, 'amb') > 15 && G.P.ab[i] / 10 > W.levelOf(G.me) + 5 && yrsLeft(i) > 0.9 && over() < 0 && t < 62) {
    learn(i, 'amb');
    return `${last(i)} wants to see where the club's going before he ties himself to it. Up would help.`;
  }
  return '';
}
/* somebody's come through the door */
export function joined(i) {
  const r = room();
  if (!r) return;
  r.t[i] = 58;
  r.s[i] = clamp(16 + trait(i, 'ada') * 1.7 + friends(i).length * 9 + (age(i) > 28 ? 5 : 0), 15, 80);
  learn(i, 1);
}
/* and somebody's gone out of it. His friends notice */
export function gone(i) {
  const r = S.G.room;
  if (!r || r.c !== S.G.me) return;
  for (const j of S.G.sq[S.G.me])
    if (j !== i && bond(i, j) > 6.5) {
      post.remember(j, 'mate');
      bump(j, -1.5, 'mate');
    }
  if (r.cap === i) r.cap = -1;
}
export const WHYS = {
  hook: 'You took him off early',
  place: 'You played him out of position',
  drop: 'You dropped him after a good one',
  talk: 'The conversation you had',
  said: 'Something you said to him',
  band: 'You gave him the armband',
  'band-': 'You took the armband off him',
  'band?': 'Who you gave the armband to',
  mate: 'What you did to a friend of his',
  mateword: 'A word from one of the leaders',
  meet: 'What you said to everybody',
  side: 'Whose side you took',
  vow: 'A promise you kept',
  'vow-': 'A promise you broke',
  deal: 'His new contract',
  win: 'Winning'
};
