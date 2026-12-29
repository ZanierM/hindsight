// June, every other year. They all go off and play for somebody else, and they come back tired, or thrilled, or in Anneke's chair.
import {
  S,
  C,
  F,
  R,
  POS,
  name,
  last,
  age,
  clamp,
  hash,
  chance,
  pick,
  suits,
  jobLevel,
  isMe,
  year,
  ymd,
  month,
  sum
} from './core.js';
import { SHAPES, power, goalsFor, pois, hurt } from './squad.js';
import { trait } from './mind.js';

const EU =
    'Spain,Norway,Germany,Italy,Netherlands,Sweden,Greece,England,Belgium,Switzerland,Wales,Serbia,France,Portugal,Hungary,Ireland,Denmark,Ukraine,Austria,Croatia,Israel,Albania,Northern Ireland,Scotland,Slovenia,Bulgaria,Bosnia,Georgia,Czechia,North Macedonia,Iceland,Romania,Kazakhstan,Poland,Slovakia,Turkey,Finland,Estonia,Montenegro,Cyprus,Malta,Lithuania,Kosovo,Latvia,Russia,Armenia,Moldova,Luxembourg,Belarus,Azerbaijan'.split(
      ','
    ),
  SA = 'Brazil,Argentina,Uruguay,Colombia,Chile,Ecuador,Paraguay,Peru,Venezuela,Bolivia'.split(','),
  AF =
    'Cameroon,Senegal,Ghana,DR Congo,Morocco,Guinea,Burkina Faso,Mali,Zimbabwe,Gambia,Algeria,Nigeria,Ivory Coast,South Africa,Angola,Egypt,Mozambique,Sierra Leone,Benin,Tunisia,Kenya,Namibia,Gabon,Cape Verde,Togo,Zambia,Guinea-Bissau,Congo,Comoros,Uganda,Mauritania,Equatorial Guinea,Tanzania'.split(
      ','
    ),
  AS =
    'Japan,Australia,Uzbekistan,South Korea,Jordan,Iraq,Iran,Saudi Arabia,Qatar,United Arab Emirates,Indonesia,Oman,Lebanon,Thailand'.split(
      ','
    ),
  NA =
    'United States,Mexico,Canada,Jamaica,Panama,Costa Rica,Honduras,Haiti,Trinidad and Tobago,Curaçao,Guatemala,El Salvador,Suriname'.split(
      ','
    ),
  OC = ['New Zealand', 'Fiji'];
/* the best eleven a country's got, and the twenty-three who get a tracksuit */
export function sides() {
  const G = S.G,
    P = G.P,
    by = {};
  for (let i = 0; i < G.np; i++)
    if (P.club[i] >= 0 && !(P.flag[i] & F.GONE) && P.inj[i] <= G.day + 8 && P.ab[i] > 500) (by[S.nat[P.nat[i]]] ||= []).push(i);
  const o = {};
  for (const n in by) {
    const l = by[n].sort((a, b) => P.ab[b] - P.ab[a]).slice(0, 45);
    if (l.length < 14 || !l.some(i => P.p1[i] === 0)) continue;
    let b = null;
    for (const f of [0, 1, 2]) {
      const sl = SHAPES[f].s,
        used = new Set(),
        xi = sl.map(s => {
          let k = -1,
            v = -1;
          for (const i of l) {
            if (used.has(i) || (P.p1[i] === 0) !== (s.p === 0)) continue;
            const q = jobLevel(i, s.p);
            if (q > v) {
              v = q;
              k = i;
            }
          }
          used.add(k);
          return k;
        });
      if (xi.includes(-1)) continue;
      const p = power(xi, sl);
      if (!b || p.o + p.d > b.o + b.d) b = { o: p.o, d: p.d, xi, f };
    }
    if (!b) continue;
    const on = new Set(b.xi),
      gk = l.filter(i => P.p1[i] === 0 && !on.has(i)).slice(0, 2);
    o[n] = { ...b, sq: [...b.xi, ...gk, ...l.filter(i => !on.has(i) && P.p1[i] !== 0)].slice(0, 23) };
  }
  return o;
}
const KNOWN = { euro: 'the European Championship', copa: 'the Copa América', wc: 'the World Cup' },
  TITLE = { euro: 'European Championship', copa: 'Copa América', wc: 'World Cup' };
/* the first of June in an even year */
export function begin() {
  const G = S.G,
    y = year(G.day);
  if (y % 2) return [];
  const all = sides(),
    v = n => all[n].o + all[n].d + (hash(n.length * 91 + n.charCodeAt(0) * 7 + n.charCodeAt(2), y) - 0.5) * 5,
    top = (l, k) =>
      l
        .filter(n => all[n])
        .sort((a, b) => v(b) - v(a))
        .slice(0, k);
  const make = (k, teams, n) => {
    while (teams.length > n) teams.pop();
    if (teams.length < n) {
      const more = Object.keys(all)
        .filter(x => !teams.includes(x) && !EU.includes(x) && x !== 'UK')
        .sort((a, b) => v(b) - v(a));
      while (teams.length < n && more.length) teams.push(more.shift());
    }
    if (teams.length < n) return null;
    const s = teams.sort((a, b) => v(b) - v(a)),
      g = n / 4,
      gr = Array.from({ length: g }, () => []);
    /* four pots, and a man in a suit with a bowl */
    for (let p = 0; p < 4; p++) {
      const l = s.slice(p * g, p * g + g);
      for (let q = l.length - 1; q > 0; q--) {
        const z = Math.floor(R() * (q + 1));
        [l[q], l[z]] = [l[z], l[q]];
      }
      l.forEach((x, q) => gr[q].push(x));
    }
    const d0 = ymd(y, 6, 11),
      m = [];
    const RD = [
      [
        [0, 1],
        [2, 3]
      ],
      [
        [0, 2],
        [3, 1]
      ],
      [
        [3, 0],
        [1, 2]
      ]
    ];
    RD.forEach((r, j) =>
      gr.forEach((q, z) => r.forEach(([a, b]) => m.push([d0 + j * 5 + Math.floor((z / g) * 5), q[a], q[b], -1, -1, z])))
    );
    return { k, y, gr, m, ko: [], d: d0, sq: Object.fromEntries(s.map(n => [n, all[n].sq])), gl: {}, out: {} };
  };
  G.it = (
    y % 4 === 0
      ? [make('euro', top(EU, 24), 24), make('copa', [...top(SA, 10), ...top(NA, 6)], 16)]
      : [make('wc', [...top(EU, 16), ...top(AF, 10), ...top(AS, 8), ...top(SA, 6), ...top(NA, 7), ...top(OC, 1)], 48)]
  ).filter(Boolean);
  if (!G.it.length) {
    delete G.it;
    return [];
  }
  if (G.me < 0) return [];
  const us = mine(),
    draw = pick(G.it[0].gr.flat());
  G.it[0].draw = draw;
  return [
    us.length
      ? {
          from: 'pat',
          t: 'They have all been picked',
          b: `${G.it.map(t => KNOWN[t.k]).join(' and ')} ${G.it.length > 1 ? 'start' : 'starts'} on the eleventh. ${us
            .slice(0, 9)
            .map(([i, n]) => `${last(i)} (${n})`)
            .join(
              ', '
            )}${us.length > 9 ? ' and some others' : ''}. They've all come to say goodbye, one at a time, as if it was a war. They'll be back late and they'll be back tired.`,
          big: 1
        }
      : null,
    {
      from: 'sheila',
      t: 'You have drawn ' + draw,
      b: `It's a pound each, in the hat, and you've drawn ${draw}. ${G.it[0].gr.flat().indexOf(draw) < 0 ? '' : v(draw) > 165 ? "Pat says that's typical. He's got somebody he can't find on the tea towel." : "I'm sorry. Somebody had to."}`
    }
  ].filter(Boolean);
}
const mine = () => {
  const G = S.G,
    l = [];
  for (const t of G.it || [])
    for (const n in t.sq) for (const i of t.sq[n]) if (G.P.club[i] === G.me || G.P.par[i] === G.me) l.push([i, n]);
  return l.sort((a, b) => G.P.ab[b[0]] - G.P.ab[a[0]]);
};
export const table = (t, z) => {
  const T = Object.fromEntries(t.gr[z].map(n => [n, { n, p: 0, pts: 0, f: 0, a: 0 }]));
  for (const m of t.m)
    if (m[5] === z && m[3] >= 0) {
      const a = T[m[1]],
        b = T[m[2]];
      a.p++;
      b.p++;
      a.f += m[3];
      a.a += m[4];
      b.f += m[4];
      b.a += m[3];
      if (m[3] > m[4]) a.pts += 3;
      else if (m[3] < m[4]) b.pts += 3;
      else {
        a.pts++;
        b.pts++;
      }
    }
  return Object.values(T).sort((a, b) => b.pts - a.pts || b.f - b.a - a.f + a.a || b.f - a.f);
};
const WHO = [0, 0.04, 0.1, 0.04, 0.08, 0.2, 0.5, 0.55, 0.55, 1];
function play(t, m, ko) {
  const G = S.G,
    P = G.P,
    fit = n => t.sq[n].filter(i => P.inj[i] <= G.day && P.club[i] >= 0),
    side = n => {
      const l = fit(n),
        sl = SHAPES[1].s,
        used = new Set(),
        xi = sl.map(s => {
          let k = -1,
            v = -1;
          for (const i of l) {
            if (used.has(i)) continue;
            const q = jobLevel(i, s.p) - Math.max(0, 74 - P.fit[i]) * 0.15;
            if (q > v) {
              v = q;
              k = i;
            }
          }
          used.add(k);
          return k;
        });
      return { xi, ...power(xi, sl) };
    },
    A = side(m[1]),
    B = side(m[2]);
  let a = pois(goalsFor(A, B, 0)),
    b = pois(goalsFor(B, A, 0));
  if (ko && a === b) {
    a += pois(goalsFor(A, B, 0) * 0.3);
    b += pois(goalsFor(B, A, 0) * 0.3);
  }
  m[3] = a;
  m[4] = b;
  if (ko && a === b) m[6] = chance(0.5 + clamp((A.o + A.d - B.o - B.d) * 0.004, -0.15, 0.15)) ? 1 : 2;
  for (const [X, g] of [
    [A, a],
    [B, b]
  ]) {
    for (let k = 0; k < g; k++) {
      let s = 0;
      const w = X.xi.map(i => (i < 0 ? 0 : (s += WHO[P.p1[i]] * Math.exp((P.ab[i] / 10 - 75) * 0.05)))),
        r = R() * s,
        i = X.xi[w.findIndex(x => x >= r)];
      if (i >= 0) t.gl[i] = (t.gl[i] || 0) + 1;
    }
    for (const i of X.xi)
      if (i >= 0) {
        P.caps[i] = Math.min(255, P.caps[i] + 1);
        P.fit[i] = clamp(P.fit[i] - 16, 45, 100);
        if (chance(0.012)) {
          hurt(i);
          if (isMe(P.club[i])) (t.bad ||= []).push(i);
        }
      }
  }
}
const win = m => (m[3] > m[4] || m[6] === 1 ? m[1] : m[2]);
const RN = { 32: 'the last thirty-two', 16: 'the last sixteen', 8: 'the quarter-finals', 4: 'the semi-finals', 2: 'the final' };
/* a night of it. Returns letters */
export function night() {
  const G = S.G,
    P = G.P,
    out = [];
  if (!G.it) return out;
  for (const t of G.it) {
    if (t.win) continue;
    for (const m of [...t.m, ...t.ko.flatMap(r => r.m)]) if (m[0] === G.day && m[3] < 0) play(t, m, m[5] < 0);
    const home = l => {
      /* the ones who are out are on a beach, and the ones who aren't can hear the beach */
      for (const n of l)
        for (const i of t.sq[n]) {
          t.out[i] = 1;
          if (P.club[i] === G.me) P.mor[i] = clamp(P.mor[i] - 4, 5, 99);
        }
    };
    const next = (l, d) => {
      const n = l.length;
      t.ko.push({
        n,
        m: Array.from({ length: n / 2 }, (_, k) => [
          d + Math.floor((k / (n / 2)) * (n > 8 ? 4 : n > 2 ? 2 : 1)),
          l[k],
          l[n - 1 - k],
          -1,
          -1,
          -1
        ])
      });
    };
    if (!t.ko.length) {
      if (t.m.some(m => m[3] < 0)) continue;
      const T = t.gr.map((_, z) => table(t, z)),
        n = 2 ** Math.floor(Math.log2(t.gr.length * 2 + t.gr.length)),
        th = T.map(x => x[2])
          .sort((a, b) => b.pts - a.pts || b.f - b.a - a.f + a.a)
          .slice(0, Math.max(0, n - t.gr.length * 2)),
        l = [...T.map(x => x[0]), ...T.map(x => x[1]), ...th].map(x => x.n);
      home(t.gr.flat().filter(x => !l.includes(x)));
      next(l, G.day + 2);
    } else {
      const r = t.ko.at(-1);
      if (r.m.some(m => m[3] < 0)) continue;
      const w = r.m.map(win);
      home(r.m.map(m => (win(m) === m[1] ? m[2] : m[1])));
      if (w.length > 1) next(w, G.day + (w.length > 4 ? 3 : 4));
      else {
        t.win = w[0];
        t.run = r.m[0][1] === w[0] ? r.m[0][2] : r.m[0][1];
        const g = Object.entries(t.gl).sort((a, b) => b[1] - a[1])[0];
        (G.itold ||= []).push({
          y: t.y,
          k: t.k,
          w: t.win,
          r: t.run,
          s: [r.m[0][3], r.m[0][4]].sort((a, b) => b - a),
          p: r.m[0][6] ? 1 : 0,
          g: g ? [name(+g[0]), g[1]] : null
        });
        const ch = t.sq[t.win].filter(i => P.club[i] === G.me);
        for (const i of t.sq[t.win]) P.mor[i] = clamp(P.mor[i] + 16, 5, 99);
        if (G.me >= 0) {
          out.push({
            from: 'pat',
            t: `${t.win} have won it`,
            b: `${t.win} ${r.m[0][6] ? 'beat' : `${Math.max(r.m[0][3], r.m[0][4])}–${Math.min(r.m[0][3], r.m[0][4])}`} ${t.run}${r.m[0][6] ? ' on penalties' : ''}. That's ${KNOWN[t.k]} put away for four years. ${ch.length ? `${ch.map(last).join(' and ')} ${ch.length > 1 ? 'have' : 'has'} asked if ${ch.length > 1 ? 'they' : 'he'} can bring the medal to training.` : 'Nobody of ours got a medal. Two of them got a tan.'}${g ? ` ${name(+g[0])} scored the most, with ${g[1]}.` : ''}`,
            i: ch[0]
          });
          if (t.draw === t.win)
            out.push({
              from: 'sheila',
              t: 'You have won the hat',
              b: "It's thirty-one pounds and a button. Everybody's very pleased for you. Pat's gone for a walk."
            });
        }
      }
    }
    if (t.bad?.length) {
      const l = t.bad.splice(0);
      if (G.me >= 0)
        out.push({
          from: 'anneke',
          t: `${last(l[0])}, at ${KNOWN[t.k]}`,
          b: `${name(l[0])} has been hurt playing for somebody else. I've spoken to their doctor. He sent me a photograph of the knee and a photograph of the hotel.`,
          i: l[0],
          big: 1
        });
    }
  }
  /* back to work, and it shows */
  if (G.it.every(t => t.win) && G.day > Math.max(...G.it.map(t => t.d)) + 36) delete G.it;
  return out;
}
/* he's still out there, or he's only just stopped */
export const away = i => !!S.G.it?.some(t => !t.win && !t.out[i] && Object.values(t.sq).some(l => l.includes(i)));
export { TITLE, RN, KNOWN, win };
export const news = () => {
  const G = S.G,
    o = [];
  for (const t of G.it || []) {
    const l = [...t.m, ...t.ko.flatMap(r => r.m)].filter(m => m[3] >= 0 && G.day - m[0] < 3).slice(-2);
    for (const m of l) o.push({ d: m[0], t, m });
    if (t.win) o.push({ d: G.day, t, win: t.win });
  }
  return o;
};
