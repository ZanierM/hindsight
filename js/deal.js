// Money that isn't all there on the day: instalments, bonuses, cuts of the next sale, first refusals, ways out, and who pays the lad's wages while he's away.
import {
  S,
  C,
  F,
  L,
  POS,
  PNAME,
  name,
  last,
  age,
  value,
  yrsLeft,
  clamp,
  hash,
  sum,
  isMe,
  money,
  roundM,
  roundW,
  fairWage,
  moveTo,
  chance,
  ymd,
  month,
  seasonOf,
  suits,
  jobLevel,
  Cap,
  era
} from './core.js';
import { SHAPES, avgRat } from './squad.js';
import * as W from './life.js';
import * as Z from './season.js';
import { trait } from './mind.js';
import * as PP from './threads.js';

export const clause = i => S.G.cl?.[i];
const cl = i => ((S.G.cl ||= {})[i] ||= {}),
  tidy = i => {
    const c = S.G.cl?.[i];
    if (c && !Object.keys(c).length) delete S.G.cl[i];
  },
  say = x => (S.G.post ||= []).push(x);
/* what a club has against his name, from its own books */
const bill = c => sum(S.G.sq[c].map(i => S.G.P.wage[i]));
export const tight = c => c >= 0 && (!!C(c).woe || C(c).bank < W.budget(C(c)) * 0.2 || C(c).bank < bill(c) * 6);
/* how much further he might go, as a slice of what he's worth now */
const grow = i => {
  const P = S.G.P,
    a = age(i),
    up = (P.pot[i] - P.ab[i]) / 10;
  return clamp(
    (a < 20 ? 0.5 : a < 22 ? 0.38 : a < 24 ? 0.24 : a < 26 ? 0.12 : 0.03) * clamp(0.4 + up * 0.09, 0.4, 1.3),
    0.02,
    0.6
  );
};
const plays = (i, c) => {
  const k = S.G.P.ab[i] / 10 - W.levelOf(c);
  return k > 1 ? 0.75 : k > -2 ? 0.6 : k > -5 ? 0.4 : 0.22;
};
export const APPS = 25;

// ---------- what they want for him, and why
export function asking(i) {
  const G = S.G,
    P = G.P,
    c = P.club[i];
  if (c < 0) return { v: 0, y: '' };
  const k = C(c),
    a = P.ab[i],
    sq = G.sq[c].filter(j => j !== i && P.par[j] < 0),
    like = sq.filter(j => (P.p1[j] === P.p1[i] || suits(j, P.p1[i]) > 0.95) && P.ab[j] > a - 45).length,
    top = sq.filter(j => P.ab[j] > a).length < 8,
    want = P.flag[i] & F.WANTS || P.lst[i],
    poor = tight(c),
    pos = PNAME[POS[P.p1[i]]].toLowerCase(),
    big = G.me >= 0 && k.rep >= C(G.me).rep + 6,
    l = [];
  let m = 1;
  if (!like) l.push([((m += 0.13), 0.13), `He's the only ${pos} they've got who's any good, and they know you know.`]);
  else if (like > 2 && !top)
    l.push([((m -= 0.08), 0.08), `They've got ${like > 3 ? 'a queue of players' : 'three others'} who play there.`]);
  if (poor) l.push([((m -= 0.1), 0.1), 'They could do with the money, and they want it now.']);
  if (P.lst[i]) l.push([0.2, "They've put him up for sale, so they can't pretend."]);
  else if (want) l.push([0.2, "He's asked to leave, and they've stopped hiding it."]);
  if (top && !want && !poor && yrsLeft(i) > 1) {
    const n = big ? 0.32 : 0.1;
    m += n;
    l.push([
      n,
      big ? "They don't need to sell, and they said so before you'd sat down." : "He's one of the first names on their sheet."
    ]);
  } else if (yrsLeft(i) < 0.7) l.push([0.12, "He's nearly out of contract, and somebody has shown them a calendar."]);
  const tm = isMe(c) ? null : PP.terms(c);
  if (tm) {
    m += tm[0];
    l.push([Math.abs(tm[0]) + 0.1, tm[1]]);
  }
  l.sort((x, y) => y[0] - x[0]);
  return { v: W.dear(W.ask(i) * m), y: l[0]?.[1] || '', poor, young: age(i) < 24 };
}
/* the number in their heads. The same one tomorrow, however many times you hang up and ring back */
export const mind = i => Math.round(asking(i).v * (0.94 + hash(i, 900 + seasonOf(S.G.day)) * 0.17));

// ---------- an offer, and what it's worth to the people reading it
export const blank = (fee = 0) => ({ fee, inst: 0, so: 0, bon: 0, bb: 0 });
export const total = t => t.fee + (t.inst || 0);
export function worth(i, t, c, buyer) {
  const p = tight(c),
    v = value(i);
  return (
    t.fee +
    (t.inst || 0) * (p ? 0.74 : 0.91) +
    (t.bon || 0) * plays(i, buyer) * (p ? 0.7 : 0.88) +
    ((t.so || 0) / 100) * v * grow(i) * (p ? 0.6 : 0.95) +
    (t.bb ? v * clamp(grow(i) * 0.12, 0.004, 0.06) * (C(c).rep > C(buyer).rep ? 1 : 0.3) : 0)
  );
}
/* they don't just say a bigger number. They say the offer they'd take, in the shape that suits them */
export function counter(i, t, c, buyer, ask) {
  const n = { ...blank(), ...t },
    k = C(buyer),
    gap = () => ask - worth(i, n, c, buyer),
    l = [];
  if (tight(c) && n.inst > 0) {
    n.fee += n.inst;
    n.inst = 0;
    l.push('all of it now');
  }
  if (gap() > 0 && !tight(c) && age(i) < 24 && n.so < 20) {
    n.so = gap() > value(i) * 0.05 || n.so ? 20 : 10;
    l.push('a cut of his next sale');
  } else if (gap() > 0 && !n.bon && plays(i, buyer) > 0.35) {
    n.bon = roundM(Math.min(ask * 0.12, gap() * 1.5));
    l.push('something if he plays');
  }
  if (gap() > 0) n.fee = Math.max(n.fee, Math.ceil((n.fee + gap()) / 25e3) * 25e3);
  n.fee = Math.max(n.fee, roundM(n.fee));
  /* you haven't got it today, and they'd rather have it next summer than never */
  if (n.fee > k.bud && !tight(c)) {
    const miss = n.fee - k.bud;
    n.fee -= miss;
    n.inst += roundM(miss * 1.12);
    l.push('the rest later');
  }
  while (worth(i, n, c, buyer) < ask) n.fee += Math.max(25e3, roundM(ask * 0.01));
  return { t: n, l };
}
export const spell = (t, i) =>
  [
    `${money(t.fee)}${t.inst ? ` now and ${money(t.inst)} over the next two summers` : ''}`,
    t.bon ? `${money(t.bon)} more if he plays ${APPS} matches` : '',
    t.so ? `${t.so}% of any profit when he's sold` : '',
    t.bb ? `first refusal if he's any good: they can have him back for ${money(back(t, i))}` : ''
  ]
    .filter(Boolean)
    .join(', plus ');
const back = t => roundM(total(t) * 1.4 + (t.bon || 0));

// ---------- what's owed
export const owed = c => sum((S.G.due || []).filter(d => d.from === c).map(d => d.amt));
export const coming = c => sum((S.G.due || []).filter(d => d.to === c).map(d => d.amt));
/* the board will only let you spend so much of a summer that hasn't happened */
export const credit = c => Math.max(0, roundM(W.budget(C(c)) * 0.7 - owed(c)));
const move = (from, to, v, bud) => {
  const G = S.G;
  if (from >= 0) {
    C(from).bank -= v;
    if (bud) C(from).bud = Math.max(0, C(from).bud - v);
    if (isMe(from)) G.fin.bought += v;
  }
  if (to >= 0) {
    C(to).bank += v;
    C(to).bud += Math.round(v * 0.8);
    if (isMe(to)) G.fin.sold += v;
  }
};
/* a sale is done: everything that wasn't cash gets written down */
export function close(i, from, to, t) {
  const G = S.G,
    y = seasonOf(G.day),
    P = G.P;
  if (from < 0 || !t) return;
  if (t.inst) {
    const h = roundM(t.inst / 2);
    (G.due ||= []).push(
      { d: ymd(y + 1, 7, 15), from: to, to: from, amt: h, i, y: y + 1 },
      { d: ymd(y + 2, 7, 15), from: to, to: from, amt: t.inst - h, i, y: y + 2 }
    );
  }
  const c = cl(i);
  if (t.bon) c.bon = { c: from, amt: t.bon, a0: P.capps[i], by: G.day + 1100 };
  if (t.so) c.so = { c: from, o: to, p: t.so, paid: total(t) };
  if (t.bb) c.bb = { c: from, o: to, f: back(t), to: ymd(y + 2, 8, 31) };
  tidy(i);
}
/* he's been sold on, or he's gone for nothing. Whoever was owed a slice gets it */
export function sold(i, o, c, fee) {
  const k = clause(i);
  if (!k) return;
  if (k.so && k.so.o === o && fee > k.so.paid) {
    const v = roundM(((fee - k.so.paid) * k.so.p) / 100);
    if (v > 0) {
      move(o, k.so.c, v, 1);
      if (isMe(k.so.c))
        say({
          from: 'chair',
          t: `A cheque for ${last(i)}`,
          b: `${C(o).s} have sold ${name(i)}${c >= 0 ? ` to ${C(c).s}` : ''} for ${money(fee)}. We asked for ${k.so.p}% of the profit when he left, and it comes to ${money(v)}. I'd forgotten. I've told people I hadn't.`,
          i,
          big: 1
        });
      else if (isMe(o))
        say({
          from: 'chair',
          t: `${C(k.so.c).s} would like their cut`,
          b: `When you bought ${name(i)} you promised ${C(k.so.c).s} ${k.so.p}% of the profit. It's ${money(v)}. They rang before he'd found his car.`,
          big: 1
        });
    }
  }
  delete S.G.cl[i];
}
/* 1 July: next summer has arrived, and some of it is already spoken for */
export function newYear() {
  const G = S.G,
    y = seasonOf(G.day),
    w = {};
  for (const d of G.due || []) if (d.y === y && !d.cut) ((d.cut = 1), (w[d.from] = (w[d.from] || 0) + d.amt));
  for (const c in w) {
    C(+c).bud = Math.max(0, C(+c).bud - w[c]);
    if (isMe(+c)) G.spoken = w[c];
  }
}
export function daily() {
  watch();
  const G = S.G,
    P = G.P,
    d = G.day;
  if (G.due?.some(x => x.d <= d)) {
    const now = G.due.filter(x => x.d <= d);
    G.due = G.due.filter(x => x.d > d);
    for (const x of now) {
      move(x.from, x.to, x.amt, !x.cut);
      if (isMe(x.to))
        say({
          from: 'chair',
          t: `${money(x.amt)} for ${last(x.i)}`,
          b: `${C(x.from).s} have paid another instalment for ${name(x.i)}, on time and in full. I've put most of it in your budget.`,
          i: x.i
        });
      else if (isMe(x.from))
        say({
          from: 'chair',
          t: `${money(x.amt)} went out this morning`,
          b: `That's ${G.due.some(q => q.i === x.i && q.from === x.from) ? 'an instalment' : 'the last instalment'} for ${name(x.i)}, to ${C(x.to).s}. ${P.club[x.i] === G.me ? 'It was in the budget.' : "He doesn't even play here any more."}`,
          i: x.i
        });
    }
  }
  for (const k in G.cl || {}) {
    const i = +k,
      c = G.cl[k],
      o = P.par[i] >= 0 ? P.par[i] : P.club[i];
    if (P.flag[i] & F.GONE || o < 0) {
      delete G.cl[k];
      continue;
    }
    if (c.bon) {
      if (P.capps[i] - c.bon.a0 >= APPS && P.par[i] < 0) {
        const b = c.bon;
        delete c.bon;
        move(o, b.c, b.amt, 1);
        if (isMe(o))
          say({
            from: 'chair',
            t: `${last(i)} has cost us another ${money(b.amt)}`,
            b: `${name(i)} has played ${APPS} matches, which was the deal with ${C(b.c).s}. It's come out of your budget. I hope they were good ones.`,
            i
          });
        else if (isMe(b.c))
          say({
            from: 'chair',
            t: `${money(b.amt)} for ${last(i)}`,
            b: `He's played ${APPS} matches for ${C(o).s}, so they owe us the rest. It's here. So is your share of it.`,
            i
          });
      } else if (d > c.bon.by) delete c.bon;
    }
    if (c.bb && d > c.bb.to) delete c.bb;
    /* they said they might want him back */
    if (c.bb && P.par[i] < 0 && W.windowOpen() && d % 7 === 2 && !isMe(c.bb.c) && c.bb.o === o) {
      const b = c.bb,
        q = C(b.c);
      if (
        value(i) > b.f * 1.15 &&
        P.ab[i] / 10 > W.levelOf(b.c) - 2 &&
        q.bud > b.f * 0.7 &&
        W.keen(i, b.c) > 0.35 &&
        chance(0.4)
      ) {
        W.transfer(i, b.c, b.f, roundW(Math.max(P.wage[i] * 1.1, fairWage(P.ab[i] / 10, q.lg, age(i)))), 4);
        if (isMe(o)) {
          G.lost = [...(G.lost || []), i];
          say({
            from: q.n,
            t: `${q.s} have taken ${last(i)} back`,
            b: `It was in the deal: ${money(b.f)}, any summer or January they liked. They liked this one. ${name(i)} has gone, and there's nothing to argue with but your own signature.`,
            i,
            big: 1
          });
        }
      }
    }
    tidy(i);
  }
}

// ---------- a way out, written into his contract
export const outs = i => [0, roundM(value(i) * 1.6), roundM(value(i) * 2.6)];
/* what he'd knock off for one, or add for not having one */
export const ease = (i, rel) => {
  const a = trait(i, 'amb');
  return !rel
    ? a > 14
      ? 0.97
      : 1
    : rel < value(i) * 2
      ? 1.05 + Math.max(0, a - 10) * 0.004
      : 1.02 + Math.max(0, a - 10) * 0.002;
};
export const setOut = (i, rel) => {
  if (rel) cl(i).rel = rel;
  else if (clause(i)) {
    delete S.G.cl[i].rel;
    tidy(i);
  }
};

// ---------- they want one of yours, and you want it done properly
export function dress(b) {
  const G = S.G,
    i = b.i,
    k = C(b.c);
  /* nobody gets to pay less than the clause and nobody has to pay more */
  const r = clause(i)?.rel;
  if (r && b.fee > r * 0.8 && k.bud > r) {
    b.fee = r;
    b.rel = 1;
    b.y = 0;
    return b;
  }
  if (b.fee > 6e5 * era('fee') && hash(b.id, 71) < (b.fee > k.bud * 0.5 ? 0.6 : 0.25))
    b.inst = roundM(b.fee * (0.3 + hash(b.id, 72) * 0.25));
  if (hash(b.id, 73) < 0.3 && b.fee > 3e5 * era('fee')) b.bon = roundM(b.fee * 0.12);
  return b;
}
export const terms = b => ({ fee: b.fee - (b.inst || 0), inst: b.inst || 0, bon: b.bon || 0, so: b.so || 0, bb: b.bb || 0 });
const costs = (b, t) => {
  const v = value(b.i);
  return (
    total(t) +
    (t.bon || 0) * plays(b.i, b.c) +
    ((t.so || 0) / 100) * v * (grow(b.i) + 0.06) +
    (t.bb ? v * (0.03 + grow(b.i) * 0.16) : 0) +
    /* they wanted to pay later for a reason */
    (b.inst0 && !t.inst ? b.inst0 * 0.07 : 0)
  );
};
/* 2 they'll have it, 1 they've come back with something, 0 they've gone */
export function haggle(b, t) {
  const k = C(b.c);
  b.inst0 ??= b.inst || 0;
  b.n = (b.n || 0) + 1;
  const c = costs(b, t);
  const put = x => {
    b.fee = total(x);
    b.inst = x.inst;
    b.bon = x.bon;
    b.so = x.so;
    b.bb = x.bb;
  };
  if (c <= b.max && t.fee <= Math.max(k.bud, b.fee)) {
    put(t);
    return 2;
  }
  if (b.n > 2 || c > b.max * 1.35) {
    b.st = -1;
    return 0;
  }
  /* they keep the shape and shave the number, down to what they'd really pay */
  const x = { ...t },
    top = b.max * (0.93 + 0.03 * b.n);
  x.fee = roundM(Math.max(0, x.fee - Math.max(0, costs(b, x) - top)));
  if (x.fee > k.bud) {
    x.inst += x.fee - k.bud;
    x.fee = k.bud;
  }
  if (total(x) < b.fee * 0.98) {
    x.so = 0;
    x.bb = 0;
    x.fee = Math.max(0, b.fee - x.inst);
  }
  put(x);
  return 1;
}

// ---------- loans
export const loan = i => S.G.lo?.[i];
/* what the club really pays: a share of the ones it's borrowed, and the rest of the ones it's lent */
export const wageBill = c => {
  const G = S.G,
    P = G.P;
  let t = 0;
  for (const i of G.sq[c]) t += P.wage[i] * (P.par[i] >= 0 ? (loan(i)?.sh ?? 1) : 1);
  for (const k in G.lo || {}) if (G.lo[k].own === c && P.club[k] !== c) t += P.wage[k] * (1 - G.lo[k].sh);
  return Math.round(t);
};
/* where he'd be in their queue */
export const queue = (i, c) => {
  const G = S.G,
    P = G.P,
    sh = SHAPES[isMe(c) ? G.tac.sh : (C(c).mgr?.f ?? 1)].s,
    n = sh.filter(s => suits(i, s.p) > 0.93).length,
    p = P.p1[i],
    up = G.sq[c].filter(j => j !== i && suits(j, p) > 0.93 && jobLevel(j, p) > jobLevel(i, p)).length;
  return !n ? 2 : up < n ? 0 : up < n + 2 ? 1 : 2;
};
export const QUEUE = ["He'd start.", "He'd be in and out.", "He'd carry the bibs."];
const part = () => (month(S.G.day) < 6 ? 0.5 : 1);
export const loanFee = i => (value(i) < 2e5 * era('fee') ? 0 : roundM(value(i) * 0.06 * part()));
export const price = i => Math.max(5e4 * era('fee'), roundM(asking(i).v * 1.08));
export const LOAN = () => ({ sh: 1, opt: '' });
/* they're lending him to get him some football, or to get him off the bill */
export function asks(i, t) {
  const G = S.G,
    P = G.P,
    c = P.club[i],
    k = P.ab[i] / 10 - W.levelOf(c),
    q = queue(i, G.me),
    a = age(i);
  if (W.keen(i, G.me) <= 0.3) return { no: `${last(i)} doesn't fancy it.` };
  if (k > (a < 25 ? -1.5 : -4)) return { no: `He's in their plans. ${C(c).s} would rather keep him where they can see him.` };
  if (a < 24 && q === 2)
    return {
      no: `They asked who he'd be keeping out of your team. There was a pause, and it was yours. He can sit down at home.`
    };
  if (t.opt && a < 21 && P.pot[i] / 10 > W.levelOf(c) + 1) {
    if (t.opt === 'opt')
      return {
        want: { sh: t.sh, opt: '' },
        y: "They'll lend him. They won't let you keep him. They think he's going to be somebody."
      };
  }
  const need = (q === 0 ? 0.6 : q === 1 ? 0.85 : 1) + (tight(c) ? 0.15 : 0) - (a > 25 ? 0.15 : 0),
    got = t.sh + (t.opt === 'obl' ? 0.3 : t.opt === 'opt' ? -0.1 : 0);
  if (got >= need - 0.001) return { ok: 1 };
  const sh = [0.5, 0.75, 1].find(s => s + (t.opt === 'obl' ? 0.3 : t.opt ? -0.1 : 0) >= need - 0.001);
  return sh != null
    ? { want: { sh, opt: t.opt }, y: `They want more of his wages paid${tight(c) ? ". It's not a rich club" : ''}.` }
    : { want: { sh: 1, opt: '' }, y: 'All of his wages, they say, and no option.' };
}
/* who'd have him, and what they'd do for him. The same three all week */
export function homes(i) {
  const G = S.G,
    P = G.P,
    a = P.ab[i] / 10,
    w = Math.floor(G.day / 7),
    me = C(G.me);
  return G.clubs
    .filter(
      c =>
        !isMe(c.id) &&
        c.lg !== 'OUT' &&
        c.lg !== 'EUR' &&
        (c.cc === me.cc || (L(c.lg)?.tier === 1 && hash(c.id * 31 + i, w) < 0.006)) &&
        Math.abs(W.levelOf(c.id) - a) < 5 &&
        G.sq[c.id].length < 29 &&
        c.id !== me.id
    )
    .map(c => [c, hash(c.id * 7 + i, 500 + w), queue(i, c.id)])
    .filter(x => x[2] < 2 || a > W.levelOf(x[0].id) - 3.5)
    .sort((x, y) => x[1] - y[1])
    .slice(0, 3)
    .map(([c, h, q]) => {
      const p = tight(c.id),
        sh = q === 0 ? (p ? 0.75 : 1) : q === 1 ? (p ? 0.25 : 0.5) : 0.25,
        opt =
          age(i) > 20 && q === 0 && (h * 7919) % 1 < 0.45 && c.bud > value(i) * 0.4
            ? roundM(value(i) * (1.05 + ((h * 104729) % 1) * 0.35))
            : 0;
      return { c: c.id, q, sh, fee: q === 0 && !p && sh === 1 ? loanFee(i) : 0, opt };
    })
    .sort((x, y) => x.q - y.q || y.sh - x.sh);
}
export function borrowed(i, own, at, x) {
  const G = S.G,
    P = G.P;
  (G.lo ||= {})[i] = {
    own,
    at,
    sh: x.sh ?? 1,
    d: G.day,
    a0: P.capps[i],
    ab: P.ab[i],
    ...(x.q != null ? { q: x.q } : {}),
    ...(x.opt ? { opt: x.opt, f: x.f } : {}),
    ...(x.fee ? { fee: x.fee } : {})
  };
  if (x.fee) move(at, own, x.fee, 1);
}
/* 30 June. True if he's staying where he is */
export function stay(i) {
  const G = S.G,
    P = G.P,
    x = loan(i);
  if (!x) return false;
  delete G.lo[i];
  if (!x.opt || P.par[i] < 0 || P.par[i] !== x.own || P.club[i] !== x.at) return false;
  const c = x.at,
    mine = isMe(c),
    k = C(c);
  const yes =
    x.opt === 'obl' ||
    (mine
      ? !!x.yes
      : value(i) > x.f * 0.92 && P.ab[i] / 10 > W.levelOf(c) - 1.5 && W.budget(k) > x.f * 1.1 && W.keen(i, c) > 0.3);
  if (!yes) return false;
  P.par[i] = -1;
  moveTo(i, x.own);
  const s = seasonOf(G.day),
    h = roundM(x.f / 2),
    wg = roundW(Math.max(P.wage[i] * (mine ? 1.08 : 1.05), fairWage(P.ab[i] / 10, k.lg, age(i))));
  W.transfer(i, c, 0, wg, age(i) > 30 ? 2 : 4, 0, x.f);
  (G.due ||= []).push(
    { d: ymd(s + 1, 7, 15), from: c, to: x.own, amt: h, i, y: s + 1 },
    { d: ymd(s + 2, 7, 15), from: c, to: x.own, amt: x.f - h, i, y: s + 2 }
  );
  if (mine)
    say({
      from: 'pat',
      t: `${last(i)} is ours`,
      b: `${name(i)} doesn't have to give the peg back. ${money(x.f)}, half this month and half next summer${x.opt === 'obl' ? '. We agreed it when he came, so there was nothing to say but well done.' : '.'}`,
      i,
      big: 1
    });
  else if (isMe(x.own))
    say({
      from: k.n,
      t: `${k.s} are keeping ${last(i)}`,
      b: `They had the option and they've used it: ${money(x.f)} for ${name(i)}, half this month and half next summer. He's sent for his other boots.`,
      i,
      big: 1
    });
  return true;
}
/* every match their club plays, and whether he was in it. A man can only be left out of something that happened */
function watch() {
  const G = S.G,
    P = G.P;
  for (const k in G.lo || {}) {
    const x = G.lo[k],
      i = +k;
    if (x.own !== G.me || P.club[i] !== x.at) continue;
    const y = G.day - 1,
      n = Z.runOf(x.at, 1)[0]?.[0][0] === y;
    const t = (x.t ||= { el: 0, pl: 0, st: 0, m: 0, out: 0, ban: 0 });
    if (n) {
      if (P.last[i] === y) {
        const m = Math.max(0, P.mins[i] - (x.mz ?? 0));
        t.el++;
        t.pl++;
        t.m += m;
        if (m > 60) t.st++;
      } else if (P.inj[i] >= y) t.out++;
      else if (x.bz) t.ban++;
      else t.el++;
    }
    x.mz = P.mins[i];
    x.bz = P.ban[i];
  }
}
/* how it's going, on the evidence. Nobody's said to be sitting down before there's been anything to sit through */
export const DEAL = ["they'd start him", "he'd be in and out", "he'd mostly watch"];
export function how(i) {
  const G = S.G,
    P = G.P,
    x = loan(i),
    t = x?.t || { el: 0, pl: 0, st: 0, m: 0, out: 0, ban: 0 };
  if (!x) return null;
  const want = [0.7, 0.4, 0.12][x.q ?? 1],
    sh = t.el ? t.m / 90 / t.el : 0,
    here = G.day - x.d,
    up = (P.ab[i] - x.ab) / 10,
    r = P.apps[i] ? avgRat(i) : 0,
    bits = [];
  if (t.el)
    bits.push(
      `${t.st ? `${NUM(t.st)} start${t.st > 1 ? 's' : ''}` : 'no starts'}${t.pl > t.st ? ` and ${NUM(t.pl - t.st)} off the bench` : ''}, from ${NUM(t.el)} match${t.el > 1 ? 'es' : ''} he could have played in`
    );
  if (t.out) bits.push(`${NUM(t.out)} missed injured`);
  if (t.ban) bits.push(`${NUM(t.ban)} missed suspended`);
  if (x.q != null) bits.push(`they told us ${DEAL[x.q]}`);
  if (Math.abs(up) >= 1) bits.push(`${up > 0 ? 'up' : 'down'} from ${Math.round(x.ab / 10)} to ${Math.round(P.ab[i] / 10)}`);
  const ev = bits.length ? Cap(bits.join('; ')) + '.' : '';
  const v = (k, l, bad) => ({ k, l, ev, bad, sh, t, r, up });
  if (P.inj[i] > G.day) return v('hurt', 'Injured');
  if (t.el < 3) return v('early', 'Too early to judge');
  if (t.el >= 8 && sh < want * 0.35 && up < 1) return v('recall', 'Fetch him back', 1);
  if (here > 90 && up <= -1.5) return v('worry', "He's going backwards", 1);
  if (t.el < 6 || here < 40) return v('settle', 'Settling in');
  if (sh > want + 0.18 || (r > 7.2 && sh >= want)) return v('over', 'Better than we hoped');
  if (sh >= want - 0.17) return v('fine', 'About what we agreed');
  return v('few', 'Not getting many chances', 1);
}
const NUM = n =>
    ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n),
  TONE = {
    hurt: ['Injured, and bored.', "Injured. He's watched every box set they've got."],
    early: ["They've hardly played yet. Ask me next month.", "It's too early to say anything, and I'm not going to."],
    settle: ['Finding his way round. He knows where the kettle is.', "Settling in. Early days, and he's not complaining."],
    over: [
      "Better than I'd hoped. I went twice, and the second time it was for fun.",
      'Playing like he owns the place.',
      'They’ve started singing at him. I think it’s kindly meant.',
      'He’s the best one there, and he’s the only one who looks surprised.'
    ],
    fine: [
      "About what we agreed. That's rare enough to mention.",
      'Getting his football. You can see it doing him good from the car park.',
      'He’s playing, he’s eating, and he’s learnt to iron. That’s what it’s for.',
      'No complaints from them, and none from him, so I had a pie and came home.'
    ],
    few: [
      "He's not getting many chances. I'd have a word with them.",
      'Sat down more than he should be.',
      'I drove two hours to watch him put a bib on.',
      'He’s warming a seat that was warm already.'
    ],
    worry: ["He's going backwards. I'd not leave it.", 'Not coming on. If anything he’s coming off.'],
    recall: ["He went out to play and he's sitting down.", "They're not using him. I'd have him home."]
  };
/* once a month: how they're getting on, from people who've seen it */
export function postcards(away) {
  const l = away.filter(i => loan(i)).map(i => ({ i, h: how(i) }));
  /* a letter that says there's nothing to say isn't a letter */
  if (!l.length || l.every(x => x.h.k === 'early')) return null;
  const bad = l.filter(x => ['recall', 'worry'].includes(x.h.k)),
    n = S.G.day,
    head = bad[0] || l.find(x => x.h.k !== 'early') || l[0];
  return {
    from: 'frank',
    t: l.length > 1 ? 'How the lads are getting on' : `How ${last(l[0].i)} is getting on`,
    b:
      l
        .slice(0, 7)
        .map(x =>
          `${name(x.i)}, ${C(S.G.P.club[x.i]).s}. ${TONE[x.h.k][(x.i + Math.floor(n / 28)) % TONE[x.h.k].length]} ${x.h.ev}`.trim()
        )
        .join('\n\n') +
      (bad.length
        ? `\n\n${W.windowOpen() ? `The window's open. I'd fetch ${bad.length > 1 ? 'them' : last(bad[0].i)} home.` : "Nothing to be done till the window's open. I'm only telling you so you can be annoyed as well."}`
        : ''),
    i: head.i
  };
}
