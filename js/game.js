// You. Your club, your desk, your phone, your job (for now).
import {
  S,
  R,
  ri,
  rf,
  pick,
  chance,
  clamp,
  hash,
  sum,
  START,
  POS,
  PNAME,
  PI,
  F,
  PF,
  age,
  name,
  last,
  C,
  L,
  isMe,
  squad,
  moveTo,
  madeUp,
  level,
  value,
  fairWage,
  yrsLeft,
  roundM,
  roundW,
  money,
  onLoan,
  fitNow,
  Cap,
  ymd,
  year,
  month,
  dom,
  dow,
  seasonOf,
  seasonName,
  fmt,
  fmtL,
  suits,
  quals,
  HNAME,
  habit,
  ATN,
  resetPool,
  by,
  number,
  era,
  BENCH
} from './core.js';
import { SHAPES, STY, pickXI, walking, bench, bestShape, easing, styleOf, HURT, avgRat, eff } from './squad.js';
import * as Z from './season.js';
import * as W from './life.js';
import { STORY, pressQ } from './stories.js';
import { compose } from './year.js';
import { spot, turnOver } from './ledger.js';
import { fresh } from './paper.js';
import { trait, learn } from './mind.js';
import * as RM from './room.js';
import * as ST_ from './stale.js';
import * as PP from './threads.js';
import * as VW from './vows.js';
import * as DY from './diary.js';
import * as SD from './side.js';
import * as TR from './trays.js';
import * as TL from './tales.js';
import * as ND from './needs.js';
import * as DR from './drill.js';
import './foe.js';
import * as DL from './deal.js';
import * as MT from './meet.js';
import * as WD from './drama.js';
import * as SC from './scout.js';
import * as OW from './owners.js';
import * as BR from './board.js';
import * as KD from './kids.js';
import * as RV from './rivals.js';
import * as CA from './career.js';
import * as AU from './audience.js';
import * as PS from './past.js';
import * as WR from './wire.js';
import * as RC from './records.js';

export const STAFF = {
  pat: ['Pat Dunmore', 'Assistant manager'],
  nish: ['Nish', 'Analyst'],
  sheila: ['Big Sheila', 'Kit manager'],
  frank: ['Old Frank', 'Chief scout'],
  anneke: ['Anneke', 'Physio'],
  pike: ['Deborah Pike', 'The Gazette'],
  bev: ['Bev', 'Agent'],
  chair: ['The chair', 'Owner']
};
const MONEY = [
  'conservatories',
  'motorway services',
  'frozen peas',
  'car parks',
  'wedding marquees',
  'bathroom tiles',
  'a chain of gyms',
  'garden sheds',
  'printer ink',
  'self-storage',
  'caravans',
  'dog food',
  'soft play centres',
  'wholesale carpets'
];
export const who = k => (k === 'chair' ? S.G.chair?.n || 'The chair' : STAFF[k]?.[0] || k);

// ---------- taking a job
export function start(world, p, m, o) {
  W.build(world, p, m, o.seed ?? (Math.random() * 2 ** 31) | 0, o.t0, o.past);
  const G = S.G;
  G.my = {
    n: o.name || 'The Gaffer',
    coat: o.coat || 0,
    p: 0,
    w: 0,
    d: 0,
    gf: 0,
    ga: 0,
    rep: 50,
    clubs: [],
    hon: [],
    sacks: 0,
    start: G.day
  };
  G.hs = { n: 0, pts: 0, best: null, worst: null, log: [] };
  G.today = [];
  G.seen = {};
  G.sc = {};
  G.short = [];
  G.scout = [];
  G.talk = {};
  G.offers = [];
  G.used = [];
  G.bench = [];
  take(o.club, true);
  return G;
}
export function take(c, first) {
  const G = S.G,
    k = C(c),
    P = G.P;
  if (G.me >= 0) leave('moved');
  G.me = c;
  /* you don't inherit the last lot's overdraft */
  k.bank = Math.max(k.bank || 0, Math.round(1.5e4 * era('fee') * Math.exp((k.rep - 40) * 0.11)));
  if (k.mgr && !k.mgr.care && !first) (G.bench ||= []).push(k.mgr);
  const old = k.mgr;
  k.mgr = null;
  G.jobs = G.jobs.filter(j => j.c !== c);
  G.my.rep = Math.round(first ? k.rep - 3 : Math.max(G.my.rep, k.rep - 6));
  G.bd = 58;
  G.fan = 54;
  G.fin = { gate: 0, tv: 0, wages: 0, sold: 0, bought: 0, from: G.day };
  G.my.clubs.push({ c, from: G.day, to: 0, p: 0, w: 0, d: 0, how: '' });
  G.chair = { n: madeUp(W.natOf(k.cc)), of: pick(MONEY), t: OW.kind(k) };
  G.out = 0;
  /* a new desk, with nobody else's trouble in the drawers */
  for (const x of [
    'sale',
    'red',
    'embargo',
    'admin',
    'bail',
    'sold',
    'ult',
    'word',
    'askb',
    'gave',
    'capx',
    'cap0',
    'unreg',
    'regby',
    'wd',
    'verdict',
    'met',
    'goals',
    'warn',
    'owx',
    'aw',
    'kid',
    'apps',
    'iv'
  ])
    delete G[x];
  delete k.woe;
  const f0 = bestShape(c);
  G.tac = { ...STY, sh: f0, move: {}, arrow: {} };
  G.coh = { [f0]: 55 };
  G.drl = null;
  k.tac = null;
  auto();
  k.short = 0;
  aim();
  BR.set();
  CA.sign(c, first);
  G.bids = [];
  G.offers = [];
  G.talk = {};
  G.scout = [];
  G.room = null;
  RM.room();
  if (first && G.t0 < START) k.bud = roundM(W.budget(k) * rf(0.85, 1.05));
  const pl = Z.place(c),
    t = Z.tab(k.lg).find(x => x.c === c),
    fr = friendlies(),
    n = Z.nextFor(c);
  mail({
    from: 'chair',
    t: first ? 'Welcome. Mind the chair.' : `Welcome to ${k.s}`,
    b: `${old && !old.care && first ? `${old.n} left on the ${ord(dom(G.day - 1))} by mutual consent. The consent was mostly ours. ` : ''}${G.chair.n} here. I made my money in ${G.chair.of} and I have never once looked back, except at the league table. You find us ${t?.p ? `${ord(pl)} with ${t.pts} point${t.pts === 1 ? '' : 's'} from ${t.p}` : 'about to start'}.\n\nWhat I want is simple. ${G.aim.long} I'd also like you to ${BR.list()
      .map(x => x.say.replace(/^./, c => c.toLowerCase()))
      .join(
        ', and to '
      )}.\n\nThere is ${money(k.bud)} to spend on players and ${money(Math.max(0, wageRoom()))} a week left for wages. You're on ${money(CA.con().w)} a week until ${CA.whenOf()}. The good parking space is mine.`,
    big: 1
  });
  if (first)
    mail({
      from: 'nish',
      t: "Hi, I'm in the dark room",
      b: `Three things and I'll let you go.\n\nTap the next match on your desk and I'll play it 400 times before you do. You get three “what ifs”.\n\nWhen it's over I play it again without you in it, so we both know if you helped. It all goes in a book. The laptop on your desk has it. I'm sorry in advance.\n\nThe whistle at the bottom moves the day on. Everybody's a bit scared of the whistle.`
    });
  if (first && G.past?.t) {
    mail({ from: 'pat', t: 'What they have done to us', b: G.past.t, big: 1 });
    delete G.past.t;
  }
  G.camp = fr ? G.day + 3 : 0;
  mail({ from: 'pat', t: 'Where we are, God help us', b: patOpens() });
  return n;
}
/* the summer: a few games that count for nothing, so nobody meets the season cold. Says how many */
const LAND = { us: 1, mx: 1, br: 1, ar: 1, co: 1, cl: 1, jp: 2, au: 2, sa: 2 };
export function friendlies() {
  const G = S.G,
    me = G.me,
    k = C(me);
  if (G.cp.FRI) {
    delete G.cp.FRI;
    Z.index();
    if (G.reh?.id === 'FRI') G.reh = null;
  }
  if (!k || Z.tab(k.lg).find(x => x.c === me)?.p) return 0;
  const n = Z.nextFor(me);
  if (!n) return 0;
  const sat = (d, s) => {
      while (dow(d) !== 6) d += s;
      return d;
    },
    z = sat(n.m[0] - 5, -1),
    a = Math.max(sat(G.day + 9, 1), z - 35);
  if (z < a) return 0;
  const w = Math.min(4, (z - a) / 7 + 1),
    ds = [...Array(w).keys()].map(i => (w < 2 ? z : a + 7 * Math.round(((z - a) / 7) * (i / (w - 1))))),
    /* down the road, over the sea, somebody famous, somebody like us */
    want = { 1: [3], 2: [0, 3], 3: [0, 2, 3], 4: [0, 1, 2, 3] }[w],
    near = c => (LAND[c.cc] || 0) === (LAND[k.cc] || 0),
    used = new Set([me]);
  G.cp.FRI = { id: 'FRI', name: 'Friendly', t: 'F', cc: k.cc, m: [], teams: [], y: seasonOf(G.day), v: 1 };
  want.forEach((q, j) => {
    const d = ds[j],
      ok = G.clubs.filter(
        c => !used.has(c.id) && c.lg !== 'OUT' && c.lg !== k.lg && G.sq[c.id].length > 15 && !Z.busy(c.id, d, 1)
      ),
      top = (f, s, m) =>
        ok
          .filter(f)
          .sort((x, y) => s(x) - s(y))
          .slice(0, m),
      gap = c => Math.abs(c.rep - k.rep);
    let l =
      q === 0
        ? top(
            c => c.cc === k.cc && c.rep < k.rep - 5,
            c => c.rep + hash(c.id, G.day + 1) * 22,
            6
          )
        : q === 1
          ? top(c => c.cc !== k.cc && near(c), gap, 14)
          : q === 2
            ? k.rep < 66 && Z.LADDER[k.cc]
              ? top(
                  c => c.cc === k.cc && c.rep > k.rep + 9,
                  c => Math.abs(c.rep - k.rep - 20),
                  8
                )
              : top(
                  c => c.cc !== k.cc && near(c) && c.rep > k.rep + 1,
                  c => Math.abs(c.rep - k.rep - 7),
                  12
                )
            : top(near, gap, 16);
    if (!l.length) l = top(near, gap, 10);
    if (!l.length) l = top(() => 1, gap, 10);
    if (!l.length) return;
    const o = pick(l).id;
    used.add(o);
    Z.add('FRI', q < 2 ? [d, o, me, -1, -1, 0] : [d, me, o, -1, -1, 0]);
  });
  return G.cp.FRI.m.length;
}
/* the first thing that counts */
export const opener = () => {
  const G = S.G;
  let b = null;
  for (const id in G.cp)
    if (G.cp[id].t !== 'F')
      for (const m of G.cp[id].m) if (m[3] < 0 && (m[1] === G.me || m[2] === G.me) && (!b || m[0] < b.m[0])) b = { id, m };
  return b;
};
export const summer = () => {
  const G = S.G;
  return G.me >= 0 && !!G.cp.FRI && !Z.tab(C(G.me).lg).find(x => x.c === G.me)?.p;
};
function camp() {
  mail({
    from: 'pat',
    t: 'Where are we going?',
    b: pick([
      "Pre-season. Every year we go somewhere, run up it, and come home. I've got three brochures and one of them is damp.",
      'We need to go away for a week or two before it starts. It brings them together. Last time it brought them together against me, but it still counts.',
      "The lads are asking about pre-season. I've told them it's a surprise. It is, because I haven't booked anything."
    ]),
    ch: [
      ['Up a mountain', 'They ran up it. Then somebody noticed another one behind it.', { tr: 3, coh: 5, mor: -5 }],
      ['Somewhere hot', 'They came back the colour of good furniture, and firm friends.', { coh: 11, mor: 4, cash: -9 }],
      [
        "Nowhere. We've got a field",
        'They ran round the field. The chair sent you a thank-you card.',
        { coh: 2, mor: -2, bd: 4, cash: 2 }
      ]
    ],
    big: 1
  });
}
function leave(how) {
  const G = S.G,
    c = G.my.clubs.at(-1);
  /* whatever you promised them, somebody else will have to say it again */
  G.vow = {};
  G.say = null;
  for (const m of G.inbox)
    if (!m.done && m.ch) {
      m.done = 1;
      m.read = 1;
      m.said = ['', "Somebody else's problem now."];
    }
  if (c && !c.to) {
    c.to = G.day;
    c.how = how;
  }
  turnOver();
  const k = C(G.me);
  k.tac = null;
  k.xi = null;
  W.newManager(k);
  G.xi = null;
  G.sub = null;
  G.unreg = [];
  /* nobody else wants to go to a friendly */
  if (G.cp.FRI) {
    delete G.cp.FRI;
    Z.index();
  }
}
export const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'),
  WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
function patOpens() {
  const G = S.G,
    P = G.P,
    s = [...G.sq[G.me]].sort((a, b) => P.ab[b] - P.ab[a]),
    inj = s.filter(i => P.inj[i] > G.day),
    out = s.filter(i => yrsLeft(i) < 0.6 && P.par[i] < 0),
    old = s.filter(i => age(i) > 32);
  const n = Z.nextFor(G.me);
  return `Best player we've got is ${name(s[0])}. If anything happens to him I'm going to live with my sister.\n\n${inj.length ? `${inj.slice(0, 3).map(last).join(', ')}${inj.length > 3 ? ` and ${WORD[Math.min(12, inj.length - 3)]} more` : ''} can't play. Anneke has a chart.` : 'Nobody is injured. I have touched every piece of wood in the building.'} ${out.length ? `${WORD[Math.min(12, out.length)].replace(/^./, x => x.toUpperCase())} ${out.length > 1 ? 'contracts run' : 'contract runs'} out in the summer, starting with ${name(out[0])}.` : ''} ${old.length > 4 ? 'The dressing room has more knee supports than knees.' : ''}\n\nI've put a side out in a ${SHAPES[G.tac.sh].n}. It's on the chalkboard if you want to ruin it.${n ? comes(n) : ''}`;
}

function comes(n) {
  const G = S.G,
    ha = m => `${m[1] === G.me ? 'home to' : 'away at'} ${C(m[1] === G.me ? m[2] : m[1]).s}`;
  if (G.cp[n.id].t !== 'F') return ` ${Cap(ha(n.m))} is next.`;
  const k = G.cp.FRI.m.length,
    o = opener();
  return `\n\nI've rung round and got us ${k > 1 ? `${WORD[k]} friendlies` : 'a friendly'}. ${k > 1 ? 'The first is' : "It's"} ${ha(n.m)}, ${fmt(n.m[0])}. It counts for nothing, so we'll probably be brilliant.${o ? ` The season starts on ${fmtL(o.m[0])}, ${ha(o.m)}.` : ''}`;
}
// ---------- what they want from you
export function aim() {
  const G = S.G,
    k = C(G.me),
    q = G.cp[k.lg],
    X = Z.LGX[k.lg] || {},
    n = q.teams.length,
    t = Z.tab(k.lg),
    me = t.find(x => x.c === G.me),
    pl = Z.place(G.me),
    left = 1 - me.p / Math.max(1, me.p + q.m.filter(m => m[3] < 0 && (m[1] === G.me || m[2] === G.me)).length);
  let w = k.exp;
  if (me.p > 5) {
    const slack = Math.max(1, Math.round((pl - k.exp) * (1 - left * 0.62)));
    w = pl > k.exp ? k.exp + slack : Math.round(k.exp * 0.42 + pl * 0.58);
  }
  w = clamp(w, 1, n - (X.d || 0));
  const eu = X.ucl || 0,
    eu2 = eu + (X.uel || 0) + (X.uecl || 0),
    /* somebody's reserves can't go anywhere */
    stay = Z.reserves(G.me),
    up = stay ? 0 : X.u || 0,
    po = stay ? 0 : X.po?.[1] || 0,
    l = q.name;
  let s,
    long,
    half = 0;
  if (w <= 1) {
    s = 'Win the league';
    long = `Win ${art(l)}. I've cleared a shelf.`;
  } else if (eu && w <= eu) {
    w = eu;
    s = 'Reach the Champions League';
    long = `Finish in the top ${WORD[eu]} and get us into the Champions League. I've already told people we will.`;
  } else if (eu2 && w <= eu2) {
    w = eu2;
    s = 'Qualify for Europe';
    long = `Top ${WORD[eu2]} and a passport stamp. Europe, any of them, even the small one.`;
  } else if (X.ko && w <= X.ko[0]) {
    w = X.ko[0];
    half = q.halves ? w / 2 : 0;
    s = 'Make the play-offs';
    long = `Top ${WORD[half || w] || half || w}${half ? ' in our half of the country' : ''}, and into the play-offs. After that it's a lottery. I once won a lottery.`;
  } else if (up && w <= up) {
    w = up;
    s = 'Go up';
    long = `Promotion. Automatic. My heart won't stand the play-offs.`;
  } else if (po && w <= po) {
    w = po;
    s = 'Make the play-offs';
    long = `Top ${WORD[po] || po}, then we'll see. I'm told the play-offs are fun if you're not in them.`;
  } else if (X.d && w >= n - X.d - 3) {
    w = n - X.d;
    s = 'Stay up';
    long = `Stay up. I don't mind how. ${ord(w)} is a beautiful number.`;
  } else if (!X.d && w >= n - 1) {
    w = n - 1;
    s = "Don't finish bottom";
    long = "Don't finish bottom. I don't ask for much. I've told my mother we won't finish bottom.";
  } else if (w <= n / 2) {
    s = `Finish in the top ${w}`;
    long = `Top ${WORD[w] || w}. Respectable, and nobody has to cry on television.`;
  } else {
    s = `Finish ${ord(w)} or better`;
    long = `${ord(w)} or better. Mid-table, a dull April. I dream about a dull April.`;
  }
  G.aim = { n: w, s, long, y: seasonOf(G.day), lg: k.lg, half };
}
/* did we do what he asked? Half of America only counts its own half */
export const met = t => {
  const G = S.G,
    H = G.aim.half && G.lg[G.aim.lg]?.halves?.find(h => h.includes(G.me));
  return H ? t.filter(c => H.includes(c)).indexOf(G.me) < G.aim.half : t.indexOf(G.me) < G.aim.n;
};
export const art = l => (/^(La Liga|League|Ligue|LaLiga|Liga|Serie|MLS|Süper|Ekstra|Allsv|Elite|Super)/.test(l) ? l : 'the ' + l);
/* where somebody stands, if anybody has stood anywhere yet */
export const stands = c => {
  const l = L(C(c).lg),
    q = S.G.cp[l?.id];
  return q && Z.tab(l.id).find(x => x.c === c)?.p ? `${ord(Z.place(c))} in ${art(l.name)}` : l?.name || '';
};
export const mood = v =>
  v < 12
    ? 'Reaching for the phone'
    : v < 25
      ? 'Very worried'
      : v < 40
        ? 'Restless'
        : v < 56
          ? 'Watching closely'
          : v < 70
            ? 'Content'
            : v < 85
              ? 'Delighted'
              : 'Naming a stand after you';
export const fans = v =>
  v < 15
    ? 'There are bedsheets with your name on'
    : v < 32
      ? 'Booing the team bus'
      : v < 48
        ? 'Muttering'
        : v < 62
          ? 'With you, just'
          : v < 78
            ? 'Singing your name'
            : 'Getting it tattooed';

// ---------- picking the side
export function auto() {
  const G = S.G;
  G.pat = 1;
  /* a word about one place in one shape doesn't mean anything in another */
  if (G.say && G.say.sh !== G.tac.sh) G.say = null;
  G.xi = pickXI(G.me, G.tac.sh, SD.opts());
  G.sub = bench(G.me, G.xi, BENCH());
  link();
}
export function link() {
  C(S.G.me).xi = S.G.xi;
}
/* fill the holes left by injury, suspension or the transfer window, and say who's changed */
export function mend() {
  const G = S.G,
    P = G.P,
    sl = SHAPES[G.tac.sh].s,
    ch = [];
  for (let k = 0; k < 11; k++) {
    const i = G.xi[k];
    if (i >= 0 && P.club[i] === G.me && fitNow(i)) continue;
    const used = new Set(G.xi);
    let b = -1,
      bv = -1;
    for (const j of G.sq[G.me])
      if (!used.has(j) && fitNow(j)) {
        const u = suits(j, sl[k].p),
          v = 99 + eff(j, sl[k].p) - (easing(j) ? 6 : 0) - (u < 0.9 ? 3 + (0.9 - u) * 45 : 0);
        if (v > bv) {
          bv = v;
          b = j;
        }
      }
    G.xi[k] = b;
    ch.push([i, b]);
  }
  walking(G.me, G.xi);
  const on = new Set(G.xi);
  G.sub = G.sub.filter(i => !on.has(i) && P.club[i] === G.me && fitNow(i));
  for (const i of bench(G.me, G.xi, BENCH())) if (G.sub.length < BENCH() && !G.sub.includes(i)) G.sub.push(i);
  link();
  return ch;
}
export function setShape(f) {
  const G = S.G,
    old = [...G.xi];
  G.tac = { ...G.tac, sh: f, move: {}, arrow: {}, ro: {}, ins: {}, out: null };
  const sl = SHAPES[f].s,
    left = old.filter(i => i >= 0),
    xi = new Array(11).fill(-1);
  xi[0] = old[0];
  const pool = left.filter(i => i !== old[0]);
  const ord_ = [...Array(10).keys()].map(k => k + 1);
  for (const k of ord_) {
    let b = -1,
      bv = -1;
    for (const i of pool) {
      const v = eff(i, sl[k].p) - Math.max(...ord_.filter(j => j !== k && xi[j] < 0).map(j => eff(i, sl[j].p)), 0) * 0.55;
      if (v > bv) {
        bv = v;
        b = i;
      }
    }
    xi[k] = b;
    pool.splice(pool.indexOf(b), 1);
  }
  G.xi = xi;
  G.coh[f] ??= 25;
  link();
}
export const coh = () => Math.round(S.G.coh[S.G.tac.sh] ?? 25);

// ---------- paper on the desk
export function mail(x) {
  const G = S.G;
  x.t = Cap(x.t);
  /* D.C. brings its own full stop */
  x.b = Cap(x.b).replace(/([^.])\.\.(?!\.)/g, '$1.');
  x.id = G.mid++;
  x.d = G.day;
  x.read = 0;
  G.inbox.unshift(x);
  /* the oldest go in the bin first, but never one that's still waiting for an answer */
  while (G.inbox.length > 150) {
    let k = G.inbox.length - 1;
    while (k > 40 && ((G.inbox[k].ch && !G.inbox[k].done) || G.inbox[k].pin)) k--;
    G.inbox.splice(k, 1);
  }
  return x;
}
/* when does it stop being a question? */
export const dueBy = m => {
    if (!m.ch || m.done) return null;
    if (m.bid != null) {
      const b = S.G.bids.find(b => b.id === m.bid);
      return b && b.st === 0 ? b.d + 6 : null;
    }
    /* she wants it for the morning of the match. After that it's history */
    return m.big ? null : Math.min(m.kick ?? 1e9, m.d + 9);
  },
  /* somebody's still standing there: the ones that matter, once each, and anything that runs out tomorrow */
  waiting = () => {
    const G = S.G;
    if (G.me < 0) return [];
    return G.inbox.filter(m => {
      if (!m.ch || m.done) return false;
      const by = dueBy(m),
        soon = by != null && by - G.day <= 1;
      /* the small ones can run out by themselves. You said you didn't want to be asked */
      return soon ? m.put !== 2 && TR.stops(m) : m.put == null && (m.big || m.bid != null || (m.ask && TR.stops(m)));
    });
  },
  /* “later” */
  putOff = () => {
    for (const m of waiting()) {
      const by = dueBy(m);
      m.put = by != null && by - S.G.day <= 1 ? 2 : 1;
    }
  };
export const unread = () => S.G.inbox.filter(m => !m.arc && (!m.read || (m.ch && !m.done))),
  item = id => S.G.inbox.find(m => m.id === id);
export function answer(m, k) {
  const G = S.G,
    c = m.ch[k];
  if (!c || m.done) return '';
  m.done = 1;
  m.read = 1;
  let r = c[1] || '';
  const f = c[2] || {};
  r = Cap(fx(f, m) || r);
  m.said = [c[0], r];
  m.sd = G.day;
  if (m.from === 'pike' && !m.ru && !m.pull) AU.pressed(m, k);
  if (m.from === 'pike') PP.quoted(m, k);
  /* they hadn't finished */
  if (G.next2) {
    m.nx = mail({ ...G.next2, pv: m.id }).id;
    delete G.next2;
  }
  return r;
}
/* what choices do */
export function fx(f, m) {
  const G = S.G,
    P = G.P,
    all = G.me >= 0 ? G.sq[G.me] : [];
  if (f.mor) for (const i of all) P.mor[i] = clamp(P.mor[i] + f.mor, 8, 98);
  if (f.him && m?.i != null)
    P.mor[m.i] = clamp(P.mor[m.i] + Math.round(f.him * (f.mem === 'promise' && fibs() ? 0.35 : 1)), 5, 99);
  if (f.bd) W.board(f.bd);
  if (f.fan) G.fan = clamp(G.fan + f.fan, 2, 99);
  if (f.fit) for (const i of all) P.fit[i] = clamp(P.fit[i] + f.fit, 30, 100);
  if (f.cash) C(G.me).bank += f.cash * scale();
  if (f.bud) C(G.me).bud = Math.max(0, C(G.me).bud + f.bud * scale());
  if (f.coh) G.coh[G.tac.sh] = clamp((G.coh[G.tac.sh] ?? 25) + f.coh, 0, 100);
  if (f.yo) C(G.me).yo = clamp(C(G.me).yo + f.yo, 5, 99);
  if (f.tr) C(G.me).tr = clamp(C(G.me).tr + f.tr, 5, 99);
  if (f.mem && m?.i != null) {
    remember(m.i, f.mem);
    if (f.mem === 'promise') VW.make(m.i);
  }
  if (f.rep) G.my.rep = clamp(G.my.rep + f.rep, 20, 95);
  if (f.boost) G.lift = (G.lift || 0) + f.boost;
  if (f.roll) {
    const [p, a, b] = f.roll,
      w = chance(p) ? a : b;
    fx(w[1] || {}, m);
    return w[0];
  }
  RM.fx(f, m);
  if (f.a) AU.feel(f.a);
  if (f.do)
    return (DO[f.do] || RM.DO[f.do] || WD.DO[f.do] || BR.DO[f.do] || CA.DO[f.do] || AU.DO[f.do] || TL.DO[f.do])(m, f) || '';
}
/* how many people have you got who are allowed to use their hands? */
function gloves() {
  const G = S.G,
    n = G.sq[G.me].filter(i => G.P.p1[i] === 0).length;
  if (n > 1) return;
  if (!n) {
    const i = W.gloveBoy(G.me);
    G.glv = G.day;
    return mail({
      from: 'pat',
      t: 'We had no goalkeeper',
      b: `I counted this morning, twice. None. I've been over to the academy and come back with ${name(i)}. He's ${Math.floor(age(i))}, he's got enormous hands, and he thinks it's a trial.`,
      i,
      big: 1
    });
  }
  if (G.day - (G.glv ?? -999) < 75) return;
  G.glv = G.day;
  mail({
    from: 'pat',
    t: 'One goalkeeper',
    b: "We've got one. If he sneezes, it's me, and I've got a hip. There's a lad in the academy who catches things.",
    ch: [
      ['Bring him up', 'Sheila finds him some gloves. They were a present for somebody else.', { do: 'glove' }],
      ['One is plenty', 'Pat goes away to do some stretching.', {}]
    ]
  });
}
const scale = () => Math.max(400, Math.round(8e4 * era('fee') * Math.exp((C(S.G.me).rep - 82) * 0.11)));
export const remember = (i, w, x) => {
  const G = S.G;
  (G.mem[i] ||= []).push([w, G.day, G.me, x]);
  if (G.mem[i].length > 8) G.mem[i].shift();
  DY.heard(i, w, x);
};
/* the ones you didn't keep, in the last year */
const fibs = () => (S.G.my.fibs || []).filter(d => S.G.day - d < 365).length;
/* you said, and you didn't. He tells the others, and they were all promised something once */
function broken(i) {
  const G = S.G,
    P = G.P;
  (G.my.fibs ||= []).push(G.day);
  P.mor[i] = clamp(P.mor[i] - 24, 5, 99);
  remember(i, 'broke');
  RM.bump(i, -24, 'vow-');
  for (const j of G.sq[G.me])
    if (j !== i) {
      P.mor[j] = clamp(P.mor[j] - 2, 5, 99);
      RM.bump(j, -1.6);
    }
  for (const j of RM.friends(i)) RM.bump(j, -3, 'mate');
}
const DO = {
  glove: () => `Sheila finds him some gloves. They were a present for somebody else. He's called ${name(W.gloveBoy(S.G.me))}.`
};
DO.laptop = () => {
  const G = S.G;
  G.nish = Math.min(3, (G.nish || 0) + 1);
};
DO.bump = m => {
  const P = S.G.P,
    i = m.i;
  P.pot[i] = Math.min(960, P.pot[i] + ri(4, 18));
  P.ab[i] = Math.min(P.pot[i], P.ab[i] + ri(3, 9));
};
DO.bevboy = () => {
  const G = S.G,
    r = find(G.xi.findIndex(i => i < 0) >= 0 ? 5 : null) || G.finds || [],
    i = (G.finds || r)[0];
  if (i == null) return "“Oh,” says Bev. “He's signed for somebody else, dear. He's sent a card.”";
  G.sc[i] = 2;
  if (!G.short.includes(i)) G.short.unshift(i);
  return `It\'s ${name(i)}. She\'s sent a report in green ink, with a gold star on it. He\'s on your list.`;
};

// ---------- one press of the whistle
export const fixture = () => {
  const n = Z.nextFor(S.G.me);
  return n;
};
export const matchToday = () => {
  const G = S.G;
  if (G.me < 0) return null;
  for (const [id, k] of Z.matchesOn(G.day)) {
    const m = G.cp[id].m[k];
    if (m[3] < 0 && (m[1] === G.me || m[2] === G.me)) return { id, k, m };
  }
  return null;
};
export const deadlineDay = () => {
  const d = S.G.day;
  return W.windowOpen(d) && !W.windowOpen(d + 1);
};
export const HOURS = [9, 12, 15, 18, 21, 23];
/* on deadline day the phones go first; if there's a match that night it kicks off after six */
export const hoursLeft = () => S.G.me >= 0 && deadlineDay() && (S.G.hour || 0) < (matchToday() ? 3 : HOURS.length - 1);
export function next() {
  const G = S.G;
  const fx_ = matchToday();
  if (hoursLeft()) {
    G.hour = (G.hour || 0) + 1;
    hourly();
    return { k: 'hour', h: HOURS[G.hour] };
  }
  if (fx_) return { k: 'match', fx: fx_ };
  let n = 0;
  const seen = G.inbox[0]?.id ?? -1;
  for (;;) {
    endDay();
    n++;
    if (G.over) return { k: 'over' };
    if (matchToday() && !hoursLeft()) return { k: 'morning', n };
    if (G.inbox.some(m => m.id > seen && TR.stops(m))) return { k: 'mail', n };
    /* something on the desk runs out tomorrow */
    if (waiting().length) return { k: 'mail', n };
    if (deadlineDay() && G.me >= 0) return { k: 'deadline', n };
    if (n >= (G.me < 0 ? 5 : 7)) return { k: 'days', n };
  }
}
export function endDay() {
  const G = S.G;
  G.hour = undefined;
  G.today = [];
  W.playDay(true);
  wrap();
  /* contracts run out at midnight, and somebody's name was on the team sheet */
  if (G.me >= 0 && G.xi && [...G.xi, ...(G.sub || [])].some(i => i >= 0 && G.P.club[i] !== G.me)) mend();
}
/* after your match, or a day without one */
export function wrap() {
  const G = S.G,
    nd = G.day + 1;
  /* the night before contracts run out and everybody goes home, Nish prints the season */
  if (G.me >= 0) {
    const s = L(C(G.me).lg)?.cal === 'S' && !Z.turns(C(G.me).lg);
    if (s ? month(nd) === 12 && dom(nd) === 27 : month(nd) === 6 && dom(nd) === 30) printed();
  }
  W.night();
  const fresh = G.today.some(x => x.k === 'newseason');
  if (G.me >= 0) {
    PS.daily();
    WD.brew().forEach(mail);
    things();
    VW.daily();
    daily();
  } else idle();
  G.lift = clamp((G.lift || 0) * 0.97, -0.12, 0.12);
  if (fresh) turn();
}
function printed() {
  BR.judge();
  RC.season();
  DY.season();
  const G = S.G,
    r = compose(met);
  if (!r) return;
  r.id = G.mid++;
  (G.my.yrs ||= []).push(r);
  if (G.my.yrs.length > 40) G.my.yrs.shift();
  const d = r.mpl - r.pl;
  mail({
    from: 'nish',
    t: 'The season, with hindsight',
    b: `I've played the whole season again. All of it, two thousand times. The printer has asked for some time off.\n\n${C(r.c).s} finished ${ord(r.pl)}. On average, the laptops had us ${ord(Math.round(r.mpl))}. ${d > 0.8 ? "So either you're good or they need a service." : d < -0.8 ? "I've turned the screens round so you don't have to look at them." : "So that's that, really. I could have stayed at home."}`,
    big: 1,
    go: 'year',
    yr: r.id
  });
}
/* anything the last hour has answered. Called the moment something happens, so nobody asks you about it afterwards */
export const tidy = () => {
  for (const m of ST_.tidy(ctx)) if (m.from === 'pike' && m.kick != null) AU.ducked();
};
/* you've just played */
export function wrapMatch() {
  const G = S.G;
  const c = G.my.clubs.at(-1),
    fr = G.cp.FRI?.m.some(m => m[0] === G.day && m[3] >= 0),
    r = fr ? null : Z.runOf(G.me, 1)[0];
  if (r) {
    const w = Z.resOf(r[0], G.me);
    c.p++;
    G.mon ||= { p: 0, pts: 0 };
    if (r[1] === C(G.me).lg) {
      G.mon.p++;
      G.mon.pts += w === 'W' ? 3 : w === 'D' ? 1 : 0;
    }
    if (w === 'W') c.w++;
    else if (w === 'D') c.d++;
    const [, h_, w_, a_, b_] = r[0],
      us = h_ === G.me,
      q_ = G.cp[r[1]],
      g_ = us ? [a_, b_] : [b_, a_],
      l_ = G.led?.m?.at(-1),
      late = l_?.d === G.day && Math.abs(g_[0] - g_[1]) < 2 && (l_.gs || []).some(x => x[0] >= 87);
    const xi_ = G.room?.h?.[0]?.d === G.day ? G.room.h[0].s : G.xi,
      ko_ = q_.t !== 'L' && !(q_.t === 'E' && r[0][5] < 50),
      n_ = RC.best().length;
    CA.played(g_[0], g_[1], xi_);
    RC.played(us ? w_ : h_, g_[0], g_[1], {
      home: us,
      ko: ko_,
      last: ko_ && q_.rd?.at(-1)?.ties.length === 1,
      xi: xi_,
      id: r[1]
    });
    if (n_ > 4 && RC.best()[0]?.[0] === G.day && G.front?.d === G.day) RC.clip(G.front.h, G.front.p, 2);
    const how_ = { ko: ko_, late, red: l_?.d === G.day ? l_.rd || 0 : 0, big: ko_ && q_.rd?.at(-1)?.ties.length <= 2 ? 1 : 0 };
    RV.after(us ? w_ : h_, g_[0], g_[1], how_).forEach(mail);
    PP.played(us ? w_ : h_, g_[0], g_[1], how_).forEach(mail);
    PP.team(xi_);
    G.my.rep = clamp(G.my.rep + (w === 'W' ? 0.22 : w === 'L' ? -0.14 : 0), 20, 96);
  }
  /* whatever you told Pat, you told him about that one */
  if (!fr) G.say = null;
  DR.played();
  for (const k in G.coh) if (+k !== G.tac.sh) G.coh[k] = Math.max(15, G.coh[k] - 1);
  G.today = [];
  W.playDay(true);
  poach();
  wrap();
  tidy();
}
/* letters that turned up while nobody was at the desk */
function doormat() {
  const l = S.G.post || [];
  S.G.post = [];
  l.forEach(mail);
}
function things() {
  const G = S.G,
    P = G.P;
  doormat();
  const off = G.today.filter(x => x.k === 'left').map(x => x.i);
  if (off.length > 1)
    mail({
      from: 'pat',
      t: `${Cap(WORD[Math.min(12, off.length)])} of them have gone`,
      b: `Contracts ran out at midnight, and so did ${off.slice(0, -1).map(name).join(', ')} and ${name(off.at(-1))}. No fees. They shook hands with everybody on the way out, including the vending machine. It's very quiet in here. You can hear the pegs.`,
      ids: off.slice(0, 4),
      big: 1
    });
  for (const x of G.today) {
    if (x.k === 'left') DY.log(x.i, 'free');
    /* a hundred matches deserves better than a joke about a vending machine. Sheila writes that one */
    if (x.k === 'left' && (off.length > 1 || DY.tally(x.i)[0] >= 100)) continue;
    if (x.k === 'back') {
      if (P.ab[x.i] / 10 > W.levelOf(G.me) - 3)
        mail({
          from: 'anneke',
          t: `${last(x.i)} is back`,
          b: fresh([
            `${name(x.i)} can train again. He's at about seventy per cent and one hundred per cent of the talking.`,
            `${name(x.i)} is out on the grass this morning. Easy with him. He'll tell you he's fine, and he's told me he's fine since the ambulance.`,
            `You can have ${name(x.i)} back. I'd give him a week of cones before anybody kicks him.`,
            `${name(x.i)} has passed everything I've got. The legs take longer than the paperwork, so not the whole ninety, please.`,
            `${name(x.i)} ran, turned, stopped and asked what was for lunch. That's a full recovery, in that order. He's short of a match or two.`,
            `I've signed ${name(x.i)} off. He's kept the crutches. He says they're good for getting a seat.`,
            `${name(x.i)} trained with the others and nobody had to carry him in. He'll be stiff on Thursday, and he'll say it's the bed.`,
            `${name(x.i)} is finished with me. I'll miss the quiet. Bring him on late, if you can, before you start him.`,
            `That's ${name(x.i)} done. He's about three-quarters of the player on his poster, and the rest is a fortnight away.`,
            `${name(x.i)} can join in. I've taken the tape off and he's asked for it back, for the look of it.`
          ]),
          i: x.i
        });
    } else if (x.k === 'pulled') {
      const n = P.inj[x.i] - G.day,
        w =
          n < 6
            ? 'a few days'
            : n < 12
              ? 'a week or so'
              : n < 18
                ? 'a fortnight'
                : n < 60
                  ? `about ${WORD[Math.min(12, Math.round(n / 7))]} weeks`
                  : `${WORD[Math.min(12, Math.round(n / 30))]} months`;
      if (P.ab[x.i] / 10 > W.levelOf(G.me) - 4 && n > 5 && n < 106)
        mail({
          from: 'anneke',
          t: `${last(x.i)} is out`,
          b: fresh([
            `${name(x.i)}: ${HURT[P.why[x.i]][0]}, in training. ${Cap(w)}. Nobody was near him. Nobody ever is.`,
            `${name(x.i)} has ${HURT[P.why[x.i]][0]}. ${Cap(w)}. He says he felt it go. I said yes, that's how it works.`,
            `It's ${name(x.i)}, and it's ${HURT[P.why[x.i]][0]}. I'm saying ${w}. He's saying Saturday. It's ${w}.`,
            `${HURT[P.why[x.i]][0].replace(/^an? /, '').replace(/^./, c => c.toUpperCase())} for ${name(x.i)}. ${Cap(w)}, and then a week of you asking me every morning.`
          ]),
          i: x.i
        });
    } else if (x.k === 'bid') bidMail(x.b);
    else if (x.k === 'post') mail(x.m);
    else if (x.k === 'left')
      mail({
        from: 'pat',
        t: `${last(x.i)} has gone`,
        b: `${name(x.i)}'s contract ran out and so did he. No fee. He shook hands with everybody on the way out, including the vending machine.`,
        i: x.i,
        big: 1
      });
    else if (x.k === 'retire')
      mail({
        from: 'pat',
        t: `${x.n} retires`,
        b: `${x.n} has called it a day. The lads did a guard of honour in the car park and somebody's alarm went off.`,
        big: 1
      });
    else if (x.k === 'intake') {
      const y = G.sq[G.me].filter(i => P.since[i] === G.day && P.flag[i] & F.YOUTH).sort((a, b) => P.pot[b] - P.pot[a]);
      KD.intake(y);
      for (const i of y) DY.log(i, 'up');
      if (y.length)
        mail({
          from: 'pat',
          t: 'The new kids are here',
          b: `${WORD[y.length].replace(/^./, c => c.toUpperCase())} lads up from the academy today. ${name(y[0])} is the one they whisper about. ${P.pot[y[0]] / 10 > W.levelOf(G.me) ? "I watched him for ten minutes and I've got nothing to complain about. I don't like it." : "He's tidy. We've all been tidy."} ${y.length > 1 ? `${last(y.at(-1))} has a lovely singing voice.` : ''}`,
          ids: y,
          big: 1
        });
    } else if (x.k === 'filled')
      mail({
        from: 'pat',
        t: 'I have signed some lads',
        b: `We hadn't enough people to play football, so I've been to the park. They're on short contracts and one of them is a postman. Lovely left foot. First post is six o'clock, so he's keen.`,
        big: 1
      });
    else if (x.k === 'newseason') season_();
  }
}
/* the running of a football club */
function daily() {
  const G = S.G,
    P = G.P,
    d = G.day,
    k = C(G.me);
  for (const t of G.scout) if (t.by <= d) report(t);
  G.scout = G.scout.filter(t => t.by > d);
  DL.daily();
  if (G.lost?.length) {
    for (const i of G.lost) RM.gone(i);
    delete G.lost;
    mend();
    W.wipe();
  }
  MT.daily().forEach(mail);
  ND.daily().forEach(mail);
  gloves();
  TL.daily().forEach(mail);
  PP.daily().forEach(mail);
  SC.daily().forEach(mail);
  doormat();
  window_();
  /* he's gone somewhere else, so that conversation's over */
  G.offers = G.offers.filter(o => o.c == null || P.club[o.i] === o.c);
  G.offers = G.offers.filter(o => !o.snap || o.snap === d);
  for (const o of [...G.offers]) if (o.by <= d) reply(o);
  WD.rivals().forEach(mail);
  for (const b of G.bids)
    if (b.st === 0 && d - b.d > 6) {
      const m = G.inbox.find(m => m.bid === b.id && !m.done);
      /* a clause doesn't need you to answer the letter */
      if (b.rel && G.P.club[b.i] === G.me) {
        const s = DO.sell({ bid: b.id });
        if (m) {
          m.done = 1;
          m.read = 1;
          m.said = ['', `They'd paid the clause, so they didn't need you to reply. ${s}`];
        }
        continue;
      }
      b.st = -1;
      if (m) {
        m.done = 1;
        m.read = 1;
        m.said = ['', `${C(b.c).s} got bored of waiting and took their money home.`];
      }
    }
  for (const m of G.inbox)
    if (m.ch && !m.done && m.bid == null && !m.big && d - m.d > 9) {
      m.done = 1;
      m.read = 1;
      m.said = [
        '',
        pick([
          'You left it too long. It sorted itself out.',
          'Nobody waited for an answer. Pat dealt with it, badly.',
          "It's out of date now. So was the biscuit it was under."
        ])
      ];
      if (m.from === 'pike') AU.ducked();
    }
  if (G.pat && matchToday()) auto();
  if (G.camp && d >= G.camp) {
    G.camp = 0;
    camp();
  }
  if (dom(d) === 1 && [3, 5].includes(month(d))) {
    const o = own()
      .filter(i => yrsLeft(i) < 0.5)
      .sort((a, b) => P.ab[b] - P.ab[a]);
    if (o.length)
      mail({
        from: 'pat',
        t: month(d) === 5 ? 'Last call on contracts' : 'Contracts',
        b: `${o.length === 1 ? 'One player is' : `${(WORD[Math.min(12, o.length)] || '').replace(/^./, x => x.toUpperCase())} players are`} out of contract on 30 June: ${o.slice(0, 6).map(last).join(', ')}${o.length > 6 ? ' and others' : ''}. If we don't talk to them, somebody else will, and they'll use a nicer pen.`,
        big: 1,
        go: 'contracts'
      });
  }
  RM.daily();
  /* a day on the grass, unless there's a match. The morning after one is mostly baths */
  if (!matchToday()) {
    const w = DR.morning(Z.runOf(G.me, 1)[0]?.[0][0] === d - 1 ? 0.4 : 1);
    if (w === 'five' || w === 'bond') {
      RM.fx({ sup: 0.22 });
      if (d % 2) for (const i of G.sq[G.me]) if (P.mor[i] < 78) P.mor[i]++;
    }
  }
  tidy();
  if (dow(d) === 1) {
    TR.monday();
    RM.weekly();
    CA.weekly();
    SC.weekly();
    const pl = !G.inbox.some(m => m.ch && !m.done) && chance(0.3) && AU.pull();
    if (pl) mail(pl);
    find();
  }
  /* the ones you can keep, if you want them */
  if (dom(d) === 1 && month(d) === 6)
    for (const i of G.sq[G.me]) {
      const x = DL.loan(i);
      if (x?.opt !== 'opt' || x.at !== G.me) continue;
      mail({
        from: 'nish',
        t: `Do we keep ${last(i)}?`,
        b: `${name(i)} goes back to ${C(x.own).s} on the 30th unless we buy him. We agreed ${money(x.f)}, half in July and half next summer, out of the budgets for each. He's played ${P.capps[i] - x.a0} times for us${P.st[i] ? ` and averaged ${avgRat(i).toFixed(1)}` : ''}. I make him worth ${money(value(i))} now.`,
        i,
        big: 1,
        ch: [
          [`Buy him for ${money(x.f)}`, '', { do: 'keepim' }],
          ['Send him back', "He'll go on the 30th. Pat has started calling him “the visitor”.", { him: -4 }]
        ]
      });
    }
  const nw = OW.daily();
  if (nw) {
    BR.set();
    nw.b += `\n\nThis season I'd like ${BR.list().length > 1 ? 'two things' : 'one thing'}, besides the obvious: ${BR.list()
      .map(x => x.say.replace(/^./, c => c.toLowerCase()))
      .join(', and ')}.`;
    mail(nw);
  }
  const up = !G.inbox.some(m => m.ch && !m.done) && BR.called();
  if (up) mail(up);
  if (dom(d) === 1) {
    BR.monthly();
    CA.month_();
    AU.monthly();
    KD.monthly().forEach(mail);
    const ql = [1, 4, 10].includes(month(d)) ? KD.quarterly() : month(d) === 6 ? KD.yearly() : null;
    if (ql) mail(ql);
    const rn = CA.renew();
    if (rn) mail(rn);
    OW.mine().forEach(mail);
    if (month(d) === 1) OW.payday().forEach(mail);
    review();
    RM.monthly();
    DR.month();
    DY.monthly();
    const so = PP.monthly();
    if (so) mail(so);
    const pc = month(d) !== 7 && DL.postcards(lent());
    if (pc) mail(pc);
  }
  if (W.windowOpen() && chance(0.05)) {
    const b = W.borrow();
    if (b) {
      (G.asked ||= {})[b.i] = d;
      mail({
        from: C(b.c).n,
        t: `${C(b.c).s} want to borrow ${last(b.i)}`,
        b: pick([
          `They'd like ${name(b.i)} until the summer. They say he'd play every week, and that they have a very nice canteen. Pat says the canteen is a van.`,
          `${name(b.i)}, until the summer. They've watched him twice, once by accident. He'd play, and somebody else would do his washing.`,
          `They've asked for ${name(b.i)} until the summer. Frank knows the ground. He says it's a good place for a lad to learn about wind.`
        ]),
        i: b.i,
        c: b.c,
        ch: [
          ['Let him go and play', '', { do: 'lendhim' }],
          ['Keep him here', "He stays. He'd already looked up the buses.", { him: -4 }]
        ]
      });
    }
  }
  /* a day or two after a match, if he's been drawing circles round things */
  if (Z.runOf(G.me, 1)[0]?.[0][0] === d - 1) {
    const n = spot();
    if (n) mail(n);
  }
  if (d === G.lastS) return;
  const wait = G.inbox.some(m => m.ch && !m.done),
    nx = Z.nextFor(G.me);
  if (
    !wait &&
    nx &&
    nx.m[0] === d + 1 &&
    d - (G.askd ?? -99) > 5 &&
    G.cp[nx.id].t !== 'F' &&
    chance(Z.place(nx.m[1] === G.me ? nx.m[2] : nx.m[1]) < 4 || G.cp[nx.id].t !== 'L' ? 0.62 : 0.26)
  )
    press();
  else if (!wait && !matchToday()) {
    /* people with something to say come before people with something to tell you */
    if (!RM.knock() && chance(0.17)) story();
  }
  apps();
  if (CA.lapsed()) return expired();
  sack();
}
/* Deborah Pike catches you on the way to the car */
function press() {
  const G = S.G,
    q = pressQ(ctx(), (G.qs ||= []));
  G.askd = G.day;
  mail({
    from: 'pike',
    t: pick(['One question', 'Before you go', 'On the record?', 'Have you got a second?']),
    b: fill(q.q),
    kick: Z.nextFor(G.me)?.m[0],
    ch: q.ch.map(([l, r, x]) => [fill(l), fill(r), x])
  });
}
export function story() {
  const G = S.G,
    P = G.P;
  /* nobody tells you the same thing twice in a year, and the ones you've never heard come first */
  G.told ||= Object.fromEntries((G.used || []).map((x, k, a) => [x, G.day - 330 + Math.round((k / a.length) * 300)]));
  const c = ctx(),
    ok = STORY.filter(s => !(G.told[s.id] > G.day - 375) && (!s.if || s.if(c))),
    nw = ok.filter(s => G.told[s.id] == null);
  if (!ok.length) return false;
  const s = pick(nw.length && chance(0.85) ? nw : ok);
  G.told[s.id] = G.day;
  let i = null;
  if (s.who) {
    i = s.who(c);
    if (i == null) return false;
  }
  const f = t => fill(t, i);
  mail({
    from: s.from,
    t: f(s.t),
    b: f(s.b),
    ch: s.ch.map(([l, r, x]) => [
      f(l),
      f(r || ''),
      x && x.roll ? { ...x, roll: [x.roll[0], [f(x.roll[1][0]), x.roll[1][1]], [f(x.roll[2][0]), x.roll[2][1]]] } : x
    ]),
    i,
    sid: s.id,
    ...(s.id === 'bus' ? { kick: Z.nextFor(G.me)?.m[0] } : {})
  });
  return true;
}
export function ctx() {
  const G = S.G,
    P = G.P,
    s = G.sq[G.me].filter(i => P.par[i] < 0 || true),
    k = C(G.me),
    r = Z.runOf(G.me, 5).map(([m]) => Z.resOf(m, G.me));
  return {
    G,
    P,
    s,
    k,
    r,
    lv: W.levelOf(G.me),
    pl: Z.place(G.me),
    n: G.cp[k.lg].teams.length,
    w: dow(G.day),
    m: month(G.day),
    cold: [11, 12, 1, 2].includes(month(G.day)),
    rep: k.rep,
    fan: G.fan,
    bd: G.bd,
    any: f => {
      const a = s.filter(f || (() => 1));
      return a.length ? pick(a) : null;
    },
    xi: G.xi.filter(i => i >= 0),
    nx: Z.nextFor(G.me),
    win: windowOpen_()
  };
}
const windowOpen_ = () => W.windowOpen(S.G.day);
export function fill(t, i, o = {}) {
  const G = S.G,
    k = C(G.me),
    n = Z.nextFor(G.me);
  return t.replace(/\{(\w+)\}/g, (_, w) =>
    w === 'p'
      ? last(i)
      : w === 'pn'
        ? name(i)
        : w === 'club'
          ? k.s
          : w === 'ground'
            ? k.gr || 'the ground'
            : w === 'opp'
              ? n
                ? C(n.m[1] === G.me ? n.m[2] : n.m[1]).s
                : 'them'
              : w === 'chair'
                ? G.chair.n
                : w === 'of'
                  ? G.chair.of
                  : w === 'me'
                    ? G.my.n
                    : w === 'q'
                      ? last(pick(G.sq[G.me].filter(x => x !== i)))
                      : w === 'age'
                        ? Math.floor(age(i))
                        : w === 'pl'
                          ? ord(Z.place(G.me))
                          : (o[w] ?? '')
  );
}
DO.lendhim = m => {
  const G = S.G,
    P = G.P,
    i = m.i;
  if (P.club[i] !== G.me || P.par[i] >= 0) return "Too late. He's not yours to lend.";
  W.transfer(i, m.c, 0, P.wage[i], 1, ymd(seasonOf(G.day) + 1, 6, 30));
  DL.borrowed(i, G.me, m.c, { sh: [1, 0.5, 0.25][DL.queue(i, m.c)] });
  P.mor[i] = clamp(P.mor[i] + 8, 5, 99);
  RM.gone(i);
  mend();
  W.wipe();
  return `${last(i)} has gone to ${C(m.c).s} until the summer, with a packed lunch. Pat waved. Pat never waves.`;
};
DO.wants = m => {
  S.G.P.flag[m.i] |= F.WANTS;
  remember(m.i, 'cold');
};
export function review() {
  award();
  const G = S.G,
    k = C(G.me),
    pl = Z.place(G.me),
    t = Z.tab(k.lg).find(x => x.c === G.me);
  /* once a month they stop looking at the last result and look at the table */
  if (t.p > 4) {
    const v = G.aim.n - pl;
    W.board(clamp((clamp(58 + v * 4, 8, 92) - G.bd) * 0.3, -9, 10));
    G.fan = clamp(G.fan + (clamp(58 + v * 3, 12, 92) - G.fan) * 0.3, 3, 99);
  }
  if (k.bank < 0) {
    W.board(-3);
    mail({
      from: 'chair',
      t: 'About the overdraft',
      b: `We are ${money(-k.bank)} the wrong side of nothing. I have sold a boat. Please sell a footballer.`,
      big: 1
    });
  }
}
function sack() {
  const G = S.G;
  if (G.ult) {
    const r = BR.ultimate();
    if (!r) return;
    if (!r.ok) return sacked();
    if (!r.quiet) {
      G.bd = Math.max(G.bd, 40);
      G.warn = 0;
      if (G.my.kn) G.my.kn.war++;
      mail({
        from: 'chair',
        t: 'You did it',
        b: `${Cap(WORD[r.got] || String(r.got))} points. I've put the box back in the cupboard. I've left the lid off. We'll say no more about it, except that I will, at Christmas.`,
        big: 1
      });
    }
    return;
  }
  if (G.bd <= 24 && !G.warn) {
    G.warn = 1;
    mail({
      from: 'chair',
      t: 'The full backing of the board',
      b: `You have the full backing of the board.\n\nI looked up what usually happens after a chairman says that. I'm saying it anyway.`,
      big: 1
    });
  } else if (G.bd > 38) G.warn = 0;
  const wt = OW.boss().wait,
    bd = G.bd + AU.nerve();
  if (bd <= (wt < 0.9 ? 17 : wt > 1.1 ? 11 : 14) && G.my.clubs.at(-1).p >= 9) {
    const u = BR.warn();
    if (u) return mail(u);
    if (bd <= 8) sacked();
  }
}
export function sacked(q) {
  const G = S.G,
    k = C(G.me),
    c = G.my.clubs.at(-1);
  RC.clip(`${C(G.me).s} sack ${G.my.n}`, `${G.my.n} has left ${C(G.me).s} by mutual consent. The consent was mostly theirs.`, 2);
  G.my.sacks++;
  G.my.rep = clamp(G.my.rep - 5, 20, 95);
  const off = CA.payoff();
  leave('sacked');
  G.fired = { c: G.me, d: G.day, p: c.p, w: c.w, dr: c.d, by: G.chair.n, off };
  outside();
  mail({
    from: 'pat',
    t: 'Your things',
    b: `I've put your things in a box. It's mostly biscuits. The plant is staying, the plant's done nothing wrong.${off > 1000 ? ` They've paid you ${money(off)} to stop. I've been here nineteen years and nobody's ever offered me that.` : ''}\n\nRing me when you get something. You will get something. Statistically it has to be somebody.`,
    big: 1
  });
}
function outside() {
  const G = S.G;
  G.me = -1;
  G.over = 1;
  G.offers = [];
  G.bids = [];
  G.out = G.day;
  G.apps = [];
}
/* nobody pushed you. The date did */
function expired() {
  const G = S.G,
    c = G.my.clubs.at(-1);
  leave('expired');
  G.fired = { c: G.me, d: G.day, p: c.p, w: c.w, dr: c.d, by: G.chair.n, how: 'expired' };
  outside();
  mail({
    from: 'pat',
    t: 'It ran out',
    b: "Your contract, I mean. At midnight. There wasn't a row. Somebody turned the light off in your office and then came back to check nobody was in it. I've got your mug."
  });
}
/* that's it, then */
export function retire() {
  const G = S.G;
  G.my.bye = RC.obit();
  if (G.me >= 0) {
    leave('retired');
    G.me = -1;
  }
  G.over = 0;
  G.done = G.day;
}
/* or you did it yourself */
export function resign() {
  const G = S.G,
    c = G.my.clubs.at(-1),
    s = RM.support();
  G.my.rep = clamp(G.my.rep - 1.5, 20, 95);
  leave('resigned');
  G.fired = { c: G.me, d: G.day, p: c.p, w: c.w, dr: c.d, by: G.chair.n, how: 'resigned' };
  outside();
  mail({
    from: 'pat',
    t: 'You never said',
    b:
      s > 60
        ? "They've gone very quiet in there. Somebody's hung your coat back up. I haven't had the heart to tell him."
        : "I told them at ten o'clock. They carried on with the cones. I'll be honest with you, one of them whistled."
  });
}
/* letters you've sent, and what came back */
function apps() {
  const G = S.G;
  for (const a of [...(G.apps || [])]) {
    if (a.by > G.day || a.r) continue;
    const c = C(a.c),
      j = G.jobs.find(j => j.c === a.c);
    if (!j || a.c === G.me) {
      a.r = -1;
      continue;
    }
    if (a.p == null) {
      a.r = 1;
      if (chance(clamp(CA.chance_(a.c) * 1.4 + 0.12, 0.05, 0.98))) {
        j.by = Math.max(j.by, G.day + 14);
        mail(CA.interview(a.c));
      } else
        mail({
          from: c.n,
          t: `${c.s}: no thank you`,
          b: `${c.n} have read your letter and will keep it on file. The file is a bin. ${c.rep > G.my.rep + 5 ? 'They were hoping for somebody they had heard of.' : 'There were a lot of letters.'}`,
          big: 1
        });
      if (G.me >= 0 && chance(0.4)) {
        AU.move('own', -10, `He heard about ${c.s}`);
        W.board(-5);
        G.fan = clamp(G.fan - 6, 2, 99);
        mail({
          from: 'chair',
          t: 'I had a phone call',
          b: `From a man at ${c.s}, who wanted to know what you were like. I said I'd let him know when I found out.`
        });
      }
      continue;
    }
    a.r = chance(a.p) ? 1 : -1;
    const w = CA.pay(a.c);
    if (a.r > 0)
      mail({
        from: c.n,
        t: `${c.s} want you`,
        b: `The board of ${c.n} would like to offer you the job: ${money(w)} a week. They used the word “unanimous”, which in football means four to three.`,
        ch: [
          [
            `Take the ${c.s} job`,
            G.me >= 0
              ? 'You tell the players on Monday. Sheila keeps the jacket.'
              : 'You pack the box again. The biscuits come too.',
            { do: 'join' }
          ],
          [
            G.me >= 0 ? 'Stay where you are' : 'Hold out for better',
            G.me >= 0 ? 'You stay. Nobody ever finds out. Everybody knows.' : 'You put the phone down and look at the kitchen.',
            {}
          ]
        ],
        c: a.c,
        big: 1
      });
    else
      mail({
        from: c.n,
        t: `${c.s} have gone another way`,
        b: 'It was close, they said, and they said it kindly. The other fella had a presentation. It had a dog in it.',
        big: 1
      });
  }
  G.apps = (G.apps || []).filter(a => !a.r || G.day - a.by < 20);
}

/* between jobs */
function idle() {
  const G = S.G;
  for (const c of G.clubs) if (0) void c;
  if (dow(G.day) === 1 || G.day - G.out < 3) {
    G.my.rep = Math.max(20, G.my.rep - 0.15);
  }
  if (G.day % 9 === 0 && G.jobs.length < 3) {
    const l = G.clubs.filter(
      c => c.lg !== 'EUR' && c.lg !== 'OUT' && Math.abs(c.rep - CA.standing()) < 7 && c.sec < 60 && !c.mgr?.care
    );
    if (l.length) {
      const c = l.sort((a, b) => a.sec - b.sec)[0];
      (G.bench ||= []).push(c.mgr);
      W.note({ k: 'sack', c: c.id, n: c.mgr.n, d: G.day });
      c.mgr = { ...c.mgr, n: 'Caretaker', care: 1 };
      c.sec = 50;
      G.jobs.push({ c: c.id, d: G.day, by: G.day + ri(9, 18) });
    }
  }
  apps();
  const hm = CA.home();
  if (hm) mail(hm);
}
DO.join = m => {
  S.G.over = 0;
  take(m.c);
};
export function apply(c) {
  const G = S.G;
  if ((G.apps ||= []).some(a => a.c === c)) return;
  G.apps.push({ c, by: G.day + ri(2, 5) });
  const j = G.jobs.find(j => j.c === c);
  if (j) j.by = Math.max(j.by, G.day + 12);
}
export const chanceOf = c => CA.chance_(c);
/* a bigger club comes calling while you're in work */
export function poach() {
  const G = S.G;
  if (G.me < 0 || G.day - G.my.clubs.at(-1).from < 60 || G.poach > G.day - 40) return;
  const j = G.jobs.find(j => C(j.c).rep > C(G.me).rep + 1 && C(j.c).rep < G.my.rep + 5 && j.c !== G.me);
  if (!j || !chance(0.35 + (G.bd - 60) * 0.01)) return;
  G.poach = G.day;
  j.by = G.day + 12;
  const c = C(j.c);
  mail({
    from: c.n,
    t: `${c.s} have rung`,
    b: `${fresh([`They rang from a withheld number and coughed a lot, but it was ${c.n}.`, `Somebody asked if you were “happy”, in the voice people use for it. It was ${c.n}.`, `A man who said he was selling conservatories turned out to be on the board at ${c.n}.`, `${c.n} got the number from a man who got it from a man. They were very sorry to ring at teatime.`, `It was ${c.n}. They said it was hypothetical, four times, and then asked about your notice period.`])} ${/^\d/.test(stands(c.id)) ? `${c.s} are ${stands(c.id)} and need` : `The season hasn't started and ${c.s} already need`} a manager. They would like it to be you.`,
    ch: [
      [`Go to ${c.s}`, 'You tell the players on Monday. Sheila keeps the jacket.', { do: 'join' }],
      [
        `Stay at ${C(G.me).s}`,
        'You stay. By teatime everybody knows, and by Saturday they are singing about it.',
        { fan: 14, bd: 10, mor: 4 }
      ]
    ],
    c: j.c,
    big: 1
  });
}

// ---------- things for the shelf
W.onMilestone(x => {
  const G = S.G;
  if (!G?.my || G.me < 0 || x.c !== G.me) return;
  const q = G.cp[x.id],
    /* the play-offs, and not a cup that happens to end in P */
    up = /P$/.test(x.id) && !!G.lg[x.id.slice(0, -1)];
  if (x.k === 'champ' && G.lg[x.id]?.tier === 1) {
    const pw = PS.won(year(G.day));
    if (pw) mail(pw);
  }
  if (x.k === 'champ' || x.k === 'cupwon' || x.k === 'po') {
    const t = L(x.id)?.tier,
      art_ =
        x.k === 'po'
          ? 'shield'
          : x.k === 'champ'
            ? t === 1
              ? 'league'
              : 'shield'
            : ['UCL', 'UEL', 'UECL'].includes(x.id)
              ? 'europe'
              : up
                ? 'shield'
                : 'cup';
    if (x.k === 'po') return;
    const h = {
      n: x.k === 'champ' ? Z.LGX[x.id]?.first || q.name + ' champions' : up ? 'Promoted through the play-offs' : q.name,
      y: seasonName(seasonOf(G.day)),
      art: art_
    };
    G.my.hon.unshift(h);
    for (const i of G.sq[G.me]) if (DY.tally(i)[0]) DY.log(i, 'won', h.n);
    TL.won(h.n);
    RC.clip(
      `${C(G.me).s}: ${h.n}`,
      `${G.my.n} said it was all down to the players. The players said it was all down to the kit van.`,
      3
    );
    G.fresh = h;
    G.my.rep = clamp(G.my.rep + (art_ === 'shield' ? 2 : 3.5), 20, 97);
    W.board(22);
    G.fan = clamp(G.fan + 18, 0, 99);
    for (const i of G.sq[G.me]) G.P.mor[i] = clamp(G.P.mor[i] + 10, 0, 99);
  }
});
/* older careers: put the right names on a few cups */
export function mendOld() {
  const G = S.G,
    N = { COP: 'Coppa Italia', SCP: 'Scottish Cup', TDP: 'Taça de Portugal' };
  if (!G?.my) return;
  if (W.oldMoney())
    mail({
      from: 'nish',
      t: 'About the noughts',
      b: `Somebody's been pricing footballers as if it were twenty years from now. I've put it right: fees, wages, everybody's bank account, all of it, in proportion. Nobody's better or worse off than he was. Any offer that was in the post has been withdrawn, because the number on it was silly.`
    });
  DY.mend();
  /* caretakers used to forget to count */
  for (const c of G.clubs) if (c.mgr) for (const k of 'pwd') if (!isFinite(c.mgr[k] ?? NaN)) c.mgr[k] = 0;
  const cs = new Set(G.my.clubs.map(c => c.c));
  for (const id in N)
    for (const [y, c] of G.hist?.[id] || []) {
      if (!cs.has(c) || G.my.hon.some(h => h.y === y && h.n === N[id])) continue;
      const h = G.my.hon.find(h => h.y === y && h.n === 'Promoted through the play-offs');
      if (h) {
        h.n = N[id];
        h.art = 'cup';
      }
    }
}
const award = () => {
  const G = S.G,
    m = G.mon;
  G.mon = { p: 0, pts: 0 };
  if (!m || m.p < 3 || m.pts / m.p < 2.25 || !chance(0.7)) return;
  const pm = month(G.day) === 1 ? 12 : month(G.day) - 1,
    nm = [
      '',
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December'
    ][pm];
  G.my.hon.push({ n: `Manager of the month, ${nm}`, y: seasonName(seasonOf(G.day)), art: 'star' });
  G.my.rep = clamp(G.my.rep + 0.6, 20, 97);
  mail({
    from: 'pike',
    t: `Manager of the month`,
    b: fresh([
      `You've won ${nm}. There's a small silver whistle on a block. Every manager who has ever won this lost the next game, but I'm sure you're different.`,
      `${Cap(nm)} is yours. It comes with a bottle of something and a photograph where you're looking at the wrong camera.`,
      `They've given you ${nm}. Pat has put the last one on the shelf next to it. They look like a very small brass band.`,
      `${Cap(nm)}. It's glass, so I've moved it away from the edge, and from Pat.`,
      `A van came with ${nm}. You sign for it, you hold it, and somebody from the league says “lovely”. I'd not get attached to Saturday.`
    ])
  });
};

// ---------- season's end, season's start
function season_() {
  const G = S.G,
    fr = friendlies(),
    y = year(G.day);
  mail({
    from: 'pat',
    t: 'New season',
    b: `Right. ${L(C(G.me).lg).cal === 'S' ? y + 1 : seasonName(y)}. Everyone's on nought points, us included, so technically we're joint top. I'd take a photograph.${fr ? comes(Z.nextFor(G.me)) : ''}`,
    big: 1
  });
  RV.cool();
  if (fr) G.camp = G.day + 4;
}
function turn() {
  const G = S.G;
  if (G.me < 0) return;
  const k = C(G.me),
    q = G.cp[k.lg],
    fin = q.prev || q.final;
  const lg = G.aim.lg,
    f = (G.cp[lg]?.prev || []).indexOf(G.me) + 1;
  let also = '';
  if (f) {
    also = BR.verdict();
    const ok = met(G.cp[lg].prev);
    CA.seasonEnd(ok, G.aim.n - f);
    G.my.hsp = (G.my.hsp || 0) + (G.hs.pts || 0);
    G.my.rep = clamp(G.my.rep + (ok ? 2.5 + Math.min(3, (G.aim.n - f) * 0.5) : -1.5), 20, 96);
    W.board(ok ? 14 : -10 - (f - G.aim.n));
    k.bud = roundM(k.bud * (ok ? 1.15 : 0.85));
    mail({
      from: 'chair',
      t: ok ? 'You did it' : 'Well.',
      b: `We finished ${ord(f)}. I asked for this: ${G.aim.s.replace(/^./, c => c.toLowerCase())}. ${ok ? `I've framed the table. The next budget is ${money(k.bud)}, and I am prepared to talk about the parking space.` : `So that didn't happen. I've thought about it on a sun lounger and you may have another go. The budget is ${money(k.bud)}.`}${G.spoken ? ` That's after ${money(G.spoken)} you'd already promised people.` : ''}${also}`,
      big: 1,
      ch: [
        ['Spend it on the academy', "Better kids in a couple of years. Pat says he'll be dead by then.", { yo: 9 }],
        ['Spend it on the training ground', 'Two new pitches and a gym with a working light.', { tr: 9 }],
        ['Put it into the transfer pot', 'The money goes in the pot. Agents can smell it from here.', { do: 'pot' }]
      ]
    });
  }
  if (G.bd < 30) G.bd = 34;
  const ro_ = G.cp[lg]?.old?.t?.find(x => x[0] === G.me),
    pt_ = f && PS.turn(f, ro_ && { pts: ro_[7] }),
    rv_ = WR.letter();
  if (L(k.lg)?.tier > L(lg)?.tier) mail(TL.grave.down());
  if (pt_) mail(pt_);
  if (rv_) mail(rv_);
  aim();
  auto();
  if (G.bd < 45) G.bd = 45;
  delete G.ult;
  G.capx = 0;
  G.fin = { gate: 0, tv: 0, wages: 0, sold: 0, bought: 0, from: G.day };
  BR.set();
  mail({
    from: 'chair',
    t: 'This season',
    b: `${G.aim.long}\n\nAnd two other things, because I've been to a course: ${BR.list()
      .map(x => `${x.say.replace(/^./, c => c.toLowerCase())}`)
      .join(', and ')}.`,
    big: 0
  });
  OW.payday().forEach(mail);
  turnOver();
  G.hs = { ...G.hs, was: G.hs.pts, n: 0, pts: 0, lp: 0, sb: null, sw: null, log: [] };
}
DO.pot = () => {
  const k = C(S.G.me);
  k.bud = roundM(k.bud * 1.3);
};

// ---------- how much you know about somebody. Scouts are people: each has a blind spot.
export const know = i => {
  const G = S.G;
  if (G.P.club[i] === G.me || (G.me >= 0 && G.P.par[i] === G.me)) return 3;
  const k = G.sc[i] ?? 0;
  /* a report's good for about a year. After that it's a memory */
  return k === 2 && !SC.fresh(i) ? 1 : k;
};
export const famous = i => clamp((S.G.P.ab[i] / 10 - 74) / 16, 0, 1);
const G_rp = i => S.G.rp?.[i];
export function guess(i) {
  const P = S.G.P,
    k = know(i),
    ab = P.ab[i] / 10;
  if (k >= 3) return { lo: Math.round(ab), hi: Math.round(ab), mid: Math.round(ab), k };
  const r = k === 2 && G_rp(i);
  if (r) {
    const m = ab + r.e * (1 - famous(i) * 0.6),
      w = Math.max(1, r.w * (1 - famous(i) * 0.6));
    return { lo: Math.max(30, Math.round(m - w)), hi: Math.min(99, Math.round(m + w)), mid: Math.round(m), k };
  }
  const w = [6, 3, 1.4][k] * (1 - famous(i) * 0.72),
    tall = ((P.ht[i] || 181) - 182) * (k ? 0.16 : 0.05),
    m = ab + (hash(i, 40 + k) - 0.5) * w * 1.3 + clamp(tall, -1.8, 2.4) * (1 - famous(i) * 0.6);
  return { lo: Math.max(30, Math.round(m - w)), hi: Math.min(99, Math.round(m + w)), mid: Math.round(m), k };
}
export const pots = i => {
  const P = S.G.P,
    a = age(i);
  if (a > 25) return null;
  const up = (P.pot[i] - P.ab[i]) / 10 + (hash(i, 44) - 0.5) * (know(i) > 1 ? clamp((G_rp(i)?.w ?? 1) * 2.6, 2, 8) : 8);
  return up > 11 ? 'Could be anything' : up > 6 ? 'A lot more to come' : up > 2.5 ? 'Some more to come' : 'Close to his best';
};
export function send(i) {
  return SC.send(i);
}
const FRANK = {
  hi: [
    'Tall lad. I like him already.',
    "Six foot and a bit. You can't teach that.",
    'He blocked out the sun when he shook my hand.'
  ],
  lo: [
    'Bit small for me. My wife could mark him.',
    'I lost sight of him twice behind the referee.',
    "Good player if you like them pocket-sized. I don't."
  ],
  good: [
    "Get him. Ring now, I'll hold.",
    'He was playing a different sport from the rest of them.',
    'I stopped writing after ten minutes and just watched.'
  ],
  ok: [
    "He'd do a job. I've said that about worse.",
    "Didn't do anything wrong. Didn't do a lot.",
    "He's a six and a half, every week, till he dies."
  ],
  bad: [
    'Drove four hours. Had a nice pie.',
    'No. And I want the petrol money.',
    'He kicked the ball out for a throw, then took a bow.'
  ]
};
const KIN = {
  1: {
    good: ['What a player! What a lad! He signed my programme!', "Best I've seen since the last one! Get your chequebook!"],
    ok: ['Smashing player. Had a quiet one, but smashing.', "He was unlucky! Four times! You can't coach that!"],
    bad: ['He tried ever so hard, bless him.', 'Lovely manners. He held a door for me.']
  },
  2: {
    good: [
      'I have no complaints. You know what that costs me.',
      "He's good. I checked for a reason he wasn't, and I've run out."
    ],
    ok: ["Adequate. I don't mean it kindly.", "He's a footballer. So are eleven thousand other people."],
    bad: ['No.', 'I left at half-time and I resent the first half.']
  }
};
function report(t) {
  const G = S.G,
    P = G.P,
    i = t.i;
  const rp = SC.look(i, t.s ?? 0);
  G.sc[i] = 2;
  learn(i, 3);
  const lv = W.levelOf(G.me),
    g = guess(i),
    h = habit(i),
    q = quals(i),
    rank = [...Array(16).keys()]
      .filter(k => !(k === 15))
      .map(k => [k, q[k] - P.ab[i] / 10])
      .sort((a, b) => b[1] - a[1]);
  const hh = P.ht[i] || 181;
  const w = g.mid > lv + 1 ? 'good' : g.mid > lv - 4 ? 'ok' : 'bad';
  if (P.club[i] === G.me) return;
  const F_ = (t.s ?? 0) === 0;
  t.txt = `${F_ && hh > 187 ? pick(FRANK.hi) + ' ' : F_ && hh < 174 ? pick(FRANK.lo) + ' ' : ''}${pick(F_ ? FRANK[w] : KIN[t.s][w])} ${SC.sure(rp.r.w)}`;
  mail({ from: SC.MEN[t.s ?? 0].from, t: `${name(i)}: my report`, b: t.txt, i, rep: 1, big: 1 });
}
/* every Monday Frank puts a few names on a beer mat */
export function find(want) {
  const G = S.G,
    P = G.P,
    sl = SHAPES[G.tac.sh].s,
    lv = W.levelOf(G.me),
    k = C(G.me);
  const need =
    want != null
      ? [want]
      : [
          ...new Set(
            sl
              .map((s, j) => [s.p, G.xi[j] >= 0 ? eff(G.xi[j], s.p) : 0])
              .sort((a, b) => a[1] - b[1])
              .slice(0, 3)
              .map(x => x[0])
          )
        ];
  const out = [],
    from = Math.floor(R() * G.np),
    /* small clubs can't be fussy, and Frank knows it */
    low = lv < 64 ? 5 : lv < 72 ? 3.5 : 2.5;
  /* everybody he's ever heard of, starting from a different page of the notebook each time */
  for (let n = 0; n < G.np && out.length < 90; n++) {
    const i = (from + n * 7919) % G.np,
      c = P.club[i];
    if (P.flag[i] & F.GONE || c === G.me || P.par[i] >= 0 || !need.some(p => suits(i, p) > 0.96)) continue;
    /* somebody has to have been there */
    if (!SC.word_(i)) continue;
    const a = P.ab[i] / 10;
    if (a < lv - low || a > lv + 6) continue;
    const f = c < 0 ? 0 : W.ask(i);
    if (f > k.bud * 1.05 || W.keen(i, G.me) < 0.4) continue;
    out.push([
      i,
      a +
        (P.pot[i] / 10 - a) * 0.3 -
        Math.max(0, age(i) - 29) -
        (f / Math.max(1, k.bud)) * 3 +
        ((P.ht[i] || 181) - 182) * 0.1 +
        rf(0, 3)
    ]);
  }
  out.sort((a, b) => b[1] - a[1]);
  const r = [...new Set(out.map(x => x[0]))].slice(0, 6);
  if (want == null) {
    G.finds = r;
    for (const i of r) G.sc[i] = Math.max(G.sc[i] || 0, 1);
  }
  return r;
}
/* how a name sounds to a man typing on a bus: no hats, no dots, no apostrophes */
const PL = { ø: 'o', ı: 'i', ł: 'l', đ: 'd', ð: 'd', ß: 'ss', æ: 'ae', œ: 'oe', þ: 'th', ə: 'e' },
  heard = new Map();
export const plain = s => {
  let r = heard.get(s);
  if (r == null) {
    r = s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[øıłđðßæœþə]/g, c => PL[c])
      .replace(/[’'‘`´.]/g, '')
      .replace(/[-\s]+/g, ' ');
    if (heard.size > 40000) heard.clear();
    heard.set(s, r);
  }
  return r;
};
/* yours, wherever they're playing */
export const lent = () => {
    const G = S.G,
      P = G.P,
      r = [];
    if (G.me < 0) return r;
    for (let i = 0; i < G.np; i++) if (P.par[i] === G.me && P.club[i] !== G.me && !(P.flag[i] & F.GONE)) r.push(i);
    return r.sort((a, b) => P.ab[b] - P.ab[a]);
  },
  own = () => S.G.sq[S.G.me].filter(i => S.G.P.par[i] < 0).concat(lent());
export function recall(i) {
  const P = S.G.P;
  DY.log(i, 'home', P.club[i]);
  P.par[i] = -1;
  P.back[i] = 0;
  if (S.G.lo) delete S.G.lo[i];
  moveTo(i, S.G.me);
  W.wipe();
  mend();
}
export function search(o) {
  const G = S.G,
    P = G.P,
    r = [];
  const k = C(G.me),
    lv = W.levelOf(G.me);
  for (let i = 0; i < G.np; i++) {
    if (P.flag[i] & F.GONE) continue;
    /* by name you can find anybody, even your own and even the ones who are away */
    if (!o.q && (P.club[i] === G.me || P.par[i] >= 0)) continue;
    if (o.pos != null && suits(i, o.pos) < 0.96) continue;
    const a = age(i);
    if (o.max && a > o.max) continue;
    if (o.free && P.club[i] >= 0) continue;
    if (o.lg && (P.club[i] < 0 || C(P.club[i]).lg !== o.lg)) continue;
    if (o.q && !plain(G.names[i]).includes(o.q)) continue;
    if (o.can) {
      const f = P.club[i] < 0 ? 0 : W.ask(i);
      if (f > k.bud || W.keen(i, G.me) < 0.38) continue;
    }
    if (o.end && yrsLeft(i) > 0.6) continue;
    r.push(i);
  }
  const sc = i => {
    const g = guess(i);
    return o.q ? P.ab[i] / 10 : g.mid + (age(i) < 23 ? 1 : 0);
  };
  return r
    .map(i => [i, sc(i)])
    .sort((x, y) => y[1] - x[1])
    .slice(0, o.n || 40)
    .map(x => x[0]);
}

// ---------- buying. First the club, then the man, then the man's agent.
export const wageRoom = () => {
  const G = S.G,
    w = DL.wageBill(G.me);
  return Math.max(0, roundW(Math.max(W.wageCap(C(G.me)), (G.cap0 ||= w * 1.06)) + (G.capx || 0) - w));
};
export function bid(i, fee, loan, T) {
  const G = S.G,
    k = C(G.me);
  if (!loan && fee > k.bud) return "You haven't got it.";
  if (!loan && G.embargo && fee > 0) return "We're not allowed to buy anybody.";
  if (!loan && T?.inst > DL.credit(G.me)) return "The board won't owe that much.";
  const o = G.offers.find(o => o.i === i && o.st < 9);
  if (o) {
    o.fee = fee;
    if (loan) o.L = T;
    else o.T = T;
    delete o.want;
    o.loan = loan;
    o.st = 0;
    o.by = G.day + 1;
    o.n++;
    return null;
  }
  G.offers.push({
    i,
    c: G.P.club[i],
    fee,
    ...(loan ? { L: T } : { T }),
    loan,
    st: 0,
    by: G.day + (deadlineDay() ? 0 : 1),
    n: 1,
    ask: DL.mind(i)
  });
  return null;
}
export const offerFor = i => S.G.offers.find(o => o.i === i);
function reply(o) {
  const G = S.G,
    P = G.P,
    i = o.i,
    c = P.club[i];
  if (o.st !== 0) return;
  if (c < 0) {
    o.st = 2;
    return;
  }
  if (c === G.me) {
    o.st = 9;
    return;
  }
  const k = C(c);
  if (o.loan) {
    const L = (o.L ||= DL.LOAN()),
      r = DL.asks(i, L),
      ok = !!r.ok;
    if (r.want && o.n < 4) {
      o.st = 1;
      o.want = r.want;
      o.why = r.y;
      mail({ from: k.n, t: `${k.s} on ${last(i)}`, b: `${r.y}`, i, big: 1, go: 'deal' });
      return;
    }
    o.st = ok ? 2 : 8;
    mail({
      from: k.n,
      t: ok ? `${last(i)} can come on loan` : `No loan for ${last(i)}`,
      b: ok
        ? `${k.s} will let ${name(i)} join you until the summer. You pay ${L.sh === 1 ? 'his wages' : `${L.sh * 100}% of his wages`}, ${L.opt === 'obl' ? 'and in June you buy him.' : L.opt ? 'and you can buy him in June if you like him.' : 'they get him back in one piece.'}`
        : r.no || `${k.s} would rather keep ${last(i)} where they can see him.`,
      i,
      big: 1,
      go: ok ? 'deal' : null
    });
    return;
  }
  const T = (o.T ||= DL.blank(o.fee)),
    r = DL.worth(i, T, c, G.me) / o.ask;
  o.why ??= DL.asking(i).y;
  if (r >= 0.985 || (o.n > 1 && r >= 0.95)) {
    o.st = 2;
    mail({
      from: k.n,
      t: `${k.s} accept`,
      b: `${Cap(DL.spell(T, i))} for ${name(i)}: accepted. They answered so quickly that you've started to worry. You can talk to him now. Well, to his agent.`,
      i,
      big: 1,
      go: 'deal'
    });
  } else if (r > 0.7 && o.n < 4) {
    o.st = 1;
    const w = DL.counter(i, T, c, G.me, o.ask);
    o.want = w.t;
    mail({
      from: k.n,
      t: `${k.s} want more`,
      b: `${k.s} say that's “a conversation starter”. ${o.why ? `${o.why} ` : ''}They'd do it for ${DL.spell(w.t, i)}.`,
      i,
      big: 1,
      go: 'deal'
    });
  } else {
    o.st = 8;
    if (r < 0.55) remember(i, 'lowball');
    mail({
      from: k.n,
      t: `${k.s} laughed`,
      b:
        r < 0.55
          ? `${k.s} read out your offer for ${last(i)} at a staff lunch. It got a big hand.`
          : `${k.s} say ${last(i)} isn't for sale. Not to you, not at that.`,
      i,
      big: 1
    });
  }
}
/* his agent's number: what he wants, and how far he'll come down */
export function terms(i) {
  const G = S.G,
    P = G.P,
    t = G.talk['t' + i];
  if (t && G.day - t.d < 25) return t;
  const mine = P.par[i] >= 0 ? P.par[i] === G.me : P.club[i] === G.me,
    a = age(i),
    lg = C(G.me).lg,
    f = fairWage(P.ab[i] / 10, lg, a),
    k = mine
      ? clamp(0.55 + P.mor[i] / 200 + W.feel(i) + (RM.trust(i) - 50) * 0.004 + (trait(i, 'loy') - 10.5) * 0.014, 0.1, 1.2)
      : W.keen(i, G.me);
  let want = roundW(
    Math.max(P.wage[i] * (mine ? 1.04 : 1.08), f) * (1.34 - k * 0.28) * (P.pot[i] > P.ab[i] + 50 && a < 23 ? 1.12 : 1)
  );
  const ag = WD.agent(i),
    rv = offerFor(i)?.riv ? 1.06 : 1;
  want = roundW(want * rv);
  return (G.talk['t' + i] = {
    d: G.day,
    want,
    open: roundW(want * rf(1.1, 1.24)),
    min: roundW(want * rf(0.9, 0.97)),
    yrs: a > 32 ? 1 : a > 30 ? 2 : a < 22 ? 4 : ri(3, 4),
    pat: Math.max(1, (W.feel(i) < -0.14 ? 2 : 3) + ag.pat),
    k
  });
}
/* what's on his mind when you ring */
export const grudge = i => {
  const f = W.feel(i),
    has = k => (S.G.mem[i] || []).some(m => m[0] === k && S.G.day - m[1] < 900);
  if (f > 0.06 && has('kept')) return "You kept your word to him once. It's knocked a bit off.";
  if (f > -0.1) return '';
  return has('broke')
    ? "He hasn't forgotten what you promised him, and it's gone on the price."
    : has('released')
      ? "You let him go once. He's let you know."
      : has('sold')
        ? "You sold him once. He's mentioned it twice."
        : has('blocked')
          ? 'He still thinks about the move you stopped, and it shows in the numbers.'
          : has('cold')
            ? 'He remembers the door and the window. This is the window price.'
            : has('lowball')
              ? "He was at the lunch where they read out your first offer. He's brought it up."
              : '';
};
export function haggle(i, wage, yrs, rel) {
  const t = terms(i),
    v = wage * DL.ease(i, rel) * (1 + (yrs === t.yrs ? 0.02 : -0.03 * Math.abs(yrs - t.yrs)));
  if (v >= t.min && (v >= t.want || chance(((v - t.min) / Math.max(1, t.want - t.min)) * 0.8 + 0.15))) {
    if (!t.no) WD.please(i, 0.5);
    return { ok: 1 };
  }
  t.no = 1;
  t.pat--;
  if (t.pat <= 0) {
    t.dead = 1;
    WD.please(i, -1);
    return { ok: 0, end: 1 };
  }
  t.open = roundW(Math.max(t.want, t.open - (t.open - Math.max(wage, t.min)) * rf(0.3, 0.5)));
  return { ok: 0 };
}
export function sign(i, wage, yrs, rel) {
  const G = S.G,
    P = G.P,
    o = offerFor(i);
  if (o?.loan) {
    const own_ = P.club[i],
      f = o.L?.opt ? DL.price(i) : 0,
      lf = DL.loanFee(i);
    W.transfer(i, G.me, 0, P.wage[i], 1, ymd(seasonOf(G.day) + 1, 6, 30));
    DL.borrowed(i, own_, G.me, { sh: o.L?.sh ?? 1, opt: o.L?.opt, f, fee: lf });
  } else {
    const from = P.club[i];
    W.transfer(i, G.me, o && from >= 0 ? o.fee : 0, wage, yrs, 0, o?.T && from >= 0 ? DL.total(o.T) : 0);
    if (o?.T) DL.close(i, from, G.me, o.T);
    DL.setOut(i, rel);
    WD.payAgent(i, wage, yrs);
  }
  SC.bought(i);
  if (!o?.loan) RC.bought(i, o?.T ? DL.total(o.T) : o?.fee || 0, ND.why(i));
  WD.late_(i);
  {
    const f_ = MT.signed(i, o);
    if (f_?.v?.frank > 0) PP.did('frank', 7, `You signed ${last(i)} when he said to`);
    else if (f_?.v?.frank < 0) PP.did('frank', -5, `You signed ${last(i)} after he said no`);
  }
  G.offers = G.offers.filter(x => x.i !== i);
  delete G.talk['t' + i];
  remember(i, 'signed', o?.fee || 0);
  RM.joined(i);
  G.sc[i] = 3;
  G.fan = clamp(G.fan + (P.ab[i] / 10 > W.levelOf(G.me) + 2 ? 4 : 1), 0, 99);
  W.wipe();
  VW.check();
}
export function renew(i, wage, yrs, rel) {
  const G = S.G,
    P = G.P;
  P.wage[i] = wage;
  DL.setOut(i, rel);
  WD.payAgent(i, wage, yrs, 1);
  P.end[i] = seasonOf(G.day) + 1 + yrs - 2000 - (month(G.day) < 7 && yrsLeft(i) > 0.6 ? 0 : 0);
  P.mor[i] = clamp(P.mor[i] + 10, 0, 99);
  P.flag[i] &= ~(F.WANTS | F.UNHAPPY);
  delete G.talk['t' + i];
  remember(i, 'renewed');
  RM.bump(i, 6, 'deal');
  VW.check(i);
}
export function release(i) {
  const G = S.G,
    P = G.P,
    c = Math.round(P.wage[i] * 52 * Math.max(0.1, yrsLeft(i)) * 0.45);
  C(G.me).bank -= c;
  for (const j of G.sq[G.me]) P.mor[j] = clamp(P.mor[j] - 1, 5, 99);
  RM.gone(i);
  RC.sold(i, 0);
  remember(i, 'released');
  moveTo(i, -1);
  P.wage[i] = 0;
  W.wipe();
  return c;
}
export const list = (i, v) => {
  const P = S.G.P;
  P.lst[i] = v;
  if (v) {
    P.mor[i] = clamp(P.mor[i] - 5, 5, 99);
    RM.bump(i, -4);
  }
};
export function loanOut(i, x) {
  const G = S.G,
    P = G.P,
    c = C(x.c);
  W.transfer(i, x.c, 0, P.wage[i], 1, ymd(seasonOf(G.day) + 1, 6, 30));
  DL.borrowed(i, G.me, x.c, { sh: x.sh, fee: x.fee, opt: x.opt ? 'opt' : '', f: x.opt, q: x.q });
  DY.log(i, 'loan', c.id);
  VW.check(i);
  RM.gone(i);
  /* he asked for this. He'll remember that you listened */
  if (G.room?.loan?.[i]) RM.bump(i, 6);
  W.wipe();
  return c;
}
/* somebody rings about one of yours */
function bidMail(id) {
  const G = S.G,
    b = G.bids.find(x => x.id === id);
  if (!b) return;
  const k = C(b.c),
    i = b.i;
  mail({
    from: k.n,
    t: `${k.s} want ${last(i)}`,
    b: `${k.n} have offered ${DL.spell(DL.terms(b), i)} for ${name(i)}. ${b.fee > value(i) * 1.15 ? 'Frank has checked the number twice and wants to sell before they do the same.' : b.fee < value(i) * 0.8 ? 'Pat thinks it may be a prank.' : "It's about what he's worth."}`,
    i,
    big: 1,
    bid: b.id,
    ch: [
      [`Sell him for ${money(b.fee)}`, '', { do: 'sell' }],
      ['Ask for more', '', { do: 'more' }],
      ['Not for sale', '', { do: 'keep' }]
    ],
    ...(b.rel
      ? {
          t: `${k.s} have paid the clause`,
          b: `It's ${money(b.fee)}, to the penny, for ${name(i)}. It's in his contract and your name's at the bottom, so you can't say no. He can. He hasn't yet.`,
          ch: [
            ['Ask him to stay', '', { do: 'beg' }],
            ['Shake his hand', '', { do: 'sell' }]
          ]
        }
      : {})
  });
}
const live = m => {
    const G = S.G,
      b = G.bids.find(x => x.id === m.bid);
    return b && b.st === 0 && G.P.club[b.i] === G.me ? b : null;
  },
  LATE = 'Too late. They bought somebody else on Tuesday and are pretending they always wanted him.';
DO.sell = m => {
  const G = S.G,
    b = live(m);
  if (!b) return LATE;
  const i = b.i;
  b.st = 1;
  const n = name(i),
    big = G.P.ab[i] / 10 > W.levelOf(G.me) + 2;
  const T = DL.terms(b);
  W.transfer(i, b.c, T.fee, roundW(G.P.wage[i] * 1.15), 4, 0, b.fee);
  DL.close(i, G.me, b.c, T);
  RM.gone(i);
  RC.sold(i, b.fee);
  const der = RV.derby(G.me, b.c);
  if (der) G.fan = clamp(G.fan - 11, 2, 99);
  VW.sold(i);
  remember(i, 'sold', b.fee);
  G.fan = clamp(G.fan - (big ? 7 : 1), 2, 99);
  mend();
  W.wipe();
  return `${n} has cleared his peg. ${big ? 'There are people outside, and they are not here for the tour.' : 'Sheila wants the shirt back.'} ${money(T.fee)} in the bank, ${money(Math.round(T.fee * 0.8))} of it yours to spend.${T.inst ? ` Another ${money(T.inst)} over two summers.` : ''}${der ? ` To ${C(b.c).s}, of all people. Somebody has already been at your car with a felt pen.` : ''}${WD.ate(i)}`;
};
DO.more = m => {
  const G = S.G,
    b = live(m);
  if (!b) return LATE;
  const a = roundM(b.fee * rf(1.12, 1.25));
  if (a <= b.max) {
    if (b.inst) b.inst = roundM((b.inst * a) / b.fee);
    b.fee = a;
    b.st = 0;
    setTimeoutless(() => bidMail(b.id));
    return `They went away, had a whip-round and came back with ${money(a)}. It's on your desk.`;
  }
  b.st = -1;
  return "They've pulled out. The line went dead in the middle of the word “regrettably”.";
};
const setTimeoutless = f => f();
DO.snap = m => {
  const G = S.G;
  if (m.d !== G.day || G.P.club[m.i] < 0 || G.P.club[m.i] === G.me) return 'Too late. He found a peg.';
  if (m.f > C(G.me).bud) return `You haven't got ${money(m.f)}. They could hear you looking.`;
  G.offers = G.offers.filter(o => o.i !== m.i);
  G.offers.push({ i: m.i, c: G.P.club[m.i], fee: m.f, T: DL.blank(m.f), st: 2, by: G.day, n: 1, ask: m.f, snap: G.day, rivd: 1 });
  m.go = 'deal';
  return `${money(m.f)}, agreed. His agent's in a car park with the engine running. Talk to him today or it's off.`;
};
/* it opens, it shuts, and the list goes in the post */
function window_() {
  const G = S.G,
    d = G.day;
  if (W.windowOpen(d)) {
    if (G.unreg?.length) G.unreg = [];
    delete G.regby;
  } else if (W.windowOpen(d - 1)) {
    const m = WD.shut();
    if (m) {
      mail(m);
      mend();
    }
  } else if (G.regby && d > G.regby) {
    delete G.regby;
    WD.posted();
  }
  if (G.unreg?.length) G.unreg = G.unreg.filter(i => G.P.club[i] === G.me);
}
DO.keepim = m => {
  const x = DL.loan(m.i);
  if (!x || x.at !== S.G.me || S.G.P.club[m.i] !== S.G.me) return "Too late. He's on the train.";
  if (x.f > DL.credit(S.G.me) * 1.3)
    return `The board say no. ${money(x.f)} is more than they'll promise on a summer they haven't seen yet.`;
  x.yes = 1;
  return `${last(m.i)} is staying. It goes through on the 30th. He's asked if he can have a better peg.`;
};
/* you want it done differently, and they've had a think */
export function hagged(id, t) {
  const G = S.G,
    b = live({ bid: id }),
    m = G.inbox.find(m => m.bid === id && !m.done);
  if (!b || !m) return null;
  const r = DL.haggle(b, t),
    k = C(b.c).s;
  if (r) {
    m.b =
      r === 2
        ? `${k} have said yes to all of it: ${DL.spell(DL.terms(b), b.i)}. They're waiting for you to say it back.`
        : `${k} have come back with ${DL.spell(DL.terms(b), b.i)}. ${b.n > 1 ? "That's their last word, and they've said it slowly." : 'They say they can go round once more, not twice.'}`;
    m.ch[0][0] = `Sell him for ${money(b.fee)}`;
  } else {
    m.done = 1;
    m.read = 1;
    m.said = ['', `${k} have gone. You asked for one thing too many, and they're buying somebody with fewer clauses.`];
  }
  return r;
}
/* the clause is paid, so all that's left is him */
DO.beg = m => {
  const G = S.G,
    b = live(m);
  if (!b) return LATE;
  const i = b.i,
    p = clamp(
      0.28 +
        (RM.trust(i) - 50) * 0.008 +
        (trait(i, 'loy') - 10.5) * 0.03 -
        (trait(i, 'amb') - 10.5) * 0.02 -
        (W.keen(i, b.c) - 0.5) * 0.5,
      0.04,
      0.85
    );
  if (!chance(p)) return `He listened, and he thanked you, and he'd already packed. ${DO.sell(m)}`;
  b.st = -1;
  const r = roundM(b.fee * 1.35);
  DL.setOut(i, r);
  RM.bump(i, 5, 'deal');
  return `${last(i)} is staying. He asked for one thing, which was a bigger number in the clause, so nobody does this to you both again. It's ${money(r)} now.`;
};
DO.keep = m => {
  const G = S.G,
    b = live(m),
    P = G.P;
  if (!b) return LATE;
  const i = b.i;
  b.st = -1;
  if (b.fee > value(i) * 0.85 && VW.refused(i)) {
    return `You told ${last(i)} you wouldn't stand in his way, and then you stood in it. He's not shouting. He's asked for the letter you wrote him.`;
  }
  /* the ambitious ones had packed */
  if (C(b.c).rep > C(G.me).rep + 4 && chance(0.3 + trait(i, 'amb') * 0.025 - trait(i, 'loy') * 0.01)) {
    P.mor[i] = clamp(P.mor[i] - 12, 5, 99);
    RM.bump(i, -4);
    remember(i, 'blocked');
    return `${last(i)} had already looked at houses. He'll get over it. He won't forget it.`;
  }
  P.mor[i] = clamp(P.mor[i] + 4, 0, 99);
  return `${last(i)} heard, and bought the coffees this morning.`;
};
/* deadline day moves three hours at a time */
function hourly() {
  const G = S.G;
  G.today = [];
  for (const o of [...G.offers]) reply(o);
  WD.rivals(1).forEach(mail);
  if (G.hour > 0 && G.hour < 5 && chance(0.4)) {
    const l = WD.late();
    if (l) mail(l);
  }
  const n = [0, 1, 1, 1, 2, 2][G.hour];
  for (let k = 0; k < n; k++)
    if (chance(0.42)) {
      const i = pick(G.sq[G.me].filter(x => G.P.par[x] < 0));
      const cs = G.clubs.filter(
        c => !isMe(c.id) && c.bud > W.ask(i) * 0.8 && Math.abs(W.levelOf(c.id) - G.P.ab[i] / 10) < 5 && c.lg !== 'OUT'
      );
      if (cs.length) W.offer(pick(cs).id, i);
    }
  things();
  if (G.hour === 3 && chance(0.6))
    mail({
      from: 'frank',
      t: 'I am in a lay-by',
      b: 'The Volvo has stopped near Leicester Forest East. If there is anybody you want me to look at, he will need to come to me.',
      big: 0
    });
}

// ---------- team talks
export const TALKS = [
  { k: 'calm', l: 'Calm', d: 'Keep doing the right things' },
  { k: 'fire', l: 'Fire', d: 'Cups may be thrown' },
  { k: 'praise', l: 'Praise', d: "Tell them they're brilliant" },
  { k: 'joke', l: 'A joke', d: 'High risk' }
];
/* is it the sort of thing you'd say at this score? */
export const suitsTalk = (k, diff, fav) => {
  const exp = fav > 0.55 ? 1 : fav < 0.3 ? -1 : 0;
  return k === 'fire'
    ? diff < 0 || (diff === 0 && exp > 0)
    : k === 'praise'
      ? diff > 0 || (diff === 0 && exp < 0)
      : k === 'calm'
        ? Math.abs(diff) <= 1
        : true;
};
/* you say it once and eleven people hear it. What each of them hears depends on who he is and whether he believes a word you say */
const HEARS = {
  fire: t => t('com') * 0.035 + t('tem') * 0.045 + t('con') * 0.03,
  praise: t => -t('con') * 0.045 + t('tem') * 0.01,
  calm: t => -t('pre') * 0.035 + t('pro') * 0.03,
  joke: t => t('ada') * 0.03 + t('tem') * 0.03 - t('pro') * 0.02
};
export function talk(k, diff, fav, u = R(), xi = S.G.xi) {
  // returns [line, boost, did it work, what they made of it]
  const G = S.G,
    good = suitsTalk(k, diff, fav),
    said = G.lastTalk === k ? 0.55 : 1,
    l = xi
      .filter(i => i >= 0)
      .map(i => {
        const t = n => trait(i, n) - 10.5,
          v =
            (k === 'joke' ? (u < 0.45 ? 0.55 : -0.6) : (good ? 0.5 : -0.38) + (u - 0.5) * 0.5) +
            HEARS[k](t) +
            (RM.trust(i) - 50) * 0.009 +
            (hash(i, Math.floor(u * 9973)) - 0.5) * 0.7;
        return [i, clamp(v, -1, 1)];
      })
      .sort((a, b) => b[1] - a[1]),
    av = sum(l.map(x => x[1])) / Math.max(1, l.length),
    v = av * { calm: 0.055, fire: 0.075, praise: 0.062, joke: 0.08 }[k] * said,
    ok = av > 0.08;
  G.lastTalk = k;
  for (const [i, x] of l) RM.bump(i, x * 0.9);
  const T = {
      calm: [
        [
          'You say very little. They lean in to hear it. It works.',
          'You draw one arrow on the board, then underline it. Everybody nods.'
        ],
        ['You were so calm that two of them started packing up.', 'Silence. Somebody eats a banana.']
      ],
      fire: [
        [
          'The tea urn will never be the same. Nor will the first ten minutes of this half.',
          'You shout until your ears pop. They go back out like a cavalry charge.'
        ],
        [
          'You kicked a boot at the wall. It came back. Nobody knew where to look.',
          'The lads have gone very quiet, and not the good quiet.'
        ]
      ],
      praise: [
        [
          'Their shoulders go back. The left-back is glowing.',
          "You tell them they're better than this lot. They believe you. You nearly do."
        ],
        [
          'They liked that a lot. Two of them are now taking photographs.',
          '“Brilliant, lads.” They look at each other. They were there. They know.'
        ]
      ],
      joke: [
        [
          "It's the one about the goalkeeper and the vicar. The whole room goes. Even Pat, for a second.",
          'Best joke of your life. They go out laughing, and playing.'
        ],
        ['You forgot the ending. You could hear the showers drip.', 'Nobody laughs. Sheila says “not now, love.”']
      ]
    }[k][ok ? 0 : 1],
    top = l[0],
    low = l.at(-1),
    tk = { fire: 'tem', praise: 'con', calm: 'pre', joke: 'ada' }[k];
  /* two of them always give something away */
  let more = '';
  if (top && top[1] > 0.55 && ok) more += ` ${last(top[0])} is out of the door before you've finished.`;
  if (low && low[1] < -0.25) more += ` ${last(low[0])} is looking at his boots.`;
  if (more) {
    if (top && top[1] > 0.55) learn(top[0], tk);
    if (low && low[1] < -0.25) learn(low[0], tk);
  }
  return [pick(T) + more, v, ok];
}
Object.assign(RM.post, { mail, fill, vow: VW.make, remember, fx, check: VW.check });
Object.assign(VW.post, { mail, broken, remember });
RM.post.who = who;
export { pressQ };
