// The world's bookkeeping: days, dice, names, people and clubs. No page code in here, so it also runs in a worker and in tests.
export let D0 = Date.UTC(2026, 6, 1);
/* some stories start in another summer */
export const setEpoch = y => {
    D0 = Date.UTC(y || 2026, 6, 1);
  },
  /* read a date from a story that starts in a different summer from this one */
  inYear = (y, f) => {
    const was = D0;
    setEpoch(y);
    try {
      return f();
    } finally {
      D0 = was;
    }
  },
  START = 180; // day 0 is 1 July 2026; the game opens on day 180, Monday 28 December
export const POS = ['GK', 'RB', 'CB', 'LB', 'DM', 'CM', 'AM', 'RW', 'LW', 'ST'],
  PI = Object.fromEntries(POS.map((p, i) => [p, i]));
export const PNAME = {
  GK: 'Goalkeeper',
  RB: 'Right-back',
  CB: 'Centre-back',
  LB: 'Left-back',
  DM: 'Holding midfielder',
  CM: 'Central midfielder',
  AM: 'Attacking midfielder',
  RW: 'Right winger',
  LW: 'Left winger',
  ST: 'Striker'
};
export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  LMON = [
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
  ],
  LDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const S = { G: null, nat: [], clubs0: [], ready: false };
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  sum = a => a.reduce((x, y) => x + y, 0),
  by = f => (a, b) => f(a) - f(b);
export const dt = d => new Date(D0 + d * 864e5),
  dow = d => dt(d).getUTCDay(),
  ymd = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - D0) / 864e5);
export const year = d => dt(d).getUTCFullYear(),
  month = d => dt(d).getUTCMonth() + 1,
  dom = d => dt(d).getUTCDate();
export const fmt = d => `${DAY[dow(d)]} ${dom(d)} ${MON[month(d) - 1]}`,
  fmtL = d => `${LDAY[dow(d)]} ${dom(d)} ${LMON[month(d) - 1]}`,
  fmtY = d => `${dom(d)} ${MON[month(d) - 1]} ${year(d)}`;
export const seasonOf = d => (month(d) >= 7 ? year(d) : year(d) - 1),
  seasonName = y => `${y}/${String(y + 1).slice(2)}`;
// dice (kept in the save, so a reload can't change your luck)
export function R() {
  const G = S.G;
  let s = (G.seed = (G.seed + 0x6d2b79f5) | 0),
    t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const ri = (a, b) => a + Math.floor(R() * (b - a + 1)),
  pick = a => a[Math.floor(R() * a.length)],
  chance = p => R() < p,
  rf = (a, b) => a + R() * (b - a),
  gau = (m = 0, s = 1) => m + s * (R() + R() + R() + R() - 2) * 1.73;
export const hash = (i, k = 0) => {
  let t = Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(k + 7, 0x85ebca6b);
  t = Math.imul(t ^ (t >>> 15), 0x2c1b3c6d);
  t = Math.imul(t ^ (t >>> 12), 0x297a2d39);
  return ((t ^ (t >>> 15)) >>> 0) / 4294967296;
};

// ---------- people. One typed array per fact keeps 30,000 of them small and quick.
export const CAP = 34000;
export const PF = {
  born: Int32Array,
  nat: Uint8Array,
  p1: Uint8Array,
  p2: Uint8Array,
  p3: Uint8Array,
  foot: Uint8Array,
  ht: Uint8Array,
  club: Int16Array,
  no: Uint8Array,
  ab: Uint16Array,
  pot: Uint16Array,
  end: Uint8Array,
  par: Int16Array,
  back: Uint16Array,
  fit: Uint8Array,
  inj: Uint16Array,
  why: Uint8Array,
  ban: Uint8Array,
  mor: Uint8Array,
  wage: Uint32Array,
  form: Uint8Array,
  apps: Uint8Array,
  st: Uint8Array,
  mins: Uint16Array,
  gls: Uint8Array,
  ast: Uint8Array,
  yel: Uint8Array,
  red: Uint8Array,
  rat: Uint32Array,
  cs: Uint8Array,
  capps: Uint16Array,
  cgls: Uint16Array,
  caps: Uint8Array,
  flag: Uint8Array,
  since: Uint16Array,
  last: Uint16Array,
  role: Uint8Array,
  lst: Uint8Array,
  /* last season: matches, average, goals, and how good the league was */
  lap: Uint8Array,
  lrt: Uint8Array,
  lgl: Uint8Array
};
export const F = { REAL: 1, EST: 2, GONE: 4, WANTS: 8, YOUTH: 16, UNHAPPY: 32 };
export const newPeople = () => Object.fromEntries(Object.entries(PF).map(([k, T]) => [k, new T(CAP)]));
export const age = (i, d = S.G.day) => (d + 16983 - S.G.P.born[i]) / 365.25; // birthdays are counted from 1 January 1980
export const name = i => S.G.names[i] ?? 'Nobody',
  last = i => {
    const n = name(i),
      k = n.indexOf(' ');
    if (k < 0) return n;
    const w = n.split(' '),
      j = w.findIndex((x, q) => q > 0 && /^(van|von|de|der|den|ter|ten|da|dos|di|el|al|le|la|mac|del|st\.?)$/i.test(x));
    return j > 0 && j < w.length - 1
      ? w.slice(j).join(' ')
      : w.length > 2 && /^(jr\.?|júnior|junior|neto|filho|ii|iii)$/i.test(w.at(-1))
        ? w.slice(-2).join(' ')
        : w.at(-1);
  },
  short = i => {
    const n = name(i),
      l = last(i);
    return l === n ? n : n[0] + '. ' + l;
  };
export const poss = i => {
  const P = S.G.P,
    a = [P.p1[i]];
  if (P.p2[i] < 99) a.push(P.p2[i]);
  if (P.p3[i] < 99) a.push(P.p3[i]);
  return a;
};
export const squad = c => S.G.sq[c],
  onLoan = i => S.G.P.par[i] >= 0,
  fitNow = i => S.G.P.inj[i] <= S.G.day && S.G.P.ban[i] === 0 && !(S.G.unreg?.length && S.G.unreg.includes(i));
export const C = c => S.G.clubs[c],
  L = id => S.G.lg[id],
  myL = () => L(C(S.G.me).lg),
  isMe = c => c === S.G.me;

// how well a man does out of position (rows: his job, columns: the job asked of him)
const ADJ = {
  GK: {},
  RB: { LB: 0.92, CB: 0.91, RW: 0.91, DM: 0.86, CM: 0.82 },
  CB: { RB: 0.89, LB: 0.88, DM: 0.92, CM: 0.82 },
  LB: { RB: 0.92, CB: 0.9, LW: 0.92, DM: 0.85, CM: 0.82 },
  DM: { CM: 0.965, CB: 0.92, AM: 0.88, RB: 0.85, LB: 0.84 },
  CM: { DM: 0.955, AM: 0.95, RW: 0.88, LW: 0.88, RB: 0.82, LB: 0.82 },
  AM: { CM: 0.94, RW: 0.945, LW: 0.945, ST: 0.92, DM: 0.86 },
  RW: { LW: 0.96, AM: 0.94, ST: 0.92, RB: 0.85, CM: 0.87 },
  LW: { RW: 0.96, AM: 0.94, ST: 0.92, LB: 0.85, CM: 0.87 },
  ST: { AM: 0.91, RW: 0.9, LW: 0.9 }
};
const FIT = POS.map(a => POS.map(b => (a === b ? 1 : a === 'GK' || b === 'GK' ? 0.35 : ADJ[a][b] || 0.74)));
export const suits = (i, sp) => {
  const P = S.G.P,
    a = P.p1[i];
  if (a === sp) return 1;
  if (P.p2[i] === sp) return 0.99;
  if (P.p3[i] === sp) return 0.98;
  let v = FIT[a][sp];
  if (P.p2[i] < 99) v = Math.max(v, FIT[P.p2[i]][sp] * 0.985);
  if (P.p3[i] < 99) v = Math.max(v, FIT[P.p3[i]][sp] * 0.975);
  return v;
};

// what he's like: eighteen qualities, worked out from his level, his job, his age, his build and a few habits of his own
export const T0 = {
  //     pac sta str air tkl pos pas vis tch cro fin lng ner wrk mov ldr sav cla
  GK: [-22, -6, 0, 0, -34, -4, -12, -18, -24, -34, -44, -34, 1, -4, -34, 0, 3, 1],
  RB: [5, 4, -3, -5, 2, 1, 0, -4, 0, 3, -22, -13, -1, 3, -3, -3, -60, -60],
  CB: [-4, 0, 5, 7, 5, 5, -3, -8, -8, -16, -26, -19, 1, 0, -15, 2, -60, -60],
  LB: [5, 4, -3, -5, 2, 1, 0, -4, 0, 3, -22, -13, -1, 3, -3, -3, -60, -60],
  DM: [-4, 3, 3, 0, 5, 5, 3, 1, 0, -8, -18, -5, 2, 4, -8, 2, -60, -60],
  CM: [-2, 4, -1, -6, -1, 0, 5, 4, 3, -2, -10, 0, 1, 3, 0, 1, -60, -60],
  AM: [1, 0, -6, -12, -13, -10, 4, 6, 6, 2, 0, 3, 2, -1, 4, 0, -60, -60],
  RW: [8, 1, -7, -13, -13, -12, 1, 2, 6, 5, 2, 2, 0, 0, 5, -4, -60, -60],
  LW: [8, 1, -7, -13, -13, -12, 1, 2, 6, 5, 2, 2, 0, 0, 5, -4, -60, -60],
  ST: [3, -2, 3, 3, -22, -20, -6, -4, 1, -11, 7, 1, 3, -2, 7, -1, -60, -60]
};
/* how much each quality counts in each job, and so what a man loses when he's asked to do somebody else's. A number ten who's told to
   sit in front of the back four can still pass. He can't tackle, he isn't where he should be, and it isn't his fault */
const JOB = {
  GK: { sav: 50, cla: 20, pos: 15, ner: 10, pas: 5 },
  RB: { pac: 14, sta: 10, tkl: 17, pos: 17, cro: 10, pas: 10, wrk: 10, tch: 7, air: 5 },
  CB: { tkl: 20, pos: 22, air: 17, str: 13, pac: 8, ner: 5, pas: 8, wrk: 3, ldr: 4 },
  DM: { tkl: 20, pos: 20, pas: 15, wrk: 10, sta: 8, str: 8, vis: 6, tch: 6, air: 4, ner: 3 },
  CM: { pas: 18, vis: 10, tch: 12, wrk: 10, sta: 10, tkl: 10, pos: 10, mov: 7, lng: 5, str: 4, fin: 4 },
  AM: { pas: 15, vis: 17, tch: 17, mov: 13, fin: 12, lng: 9, ner: 5, pac: 7, wrk: 5 },
  RW: { pac: 20, tch: 18, cro: 13, mov: 13, fin: 12, vis: 8, pas: 8, wrk: 5, lng: 3 },
  ST: { fin: 28, mov: 20, ner: 8, pac: 13, str: 8, air: 9, tch: 9, pas: 5 }
};
JOB.LB = JOB.RB;
JOB.LW = JOB.RW;
const AK = [
    'pac',
    'sta',
    'str',
    'air',
    'tkl',
    'pos',
    'pas',
    'vis',
    'tch',
    'cro',
    'fin',
    'lng',
    'ner',
    'wrk',
    'mov',
    'ldr',
    'sav',
    'cla'
  ],
  LOSS = POS.map(a =>
    POS.map(b => {
      let v = 0;
      for (const k in JOB[b]) v += (JOB[b][k] / 100) * (T0[a][AK.indexOf(k)] - T0[b][AK.indexOf(k)]);
      return Math.min(0, v);
    })
  );
/* his level in that job, as opposed to his own */
export const jobLevel = (i, sp) => {
  const P = S.G.P,
    a = P.p1[i],
    ab = P.ab[i] / 10;
  if (a === sp) return ab;
  /* a full-back on the wrong side can only cross it by turning round first */
  const wf = (sp === 3 && P.foot[i] === 1) || (sp === 1 && P.foot[i] === 0) ? 1 : 0;
  return (ab + LOSS[a][sp] * (P.p2[i] === sp || P.p3[i] === sp ? 0.25 : 1) - wf) * suits(i, sp);
};
export const ATN = [
  'Pace',
  'Stamina',
  'Strength',
  'In the air',
  'Tackling',
  'Reading the game',
  'Passing',
  'Vision',
  'Touch',
  'Crossing',
  'Finishing',
  'Long shots',
  'Nerve',
  'Work rate',
  'Movement',
  'Leadership',
  'Shot-stopping',
  'Claiming crosses'
];
const HABIT = [
  [0, 9, 14, -4, 6, -6],
  [2, 7, 3, 8, 0, -8],
  [7, 9, 6, 7, 0, -8],
  [10, 9, 14, 5, 6, -6],
  [13, 8, 1, 7, 7, -6],
  [8, 9, 0, 3, 2, -7],
  [12, 9, 15, 8, 13, -5],
  [11, 9, 10, 3, 14, -5],
  [4, 8, 2, 4, 7, -6],
  [9, 9, 6, 3, 10, -5]
]; // [quality, by, another, by, weakness, by]
export const HNAME = [
  'Quick',
  'Strong',
  'Sees a pass',
  'Clinical',
  'Never stops running',
  'Beats his man',
  'Cool head',
  'Shoots on sight',
  'Hard to get past',
  'Dangerous delivery'
];
export const habit = i => {
  const h = Math.floor(hash(i, 77) * 14);
  if (h > 9) return -1;
  const p = POS[S.G.P.p1[i]];
  if (p === 'GK') return -1;
  if (['CB', 'DM', 'RB', 'LB'].includes(p) && [3, 7].includes(h)) return 8;
  if (['ST', 'LW', 'RW', 'AM'].includes(p) && h === 8) return 5;
  return h;
};
const buf = new Float32Array(18);
export function quals(i, o = buf) {
  const P = S.G.P,
    a = P.ab[i] / 10,
    t = T0[POS[P.p1[i]]],
    y = age(i),
    ht = P.ht[i] || 181,
    h = habit(i);
  for (let k = 0; k < 18; k++) o[k] = a + t[k] + (hash(i, k) - 0.5) * 9;
  if (h >= 0) {
    const q = HABIT[h];
    o[q[0]] += q[1];
    o[q[2]] += q[3];
    o[q[4]] += q[5];
  }
  o[3] += (ht - 183) * 0.75;
  o[2] += (ht - 183) * 0.22;
  if (y > 28) {
    o[0] -= (y - 28) * 1.5;
    o[1] -= (y - 28) * 0.8;
    o[14] += (y - 28) * 0.4;
    o[5] += (y - 28) * 0.5;
    o[7] += (y - 28) * 0.5;
  } else if (y < 22) {
    o[0] += (22 - y) * 0.8;
    o[12] -= (22 - y) * 0.8;
    o[2] -= (22 - y) * 0.8;
    o[15] -= (22 - y) * 3;
  }
  o[15] += y > 28 ? 4 : 0;
  /* what he's been working on */
  const z = S.G.kq?.[i];
  if (z) for (const k in z) o[k] += z[k];
  for (let k = 0; k < 18; k++) o[k] = clamp(o[k], 4, 99);
  return o;
}

// ---------- names for people who don't exist yet: first and last names already in the world, shuffled, never a real pairing
let pools = null;
export function pool() {
  if (pools) return pools;
  pools = {};
  const N = S.G.names,
    P = S.G.P;
  for (let i = 0; i < S.G.n0; i++) {
    const w = N[i].split(' ');
    if (w.length !== 2 || w[0].length < 3 || w[1].length < 3) continue;
    const q = (pools[P.nat[i]] ||= { a: [], b: [] });
    q.a.push(w[0]);
    q.b.push(w[1]);
  }
  pools.all = new Set(N.slice(0, S.G.n0));
  return pools;
}
export const resetPool = () => {
  pools = null;
};
export function madeUp(nat) {
  const p = pool(),
    q = p[nat] && p[nat].a.length > 11 ? p[nat] : p[S.nat.indexOf('England')] || Object.values(p)[0];
  for (let k = 0; k < 20; k++) {
    const n = pick(q.a) + ' ' + pick(q.b);
    if (!p.all.has(n)) return n;
  }
  return pick(q.a) + ' ' + pick(q.b).slice(0, -1) + 'er';
}

// ---------- money
/* what a pound was worth to a football club, season by season, with this summer as one. Fees went up most, then television, then wages.
   After the last line nothing moves: nobody knows, and we're not going to guess */
const ERA = {
    fee: [
      [1996, 0.1],
      [2001, 0.27],
      [2006, 0.21],
      [2010, 0.3],
      [2014, 0.42],
      [2017, 0.78],
      [2022, 0.88],
      [2026, 1]
    ],
    pay: [
      [1996, 0.09],
      [2001, 0.21],
      [2006, 0.27],
      [2010, 0.38],
      [2014, 0.5],
      [2018, 0.72],
      [2022, 0.87],
      [2026, 1]
    ],
    all: [
      [1996, 0.45],
      [2006, 0.6],
      [2016, 0.76],
      [2026, 1]
    ]
  },
  RICH06 = { ENG1: 1.3, ENG2: 0.85, ESP1: 1.12, ITA1: 1.15, GER1: 0.92, FRA1: 0.88, SAU1: 0.35, USA1: 0.35, TUR1: 0.85 };
const line = (l, y) => {
  if (y <= l[0][0]) return l[0][1];
  for (let k = 1; k < l.length; k++)
    if (y <= l[k][0]) {
      const [a, u] = l[k - 1],
        [b, v] = l[k];
      return u + ((v - u) * (y - a)) / (b - a);
    }
  return 1;
};
/* only the stories that start in another summer need to know. Prices move once a year, in July */
let eraY = 0,
  eraV = null;
export const era = k => {
  if (!S.G?.y0) return 1;
  const y = seasonOf(S.G.day);
  if (y !== eraY || !eraV) {
    eraY = y;
    eraV = Object.fromEntries(Object.entries(ERA).map(([k, l]) => [k, line(l, y)]));
  }
  return eraV[k];
};
/* the rules move as well: three substitutes and seven on the bench until 2020 */
export const SUBS = () => (S.G?.y0 && seasonOf(S.G.day) < 2020 ? 3 : 5),
  BENCH = () => (S.G?.y0 && seasonOf(S.G.day) < 2020 ? 7 : 9);
/* how far along we are from then to now */
export const late = () => (S.G?.y0 ? clamp((seasonOf(S.G.day) - 2006) / 20, 0, 1) : 1);
/* which countries had the money */
export const rich = lg => {
  const b = RICH[lg] ?? 0.72;
  if (!S.G?.y0) return b;
  const a = RICH06[lg] ?? 0.72;
  return a + (b - a) * late();
};
export const worth = (ab, a, pot = ab, yrs = 2) => {
  let v = 7e4 * Math.exp((ab - 50) * 0.1815);
  if (ab > 84) v *= 1 - (ab - 84) * 0.012;
  const up = Math.max(0, pot - ab);
  v *= a < 24 ? 1 + up * 0.085 : a < 27 ? 1.08 + up * 0.05 : a < 29 ? 1 : a < 31 ? 0.8 : a < 33 ? 0.55 : a < 35 ? 0.3 : 0.14;
  if (a < 20 && pot > 70) v = Math.max(v, 7e4 * Math.exp((pot - 50) * 0.1815) * 0.22);
  return v * (yrs < 0.4 ? 0.35 : yrs < 1 ? 0.62 : yrs < 2 ? 0.88 : 1);
};
export const RICH = {
  ENG1: 1.45,
  ENG2: 1.05,
  ESP1: 1.0,
  ITA1: 0.95,
  GER1: 1.0,
  FRA1: 0.85,
  SAU1: 2.1,
  ENG3: 1.0,
  ENG4: 1.0,
  ENG5: 0.95,
  USA1: 1.2,
  TUR1: 1.1
};
export const yrsLeft = i => 2000 + S.G.P.end[i] + 0.5 - (year(S.G.day) + (month(S.G.day) - 1) / 12);
export const value = i => {
  const P = S.G.P;
  return roundM(
    worth(P.ab[i] / 10, age(i), P.pot[i] / 10, yrsLeft(i)) *
      era('fee') *
      (P.club[i] >= 0 ? 0.75 + 0.25 * (S.G.y0 ? rich(C(P.club[i]).lg) : RICH[C(P.club[i]).lg] || 0.8) : 0.6)
  );
};
export const fairWage = (ab, lg, a = 26) =>
  Math.max(
    S.G?.y0 ? 150 : 250,
    roundW(560 * Math.exp((ab - 50) * 0.1555) * rich(lg) * era('pay') * (a < 21 ? 0.55 : a < 23 ? 0.8 : a > 33 ? 0.85 : 1))
  );
export const roundM = v => {
    const m = v < 1e4 ? 500 : v < 1e5 ? 5e3 : v < 1e6 ? 2.5e4 : v < 1e7 ? 1e5 : 5e5;
    return Math.round(v / m) * m;
  },
  roundW = v => {
    const m = v < 1e3 ? 25 : v < 1e4 ? 100 : v < 1e5 ? 500 : 2500;
    return Math.round(v / m) * m;
  };
export const money = v => {
  const a = Math.abs(v),
    s = v < 0 ? '−£' : '£';
  return a >= 1e9
    ? s + (a / 1e9).toFixed(2) + 'bn'
    : a >= 9.95e6
      ? s + Math.round(a / 1e6) + 'm'
      : a >= 1e6
        ? s + (a / 1e6).toFixed(1).replace('.0', '') + 'm'
        : a >= 1e3
          ? s + Math.round(a / 1e3) + 'k'
          : s + Math.round(a);
};

// ---------- taking on a new person
export function born(o) {
  const G = S.G,
    P = G.P;
  let i = G.free.length ? G.free.pop() : G.np++;
  if (i >= CAP) {
    i = P.club.findIndex((c, k) => k < G.np && P.flag[k] & F.GONE);
    if (i < 0) return -1;
  }
  for (const k in PF) P[k][i] = 0;
  G.names[i] = o.name;
  P.born[i] = o.born;
  P.nat[i] = o.nat;
  P.p1[i] = o.pos[0];
  P.p2[i] = o.pos[1] ?? 99;
  P.p3[i] = o.pos[2] ?? 99;
  P.foot[i] = o.foot ?? 1;
  P.ht[i] = o.ht || 181;
  P.club[i] = o.club;
  P.ab[i] = Math.round(o.ab * 10);
  P.pot[i] = Math.round(Math.max(o.ab, o.pot) * 10);
  P.end[i] = o.end;
  P.par[i] = -1;
  P.fit[i] = 95;
  P.mor[i] = 65;
  P.form[i] = 65;
  P.flag[i] = o.flag || 0;
  P.since[i] = G.day;
  P.no[i] = 0;
  if (o.club >= 0) {
    G.sq[o.club].push(i);
    P.no[i] = number(o.club, i);
    P.wage[i] = o.wage ?? fairWage(o.ab, C(o.club).lg, age(i));
  }
  return i;
}
export function number(c, i, want) {
  const G = S.G,
    P = G.P,
    u = new Set(G.sq[c].filter(j => j !== i).map(j => P.no[j]));
  if (want && !u.has(want)) return want;
  const pref = {
    GK: [1, 13, 12, 31],
    RB: [2, 22, 12],
    CB: [4, 5, 6, 15, 3, 24],
    LB: [3, 23, 33],
    DM: [6, 16, 28],
    CM: [8, 14, 18, 16, 20],
    AM: [10, 20, 21, 8],
    RW: [7, 17, 11, 27],
    LW: [11, 7, 19, 17],
    ST: [9, 19, 29, 10, 18]
  }[POS[P.p1[i]]];
  for (const n of pref) if (!u.has(n)) return n;
  for (let n = 21; n < 99; n++) if (!u.has(n)) return n;
  return 99;
}
export function moveTo(i, c) {
  const G = S.G,
    P = G.P,
    o = P.club[i];
  if (o >= 0) {
    const q = G.sq[o],
      k = q.indexOf(i);
    if (k >= 0) q.splice(k, 1);
    const t = C(o).xi;
    if (t) {
      const j = t.indexOf(i);
      if (j >= 0) t[j] = -1;
    }
  }
  P.club[i] = c;
  P.since[i] = Math.max(1, G.day); // nought means he was here before you were
  if (c >= 0) {
    G.sq[c].push(i);
    P.no[i] = number(c, i, P.no[i]);
  }
}
export const level = c => {
  const P = S.G.P,
    a = S.G.sq[c].map(i => P.ab[i]).sort((x, y) => y - x);
  let s = 0;
  const n = Math.min(14, a.length);
  for (let i = 0; i < n; i++) s += a[i];
  return n ? s / n / 10 : 45;
};
export const Cap = s => String(s ?? '').replace(/^[“‘"']?./u, c => c.toUpperCase());
