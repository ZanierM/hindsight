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
  number
} from './core.js';
import { SHAPES, STY, pickXI, walking, bench, power, styleOf, HURT, avgRat, eff, goalsFor } from './squad.js';
import * as Z from './season.js';
import * as W from './life.js';
import { STORY, pressQ } from './stories.js';
import { compose } from './year.js';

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
  W.build(world, p, m, o.seed ?? (Math.random() * 2 ** 31) | 0, o.t0);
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
  if (k.mgr && !k.mgr.care && !first) (G.bench ||= []).push(k.mgr);
  const old = k.mgr;
  k.mgr = null;
  G.jobs = G.jobs.filter(j => j.c !== c);
  G.my.rep = Math.round(first ? k.rep - 3 : Math.max(G.my.rep, k.rep - 6));
  G.bd = 58;
  G.fan = 54;
  G.fin = { gate: 0, tv: 0, wages: 0, sold: 0, bought: 0, from: G.day };
  G.my.clubs.push({ c, from: G.day, to: 0, p: 0, w: 0, d: 0, how: '' });
  G.chair = { n: madeUp(W.natOf(k.cc)), of: pick(MONEY) };
  G.out = 0;
  let b = null;
  for (let f = 0; f < SHAPES.length; f++) {
    const xi = pickXI(c, f, { any: 1 }),
      x = power(xi, SHAPES[f].s),
      v = x.o + x.d - [0, 0, 0.6, 1.2, 1.4, 2, 1, 1.4][f] - xi.filter((i, k) => k && i >= 0 && suits(i, SHAPES[f].s[k].p) < 0.93).length * 0.8;
    if (!b || v > b.v) b = { f, v };
  }
  G.tac = { ...STY, sh: b.f, move: {}, arrow: {} };
  G.coh = { [b.f]: 55 };
  k.tac = null;
  auto();
  k.short = 0;
  aim();
  G.bids = [];
  G.offers = [];
  G.talk = {};
  G.scout = [];
  if (first && G.t0 < START) k.bud = roundM(W.budget(k) * rf(0.85, 1.05));
  const pl = Z.place(c),
    t = Z.tab(k.lg).find(x => x.c === c),
    fr = friendlies(),
    n = Z.nextFor(c);
  mail({
    from: 'chair',
    t: first ? 'Welcome. Mind the chair.' : `Welcome to ${k.s}`,
    b: `${old && !old.care && first ? `${old.n} left on the ${ord(dom(G.day - 1))} by mutual consent. The consent was mostly ours. ` : ''}${G.chair.n} here. I made my money in ${G.chair.of} and I have never once looked back, except at the league table. You find us ${t?.p ? `${ord(pl)} with ${t.pts} point${t.pts === 1 ? '' : 's'} from ${t.p}` : 'about to start'}.\n\nWhat I want is simple. ${G.aim.long}\n\nThere is ${money(k.bud)} to spend on players and ${money(Math.max(0, wageRoom()))} a week left for wages. The good parking space is mine.`,
    big: 1
  });
  if (first)
    mail({
      from: 'nish',
      t: "Hi, I'm in the dark room",
      b: `Three things and I'll let you go.\n\nTap the next match on your desk and I'll play it 260 times before you do. You get three “what ifs”.\n\nWhen it's over I play it again without you in it, so we both know if you helped. I'm sorry in advance.\n\nThe whistle at the bottom moves the day on. Everybody's a bit scared of the whistle.`
    });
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
  const k = C(G.me);
  k.tac = null;
  k.xi = null;
  W.newManager(k);
  G.xi = null;
  G.sub = null;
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
  G.xi = pickXI(G.me, G.tac.sh, { rest: 1 });
  G.sub = bench(G.me, G.xi, 9);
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
        const v = eff(j, sl[k].p);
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
  for (const i of bench(G.me, G.xi, 9)) if (G.sub.length < 9 && !G.sub.includes(i)) G.sub.push(i);
  link();
  return ch;
}
export function setShape(f) {
  const G = S.G,
    old = [...G.xi];
  G.tac = { ...G.tac, sh: f, move: {}, arrow: {} };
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
  if (G.inbox.length > 60) G.inbox.length = 60;
  return x;
}
export const unread = () => S.G.inbox.filter(m => !m.read || (m.ch && !m.done)),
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
  return r;
}
/* what choices do */
export function fx(f, m) {
  const G = S.G,
    P = G.P,
    all = G.me >= 0 ? G.sq[G.me] : [];
  if (f.mor) for (const i of all) P.mor[i] = clamp(P.mor[i] + f.mor, 8, 98);
  if (f.him && m?.i != null) P.mor[m.i] = clamp(P.mor[m.i] + Math.round(f.him * (f.mem === 'promise' && fibs() ? 0.35 : 1)), 5, 99);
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
    if (f.mem === 'promise') vow(m.i);
  }
  if (f.rep) G.my.rep = clamp(G.my.rep + f.rep, 20, 95);
  if (f.boost) G.lift = (G.lift || 0) + f.boost;
  if (f.roll) {
    const [p, a, b] = f.roll,
      w = chance(p) ? a : b;
    fx(w[1] || {}, m);
    return w[0];
  }
  if (f.do) return DO[f.do](m, f) || '';
}
const scale = () => Math.max(400, Math.round(8e4 * Math.exp((C(S.G.me).rep - 82) * 0.11)));
export const remember = (i, w, x) => {
  const G = S.G;
  (G.mem[i] ||= []).push([w, G.day, G.me, x]);
  if (G.mem[i].length > 8) G.mem[i].shift();
};
/* you said he'd start. He has written the date down */
const vow = i => {
    const G = S.G;
    (G.vow ||= {})[i] = { d: G.day, by: G.day + 28, st: G.P.st[i] };
  },
  /* the ones you didn't keep, in the last year */
  fibs = () => (S.G.my.fibs || []).filter(d => S.G.day - d < 365).length;
function vows() {
  const G = S.G,
    P = G.P;
  for (const k in G.vow || {}) {
    const i = +k,
      v = G.vow[k];
    if (P.club[i] !== G.me || P.flag[i] & F.GONE) {
      delete G.vow[k];
      continue;
    }
    if (P.st[i] > v.st || (P.st[i] && P.st[i] < v.st)) {
      delete G.vow[k];
      P.mor[i] = clamp(P.mor[i] + 9, 5, 99);
      remember(i, 'kept');
      mail({
        from: 'pat',
        t: `${last(i)} got his start`,
        b: pick([
          `You said ${last(i)} would start, and he started. He's told the lads, he's told his mum and he's told the man at the petrol station. They all believe you now.`,
          `A promise, kept, at this club. ${last(i)} shook my hand by mistake. I've not washed it.`
        ]),
        i
      });
    } else if (P.inj[i] > G.day || P.ban[i] || !Z.nextFor(G.me) || summer()) v.by++;
    else if (G.day > v.by) {
      delete G.vow[k];
      (G.my.fibs ||= []).push(G.day);
      P.mor[i] = clamp(P.mor[i] - 24, 5, 99);
      P.flag[i] |= F.WANTS;
      remember(i, 'broke');
      for (const j of G.sq[G.me]) if (j !== i) P.mor[j] = clamp(P.mor[j] - 2, 5, 99);
      mail({
        from: name(i),
        t: `${last(i)} has brought the date with him`,
        b: `Four weeks ago you gave ${last(i)} your word. He's got it here, on a piece of paper, with the date on it. He hasn't started since. He'd like to leave, and the rest of the dressing room has gone a bit quiet.`,
        i,
        big: 1,
        ch: [
          [
            'Say sorry, and mean it',
            '',
            {
              roll: [
                0.5,
                ["He listens to all of it. He folds the paper up and keeps it, but he listens.", { him: 12 }],
                ["“You said that last time,” he says, and he's right, because it was the same chair.", { him: -3 }]
              ]
            }
          ],
          ['“Things change.”', "“They do,” he says. He's already changed his agent.", { him: -10 }]
        ]
      });
    }
  }
}
const DO = {};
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
    if (G.inbox.some(m => m.id > seen && (m.ch || m.stop || m.big))) return { k: 'mail', n };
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
    things();
    vows();
    daily();
  } else idle();
  G.lift = clamp((G.lift || 0) * 0.97, -0.12, 0.12);
  if (fresh) turn();
}
function printed() {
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
    G.my.rep = clamp(G.my.rep + (w === 'W' ? 0.22 : w === 'L' ? -0.14 : 0), 20, 96);
  }
  G.coh[G.tac.sh] = clamp((G.coh[G.tac.sh] ?? 25) + 4, 0, 100);
  for (const k in G.coh) if (+k !== G.tac.sh) G.coh[k] = Math.max(15, G.coh[k] - 1);
  G.today = [];
  W.playDay(true);
  poach();
  wrap();
}
function things() {
  const G = S.G,
    P = G.P;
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
    if (x.k === 'left' && off.length > 1) continue;
    if (x.k === 'back') {
      if (P.ab[x.i] / 10 > W.levelOf(G.me) - 3)
        mail({
          from: 'anneke',
          t: `${last(x.i)} is back`,
          b: `${name(x.i)} can train again. He's at about seventy per cent and one hundred per cent of the talking.`,
          i: x.i
        });
    } else if (x.k === 'bid') bidMail(x.b);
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
  for (const o of [...G.offers]) if (o.by <= d) reply(o);
  for (const b of G.bids)
    if (b.st === 0 && d - b.d > 6) {
      b.st = -1;
      const m = G.inbox.find(m => m.bid === b.id && !m.done);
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
  if (dow(d) === 1) {
    if (!matchToday()) G.coh[G.tac.sh] = clamp((G.coh[G.tac.sh] ?? 25) + 3, 0, 100);
    find();
  }
  if (dom(d) === 1) review();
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
    if (chance(0.075)) grumble() || story();
    else if (chance(0.125)) story();
  }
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
    sid: s.id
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
function grumble() {
  const G = S.G,
    P = G.P,
    lv = W.levelOf(G.me),
    /* nobody counts the weeks in July: it's how long since the football started, not since the last lot of football */
    lm = G.cp[C(G.me).lg].m.filter(m => m[3] >= 0 && (m[1] === G.me || m[2] === G.me)).map(m => m[0]),
    since = i => G.day - Math.max(P.last[i], P.since[i], Math.min(...lm), (G.t0 ?? START) - 30);
  if (lm.length < 4) return false;
  const c = G.sq[G.me].filter(
    i =>
      P.ab[i] / 10 > lv - 1.5 && P.inj[i] <= G.day && since(i) > 24 && G.day - (G.talk[i] || -99) > 45 && age(i) > 20 && P.p1[i]
  );
  if (!c.length) return false;
  const i = pick(c);
  G.talk[i] = G.day;
  P.mor[i] = clamp(P.mor[i] - 6, 10, 99);
  mail({
    from: name(i),
    t: `${last(i)} wants a word`,
    b: `He's standing in your doorway with his coat on, and it isn't because he's cold. He's not played for ${WORD[clamp(Math.round(since(i) / 7), 3, 12)]} weeks, and he's counted.`,
    i,
    ch: [
      ["You'll start soon. My word.", 'He shakes your hand properly. He will remember the date.', { him: 14, mem: 'promise' }],
      [
        "Train like you mean it, then we'll talk.",
        '',
        {
          roll: [
            0.55,
            ['He nods, takes his coat off and trains like a man being chased.', { him: 5 }],
            ["He looks at the floor. He's counting again.", { him: -7 }]
          ]
        }
      ],
      [
        "There's the door, and there's the window. One's open.",
        'He goes quiet, then goes home, then rings his agent.',
        { him: -14, do: 'wants' }
      ]
    ]
  });
  return true;
}
DO.lendhim = m => {
  const G = S.G,
    P = G.P,
    i = m.i;
  if (P.club[i] !== G.me || P.par[i] >= 0) return 'Too late. He\'s not yours to lend.';
  W.transfer(i, m.c, 0, P.wage[i], 1, ymd(seasonOf(G.day) + 1, 6, 30));
  P.mor[i] = clamp(P.mor[i] + 8, 5, 99);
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
  const w = sum(G.sq[G.me].map(i => G.P.wage[i]));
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
  if (G.bd <= 24 && !G.warn) {
    G.warn = 1;
    mail({
      from: 'chair',
      t: 'The full backing of the board',
      b: `You have the full backing of the board.\n\nI looked up what usually happens after a chairman says that. I'm saying it anyway.`,
      big: 1
    });
  } else if (G.bd > 38) G.warn = 0;
  if (G.bd <= 8 && G.my.clubs.at(-1).p >= 9) {
    sacked();
  }
}
export function sacked(q) {
  const G = S.G,
    k = C(G.me),
    c = G.my.clubs.at(-1);
  G.my.sacks++;
  G.my.rep = clamp(G.my.rep - 5, 20, 95);
  leave('sacked');
  G.fired = { c: G.me, d: G.day, p: c.p, w: c.w, dr: c.d, by: G.chair.n };
  G.me = -1;
  G.over = 1;
  G.offers = [];
  G.bids = [];
  G.out = G.day;
  mail({
    from: 'pat',
    t: 'Your things',
    b: `I've put your things in a box. It's mostly biscuits. The plant is staying, the plant's done nothing wrong.\n\nRing me when you get something. You will get something. Statistically it has to be somebody.`,
    big: 1
  });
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
      c => c.lg !== 'EUR' && c.lg !== 'OUT' && Math.abs(c.rep - G.my.rep) < 7 && c.sec < 60 && !c.mgr?.care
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
  for (const a of G.apps || [])
    if (a.by <= G.day && !a.r) {
      const c = C(a.c),
        p = clamp(0.62 - (c.rep - G.my.rep) * 0.075, 0.03, 0.95);
      a.r = chance(p) ? 1 : -1;
      if (a.r > 0)
        mail({
          from: c.n,
          t: `${c.s} want you`,
          b: `The board of ${c.n} would like to offer you the job. They used the word “unanimous”, which in football means four to three.`,
          ch: [
            [`Take the ${c.s} job`, 'You pack the box again. The biscuits come too.', { do: 'join' }],
            ['Hold out for better', 'You put the phone down and look at the kitchen.', {}]
          ],
          c: a.c,
          big: 1
        });
      else
        mail({
          from: c.n,
          t: `${c.s} say no`,
          b: 'They were very impressed. They have gone in another direction. The direction is a man called Nigel.',
          big: 1
        });
    }
  if (G.apps) G.apps = G.apps.filter(a => !a.r);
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
export const chanceOf = c => clamp(0.62 - (C(c).rep - S.G.my.rep) * 0.075, 0.03, 0.95);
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
    b: `They rang from a withheld number and coughed a lot, but it was ${c.n}. ${/^\d/.test(stands(c.id)) ? `${c.s} are ${stands(c.id)} and need` : `The season hasn't started and ${c.s} already need`} a manager. They would like it to be you.`,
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
    b: `You've won ${nm}. There's a small silver whistle on a block. Every manager who has ever won this lost the next game, but I'm sure you're different.`,
    big: 1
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
  if (f) {
    const ok = met(G.cp[lg].prev);
    G.my.rep = clamp(G.my.rep + (ok ? 2.5 + Math.min(3, (G.aim.n - f) * 0.5) : -1.5), 20, 96);
    W.board(ok ? 14 : -10 - (f - G.aim.n));
    k.bud = roundM(k.bud * (ok ? 1.15 : 0.85));
    mail({
      from: 'chair',
      t: ok ? 'You did it' : 'Well.',
      b: `We finished ${ord(f)}. I asked for this: ${G.aim.s.replace(/^./, c => c.toLowerCase())}. ${ok ? `I've framed the table. The next budget is ${money(k.bud)}, and I am prepared to talk about the parking space.` : `So that didn't happen. I've thought about it on a sun lounger and you may have another go. The budget is ${money(k.bud)}.`}`,
      big: 1,
      ch: [
        ['Spend it on the academy', "Better kids in a couple of years. Pat says he'll be dead by then.", { yo: 9 }],
        ['Spend it on the training ground', 'Two new pitches and a gym with a working light.', { tr: 9 }],
        ['Put it into the transfer pot', 'The money goes in the pot. Agents can smell it from here.', { do: 'pot' }]
      ]
    });
  }
  if (G.bd < 30) G.bd = 34;
  aim();
  auto();
  if (G.bd < 45) G.bd = 45;
  mail({ from: 'chair', t: 'This season', b: G.aim.long, big: 0 });
  G.fin = { gate: 0, tv: 0, wages: 0, sold: 0, bought: 0, from: G.day };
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
  return G.sc[i] ?? 0;
};
export const famous = i => clamp((S.G.P.ab[i] / 10 - 74) / 16, 0, 1);
export function guess(i) {
  const P = S.G.P,
    k = know(i),
    ab = P.ab[i] / 10;
  if (k >= 3) return { lo: Math.round(ab), hi: Math.round(ab), mid: Math.round(ab), k };
  const w = [6, 3, 1.4][k] * (1 - famous(i) * 0.72),
    tall = ((P.ht[i] || 181) - 182) * (k ? 0.16 : 0.05),
    m = ab + (hash(i, 40 + k) - 0.5) * w * 1.3 + clamp(tall, -1.8, 2.4) * (1 - famous(i) * 0.6);
  return { lo: Math.max(30, Math.round(m - w)), hi: Math.min(99, Math.round(m + w)), mid: Math.round(m), k };
}
export const pots = i => {
  const P = S.G.P,
    a = age(i);
  if (a > 25) return null;
  const up = (P.pot[i] - P.ab[i]) / 10 + (hash(i, 44) - 0.5) * (know(i) > 1 ? 2 : 8);
  return up > 11 ? 'Could be anything' : up > 6 ? 'A lot more to come' : up > 2.5 ? 'Some more to come' : 'Close to his best';
};
export function send(i) {
  const G = S.G;
  if (G.scout.length >= 3 || G.scout.some(t => t.i === i)) return false;
  const far = C(G.P.club[i])?.cc === C(G.me).cc ? 0 : 2;
  G.scout.push({ i, by: G.day + 2 + far + ri(0, 2) });
  return true;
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
function report(t) {
  const G = S.G,
    P = G.P,
    i = t.i;
  G.sc[i] = 2;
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
  t.txt = `${hh > 187 ? pick(FRANK.hi) + ' ' : hh < 174 ? pick(FRANK.lo) + ' ' : ''}${pick(FRANK[w])}`;
  mail({ from: 'frank', t: `${name(i)}: my report`, b: t.txt, i, rep: 1, big: 1 });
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
  const out = [];
  for (let n = 0; n < 2600 && out.length < 60; n++) {
    const i = Math.floor(R() * G.np),
      c = P.club[i];
    if (P.flag[i] & F.GONE || c === G.me || P.par[i] >= 0 || !need.some(p => suits(i, p) > 0.96)) continue;
    const a = P.ab[i] / 10;
    if (a < lv - 2.5 || a > lv + 6) continue;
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
  P.par[i] = -1;
  P.back[i] = 0;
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
    w = sum(G.sq[G.me].map(i => G.P.wage[i]));
  return Math.max(0, roundW(Math.max(W.wageCap(C(G.me)), (G.cap0 ||= w * 1.06)) - w));
};
export function bid(i, fee, loan) {
  const G = S.G,
    k = C(G.me);
  if (!loan && fee > k.bud) return "You haven't got it.";
  const o = G.offers.find(o => o.i === i && o.st < 9);
  if (o) {
    o.fee = fee;
    o.loan = loan;
    o.st = 0;
    o.by = G.day + 1;
    o.n++;
    return null;
  }
  G.offers.push({ i, fee, loan, st: 0, by: G.day + (deadlineDay() ? 0 : 1), n: 1, ask: Math.round(W.ask(i) * rf(0.93, 1.12)) });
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
    const lv = W.levelOf(c),
      a = P.ab[i] / 10;
    const ok = a < lv - 1.5 && age(i) < 25 && W.keen(i, G.me) > 0.3 && chance(0.75);
    o.st = ok ? 2 : 8;
    mail({
      from: k.n,
      t: ok ? `${last(i)} can come on loan` : `No loan for ${last(i)}`,
      b: ok
        ? `${k.s} will let ${name(i)} join you until the summer. You pay his wages, they get him back in one piece.`
        : `${k.s} would rather keep ${last(i)} where they can see him.`,
      i,
      big: 1,
      go: ok ? 'deal' : null
    });
    return;
  }
  const r = o.fee / o.ask;
  if (r >= 0.985 || (o.n > 1 && r >= 0.95)) {
    o.st = 2;
    mail({
      from: k.n,
      t: `${k.s} accept`,
      b: `${money(o.fee)} for ${name(i)}: accepted. They answered so quickly that you've started to worry. You can talk to him now. Well, to his agent.`,
      i,
      big: 1,
      go: 'deal'
    });
  } else if (r > 0.7 && o.n < 4) {
    o.st = 1;
    o.ask = roundM(o.ask * rf(0.975, 1.005));
    mail({
      from: k.n,
      t: `${k.s} want more`,
      b: `${k.s} say ${money(o.fee)} is “a conversation starter”. They'd do it at ${money(o.ask)}.`,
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
    k = mine ? clamp(0.55 + P.mor[i] / 200 + W.feel(i), 0.1, 1.15) : W.keen(i, G.me);
  const want = roundW(
    Math.max(P.wage[i] * (mine ? 1.04 : 1.08), f) * (1.34 - k * 0.28) * (P.pot[i] > P.ab[i] + 50 && a < 23 ? 1.12 : 1)
  );
  return (G.talk['t' + i] = {
    d: G.day,
    want,
    open: roundW(want * rf(1.1, 1.24)),
    min: roundW(want * rf(0.9, 0.97)),
    yrs: a > 32 ? 1 : a > 30 ? 2 : a < 22 ? 4 : ri(3, 4),
    pat: W.feel(i) < -0.14 ? 2 : 3,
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
export function haggle(i, wage, yrs) {
  const t = terms(i),
    v = wage * (1 + (yrs === t.yrs ? 0.02 : -0.03 * Math.abs(yrs - t.yrs)));
  if (v >= t.min && (v >= t.want || chance(((v - t.min) / Math.max(1, t.want - t.min)) * 0.8 + 0.15))) return { ok: 1 };
  t.pat--;
  if (t.pat <= 0) {
    t.dead = 1;
    return { ok: 0, end: 1 };
  }
  t.open = roundW(Math.max(t.want, t.open - (t.open - Math.max(wage, t.min)) * rf(0.3, 0.5)));
  return { ok: 0 };
}
export function sign(i, wage, yrs) {
  const G = S.G,
    P = G.P,
    o = offerFor(i);
  if (o?.loan) {
    W.transfer(i, G.me, 0, P.wage[i], 1, ymd(seasonOf(G.day) + 1, 6, 30));
  } else W.transfer(i, G.me, o ? o.fee : 0, wage, yrs);
  G.offers = G.offers.filter(x => x.i !== i);
  delete G.talk['t' + i];
  remember(i, 'signed', o?.fee || 0);
  G.sc[i] = 3;
  G.fan = clamp(G.fan + (P.ab[i] / 10 > W.levelOf(G.me) + 2 ? 4 : 1), 0, 99);
  W.wipe();
}
export function renew(i, wage, yrs) {
  const G = S.G,
    P = G.P;
  P.wage[i] = wage;
  P.end[i] = seasonOf(G.day) + 1 + yrs - 2000 - (month(G.day) < 7 && yrsLeft(i) > 0.6 ? 0 : 0);
  P.mor[i] = clamp(P.mor[i] + 10, 0, 99);
  P.flag[i] &= ~(F.WANTS | F.UNHAPPY);
  delete G.talk['t' + i];
  remember(i, 'renewed');
}
export function release(i) {
  const G = S.G,
    P = G.P,
    c = Math.round(P.wage[i] * 52 * Math.max(0.1, yrsLeft(i)) * 0.45);
  C(G.me).bank -= c;
  for (const j of G.sq[G.me]) P.mor[j] = clamp(P.mor[j] - 1, 5, 99);
  remember(i, 'released');
  moveTo(i, -1);
  P.wage[i] = 0;
  W.wipe();
  return c;
}
export const list = (i, v) => {
  const P = S.G.P;
  P.lst[i] = v;
  if (v) P.mor[i] = clamp(P.mor[i] - 5, 5, 99);
};
export function loanOut(i) {
  const G = S.G,
    P = G.P,
    a = P.ab[i] / 10;
  const o = G.clubs.filter(
    c =>
      !isMe(c.id) &&
      c.lg !== 'OUT' &&
      c.lg !== 'EUR' &&
      c.cc === C(G.me).cc &&
      Math.abs(W.levelOf(c.id) - a) < 3 &&
      G.sq[c.id].length < 29
  );
  if (!o.length) return null;
  const c = pick(o);
  W.transfer(i, c.id, 0, P.wage[i], 1, ymd(seasonOf(G.day) + 1, 6, 30));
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
    b: `${k.n} have offered ${money(b.fee)} for ${name(i)}. ${b.fee > value(i) * 1.15 ? 'Frank has checked the number twice and wants to sell before they do the same.' : b.fee < value(i) * 0.8 ? 'Pat thinks it may be a prank.' : "It's about what he's worth."}`,
    i,
    big: 1,
    bid: b.id,
    ch: [
      [`Sell him for ${money(b.fee)}`, '', { do: 'sell' }],
      ['Ask for more', '', { do: 'more' }],
      ['Not for sale', '', { do: 'keep' }]
    ]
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
  W.transfer(i, b.c, b.fee, roundW(G.P.wage[i] * 1.15), 4);
  remember(i, 'sold', b.fee);
  G.fan = clamp(G.fan - (big ? 7 : 1), 2, 99);
  mend();
  W.wipe();
  return `${n} has cleared his peg. ${big ? 'There are people outside, and they are not here for the tour.' : 'Sheila wants the shirt back.'} ${money(b.fee)} in the bank, ${money(Math.round(b.fee * 0.8))} of it yours to spend.`;
};
DO.more = m => {
  const G = S.G,
    b = live(m);
  if (!b) return LATE;
  const a = roundM(b.fee * rf(1.12, 1.25));
  if (a <= b.max) {
    b.fee = a;
    b.st = 0;
    setTimeoutless(() => bidMail(b.id));
    return `They went away, had a whip-round and came back with ${money(a)}. It's on your desk.`;
  }
  b.st = -1;
  return "They've pulled out. The line went dead in the middle of the word “regrettably”.";
};
const setTimeoutless = f => f();
DO.keep = m => {
  const G = S.G,
    b = live(m),
    P = G.P;
  if (!b) return LATE;
  const i = b.i;
  b.st = -1;
  if (C(b.c).rep > C(G.me).rep + 4 && chance(0.5)) {
    P.mor[i] = clamp(P.mor[i] - 12, 5, 99);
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
export function talk(k, diff, fav) {
  // returns [line, boost]
  const G = S.G,
    exp = fav > 0.55 ? 1 : fav < 0.3 ? -1 : 0;
  const good =
      k === 'fire'
        ? diff < 0 || (diff === 0 && exp > 0)
        : k === 'praise'
          ? diff > 0 || (diff === 0 && exp < 0)
          : k === 'calm'
            ? Math.abs(diff) <= 1
            : true,
    p = k === 'joke' ? 0.45 : good ? 0.78 : 0.28,
    ok = chance(p),
    used = G.lastTalk === k ? 0.5 : 1,
    v = (ok ? 1 : -1) * { calm: 0.035, fire: 0.06, praise: 0.05, joke: 0.07 }[k] * used;
  G.lastTalk = k;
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
  }[k][ok ? 0 : 1];
  return [pick(T), v, ok];
}
export { pressQ };
