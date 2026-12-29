// What the squad's missing, who might be the answer, and whether the last answer was any good.
import {
  S,
  C,
  F,
  POS,
  PNAME,
  name,
  last,
  age,
  value,
  clamp,
  jobLevel,
  suits,
  quals,
  fitNow,
  yrsLeft,
  money,
  fairWage,
  roundW,
  sum,
  Cap
} from './core.js';
import { SHAPES, avgRat, frail, HURT } from './squad.js';
import { about } from './mind.js';
import * as W from './life.js';
import * as G_ from './game.js';
import * as DL from './deal.js';
import * as MT from './meet.js';
import * as RM from './room.js';
import * as DY from './diary.js';
import * as LG from './ledger.js';

const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
  num = n => NUM[n] || String(n),
  low = p => PNAME[POS[p]].toLowerCase(),
  and = l => (l.length < 2 ? l[0] || '' : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
const ours = () => S.G.sq[S.G.me].filter(i => !(S.G.P.flag[i] & F.GONE));
const queue = p =>
  ours()
    .filter(i => suits(i, p) > 0.93)
    .map(i => [i, jobLevel(i, p)])
    .sort((a, b) => b[1] - a[1]);
/* what the plan on the board asks of somebody in that position, and what we've got */
const ASK = [
  { if: t => t.line > 0, p: [2], q: 0, n: 'quick', t: 'You want a high line, and nobody back there can run.' },
  {
    if: t => t.press > 0 || t.cps > 0,
    p: [5, 6, 7, 8, 9],
    q: 13,
    n: 'willing to run',
    t: 'You want them chasing it, and we’re short of people who chase.'
  },
  { if: t => t.width > 0, p: [1, 3, 7, 8], q: 9, n: 'a good crosser', t: 'You want it wide, and nobody out there can cross it.' },
  { if: t => t.direct > 0, p: [9], q: 3, n: 'good in the air', t: 'You want it long, and there’s nobody up there to win it.' },
  { if: t => t.direct < 0 || t.bld, p: [4, 5], q: 6, n: 'a passer', t: 'You want to keep it, and we haven’t got the passers.' }
];
export const profile = p => ASK.filter(a => a.p.includes(p) && a.if(S.G.tac));
/* one line for each position in the shape, with everything that's wrong with it. w is how much it matters */
export function look() {
  const G = S.G,
    P = G.P,
    lv = W.levelOf(G.me),
    sl = SHAPES[G.tac.sh].s,
    o = [];
  for (const p of [...new Set(sl.map(s => s.p))]) {
    const n = sl.filter(s => s.p === p).length,
      l = queue(p),
      f = l.slice(0, n),
      next = l[n],
      is = [],
      add = (k, w, t, i) => is.push({ k, w, t, i });
    const worst = f.at(-1);
    if (l.length < n)
      add(
        'none',
        5,
        l.length ? `Only ${num(l.length)} who can play there, and the shape wants ${num(n)}` : 'Nobody who can play there'
      );
    else if (worst[1] < lv - 4)
      add('weak', clamp((lv - worst[1]) * 0.6, 1.5, 4.5), `${last(worst[0])} isn’t as good as the rest of them`, worst[0]);
    if (l.length >= n && !next) add('thin', p ? 2.6 : 1.8, 'Nobody behind them');
    else if (next && next[1] < worst[1] - 9 && p)
      add('thin', 1.6, `Then it’s ${last(next[0])}, and it’s a long way down`, next[0]);
    for (const [i] of f) {
      const a = age(i);
      if (a > 31.5) {
        const heir = l.find(([j, v]) => j !== i && age(j) < 26 && v > jobLevel(i, p) - 7);
        if (!heir)
          add('old', 1.2 + (a - 31.5) * 0.5, `${last(i)} is ${Math.floor(a)} and there’s nobody coming up behind him`, i);
      }
      if (P.par[i] >= 0) add('loan', 2, `${last(i)} goes back in the summer`, i);
      else if (yrsLeft(i) < 0.75) add('end', 2.4, `${last(i)}’s contract is up in June`, i);
      if (P.par[i] < 0 && (P.flag[i] & F.WANTS || (P.mor[i] < 32 && RM.trust(i) < 40)))
        add('off', 2.8, `${last(i)} wants to leave`, i);
    }
    for (const a of profile(p)) {
      const v = f.length ? Math.max(...f.map(([i]) => quals(i)[a.q])) : 0;
      if (f.length && v < lv - 7) add('type', 1.7, a.t);
    }
    const kid = ours()
      .filter(i => age(i) < 21.5 && suits(i, p) > 0.93 && P.pot[i] - P.ab[i] > 25 && !f.some(x => x[0] === i))
      .sort((x, y) => P.pot[y] - P.pot[x])[0];
    is.sort((x, y) => y.w - x.w);
    o.push({ p, n, l, is, kid: kid ?? null, w: is.length ? is[0].w + sum(is.slice(1).map(x => x.w)) * 0.25 : 0 });
  }
  return o.sort((a, b) => b.w - a.w);
}
/* the bill, and who's out of line on it */
export function wages() {
  const G = S.G,
    P = G.P,
    cap = W.wageCap(C(G.me)),
    all = DL.wageBill(G.me),
    lg = C(G.me).lg,
    l = ours().filter(i => P.par[i] < 0),
    over = l
      .map(i => [i, P.wage[i] / Math.max(1, fairWage(P.ab[i] / 10, lg, age(i)))])
      .filter(x => x[1] > 1.45 && P.wage[x[0]] > all * 0.03)
      .sort((a, b) => b[1] - a[1]);
  return { all, cap, over, tight: all > cap * 0.95 };
}
/* the men who could be the answer. Each of them would do it differently */
export function answers(x) {
  const G = S.G,
    P = G.P,
    lv = W.levelOf(G.me),
    p = x.p,
    o = [],
    seen = i => G_.know(i),
    pr = profile(p)[0];
  /* Pat starts with who's already in the building */
  const move = ours()
    .filter(
      i =>
        P.par[i] < 0 && P.p1[i] !== p && P.p1[i] && fitNow(i) && suits(i, p) > 0.8 && suits(i, p) <= 0.93 && P.ab[i] / 10 > lv - 1
    )
    .filter(i => queue(P.p1[i]).findIndex(q => q[0] === i) >= SHAPES[G.tac.sh].s.filter(s => s.p === P.p1[i]).length)
    .sort((a, b) => jobLevel(b, p) - jobLevel(a, p))[0];
  const old = x.is.find(i => i.k === 'end' || i.k === 'off')?.i;
  let pat;
  if (old != null && x.is[0].i === old && x.is[0].k === 'end')
    pat = {
      t: `Give ${last(old)} a new contract. He knows where everything is, and I don’t have to learn another name.`,
      i: old,
      go: `talk:${old}`,
      l: 'Talk to him'
    };
  else if (x.kid != null && jobLevel(x.kid, p) > lv - 7)
    pat = {
      t: `${last(x.kid)}’s upstairs doing nothing. He’s ${Math.floor(age(x.kid))}. Play him. If it goes wrong, he’s ${Math.floor(age(x.kid))}, and nobody minds.`,
      i: x.kid,
      go: `man:${x.kid}`,
      l: 'Look at him'
    };
  else if (move != null)
    pat = {
      t: `${last(move)} isn’t getting a game where he is. He could learn it. I’d sooner teach a good player than buy a bad one.`,
      i: move,
      go: `word:${move}`,
      l: 'Talk to him about it'
    };
  else
    pat = {
      t: pr
        ? `Somebody ${pr.n}. I don’t care what he costs or how tall he is. I care if he can do that.`
        : `A ${low(p)}. A proper one. Not somebody who’s “played there before”.`,
      i: null
    };
  o.push({ who: 'pat', ...pat });
  /* Frank's been to look */
  const pool = [];
  for (let i = 0; i < G.np; i++) {
    if (P.flag[i] & F.GONE || P.club[i] === G.me || P.par[i] >= 0 || suits(i, p) < 0.96) continue;
    const k = seen(i);
    if (k < 1) continue;
    const g = G_.guess(i).mid;
    if (g < lv - 5) continue;
    const fee = P.club[i] < 0 ? 0 : DL.asking(i).v;
    if (fee > C(G.me).bud * 1.15 || W.keen(i, G.me) < 0.35) continue;
    pool.push({ i, k, g, fee });
  }
  const fr = [...pool].sort(
    (a, b) =>
      b.g + (b.k > 1 ? 3 : 0) + ((P.ht[b.i] || 181) - 182) * 0.12 - (a.g + (a.k > 1 ? 3 : 0) + ((P.ht[a.i] || 181) - 182) * 0.12)
  )[0];
  o.push(
    fr
      ? {
          who: 'frank',
          i: fr.i,
          t:
            fr.k > 1
              ? MT.VOICE.frank(fr.i).t
              : `${name(fr.i)}. I’ve only heard about him, mind. Send me and I’ll tell you if they were lying.`,
          go: fr.k > 1 ? `three:${fr.i}` : `man:${fr.i}`,
          l: fr.k > 1 ? 'Ask all three about him' : 'Look at him'
        }
      : {
          who: 'frank',
          i: null,
          t: `I haven’t got one. Not that we can afford. Send me out and I’ll find you one.`,
          go: `want:${p}`,
          l: 'Send him'
        }
  );
  /* Nish wants the most football for the money, and he wants it to have been counted */
  const worth = q => {
    const n = P.apps[q.i] > 7 ? P.apps[q.i] : P.lap?.[q.i] || 0,
      r = P.apps[q.i] > 7 ? avgRat(q.i) : (P.lrt?.[q.i] || 0) / 10;
    if (n < 8) return -99;
    const c = P.club[q.i];
    return (
      r * 8 + (c >= 0 ? (W.levelOf(c) - lv) * 0.3 : 0) - (q.fee / Math.max(1, C(G.me).bud)) * 5 - Math.max(0, age(q.i) - 28) * 0.8
    );
  };
  const ni = pool.filter(q => q.i !== fr?.i && worth(q) > -90).sort((a, b) => worth(b) - worth(a))[0];
  o.push(
    ni
      ? { who: 'nish', i: ni.i, t: `${name(ni.i)}. ${MT.VOICE.nish(ni.i).t}`, go: `three:${ni.i}`, l: 'Ask all three about him' }
      : {
          who: 'nish',
          i: null,
          t: pool.length
            ? 'Nobody on Frank’s mats has played enough matches for me to say anything I’d sign my name to.'
            : 'I’d need somebody to count. At the moment I’ve got a position and a budget.'
        }
  );
  return o;
}

// ---------- side by side
/* years, wages and what you'd get back: what he'd really cost */
export function bill(i) {
  const G = S.G,
    P = G.P,
    mine = P.club[i] === G.me || P.par[i] === G.me,
    lg = C(G.me).lg,
    a = age(i),
    g = G_.guess(i).mid,
    fee = mine || P.club[i] < 0 ? 0 : DL.asking(i).v,
    wage = mine ? P.wage[i] : roundW(Math.max(P.wage[i] * 1.08, fairWage(g, lg, a)) * 1.08),
    yrs = mine ? Math.max(0, Math.round(yrsLeft(i))) : a > 32 ? 1 : a > 30 ? 2 : a < 22 ? 4 : 3,
    /* what somebody his age would fetch when it's over, if he stays as good as he is */
    end = a + yrs,
    back = yrs ? Math.round(value(i) * (end < 24 ? 1.15 : end < 28 ? 0.95 : end < 30 ? 0.6 : end < 32 ? 0.3 : 0.05)) : 0;
  return { fee, wage, yrs, all: fee + wage * 52 * yrs, back, mine };
}
const fits = i => {
  const G = S.G,
    sl = SHAPES[G.tac.sh].s,
    b = [...new Set(sl.map(s => s.p))].map(p => [p, suits(i, p), jobLevel(i, p)]).sort((x, y) => y[2] - x[2])[0];
  const a = profile(b[0]),
    q = quals(i).slice(),
    ok = a.filter(x => q[x.q] > W.levelOf(G.me) - 3);
  return `${b[1] > 0.95 ? Cap(low(b[0])) : `Could do ${low(b[0])}`}${G_.know(i) > 1 || P_(i) ? (ok.length ? `, and ${ok[0].n}` : a.length ? `, but not ${a[0].n}` : '') : ''}`;
};
const P_ = i => S.G.P.club[i] === S.G.me;
export const ROWS = [
  [
    'Level',
    i => {
      const g = G_.guess(i);
      return g.lo === g.hi ? String(g.mid) : `${g.lo} to ${g.hi}`;
    },
    i => G_.guess(i).mid
  ],
  [
    'To come',
    i => G_.pots(i) || 'This is it',
    i => ['Close to his best', 'Some more to come', 'A lot more to come', 'Could be anything'].indexOf(G_.pots(i))
  ],
  ['Age', i => String(Math.floor(age(i))), i => -age(i)],
  ['For our shape', fits, null],
  [
    'This season',
    i => {
      const P = S.G.P;
      return P.apps[i]
        ? `${avgRat(i).toFixed(1)} in ${P.apps[i]}${P.p1[i] > 4 ? `, ${P.gls[i]} goals` : ''}`
        : P.lap?.[i]
          ? `None. ${(P.lrt[i] / 10).toFixed(1)} in ${P.lap[i]} last year`
          : 'Hasn’t played';
    },
    i => (S.G.P.apps[i] ? avgRat(i) : 0)
  ],
  [
    'Can we have him?',
    i => {
      const G = S.G,
        P = G.P;
      return P_(i)
        ? P.inj[i] > G.day
          ? `Hurt: ${HURT[P.why[i]]?.[0]}`
          : 'He’s here'
        : P.par[i] >= 0
          ? 'On loan till summer'
          : P.club[i] < 0
            ? 'He’s free'
            : W.keen(i, G.me) < 0.3
              ? 'He wouldn’t come'
              : W.windowOpen()
                ? 'For sale, at a price'
                : 'When the window opens';
    },
    null
  ],
  [
    'Injuries',
    i => {
      const n = (S.G.dy?.[i] || []).filter(e => e[1] === 'bad').length;
      return P_(i)
        ? `${n ? `${Cap(num(n))} bad ${n > 1 ? 'ones' : 'one'} here. ` : ''}${frail(i) > 1.3 ? 'Breaks easily' : frail(i) < 0.8 ? 'Never hurt' : 'About normal'}`
        : S.G.P.inj[i] > S.G.day
          ? 'Hurt now'
          : G_.know(i) > 2
            ? frail(i) > 1.3
              ? 'Breaks easily'
              : 'Nothing much'
            : 'Don’t know';
    },
    null
  ],
  [
    'Fee',
    i => {
      const b = bill(i);
      return b.mine ? 'Yours' : b.fee ? money(b.fee) : 'Nothing';
    },
    i => -bill(i).fee
  ],
  ['Wages', i => `${money(bill(i).wage)} a week`, i => -bill(i).wage],
  [
    'All of it',
    i => {
      const b = bill(i);
      return b.yrs ? `${money(b.all)} over ${num(b.yrs)} year${b.yrs > 1 ? 's' : ''}` : '–';
    },
    i => -bill(i).all
  ],
  [
    'And back again',
    i => {
      const b = bill(i);
      return b.back > 0 ? `About ${money(b.back)}` : 'Nothing';
    },
    i => bill(i).back
  ],
  [
    'As a man',
    i =>
      about(i)
        .slice(0, 2)
        .map(x => x.t)
        .join('. ') || 'Don’t know',
    null
  ]
];

// ---------- was he worth it?
/* what you bought him for, written down on the day, so nobody can change their mind about it afterwards */
export function why(i) {
  const G = S.G,
    P = G.P,
    lv = W.levelOf(G.me),
    p = P.p1[i],
    q = queue(p).filter(x => x[0] !== i),
    n = SHAPES[G.tac.sh].s.filter(s => suits(i, s.p) > 0.95).length || 1;
  return age(i) < 21.5 && P.ab[i] / 10 < lv - 1
    ? 'kid'
    : !q[n - 1] || jobLevel(i, p) > q[n - 1][1] + 0.5
      ? 'first'
      : age(i) > 31
        ? 'old'
        : 'depth';
}
const FOR = {
  kid: 'one for later',
  first: 'to play',
  old: 'for a year or two of knowing what he’s doing',
  depth: 'to be there when somebody was hurt'
};
/* the numbers for one signing, all of them from matches that happened */
export function review(x) {
  const G = S.G,
    P = G.P,
    i = x.i,
    here = P.club[i] === x.c || P.par[i] === x.c,
    ms = LG.book().m.filter(m => m.c === x.c && m.d > x.d && (!x.od || m.d <= x.od)),
    st = ms.filter(m => m.xi.includes(i)).length,
    sub = ms.filter(m => m.subs?.some(s => s[0] === i)).length,
    [ap, go, as] = DY.tally(i),
    hurt = (G.dy?.[i] || []).filter(e => e[1] === 'bad' && e[0] > x.d).map(e => e[3]),
    v = LG.value(LG.book().s[i] || {}),
    w = x.w || 'first',
    wage = P.wage[i] || 0,
    cost = x.f + (wage * (G.day - x.d)) / 7,
    up = (P.ab[i] - x.ab) / 10,
    sh = ms.length ? st / ms.length : 0;
  let ok;
  if (w === 'kid') ok = up >= 2.5 || sh > 0.35 ? 1 : up < 0.5 && ap < 5 ? -1 : 0;
  else if (w === 'depth') ok = st + sub >= ms.length * 0.35 ? 1 : ap < 4 ? -1 : 0;
  else ok = sh > 0.55 && avg(i, x) >= 6.6 ? 1 : sh < 0.3 ? -1 : 0;
  if (v && Math.abs(v.d) > 1.96 * v.se) ok = clamp(ok + Math.sign(v.d), -1, 1);
  return { x, here, n: ms.length, st, sub, ap, go, as, hurt: sum(hurt), v, w, cost, up, sh, ok, r: avg(i, x) };
}
const avg = (i, x) => {
  const l = (S.G.dy?.[i] || []).filter(e => e[1] === 'season' && e[0] > x.d).map(e => [e[3][1], e[3][4]]);
  if (S.G.P.apps[i]) l.push([S.G.P.apps[i], avgRat(i)]);
  const n = sum(l.map(q => q[0]));
  return n ? sum(l.map(q => q[0] * q[1])) / n : 0;
};
export function words(r) {
  const x = r.x,
    P = S.G.P,
    keep = P.p1[x.i] === 0,
    o = [`You bought him ${FOR[r.w]}.`];
  o.push(
    r.n
      ? `He’s started ${num(r.st)} of ${num(r.n)}${r.sub ? ` and come on in ${num(r.sub)}` : ''}${r.r ? `, and averaged ${r.r.toFixed(1)}` : ''}${!keep && r.go + r.as ? `, with ${num(r.go)} goal${r.go === 1 ? '' : 's'} and ${num(r.as)} assist${r.as === 1 ? '' : 's'}` : ''}.`
      : 'There haven’t been any matches to judge him on.'
  );
  if (r.hurt > 20) o.push(`He’s missed about ${num(Math.round(r.hurt / 7))} weeks hurt, and that isn’t his fault or yours.`);
  if (Math.abs(r.up) >= 1.5)
    o.push(
      r.up > 0
        ? `He’s better than when he came: ${Math.round(x.ab / 10)} then, ${Math.round(P.ab[x.i] / 10)} now.`
        : `He’s gone back since he came: ${Math.round(x.ab / 10)} then, ${Math.round(P.ab[x.i] / 10)} now.`
    );
  if (r.v)
    o.push(
      Math.abs(r.v.d) > 1.96 * r.v.se
        ? `Against whoever would have played instead, he’s been worth ${LG.sg(r.v.d)} points.`
        : `Against whoever would have played instead it’s ${LG.sg(r.v.d)} points, give or take ${(1.96 * r.v.se).toFixed(1)}, so I can’t say.`
    );
  o.push(
    `He’s cost ${money(r.cost)} so far${r.st ? `, which is ${money(r.cost / r.st)} a start` : ''}.${r.here ? ` You’d get about ${money(value(x.i))} for him.` : x.out != null ? ` You got ${x.out ? money(x.out) : 'nothing'} for him.` : ''}`
  );
  return o;
}
export const verdict = r =>
  r.ok > 0
    ? {
        kid: 'Coming on',
        first: 'Did what you bought him for',
        old: 'Did what you bought him for',
        depth: 'There when you needed him'
      }[r.w]
    : r.ok < 0
      ? {
          kid: 'Hasn’t moved',
          first: 'Hasn’t played enough',
          old: 'Too late for him, by the look of it',
          depth: 'Forgotten about'
        }[r.w]
      : 'Too soon to call it';
const list_ = () => S.G.my.rk?.sg || [];
/* half a year on, and once more a year after that */
export function daily() {
  const G = S.G,
    o = [];
  if (G.me < 0) return o;
  for (const x of list_()) {
    if (x.c !== G.me || x.out != null) continue;
    const n = G.day - x.d;
    if (!((n === 180 && !x.r1) || (n === 420 && !x.r2))) continue;
    const r = review(x);
    if (r.n < 6) continue;
    x[n === 180 ? 'r1' : 'r2'] = 1;
    o.push({
      from: 'nish',
      t: `${last(x.i)}, ${n === 180 ? 'six months on' : 'a year and a bit on'}`,
      b: `${words(r).join(' ')}\n\n${verdict(r)}.${r.ok < 0 && r.w === 'first' ? ' You can still pick him. He’s still here.' : ''}`,
      i: x.i,
      go: 'revs'
    });
  }
  return o;
}
export const reviews = () =>
  list_()
    .filter(x => x.c === S.G.me && S.G.day - x.d > 60)
    .slice(-14)
    .reverse()
    .map(review);
