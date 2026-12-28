// Builds a ground to fit the club: a few steps and a hut for five hundred, three tiers all the way round for seventy thousand.
import { hash, clamp } from './core.js';
const BRANDS = [
  'PORK PIE WORLD',
  'SOFAS. JUST SOFAS.',
  'REGRET INSURANCE',
  'BEIGE PAINT CO.',
  "UNCLE ROY'S CARAVANS",
  'GRAVY',
  'PLUMB CRAZY',
  'SHEDS DIRECT',
  'THE GAZETTE',
  'MILD CURRY SAUCE',
  'BIG COAT WAREHOUSE',
  'SECOND-BEST TYRES',
  'BISCUIT',
  'LAMINATED THINGS',
  'DUNMORE & NIECE'
];
export function boards(club, night, seed) {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 256;
  const x = c.getContext('2d'),
    col = [
      ['#0b2f6b', '#fff'],
      ['#f4f4f0', '#15181b'],
      ['#a5121c', '#fff'],
      ['#101316', '#ffd23b'],
      ['#0d6b3c', '#fff'],
      ['#f2b705', '#14171a'],
      ['#4a1d6e', '#fff']
    ];
  for (let r = 0; r < 4; r++) {
    let X = 0,
      k = r * 4 + seed;
    while (X < 2048) {
      const own = k % 4 === 0,
        t = own ? club.toUpperCase() : BRANDS[(k * 7 + r) % BRANDS.length],
        [b, f] = col[(k * 3 + r) % col.length];
      x.font = '900 46px Archivo, "Arial Narrow", sans-serif';
      const tw = x.measureText(t).width,
        w = Math.max(230, tw + 80),
        W = X + w > 1800 ? 2048 - X : w;
      x.fillStyle = b;
      x.fillRect(X, r * 64, W, 64);
      x.fillStyle = f;
      x.textBaseline = 'middle';
      x.textAlign = 'center';
      x.fillText(t, X + W / 2, r * 64 + 35, W - 40);
      X += W;
      k++;
    }
  }
  return c;
}
export function build(cap, seed) {
  const P = [],
    N = [],
    T = [],
    M = [],
    G = [],
    hs = k => hash(seed, k);
  const R = clamp(cap / 800, 3, 92),
    bowl = cap > 26000;
  const vert = (p, n, t, m) => {
    P.push(...p);
    N.push(...n);
    T.push(...t);
    M.push(m);
  };
  const quad = (a, b, c, d, n, t, m) => {
    vert(a, n, t[0], m);
    vert(b, n, t[1], m);
    vert(c, n, t[2], m);
    vert(a, n, t[0], m);
    vert(c, n, t[2], m);
    vert(d, n, t[3], m);
  };
  const glow = [],
    poles = [];
  const path = k => {
    const o = [],
      seg = (x0, z0, x1, z1, n, c) => {
        for (let i = 0; i <= c; i++) o.push([x0 + ((x1 - x0) * i) / c, z0 + ((z1 - z0) * i) / c, n[0], n[1]]);
      },
      arc = (cx, cz, r, a, b) => {
        for (let i = 1; i < 6; i++) {
          const t = a + ((b - a) * i) / 6;
          o.push([cx + Math.cos(t) * r, cz + Math.sin(t) * r, Math.cos(t), Math.sin(t)]);
        }
      };
    const X = 42.5,
      Z = 61,
      r = 7,
      H = Math.PI / 2;
    if (k === 0) {
      if (bowl) {
        seg(-(X - r), -Z, X - r, -Z, [0, -1], 1);
        arc(X - r, -(Z - r), r, -H, 0);
      } else seg(-33, -Z, 33, -Z, [0, -1], 1);
    } else if (k === 1) {
      if (bowl) {
        seg(X, -(Z - r), X, Z - r, [1, 0], 1);
        arc(X - r, Z - r, r, 0, H);
      } else seg(X, -51, X, 51, [1, 0], 1);
    } else if (k === 2) {
      if (bowl) {
        seg(X - r, Z, -(X - r), Z, [0, 1], 1);
        arc(-(X - r), Z - r, r, H, 2 * H);
      } else seg(33, Z, -33, Z, [0, 1], 1);
    } else {
      if (bowl) {
        seg(-X, Z - r, -X, -(Z - r), [-1, 0], 1);
        arc(-(X - r), -(Z - r), r, 2 * H, 3 * H);
      } else seg(-X, 51, -X, -51, [-1, 0], 1);
    }
    if (bowl) {
      const nx = { 0: [X, -(Z - r), 1, 0], 1: [X - r, Z, 0, 1], 2: [-X, Z - r, -1, 0], 3: [-(X - r), -Z, 0, -1] }[k];
      o.push(nx);
    }
    return o;
  };
  for (let k = 0; k < 4; k++) {
    const g0 = M.length,
      pa = path(k);
    let r = R;
    if (!bowl) r = clamp(R * [1.05, 1.35, 0.85, 0.75][(k + (seed & 1) * 2) % 4], cap < 3500 && k === 2 - (seed & 2) ? 0 : 3, 40);
    r = Math.round(r);
    const S = [];
    let d = 0,
      y = 1.15,
      rw = 0;
    if (r) {
      S.push([0, 0, 0, 1.15, 4, 0, 0]);
      const tiers =
        r <= 24
          ? [r]
          : r <= 50
            ? [Math.round(r * 0.56), Math.round(r * 0.44)]
            : [Math.round(r * 0.38), Math.round(r * 0.2), Math.round(r * 0.42)];
      let v = 0;
      tiers.forEach((n, j) => {
        if (j) {
          S.push([d, y, d, y + 2.5, 7, 0, 0]);
          S.push([d - 4.2, y + 2.5, d - 4.2, y + 3.6, j === 1 ? 3 : 4, 0, 1]);
          d -= 4.2;
          y += 3.6;
        }
        const rise = [0.4, 0.52, 0.6][j];
        S.push([d, y, d + n * 0.8, y + n * rise, 8, v, v + n / 8]);
        for (let i = 0; i < n; i++)
          S.push([d + i * 0.8 + 0.42, y + i * rise + 0.62, d + i * 0.8 + 0.42, y + i * rise + 1.9, 0, (rw++ * 5 + k * 3) % 8, 0]);
        d += n * 0.8;
        y += n * rise;
        v += n / 8;
      });
      const roofed = bowl || cap > 5200 || k === 1 + (seed & 1) * 2;
      if (roofed) {
        const h = y + 3.4,
          f = Math.max(-0.5, d * 0.1 - 1.5);
        S.push(
          [d, y, d, h, 7, 0, 0],
          [d, h, f, h + 1.8 + d * 0.05, 2, 0, 0],
          [f, h + 1.8 + d * 0.05, f, h + 2.5 + d * 0.05, 7, 0, 0]
        );
        if (bowl) {
          S.push([f - 0.02, h + 1.55 + d * 0.05, f - 0.02, h + 1.8 + d * 0.05, 6, 0, 0]);
          const L = k & 1 ? 5 : 3;
          for (let i = 0; i < L; i++) {
            const t = ((i + 0.5) / L) * 2 - 1;
            glow.push(
              k & 1 ? [pa[0][2] * (42.5 + f), h + 2.9 + d * 0.05, t * 52] : [t * 32, h + 2.9 + d * 0.05, pa[0][3] * (61 + f)]
            );
          }
        } else if (k !== 2)
          for (let i = 0; i < 5; i++) {
            const p0 = pa[0],
              p1 = pa.at(-1),
              t = i / 4,
              px = p0[0] + (p1[0] - p0[0]) * t + p0[2] * 1.2,
              pz = p0[1] + (p1[1] - p0[1]) * t + p0[3] * 1.2;
            poles.push([px, pz, h + 1.4 + d * 0.05]);
          }
      } else S.push([d, y, d, y + 1.1, 1, 0, 0]);
    }
    let u = 0;
    for (let i = 0; i + 1 < pa.length; i++) {
      const a = pa[i],
        b = pa[i + 1],
        len = Math.hypot(b[0] - a[0] + (b[2] - a[2]) * d * 0.5, b[1] - a[1] + (b[3] - a[3]) * d * 0.5),
        u1 = u + len / 8;
      for (const [d0, y0, d1, y1, m, v0, v1] of S) {
        const pt = (p, dd, yy) => [p[0] + p[2] * dd, yy, p[1] + p[3] * dd],
          nx = -(a[2] + b[2]) / 2,
          nz = -(a[3] + b[3]) / 2,
          dy = y1 - y0,
          dd = d1 - d0,
          l = Math.hypot(dy, dd) || 1,
          n = [(nx * Math.abs(dy)) / l, ((m === 2 ? -1 : 1) * Math.abs(dd)) / l, (nz * Math.abs(dy)) / l];
        const away = k === 0 && u > (bowl ? 5.2 : 4.2) ? 1 : 0,
          uu = m === 3 ? [u / 6, u1 / 6] : [u, u1];
        if (m === 0) {
          const o = ((v0 * 37 + Math.round(y0 * 91)) % 16) / 16,
            z = away + 2 * v0;
          quad(
            pt(a, d0, y0),
            pt(b, d0, y0),
            pt(b, d1, y1),
            pt(a, d1, y1),
            [nx, 0.25, nz],
            [
              [u + o, 0, z],
              [u1 + o, 0, z],
              [u1 + o, 1, z],
              [u + o, 1, z]
            ],
            0
          );
          continue;
        }
        quad(
          pt(a, d0, y0),
          pt(b, d0, y0),
          pt(b, d1, y1),
          pt(a, d1, y1),
          n,
          m === 3
            ? [
                [uu[0], 0.25, away],
                [uu[1], 0.25, away],
                [uu[1], 0, away],
                [uu[0], 0, away]
              ]
            : [
                [uu[0], v0, away],
                [uu[1], v0, away],
                [uu[1], v1, away],
                [uu[0], v1, away]
              ],
          m
        );
      }
      u = u1;
    }
    G.push([g0, M.length - g0]);
  }
  // the boards round the pitch, one long strip a side
  const g1 = M.length,
    bd = (x0, z0, x1, z1, n, r) => {
      const L = Math.hypot(x1 - x0, z1 - z0) / 46;
      quad(
        [x0, 0.02, z0],
        [x1, 0.02, z1],
        [x1, 1, z1],
        [x0, 1, z0],
        n,
        [
          [0, r * 0.25 + 0.245, 0],
          [L, r * 0.25 + 0.245, 0],
          [L, r * 0.25 + 0.005, 0],
          [0, r * 0.25 + 0.005, 0]
        ],
        3
      );
    };
  bd(-30, -57.2, 30, -57.2, [0, 0, 1], 0);
  bd(38.6, -52, 38.6, 52, [-1, 0, 0], 1);
  bd(30, 57.2, -30, 57.2, [0, 0, -1], 2);
  bd(-38.6, 52, -38.6, -52, [1, 0, 0], 3);
  const box = (x, y, z, w, h, l, m) => {
    const a = w / 2,
      b = l / 2,
      q = (p, n) =>
        quad(
          ...p,
          n,
          [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0]
          ],
          m
        );
    q(
      [
        [x - a, y, z + b],
        [x + a, y, z + b],
        [x + a, y + h, z + b],
        [x - a, y + h, z + b]
      ],
      [0, 0, 1]
    );
    q(
      [
        [x + a, y, z - b],
        [x - a, y, z - b],
        [x - a, y + h, z - b],
        [x + a, y + h, z - b]
      ],
      [0, 0, -1]
    );
    q(
      [
        [x + a, y, z + b],
        [x + a, y, z - b],
        [x + a, y + h, z - b],
        [x + a, y + h, z + b]
      ],
      [1, 0, 0]
    );
    q(
      [
        [x - a, y, z - b],
        [x - a, y, z + b],
        [x - a, y + h, z + b],
        [x - a, y + h, z - b]
      ],
      [-1, 0, 0]
    );
    q(
      [
        [x - a, y + h, z + b],
        [x + a, y + h, z + b],
        [x + a, y + h, z - b],
        [x - a, y + h, z - b]
      ],
      [0, 1, 0]
    );
  };
  for (const z of [9, -9]) {
    box(-41.2, 0, z, 0.3, 1.9, 9, 7);
    box(-40.4, 1.9, z, 1.9, 0.12, 9.2, 4);
  }
  for (const [x, z, h] of poles) box(x, 0, z, 0.16, h, 0.16, 1);
  if (!bowl) {
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        box(sx * 45, 0, sz * 57, 0.5, 23, 0.5, 1);
        box(sx * 45, 23, sz * 57, 4.2, 2.4, 0.5, 7);
        glow.push([sx * 44.8, 24.2, sz * 56.6]);
      }
    /* streets of houses look over the wall */ const terrace = (x, z, along, L, k) => {
      const D = 8,
        h = 5.6 + hs(k) * 0.8,
        q = (p, n, t, m) => quad(...p, n, t, m),
        P2 = (l, d, y) => (along ? [x + l, y, z + d] : [x + d, y, z + l]),
        t = (w, h_) => [
          [k * 50, 0, 0],
          [k * 50 + w, 0, 0],
          [k * 50 + w, h_, 0],
          [k * 50, h_, 0]
        ],
        N2 = d => (along ? [0, 0, d] : [d, 0, 0]);
      for (const d of [-1, 1]) {
        q(
          [P2(-L / 2, (d * D) / 2, 0), P2(L / 2, (d * D) / 2, 0), P2(L / 2, (d * D) / 2, h), P2(-L / 2, (d * D) / 2, h)],
          N2(d),
          t(L, h),
          9
        );
        q(
          [
            P2(-L / 2, d * (D / 2 + 0.3), h - 0.1),
            P2(L / 2, d * (D / 2 + 0.3), h - 0.1),
            P2(L / 2, 0, h + 2.9),
            P2(-L / 2, 0, h + 2.9)
          ],
          along ? [0, 0.8, d * 0.6] : [d * 0.6, 0.8, 0],
          t(1, 1),
          10
        );
      }
      for (const e of [-1, 1])
        q(
          [P2((e * L) / 2, -D / 2, 0), P2((e * L) / 2, D / 2, 0), P2((e * L) / 2, D / 2, h), P2((e * L) / 2, -D / 2, h)],
          along ? [e, 0, 0] : [0, 0, e],
          t(1, 1),
          10
        );
      for (let i = 0; i * 7.2 < L - 3; i++) {
        const l = -L / 2 + 3 + i * 7.2,
          c = P2(l, 0, 0);
        box(c[0], h + 2.2, c[2], 0.9, 1.5, 0.9, 10);
      }
    };
    let q_ = 0;
    for (const s_ of [-1, 1]) {
      for (let i = -1; i < 2; i++) {
        terrace(i * 41 + hs(q_ + 9) * 5, s_ * (92 + hs(q_) * 6), 1, 36, q_++);
        terrace(s_ * (74 + hs(q_) * 6), i * 46 + hs(q_ + 9) * 5, 0, 41, q_++);
      }
    }
  }
  G.push([g1, M.length - g1]);
  return {
    P: new Float32Array(P),
    N: new Float32Array(N),
    T: new Float32Array(T),
    M: new Float32Array(M),
    G,
    glow,
    bowl,
    top: R
  };
}
