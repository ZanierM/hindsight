// Everything that happens between matches: days going by, players growing and fading, managers clinging on, clubs doing business.
import {
  S,
  R,
  RICH,
  ri,
  rf,
  pick,
  chance,
  gau,
  clamp,
  hash,
  sum,
  D0,
  setEpoch,
  START,
  POS,
  PI,
  F,
  PF,
  CAP,
  newPeople,
  age,
  name,
  last,
  C,
  L,
  isMe,
  squad,
  born,
  moveTo,
  number,
  madeUp,
  level,
  value,
  worth,
  fairWage,
  yrsLeft,
  roundM,
  roundW,
  money,
  poss,
  onLoan,
  fitNow,
  ymd,
  year,
  month,
  dom,
  dow,
  seasonOf,
  seasonName,
  resetPool,
  fmt,
  era,
  late,
  rich
} from './core.js';
import * as DL from './deal.js';
import * as OW from './owners.js';
import * as KD from './kids.js';
import * as RV from './rivals.js';
import * as PS from './past.js';
import * as WR from './wire.js';
import * as SU from './summer.js';
import * as RC from './records.js';
import { trait } from './mind.js';
import {
  SHAPES,
  STY,
  pickXI,
  power,
  quick,
  styleOf,
  stamp,
  HURT,
  SOFT,
  hurt,
  frail,
  avgRat,
  eff,
  goalsFor,
  easing,
  medical
} from './squad.js';
import * as Z from './season.js';

const CC = {
  gb: 'England',
  sc: 'Scotland',
  es: 'Spain',
  it: 'Italy',
  de: 'Germany',
  fr: 'France',
  nl: 'Netherlands',
  pt: 'Portugal',
  be: 'Belgium',
  tr: 'Turkey',
  gr: 'Greece',
  at: 'Austria',
  ch: 'Switzerland',
  dk: 'Denmark',
  hr: 'Croatia',
  sa: 'Saudi Arabia',
  au: 'Australia',
  no: 'Norway',
  se: 'Sweden',
  us: 'United States',
  mx: 'Mexico',
  br: 'Brazil',
  ar: 'Argentina',
  co: 'Colombia',
  cl: 'Chile',
  jp: 'Japan',
  sk: 'Slovakia',
  az: 'Azerbaijan',
  ua: 'Ukraine',
  cz: 'Czechia',
  am: 'Armenia',
  si: 'Slovenia',
  hu: 'Hungary',
  il: 'Israel',
  pl: 'Poland',
  bg: 'Bulgaria',
  cy: 'Cyprus',
  ba: 'Bosnia',
  rs: 'Serbia',
  al: 'Albania',
  ge: 'Georgia',
  ad: 'Andorra',
  kz: 'Kazakhstan',
  lt: 'Lithuania',
  fi: 'Finland',
  gi: 'Gibraltar',
  lv: 'Latvia',
  ro: 'Romania',
  md: 'Moldova',
  is: 'Iceland',
  ie: 'Ireland',
  wa: 'Wales'
};
export const country = cc => CC[cc] || cc,
  natOf = cc => {
    const k = S.nat.indexOf(CC[cc] || '');
    return k < 0 ? S.nat.indexOf('England') : k;
  };

// ---------- the world as it stood on Monday 28 December 2026, or on 1 July with nobody having kicked anything
export function build(world, playersCsv, matchesCsv, seed = 1, t0 = START, old = null) {
  setEpoch(old?.y);
  const fresh = t0 < START,
    Y = old?.y || 2026,
    w0 = Object.fromEntries(world),
    w = old ? PS.dress(w0, old) : w0,
    P = newPeople(),
    G = (S.G = {
      v: 1,
      seed: seed | 0,
      day: t0,
      t0,
      me: -1,
      P,
      names: [],
      np: 0,
      n0: 0,
      free: [],
      sq: [],
      clubs: [],
      lg: {},
      cp: {},
      inbox: [],
      mid: 1,
      album: [],
      hist: {},
      news: [],
      jobs: [],
      deals: [],
      bids: [],
      mem: {},
      year: Y,
      ...(old ? { y0: Y, past: { id: old.id, real: old.real } } : {})
    });
  S.nat = w.nations;
  resetPool();
  G.clubs = w.clubs.map(([n, s, k, lg, kit, gr, cap, rep, cc], id) => ({ id, n, s, k, lg, kit, gr, cap, rep, cc }));
  G.sq = G.clubs.map(() => []);
  if (old) {
    playersCsv = PS.crowd(playersCsv, w, old);
    matchesCsv = '';
  }
  const rows = playersCsv.split('\n');
  for (let r = 1; r < rows.length; r++) {
    if (!rows[r]) continue;
    const c = rows[r].split(','),
      i = G.np++;
    G.names[i] = c[0];
    P.born[i] = +c[1];
    P.nat[i] = +c[2];
    const p = c[3].split('/').map(x => PI[x]);
    P.p1[i] = p[0];
    P.p2[i] = p[1] ?? 99;
    P.p3[i] = p[2] ?? 99;
    P.foot[i] = c[4] === 'L' ? 0 : c[4] === 'B' ? 2 : 1;
    P.ht[i] = +c[5] || 176 + Math.floor(hash(i, 3) * 14) + (p[0] === 0 || p[0] === 2 ? 7 : 0);
    P.club[i] = +c[6];
    P.no[i] = +c[7];
    P.ab[i] = +c[8];
    P.pot[i] = +c[9];
    P.end[i] = +c[10];
    P.par[i] = c[11] === '' ? -1 : +c[11];
    P.back[i] = c[11] === '' ? 0 : 365;
    if (!fresh) {
      P.apps[i] = +c[12];
      P.st[i] = +c[13];
      P.mins[i] = +c[14];
      P.gls[i] = +c[15];
      P.ast[i] = +c[16];
      P.yel[i] = +c[17];
      P.red[i] = +c[18];
      P.capps[i] = P.apps[i];
      P.cgls[i] = P.gls[i];
    }
    P.caps[i] = Math.min(255, +c[20]);
    P.flag[i] = F.REAL | (+c[21] ? F.EST : 0);
    P.fit[i] = 86 + Math.floor(hash(i, 5) * 12);
    P.mor[i] = 58 + Math.floor(hash(i, 6) * 18);
    P.form[i] = 65;
    /* a few good men have no club at all */
    if (P.club[i] >= 0) G.sq[P.club[i]].push(i);
  }
  G.n0 = G.np;
  for (const l of w.leagues) {
    /* copies, always: the same files start the next career too */
    G.lg[l.id] = { id: l.id, name: l.name, cc: l.cc, tier: l.tier, cal: l.cal, teams: [...l.teams] };
    if (w.halves?.[l.id]) G.lg[l.id].halves = w.halves[l.id].map(h => [...h]);
    G.cp[l.id] = {
      id: l.id,
      name: l.name,
      t: 'L',
      cc: l.cc,
      m: [],
      teams: [...l.teams],
      y: l.cal === 'S' ? Y + 1 : Y,
      v: 1,
      done: 0
    };
  }
  G.lg.EUR = {
    id: 'EUR',
    name: 'Rest of Europe',
    cc: 'eu',
    tier: 1,
    cal: 'A',
    teams: G.clubs.filter(c => c.lg === 'EUR').map(c => c.id)
  };
  /* points taken off for things nobody wants to talk about */
  for (const [c, n, start] of w.ded || []) if (!fresh || start) (G.cp[G.clubs[c].lg].ded ||= {})[c] = n;
  const undated = {};
  for (const r of matchesCsv.split('\n').slice(1)) {
    if (!r) continue;
    const [l, d, a, b, h, x] = r.split(',');
    if (d === '') (undated[l] ||= []).push([+a, +b]);
    else G.cp[l].m.push([+d, +a, +b, fresh || h === '' ? -1 : +h, fresh || x === '' ? -1 : +x, 0]);
  }
  Z.index();
  for (const id in undated) {
    const u = undated[id],
      full = u.length > 40;
    if (full) {
      // a whole second half to lay out: weekends, everyone once a round
      const left = [...u],
        q = G.cp[id],
        n = q.teams.length / 2;
      let d = id === 'JPN1' ? ymd(2027, 2, 20) : ymd(2027, 1, 9),
        guard = 0;
      while (left.length && guard++ < 90) {
        const used = new Set();
        for (let k = 0; k < left.length && used.size < n * 2; k++) {
          const [a, b] = left[k];
          if (used.has(a) || used.has(b)) continue;
          used.add(a);
          used.add(b);
          Z.add(id, [d + (k % 3 === 0 ? 1 : 0), a, b, -1, -1, 0]);
          left.splice(k--, 1);
        }
        d += guard % 3 === 0 ? 4 : guard % 3 === 1 ? 3 : 7;
        while (dow(d) !== 6 && dow(d) !== 3) d++;
      }
    } else for (const [a, b] of u) Z.add(id, [Z.free(a, b, START + 12), a, b, -1, -1, 0]);
  }
  for (const id in G.lg) if (G.cp[id] && (G.lg[id].cal === 'S' || old)) Z.makeLeague(id, G.lg[id].cal === 'S' ? Y + 1 : Y);
  Z.index();
  if (fresh) for (const cc in Z.CUPS) Z.makeCup(cc, Y);
  // the real draws for the domestic cups
  const CID = {
    'FA Cup': 'FAC',
    'EFL Cup': 'EFL',
    'Copa del Rey': 'CDR',
    'Coppa Italia': 'COP',
    'DFB-Pokal': 'DFB',
    'Coupe de France': 'CDF',
    'KNVB Beker': 'KNV',
    'Taça de Portugal': 'TDP',
    'Scottish Cup': 'SCP',
    'ÖFB-Cup': 'OFB',
    'Swiss Cup': 'SFV'
  };
  for (const c of fresh ? [] : w.cups) {
    const def = Object.values(Z.CUPS)
        .flat()
        .find(x => x[0] === CID[c.name]),
      q = (G.cp[def[0]] = {
        id: def[0],
        name: c.name,
        t: 'K',
        cc: c.cc,
        m: [],
        teams: [],
        rd: [],
        y: 2026,
        v: 1,
        names: { FAC: ['Third round', 'Fourth round', 'Fifth round'], SCP: ['Fourth round', 'Fifth round'] }[def[0]],
        days: def[3].map(([m, d, wd]) => {
          const e = ymd(m >= 7 ? 2026 : 2027, m, d);
          return e - ((dow(e) - wd + 7) % 7);
        })
      }),
      r = { n: c.round, ties: [], thru: [] };
    q.rd.push(r);
    const who = (t, day) => {
      if (typeof t === 'number') return t;
      return visitors(t, c.cc, c.guest);
    };
    if (c.two) {
      const seen = new Set();
      for (const [d, a, b] of c.ties) {
        const key = [a, b].sort().join();
        if (seen.has(key)) continue;
        seen.add(key);
        const e = c.ties.find(x => x[1] === b && x[2] === a);
        const m1 = Z.add(q.id, [d, a, b, -1, -1, 1, '']),
          m2 = Z.add(q.id, [e[0], b, a, -1, -1, 1, 'b']);
        r.ties.push([a, b, m1, m2, -1]);
      }
    } else
      for (const [d, a, b] of c.ties) {
        const x = who(a),
          y = who(b);
        r.ties.push([x, y, Z.add(q.id, [Math.max(d, START + 1), x, y, -1, -1, 1, '']), -1, -1]);
      }
    q.teams = r.ties.flatMap(t => [t[0], t[1]]);
    if (c.name === 'EFL Cup') q.days = [ymd(2027, 1, 12), ymd(2027, 2, 28)];
  }
  // Europe, mid-campaign
  const eu = [
    ymd(2027, 2, 16),
    ymd(2027, 2, 23),
    ymd(2027, 3, 9),
    ymd(2027, 3, 16),
    ymd(2027, 4, 6),
    ymd(2027, 4, 13),
    ymd(2027, 4, 27),
    ymd(2027, 5, 4)
  ];
  if (old) for (const id in w.euro) Z.makeEurope(id, w.euro[id].teams, Y);
  for (const id in old ? {} : w.euro) {
    const e = w.euro[id],
      q = (G.cp[id] = { id, name: Z.eun(id, Y), t: 'E', m: [], teams: [...e.teams], rd: [], y: 2026, v: 1, ko: eu });
    for (const [r, d, a, b, h, x] of e.res) q.m.push([d, a, b, fresh ? -1 : h, fresh ? -1 : x, r]);
    for (const [r, d, a, b] of e.fix) q.m.push([d, a, b, -1, -1, r]);
  }
  Z.index();
  if (fresh) fixClashes();
  for (const id of ['UCL', 'UEL', 'UECL']) Z.euroCheck(G.cp[id]);
  Z.index();
  if (old) PS.settle(w, old);
  // managers, money, moods
  const rnk = {};
  for (const id in G.lg)
    if (id !== 'EUR') {
      byRated(G.lg[id].teams).forEach(([, c], k) => (rnk[c] = k + 1));
    }
  for (const c of G.clubs) {
    c.exp = rnk[c.id] || 1;
    const lv = level(c.id);
    for (const i of G.sq[c.id]) P.wage[i] = roundW(fairWage(P.ab[i] / 10, c.lg, age(i)) * (0.82 + hash(i, 9) * 0.45));
    c.bud = roundM(budget(c) * (fresh ? rf(0.4, 0.6) : 0.42)); // in July most of this summer's money has already gone on the players who are here
    c.bank = roundM(budget(c) * (0.3 + hash(c.id, 4)));
    c.yo = clamp(Math.round(30 + (c.rep - 45) * 1.15 + (hash(c.id, 8) - 0.5) * 26), 10, 95);
    c.tr = clamp(Math.round(32 + (c.rep - 45) * 1.2 + (hash(c.id, 9) - 0.5) * 14), 10, 96);
    newManager(c, true);
    const q = G.cp[c.lg];
    if (q && q.m.some(m => m[3] >= 0)) {
      const pl = Z.place(c.id),
        t = Z.tab(c.lg).find(x => x.c === c.id);
      c.sec = clamp(62 - (pl - c.exp) * 3.4 * (20 / q.teams.length) + gau(0, 6), 8, 96);
    } else c.sec = fresh ? clamp(63 + gau(0, 8), 40, 88) : 65;
  }
  for (let i = 0; i < G.np; i++)
    if (P.apps[i]) {
      const c = C(P.club[i]),
        t = G.cp[c.lg] && Z.tab(c.lg).find(x => x.c === c.id),
        g = P.mins[i] / 90 || 1,
        gd = t && t.p ? (t.f - t.a) / t.p : 0,
        r = clamp(
          6.55 + gd * 0.28 + (P.gls[i] / g) * 0.75 + (P.ast[i] / g) * 0.55 + (hash(i, 12) - 0.5) * 0.3 + (P.p1[i] < 5 ? 0.12 : 0),
          5.8,
          8.6
        );
      P.last[i] =
        P.st[i] > 8
          ? START - 1 - Math.floor(hash(i, 31) * 3)
          : P.st[i] > 2
            ? START - 3 - Math.floor(hash(i, 31) * 22)
            : START - 8 - Math.floor(hash(i, 31) * 60);
      P.rat[i] = Math.round(P.apps[i] * r * 10);
      P.form[i] = clamp(Math.round(r * 10), 45, 88);
    }
  /* spring-to-autumn leagues have just finished: those numbers belong to last year */
  if (!fresh) for (const id in G.lg) if (G.lg[id].cal === 'S') resetSeason(G.lg[id].teams.flatMap(c => G.sq[c]));
  // some are carrying knocks as the new year comes round
  for (let i = 0; i < G.np && !fresh; i++)
    if (hash(i, 21) < 0.055) {
      const k = [0, 1, 2, 3, 4, 5, 6, 9, 10, 11, 12][Math.floor(hash(i, 22) * 11)];
      P.inj[i] = START + Math.ceil(hash(i, 23) * HURT[k][2] * 0.8);
      P.why[i] = k;
      P.fit[i] = 70;
    }
  mould();
  if (G.y0) G.er = 1;
  return G;
}
/* careers that began in another summer before anybody noticed they were paying this summer's prices. Everything shrinks together, so
   nobody's richer or poorer than he was, and offers written in the old money go in the bin */
export function oldMoney() {
  const G = S.G,
    P = G.P;
  if (!G.y0 || G.er) return false;
  G.er = 1;
  const f = era('fee');
  for (const c of G.clubs) {
    const was = RICHN[c.lg] || 0.75,
      x = (f * purseOf(c.lg)) / was,
      w = (era('pay') * rich(c.lg)) / (RICH[c.lg] ?? 0.72);
    c.bud = roundM(Math.max(0, (c.bud || 0) * x));
    c.bank = Math.round((c.bank || 0) * x);
    for (const i of G.sq[c.id]) P.wage[i] = Math.max(100, roundW(P.wage[i] * w));
    if (isMe(c.id) && G.my.con) G.my.con.w = roundW(G.my.con.w * w);
  }
  for (const k in G.cl || {}) {
    const x = G.cl[k];
    if (x.rel) x.rel = roundM(x.rel * f);
    if (x.bon) x.bon.amt = roundM(x.bon.amt * f);
    if (x.bb) x.bb.f = roundM(x.bb.f * f);
    if (x.so) x.so.paid = roundM(x.so.paid * f);
  }
  for (const d of G.due || [])
    for (const k of ['v', 'f', 'fee', 'amt']) if (typeof d[k] === 'number' && d[k] > 1000) d[k] = roundM(d[k] * f);
  for (const k in G.lo || {}) for (const q of ['f', 'fee']) if (G.lo[k][q] > 1000) G.lo[k][q] = roundM(G.lo[k][q] * f);
  for (const b of G.bids) if (b.st === 0) b.st = -1;
  for (const m of G.inbox)
    if (m.ch && !m.done && (m.bid != null || m.go === 'deal')) {
      m.done = m.read = 1;
      m.said = ['', 'Withdrawn. They’d put the wrong number of noughts on it.'];
    }
  G.offers = [];
  G.talk = {};
  if (G.fin) for (const k in G.fin) if (k !== 'from' && typeof G.fin[k] === 'number') G.fin[k] = Math.round(G.fin[k] * f);
  return true;
}
/* a side from outside the forty leagues: a name, a ground and eighteen people who also have jobs */
export function visitors(n, cc, lv) {
  const G = S.G,
    f = G.clubs.find(c => c.n === n && c.lg === 'OUT');
  if (f) {
    crew(f, lv);
    return f.id;
  }
  const id = G.clubs.length,
    s = n.length > 14 ? n.split(' ')[0] : n;
  const c = {
    id,
    n,
    s,
    k: n
      .replace(/[^A-Za-z]/g, '')
      .slice(0, 3)
      .toUpperCase(),
    lg: 'OUT',
    kit: pick(['p r w w r', 'p b w w b', 's k w k k', 'p g w w g', 'p a k k a', 'h b w w b', 'p m w w m']),
    gr: '',
    cap: ri(18, 60) * 100,
    rep: lv - 6,
    cc,
    bud: 0,
    bank: 0,
    yo: 10,
    tr: 10,
    exp: 1,
    sec: 60
  };
  G.clubs.push(c);
  G.sq.push([]);
  G.lg.OUT ||= { id: 'OUT', name: 'Non-league', cc: '', tier: 9, cal: 'A', teams: [] };
  crew(c, lv);
  newManager(c, true);
  return id;
}
Z.onGuest(visitors);
/* eighteen people who also have jobs, or as many as it takes to get back to eighteen */
function crew(c, lv) {
  const G = S.G,
    nt = natOf(c.cc),
    n = new Array(10).fill(0);
  for (const i of G.sq[c.id]) n[G.P.p1[i]]++;
  for (const p of [0, 0, 1, 3, 2, 2, 2, 4, 5, 5, 6, 7, 8, 9, 9, 5, 1, 7]) {
    if (n[p]-- > 0) continue;
    born({
      name: madeUp(nt),
      born: G.day + 16983 - Math.round(rf(19, 35) * 365),
      nat: nt,
      pos: [p],
      ht: 176 + ri(0, 14),
      club: c.id,
      ab: clamp(gau(lv, 2.4), 38, 70),
      pot: 0,
      end: year(G.day) - 1998,
      wage: 250
    });
  }
}
export const budget = c =>
  4e7 *
  purseOf(c.lg) *
  era('fee') *
  Math.exp((Math.min(c.rep, 90) - 82) * 0.15) *
  (c.rep < 75 ? Math.exp((c.rep - 75) * 0.085) : 1);
/* television pays for a lot of left-backs: what even the smallest club in the division has to spend */
const FLOOR = { ENG1: 6.5e7, ESP1: 1e7, ITA1: 1.6e7, GER1: 1.4e7, FRA1: 9e6, ENG2: 3e6 };
/* the same purse, twenty years earlier: Italy and Spain could keep up, and nobody had heard from Riyadh */
const RICHO = { ENG1: 1.35, ENG2: 0.75, ESP1: 1.15, ITA1: 1.15, GER1: 0.9, FRA1: 0.85, SAU1: 0.3, USA1: 0.25, TUR1: 0.9 },
  FLOORO = { ENG1: 4.5e7, ESP1: 1.4e7, ITA1: 1.8e7, GER1: 1.4e7, FRA1: 1.1e7, ENG2: 4e6 },
  mix = (a, b) => (S.G.y0 ? a + (b - a) * late() : b),
  floorOf = lg => (FLOOR[lg] ? mix(FLOORO[lg], FLOOR[lg]) * era('fee') : 0);
export const purseOf = lg => mix(RICHO[lg] ?? 0.75, RICHN[lg] || 0.75);
const RICHN = { ENG1: 1.5, ENG2: 1.1, ESP1: 0.95, ITA1: 0.9, GER1: 0.95, FRA1: 0.8, SAU1: 2.4, USA1: 1.1, TUR1: 1.0 };
export const windowOpen = (d = S.G.day) => {
    const m = month(d),
      x = dom(d);
    return m === 1 || (m === 2 && x === 1) || m === 7 || m === 8 || (m === 9 && x === 1);
  },
  deadline = d => {
    const y = seasonOf(d);
    return d <= ymd(y, 9, 1) ? ymd(y, 9, 1) : ymd(y + 1, 2, 1);
  },
  daysLeft = () => deadline(S.G.day) - S.G.day;

// ---------- managers. Every one of them is made up.
const TAGS = [
  'a talker',
  'a shouter',
  'a thinker',
  'a tinkerer',
  'a survivor',
  'a motivator',
  'a pragmatist',
  'a purist',
  'a gambler',
  'a disciplinarian',
  'a firefighter',
  'a charmer'
];
export function newManager(c, start) {
  const G = S.G;
  let best = null;
  const lgn = natOf(c.cc);
  for (let k = 0; k < 3; k++) {
    const f = [1, 1, 1, 0, 0, 0, 2, 3, 4, 5, 6, 7][ri(0, 11)],
      p = power(pickXI(c.id, f, { any: 1 }), SHAPES[f].s),
      v = p.o + p.d + gau(0, 1);
    if (!best || v > best.v) best = { f, v };
  }
  const nt = chance(0.62) ? lgn : natOf(pick(['es', 'it', 'pt', 'de', 'ar', 'fr', 'nl', 'dk', 'gb', 'hr']));
  const t = () => {
    const x = R();
    return x < 0.27 ? -1 : x > 0.73 ? 1 : 0;
  };
  let m = null;
  if (!start && G.bench?.length) {
    const j = G.bench.findIndex(x => Math.abs(x.rep - c.rep) < 9);
    if (j >= 0 && chance(0.7)) m = G.bench.splice(j, 1)[0];
  }
  if (!m && !start) m = RV.oldBoy(c);
  m = m || {
    n: madeUp(nt),
    nat: nt,
    age: ri(36, 66),
    rep: Math.round(c.rep + gau(0, 4)),
    tag: pick(TAGS),
    won: 0,
    id: start ? RV.think() : WR.think(RV.think)
  };
  m.f = best.f;
  /* what he believes comes with him. The rest is whatever he had for breakfast */
  if (m.id) m.st = { ...RV.IDEAS[m.id].st, ment: RV.IDEAS[m.id].st.ment || (chance(0.7) ? 0 : t()) };
  else m.st ||= { ment: chance(0.6) ? 0 : t(), press: t(), line: t(), direct: t(), width: t(), tempo: t() };
  m.since = start ? G.day - ri(20, 1500) : G.day;
  m.p = m.w = m.d = 0;
  c.mgr = m;
  if (!start) {
    c.sec = 66;
    /* everybody runs about for the new man, for a while */
    c.bz = Math.max(c.bz || 0, 0) * 0.3 + 0.7;
  }
  return m;
}
export function odds(sec) {
  // the bookmakers' view of who goes next
  const T = [
    [11, '1/5'],
    [17, '1/3'],
    [22, 'Evens'],
    [28, '2/1'],
    [33, '9/2'],
    [38, '7/1'],
    [44, '10/1'],
    [50, '16/1'],
    [57, '25/1'],
    [64, '40/1'],
    [74, '66/1'],
    [84, '100/1'],
    [101, '250/1']
  ];
  return T.find(t => sec < t[0])[1];
}
export const race = id =>
  L(id)
    .teams.map(c => ({ c, sec: isMe(c) ? S.G.bd + 8 : C(c).sec, n: isMe(c) ? S.G.my.n : C(c).mgr?.n }))
    .sort((a, b) => a.sec - b.sec);
/* a chair with nobody in it. How: 'sack', 'poach' by somebody bigger, or 'leave' */
function vacate(c, how, to) {
  const G = S.G,
    old = c.mgr;
  if (how !== 'poach') {
    (G.bench ||= []).push(old);
    if (G.bench.length > 60) G.bench.shift();
  }
  note({ k: how, c: c.id, n: old.n, d: G.day, to });
  c.mgr = {
    n: 'Caretaker',
    f: old.f,
    st: { ...old.st },
    since: G.day,
    care: 1,
    rep: c.rep - 8,
    nat: old.nat,
    age: 45,
    tag: 'keeping the seat warm',
    p: 0,
    w: 0,
    d: 0
  };
  c.sec = 50;
  G.jobs.push({ c: c.id, d: G.day, by: G.day + ri(6, 16) });
}
/* June: the season's over, everybody has seen the table, and somebody has to carry a box to a car */
function reckoning() {
  const G = S.G;
  for (const id in G.lg) {
    if (id === 'EUR' || id === 'OUT') continue;
    const q = G.cp[id],
      t = q?.final;
    if (!t || !Z.turns(id)) continue;
    WR.judge(id, t);
    t.forEach((c, k) => {
      const x = C(c);
      if (isMe(c) || !x.mgr || x.mgr.care || x.lg !== id || G.day - x.mgr.since < 100) return;
      /* it goes on his record, whoever's record it is */
      x.mgr.rep = clamp((x.mgr.rep ?? x.rep) + clamp((x.exp - k - 1) * 0.35, -3, 4), 35, 95);
      const late = ((k + 1 - x.exp) * 20) / t.length,
        p = (late > 6 ? 0.5 : late > 3 ? 0.22 : 0) + ((q.dn || []).includes(c) ? 0.3 : 0) + (x.sec < 30 ? 0.2 : 0);
      if (chance(p)) vacate(x, 'sack');
      else if (chance(0.05)) vacate(x, 'leave');
    });
  }
}
function sackings() {
  const G = S.G;
  for (const c of G.clubs) {
    if (isMe(c.id) || c.lg === 'EUR' || c.lg === 'OUT') continue;
    if (!c.mgr.care && G.day - c.mgr.since > 45 && c.sec < 28 && chance(c.sec < 17 ? 0.6 : 0.24)) vacate(c, 'sack');
  }
  for (let k = G.jobs.length - 1; k >= 0; k--) {
    const j = G.jobs[k];
    if (G.day >= j.by) {
      G.jobs.splice(k, 1);
      if (!isMe(j.c)) {
        const c = C(j.c),
          /* somebody doing well at a smaller club, who picks up on the second ring */
          up = chance(0.3)
            ? G.clubs.filter(
                x =>
                  !isMe(x.id) &&
                  x.lg !== 'EUR' &&
                  x.lg !== 'OUT' &&
                  x.mgr &&
                  !x.mgr.care &&
                  x.rep < c.rep - 2 &&
                  x.rep > c.rep - 13 &&
                  x.sec > 74 &&
                  G.day - x.mgr.since > 240 &&
                  (x.cc === c.cc || chance(0.12))
              )
            : [];
        if (up.length) {
          const x = pick(up),
            m = { ...x.mgr, since: G.day, p: 0, w: 0, d: 0, rep: Math.round((x.mgr.rep + c.rep) / 2) };
          vacate(x, 'poach', c.id);
          c.mgr = m;
          c.sec = 66;
        } else {
          const m = newManager(c);
          note({ k: 'hire', c: j.c, n: m.n, d: G.day, ...(m.old ? { old: 1 } : {}) });
          if (m.my) {
            delete m.my;
            (G.post ||= []).push({
              from: m.n,
              t: "I've got one of my own",
              b: `${c.n} have given me the job. I've got an office, and a whistle, and I stood in front of them this morning and your voice came out. I even did the pause. ${m.id ? `We're going to ${RV.IDEAS[m.id].n.toLowerCase()}.` : ''} If we ever play you, I'll know what you're going to say at half-time. I might say it first.`
            });
          }
        }
      }
    }
  }
}
export function note(x) {
  const G = S.G;
  G.news.push(x);
  if (G.news.length > 220) G.news.splice(0, 60);
}

// ---------- what a result does to everybody
export function settle(id, k, r) {
  // r: {h,w,ev,pens,xa?,xb?}
  const G = S.G,
    q = G.cp[id],
    m = q.m[k];
  m[3] = r.h;
  m[4] = r.w;
  q.v = (q.v || 0) + 1;
  if (q.t === 'F') {
    /* it doesn't count. They still like winning it */
    for (const i of G.sq[G.me] || [])
      if (G.P.last[i] === G.day) G.P.mor[i] = clamp(G.P.mor[i] + (r.h === r.w ? 0 : r.h > r.w === isMe(m[1]) ? 2 : -1), 10, 96);
    if (isMe(m[1])) gate(q, m);
    return null;
  }
  const [, a, b] = m,
    A = C(a),
    B = C(b),
    gd = r.h - r.w,
    ex = clamp((A.rep - B.rep) * 0.055 + 0.12, -1, 1),
    res = Math.sign(gd);
  const imp = q.t === 'L' ? 1 : 0.7;
  for (const [c, s] of [
    [A, 1],
    [B, -1]
  ]) {
    const d = (res * s - ex * s) * 5.9 * imp;
    c.sec = clamp((c.sec ?? 60) + d * (c.lg === 'EUR' ? 0 : 1), 2, 99);
    if (c.mgr) {
      c.mgr.p++;
      if (res * s > 0) c.mgr.w++;
      else if (!res) c.mgr.d++;
    }
    for (const i of G.sq[c.id]) {
      const P = G.P;
      P.mor[i] = clamp(
        P.mor[i] + (res * s > 0 ? 3 : res * s < 0 ? -3 : 0) * (P.last[i] === G.day ? 1 : 0.5) + (P.mor[i] < 60 ? 0.6 : -0.4),
        10,
        96
      );
      if (P.ban[i] && P.last[i] !== G.day && q.t === 'L') P.ban[i]--;
    }
  }
  if (isMe(a) || isMe(b)) {
    const s = isMe(a) ? 1 : -1,
      d = res * s - ex * s;
    /* a new man gets a dozen games before they start counting properly */
    const grace = clamp(0.45 + (G.my.clubs.at(-1)?.p ?? 20) * 0.046, 0.45, 1);
    board(d * (d > 0 ? 3.2 : 3.7 * grace) * (q.t === 'L' ? 1 : q.t === 'E' ? 0.95 : 0.65));
    G.fan = clamp((G.fan ?? 55) + d * 3.4 + (Math.abs(gd) > 2 ? res * s * 1.5 : 0) + (56 - (G.fan ?? 55)) * 0.04, 3, 99);
    G.my.p++;
    if (res * s > 0) G.my.w++;
    else if (!res) G.my.d++;
    G.my.gf += s > 0 ? r.h : r.w;
    G.my.ga += s > 0 ? r.w : r.h;
    if (s > 0) gate(q, m);
  }
  let t = null;
  if (q.t !== 'L' && !(q.t === 'E' && m[5] < 50)) t = Z.cupAfter(id, k, r);
  return t;
}
export const board = d => {
  const G = S.G;
  G.bd = clamp(G.bd + d, 0, 100);
};
/* how full the ground is: the division, the mood, the size of the night and, in July, whether anybody famous has come */
export const full = (c, q, fan = 55, m) =>
  clamp(
    ({ 1: ['ENG1', 'GER1', 'ESP1', 'ITA1', 'FRA1', 'NED1'].includes(c.lg) ? 0.94 : 0.7, 2: 0.72, 3: 0.57, 4: 0.5, 5: 0.42 }[
      L(c.lg)?.tier
    ] || 0.6) +
      (fan - 55) * 0.005 +
      (q?.t === 'E' ? 0.1 : q?.t === 'K' ? -0.05 : 0) +
      (q?.t === 'F' && m ? clamp((C(m[1] === c.id ? m[2] : m[1]).rep - c.rep) * 0.035, -0.1, 0.8) - 0.3 : 0),
    0.22,
    0.995
  );
function gate(q, m) {
  const G = S.G,
    c = C(G.me),
    n = Math.round(c.cap * full(c, q, G.fan, m));
  const tk = { 1: 42, 2: 27, 3: 24, 4: 22, 5: 23 }[L(c.lg)?.tier] || 20;
  const v = Math.round(n * tk * era('all') * (c.cc === 'gb' ? 1 : 0.8) * (q.t === 'F' ? 0.4 : 1));
  G.gate = n;
  c.bank += v;
  G.fin.gate += v;
}

// ---------- a day
export function playDay(skipMe = true) {
  const G = S.G,
    out = [],
    done = new Set();
  for (const [id, k] of [...Z.matchesOn(G.day)]) {
    const q = G.cp[id],
      m = q.m[k];
    if (m[3] >= 0 || m[0] !== G.day || q.t === 'F') continue;
    if (skipMe && (isMe(m[1]) || isMe(m[2]))) continue;
    const ko = q.t === 'K' || (q.t === 'E' && m[5] > 50),
      tie = ko ? q.rd.at(-1).ties.find(t => t[2] === k || t[3] === k) : null;
    let agg = null,
      dec = ko && (!tie || tie[3] < 0);
    if (tie && tie[3] === k) {
      const f = q.m[tie[2]];
      agg = [f[4], f[3]];
      dec = true;
    }
    const r = quick(m[1], m[2], { ko: dec, agg, neutral: m[6] === 'n', rest: 1, id });
    const t = settle(id, k, r);
    done.add(id);
    out.push({ id, k, r, t });
  }
  for (const id of done) after(id);
  return out;
}
export function after(id) {
  const G = S.G,
    q = G.cp[id];
  if (q.t === 'F') return;
  if (q.t === 'L') {
    for (const x of Z.leagueCheck(id)) milestone(x);
  } else if (q.t === 'E') {
    if (Z.euroCheck(q)) milestone({ k: 'eukodraw', id });
    else if (q.rd.length) {
      const r = Z.nextRound(q);
      if (r) milestone({ k: r === 'won' ? 'cupwon' : 'draw', id, c: q.win });
    }
  } else {
    const r = Z.nextRound(q);
    if (r) milestone({ k: r === 'won' ? 'cupwon' : 'draw', id, c: q.win });
    const pl = id.match(/^(\w+)P$/);
    if (r === 'won' && pl && G.lg[pl[1]]) for (const x of Z.leagueCheck(pl[1])) milestone(x);
  }
}
const hooks = [];
export const onMilestone = f => hooks.push(f);
const milestone = x => {
  note({ ...x, d: S.G.day });
  if (x.k === 'cupwon' || x.k === 'champ') {
    const y = seasonName(seasonOf(S.G.day));
    (S.G.hist[x.id] ||= []).push([y, x.c, x.id in S.G.cp ? (S.G.cp[x.id].run ?? null) : null]);
  }
  hooks.forEach(f => f(x));
};

/* what sort of week your lot are having. Set on the training ground (drill.js) */
export const TRAIN = { rec: 1, inj: 1, kids: 0 };
export function night() {
  // the day turns over
  const G = S.G,
    P = G.P;
  G.day++;
  const w = dow(G.day),
    m = month(G.day),
    d = dom(G.day);
  for (let i = 0; i < G.np; i++)
    if (P.club[i] >= 0) {
      if (P.fit[i] < 100)
        P.fit[i] = Math.min(
          100,
          P.fit[i] +
            (P.inj[i] > G.day
              ? 1
              : Math.round((6 + (hash(i, 1) > 0.5 ? 1 : 0) - (age(i) > 32 ? 1 : 0)) * (isMe(P.club[i]) ? TRAIN.rec : 1)))
        );
      if (P.inj[i] && G.day - P.inj[i] < 17) {
        /* legs come back slower than the man does */
        const e = easing(i, G.day);
        if (e) P.fit[i] = Math.min(P.fit[i], Math.round(94 - e * 2.6 - 8));
      }
      if (P.inj[i] === G.day) {
        P.fit[i] = 72;
        if (isMe(P.club[i])) G.today.push({ k: 'back', i });
      }
    }
  if (w === 1) {
    sackings();
    const c = C(G.me);
    if (c) {
      const wg = DL.wageBill(G.me);
      c.bank -= wg;
      G.fin.wages += wg;
      const tv = tvMoney(c);
      c.bank += tv;
      G.fin.tv += tv;
    }
  }
  /* people get hurt on training pitches too, about four times for every six in a match */
  for (const c of G.clubs) {
    if (c.lg === 'OUT' || R() > G.sq[c.id].length * 0.0012 * (isMe(c.id) ? TRAIN.inj : 1)) continue;
    const l = G.sq[c.id].filter(i => P.inj[i] <= G.day && !(isMe(c.id) && TRAIN.skip?.(i)));
    let t = 0;
    const w = l.map(i => (t += frail(i)));
    const r = R() * t,
      i = l[w.findIndex(x => x >= r)];
    if (i == null) continue;
    hurt(i, pick(SOFT));
    if (isMe(c.id)) G.today.push({ k: 'pulled', i });
  }
  if (windowOpen()) business();
  if (w === 1) keepers();
  if (d === 1) {
    monthly();
    OW.monthly();
  }
  if (m === 6 && d === 1) (G.post ||= []).push(...SU.begin());
  if (G.it) (G.post ||= []).push(...SU.night());
  if (m === 6 && d === 6) reckoning();
  if (m === 7 && d === 1) newYear();
  if (m === 12 && d === 27) summerYear();
  if (m === 3 && d === 14) intake();
  if (m === 6 && d === 30) contracts();
  if ((m === 7 && d === 20) || (m === 1 && d === 20)) fill();
}
/* television then, as a share of television now. In Italy the big clubs sold their own, and sold them well */
const TVO = {
  ENG1: 0.3,
  ENG2: 0.35,
  ESP1: 0.38,
  ITA1: 0.62,
  GER1: 0.36,
  FRA1: 0.8,
  SAU1: 0.04,
  USA1: 0.1,
  TUR1: 0.5,
  BRA1: 0.25
};
/* the next contract's always a bit bigger than the last one, and wages know it before anybody else does */
const grown = () => 1 + 0.015 * clamp(seasonOf(S.G.day) - 2026, 0, 40);
export const tvMoney = c =>
  Math.round(
    grown() *
      ({
        ENG1: 2.3e6,
        ENG2: 2.1e5,
        ENG3: 4.2e4,
        ENG4: 2.8e4,
        ENG5: 1.1e4,
        ESP1: 1.25e6,
        ITA1: 1.05e6,
        GER1: 1.2e6,
        FRA1: 6e5,
        SAU1: 2.2e6,
        USA1: 5e5,
        SCO1: 9e4,
        TUR1: 2.6e5,
        BRA1: 3.8e5
      }[c.lg] || 1.1e5 * Math.exp((c.rep - 68) * 0.09)) *
      (S.G.y0 ? mix(TVO[c.lg] ?? 0.4, 1) : 1)
  ) +
  wageCap(c) * 0.62;
export const wageCap = c => {
  const G = S.G;
  return Math.round(
    Math.max(sum(G.sq[c.id].map(i => G.P.wage[i])) * 0.4, 0) * 0 +
      24 * 620 * Math.exp((c.rep - 52) * 0.148) * (S.G.y0 ? purseOf(c.lg) : RICHN[c.lg] || 0.8) * 0.95 * era('pay')
  );
};

/* a lad from the academy with big hands */
export function gloveBoy(id) {
  const G = S.G,
    c = C(id),
    ab = lvOf(id) - rf(5, 12),
    nt = natOf(c.cc);
  return born({
    name: madeUp(nt),
    born: Math.round(G.day + 16983 - rf(17.5, 21) * 365),
    nat: nt,
    pos: [0],
    ht: 184 + ri(0, 12),
    club: id,
    ab,
    pot: ab + rf(2, 14),
    end: year(G.day) - 2000 + 2,
    flag: F.YOUTH
  });
}
/* one goalkeeper is none goalkeepers, so somebody rings the academy. At yours, Pat asks you first */
function keepers() {
  const G = S.G,
    P = G.P;
  for (const c of G.clubs) {
    if (c.lg === 'OUT' || isMe(c.id)) continue;
    for (let n = G.sq[c.id].filter(i => P.p1[i] === 0).length; n < 2; n++) gloveBoy(c.id);
  }
}
// ---------- growing and fading
export function monthly() {
  const G = S.G,
    P = G.P;
  for (const c of G.clubs) {
    if (c.lg === 'OUT') continue;
    const wd = WR.wind(c);
    c.bz = clamp((c.bz || 0) * 0.86 + gau(0, 0.55), wd > 0 ? wd : -2.6, wd < 0 ? wd : 2.6);
    /* somebody else's overdraft is somebody else's owner's problem. He pays it off, in the end */
    if (!isMe(c.id) && c.bank < 0) c.bank = Math.round(c.bank * 0.62);
  }
  /* great players are great because there aren't many. The more of them there are, the harder the last bit gets */
  const crowd = clamp(((G.b88 || 50) * 1.2) / Math.max(1, giants()), 0.35, 1) ** 2;
  for (let i = 0; i < G.np; i++) {
    const c = P.club[i];
    if (c < 0) continue;
    const a = age(i),
      ab = P.ab[i] / 10,
      pot = P.pot[i] / 10,
      k = C(c),
      play = clamp((P.mins[i] || 0) / Math.max(1, monthsIn() * 300), 0, 1);
    let d = 0;
    if (a < 30 && pot > ab) {
      const rate = a < 19 ? 0.115 : a < 21 ? 0.1 : a < 23 ? 0.078 : a < 25 ? 0.055 : 0.03;
      /* the ones who turn up early and stay late get there. The other ones were going to be brilliant */
      d =
        (pot - ab) *
        rate *
        (0.45 + 0.75 * play + (k.tr - 50) * 0.006 + (P.mor[i] - 60) * 0.004) *
        (1 + (trait(i, 'pro') + trait(i, 'eth') - 21) * 0.024) *
        (isMe(c) ? KD.rate(i) : 1) *
        /* an extra hour a day, when everybody else has gone in */
        (a < 21 && isMe(c) ? 1 + 0.35 * TRAIN.kids : 1);
      if (ab > 85) d *= 1 - (1 - crowd) * Math.min(1, (ab - 85) / 2.5);
    }
    const old = (P.p1[i] === 0 ? 33.5 : P.p1[i] >= 7 ? 29.8 : 30.6) + KD.turns(i);
    if (a > old) d -= ((a - old) * 0.088 + 0.06) * (1.21 - trait(i, 'pro') * 0.02);
    d += gau(0, 0.13);
    P.ab[i] = clamp(Math.round((ab + d) * 10), 300, Math.max(P.pot[i], Math.min(P.ab[i], 975)));
    if (a > 24 && P.pot[i] > P.ab[i] && !(a < 27.5 && KD.late(i))) P.pot[i] -= Math.round((P.pot[i] - P.ab[i]) * 0.06);
    if (a < 27.5) {
      const w = KD.drift(i, a, play);
      if (w) P.pot[i] = clamp(P.pot[i] + Math.round(gau(w * 10, 20)), Math.max(300, P.ab[i] - 10), 975);
    }
    if (P.mor[i] > 66) P.mor[i]--;
    if (!isMe(c) && 2000 + P.end[i] <= year(G.day) + (month(G.day) > 6 ? 1 : 0) && chance(0.16) && P.par[i] < 0) {
      const lv = lvOf(c);
      if (ab > lv - 6 || a < 22) {
        P.end[i] = year(G.day) - 2000 + (a > 31 ? 1 : ri(2, 4)) + (month(G.day) > 6 ? 1 : 0);
        /* he can ask for what he was on. Whether they still think he's worth it is another matter */
        P.wage[i] = roundW(Math.max(P.wage[i] * (a > 29 ? 0.8 : 0.9), fairWage(ab, k.lg, a)));
      }
    }
  }
  lvs = {};
}
const monthsIn = () => {
  const m = month(S.G.day);
  return Math.max(1, m >= 8 ? m - 7 : m + 5);
};
let lvs = {},
  lvg = null;
const lvOf = c => {
  if (lvg !== S.G) {
    lvs = {};
    lvg = S.G;
  }
  return (lvs[c] ??= level(c));
};
/* how good people think they are: mostly the players, partly the name over the door */
const rated = c => lvOf(c) * 0.7 + C(c).rep * 0.3,
  byRated = l => l.map(c => [rated(c), c]).sort((a, b) => b[0] - a[0]);
export const levelOf = lvOf,
  wipe = () => {
    lvs = {};
  };
export function intake() {
  const G = S.G;
  wipe();
  for (const c of G.clubs) {
    if (c.lg === 'OUT') continue;
    const n = isMe(c.id) ? ri(4, 6) : G.sq[c.id].length < 24 ? 3 : chance(0.55) ? 2 : 1;
    for (let j = 0; j < n; j++) youth(c);
  }
  if (G.me >= 0) G.today.push({ k: 'intake' });
}
const YP = [0, 1, 2, 2, 3, 4, 5, 5, 6, 7, 8, 9, 9];
/* tomorrow's players are drawn from the same mould as today's: each league remembers how good its people were when the story began */
const giants = () => {
  const G = S.G,
    P = G.P;
  let n = 0;
  for (let i = 0; i < G.np; i++) if (P.club[i] >= 0 && P.ab[i] >= 880) n++;
  return n;
};
export function mould() {
  const G = S.G,
    P = G.P;
  G.tm = {};
  G.tn = null;
  G.b88 = giants();
  cradle();
  for (const id in G.lg) {
    const v = [];
    for (const c of G.lg[id].teams)
      for (const i of G.sq[c]) {
        const a = age(i);
        if (a > 22 && a < 32) v.push(P.ab[i]);
      }
    v.sort((x, y) => x - y);
    if (v.length)
      G.tm[id] = Array.from({ length: 41 }, (_, k) => v[Math.min(v.length - 1, Math.round((k / 40) * (v.length - 1)))]);
  }
}
/* which countries the best players came from when the story began, one entry a man */
function cradle() {
  const G = S.G,
    P = G.P;
  if (!G.tn?.length) {
    G.tn = [];
    for (let i = 0; i < G.np; i++) if (P.club[i] >= 0 && P.ab[i] >= 800 && P.born[i] < 16983 + 365 * 10) G.tn.push(P.nat[i]);
  }
  return G.tn;
}
function youth(c) {
  const G = S.G,
    p = pick(YP),
    t = G.tm[c.lg] || G.tm.ENG5,
    q =
      clamp(
        R() * 0.93 +
          (c.yo - 50) * 0.0014 +
          (c.exp ? (0.5 - c.exp / Math.max(10, L(c.lg).teams.length)) * 0.1 : 0) +
          (chance(0.035) ? 0.09 : 0),
        0,
        1
      ) * 40,
    k = Math.floor(q),
    pot_ = clamp((t[k] + (t[Math.min(40, k + 1)] - t[k]) * (q - k)) / 10 + gau(0.2, 1.6), 40, 96),
    /* there are only ever so many of the very best */
    pot = pot_ > 86 ? 86 + (pot_ - 86) * 0.8 : pot_,
    a = rf(15.8, 17.6),
    ab = clamp(pot - rf(11, 24), 30, 76);
  /* the really good ones come from wherever the really good ones come from. Academies have scouts, and scouts have passports */
  const nt = pot > 78 && chance(0.12 * (pot - 78)) ? pick(cradle()) : chance(0.86) ? natOf(c.cc) : ri(0, S.nat.length - 1);
  const pt = WR.crop(nt) ? Math.min(94, pot + rf(0, 5)) : pot;
  const ex = { 1: [3], 2: [4], 3: [8], 4: [5], 5: [4], 6: [5], 7: [8], 8: [7], 9: [7] }[p] || [];
  return born({
    name: madeUp(nt),
    born: Math.round(G.day + 16983 - a * 365.25),
    nat: nt,
    pos: [p, ...(chance(0.6) ? ex : [])],
    foot: p === 3 || p === 8 ? 0 : chance(0.2) ? 0 : 1,
    ht: 172 + ri(0, 14) + (p === 0 || p === 2 ? 8 : 0),
    club: c.id,
    ab,
    pot: pt,
    end: year(G.day) - 2000 + 3,
    wage: Math.max(120, roundW(fairWage(ab, c.lg, 17) * 0.5)),
    flag: F.YOUTH
  });
}
function gone(i) {
  const G = S.G,
    P = G.P;
  const c = P.club[i];
  if (c >= 0) {
    const q = G.sq[c],
      k = q.indexOf(i);
    if (k >= 0) q.splice(k, 1);
  }
  P.club[i] = -1;
  P.flag[i] |= F.GONE;
  if (!G.mem[i]) G.free.push(i);
}
function contracts() {
  // 30 June: loans go home, contracts run out, legs give up
  const G = S.G,
    P = G.P,
    y = year(G.day) - 2000;
  for (let i = 0; i < G.np; i++) {
    if (P.club[i] < 0) {
      if (!(P.flag[i] & F.GONE) && P.since[i] < G.day - 330) gone(i);
      continue;
    }
    if (P.par[i] >= 0 && P.back[i] <= G.day + 2 && !DL.stay(i)) {
      const h = P.par[i];
      P.par[i] = -1;
      moveTo(i, h);
    }
    const c = P.club[i],
      a = age(i),
      ab = P.ab[i] / 10;
    if (a > 33.5 && chance((a - 32.5) * 0.13 + (ab < lvOf(c) - 7 ? 0.3 : 0) + (a > 38.5 ? 0.35 : 0)) && !(P.flag[i] & F.GONE)) {
      if (isMe(c)) G.today.push({ k: 'retire', i, n: name(i), c });
      RV.hung(i);
      RC.retired(i);
      if (P.capps[i] > 150 && ab > 70) note({ k: 'retire', n: name(i), d: G.day, c });
      gone(i);
      continue;
    }
    if (P.end[i] <= y) {
      if (isMe(c)) {
        G.today.push({ k: 'left', i });
        moveTo(i, -1);
        P.wage[i] = 0;
        continue;
      }
      const lv = lvOf(c),
        /* further down they give out short contracts and long handshakes */
        t = L(C(c).lg)?.tier || 1,
        stay = clamp(0.8 + (ab - lv + 5) * 0.05 - (a > 31 ? (a - 31) * 0.1 : 0) - (t > 2 ? 0.26 : t > 1 ? 0.08 : 0), 0.12, 0.95);
      if (chance(stay)) {
        P.end[i] = y + (a > 31 ? 1 : ri(1, t > 2 ? 2 : 4));
        P.wage[i] = Math.round((P.wage[i] + fairWage(ab, C(c).lg, a)) / 2);
      } else {
        moveTo(i, -1);
        P.wage[i] = 0;
      }
    }
  }
  wipe();
}
/* nobody starts a season with nine men */
function fill() {
  const G = S.G,
    P = G.P;
  wipe();
  const fa = Array.from({ length: 10 }, () => []);
  for (let i = 0; i < G.np; i++) if (P.club[i] < 0 && !(P.flag[i] & F.GONE)) fa[P.p1[i]].push(i);
  const min = [2, 2, 4, 2, 1, 3, 1, 2, 2, 2];
  for (const c of [...G.clubs].sort((a, b) => b.rep - a.rep)) {
    if ((isMe(c.id) && G.sq[c.id].length > 17) || c.lg === 'OUT') continue;
    const n = new Array(10).fill(0);
    for (const i of G.sq[c.id]) n[P.p1[i]]++;
    const lv = lvOf(c.id);
    const sign = p => {
      let b = -1,
        bv = -99;
      for (const i of fa[p]) {
        const a = P.ab[i] / 10;
        if (P.club[i] >= 0 || a > lv + 5 || a < lv - 11) continue;
        const v = a - Math.max(0, age(i) - 31) * 1.2;
        if (v > bv) {
          bv = v;
          b = i;
        }
      }
      if (b >= 0) transfer(b, c.id, 0, fairWage(P.ab[b] / 10, c.lg, age(b)), age(b) > 30 ? 1 : ri(1, 3));
      else {
        const nt = chance(0.8) ? natOf(c.cc) : ri(0, S.nat.length - 1),
          ab = lv - rf(1, 9);
        born({
          name: madeUp(nt),
          born: Math.round(G.day + 16983 - rf(18.5, 27) * 365),
          nat: nt,
          pos: [p],
          ht: 175 + ri(0, 14),
          club: c.id,
          ab,
          pot: ab + rf(0, 7),
          end: year(G.day) - 2000 + ri(1, 3)
        });
      }
      n[p]++;
    };
    for (let p = 0; p < 10; p++) while (n[p] < min[p]) sign(p);
    const had = G.sq[c.id].length;
    let g = 0;
    while (G.sq[c.id].length < (isMe(c.id) ? 19 : 23) && g++ < 12) sign(pick([1, 2, 2, 3, 4, 5, 5, 6, 7, 8, 9]));
    if (isMe(c.id)) G.today.push({ k: 'filled', n: G.sq[c.id].length - had });
  }
}
export function resetSeason(ids) {
  const P = S.G.P;
  for (const i of ids) {
    P.lap[i] = P.apps[i];
    P.lrt[i] = P.apps[i] ? Math.round(P.rat[i] / P.apps[i]) : 0;
    P.lgl[i] = P.gls[i];
    P.apps[i] = P.st[i] = P.mins[i] = P.gls[i] = P.ast[i] = P.yel[i] = P.red[i] = P.rat[i] = P.cs[i] = 0;
  }
}
function movePairs(cc) {
  const G = S.G,
    lad = Z.LADDER[cc];
  if (!lad) return [];
  const mv = [];
  for (let k = 0; k + 1 < lad.length; k++) {
    const hi = G.cp[lad[k]],
      lo = G.cp[lad[k + 1]],
      up = lo.up || [],
      dn = (hi.dn || []).slice(-up.length);
    for (let j = 0; j < Math.min(up.length, dn.length); j++) mv.push([up[j], lad[k]], [dn[j], lad[k + 1]]);
  }
  for (const [c, to] of mv) {
    const l = G.lg[C(c).lg];
    l.teams.splice(l.teams.indexOf(c), 1);
    G.lg[to].teams.push(c);
    const o = C(c).lg;
    C(c).lg = to;
    const up = G.lg[to].tier < G.lg[o].tier;
    C(c).rep = clamp(C(c).rep + (up ? 2.2 : -2.2), 35, 95);
    C(c).sec = up ? 80 : 45;
    if (up) C(c).up = year(G.day);
    if (!up) {
      const P = G.P,
        v = G.lg[to].teams.map(x => lvOf(x)).sort((x, y) => x - y),
        mid = v[v.length >> 1];
      for (const i of G.sq[c])
        if (P.ab[i] / 10 > mid + 3 && chance(clamp((P.ab[i] / 10 - mid) * 0.11, 0.2, 0.92))) {
          P.flag[i] |= F.WANTS;
          if (!isMe(c)) P.lst[i] = 1;
        }
    }
  }
  return mv;
}
/* people get better at football every year, and so would the numbers until everybody was a hundred. The yardstick moves instead:
   the best few thousand are as good on average as they were on the first day */
function yardstick() {
  const G = S.G,
    P = G.P,
    v = [];
  for (let i = 0; i < G.np; i++) if (P.club[i] >= 0 && !(P.flag[i] & F.GONE)) v.push(P.ab[i]);
  v.sort((a, b) => b - a);
  const m = sum(v.slice(0, 3000)) / 3000;
  G.yard ??= m;
  const x = clamp(Math.round(m - G.yard), -6, 9);
  if (!x) return;
  for (let i = 0; i < G.np; i++) {
    P.ab[i] = clamp(P.ab[i] - x, 300, 980);
    P.pot[i] = clamp(P.pot[i] - x, P.ab[i], 980);
  }
  lvs = {};
}
function newYear() {
  // 1 July
  yardstick();
  const G = S.G,
    y = year(G.day);
  if (Z.flips()) G.lg.USA1.cal = 'A';
  G.year = y;
  const T = {};
  for (const id in G.lg) {
    const q = G.cp[id];
    if (q && G.lg[id].cal === 'A' && q.final) T[id] = q.final;
  }
  for (const id in G.cp) if (/^(BRA1|USA1|NOR1|SWE1)$/.test(id) && G.cp[id].prev) T[id] = G.cp[id].prev;
  europe(T, y);
  for (const cc in Z.LADDER) if (cc !== 'br') movePairs(cc);
  const old = { ...G.cp };
  for (const id in G.cp) if (G.cp[id].t === 'K' && /[PK]$/.test(id) && G.lg[id.slice(0, -1)]) delete G.cp[id];
  const ids = [];
  for (const id in G.lg)
    if (G.lg[id].cal === 'A' && id !== 'EUR' && id !== 'OUT') {
      const q = G.cp[id];
      q.prev = q.final;
      Z.makeLeague(id, y);
      for (const c of G.lg[id].teams) ids.push(...G.sq[c]);
    }
  for (const c of G.lg.EUR.teams) ids.push(...G.sq[c]);
  resetSeason(ids);
  for (const id in G.cp) if (G.cp[id].t === 'K') delete G.cp[id];
  Z.index();
  for (const cc in Z.CUPS) Z.makeCup(cc, y);
  Z.index();
  for (const id of ['UCL', 'UEL', 'UECL']) if (G.eu?.[id]) Z.makeEurope(id, G.eu[id], y);
  Z.index();
  fixClashes();
  repDrift();
  for (const c of G.clubs) {
    c.bud = roundM(Math.max(budget(c), floorOf(c.lg)) * rf(0.8, 1.2) * (c.up === y ? 1.25 : 1) * OW.purse(c));
    c.sec = clamp(c.sec * 0.5 + 34, 30, 90);
    /* a new season, and nobody knows who's going to click */
    c.bz = gau(0, 1.15);
  }
  DL.newYear();
  ranks();
  WR.newYear(y, note);
  if (G.me >= 0 && L(C(G.me).lg)?.cal !== 'S') G.today.push({ k: 'newseason' });
}
function summerYear() {
  const G = S.G,
    y = year(G.day) + 1,
    ids = [];
  movePairs('br');
  for (const id in G.lg)
    if (G.lg[id].cal === 'S') {
      const q = G.cp[id];
      q.prev = q.final;
      Z.makeLeague(id, y);
      for (const c of G.lg[id].teams) ids.push(...G.sq[c]);
    }
  resetSeason(ids);
  for (const id in G.cp) if (G.cp[id].t === 'K' && /K$/.test(id) && G.lg[id.slice(0, -1)]?.cal === 'S') delete G.cp[id];
  Z.index();
  ranks();
  if (G.me >= 0 && L(C(G.me).lg)?.cal === 'S') G.today.push({ k: 'newseason' });
}
function fixClashes() {
  const G = S.G;
  for (const id of ['UCL', 'UEL', 'UECL'])
    for (const m of G.cp[id]?.m || [])
      for (const c of [m[1], m[2]])
        for (let x = m[0] - 1; x <= m[0] + 1; x++)
          for (const [j, k] of [...Z.matchesOn(x)]) {
            const q = G.cp[j],
              n = q.m[k];
            if (q.t !== 'E' && n[3] < 0 && (n[1] === c || n[2] === c)) {
              const d = Z.free(n[1], n[2], Math.max(G.day + 5, x + 3));
              const l = G.byDay.get(n[0]);
              l.splice(
                l.findIndex(z => z[0] === j && z[1] === k),
                1
              );
              n[0] = d;
              let r = G.byDay.get(d);
              if (!r) G.byDay.set(d, (r = []));
              r.push([j, k]);
            }
          }
}
export function ranks() {
  const G = S.G;
  for (const id in G.lg) if (id !== 'EUR' && id !== 'OUT') byRated(G.lg[id].teams).forEach(([, c], k) => (C(c).exp = k + 1));
}
function repDrift() {
  const G = S.G;
  wipe();
  for (const c of G.clubs)
    if (c.lg !== 'OUT') {
      const t = lvOf(c.id) * 0.72 + 0.28 * (46 + 9.6 * Math.log2(Math.max(c.cap, 2500) / 2500));
      c.rep = clamp(c.rep + (t - c.rep) * 0.3, 35, 95);
    }
}
function europe(T, y) {
  const G = S.G,
    q = { UCL: [], UEL: [], UECL: [] },
    got = new Set(),
    put = (id, c) => {
      if (c == null || got.has(c) || q[id].length >= 36) return;
      got.add(c);
      q[id].push(c);
    };
  put('UCL', G.cp.UCL?.win);
  put('UCL', G.cp.UEL?.win);
  const cw = {
    gb: G.cp.FAC?.win,
    sc: G.cp.SCP?.win,
    es: G.cp.CDR?.win,
    it: G.cp.COP?.win,
    de: G.cp.DFB?.win,
    fr: G.cp.CDF?.win,
    nl: G.cp.KNV?.win,
    pt: G.cp.TDP?.win
  };
  for (const e of ['ucl', 'uel', 'uecl']) {
    /* whoever won the third one goes up into the second, unless he's won something better at home, in which case he goes there */
    if (e === 'uel') put('UEL', G.cp.UECL?.win);
    for (const id in Z.LGX) {
      const t = T[id];
      if (!t || !Z.LGX[id][e] || G.lg[id].tier !== 1) continue;
      let n = Z.LGX[id][e];
      if (e === 'uel' && cw[G.lg[id].cc] != null && !got.has(cw[G.lg[id].cc]) && G.lg[C(cw[G.lg[id].cc]).lg]) {
        put('UEL', cw[G.lg[id].cc]);
        n--;
      }
      for (const c of t) {
        if (n <= 0) break;
        if (!got.has(c)) {
          put(e.toUpperCase(), c);
          n--;
        }
      }
    }
  }
  const rest = G.lg.EUR.teams
    .map(c => [c, C(c).rep + gau(0, 2.2)])
    .sort((a, b) => b[1] - a[1])
    .map(x => x[0]);
  for (const id of ['UCL', 'UEL', 'UECL'])
    for (const c of rest) {
      const cap = id === 'UCL' ? 36 : id === 'UEL' ? 36 : 36;
      if (q[id].length >= cap) break;
      put(id, c);
    }
  for (const id of ['UECL', 'UEL', 'UCL']) {
    let g = 0;
    while (q[id].length < 36 && g++ < 400) {
      const t = pick(Object.values(T)),
        c = t?.[ri(2, Math.min(11, t.length - 1))];
      if (c != null && G.lg[C(c).lg]?.tier === 1) put(id, c);
    }
  }
  G.eu = q;
}

// ---------- clubs doing business with each other
/* there's a point where nobody has the next million, whoever he is */
export const dear = v => {
  const c = 1.1e8 * era('fee');
  return roundM(v > c ? c * Math.sqrt(v / c) : v);
};
export const ask = i => {
  const G = S.G,
    P = G.P,
    c = P.club[i];
  if (c < 0) return 0;
  const lv = lvOf(c),
    k = P.ab[i] / 10 - lv,
    v = value(i);
  return dear(
    v *
      (1.08 +
        clamp(k * 0.075, -0.25, 0.8) * (L(C(c).lg)?.tier > 1 ? 0.45 : 1) +
        (age(i) < 22 && P.pot[i] > P.ab[i] + 60 ? 0.3 : 0) -
        (P.flag[i] & F.WANTS ? 0.28 : 0) -
        (P.lst[i] ? 0.22 : 0) +
        (month(G.day) < 3 ? 0.12 : 0))
  );
};
/* people remember. It fades, but slowly */
const FEEL = {
  kept: 0.14,
  broke: -0.32,
  cold: -0.2,
  blocked: -0.16,
  lowball: -0.16,
  hero: 0.05,
  renewed: 0.05,
  captain: 0.06,
  stripped: -0.12,
  praise: 0.02,
  dropped: -0.03,
  released: -0.4,
  sold: -0.3
};
export const feel = i =>
  clamp(sum((S.G.mem[i] || []).map(m => (FEEL[m[0]] || 0) * clamp(1.1 - (S.G.day - m[1]) / 1000, 0, 1))), -0.6, 0.3);
const PULL = { ENG1: 3, ESP1: 1, ITA1: 1, GER1: 1 };
const name_ = c => c.rep + (PULL[c.lg] || 0);
export const keen = (i, c) => {
  // would he come?
  const G = S.G,
    P = G.P,
    o = P.club[i],
    A = C(c),
    a = P.ab[i] / 10,
    lv = lvOf(c);
  let s =
    0.5 +
    (name_(A) - (o >= 0 ? name_(C(o)) : name_(A) - 6)) * 0.055 +
    (P.flag[i] & (F.WANTS | F.UNHAPPY) ? 0.3 : 0) +
    (A.lg === 'SAU1' ? 0.25 * late() ** 3 : 0);
  s += a > lv - 3 ? 0.1 : -0.18;
  if (a > lv + 7) s -= 0.25;
  /* no club isn't the same as no standards */
  if (o < 0) s -= Math.max(0, a - lv - 3) * 0.06;
  if (isMe(c)) s += feel(i);
  /* up is up, and some people would walk there. Others like it where they are */
  if (o >= 0) s += (trait(i, 'amb') - 10.5) * 0.012 * Math.sign(name_(A) - name_(C(o))) - (trait(i, 'loy') - 10.5) * 0.009;
  return clamp(s, 0, 1);
};
export function transfer(i, c, fee, wage, yrs, loan, all) {
  const G = S.G,
    P = G.P,
    o = P.club[i];
  if (loan) {
    P.par[i] = P.par[i] >= 0 ? P.par[i] : o;
    P.back[i] = loan;
    moveTo(i, c);
    return;
  }
  P.par[i] = -1;
  if (o !== c) DL.sold(i, o, c, all || fee);
  if (o >= 0) {
    C(o).bud += Math.round(fee * 0.8);
    C(o).bank += fee;
    if (isMe(o)) G.fin.sold += fee;
  }
  if (c >= 0) {
    C(c).bud -= fee;
    C(c).bank -= fee;
    if (isMe(c)) G.fin.bought += fee;
  }
  P.wage[i] = wage;
  const y = year(G.day) - 2000 + (month(G.day) >= 7 ? 1 : 0);
  P.end[i] = y + yrs - 1 + (month(G.day) < 7 ? 0 : 0);
  P.lst[i] = 0;
  P.flag[i] &= ~(F.WANTS | F.UNHAPPY);
  P.mor[i] = Math.max(P.mor[i], 68);
  moveTo(i, c);
  if ((all || fee) > 0 || P.ab[i] > 700) {
    G.deals.push([G.day, i, o, c, all || fee]);
    if (G.deals.length > 1500) G.deals.splice(0, 300);
  }
}
/* everybody worth ringing, by position, best first */
let pi = null,
  pl = null,
  pd = -1,
  pg = null;
function byPos() {
  const G = S.G,
    P = G.P;
  if (pi && pd === G.day && pg === G) return pi;
  pd = G.day;
  pg = G;
  pi = Array.from({ length: 10 }, () => []);
  pl = Array.from({ length: 10 }, () => []);
  for (let i = 0; i < G.np; i++)
    if (!(P.flag[i] & F.GONE) && P.par[i] < 0) {
      pi[P.p1[i]].push(i);
      if (P.lst[i] || P.club[i] < 0) pl[P.p1[i]].push(i);
    }
  for (const l of [...pi, ...pl]) l.sort((a, b) => P.ab[b] - P.ab[a]);
  return pi;
}
/* the stretch of a list between two levels */
const span = (l, lo, hi) => {
  const P = S.G.P,
    f = v => {
      let a = 0,
        b = l.length;
      while (a < b) {
        const m = (a + b) >> 1;
        if (P.ab[l[m]] / 10 > v) a = m + 1;
        else b = m;
      }
      return a;
    };
  return [f(hi), f(lo)];
};
/* every club goes into a window with a number in mind. Going up means starting again */
function plan(c) {
  const G = S.G,
    sm = month(G.day) >= 7,
    w = seasonOf(G.day) * 2 + (sm ? 0 : 1);
  if (c.win !== w) {
    const t = L(c.lg)?.tier || 1,
      /* start in July and this summer's real signings are already in the squads, so nobody goes mad twice */
      cut = G.t0 < START && G.day < 70 ? 0.25 : 1;
    c.win = w;
    c.got = 0;
    c.out = 0;
    c.plan = Math.max(
      0,
      Math.round(
        (sm ? 4.9 + (t > 1 ? 1 : 0) + (t > 2 ? 2 : 0) + (c.up === year(G.day) ? 3.5 : 0) : 1.5) * cut + gau(0, sm ? 1.4 : 0.9)
      )
    );
  }
  return c.plan - c.got;
}
function business() {
  const G = S.G,
    sm = month(G.day) >= 7,
    left = daysLeft(),
    rush = left < 1 ? 3 : left < 4 ? 1.8 : 1,
    n = Math.round((sm ? 78 : 58) * rush),
    ix = byPos();
  for (let k = 0; k < n; k++) {
    const c = G.clubs[Math.floor(R() * G.clubs.length)];
    if (isMe(c.id) || c.lg === 'OUT' || (c.lg === 'EUR' && chance(0.6))) continue;
    buy(c, ix);
  }
  for (let k = 0; k < (sm ? (G.t0 < START && G.day < 70 ? 14 : 120) : 60) * rush; k++) lend();
}
function need(c) {
  const G = S.G,
    P = G.P,
    sh = SHAPES[C(c).mgr?.f ?? 1].s,
    lv = lvOf(c),
    want = new Array(10).fill(0),
    have = Array.from({ length: 10 }, () => []);
  for (const s of sh) want[s.p]++;
  for (const i of G.sq[c]) have[P.p1[i]].push(P.ab[i] / 10);
  let b = -1,
    bv = -1e9;
  for (let p = 0; p < 10; p++) {
    if (!want[p]) continue;
    const h = have[p].sort((x, y) => y - x),
      q = h.slice(0, want[p] + 1);
    while (q.length < want[p] + 1) q.push(lv - 14);
    const v = lv + 1 - q.slice(0, want[p]).reduce((x, y) => x + y, 0) / want[p] + (lv - 4 - q[want[p]]) * 0.35 + R() * 4;
    if (v > bv) {
      bv = v;
      b = p;
    }
  }
  return [b, bv];
}
/* one of their last two goalkeepers. He isn't going anywhere */
const gloves = i => S.G.P.p1[i] === 0 && S.G.sq[S.G.P.club[i]].reduce((n, j) => n + (S.G.P.p1[j] === 0 ? 1 : 0), 0) < 3;
/* too many coats and not enough pegs */
function shed(c, lv) {
  const G = S.G,
    P = G.P,
    s = G.sq[c.id]
      .filter(i => P.par[i] < 0 && P.ab[i] / 10 < lv - 3.5 && age(i) > 20.5 && !gloves(i))
      .sort((a, b) => P.ab[a] - P.ab[b]),
    i = s[Math.floor(R() * Math.min(4, s.length))];
  if (i == null) return;
  const a = P.ab[i] / 10,
    f = roundM(Math.min(value(i) * 0.75, 1.2e7 * era('fee')));
  let w = null;
  for (let t = 0; t < 60 && !w; t++) {
    const x = G.clubs[Math.floor(R() * G.clubs.length)];
    if (
      !isMe(x.id) &&
      x.lg !== 'OUT' &&
      x.id !== c.id &&
      Math.abs(lvOf(x.id) - a) < 3 &&
      G.sq[x.id].length < 27 &&
      x.bud > f * 0.8
    )
      w = x;
  }
  if (w) {
    transfer(i, w.id, f, P.wage[i], ri(2, 3));
    plan(w);
    w.got++;
  } else if (age(i) > 23 && a < lv - 6) {
    moveTo(i, -1);
    P.wage[i] = 0;
  }
}
/* a club that's short of somebody, and the somebody it would ring first */
export function fancy() {
  const G = S.G,
    ix = byPos(),
    my = G.me >= 0 ? C(G.me).lg : 'ENG1';
  for (let n = 0; n < 60; n++) {
    const c = G.clubs[Math.floor(R() * G.clubs.length)];
    if (isMe(c.id) || c.lg === 'OUT' || c.lg === 'EUR' || (c.lg !== my && c.rep < 78) || G.sq[c.id].length > 28) continue;
    const r = buy(c, ix, 1);
    if (r) return r;
  }
  return null;
}
function buy(c, ix, look) {
  const G = S.G,
    P = G.P,
    lv = lvOf(c.id),
    full = G.sq[c.id].length,
    more = plan(c);
  if (full > 28) {
    shed(c, lv);
    if (full > 30) return;
  }
  if (more <= 0) return;
  const [p, v] = need(c.id);
  if (p < 0 || (v < (full > 26 ? 2.2 : 0.6) && full > 22)) return;
  /* half the time look at who's for sale, half the time at who isn't */
  const rich = c.bud > 5e7 * era('fee') ? 1.5 : 0,
    like = RV.taste(c.mgr),
    eyeFor = RV.wants(c.mgr);
  let b = -1,
    bs = -1e9,
    bf = 0;
  for (const [l, tries] of [
    [pl[p], 9],
    [ix[p], 15]
  ]) {
    const [x, y] = span(l, lv - 2.5, lv + 6.5 + rich);
    for (let t = 0; t < tries && y > x; t++) {
      const i = l[x + Math.floor(R() * (y - x))],
        a = P.ab[i] / 10,
        o = P.club[i];
      if (i == null || o === c.id || P.flag[i] & F.GONE || P.par[i] >= 0) continue;
      if (o >= 0 && P.since[i] && G.day - P.since[i] < 170) continue;
      const g = age(i),
        f = o < 0 ? 0 : ask(i);
      if (f > c.bud * 0.92) continue;
      if (o >= 0 && keen(i, c.id) < 0.42) continue;
      if (isMe(o) && look) continue;
      if (isMe(o)) {
        /* a number written in his contract is a number somebody reads */
        const r = DL.clause(i)?.rel;
        if (!(P.lst[i] ? chance(0.5) : r && r < f * 1.02 && c.bud > r ? chance(0.4) : chance(0.03))) continue;
        offer(c.id, i);
        return;
      }
      if (o >= 0) {
        plan(C(o));
        if (G.sq[o].length < 20 || (C(o).out || 0) > 5 || gloves(i)) continue;
      }
      const s =
        a +
        Math.max(0, P.pot[i] / 10 - a) * (0.28 - like * 0.18) -
        Math.max(0, g - 28.5 - like * 1.5) * 0.9 -
        (f / Math.max(1, c.bud)) * 2.6 +
        /* a man who wants it chased buys people who chase */
        eyeFor(i);
      if (s > bs) {
        bs = s;
        b = i;
        bf = f;
      }
    }
  }
  if (look) return b >= 0 && bs > lv - 3.5 && P.club[b] >= 0 ? { i: b, c: c.id } : null;
  if (b >= 0 && bs > lv - 3.5) {
    const o = P.club[b];
    /* it was all done but the knee */
    if (o >= 0 && chance(0.4) && medical(b).k > 1) {
      note({ k: 'knee', c: c.id, i: b, d: G.day });
      return;
    }
    if (o >= 0) C(o).out = (C(o).out || 0) + 1;
    c.got++;
    transfer(
      b,
      c.id,
      bf,
      roundW(Math.max(P.wage[b] * 1.04, fairWage(P.ab[b] / 10, c.lg, age(b)))),
      age(b) > 30 ? ri(1, 2) : ri(3, 5)
    );
  }
}
/* kids go out to learn how to be shouted at. They come home on 30 June */
function lend() {
  const G = S.G,
    P = G.P,
    c = G.clubs[Math.floor(R() * G.clubs.length)];
  if (isMe(c.id) || c.lg === 'OUT' || c.lg === 'EUR' || G.sq[c.id].length < 23) return;
  const lv = lvOf(c.id),
    l = G.sq[c.id].filter(i => {
      const a = P.ab[i] / 10;
      return (
        P.par[i] < 0 &&
        a < lv - 4 &&
        a > lv - 22 &&
        age(i) < 23.6 &&
        age(i) > 17.4 &&
        P.pot[i] / 10 > lv - 9 &&
        G.day - (P.since[i] || -999) > 40 &&
        !gloves(i)
      );
    });
  if (!l.length) return;
  const i = pick(l),
    d = berth(i);
  if (d) transfer(i, d.id, 0, P.wage[i], 1, ymd(seasonOf(G.day) + 1, 6, 30));
}
/* somewhere he'd get a game */
function berth(i) {
  const G = S.G,
    P = G.P,
    a = P.ab[i] / 10,
    h = P.par[i] >= 0 ? P.par[i] : P.club[i];
  for (let t = 0; t < 70; t++) {
    const x = G.clubs[Math.floor(R() * G.clubs.length)];
    if (isMe(x.id) || x.id === h || x.lg === 'OUT' || x.lg === 'EUR' || (x.cc !== C(h).cc && t < 45) || G.sq[x.id].length > 27)
      continue;
    const lv = lvOf(x.id);
    if (a < lv - 3 || a > lv + 3) continue;
    let n = 0;
    for (const j of G.sq[x.id]) if (P.par[j] >= 0) n++;
    if (n < 5) return x;
  }
  return null;
}
/* somebody would like to borrow one of your youngsters */
export function borrow() {
  const G = S.G,
    P = G.P,
    lv = lvOf(G.me),
    l = G.sq[G.me].filter(
      i =>
        P.par[i] < 0 &&
        age(i) < 22.5 &&
        P.ab[i] / 10 < lv - 4 &&
        P.inj[i] <= G.day &&
        !(G.asked?.[i] > G.day - 200) &&
        !(Math.max(-99, ...Object.values(G.asked || {})) > G.day - 9) &&
        !G.xi.includes(i)
    );
  if (!l.length) return null;
  const i = pick(l),
    c = berth(i);
  return c ? { i, c: c.id } : null;
}
/* somebody wants one of yours */
/* one conversation about one man at a time. A club that's been told no doesn't ring back the same week, the others hear about it, and nobody
   unloads a lorry of offers on one desk. Unless he's for sale, or there's a number in his contract that says they needn't ask */
export function mayAsk(c, i) {
  const G = S.G,
    P = G.P,
    w = seasonOf(G.day) * 2 + (month(G.day) < 7 ? 1 : 0),
    k = (G.knk ||= { w, p: {}, d: -99 }),
    sale = P.lst[i] === 1,
    off = !!(P.flag[i] & F.WANTS);
  if (k.w !== w) Object.assign(k, { w, p: {} });
  if (G.bids.some(b => b.i === i && b.st === 0)) return false;
  const r = DL.clause(i)?.rel;
  if (r && C(c).bud > r && r < ask(i) * 1.02) return true;
  if (sale) return G.bids.filter(b => b.st === 0).length < 4;
  const h = k.p[i] || { n: 0, d: -99, c: [] };
  if (h.c.includes(c) || h.n >= (off ? 4 : 2)) return false;
  if (G.day - h.d < (off ? 7 : 18)) return false;
  /* he's only just got here, or only just signed */
  if (!off && P.since[i] && G.day - P.since[i] < 150) return false;
  if (G.bids.filter(b => b.st === 0).length >= 2) return false;
  return G.day - k.d >= (daysLeft() < 4 ? 1 : 5);
}
export function offer(c, i) {
  const G = S.G;
  if (!mayAsk(c, i)) return false;
  const h = (G.knk.p[i] ||= { n: 0, d: -99, c: [] });
  h.n++;
  h.d = G.knk.d = G.day;
  h.c.push(c);
  const f = roundM(ask(i) * rf(0.72, 1.02));
  G.bids.push(DL.dress({ id: G.mid++, i, c, fee: f, max: roundM(ask(i) * rf(0.95, 1.35)), d: G.day, st: 0 }));
  G.today.push({ k: 'bid', b: G.bids.at(-1).id });
  return true;
}
