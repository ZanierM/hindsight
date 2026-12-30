// Fixtures, tables, cups and Europe, for forty leagues at once.
import { S, R, ri, chance, pick, clamp, ymd, year, month, dow, seasonOf, seasonName, C, L, isMe, level, POS } from './core.js';
import { quick } from './squad.js';
/* a competition: {id,name,t:'L'|'K'|'E', m:[[day,home,away,hg,ag,round,extra]], ...}. A match is [day, a, b, h, w, round, x]; h is -1 until it's played. */
export const LGX = {
  // ups, play-off places, downs, European places, split
  ENG1: { d: 3, ucl: 5, uel: 2, uecl: 1 },
  ENG2: { u: 2, po: [3, 8], d: 3 },
  ENG3: { u: 2, po: [3, 6], d: 4 },
  ENG4: { u: 3, po: [4, 7], d: 2 },
  ENG5: { u: 1, po: [2, 7], d: 0, one: 1 },
  SCO1: { d: 1, ucl: 1, uel: 1, uecl: 1, split: 5 },
  SCO2: { u: 1 },
  ESP1: { d: 3, ucl: 5, uel: 2, uecl: 1 },
  ESP2: { u: 2, po: [3, 6], d: 0 },
  ITA1: { d: 3, ucl: 4, uel: 2, uecl: 1 },
  ITA2: { u: 2, po: [3, 8] },
  GER1: { d: 3, ucl: 4, uel: 2, uecl: 1 },
  GER2: { u: 3 },
  FRA1: { d: 3, ucl: 4, uel: 2, uecl: 1 },
  FRA2: { u: 3 },
  NED1: { d: 3, ucl: 2, uel: 1, uecl: 1 },
  NED2: { u: 2, po: [3, 6] },
  POR1: { ucl: 2, uel: 1, uecl: 1 },
  BEL1: { ucl: 1, uel: 1, uecl: 1 },
  TUR1: { ucl: 1, uel: 1, uecl: 1 },
  GRE1: { ucl: 1, uel: 1, uecl: 1 },
  AUT1: { ucl: 1, uel: 1, uecl: 1, split: 10 },
  SUI1: { ucl: 0, uel: 1, uecl: 1, split: 5 },
  DEN1: { ucl: 1, uel: 0, uecl: 2, split: 10 },
  CRO1: { ucl: 0, uel: 1, uecl: 1 },
  NOR1: { ucl: 1, uel: 0, uecl: 1 },
  SWE1: { uel: 1, uecl: 1 },
  BRA1: { d: 4 },
  BRA2: { u: 4 },
  USA1: { ko: [16, 'MLS Cup'], first: "Supporters' Shield" },
  MEX1: {},
  ARG1: { ko: [8, 'Title play-offs'], first: 'First in the league table' },
  COL1: { ko: [8, 'Title play-offs'], first: 'First in the league table' },
  CHI1: {},
  SAU1: {},
  AUS1: { ko: [6, 'Grand Final'], first: 'First in the league table' },
  JPN1: {}
};
export const LADDER = {
  gb: ['ENG1', 'ENG2', 'ENG3', 'ENG4', 'ENG5'],
  sc: ['SCO1', 'SCO2'],
  es: ['ESP1', 'ESP2'],
  it: ['ITA1', 'ITA2'],
  de: ['GER1', 'GER2'],
  fr: ['FRA1', 'FRA2'],
  nl: ['NED1', 'NED2'],
  br: ['BRA1', 'BRA2']
};
const SUMMER = {
  NOR1: [3, 14, 11, 28],
  SWE1: [4, 4, 11, 21],
  USA1: [2, 20, 10, 23],
  BRA1: [1, 30, 12, 2],
  BRA2: [3, 20, 11, 27],
  ARG1: [1, 23, 11, 27],
  COL1: [1, 24, 11, 14],
  CHI1: [1, 29, 11, 28]
};
export const legs = n => (n <= 10 ? 4 : n <= 12 ? 3 : 2);
/* other clubs' reserves: they can win the league they're in, but they can't go up, and they don't get a cup */
export const reserves = c => /^Jong |^Real Sociedad B$|^Celta Fortuna$/.test(C(c)?.n || '');
/* America plays a short season in the spring of 2027, then starts in July like everybody else */
export const flips = () => {
  const G = S.G,
    l = G.lg.USA1,
    q = G.cp.USA1;
  return !!(l?.halves && l.cal === 'S' && q.y === 2027 && q.done === 2 && G.cp.USA1K?.win != null && year(G.day) === 2027);
};
/* does this league start again on the first of July? */
export const turns = id => L(id)?.cal !== 'S' || (id === 'USA1' && flips());
// ---------- the diary
export function index() {
  const G = S.G;
  G.byDay = new Map();
  for (const id in G.cp) {
    const c = G.cp[id];
    c.m.forEach((m, k) => {
      if (m[3] < 0) put(m[0], id, k);
    });
  }
}
const put = (d, id, k) => {
  const G = S.G;
  let q = G.byDay.get(d);
  if (!q) G.byDay.set(d, (q = []));
  q.push([id, k]);
};
export const matchesOn = d => S.G.byDay.get(d) || [];
export function busy(c, d, pad = 1) {
  for (let x = d - pad; x <= d + pad; x++)
    for (const [id, k] of matchesOn(x)) {
      const m = S.G.cp[id].m[k];
      if (m[3] < 0 && (m[1] === c || m[2] === c)) return true;
    }
  return false;
}
export function free(a, b, from) {
  for (let d = from; d < from + 150; d++) {
    const w = dow(d);
    if ((w === 2 || w === 3 || w === 4) && !busy(a, d) && !busy(b, d)) return d;
  }
  for (let d = from; d < from + 60; d++) if (!busy(a, d, 0) && !busy(b, d, 0)) return d;
  return from + 3;
}
function shift(id, k, d) {
  const G = S.G,
    m = G.cp[id].m[k],
    q = G.byDay.get(m[0]);
  if (q) {
    const j = q.findIndex(x => x[0] === id && x[1] === k);
    if (j >= 0) q.splice(j, 1);
  }
  m[0] = d;
  put(d, id, k);
}
export function add(id, m) {
  const c = S.G.cp[id];
  c.m.push(m);
  put(m[0], id, c.m.length - 1);
  return c.m.length - 1;
}
/* what a club has coming up, soonest first */
export const ahead = (c, n = 3) => {
  const o = [];
  for (const id in S.G.cp) for (const m of S.G.cp[id].m) if (m[3] < 0 && (m[1] === c || m[2] === c)) o.push([m, id]);
  return o.sort((a, b) => a[0][0] - b[0][0]).slice(0, n);
};
/* cup ties push league games out of the way */
function clear(a, d, me) {
  const G = S.G;
  for (let x = d - 1; x <= d + 1; x++)
    for (const [id, k] of [...matchesOn(x)]) {
      if (id === me) continue;
      const c = G.cp[id],
        m = c.m[k];
      if (c.t === 'L' && m[3] < 0 && (m[1] === a || m[2] === a)) shift(id, k, free(m[1], m[2], Math.max(d + 3, G.day + 2)));
    }
}
export const nextFor = (c, from = S.G.day) => {
  let b = null;
  for (const id in S.G.cp) {
    const q = S.G.cp[id];
    for (let k = 0; k < q.m.length; k++) {
      const m = q.m[k];
      if (m[3] < 0 && (m[1] === c || m[2] === c) && m[0] >= from && (!b || m[0] < b.m[0])) b = { id, k, m };
    }
  }
  return b;
};
export const runOf = (c, n = 5, comp) => {
  const o = [];
  for (const id in S.G.cp) {
    if (comp ? id !== comp : S.G.cp[id].t === 'F') continue;
    for (const m of S.G.cp[id].m) if (m[3] >= 0 && (m[1] === c || m[2] === c)) o.push([m, id]);
  }
  o.sort((a, b) => b[0][0] - a[0][0]);
  return o.slice(0, n);
};
export const resOf = (m, c) => {
  const f = m[1] === c ? m[3] : m[4],
    a = m[1] === c ? m[4] : m[3];
  return f > a ? 'W' : f < a ? 'L' : 'D';
};
// ---------- tables
export function table(id, half) {
  const q = S.G.cp[id],
    T = {};
  for (const c of q.teams) T[c] = { c, p: 0, w: 0, d: 0, l: 0, f: 0, a: 0, pts: -(q.ded?.[c] || 0) };
  for (const m of q.m) {
    if (m[3] < 0 || (half && m[6] === 's' && 0)) continue;
    const x = T[m[1]],
      y = T[m[2]];
    if (!x || !y) continue;
    x.p++;
    y.p++;
    x.f += m[3];
    x.a += m[4];
    y.f += m[4];
    y.a += m[3];
    if (m[3] > m[4]) {
      x.w++;
      y.l++;
      x.pts += 3;
    } else if (m[3] < m[4]) {
      y.w++;
      x.l++;
      y.pts += 3;
    } else {
      x.d++;
      y.d++;
      x.pts++;
      y.pts++;
    }
  }
  const o = Object.values(T).sort((a, b) => b.pts - a.pts || b.f - b.a - (a.f - a.a) || b.f - a.f || a.c - b.c);
  if (q.top) {
    const s = new Set(q.top);
    o.sort((a, b) => s.has(b.c) - s.has(a.c));
  }
  return o;
}
const tc = new Map();
export const tab = id => {
  const G = S.G,
    q = G.cp[id],
    n = q.v || 0,
    k = tc.get(id);
  if (k && k.g === G && k.n === n) return k.t;
  const t = table(id);
  tc.set(id, { g: G, n, t });
  return t;
};
export const place = c => {
  const id = C(c).lg;
  return id === 'EUR' || !S.G.cp[id] ? 0 : tab(id).findIndex(x => x.c === c) + 1;
};
// ---------- making a season
function rounds(t, lg) {
  const a = [...t];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(R() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a.length & 1) a.push(-1);
  const n = a.length,
    o = [];
  for (let r = 0; r < n - 1; r++) {
    const q = [];
    for (let i = 0; i < n / 2; i++) {
      let x = a[i],
        y = a[n - 1 - i];
      if (i === 0 ? r & 1 : i & 1) [x, y] = [y, x];
      if (x >= 0 && y >= 0) q.push([x, y]);
    }
    o.push(q);
    a.splice(1, 0, a.pop());
  }
  let out = [...o];
  for (let l = 1; l < lg; l++) out = out.concat(o.map(q => q.map(([x, y]) => (l & 1 ? [y, x] : [x, y]))));
  return out;
}
const EUW = y =>
  [
    [y, 9, 15],
    [y, 9, 29],
    [y, 10, 20],
    [y, 11, 3],
    [y, 11, 24],
    [y, 12, 8],
    [y + 1, 1, 19],
    [y + 1, 1, 26],
    [y + 1, 2, 16],
    [y + 1, 2, 23],
    [y + 1, 3, 9],
    [y + 1, 3, 16],
    [y + 1, 4, 6],
    [y + 1, 4, 13],
    [y + 1, 4, 27],
    [y + 1, 5, 4]
  ]
    .map(a => ymd(...a))
    .map(d => d - ((dow(d) + 5) % 7));
const near = (d, w) => d + ((w - dow(d) + 7) % 7); // the first such weekday on or after d
function slots(a, b, n, top, y) {
  // match weekends between two days, then midweeks if there aren't enough
  const brk = top
      ? [
          [y, 9, 1, 11],
          [y, 10, 3, 11],
          [y, 11, 9, 11],
          [y + 1, 3, 20, 12]
        ].map(([q, m, d, l]) => [ymd(q, m, d), ymd(q, m, d) + l])
      : [],
    we = [],
    mw = [],
    eu = new Set(EUW(y));
  for (let d = near(a, 6); d <= b; d += 7) {
    if (!brk.some(([x, z]) => d >= x && d <= z)) we.push(d);
    const t = d + 3;
    if (t < b && !(top && eu.has(t)) && !brk.some(([x, z]) => t >= x && t <= z)) mw.push(t);
  }
  if (we.length >= n) {
    const o = [];
    for (let i = 0; i < n; i++) o.push(we[Math.round((i * (we.length - 1)) / Math.max(1, n - 1))]);
    return o;
  }
  const k = n - we.length;
  mw.sort((p, q) => {
    const f = d => (Math.abs(month(d) - 12) < 2 ? -1 : 0);
    return f(p) - f(q);
  });
  const z = [];
  const st = Math.max(1, Math.floor(mw.length / k));
  for (let i = 0; i < mw.length && z.length < k; i += st) z.push(mw[i]);
  for (const d of mw) {
    if (z.length >= k) break;
    if (!z.includes(d)) z.push(d);
  }
  let e = b;
  while (we.length + z.length < n) z.push((e -= 4));
  return we.concat(z).sort((p, q) => p - q);
}
/* everybody in your half once, seven at home and seven away */
function sprints(H) {
  const [e, w] = H.map(t => rounds(t, 1)),
    n = {};
  const all = [...e, ...w].flat();
  for (const [x] of all) n[x] = (n[x] || 0) + 1;
  for (let g = 0; g < 400; g++) {
    const m = all.find(([x, z]) => (n[x] || 0) > 7 && (n[z] || 0) < 7) || all.find(([x, z]) => (n[x] || 0) > (n[z] || 0) + 1);
    if (!m) break;
    n[m[0]]--;
    n[m[1]] = (n[m[1]] || 0) + 1;
    m.reverse();
  }
  return e.map((r, k) => r.concat(w[k] || []));
}
export function makeLeague(id, y) {
  // y: the year it starts
  const G = S.G,
    l = L(id),
    q = G.cp[id],
    sm = SUMMER[id];
  /* last season's table goes in the drawer */
  if (q.m.some(m => m[3] >= 0))
    q.old = { y: q.y, s: l.cal === 'S', t: tab(id).map(x => [x.c, x.p, x.w, x.d, x.l, x.f, x.a, x.pts]), ded: q.ded };
  q.teams = [...l.teams];
  q.m = [];
  q.v = (q.v || 0) + 1;
  q.y = y;
  q.done = 0;
  q.top = null;
  q.po = null;
  q.ded = null;
  q.halves = l.halves || null;
  const n = q.teams.length,
    lg = id === 'USA1' || id === 'ARG1' ? 1 : id === 'NOR1' || id === 'SWE1' ? 2 : legs(n),
    sprint = id === 'USA1' && l.halves && l.cal === 'S' && y === 2027,
    rs = sprint ? sprints(l.halves) : rounds(q.teams, lg),
    top = l.tier === 1;
  if (id === 'USA1' && l.halves && (sprint || l.cal === 'A')) {
    const ds = sprint
      ? slots(ymd(y, 2, 20), ymd(y, 5, 8), rs.length, false, y)
      : slots(ymd(y, 7, 17), ymd(y, 12, 12), 17, false, y).concat(
          slots(ymd(y + 1, 2, 6), ymd(y + 1, 4, 29), rs.length - 17, false, y)
        );
    rs.forEach((r, k) => r.forEach(([x, z], j) => q.m.push([ds[k] + (j < r.length * 0.7 ? 0 : 1), x, z, -1, -1, k + 1])));
    return;
  }
  const [a, b] = sm
    ? [ymd(y, sm[0], sm[1]), ymd(y, sm[2], sm[3])]
    : [
        ymd(y, 8, top ? 15 : 8),
        ymd(y + 1, 5, l.cc === 'gb' ? (top ? 22 : 1) : LGX[id]?.split ? 3 : 17) - (LGX[id]?.split ? LGX[id].split * 3 : 0)
      ];
  const ds = slots(a, b, rs.length, top && !sm, y);
  rs.forEach((r, k) =>
    r.forEach(([x, z], j) => {
      const wk = dow(ds[k]) === 6,
        o = wk ? (j < r.length * 0.62 ? 0 : j < r.length * 0.92 ? 1 : top ? pick([-1, 2]) : 0) : j < r.length * 0.6 ? 0 : 1;
      q.m.push([ds[k] + o, x, z, -1, -1, k + 1]);
    })
  );
}
// ---------- cups
const NTH = ['First round', 'Second round', 'Third round', 'Fourth round', 'Fifth round'];
export const CUPS = {
  gb: [
    [
      'FAC',
      'FA Cup',
      ['ENG3', 'ENG4', 'ENG5'],
      [
        [11, 7, 6],
        [12, 5, 6],
        [1, 9, 6],
        [2, 13, 6],
        [3, 6, 6],
        [4, 3, 6],
        [4, 24, 6],
        [5, 15, 6]
      ],
      { late: ['ENG1', 'ENG2'], names: NTH }
    ],
    [
      'EFL',
      'EFL Cup',
      ['ENG1', 'ENG2', 'ENG3', 'ENG4'],
      [
        [8, 11, 2],
        [8, 25, 2],
        [9, 22, 2],
        [10, 27, 2],
        [12, 15, 2],
        [1, 12, 2],
        [2, 28, 0]
      ],
      { names: NTH, semi: 21 }
    ]
  ],
  sc: [
    [
      'SCP',
      'Scottish Cup',
      ['SCO1', 'SCO2'],
      [
        [1, 16, 6],
        [2, 6, 6],
        [3, 6, 6],
        [4, 17, 6],
        [5, 22, 6]
      ]
    ]
  ],
  es: [
    [
      'CDR',
      'Copa del Rey',
      ['ESP1', 'ESP2'],
      [
        [12, 16, 3],
        [1, 6, 3],
        [2, 3, 3],
        [3, 2, 3],
        [4, 24, 6]
      ]
    ]
  ],
  it: [
    [
      'COP',
      'Coppa Italia',
      ['ITA1', 'ITA2'],
      [
        [8, 14, 5],
        [9, 23, 3],
        [12, 2, 3],
        [1, 26, 2],
        [3, 3, 3],
        [5, 13, 3]
      ]
    ]
  ],
  de: [
    [
      'DFB',
      'DFB-Pokal',
      ['GER1', 'GER2'],
      [
        [8, 14, 5],
        [10, 28, 3],
        [12, 2, 3],
        [2, 2, 2],
        [4, 21, 3],
        [5, 22, 6]
      ]
    ]
  ],
  fr: [
    [
      'CDF',
      'Coupe de France',
      ['FRA1', 'FRA2'],
      [
        [12, 19, 6],
        [1, 9, 6],
        [2, 2, 3],
        [3, 2, 3],
        [4, 20, 2],
        [5, 22, 6]
      ]
    ]
  ],
  nl: [
    [
      'KNV',
      'KNVB Beker',
      ['NED1', 'NED2'],
      [
        [10, 28, 3],
        [12, 16, 3],
        [1, 12, 3],
        [2, 2, 3],
        [3, 2, 3],
        [4, 18, 0]
      ]
    ]
  ],
  pt: [
    [
      'TDP',
      'Taça de Portugal',
      ['POR1'],
      [
        [11, 21, 6],
        [1, 3, 0],
        [2, 3, 3],
        [4, 20, 2],
        [5, 23, 0]
      ]
    ]
  ],
  be: [
    [
      'BEC',
      'Belgian Cup',
      ['BEL1'],
      [
        [12, 2, 3],
        [1, 12, 3],
        [2, 3, 3],
        [3, 20, 6],
        [5, 9, 0]
      ]
    ]
  ],
  tr: [
    [
      'TRC',
      'Turkish Cup',
      ['TUR1'],
      [
        [12, 16, 3],
        [2, 3, 3],
        [3, 3, 3],
        [4, 21, 3],
        [5, 14, 4]
      ]
    ]
  ],
  at: [
    [
      'OFB',
      'ÖFB-Cup',
      ['AUT1'],
      [
        [10, 28, 3],
        [2, 3, 3],
        [3, 3, 3],
        [5, 1, 6]
      ]
    ]
  ],
  ch: [
    [
      'SFV',
      'Swiss Cup',
      ['SUI1'],
      [
        [12, 2, 3],
        [2, 2, 2],
        [4, 14, 3],
        [5, 23, 0]
      ]
    ]
  ],
  gr: [
    [
      'GRC',
      'Greek Cup',
      ['GRE1'],
      [
        [12, 16, 3],
        [1, 12, 3],
        [2, 10, 3],
        [5, 16, 6]
      ]
    ]
  ],
  dk: [
    [
      'DBU',
      'Danish Cup',
      ['DEN1'],
      [
        [10, 28, 3],
        [3, 2, 3],
        [4, 21, 3],
        [5, 14, 4]
      ]
    ]
  ]
};
const RN = n =>
  ({ 2: 'Final', 4: 'Semi-finals', 8: 'Quarter-finals', 16: 'Round of 16', 32: 'Round of 32', 64: 'Round of 64' })[n] ||
  `Round of ${n}`;
/* clubs from below the leagues, who turn up for the first round with their own towels */
const BELOW = [
  'Chester',
  'Darlington',
  'Spennymoor Town',
  'South Shields',
  'Macclesfield',
  'Chorley',
  'Curzon Ashton',
  'Scarborough Athletic',
  'Buxton',
  "King's Lynn Town",
  'Hereford',
  'Torquay United',
  'Dorking Wanderers',
  'Maidstone United',
  'Ebbsfleet United',
  'Dagenham & Redbridge',
  'Chesham United',
  'Slough Town',
  'Weston-super-Mare',
  'Bath City',
  'Chippenham Town',
  'Farnborough',
  'Tonbridge Angels',
  'Dover Athletic',
  'Maidenhead United',
  'Braintree Town',
  'St Albans City',
  'Truro City'
];
let guest = null;
export const onGuest = f => {
  guest = f;
};
function strangers(n) {
  const l = BELOW.filter(x => !S.G.clubs.some(c => c.n === x && c.lg !== 'OUT')),
    o = [];
  while (o.length < n && l.length) o.push(guest(l.splice(Math.floor(R() * l.length), 1)[0], 'gb', 49));
  return o;
}
export function makeCup(cc, y) {
  for (const [id, nm, ls, ds, o = {}] of CUPS[cc] || []) {
    const G = S.G,
      of = x => x.flatMap(k => (L(k) ? L(k).teams : [])).filter(c => !reserves(c)),
      all = of(ls).sort((a, b) => C(b).rep - C(a).rep),
      late = o.late ? of(o.late) : null,
      N = late ? (2 ** (ds.length - 2) - late.length) * 4 : 2 ** ds.length,
      t = all.slice(0, N);
    if (late) t.push(...strangers(N - t.length));
    const q = (G.cp[id] = {
      id,
      name: nm,
      t: 'K',
      cc,
      m: [],
      teams: late ? t.concat(late) : t,
      rd: [],
      y,
      v: 1,
      late,
      names: o.names,
      semi: o.semi,
      days: ds.map(([m, d, w]) => {
        const e = ymd(m >= 7 ? y : y + 1, m, d);
        return e - ((dow(e) - w + 7) % 7);
      })
    });
    const n2 = 2 ** Math.ceil(Math.log2(t.length));
    draw(q, t, !late && n2 / 2 < t.length ? n2 - t.length : 0);
  }
}
function draw(q, t, byes = 0) {
  const G = S.G,
    a = [...t];
  const seeded = a.sort((x, y) => (C(y)?.rep || 0) - (C(x)?.rep || 0));
  const by_ = seeded.splice(0, byes);
  for (let i = seeded.length - 1; i > 0; i--) {
    const j = Math.floor(R() * (i + 1));
    [seeded[i], seeded[j]] = [seeded[j], seeded[i]];
  }
  const n = t.length + byes,
    r = { n: n > 8 ? q.names?.[q.rd.length] || RN(n) : RN(n), ties: [], thru: by_ },
    k = q.rd.length;
  let d = q.days ? q.days[Math.min(k + (q.days.length - Math.round(Math.log2(n))), q.days.length - 1)] : null;
  if (q.days && k < q.days.length) d = q.days[q.days.length - Math.round(Math.log2(Math.max(2, n)))];
  if (q.late) d = q.days[k];
  d = Math.max(d ?? 0, G.day + 3);
  q.rd.push(r);
  for (let i = 0; i + 1 < seeded.length; i += 2) tie(q, r, seeded[i], seeded[i + 1], d, q.semi ? n === 4 : q.two && n > 2, k + 1);
}
function tie(q, r, a, b, d, two, k) {
  clear(a, d, q.id);
  clear(b, d, q.id);
  const x = r.ties.length % 3 === 2 ? 1 : 0,
    m1 = add(q.id, [d + (two ? x : 0), a, b, -1, -1, k, r.n === 'Final' ? 'n' : '']);
  let m2 = -1;
  if (two) {
    const e = d + (q.semi || q.gap || 7) + x;
    clear(a, e, q.id);
    clear(b, e, q.id);
    m2 = add(q.id, [e, b, a, -1, -1, k, 'b']);
  }
  r.ties.push([a, b, m1, m2, -1]);
}
export function cupTie(q, k) {
  const r = q.rd.at(-1);
  return r?.ties.find(t => t[2] === k || t[3] === k);
}
export function cupAfter(id, k, x) {
  // a cup match is over: settle the tie, then draw the next round when they're all in
  const G = S.G,
    q = G.cp[id];
  for (const r of q.rd) {
    const t = r.ties.find(t => t[2] === k || t[3] === k);
    if (!t || t[4] >= 0) continue;
    if (t[3] >= 0 && k === t[2]) return null;
    const m = q.m[k];
    let a = 0,
      b = 0;
    if (t[3] >= 0) {
      const m1 = q.m[t[2]],
        m2 = q.m[t[3]];
      a = m1[3] + m2[4];
      b = m1[4] + m2[3];
    } else {
      a = m[3];
      b = m[4];
    }
    t[4] =
      a > b ? t[0] : b > a ? t[1] : x?.pens ? (x.pens.a > x.pens.b === (m[1] === t[0]) ? t[0] : t[1]) : chance(0.5) ? t[0] : t[1];
    if (x?.pens) t[5] = [x.pens.a, x.pens.b, m[1]];
    return { r, t, win: t[4], lose: t[4] === t[0] ? t[1] : t[0] };
  }
}
export function nextRound(q) {
  const r = q.rd.at(-1);
  if (!r || q.win != null || r.ties.some(t => t[4] < 0)) return false;
  const w = r.ties.map(t => t[4]).concat(r.thru || []);
  if (q.late && q.rd.length === 2) {
    /* the big clubs get out of the car */
    w.push(...q.late);
    q.late = null;
  }
  if (w.length === 1) {
    q.win = w[0];
    q.run = r.ties[0] ? (r.ties[0][4] === r.ties[0][0] ? r.ties[0][1] : r.ties[0][0]) : null;
    return 'won';
  }
  if (q.t === 'E') return euroNext(q, r, w);
  q.seed ? seeded(q, w) : draw(q, w);
  return 'drawn';
}
/* the end-of-season kind: best against worst, and the better side gets the good dressing room */
function seeded(q, w) {
  const G = S.G,
    at = c => q.seed.indexOf(c),
    by = l => [...l].sort((a, b) => at(a) - at(b)),
    H = q.halves,
    gr = H ? H.map(h => by(w.filter(c => h.includes(c)))).filter(l => l.length) : [by(w)],
    n = w.length,
    r = { n: n > 8 ? RN(n) : q.nm?.[n] || RN(n), ties: [], thru: [] },
    d = q.rd.length ? Math.max(G.day + (n === 2 ? 6 : 4), G.day + 3) : Math.max(near(G.day + 4, 6), G.day + 4),
    two = q.two && n > 2 && n <= 4;
  q.rd.push(r);
  if (gr.length === 2 && gr.every(l => l.length === 1)) gr.splice(0, 2, by([gr[0][0], gr[1][0]]));
  for (const l of gr) {
    const by_ = 2 ** Math.ceil(Math.log2(l.length)) - l.length,
      s = l.slice(by_);
    r.thru.push(...l.slice(0, by_));
    for (let i = 0; i < s.length / 2; i++) {
      const hi = s[i],
        lo = s[s.length - 1 - i];
      tie(q, r, two ? lo : hi, two ? hi : lo, n === 2 ? near(d, 6) : d, two, q.rd.length);
    }
  }
}
// ---------- Europe
export const EUN = { UCL: 'Champions League', UEL: 'Europa League', UECL: 'Conference League' };
/* it wasn't always called that */
export const eun = (id, y = 2026) =>
  id === 'UEL' && y < 2009 ? 'UEFA Cup' : id === 'UECL' && y < 2021 ? 'Intertoto Cup' : EUN[id];
export function makeEurope(id, t, y) {
  const G = S.G,
    eu = EUW(y),
    n = id === 'UECL' ? 6 : 8,
    w = id === 'UECL' ? [2, 3, 4, 5, 5, 5] : null,
    q = (G.cp[id] = { id, name: eun(id, y), t: 'E', m: [], teams: t, rd: [], y, v: 1, ko: eu.slice(8) });
  const s = [...t].sort((a, b) => C(b).rep - C(a).rep),
    T = [];
  for (let i = 0; i < 36; i++) T.push(s[i]);
  // everyone meets opponents from right across the seedings: a circle draw with the step changing each night
  const ds = id === 'UECL' ? [eu[1], eu[2], eu[3], eu[4], eu[5], eu[5] + 7] : eu.slice(0, 8);
  const step = [1, 5, 9, 13, 17, 7, 11, 15];
  for (let r = 0; r < n; r++) {
    const used = new Set(),
      k = step[r];
    for (let i = 0; i < 36; i++) {
      if (used.has(i)) continue;
      let j = -1;
      for (let e = 0; e < 36; e++) {
        const z = (i + k + e * 2) % 36;
        if (
          z !== i &&
          !used.has(z) &&
          !q.m.some(m => (m[1] === T[i] && m[2] === T[z]) || (m[1] === T[z] && m[2] === T[i])) &&
          (C(T[i]).cc !== C(T[z]).cc || e > 24)
        ) {
          j = z;
          break;
        }
      }
      if (j < 0) j = [...Array(36).keys()].find(z => z !== i && !used.has(z));
      if (j == null) continue;
      used.add(i);
      used.add(j);
      const ha = c => q.m.filter(m => m[1] === c).length,
        flip = ha(T[i]) > ha(T[j]) || (ha(T[i]) === ha(T[j]) && r & 1);
      q.m.push([ds[r] + (id === 'UCL' ? (used.size % 4 < 2 ? 0 : 1) : 2), T[flip ? j : i], T[flip ? i : j], -1, -1, r + 1]);
    }
  }
}
export function euroPhase(q) {
  return q.m.filter(m => m[5] < 50);
}
export function euroCheck(q) {
  if (q.rd.length || q.m.some(m => m[3] < 0)) return false;
  const t = tab(q.id).map(x => x.c),
    r = { n: 'Knockout play-offs', ties: [], thru: t.slice(0, 8) };
  q.fin = t;
  q.rd.push(r);
  const d = q.ko[0],
    o = q.id === 'UCL' ? 0 : 2;
  for (let i = 0; i < 8; i++) tie(q, r, t[23 - i], t[8 + i], Math.max(d + o, S.G.day + 4), true, 51);
  return true;
}
function euroNext(q, r, w) {
  const n = w.length,
    k = q.rd.length,
    o = q.id === 'UCL' ? 0 : 2,
    nr = { n: RN(n), ties: [] };
  q.rd.push(nr);
  if (n === 16) {
    const f = q.fin,
      seeds = f.slice(0, 8),
      rest = w.filter(c => !seeds.includes(c)).sort((a, b) => f.indexOf(b) - f.indexOf(a));
    for (let i = 0; i < 8; i++) tie(q, nr, rest[i], seeds[i], Math.max(q.ko[2] + o, S.G.day + 4), true, 52);
  } else {
    const a = [...w];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(R() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    const y = q.y + 1,
      fd = { UCL: ymd(y, 6, 5), UEL: ymd(y, 5, 26), UECL: ymd(y, 6, 2) }[q.id],
      d = n === 8 ? q.ko[4] : n === 4 ? q.ko[6] : 0;
    for (let i = 0; i < a.length; i += 2)
      n === 2
        ? tie(q, nr, a[i], a[i + 1], Math.max(fd, S.G.day + 3), false, 55)
        : tie(q, nr, a[i], a[i + 1], Math.max(d + o, S.G.day + 4), true, n === 8 ? 53 : 54);
  }
  return 'drawn';
}
// ---------- how a league season ends
export function leagueCheck(id) {
  // called after matches; returns things that have just been settled
  const G = S.G,
    q = G.cp[id],
    l = L(id),
    X = LGX[id] || {},
    out = [];
  if (q.done || q.m.some(m => m[3] < 0) || !q.m.length) {
    if (q.done === 1 && q.po && G.cp[q.po].win != null) {
      q.done = 2;
      q.up = [...q.up0, G.cp[q.po].win];
      out.push({ k: 'po', id, c: G.cp[q.po].win });
    }
    return out;
  }
  if (X.split && !q.top && q.teams.length === 12) {
    const t = tab(id).map(x => x.c),
      A = t.slice(0, 6),
      B = t.slice(6);
    q.top = A;
    q.v++;
    const one = X.split === 5,
      end = ymd(q.y + 1, 5, 23);
    let d = Math.max(near(G.day + 3, 6), G.day + 3);
    const gap = Math.max(3, Math.min(7, Math.floor((end - d) / X.split)));
    for (const s of [A, B])
      rounds(s, one ? 1 : 2).forEach((r, k) => r.forEach(([x, z]) => add(id, [d + k * gap, x, z, -1, -1, 100 + k, 's'])));
    out.push({ k: 'split', id });
    return out;
  }
  const t = tab(id).map(x => x.c);
  q.final = t;
  q.champ = t[0];
  q.done = 2;
  out.push({ k: 'champ', id, c: t[0] });
  const ok = t.filter(c => !reserves(c));
  q.up = q.up0 = ok.slice(0, X.u || 0);
  const nx = LADDER[l.cc];
  q.dn = X.d && nx && nx[l.tier] ? t.slice(-X.d) : [];
  const ko = (pid, nm, a, two) => {
    const c = (G.cp[pid] = { id: pid, name: nm, t: 'K', cc: l.cc, m: [], teams: a, rd: [], y: q.y, v: 1, two, gap: 4, seed: t });
    if (a.length === 6) c.nm = { 6: 'Eliminators' };
    if (q.halves) c.halves = q.halves;
    seeded(c, a);
    return pid;
  };
  if (X.po) {
    q.po = ko(id + 'P', l.name + ' play-offs', ok.slice(X.po[0] - 1, X.po[1]), !X.one);
    q.done = 1;
  }
  if (X.ko)
    ko(
      id + 'K',
      X.ko[1],
      q.halves ? q.halves.flatMap(h => t.filter(c => h.includes(c)).slice(0, X.ko[0] / 2)) : t.slice(0, X.ko[0]),
      false
    );
  return out;
}
