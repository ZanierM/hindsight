// Picking teams, and playing the hundreds of matches you're not at.
import { S, R, ri, rf, chance, gau, clamp, pick, PI, POS, suits, C, F, age, quals, fitNow, hash, habit } from './core.js';
const s = (p, x, y) => ({ p: PI[p], x, y });
export const SHAPES = [
  {
    n: '4-3-3',
    d: 'Width and a high front three. Your full-backs will need a lie down.',
    s: [
      s('GK', 0, 0),
      s('LB', 0.13, -0.94),
      s('CB', 0, -0.32),
      s('CB', 0, 0.32),
      s('RB', 0.13, 0.94),
      s('DM', 0.25, 0),
      s('CM', 0.46, -0.4),
      s('CM', 0.46, 0.4),
      s('LW', 0.82, -0.86),
      s('ST', 1, 0),
      s('RW', 0.82, 0.86)
    ]
  },
  {
    n: '4-2-3-1',
    d: 'Two to hold, one to dream. What everybody plays now.',
    s: [
      s('GK', 0, 0),
      s('LB', 0.14, -0.94),
      s('CB', 0, -0.32),
      s('CB', 0, 0.32),
      s('RB', 0.14, 0.94),
      s('DM', 0.29, -0.28),
      s('CM', 0.36, 0.28),
      s('LW', 0.78, -0.84),
      s('AM', 0.76, 0),
      s('RW', 0.78, 0.84),
      s('ST', 1.02, 0)
    ]
  },
  {
    n: '4-4-2',
    d: 'Two banks of four. Your dad was right all along.',
    s: [
      s('GK', 0, 0),
      s('LB', 0.11, -0.94),
      s('CB', 0, -0.32),
      s('CB', 0, 0.32),
      s('RB', 0.11, 0.94),
      s('LW', 0.5, -0.9),
      s('CM', 0.36, -0.27),
      s('CM', 0.36, 0.27),
      s('RW', 0.5, 0.9),
      s('ST', 0.93, -0.22),
      s('ST', 0.97, 0.22)
    ]
  },
  {
    n: '3-5-2',
    d: 'Three at the back, bodies in the middle, wing-backs on their knees.',
    s: [
      s('GK', 0, 0),
      s('CB', 0.02, -0.55),
      s('CB', 0, 0),
      s('CB', 0.02, 0.55),
      s('LB', 0.36, -0.98),
      s('CM', 0.41, -0.36),
      s('DM', 0.24, 0),
      s('CM', 0.41, 0.36),
      s('RB', 0.36, 0.98),
      s('ST', 0.92, -0.24),
      s('ST', 0.98, 0.24)
    ]
  },
  {
    n: '3-4-3',
    d: 'Brave. Sometimes a compliment.',
    s: [
      s('GK', 0, 0),
      s('CB', 0.02, -0.55),
      s('CB', 0, 0),
      s('CB', 0.02, 0.55),
      s('LB', 0.38, -0.98),
      s('CM', 0.34, -0.26),
      s('CM', 0.34, 0.26),
      s('RB', 0.38, 0.98),
      s('LW', 0.8, -0.64),
      s('ST', 0.98, 0),
      s('RW', 0.8, 0.64)
    ]
  },
  {
    n: '5-3-2',
    d: 'Shut the door, put a chair against it, nick one.',
    s: [
      s('GK', 0, 0),
      s('LB', 0.2, -0.96),
      s('CB', 0.01, -0.5),
      s('CB', 0, 0),
      s('CB', 0.01, 0.5),
      s('RB', 0.2, 0.96),
      s('CM', 0.44, -0.42),
      s('DM', 0.32, 0),
      s('CM', 0.44, 0.42),
      s('ST', 0.94, -0.22),
      s('ST', 1.02, 0.22)
    ]
  },
  {
    n: '4-1-4-1',
    d: 'A screen, a wall and one lonely man.',
    s: [
      s('GK', 0, 0),
      s('LB', 0.12, -0.94),
      s('CB', 0, -0.32),
      s('CB', 0, 0.32),
      s('RB', 0.12, 0.94),
      s('DM', 0.24, 0),
      s('LW', 0.62, -0.9),
      s('CM', 0.52, -0.32),
      s('CM', 0.52, 0.32),
      s('RW', 0.62, 0.9),
      s('ST', 1.02, 0)
    ]
  },
  {
    n: '4-3-1-2',
    d: 'Everything through the middle. No wingers, no apologies.',
    s: [
      s('GK', 0, 0),
      s('LB', 0.14, -0.96),
      s('CB', 0, -0.32),
      s('CB', 0, 0.32),
      s('RB', 0.14, 0.96),
      s('DM', 0.24, 0),
      s('CM', 0.38, -0.52),
      s('CM', 0.38, 0.52),
      s('AM', 0.64, 0),
      s('ST', 0.9, -0.26),
      s('ST', 0.95, 0.26)
    ]
  }
];
//            GK  RB  CB  LB  DM  CM  AM  RW  LW  ST
const WO = [0.005, 0.06, 0.02, 0.06, 0.055, 0.105, 0.165, 0.155, 0.155, 0.21],
  WD = [0.17, 0.1, 0.165, 0.1, 0.115, 0.07, 0.03, 0.03, 0.03, 0.015];
export const eff = (i, sp) => {
  const P = S.G.P,
    f = P.fit[i];
  return (
    (P.ab[i] / 10) * suits(i, sp) * (f >= 88 ? 1 : 1 - (88 - f) * 0.0021) + (P.form[i] - 65) * 0.035 + (P.mor[i] - 65) * 0.018
  );
};
/* the best eleven for a shape: hardest places first, then a pass of swaps */
/* not enough fit men? the walking wounded are asked nicely, and the banned ones wear a hat */
export function walking(c, xi) {
  if (!xi.includes(-1)) return xi;
  const G = S.G,
    P = G.P,
    rest = G.sq[c]
      .filter(i => !xi.includes(i))
      .sort((a, b) => P.ban[a] - P.ban[b] || Math.max(P.inj[a], G.day) - Math.max(P.inj[b], G.day) || P.ab[b] - P.ab[a]);
  for (let k = 0; k < 11 && rest.length; k++) if (xi[k] < 0) xi[k] = rest.shift();
  return xi;
}
export function pickXI(c, sh, o = {}) {
  const G = S.G,
    P = G.P,
    sl = SHAPES[sh].s,
    av = G.sq[c].filter(i => (fitNow(i) || o.any) && !(o.out && o.out.includes(i))),
    xi = new Array(11).fill(-1),
    used = new Set();
  const sc = (i, k) => {
    const f = P.fit[i];
    let v = eff(i, sl[k].p);
    if (o.rest) v -= Math.max(0, 80 - f) * 0.22;
    if (f < 62) v -= (62 - f) * 0.3;
    return v + (i === o.keep?.[k] ? 0.6 : 0);
  };
  const ord = [
    0,
    ...Array.from({ length: 10 }, (_, k) => k + 1)
      .map(k => [k, av.reduce((n, i) => n + (suits(i, sl[k].p) > 0.96), 0)])
      .sort((a, b) => a[1] - b[1])
      .map(x => x[0])
  ];
  for (const k of ord) {
    let b = -1,
      bv = -1e9;
    for (const i of av)
      if (!used.has(i)) {
        const v = sc(i, k);
        if (v > bv) {
          bv = v;
          b = i;
        }
      }
    if (b >= 0) {
      xi[k] = b;
      used.add(b);
    }
  }
  for (let pass = 0; pass < 2; pass++)
    for (let a = 1; a < 11; a++)
      for (let b = a + 1; b < 11; b++) {
        const i = xi[a],
          j = xi[b];
        if (i < 0 || j < 0) continue;
        if (sc(i, b) + sc(j, a) > sc(i, a) + sc(j, b) + 0.05) {
          xi[a] = j;
          xi[b] = i;
        }
      }
  // somebody better off elsewhere, if a man on the bench can fill his place
  const out = av.filter(i => !used.has(i) && P.p1[i]);
  for (let pass = 0; pass < 2; pass++) {
    let ch = 0;
    for (let a = 1; a < 11; a++)
      for (let b = 1; b < 11; b++) {
        if (a === b || xi[a] < 0 || xi[b] < 0) continue;
        const base = sc(xi[a], a) + sc(xi[b], b),
          mv = sc(xi[a], b);
        if (mv < sc(xi[b], b) + 0.1) continue;
        let bj = -1,
          bv = base + 0.15;
        for (let q = 0; q < out.length; q++) {
          const v = mv + sc(out[q], a);
          if (v > bv) {
            bv = v;
            bj = q;
          }
        }
        if (bj >= 0) {
          const o_ = xi[b];
          xi[b] = xi[a];
          xi[a] = out[bj];
          out[bj] = o_;
          ch++;
        }
      }
    if (!ch) break;
  }
  walking(c, xi);
  return xi;
}
export function bench(c, xi, n = 7) {
  const P = S.G.P,
    on = new Set(xi),
    r = S.G.sq[c].filter(i => !on.has(i) && fitNow(i)).sort((a, b) => P.ab[b] - P.ab[a]),
    g = r.find(i => P.p1[i] === 0),
    o = g != null ? [g] : [];
  const need = [2, 5, 9, 1, 8, 3, 7, 4, 6];
  for (const p of need) {
    if (o.length >= n) break;
    const i = r.find(i => !o.includes(i) && P.p1[i] === p);
    if (i != null) o.push(i);
  }
  for (const i of r) {
    if (o.length >= n) break;
    if (!o.includes(i) && P.p1[i]) o.push(i);
  }
  return o;
}
export const STY = { ment: 0, press: 0, line: 0, direct: 0, width: 0, tempo: 0 };
export const styleOf = c => {
  const q = C(c);
  return q.tac || { sh: q.mgr?.f ?? 1, ...STY, ...(q.mgr?.st || {}) };
};
export function power(xi, sl) {
  let o = 0,
    d = 0,
    wo = 0,
    wd = 0;
  for (let k = 0; k < 11; k++) {
    const p = sl[k].p,
      e = xi[k] < 0 ? 38 : eff(xi[k], p);
    o += e * WO[p];
    wo += WO[p];
    d += e * WD[p];
    wd += WD[p];
  }
  return { o: o / wo + (wo - 1.02) * 5, d: d / wd + (wd - 0.99) * 5 };
}
export const MU = 1.36,
  KA = 0.083,
  HA = 0.115;
/* being miles better is worth less than it looks: the other lot sit in. Matched to the full engine, gap by gap */
const gap = x => (Math.abs(x) < 4 ? x : Math.sign(x) * (4 + (Math.abs(x) - 4) * 0.56));
export const goalsFor = (A, B, home) => MU * Math.exp(KA * gap(A.o - B.d) + (home > 0 ? HA : home < 0 ? -HA * 0.75 : 0));
export function pois(l) {
  const L = Math.exp(-l);
  let k = 0,
    p = 1;
  do {
    k++;
    p *= R();
  } while (p > L);
  return k - 1;
}
const WG = [0, 0.07, 0.11, 0.07, 0.1, 0.26, 0.52, 0.58, 0.58, 1.05],
  WA = [0.02, 0.32, 0.07, 0.32, 0.22, 0.46, 0.75, 0.72, 0.72, 0.36];
const wpick = w => {
  let t = 0;
  for (const x of w) t += x;
  let r = R() * t;
  for (let i = 0; i < w.length; i++) if ((r -= w[i]) <= 0) return i;
  return w.length - 1;
};
/* play a match without watching it. Returns goals and who scored; stamps everyone's season as it goes. */
export function quick(a, b, o = {}) {
  const G = S.G,
    P = G.P,
    sa = styleOf(a),
    sb = styleOf(b),
    xa = o.xa || pickXI(a, sa.sh, { rest: o.rest }),
    xb = o.xb || pickXI(b, sb.sh, { rest: o.rest }),
    A = power(xa, SHAPES[sa.sh].s),
    B = power(xb, SHAPES[sb.sh].s),
    op = (sa.ment + sb.ment) * 0.05;
  let la = goalsFor(A, B, o.neutral ? 0 : 1) * Math.exp(gau(0, 0.16) + op),
    lb = goalsFor(B, A, o.neutral ? 0 : -1) * Math.exp(gau(0, 0.16) + op),
    h = pois(la),
    w = pois(lb),
    pens = null,
    et = false;
  if (o.ko && h + (o.agg?.[0] || 0) === w + (o.agg?.[1] || 0)) {
    et = true;
    h += pois(la * 0.3);
    w += pois(lb * 0.3);
    if (h + (o.agg?.[0] || 0) === w + (o.agg?.[1] || 0)) pens = shootout(xa, xb);
  }
  const ev = [];
  const side = (c, xi, sl, n, x, k) => {
    const wg = xi.map((i, j) => (i < 0 ? 0 : WG[sl[j].p] * Math.exp((P.ab[i] / 10 - 70) * 0.035) * (habit(i) === 3 ? 1.35 : 1))),
      wa = xi.map((i, j) => (i < 0 ? 0 : WA[sl[j].p] * Math.exp((P.ab[i] / 10 - 70) * 0.03))),
      got = {},
      as = {};
    for (let q = 0; q < n; q++) {
      const j = wpick(wg),
        i = xi[j];
      if (i < 0) continue;
      got[i] = (got[i] || 0) + 1;
      P.gls[i]++;
      P.cgls[i]++;
      let z = -1;
      if (chance(0.74)) {
        let t = wpick(wa.map((v, m) => (m === j ? 0 : v)));
        z = xi[t];
        if (z >= 0) {
          as[z] = (as[z] || 0) + 1;
          P.ast[z]++;
        }
      }
      ev.push([ri(1, 93), k, i, z]);
    }
    for (let j = 0; j < 11; j++) {
      const i = xi[j];
      if (i < 0) continue;
      const m = j && chance(0.28) ? ri(55, 88) : 90,
        d = j < 6 && !x,
        rt = clamp(
          6.45 +
            (n - x) * 0.22 +
            (got[i] || 0) * 0.95 +
            (as[i] || 0) * 0.55 +
            (d ? 0.45 : 0) -
            (j < 6 ? x * 0.1 : 0) +
            (P.ab[i] / 10 - o.lv) * 0.02 +
            gau(0, 0.42),
          3.5,
          10
        );
      stamp(i, m, rt, x === 0 && j < 6 ? 1 : 0);
      if (chance(0.125)) {
        P.yel[i]++;
        if (P.yel[i] % 5 === 0) P.ban[i] += 1;
      }
      if (chance(0.0038)) {
        P.red[i]++;
        P.ban[i] += ri(1, 3);
      }
      if (chance(0.0105 + (P.fit[i] < 70 ? 0.008 : 0))) hurt(i);
    }
  };
  o.lv = (A.o + B.o) / 2;
  side(a, xa, SHAPES[sa.sh].s, h, w, 0);
  side(b, xb, SHAPES[sb.sh].s, w, h, 1);
  ev.sort((x, y) => x[0] - y[0]);
  return { h, w, ev, pens, et };
}
export function shootout(xa, xb) {
  const P = S.G.P,
    t = x => x.filter(i => i >= 0 && P.p1[i]).sort((i, j) => P.ab[j] - P.ab[i]),
    A = t(xa),
    B = t(xb),
    ga = xa[0] >= 0 ? P.ab[xa[0]] / 10 : 40,
    gb = xb[0] >= 0 ? P.ab[xb[0]] / 10 : 40;
  let a = 0,
    b = 0,
    k = 0;
  const log = [];
  const kick = (i, g) => chance(clamp(0.755 + (P.ab[i] / 10 - g) * 0.004, 0.5, 0.93));
  for (; k < 5; k++) {
    const x = kick(A[k % A.length], gb);
    a += x;
    log.push([0, A[k % A.length], x]);
    if (a > b + 5 - k || b > a + 4 - k) break;
    const y = kick(B[k % B.length], ga);
    b += y;
    log.push([1, B[k % B.length], y]);
    if (a > b + 4 - k || b > a + 4 - k) break;
  }
  while (a === b && k < 40) {
    const x = kick(A[k % A.length], gb),
      y = kick(B[k % B.length], ga);
    a += x;
    b += y;
    log.push([0, A[k % A.length], x], [1, B[k % B.length], y]);
    k++;
  }
  if (a === b) a++;
  return { a, b, log };
}
export function stamp(i, m, rt, cs) {
  const P = S.G.P;
  if (P.apps[i] < 255) P.apps[i]++;
  if (m > 60) P.st[i] = Math.min(255, P.st[i] + 1);
  P.mins[i] = Math.min(65000, P.mins[i] + m);
  P.rat[i] += Math.round(rt * 10);
  P.capps[i]++;
  P.last[i] = S.G.day;
  if (cs && m > 60) P.cs[i]++;
  P.form[i] = clamp(Math.round(P.form[i] * 0.72 + rt * 10 * 0.28), 20, 99);
  P.fit[i] = Math.max(25, P.fit[i] - Math.round((m / 90) * (25 + (age(i) > 31 ? 4 : 0) + hash(i, 1) * 5)));
}
// what's wrong with him: [name, fewest days, most days, how common]
export const HURT = [
  ['a dead leg', 3, 8, 5],
  ['a tight hamstring', 7, 18, 5],
  ['a twisted ankle', 10, 28, 5],
  ['a pulled hamstring', 18, 42, 5],
  ['a calf strain', 12, 30, 4],
  ['a groin strain', 12, 30, 3],
  ['a knock to the knee', 8, 24, 4],
  ['bruised ribs', 5, 14, 2],
  ['a broken toe', 20, 35, 1],
  ['a torn thigh muscle', 35, 70, 2],
  ['ankle ligaments', 40, 85, 1.6],
  ['a broken foot', 60, 100, 0.8],
  ['knee ligaments', 85, 160, 0.7],
  ['a ruptured knee ligament', 190, 290, 0.45],
  ['a virus', 3, 9, 3]
];
export function hurt(i, w) {
  const P = S.G.P,
    k = w ?? wpick(HURT.map(h => h[3])),
    h = HURT[k];
  P.inj[i] = S.G.day + ri(h[1], h[2]);
  P.why[i] = k;
  P.fit[i] = Math.min(P.fit[i], 70);
  return k;
}
export const avgRat = i => {
  const P = S.G.P;
  return P.apps[i] ? P.rat[i] / P.apps[i] / 10 : 0;
};
