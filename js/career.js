// You: what you're paid, how long for, what you're known for, and what you say when somebody else rings.
import {
  S,
  C,
  L,
  F,
  age,
  sum,
  clamp,
  hash,
  money,
  roundM,
  roundW,
  fairWage,
  chance,
  pick,
  isMe,
  month,
  year,
  ymd,
  seasonOf,
  yrsLeft,
  Cap
} from './core.js';
import { KEYS } from './live.js';
import * as W from './life.js';
import * as OW from './owners.js';
import * as RM from './room.js';
import * as Z from './season.js';

const plural = (n, a, b) => `${n} ${n === 1 ? a : b || a + 's'}`;
/* a manager's paid about what his better players are, and says he isn't */
export const pay = (c, rep = S.G.my.rep) =>
  roundW(Math.max(450, fairWage(W.levelOf(c) + 1.5, C(c).lg, 28) * clamp(1 + (rep - C(c).rep) * 0.02, 0.75, 1.35)));
const until = n => {
  const G = S.G;
  return ymd(seasonOf(G.day) + n, 6, 29);
};
export function sign(c, first, w) {
  const G = S.G,
    n = first ? 2 : G.my.rep > C(c).rep ? 3 : 2;
  G.my.con = { c, w: w || pay(c), end: until(month(G.day) < 7 && month(G.day) > 2 ? n + 1 : n), d: G.day };
  return G.my.con;
}
/* old careers never asked. They've been working on a handshake */
export const con = () => {
  const G = S.G;
  if (G.me < 0) return null;
  if (G.my.con?.c !== G.me) sign(G.me);
  return G.my.con;
};
export const yearsOf = () => Math.max(0, (con().end - S.G.day) / 365);
export const whenOf = () => `June ${year(con().end)}`;
/* what they owe you if they change their minds */
export const owedMe = () => roundM(con().w * Math.max(0, con().end - S.G.day) * (1 / 7) * 0.5);
export const weekly = () => {
  const G = S.G;
  if (G.me >= 0) G.my.earn = (G.my.earn || 0) + con().w;
};
export function payoff() {
  const G = S.G,
    v = owedMe();
  C(G.me).bank -= v;
  G.my.earn = (G.my.earn || 0) + v;
  G.my.off = v;
  return v;
}

// ---------- what you're known for. All of it from what you did
const K0 = () => ({ m: 0, f: 0, a: 0, u: 0, buy: 0, sell: 0, sup: 0, sn: 0, up: 0, dn: 0, war: 0 });
const kn = () => (S.G.my.kn ||= K0());
export function played(a, b, xi) {
  const k = kn();
  k.m++;
  k.f += a;
  k.a += b;
  k.u += xi.filter(i => i >= 0 && age(i) < 22).length / 11;
}
export function month_() {
  const G = S.G,
    k = kn();
  k.sup += RM.support();
  k.sn++;
}
export function seasonEnd(ok, by) {
  const G = S.G,
    k = kn();
  k.buy += G.fin.bought || 0;
  k.sell += G.fin.sold || 0;
  k.lv = Math.max(1, W.budget(C(G.me)));
  k.sz = (k.sz || 0) + k.lv;
  if (ok) k.up += by > 3 ? 2 : 1;
  else k.dn++;
}
const TAGS_ = {
  kids: {
    n: 'Plays the kids',
    v: k => (k.u / k.m - 0.09) * 14,
    t: k => `${Math.round((k.u / k.m) * 100)}% of your starters have been under 22`
  },
  goals: { n: 'Goals, at either end', v: k => (k.f / k.m - 1.7) * 3, t: k => `${(k.f / k.m).toFixed(1)} a match` },
  tight: { n: 'Hard to score against', v: k => (1.05 - k.a / k.m) * 4, t: k => `${(k.a / k.m).toFixed(1)} a match let in` },
  trade: {
    n: 'Turns a profit',
    v: k => (k.sz ? ((k.sell - k.buy) / k.sz) * 3 : 0),
    t: k => `${money(k.sell - k.buy)} up on transfers`
  },
  spend: {
    n: 'Spends it',
    v: k => (k.sz ? ((k.buy - k.sell) / k.sz - 0.5) * 2.4 : 0),
    t: k => `${money(k.buy - k.sell)} down on transfers`
  },
  room: {
    n: 'Players would run through a wall',
    v: k => (k.sn ? (k.sup / k.sn - 58) * 0.12 : 0),
    t: () => 'Ask anybody in the dressing room'
  },
  over: {
    n: 'Gets more out of them than there is',
    v: k => (k.up - k.dn) * 0.6,
    t: k => `Beat what the board asked ${k.up > 1 ? 'more than once' : 'once'}`
  },
  box: { n: "Doesn't panic", v: k => k.war * 1.1, t: k => `Came back from ${plural(k.war, 'last warning')}` },
  /* the ones you can see from the stand, from the last sixty matches */
  press: {
    n: 'Hunts it down',
    v: () => (tacs().press ?? 0) - 0.35,
    t: () => 'Your teams press. The other lot complain about it'
  },
  deep: { n: 'Sits and waits', v: () => -(tacs().line ?? 0) - 0.35, t: () => 'Your teams defend a long way from halfway' },
  keep: { n: 'Keeps the ball', v: () => -(tacs().direct ?? 0) - 0.35, t: () => 'Your teams would rather have it than not' },
  long: { n: 'Gets it forward', v: () => (tacs().direct ?? 0) - 0.35, t: () => 'Your teams don’t hang about with it' },
  brave: { n: 'Goes for it', v: () => (tacs().ment ?? 0) - 0.35, t: () => 'Your teams go and look for another one' },
  tink: {
    n: 'Can’t leave it alone',
    v: () => (tacs().shs || 0) * 0.35 - 0.6,
    t: () => `${num(tacs().shs)} different shapes lately`
  },
  same: {
    n: 'Never changes a team',
    v: () => (tacs().n > 24 && tacs().ch < 1.3 ? 1 : 0),
    t: () => 'You can write his eleven down in August'
  },
  word: {
    n: 'Does what he says',
    v: () => (vows()[0] >= 4 && vows()[0] > vows()[1] * 4 ? 0.7 + vows()[0] * 0.08 : 0),
    t: () => `Kept ${num(vows()[0])} promises${vows()[1] ? ` and broken ${num(vows()[1])}` : ' and broken none'}`
  },
  liar: {
    n: 'Says things',
    v: () => (vows()[1] >= 3 && vows()[1] > vows()[0] * 0.5 ? 0.7 + vows()[1] * 0.12 : 0),
    t: () => `Broken ${num(vows()[1])} promises lately`
  },
  stays: {
    n: 'Stays',
    v: () => {
      const c = S.G.my.clubs.at(-1),
        y = c.to ? 0 : (S.G.day - c.from) / 365;
      return y >= 4 ? y * 0.25 : 0;
    },
    t: () => `${num(Math.floor((S.G.day - S.G.my.clubs.at(-1).from) / 365))} years in the same chair`
  },
  calls: {
    n: 'Thinks on his feet',
    v: () => (S.G.my.hsp || 0) * 0.35,
    t: () => `Your decisions are ${(S.G.my.hsp || 0).toFixed(1)} points up, says Nish`
  }
};
const num = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] ?? String(n);
let tm_ = { k: '' };
/* how his teams have actually been set up */
const tacs = () => {
  const l = (S.G.led?.m || []).filter(m => m.t).slice(-60),
    k = l.length + '|' + (l.at(-1)?.d ?? 0) + S.G.my.n;
  if (tm_.k === k) return tm_;
  if (l.length < 20) return (tm_ = { k });
  const av = q => l.reduce((a, m) => a + (m.t[KEYS.indexOf(q)] || 0), 0) / l.length,
    shs = {};
  for (const m of l) shs[m.sh] = (shs[m.sh] || 0) + 1;
  return (tm_ = {
    k,
    n: l.length,
    press: av('press'),
    line: av('line'),
    direct: av('direct'),
    ment: av('ment'),
    ch: l.reduce((a, m) => a + (m.ch || 0), 0) / l.length,
    shs: Object.values(shs).filter(x => x > 2).length
  });
};
/* the last four years of giving your word */
const vows = () => {
  const l = (S.G.vs || []).filter(v => S.G.day - v.e < 1460);
  return [l.filter(v => v.ok > 0).length, l.filter(v => v.ok < 0).length];
};
/* once a year somebody writes down what you are. It isn't always what you were */
export function become() {
  const G = S.G,
    now = known().map(x => x.k),
    l = (G.my.ids ||= []),
    was = l.at(-1);
  if (!now.length) return null;
  l.push({ y: seasonOf(G.day), k: now });
  if (l.length > 30) l.shift();
  if (!was || was.k.includes(now[0])) return null;
  const a = TAGS_[was.k[0]],
    b = TAGS_[now[0]],
    x = known()[0];
  return a && b
    ? [
        `Whatever happened to the old one?`,
        [
          `When this newspaper last wrote about ${G.my.n}, a year ago, it had him down as a manager of whom people say: “${a.n}.” Nobody says that now. They say: “${b.n}.” ${Cap(x.t)}.`,
          'He was asked when he changed. He said he hadn’t, and that everybody else had moved.'
        ]
      ]
    : null;
}
export function known() {
  const k = kn();
  if (k.m < 15) return [];
  return Object.entries(TAGS_)
    .map(([q, t]) => ({ k: q, n: t.n, v: t.v(k), t: t.t(k) }))
    .filter(x => x.v > 0.55)
    .sort((a, b) => b.v - a.v)
    .slice(0, 3);
}
export const is = k => known().some(x => x.k === k);

// ---------- more of the same
/* in the last year they either ask you to stay or stop catching your eye */
export function renew() {
  const G = S.G,
    c = con();
  if (G.ult || c.ask > G.day - 150 || yearsOf() > 0.95 || G.day < c.d + 60) return null;
  c.ask = G.day;
  if (G.bd < 42) {
    if (yearsOf() > 0.45) {
      c.ask = G.day - 100;
      return null;
    }
    return {
      from: 'chair',
      t: 'About next year',
      b: `Your contract's up in ${whenOf().replace(/ \d+$/, '')}. I've looked at it, and I've looked at the table, and I've put it back in the drawer. We'll see. I wouldn't buy a boat.`,
      big: 1
    };
  }
  const w = roundW(Math.max(c.w * 1.06, pay(G.me) * (G.bd > 70 ? 1.12 : 1)));
  return {
    from: 'chair',
    t: 'Stay a bit longer',
    b: `Your contract runs out in ${whenOf()}, and I'd rather it didn't. ${money(w)} a week, for three more years. You're on ${money(c.w)} now. I've had it typed, so there's no going back.`,
    big: 1,
    w,
    ch: [
      [`Sign for ${money(w)} a week`, '', { do: 'stay_' }],
      ['Ask for more', '', { do: 'more_' }],
      ["Not yet. Let's see how it goes", 'He puts the pen away. He puts the biscuits away as well.', { bd: -3 }]
    ]
  };
}
const extend = w => {
  const c = con();
  c.w = w;
  c.end = until(month(S.G.day) < 7 ? 4 : 3);
};
export const DO = {
  stay_: m => {
    extend(m.w);
    W.board(5);
    S.G.fan = clamp(S.G.fan + 4, 2, 99);
    return `Signed until ${whenOf()}. The Gazette has a photograph of you both holding the pen. Pat says congratulations. He says it like condolences.`;
  },
  more_: m => {
    const G = S.G,
      p = clamp(
        (G.bd - 40) / 60 +
          (G.my.rep - C(G.me).rep) * 0.03 +
          (OW.boss() && G.chair.t === 'rich' ? 0.2 : G.chair.t === 'debt' ? -0.2 : 0),
        0.08,
        0.9
      );
    if (chance(p)) {
      extend(roundW(m.w * 1.18));
      return `He winced, and he wrote ${money(con().w)}. Signed until ${whenOf()}.`;
    }
    W.board(-6);
    con().ask = G.day - 90;
    return "He folded it up very small. He says he'll have another look in a couple of months, if he's still in the mood, and if you're still in the building.";
  },
  tv: () => {
    const G = S.G;
    G.my.earn = (G.my.earn || 0) + 4000;
    G.med = clamp((G.med ?? 50) + 6, 0, 100);
    G.my.rep = clamp(G.my.rep + 0.5, 20, 95);
    return "You said “at the end of the day” four times before lunch. They'd like you back.";
  },
  tour: () => {
    const G = S.G;
    G.my.rep = clamp(G.my.rep + 0.9, 20, 95);
    return "You watched somebody else's team train for a week and wrote it all down. You've never been so happy, or so cold.";
  },
  rest_: () => {
    S.G.my.fresh = S.G.day;
    return 'You put up a shelf. It’s nearly level. You slept for nine hours, twice.';
  }
};
/* the 29th of June, with nothing signed */
export const lapsed = () => S.G.me >= 0 && con().end < S.G.day;

// ---------- looking for work
/* however bad it got, there's a club at the bottom of something with a kettle and nobody to fill it */
export const standing = () => {
  const l = S.G.clubs
    .filter(c => c.lg !== 'EUR' && c.lg !== 'OUT')
    .map(c => c.rep)
    .sort((a, b) => a - b);
  return Math.max(S.G.my.rep, S.G.me < 0 ? (l[Math.floor(l.length * 0.06)] ?? 20) - 1 : 0);
};
export const chance_ = c => {
  const G = S.G,
    t = OW.kind(C(c)),
    fit = known().reduce(
      (v, k) =>
        v +
        ({
          kids: { local: 1, fan: 1 },
          goals: { rich: 1, fan: 1 },
          tight: { local: 1 },
          trade: { fund: 1.2, debt: 1.2 },
          spend: { fund: -1, debt: -1.2, rich: 0.6 },
          over: { local: 0.6, fund: 0.6, rich: 0.6, fan: 0.6, debt: 0.6 },
          room: { fan: 0.6, local: 0.6 },
          box: { debt: 0.5 },
          press: { fan: 0.4, rich: 0.3 },
          brave: { fan: 0.6, rich: 0.4 },
          deep: { local: 0.3, fan: -0.4 },
          word: { local: 0.8, fan: 0.6, fund: 0.4 },
          liar: { local: -1, fan: -1, fund: -0.4 },
          stays: { local: 0.6, fan: 0.4 }
        }[k.k]?.[t] || 0),
      0
    );
  return clamp(0.62 - (C(c).rep - standing()) * 0.075 + fit * 0.07 + ((G.med ?? 50) - 50) * 0.002, 0.03, 0.95);
};
const PITCH = [
  { k: 'kids', l: '“I’d play the kids.”', f: ['local', 'fan'] },
  { k: 'goals', l: '“I’d go and win it. Four-three, if I have to.”', f: ['rich', 'fan'] },
  { k: 'tight', l: '“Clean sheets first. Then we’ll talk.”', f: ['local', 'debt'] },
  { k: 'trade', l: '“I’d buy cheap and sell dear.”', f: ['fund', 'debt'] }
];
/* two questions, a jug of water and four people who've all read a different book */
export function interview(c) {
  const k = C(c),
    t = OW.kind(k),
    l = PITCH.map(p => [p, hash(c * 9 + S.G.day, p.k.length + p.k.charCodeAt(0))])
      .sort((a, b) => a[1] - b[1])
      .map(x => x[0])
      .slice(0, 3);
  /* one of them's always the answer they came for */
  if (!l.some(p => p.f.includes(t))) l[2] = PITCH.find(p => p.f.includes(t));
  return {
    from: k.n,
    t: `${k.s} would like a chat`,
    b: `A long table, a jug of water, and four people. ${OW.KIND[t].n === 'A supporter' ? "One of them's wearing the scarf." : t === 'fund' ? "One of them's only here on a screen, and he's frozen." : t === 'rich' ? "One of them's his cousin." : t === 'debt' ? "One of them's from the bank." : 'One of them has brought sandwiches.'} They've read everything about you. The first question is what you'd do with ${k.s}.`,
    c,
    big: 1,
    iv: 1,
    ch: l.map(p => [p.l, '', { do: 'said1', p: p.k }])
  };
}
DO.said1 = (m, f) => {
  const G = S.G,
    p = PITCH.find(p => p.k === f.p),
    t = OW.kind(C(m.c)),
    real = is(f.p),
    /* if you've done the opposite, somebody at the table has the numbers */
    lie =
      (f.p === 'kids' && G.my.kn?.m > 25 && G.my.kn.u / G.my.kn.m < 0.03) ||
      (f.p === 'trade' && is('spend')) ||
      (f.p === 'tight' && G.my.kn?.m > 25 && G.my.kn.a / G.my.kn.m > 1.6);
  const v = (p.f.includes(t) ? 0.18 : -0.12) + (real ? 0.15 : 0) - (lie ? 0.25 : 0),
    sack = G.my.clubs.filter(c => c.to).at(-1)?.how === 'sacked';
  G.iv = { c: m.c, v };
  G.next2 = {
    from: C(m.c).n,
    t: 'And another thing',
    b: `“${lie ? "That's not what it says here,” says the one with the folder. She turns it round so you can see." : real ? "That's what everybody says about you,” says the one with the folder. She sounds surprised that it's true." : p.f.includes(t) ? 'Good,” says the one at the end, and writes it down, and underlines it.' : "I see,” says the one at the end. He doesn't write it down."}\n\n${sack ? '“So what happened at the last place?”' : G.me >= 0 ? `“You’ve got a job. Why do you want this one?”` : '“And why us?”'}`,
    c: m.c,
    big: 1,
    iv: 1,
    ch: sack
      ? [
          ['“I got it wrong. Here’s what I’d do differently.”', '', { do: 'said2', v: 0.12 }],
          ['“The chairman panicked.”', '', { do: 'said2', v: t === 'rich' ? -0.2 : -0.08 }],
          ['“Have you seen that dressing room?”', '', { do: 'said2', v: is('room') ? 0.06 : -0.14 }]
        ]
      : [
          [
            '“Because I think I can do it better than anybody you’ve got written down there.”',
            '',
            { do: 'said2', v: G.my.rep >= C(m.c).rep - 1 ? 0.1 : -0.06 }
          ],
          [
            '“I like it here. I came for a look on Tuesday and stood at the back.”',
            '',
            { do: 'said2', v: t === 'fan' || t === 'local' ? 0.12 : 0.02 }
          ],
          ['“You rang.”', '', { do: 'said2', v: -0.1 }]
        ]
  };
  return 'Somebody pours you some water. There’s another question.';
};
DO.said2 = (m, f) => {
  const G = S.G,
    p = clamp(chance_(m.c) + (G.iv?.v || 0) + f.v, 0.04, 0.96);
  delete G.iv;
  (G.apps ||= []).push({ c: m.c, by: G.day + 2, p });
  return p > 0.6
    ? 'They shook your hand with both of theirs. They’ll ring in a couple of days.'
    : p > 0.35
      ? 'They’ll ring in a couple of days. They wouldn’t say what about.'
      : 'They thanked you for coming. Somebody had already put the chairs away.';
};

// ---------- at home, with the kettle
const HOME = [
  {
    id: 'tv',
    t: 'They want you on the sofa',
    from: 'Bev',
    b: "It's a Saturday, it's a big sofa, and all you have to do is say what everybody can see. They'll pay. There's make-up.",
    ch: [
      ['Go on then', '', { do: 'tv' }],
      ['I’d rather be asked back to football', 'Bev says so would they.', {}]
    ]
  },
  {
    id: 'tour',
    t: 'Come and watch us train',
    from: 'pat',
    b: "A lad I used to work with has a job abroad. He says you can stand on the side with a notebook for a week, if you don't touch anything.",
    ch: [
      ['Pack a notebook', '', { do: 'tour' }],
      ['Stay by the phone', 'The phone does nothing. You check it’s plugged in.', {}]
    ]
  },
  {
    id: 'shelf',
    t: 'You are under my feet',
    from: 'Home',
    b: "You've rearranged the salt and pepper into a back four. You've told the postman to show for it. Please do something.",
    ch: [
      ['Put up a shelf', '', { do: 'rest_' }],
      ['Watch the match again', 'It finishes the same.', {}]
    ]
  },
  {
    id: 'pat',
    t: "It's not the same",
    from: 'pat',
    b: 'New man wants us to call him “coach”. He’s taken my kettle out of the dugout. I’ve told him it’s a tactical kettle. Get a job, will you.',
    ch: null
  }
];
export function home() {
  const G = S.G,
    u = (G.my.hm ||= {}),
    l = HOME.filter(h => !(u[h.id] > G.day - 160));
  if (!l.length || G.day - (G.my.hl || -99) < 9) return null;
  const h = pick(l);
  u[h.id] = G.day;
  G.my.hl = G.day;
  return { from: h.from, t: h.t, b: h.b, ...(h.ch ? { ch: h.ch } : {}) };
}
