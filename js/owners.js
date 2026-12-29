// The people who own football clubs, why, and what happens when they stop. Every one of them is made up.
import {
  S,
  C,
  L,
  R,
  sum,
  clamp,
  hash,
  isMe,
  money,
  roundM,
  pick,
  chance,
  ri,
  rf,
  month,
  year,
  madeUp,
  seasonOf,
  name,
  last
} from './core.js';
import * as W from './life.js';
import * as Z from './season.js';
import * as DL from './deal.js';

/* take: how much of what's spare goes home with him. put: how much goes into bricks. wait: how long he'll give you */
export const KIND = {
  local: {
    n: 'Local money',
    t: 'Made it round here, and lives round here. He gets shouted at in the baker’s when you lose.',
    take: 0.3,
    put: 0.5,
    wait: 1.25,
    purse: 1
  },
  fan: {
    n: 'A supporter',
    t: 'Bought the club because he loves it. Pays for things himself when they go wrong. Cries in the car.',
    take: 0,
    put: 0.55,
    wait: 1,
    purse: 1.05
  },
  fund: {
    n: 'An investment fund',
    t: 'You are on page nine of a portfolio, between a car park and some almonds. What is left over goes to them.',
    take: 0.8,
    put: 0.1,
    wait: 1.05,
    purse: 0.9
  },
  rich: {
    n: 'Somebody very rich',
    t: "Money isn't the problem. Waiting is the problem.",
    take: 0,
    put: 0.4,
    wait: 0.7,
    purse: 1.35
  },
  debt: {
    n: 'Owned by a loan',
    t: 'He borrowed the money to buy the club, and the club is paying it back.',
    take: 0.6,
    put: 0,
    wait: 1,
    purse: 0.8
  }
};
export const kind = c => {
  if (c.ow) return c.ow;
  const h = hash(c.id, 909),
    r = c.rep > 80 ? 0.16 : c.rep > 70 ? 0.07 : 0.02;
  return h < r ? 'rich' : h < r + 0.26 ? 'fund' : h < r + 0.38 ? 'debt' : h < r + 0.54 ? 'fan' : 'local';
};
export const boss = () => {
  const G = S.G;
  G.chair.t ??= kind(C(G.me));
  return KIND[G.chair.t];
};
export const purse = c => KIND[kind(c)].purse * (c.woe ? 0.2 : 1);
const note = W.note;

// ---------- everybody else's troubles
const bill = c => sum(S.G.sq[c.id].map(i => S.G.P.wage[i]));
const DOCK = { gb: 12, sc: 10 };
/* points come off this season's table if there's enough of it left to hurt */
function dock(c) {
  const G = S.G,
    q = G.cp[c.lg],
    t = q && Z.tab(c.lg).find(x => x.c === c.id);
  if (!t || !t.p || q.m.filter(m => m[3] < 0 && (m[1] === c.id || m[2] === c.id)).length < 3) return 0;
  const n = DOCK[c.cc] || 6;
  (q.ded ||= {})[c.id] = (q.ded[c.id] || 0) + n;
  q.v = (q.v || 0) + 1;
  return n;
}
/* everything must go: the three who cost most and aren't irreplaceable */
function flog(c, n = 3) {
  const P = S.G.P;
  S.G.sq[c.id]
    .filter(i => P.par[i] < 0 && !P.lst[i] && P.p1[i])
    .sort((a, b) => P.wage[b] - P.wage[a])
    .slice(0, n)
    .forEach(i => (P.lst[i] = 1));
}
const newKind = () => {
  const r = R();
  return r < 0.28 ? 'rich' : r < 0.62 ? 'fund' : r < 0.84 ? 'fan' : 'local';
};
function sale(c) {
  const t = newKind();
  c.ow = t;
  delete c.woe;
  c.bank = Math.max(c.bank, Math.round(W.budget(c) * 0.4));
  c.bud = roundM(c.bud + W.budget(c) * { rich: 1.8, fund: 0.25, fan: 0.4, local: 0.2 }[t]);
  c.sec = Math.min(c.sec, t === 'rich' ? 38 : 50);
  note({ k: 'bought', c: c.id, d: S.G.day, t });
}
export function monthly() {
  const G = S.G;
  for (const c of G.clubs) {
    if (isMe(c.id) || c.lg === 'OUT' || c.lg === 'EUR') continue;
    /* what's left over goes somewhere at every club, not only at ours */
    if (month(G.day) === 7) {
      const cu = W.budget(c),
        k = KIND[kind(c)];
      if (c.bank > cu) c.bank = Math.round(cu + (c.bank - cu) * (1 - Math.min(0.9, k.take + k.put)));
    }
    if (c.woe) {
      c.bud = 0;
      const w = c.woe;
      if (G.day < w.by) continue;
      if (w.s === 1) {
        if (chance(0.62)) {
          delete c.woe;
          note({ k: 'saved', c: c.id, d: G.day });
        } else {
          const n = dock(c);
          if (!n && month(G.day) > 4 && month(G.day) < 9) continue;
          c.woe = { s: 2, by: G.day + ri(50, 230) };
          flog(c, 5);
          note({ k: 'admin', c: c.id, d: G.day, n });
        }
      } else sale(c);
      continue;
    }
    const k = kind(c),
      t = L(c.lg)?.tier || 1,
      over = bill(c) / Math.max(1, W.wageCap(c));
    if (
      chance(
        0.0011 *
          { debt: 2.6, fund: 1, local: 0.8, fan: 0.8, rich: 0.3 }[k] *
          (t > 1 ? 1.3 : 0.8) *
          Math.exp(clamp(over - 1, -0.5, 1.2) * 1.5)
      )
    ) {
      c.woe = { s: 1, by: G.day + ri(45, 150) };
      c.bud = 0;
      flog(c);
      note({ k: 'woe', c: c.id, d: G.day });
    } else if (chance(0.0009)) sale(c);
  }
}

// ---------- yours
const cushion = c => W.budget(c) * 0.8 + DL.wageBill(c.id) * 14;
/* twice a year he opens the drawer and looks at what's left */
export function payday() {
  const G = S.G,
    c = C(G.me),
    k = boss(),
    n = G.chair.n,
    cu = cushion(c),
    spare = c.bank - cu,
    out = [];
  if (c.bank < cu * 0.12 && (G.chair.t === 'fan' || G.chair.t === 'rich') && !G.embargo) {
    const v = roundM(W.budget(c) * (G.chair.t === 'rich' ? 0.7 : 0.3));
    c.bank += v;
    out.push({
      from: 'chair',
      t: "I've put some in",
      b: `The bank rang me, so I've rung them back with ${money(v)} of my own. ${G.chair.t === 'fan' ? "My wife thinks it's a conservatory. Please don't invite her to the ground." : 'I found it. Please don’t make me find it again.'}`
    });
    return out;
  }
  if (spare < W.budget(c) * 0.15) return out;
  const took = roundM(spare * k.take),
    put = roundM(spare * k.put);
  if (took > 0) {
    c.bank -= took;
    G.fin.took = (G.fin.took || 0) + took;
  }
  let b = '';
  if (put > 0) {
    c.bank -= put;
    const full = G.gate / Math.max(1, c.cap),
      seat = { 1: 6500, 2: 3800, 3: 2400, 4: 1800, 5: 1500 }[L(c.lg)?.tier] || 3500;
    if (full > 0.86) {
      const s = Math.round(Math.min(put / seat, c.cap * 0.07) / 10) * 10;
      c.cap += s;
      b = `${money(put)} has gone into ${s.toLocaleString('en-GB')} new seats, because there were people standing on other people.`;
    } else if (c.tr <= c.yo) {
      c.tr = clamp(c.tr + 5, 5, 99);
      b = `${money(put)} has gone into the training ground. There's a roof on the bit that didn't have a roof.`;
    } else {
      c.yo = clamp(c.yo + 5, 5, 99);
      b = `${money(put)} has gone into the academy.`;
    }
  }
  const T = {
    local: `I've had ${money(took)} of it. I did lend it to them in the first place.`,
    fund: `${money(took)} has gone to the people upstairs. I'm told that's what the club is for. I'm only the one with the chair.`,
    debt: `${money(took)} has gone on the loan. It was the loan's birthday.`
  }[G.chair.t];
  out.push({
    from: 'chair',
    t: 'What was left over',
    b: `We've done the sums. ${took > 0 ? T : ''} ${b} There's ${money(c.bank)} in the bank and your budget hasn't been touched.`
  });
  return out;
}
/* the first of the month, for us */
export function mine() {
  const G = S.G,
    c = C(G.me),
    out = [],
    n = G.chair.n;
  if (c.bank < 0) {
    G.red = (G.red || 0) + 1;
    if (G.red === 1 && (G.chair.t === 'rich' || G.chair.t === 'fan') && !(G.bail > G.day - 700)) {
      const v = roundM(-c.bank + W.budget(c) * 0.25);
      c.bank += v;
      G.bail = G.day;
      G.red = 0;
      out.push({
        from: 'chair',
        t: 'Once',
        b: `I've paid off the overdraft. ${money(v)}, out of my own pocket. I'll do that once. That was it.`,
        big: 1
      });
    } else if (G.red === 3 && !G.embargo) {
      G.embargo = 1;
      c.bud = 0;
      out.push({
        from: 'chair',
        t: "We can't buy anybody",
        b: `We've been overdrawn for three months, so the league has stopped us signing players for money. We can still sell them. I'd start with the ones who cost most. If it's still like this in three months, they'll take points.`,
        big: 1
      });
    } else if (G.red >= 6 && !G.admin) {
      const p = dock(c);
      if (p) {
        G.admin = G.day;
        c.bank = 0;
        c.bud = 0;
        W.board(-12);
        note({ k: 'admin', c: c.id, d: G.day, n: p });
        G.sale = { by: G.day + ri(30, 80), t: newKind(), sure: 1 };
        out.push({
          from: 'chair',
          t: 'Administration',
          b: `I've handed the keys to two men in grey suits. They've cleared the debt and the league has taken ${p} points. They've counted the footballs. They asked me what Pat was for.\n\nThe club's for sale. I'm sorry. I did love it.`,
          big: 1
        });
      }
    }
  } else {
    G.red = 0;
    if (G.embargo && !G.sale) {
      G.embargo = 0;
      c.bud = roundM(W.budget(c) * 0.25);
      out.push({
        from: 'chair',
        t: "We're allowed back in the shops",
        b: `The bank's happy, so the league's happy. You've got ${money(c.bud)}. Please buy one sensible thing.`
      });
    }
  }
  /* somebody's been measuring the boardroom */
  if (
    !G.sale &&
    G.day - G.my.clubs.at(-1).from > 150 &&
    !(G.sold > G.day - 700) &&
    chance(G.chair.t === 'debt' ? 0.016 : 0.007)
  ) {
    G.sale = { by: G.day + ri(25, 65), t: newKind(), sure: 0 };
    out.push({
      from: 'pike',
      t: 'Is he selling?',
      b: `Three people in long coats have been round your ground with a tape measure, and one of them wrote down the colour of the seats. I'm running a story that says ${n} is selling up. He says they were from the council. The council say they weren't.`,
      big: 1
    });
  }
  return out;
}
export function daily() {
  const G = S.G,
    x = G.sale;
  if (!x || G.day < x.by) return null;
  delete G.sale;
  const c = C(G.me),
    old = G.chair.n;
  if (!x.sure && chance(0.28))
    return {
      from: 'chair',
      t: "I'm staying",
      b: `You may have read that I was selling. I was. They looked at the books, and then at the roof, and then at their watches. So it's you and me. I've had the tape measure framed.`
    };
  G.sold = G.day;
  G.chair = {
    n: madeUp(Math.floor(R() * S.nat.length)),
    of: pick(['shipping', 'software', 'oat milk', 'lifts', 'satellites', 'cement', 'online card games', 'yoghurt', 'mattresses']),
    t: x.t
  };
  c.ow = x.t;
  G.embargo = 0;
  G.red = 0;
  G.admin = 0;
  const more = roundM(W.budget(c) * { rich: 1.6, fund: 0.2, fan: 0.45, local: 0.25 }[x.t]);
  c.bud += more;
  c.bank = Math.max(c.bank, 0) + more + Math.round(DL.wageBill(c.id) * 8);
  const cold = G.bd < 40 || G.my.rep < c.rep - 6;
  G.bd = cold ? 34 : clamp(Math.round(52 + (G.bd - 50) * 0.3), 44, 66);
  G.fan = clamp(G.fan + { rich: 8, fund: -6, fan: 10, local: 4 }[x.t], 3, 99);
  note({ k: 'bought', c: c.id, d: G.day, t: x.t });
  return {
    from: 'chair',
    t: 'Under new ownership',
    b: `${G.chair.n} here. I made my money in ${G.chair.of}, and as of this morning I own a football club. ${old} has left me a plant and a list of people he owes.\n\n${
      {
        rich: `There's another ${money(more)} for players. I'd like to win things, and I'd like to do it before I get bored.`,
        fund: `My colleagues and I see a lot of value here. We'd like to see it leave by the end of each financial year. There's ${money(more)} to be going on with.`,
        fan: `I stood on that terrace for thirty years. I've put in ${money(more)}, which is most of it. Don't tell me where it's gone, just tell me we won.`,
        local: `I only live round the corner. There's ${money(more)}, and there's a skip coming on Tuesday.`
      }[x.t]
    }\n\n${cold ? "I haven't decided about you. I'd have a good month, if I were you." : "I like what I've seen of you. I've mostly seen the back of your coat."}`,
    big: 1,
    goals: 1
  };
}
