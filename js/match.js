// A match, action by action. All 22 have a place on the pitch; every pass, run and tackle depends on who is near.
// Nothing here touches the page, so the same code plays your match, rehearses the next one and replays the last one with a different decision.
export const PL = 105,
  PW = 68,
  NA = 18;
export const AT = {
  pac: 0,
  sta: 1,
  str: 2,
  air: 3,
  tkl: 4,
  pos: 5,
  pas: 6,
  vis: 7,
  tch: 8,
  cro: 9,
  fin: 10,
  lng: 11,
  ner: 12,
  wrk: 13,
  mov: 14,
  ldr: 15,
  sav: 16,
  cla: 17
};
export const EV = {
  PASS: 1,
  CARRY: 2,
  LOST: 3,
  SHOT: 4,
  GOAL: 5,
  SAVE: 6,
  WIDE: 7,
  POST: 8,
  CROSS: 9,
  THRU: 10,
  FOUL: 11,
  YEL: 12,
  RED: 13,
  PEN: 14,
  CORNER: 15,
  KICK: 16,
  THROW: 17,
  GK: 18,
  FK: 19,
  INJ: 20,
  SUB: 21,
  HT: 22,
  FT: 23,
  CLEAR: 24,
  BLOCK: 25,
  WON: 26,
  BEAT: 27
};
const { pac, sta, str, air, tkl, pos, pas, vis, tch, cro, fin, lng, ner, wrk, mov, sav, cla } = AT;
const sig = z => 1 / (1 + Math.exp(-z)),
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// how dangerous it is to have the ball here, attacking left to right
const TH = new Float32Array(107 * 70);
for (let x = 0; x <= 106; x++)
  for (let y = 0; y < 70; y++) {
    const dg = Math.sqrt((PL - x) ** 2 + ((y - 34) * 1.12) ** 2);
    TH[x * 70 + y] = 0.0015 + 0.02 * Math.pow(x / PL, 2.4) + 0.285 * Math.exp(-dg / 7.4);
  }
const threat = (x, y) => TH[clamp((x + 0.5) | 0, 0, 106) * 70 + clamp((y + 0.5) | 0, 0, 69)];
const hyp = (a, b) => Math.sqrt(a * a + b * b);
/* no shape is simply better than another: what's left over after the football is taken off here */
export const HC = [-0.05, -0.055, 0.025, 0.055, -0.07, -0.015, 0.035, -0.015];
export const K = {
  xg: 0.34,
  lb: -0.05,
  sn: -0.026,
  one: 0.17,
  li: 0,
  lo: 2.0,
  mi: 0.5,
  mo: 0.4,
  ml: 0.4,
  risk: 0.07,
  keep: 0.0009,
  shot: 0.0012,
  fm: 0.15,
  tl: 0.3,
  tm: 0.16,
  hi: 0.022,
  run: 13,
  pr: 0.002,
  pt: 0.0068,
  dq: 0.2,
  l1: 8,
  l2: 5,
  p2: 8,
  md: 0.2,
  tp: 0.03,
  tq: 0.34,
  wi: 1.6,
  wo: 1.2,
  wc: 0.016,
  di: 0.0034,
  dk: 0.0028,
  prT: 0.46,
  sk: 26,
  thru: -2.25,
  tw: 0.5,
  fin: 0.32,
  bx: 16,
  bf: 22,
  by: 0.85,
  b0: 0.34,
  b1: 0.6,
  b2: 0.75,
  sy: 16,
  sx: 4,
  at: 1.2,
  la: 0.9,
  am: -0.2,
  ry: 0.45,
  ci: 0.6,
  bo: 0.8,
  ca: 1.2,
  hz: 0.4,
  hx: 1.25,
  fo: -0.003,
  a2: 0.3,
  w0: 0.52,
  lw: 0.2,
  ds: 0.12,
  dt: 0.14,
  wz: 0.075,
  lg: 0.21,
  po: 0.12,
  /* how much being better shows: safer passing (less so near goal), more patience; the others hurry */
  cl: 1.35,
  cz: 0.4,
  kq: 0.05,
  kn: 0.013,
  sq: 0.0105,
  rq: -0.31
};
export function xgAt(x, y, head) {
  const d = hyp(PL - x, y - 34),
    a = Math.abs(y - 34) / Math.max(1, PL - x),
    z = K.xg - 0.146 * d - 0.55 * Math.max(0, a - 0.5) - (head ? 0.95 : 0);
  return sig(z);
}

export function rnd(M) {
  let s = (M.s = (M.s + 0x6d2b79f5) | 0),
    t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const GT = new Float32Array(2048);
for (let i = 0; i < 2048; i++) {
  let s = 0;
  for (let j = 0; j < 12; j++) s += ((i * 7919 + j * 104729) * 0.6180339887 + j * 0.137 * i) % 1;
  GT[i] = s - 6;
}
{
  let m = 0,
    v = 0;
  for (const g of GT) m += g / 2048;
  for (const g of GT) v += (g - m) ** 2 / 2048;
  for (let i = 0; i < 2048; i++) GT[i] = (GT[i] - m) / Math.sqrt(v);
}
const gauss = M => GT[(rnd(M) * 2048) | 0];

const PS = [
  'touch',
  'pass',
  'ok',
  'won',
  'lost',
  'shot',
  'xg',
  'goal',
  'asst',
  'key',
  'save',
  'tkl',
  'int',
  'foul',
  'yel',
  'red',
  'beat',
  'beaten',
  'air',
  'airl',
  'err',
  'from',
  'to'
];
export const ST = Object.fromEntries(PS.map((k, i) => [k, i]));
export const NS = PS.length;
const TS = { shot: 0, sot: 1, xg: 2, pass: 3, ok: 4, corner: 5, foul: 6, time: 7, box: 8, left: 9, mid: 10, right: 11, high: 12 };
export const TSI = TS;
const NT = 13;

/* side = { at: 11 arrays of 18 numbers, shape: 11 x {x,y,ax,ay} (x 0 at our own line .. 1 up front, y -1 left .. 1 right, ax/ay where he goes with the ball), tac: {...} } */
export function newMatch(home, away, seed, o = {}) {
  const M = {
    s: seed | 0,
    run: 0.37,
    t: 0,
    half: 1,
    k: 0,
    h: 9,
    bx: 52.5,
    by: 34,
    g: [0, 0],
    first: 0,
    dead: 0,
    poss: 0,
    last: -1,
    over: false,
    hx: o.neutral ? 0 : 0.036,
    px: new Float32Array(22),
    py: new Float32Array(22),
    on: new Uint8Array(22).fill(1),
    fit: new Float32Array(22).fill(100),
    base: new Float32Array(22 * NA),
    sk: new Float32Array(22 * NA),
    sh: new Float32Array(22 * 4),
    ps: new Float32Array(22 * NS),
    ts: new Float32Array(2 * NT),
    drift: new Float32Array(44),
    tac: [null, null],
    nst: [1, 1],
    hc: [0, 0],
    q: [0, 0],
    ev: [],
    fr: null,
    xgl: [],
    ref: 0,
    chain: 0,
    mom: 0,
    add: [0, 0],
    nextTire: 300,
    fitk: new Float32Array(22).fill(1),
    yel: new Uint8Array(22),
    boost: [0, 0]
  };
  M.ref = o.ref || 0;
  if (!M.ref) {
    let s = 0;
    for (const T of [home, away]) for (let i = 0; i < 11; i++) for (let a = 0; a < 16; a++) s += T.at[i][a];
    M.ref = s / 352;
  }
  setSide(M, 0, home);
  setSide(M, 1, away);
  if (home.fit) for (let i = 0; i < 11; i++) M.fit[i] = home.fit[i];
  if (away.fit) for (let i = 0; i < 11; i++) M.fit[11 + i] = away.fit[i];
  tire(M);
  M.first = rnd(M) < 0.5 ? 0 : 1;
  kickoff(M, M.first);
  M.add = [60 + rnd(M) * 150, 150 + rnd(M) * 240];
  return M;
}
export function setSide(M, k, T, only) {
  // new shape or tactics; `only` limits it to some slots
  M.tac[k] = { line: 0, press: 0, width: 0, tempo: 0, direct: 0, ment: 0, ...T.tac };
  for (let i = 0; i < 11; i++) {
    const p = k * 11 + i,
      s = T.shape[i];
    M.sh[p * 4] = s.x;
    M.sh[p * 4 + 1] = s.y;
    M.sh[p * 4 + 2] = s.ax || 0;
    M.sh[p * 4 + 3] = s.ay || 0;
    if (T.at && (!only || only.includes(i))) for (let a = 0; a < NA; a++) M.base[p * NA + a] = T.at[i][a];
  }
  let q = 0;
  for (let i = 1; i < 11; i++) if (T.shape[i].x + (T.shape[i].ax || 0) >= 0.86 && Math.abs(T.shape[i].y) < 0.45) q++;
  M.nst[k] = q > 1 ? K.a2 : 1;
  M.hc[k] = HC[T.tac.sh] || 0;
}
export function putOn(M, p, at, fit) {
  for (let a = 0; a < NA; a++) M.base[p * NA + a] = at[a];
  M.fit[p] = fit;
  M.yel[p] = 0;
  M.on[p] = 1;
  for (let i = 0; i < NS; i++) M.ps[p * NS + i] = 0;
  tire(M);
}
export function clone(M) {
  const c = {
    ...M,
    g: [...M.g],
    add: [...M.add],
    boost: [...M.boost],
    tac: [{ ...M.tac[0] }, { ...M.tac[1] }],
    nst: [...M.nst],
    hc: [...M.hc],
    q: [...M.q],
    ex: M.ex ? { ...M.ex, was: { ...M.ex.was } } : null,
    ev: [],
    xgl: [],
    fr: null
  };
  for (const k of ['px', 'py', 'on', 'fit', 'base', 'sk', 'sh', 'ps', 'ts', 'drift', 'fitk', 'yel']) c[k] = M[k].slice();
  return c;
}

export function tire(M) {
  // tired legs: what each man can do right now, relative to the level of this match
  for (let p = 0; p < 22; p++) {
    const f = M.fit[p],
      low = Math.max(0, 86 - f) / 100,
      h = (p < 11 ? M.hx : -M.hx * 0.6) + M.boost[p < 11 ? 0 : 1] + M.hc[p < 11 ? 0 : 1],
      b = p * NA,
      k = M.fitk[p];
    for (let a = 0; a < NA; a++) {
      const legs = a < 3 || a === tkl || a === mov || a === wrk ? 25 : a === air || a === fin || a === pos || a === tch ? 17 : 11;
      M.sk[b + a] = ((M.base[b + a] - legs * low - M.ref) / K.sk) * k + h;
    }
  }
  /* who's better on the ball, and off it: the side that is sees more of it. A man short costs you too */
  for (let k = 0; k < 2; k++) {
    let v = 0;
    for (let p = k * 11 + 1; p < k * 11 + 11; p++) {
      const b = p * NA;
      v += M.on[p] ? (M.sk[b + pas] + M.sk[b + tch] + M.sk[b + vis] + M.sk[b + pos] + M.sk[b + wrk]) / 5 - M.hc[k] : -1.6;
    }
    M.q[k] = v / 10;
  }
}

function kickoff(M, k) {
  M.k = k;
  M.bx = 52.5;
  M.by = 34;
  let c = k * 11 + 9;
  if (!M.on[c])
    for (let i = 10; i > 0; i--)
      if (M.on[k * 11 + i]) {
        c = k * 11 + i;
        break;
      }
  M.h = c;
  M.last = -1;
  M.chain = 0;
  M.poss = 0;
  for (let i = 0; i < 22; i++)
    if (M.on[i]) {
      spot(M, i, i < 11 ? 0 : 1, false, 45);
      M.px[i] = tX;
      M.py[i] = tY;
      if (i !== c) M.px[i] = i < 11 ? Math.min(M.px[i], 51.5) : Math.max(M.px[i], 53.5);
    }
  M.px[c] = 52.5 + (k ? 0.6 : -0.6);
  M.py[c] = 34;
  log(M, EV.KICK, c, -1);
  frame(M, 0);
}

let tX = 0,
  tY = 0;
function spot(M, p, k, inp, X) {
  // where player p of side k belongs, ball at X (his own frame) with or without it
  const s = p * 4,
    T = M.tac[k],
    Y = k ? PW - M.by : M.by,
    i = p - k * 11,
    bx = k ? PL - M.bx : M.bx;
  X = X ?? bx;
  let L,
    len,
    wd,
    sh,
    x = M.sh[s],
    y = M.sh[s + 1];
  if (i === 0) {
    L = inp ? clamp(0.2 * X, 4, 19) : clamp(0.14 * X + T.line * 1.5, 2.2, 13);
    tX = L;
    tY = 34 + (Y - 34) * (inp ? 0.1 : 0.16);
  } else {
    if (inp) {
      L = clamp(0.6 * X + 4 + K.li * T.line + K.mi * T.ment, 15, 63 + K.li * T.line);
      len = 39 + K.ml * T.ment - K.li * 0.4 * T.line;
      wd = 57 + K.wi * T.width;
      sh = 0.15;
      x += M.sh[s + 2];
      y += M.sh[s + 3];
    } else {
      L = clamp(0.51 * X + 1.5 + K.lo * T.line + K.mo * T.ment, 8.5, 53 + K.lo * T.line);
      len = 34.5 - 1.5 * T.line;
      wd = 43 + K.wo * T.width;
      sh = 0.44;
    }
    x = clamp(x, -0.12, 1.28);
    y = clamp(y, -1.12, 1.12);
    tX = L + x * len;
    tY = 34 + (y * wd) / 2 + (Y - 34) * sh;
    tX += M.drift[p * 2];
    tY += M.drift[p * 2 + 1];
    if (inp && X > 66) {
      /* the box fills up: the far winger comes in, a midfielder or two arrive late, and the striker has to share */
      const g = clamp((X - 66) / K.bx, 0, 1),
        r = (M.run * 97 + i * 0.381) % 1,
        ay = Math.abs(y),
        sd = y < 0 ? -1 : 1;
      if (ay > 0.45 && x > 0.44) {
        const far = clamp(K.bo - ((Y - 34) * sd) / K.bf, 0, 1) * g * clamp((x - K.w0) / 0.45, 0, 1);
        tY += (34 + sd * (3.5 + r * 6) - tY) * K.by * far;
        tX += (89 + r * 7 - tX) * 0.7 * far;
      } else if (ay <= 0.62 && x > 0.3 && x < 0.86 && r < K.b0 + K.b1 * (x - 0.3)) {
        tX += (86 + r * 14 - tX) * K.b2 * g;
        tY += (34 + sd * (1 + 9 * ((r * 7.3) % 1)) - tY) * 0.6 * g;
      } else if (x >= 0.86 && ay < 0.45) {
        tY += (r - 0.5) * K.sy * g;
        tX -= K.sx * g * ((r * 5.7) % 1);
      }
    }
  }
  tX = clamp(tX, 1, 103.5);
  tY = clamp(tY, 1.2, 66.8);
  if (k) {
    tX = PL - tX;
    tY = PW - tY;
  }
}
const lastLine = (M, k) => {
  // the line the other side has to stay behind, in world x
  let a = k ? 0 : 200,
    b = a;
  for (let i = k * 11; i < k * 11 + 11; i++) {
    if (!M.on[i]) continue;
    const x = M.px[i];
    if (k) {
      if (x > a) {
        b = a;
        a = x;
      } else if (x > b) b = x;
    } else {
      if (x < a) {
        b = a;
        a = x;
      } else if (x < b) b = x;
    }
  }
  return b;
};

function move(M, dt) {
  if (dt <= 0) return;
  const run = Math.min(dt, 9);
  for (let n = 0; n < 2; n++) {
    const k = n ? 1 - M.k : M.k,
      inp = !n,
      b = k * 11,
      o = 11 - b,
      T = M.tac[k],
      line = lastLine(M, 1 - k),
      dir = k ? -1 : 1,
      X = k ? PL - M.bx : M.bx;
    let p1 = -1,
      p2 = -1,
      d1 = 1e9,
      d2 = 1e9;
    if (!inp) {
      const lim = 66 + (T.press > 0 ? K.l1 : K.l2) * T.press;
      if (X < lim)
        for (let i = b + 1; i < b + 11; i++)
          if (M.on[i]) {
            const dx = M.px[i] - M.bx,
              dy = M.py[i] - M.by,
              d = dx * dx + dy * dy;
            if (d < d1) {
              d2 = d1;
              p2 = p1;
              d1 = d;
              p1 = i;
            } else if (d < d2) {
              d2 = d;
              p2 = i;
            }
          }
    }
    const px = M.px,
      py = M.py,
      on = M.on,
      sk = M.sk,
      H = M.h,
      sx = -dir * 1.5;
    for (let p = b; p < b + 11; p++) {
      if (on[p] === 0 || p === H) continue;
      if (M.s & 7 && (p + (M.s & 63)) % 11 === 0) {
        M.drift[p * 2] = gauss(M) * 2.1;
        M.drift[p * 2 + 1] = gauss(M) * 2.6;
      }
      spot(M, p, k, inp);
      let x = tX,
        y = tY;
      if (inp) {
        if (p !== b) {
          const lim = line - dir * 0.4;
          if (k ? x < lim : x > lim) x = lim;
          if (X > 70 && M.sh[p * 4] + M.sh[p * 4 + 2] > 0.8) x += dir * 2 * sk[p * NA + mov];
        }
      } else if (p !== b) {
        if (p === p1) {
          x = M.bx + (k ? 1.1 : -1.1);
          y = M.by;
        } else if (p === p2 && X < 32 + K.p2 * T.press) {
          x = M.bx + (k ? 3.2 : -3.2);
          y = M.by + (y > M.by ? 2.2 : -2.2);
        } else {
          let bd = 110,
            bi = -1;
          for (let q = o; q < o + 11; q++) {
            if (on[q] === 0 || q === H) continue;
            const dx = px[q] - x,
              dy = py[q] - y,
              d = dx * dx + dy * dy * 0.8;
            if (d < bd) {
              bd = d;
              bi = q;
            }
          }
          if (bi >= 0) {
            let g = (0.44 + 0.12 * sk[p * NA + pos]) * (X < 24 ? 1.75 : X < 45 ? 1.3 : 1);
            g = g < 0 ? 0 : g > 0.95 ? 0.95 : g;
            x += (px[bi] + sx - x) * g;
            y += (py[bi] + (34 - py[bi]) * 0.05 - y) * g;
          }
        }
      }
      const dx = x - px[p],
        dy = y - py[p],
        d = Math.sqrt(dx * dx + dy * dy),
        v = (d > 13 ? 6.9 : d > 6 ? 5.3 : 3.1) * (1 + 0.05 * sk[p * NA + pac]) * run;
      if (d > v) {
        px[p] += (dx / d) * v;
        py[p] += (dy / d) * v;
      } else {
        px[p] = x;
        py[p] = y;
      }
    }
  }
}
function pass_time(M, dt, dead) {
  M.t += dt + (dead || 0);
  M.ts[M.k * NT + TS.time] += dt;
  const T = M.tac;
  for (let k = 0; k < 2; k++) {
    const w = dt * (0.0092 + (M.k === k ? 0 : K.pt * (1 + 1.25 * T[k].press)) + 0.001 * T[k].tempo + 0.0006 * T[k].ment);
    for (let i = k * 11; i < k * 11 + 11; i++)
      if (M.on[i])
        M.fit[i] = Math.max(
          20,
          M.fit[i] -
            w * (i === k * 11 ? 0.2 : 1) * (1.18 - 0.0062 * (M.base[i * NA + sta] - 50) + 0.1 * Math.abs(M.sh[i * 4 + 2]))
        );
  }
  if (M.t > M.nextTire) {
    M.nextTire = M.t + 240;
    tire(M);
  }
}
function log(M, e, a, b, x) {
  if (M.quiet && e !== EV.GOAL) return;
  M.ev.push([M.t, e, a, b, x || 0, M.bx, M.by, M.g[0], M.g[1]]);
}
export const opening = M => frame(M, EV.KICK, 0); // everybody standing where they should be, once
function frame(M, e, dt, a, b, x) {
  if (!M.fr) return;
  M.fr.push({
    t: M.t,
    dt: dt || 0,
    e,
    a: a ?? M.h,
    b: b ?? -1,
    x: x || 0,
    h: M.h,
    k: M.k,
    bx: M.bx,
    by: M.by,
    px: M.px.slice(),
    py: M.py.slice(),
    on: M.on.slice(),
    g: [M.g[0], M.g[1]]
  });
}

function give(M, p, x, y, keep) {
  const k = p < 11 ? 0 : 1;
  if (k !== M.k) {
    M.run = rnd(M);
    M.chain = 0;
    M.poss = 0;
    M.last = -1;
    const X = k ? PL - x : x;
    if (X > 62) M.ts[k * NT + TS.high]++;
  } else if (!keep) M.last = M.h;
  M.k = k;
  M.h = p;
  M.bx = clamp(x, 0.5, 104.5);
  M.by = clamp(y, 0.5, 67.5);
  M.px[p] = M.bx;
  M.py[p] = M.by;
  M.ps[p * NS + ST.touch]++;
  M.chain++;
}
const nearest = (M, k, x, y, gk) => {
  let b = -1,
    bd = 1e9;
  for (let i = k * 11 + (gk ? 0 : 1); i < k * 11 + 11; i++)
    if (M.on[i]) {
      const d = (M.px[i] - x) ** 2 + (M.py[i] - y) ** 2;
      if (d < bd) {
        bd = d;
        b = i;
      }
    }
  return b;
};
const best = (M, k, f) => {
  let b = -1,
    bd = -1e9;
  for (let i = k * 11 + 1; i < k * 11 + 11; i++)
    if (M.on[i]) {
      const v = f(i);
      if (v > bd) {
        bd = v;
        b = i;
      }
    }
  return b;
};

function restart(M, kind, k, x, y) {
  // throw, goal kick, free kick, corner
  M.chain = 0;
  if (kind === EV.GK) {
    const g = k * 11;
    M.k = k;
    move(M, 9);
    give(M, g, k ? 99.5 : 5.5, 34 + (rnd(M) - 0.5) * 8);
    pass_time(M, 1, 27);
    frame(M, EV.GK);
  } else if (kind === EV.THROW) {
    M.k = k;
    const p = nearest(M, k, x, y);
    move(M, 6);
    M.bx = x;
    M.by = y;
    const q = nearest(M, k, x + (k ? -3 : 3), y < 34 ? y + 7 : y - 7);
    give(M, q, clamp(M.px[q] * 0.4 + x * 0.6, 1, 104), y < 34 ? 6 : 62);
    M.last = p;
    pass_time(M, 1.5, 15);
    frame(M, EV.THROW);
  } else if (kind === EV.FK) {
    M.k = k;
    move(M, 9);
    M.bx = x;
    M.by = y;
    const X = k ? PL - x : x,
      Y = k ? PW - y : y,
      dg = hyp(PL - X, Y - 34);
    pass_time(M, 1, 31);
    if (dg < 29 && Math.abs(Y - 34) < 17 && rnd(M) < 0.62) {
      const p = best(M, k, i => M.sk[i * NA + lng] * 1.2 + M.sk[i * NA + cro] * 0.5);
      give(M, p, x, y);
      frame(M, EV.FK);
      shoot(M, p, X, Y, { fk: 1 });
    } else if (X > 70 && dg < 46) {
      const p = best(M, k, i => M.sk[i * NA + cro]);
      give(M, p, x, y);
      frame(M, EV.FK);
      delivery(M, p, 0.9, 1);
    } else {
      const p = nearest(M, k, x, y, X < 20);
      give(M, p, x, y);
      frame(M, EV.FK);
    }
  } else if (kind === EV.CORNER) {
    M.k = k;
    M.ts[k * NT + TS.corner]++;
    log(M, EV.CORNER, k * 11, -1);
    M.bx = k ? 0.5 : 104.5;
    M.by = y < 34 ? 0.5 : 67.5;
    const p = best(M, k, i => M.sk[i * NA + cro] + (M.sh[i * 4] < 0.1 ? -2 : 0));
    for (const s of [k, 1 - k])
      for (let i = 1; i < 11; i++) {
        const q = s * 11 + i;
        if (!M.on[q] || q === p) continue;
        const far = ((i * 7919) % 100) / 100,
          wide = ((i * 5407) % 100) / 100,
          stay = s === k ? M.sh[q * 4] < 0.2 && M.sk[q * NA + air] < 0.1 && i < 5 : M.sh[q * 4] > 0.95;
        const x0 = stay ? (s === k ? 58 : 70) : 105 - 3.5 - far * 9.5 - (s === k ? 0.8 : 0);
        M.px[q] = k ? PL - x0 : x0;
        M.py[q] = 34 + (wide - 0.5) * 15;
      }
    M.px[k * 11] = k ? 88 : 17;
    M.px[(1 - k) * 11] = k ? 1.2 : 103.8;
    M.py[(1 - k) * 11] = 34;
    give(M, p, M.bx, M.by);
    pass_time(M, 1, 31);
    frame(M, EV.CORNER);
    delivery(M, p, 1, 1);
  }
}
function delivery(M, p, q, set) {
  // a ball swung into the box
  const k = M.k,
    o = 1 - k;
  M.ps[p * NS + ST.pass]++;
  M.ts[k * NT + TS.pass]++;
  let a = -1,
    av = -9;
  for (let i = k * 11 + 1; i < k * 11 + 11; i++)
    if (M.on[i] && i !== p) {
      const X = k ? PL - M.px[i] : M.px[i],
        Y = Math.abs(M.py[i] - 34);
      if (X > 86 && Y < 13) {
        const v = set
          ? M.sk[i * NA + air] * K.ca + gauss(M) * 0.9
          : M.sk[i * NA + air] * 0.8 + M.sk[i * NA + mov] * 0.5 + gauss(M) * 0.9;
        if (v > av) {
          av = v;
          a = i;
        }
      }
    }
  const dt = 1.9;
  if (a < 0) {
    const d = nearest(M, o, M.k ? 9 : 96, 34, true);
    give(M, d, M.k ? 8 : 97, 34);
    move(M, dt);
    pass_time(M, dt);
    frame(M, EV.CLEAR, dt, p, d);
    return;
  }
  const X = k ? PL - M.px[a] : M.px[a],
    d = nearest(M, o, M.px[a], M.py[a]),
    gk = o * 11,
    z =
      -0.72 +
      (set ? K.hz : 0) +
      0.42 * M.sk[p * NA + cro] +
      0.3 * (M.sk[a * NA + mov] - M.sk[d * NA + pos]) -
      0.22 * M.sk[gk * NA + cla] +
      (q - 1) * 1.2;
  if (rnd(M) < sig(z)) {
    const win = sig(0.05 + 0.85 * (M.sk[a * NA + air] - M.sk[d * NA + air]) + 0.15 * (M.sk[a * NA + str] - M.sk[d * NA + str]));
    M.ps[p * NS + ST.ok]++;
    M.ts[k * NT + TS.ok]++;
    if (rnd(M) < win + 0.12) {
      M.ps[a * NS + ST.air]++;
      M.ps[d * NS + ST.airl]++;
      const x = clamp(X, 90, 101),
        y = clamp(k ? PW - M.py[a] : M.py[a], 25, 43);
      M.last = p;
      M.k = k;
      M.h = a;
      M.bx = k ? PL - x : x;
      M.by = k ? PW - y : y;
      M.px[a] = M.bx;
      M.py[a] = M.by;
      pass_time(M, dt);
      frame(M, EV.CROSS, dt, p, a);
      shoot(M, a, x, y, { head: rnd(M) < 0.78, by: p, d });
      return;
    }
    M.ps[d * NS + ST.air]++;
    M.ps[a * NS + ST.airl]++;
  }
  move(M, dt);
  const r = rnd(M);
  pass_time(M, dt);
  if (r < 0.24 + 0.08 * M.sk[gk * NA + cla]) {
    give(M, gk, k ? 4 : 101, 34);
    frame(M, EV.WON, dt, p, gk);
  } else if (r < 0.4) {
    M.bx = k ? 3 : 102;
    M.by = M.by < 34 ? 10 : 58;
    frame(M, EV.CLEAR, dt, p, d);
    restart(M, EV.CORNER, k, 0, M.by);
  } else {
    const x = k ? 22 + rnd(M) * 16 : 83 - rnd(M) * 16,
      y = 12 + rnd(M) * 44,
      w = rnd(M) < 0.56 ? nearest(M, o, x, y) : nearest(M, k, x, y);
    log(M, EV.CLEAR, d, p);
    give(M, w, x, y);
    frame(M, EV.CLEAR, dt, d, w);
  }
}
function shoot(M, p, X, Y, c = {}) {
  // X,Y in the shooter's own frame
  const k = p < 11 ? 0 : 1,
    o = 1 - k,
    gk = o * 11,
    b = p * NA;
  let x = c.pen ? 0.765 : c.fk ? 0.052 + 0.012 * M.sk[b + lng] : xgAt(X, Y, c.head);
  const d = c.d ?? nearest(M, o, k ? PL - X : X, k ? PW - Y : Y),
    nd = hyp(M.px[d] - (k ? PL - X : X), M.py[d] - (k ? PW - Y : Y));
  if (!c.pen && !c.fk) {
    x *= (1 + K.dq * M.tac[o].line) * (1 + K.md * M.tac[o].ment);
    x *= c.head ? K.hx : clamp(0.6 + 0.15 * Math.min(nd, 4.5), 0.6, 1.2);
    if (c.one) x = Math.max(x, 0.3) * 1.12;
    let bl = 0;
    for (let i = o * 11 + 1; i < o * 11 + 11; i++)
      if (M.on[i]) {
        const qx = o ? PL - M.px[i] : M.px[i];
        /* bodies between ball and goal */ const wx = k ? PL - M.px[i] : M.px[i],
          wy = k ? PW - M.py[i] : M.py[i];
        if (wx > X + 0.8 && wx < 104) {
          const at = Y + ((34 - Y) * (wx - X)) / (PL - X);
          if (Math.abs(wy - at) < 1.6) bl++;
        }
      }
    x *= Math.pow(0.8, Math.min(bl, 4));
    c.bl = bl;
  }
  const xg = clamp(x, 0.008, 0.93);
  if (M.dbg) {
    const q = c.pen
        ? 'pen'
        : c.fk
          ? 'fk'
          : c.head
            ? 'head'
            : c.one
              ? 'one'
              : hyp(PL - X, Y - 34) > 18
                ? 'far'
                : c.by != null
                  ? 'cross'
                  : 'near',
      d_ = (M.dbg[q] ||= [0, 0]);
    d_[0]++;
    d_[1] += xg;
  }
  const long = hyp(PL - X, Y - 34) > 19;
  M.ps[p * NS + ST.shot]++;
  M.ps[p * NS + ST.xg] += xg;
  M.ts[k * NT + TS.shot]++;
  M.ts[k * NT + TS.xg] += xg;
  M.xgl.push([M.t, k, xg, p]);
  if (c.by >= 0 || (M.last >= 0 && M.last !== p)) M.ps[(c.by ?? M.last) * NS + ST.key]++;
  const skill = c.head
      ? 0.5 * M.sk[b + fin] + 0.5 * M.sk[b + air]
      : long || c.fk
        ? 0.7 * M.sk[b + lng] + 0.3 * M.sk[b + fin]
        : 0.75 * M.sk[b + fin] + 0.25 * M.sk[b + ner],
    lo = Math.log(xg / (1 - xg)) + K.fin * 1.3 * skill - K.fin * 1.3 * M.sk[gk * NA + sav] + K.lb,
    pg = sig(lo),
    r = rnd(M);
  M.bx = k ? PL - X : X;
  M.by = k ? PW - Y : Y;
  const inf = { xg, X, Y, ...c };
  const post = { by: c.by ?? M.last };
  if (r < pg) {
    M.g[k]++;
    M.ps[p * NS + ST.goal]++;
    M.ts[k * NT + TS.sot]++;
    const as = c.pen || c.fk ? -1 : post.by;
    if (as >= 0 && as !== p && as < 22 && as < 11 === p < 11) M.ps[as * NS + ST.asst]++;
    const yy = 34 + (rnd(M) - 0.5) * 6.6;
    inf.yy = yy;
    inf.as = as;
    log(M, EV.GOAL, p, as, inf);
    M.bx = k ? 0 : PL;
    M.by = yy;
    pass_time(M, 0.9);
    frame(M, EV.GOAL, 0.9, p, as, inf);
    move(M, 8);
    pass_time(M, 0, 48);
    M.mom = 0;
    if (!endCheck(M)) kickoff(M, o);
    return true;
  }
  const rr = rnd(M),
    pb = c.pen || (c.fk && 0) ? 0 : clamp(0.13 + 0.07 * (c.bl || 0), 0.1, 0.42),
    sot = 0.29 + 0.08 * skill;
  let e;
  if (rr < pb && !c.head) e = EV.BLOCK;
  else if (rr < pb + (1 - pb) * sot) {
    e = EV.SAVE;
    M.ts[k * NT + TS.sot]++;
    M.ps[gk * NS + ST.save]++;
  } else e = rnd(M) < 0.035 ? EV.POST : EV.WIDE;
  inf.yy =
    e === EV.SAVE
      ? 34 + (rnd(M) - 0.5) * 6.4
      : e === EV.POST
        ? 34 + (rnd(M) < 0.5 ? 3.66 : -3.66)
        : 34 + (rnd(M) < 0.5 ? -1 : 1) * (4.4 + rnd(M) * 5);
  log(M, e, p, e === EV.BLOCK ? d : gk, inf);
  const sx = k ? 0 : PL;
  M.bx = e === EV.BLOCK ? M.bx + (sx - M.bx) * 0.25 : k ? 1.2 : 103.8;
  M.by = e === EV.BLOCK ? M.by : inf.yy;
  pass_time(M, 0.9);
  frame(M, e, 0.9, p, gk, inf);
  const q = rnd(M);
  if (e === EV.WIDE) {
    move(M, 6);
    restart(M, EV.GK, o);
  } else if ((e === EV.SAVE && q < 0.52) || (e === EV.POST && q < 0.3)) {
    give(M, gk, k ? 4 : 101, clamp(inf.yy, 30, 38));
    move(M, 4);
    pass_time(M, 5);
    frame(M, EV.WON, 4);
  } else if (q < 0.86 && !c.pen) {
    restart(M, EV.CORNER, k, 0, inf.yy < 34 ? 10 : 58);
  } else {
    const X2 = k ? 9 + rnd(M) * 9 : 96 - rnd(M) * 9,
      Y2 = 24 + rnd(M) * 20,
      w = rnd(M) < 0.74 ? nearest(M, o, X2, Y2) : nearest(M, k, X2, Y2);
    give(M, w, X2, Y2);
    move(M, 1.6);
    pass_time(M, 1.4);
    frame(M, EV.WON, 1.4, w);
  }
  return false;
}
function endCheck(M) {
  if (M.half === 1 && M.t >= 2700 + M.add[0]) {
    M.half = 2;
    M.t = 2700;
    log(M, EV.HT, -1, -1);
    for (let i = 0; i < 22; i++) M.fit[i] = Math.min(100, M.fit[i] + 5.5);
    tire(M);
    M.nextTire = 2940;
    kickoff(M, 1 - M.first);
    return true;
  }
  if (M.half === 3 && M.t >= 6300 + 40) {
    M.half = 4;
    M.t = 6300;
    log(M, EV.HT, -1, -1, 'et');
    kickoff(M, 1);
    return true;
  }
  if ((M.half === 4 && M.t >= 7200 + 60) || (M.half === 2 && M.t >= 5400 + M.add[1])) {
    M.over = true;
    log(M, EV.FT, -1, -1);
    return true;
  }
  return false;
}

function foul(M, d, a, x, y) {
  // d brings down a
  const k = a < 11 ? 0 : 1;
  M.ps[d * NS + ST.foul]++;
  M.ts[(1 - k) * NT + TS.foul]++;
  const X = k ? PL - x : x,
    Y = Math.abs(y - 34),
    box = X > 88.5 && Y < 20.2;
  log(M, EV.FOUL, d, a);
  frame(M, EV.FOUL, 0.6, d, a);
  if (rnd(M) < (0.205 + (X > 75 ? 0.05 : 0) + 0.02 * M.tac[1 - k].press) * (M.yel[d] ? 0.14 : 1)) card(M, d, rnd(M) < 0.01);
  else if (rnd(M) < 0.006) hurt(M, a);
  if (box) {
    log(M, EV.PEN, a, d);
    const p = best(M, k, i => M.sk[i * NA + fin] * 0.7 + M.sk[i * NA + ner]);
    M.last = -1;
    give(M, p, k ? 11 : 94, 34);
    M.last = -1;
    move(M, 8);
    for (let i = 0; i < 22; i++)
      if (M.on[i] && i !== p && i % 11) {
        const wx = k ? PL - M.px[i] : M.px[i];
        if (wx > 86) M.px[i] = k ? 19 + (i % 5) : 86 - (i % 5);
      }
    M.px[(1 - k) * 11] = k ? 0.6 : 104.4;
    M.py[(1 - k) * 11] = 34;
    pass_time(M, 1, 50);
    frame(M, EV.PEN, 0, p, d);
    shoot(M, p, 94, 34, { pen: 1 });
  } else restart(M, EV.FK, k, x, y);
}
function card(M, p, red) {
  const k = p < 11 ? 0 : 1;
  if (!red) {
    M.yel[p]++;
    M.ps[p * NS + ST.yel]++;
    log(M, EV.YEL, p, -1);
    if (M.yel[p] < 2) return;
  }
  M.ps[p * NS + ST.red] = 1;
  log(M, EV.RED, p, -1);
  if (p % 11 === 0) {
    /* a keeper sent off: an outfielder goes in goal until a change is made */ M.base[p * NA + sav] = 32;
    M.base[p * NA + cla] = 32;
    const q = best(M, k, i => -M.sk[i * NA + mov]);
    M.on[q] = 0;
    tire(M);
    return;
  }
  M.on[p] = 0;
}
function hurt(M, p) {
  log(M, EV.INJ, p, -1);
  M.fitk[p] = 0.82;
  M.fit[p] = Math.min(M.fit[p], 55);
  M.hurt = p;
}

/* ten minutes later nobody can hear the shout any more */
export function hush(M) {
  const x = M.ex;
  if (!x) return;
  M.ex = null;
  if (x.b) M.boost[x.k] -= x.b;
  for (const a in x.was) M.tac[x.k][a] = x.was[a];
  tire(M);
}
export function step(M) {
  if (M.over || endCheck(M)) return;
  if (M.ex && M.t > M.ex.t) hush(M);
  const k = M.k,
    o = 1 - k,
    h = M.h,
    b = h * NA,
    sk = M.sk,
    T = M.tac[k],
    D = M.tac[o],
    fx = x => (k ? PL - x : x),
    fy = y => (k ? PW - y : y),
    X = fx(M.bx),
    Y = fy(M.by),
    isG = h === k * 11;
  let nd = 1e9,
    ni = -1;
  for (let i = o * 11 + 1; i < o * 11 + 11; i++)
    if (M.on[i]) {
      const d = (M.px[i] - M.bx) ** 2 + (M.py[i] - M.by) ** 2;
      if (d < nd) {
        nd = d;
        ni = i;
      }
    }
  nd = Math.sqrt(nd);
  const pr = clamp((3.6 - nd) / 3.6, 0, 1) * (1 + 0.12 * D.press);
  if (X > 88 && Math.abs(Y - 34) < 20) {
    if (!M.inbox) {
      M.ts[k * NT + TS.box]++;
      M.inbox = 1;
    }
  } else M.inbox = 0;
  if (X > 69) {
    if (M.third !== k + 1) {
      M.third = k + 1;
      M.ts[k * NT + (Y < 23.5 ? TS.left : Y > 44.5 ? TS.right : TS.mid)]++;
    }
  } else if (X < 60) M.third = 0;
  // somebody gets a foot in
  if (ni >= 0 && nd < 2.6 && !isG && rnd(M) < 0.225 + K.pr * D.press + 0.03 * sk[ni * NA + wrk]) {
    const w = sig(
        -0.18 + 0.62 * (0.75 * sk[ni * NA + tkl] + 0.25 * sk[ni * NA + str]) - 0.62 * (0.72 * sk[b + tch] + 0.28 * sk[b + str])
      ),
      r = rnd(M);
    if (r < (0.092 + 0.025 * D.press - 0.02 * sk[ni * NA + tkl]) * (X > 87 ? 0.3 : 1) * (M.yel[ni] ? 0.6 : 1)) {
      pass_time(M, 1.2);
      foul(M, ni, h, M.bx, M.by);
      return;
    }
    if (rnd(M) < w) {
      M.ps[ni * NS + ST.won]++;
      M.ps[ni * NS + ST.tkl]++;
      M.ps[h * NS + ST.lost]++;
      M.ts[k * NT + TS.time] += 0;
      log(M, EV.LOST, h, ni);
      if (X > 84 && Math.abs(Y - 34) > 8 && rnd(M) < 0.3) {
        move(M, 1);
        pass_time(M, 1);
        restart(M, EV.CORNER, k, 0, M.by);
        return;
      }
      if (rnd(M) < 0.2) {
        move(M, 1);
        pass_time(M, 1);
        restart(M, EV.THROW, rnd(M) < 0.62 ? k : o, M.bx, M.by < 34 ? 0.3 : 67.7);
        return;
      }
      give(M, ni, M.bx + (k ? 1.2 : -1.2), M.by + gauss(M));
      move(M, 1.3);
      pass_time(M, 1.3);
      frame(M, EV.LOST, 1.3, ni, h);
      return;
    }
    M.ps[h * NS + ST.won]++;
    M.ps[ni * NS + ST.lost]++;
  }
  const cq = clamp(M.q[k] - M.q[o], -1, 1),
    keep = 0.0105 - K.keep * T.ment + K.dk * (T.direct < 0 ? 1 : 0) + (cq > 0 ? K.kq : K.kn) * cq,
    risk = 1 - K.risk * T.ment + K.rq * cq,
    tg = 0.3 - 0.045 * sk[b + vis] - 0.035 * sk[b + ner] + 0.1 * pr;
  let U = -9,
    act = 0,
    who = -1,
    ax = 0,
    ay = 0,
    P = 0;
  const cons = (u, a, w, x, y, p) => {
    u += Math.abs(u) * gauss(M) * tg + gauss(M) * 0.0032;
    if (u > U) {
      U = u;
      act = a;
      who = w;
      ax = x;
      ay = y;
      P = p;
    }
  };
  // have a go
  const dg = hyp(PL - X, Y - 34);
  if (dg < 31 && !isG) {
    let x = xgAt(X, Y) * clamp(0.62 + 0.15 * Math.min(nd, 4.5), 0.62, 1.25);
    if (dg > 19) x *= 1 + 0.16 * sk[b + lng];
    else x *= 1 + 0.06 * sk[b + fin];
    cons(x * (dg > 18 ? 0.8 : 1) + (dg > 18 ? K.fo + K.shot * T.ment : K.sn) + K.sq * Math.max(0, cq), 4, -1, 0, 0, x);
  }
  // find a man
  const line = fx(lastLine(M, o)),
    slow = 1 + 0.1 * T.tempo;
  const px = M.px,
    py = M.py,
    on = M.on,
    shp = M.sh,
    Bx = M.bx,
    By = M.by,
    o1 = o * 11 + 1,
    o2 = o * 11 + 11,
    bp =
      2.02 +
      0.46 * sk[b + pas] -
      1.05 * pr * (1 - 0.16 * sk[b + tch]) -
      K.tp * Math.abs(T.tempo) +
      K.ds * Math.max(0, -T.direct) +
      K.wz * T.width +
      K.cl * cq * (X > 70 ? K.cz : 1),
    fw = 0.00016 * (1 + 0.5 * T.direct + K.fm * T.ment);
  for (let j = k * 11; j < k * 11 + 11; j++) {
    if (j === h || on[j] === 0) continue;
    let x = k ? PL - px[j] : px[j],
      y = k ? PW - py[j] : py[j];
    const dx = x - X,
      dy = y - Y,
      d2 = dx * dx + dy * dy;
    if (d2 < 16 || d2 > 2700 || dx < -34) continue;
    const d = Math.sqrt(d2),
      f = shp[j * 4] + shp[j * 4 + 2],
      wy_ = Math.abs(shp[j * 4 + 1]);
    if (dx > -4) x = Math.min(x + Math.min(3, d * 0.09), 103);
    let op = 36,
      ln = 9;
    const wx = k ? PL - x : x,
      wy = k ? PW - y : y,
      ux = wx - Bx,
      uy = wy - By,
      L2 = 1 / (ux * ux + uy * uy);
    for (let i = o1; i < o2; i++) {
      if (on[i] === 0) continue;
      const qx = px[i],
        qy = py[i],
        a = qx - wx,
        c = qy - wy,
        q = a * a + c * c;
      if (q < op) op = q;
      const ex = qx - Bx,
        ey = qy - By,
        s = (ex * ux + ey * uy) * L2;
      if (s > 0.08 && s < 0.93) {
        const m = ex - s * ux,
          n = ey - s * uy,
          z = m * m + n * n;
        if (z < ln) ln = z;
      }
    }
    op = Math.sqrt(op);
    ln = Math.sqrt(ln);
    const deep = x > 84;
    let z =
      bp +
      (d > 20 ? 0.16 * sk[b + vis] + K.lg * Math.max(0, T.direct) + K.po * Math.max(0, D.press) : 0) -
      (d > 11 ? 0.058 * (d - 11) : 0) +
      (deep ? 0.4 : 0.26) * (op - 3) +
      (deep ? 0.6 : 0.44) * (ln - 1.6 + (d > 24 ? 0.55 : 0)) -
      (deep && y > 14 && y < 54 ? 0.86 : x > 72 ? 0.2 : 0) +
      0.14 * sk[j * NA + tch] -
      (dx > 12 ? 0.28 : 0);
    if (j === k * 11) z += 0.5;
    else if (x > 80) z += f >= 0.86 && wy_ < 0.45 ? -K.at * M.nst[k] : f > 0.62 ? (wy_ < 0.45 ? K.am : K.lw) : K.la;
    const p = 1 / (1 + Math.exp(-z));
    let u =
      p * (threat(x, y) + keep) -
      (1 - p) * risk * (threat(PL - x, PW - y) * 0.75 + 0.0072) +
      (dx > 0 ? fw * dx * p : 0.00003 * dx) +
      0.0014 * (op < 2 ? 0 : op - 2);
    if (d > 26) u += K.di * T.direct;
    else if (d < 14) u -= 0.0012 * T.direct;
    if (j === k * 11) u -= X > 35 ? 0.02 : 0.003;
    u += (u < 0 ? -u : u) * gauss(M) * tg + gauss(M) * 0.0032;
    if (u > U) {
      U = u;
      act = 1;
      who = j;
      ax = x;
      ay = y;
      P = p;
    }
    // slide it in behind
    if (f > 0.62 && line - x < 7 && x - X > 5 && line < 90 && d < 40 && X > 28) {
      const q = nearest(M, o, M.px[j], M.py[j]),
        rx = Math.min(line + 9 + K.run * clamp((86 - line) / 34, 0, 1), 97),
        ry = y + (34 - y) * (wy_ > 0.45 ? K.ry : 0.22),
        pt = sig(
          K.thru +
            K.dt * Math.max(0, T.direct) +
            K.tq * T.tempo +
            K.tl * D.line +
            K.tm * D.ment +
            K.prT * Math.max(0, D.press) * (X < 62 ? 1 : 0.3) +
            K.hi * Math.max(0, 80 - line) +
            0.42 * sk[b + vis] +
            0.18 * sk[b + pas] +
            0.46 * (sk[j * NA + pac] - sk[q * NA + pac]) +
            0.24 * (sk[j * NA + mov] - sk[q * NA + pos]) -
            0.85 * pr -
            0.018 * Math.max(0, d - 18) +
            (f >= 0.86 && wy_ < 0.45 ? -K.at * M.nst[k] : wy_ > 0.45 ? K.lw : K.am) * 0.5
        );
      cons(pt * (threat(rx, ry) + 0.04) - (1 - pt) * 0.006 * risk + 0.0012 * T.direct, 10, j, rx, ry, pt);
    }
  }
  // go yourself
  {
    const wing = shp[h * 4] > 0.45 && Math.abs(shp[h * 4 + 1]) > 0.45;
    let gx = X + (wing && X > 74 ? 5 : 7),
      gy = Y + (34 - Y) * (X > 74 ? (wing ? K.ci : 0.25) : 0.06) + gauss(M) * 2.5,
      fr = 99,
      fi = -1;
    for (let i = o * 11 + 1; i < o * 11 + 11; i++)
      if (M.on[i]) {
        const a = fx(M.px[i]) - X,
          c = fy(M.py[i]) - Y;
        if (a > -1.5 && a < 9 && Math.abs(c) < 4.5) {
          const d = hyp(a, c);
          if (d < fr) {
            fr = d;
            fi = i;
          }
        }
      }
    gx = Math.min(gx, 102);
    if (!isG) {
      if (fr > 6.5) {
        const q = 0.965 - 0.03 * pr,
          m = Math.min(fr - 3, 10);
        cons(q * (threat(X + m, gy) + keep) - 0.003 + (X > 40 ? 0.0008 : 0), 2, -1, X + m, gy, q);
      } else {
        const q = sig(
          0.2 +
            0.55 * (sk[b + tch] * 0.7 + sk[b + pac] * 0.3) -
            0.55 * (sk[fi * NA + tkl] * 0.55 + sk[fi * NA + pos] * 0.2 + sk[fi * NA + pac] * 0.25)
        );
        cons(q * (threat(gx, gy) + keep + 0.013) - (1 - q) * risk * (threat(PL - X, PW - Y) + 0.009), 3, fi, gx, gy, q);
      }
    }
  }
  // swing it in
  if (X > 74 && Math.abs(Y - 34) > 13.5) {
    let n = 0;
    for (let i = k * 11 + 1; i < k * 11 + 11; i++) if (M.on[i] && i !== h && fx(M.px[i]) > 86 && Math.abs(M.py[i] - 34) < 14) n++;
    if (n) cons(0.021 + 0.01 * Math.min(n, 3) + 0.008 * sk[b + cro] + K.wc * T.width - 0.01 * pr, 9, -1, 0, 0, 0.3);
  }
  // hoof it
  if (X < 26 && pr > 0.35) cons(0.0015 + 0.002 * T.direct, 24, -1, 0, 0, 0.3);

  if (act === 4) {
    shoot(M, h, X, Y, { d: ni, one: M.oneon === h ? 1 : 0 });
    M.oneon = -1;
    return;
  }
  M.oneon = -1;
  if (act === 9) {
    delivery(M, h, 1);
    return;
  }
  if (act === 24) {
    const x = X + 35 + rnd(M) * 22,
      y = 10 + rnd(M) * 48,
      w = rnd(M) < 0.4 ? nearest(M, k, fx(x), fy(y)) : nearest(M, o, fx(x), fy(y));
    M.bx = fx(x);
    M.by = fy(y);
    move(M, 3);
    give(M, w, fx(x), fy(y));
    pass_time(M, 3);
    frame(M, EV.CLEAR, 3, h, w);
    return;
  }
  if (act === 2) {
    const dt = hyp(ax - X, ay - Y) / 5.4 / slow + 0.7;
    M.bx = fx(ax);
    M.by = fy(clamp(ay, 1, 67));
    if (rnd(M) < P) {
      M.px[h] = M.bx;
      M.py[h] = M.by;
      M.ps[h * NS + ST.touch]++;
      move(M, dt);
      pass_time(M, dt);
      frame(M, EV.CARRY, dt);
    } else {
      const w = nearest(M, o, M.bx, M.by);
      give(M, w, M.bx, M.by);
      move(M, dt);
      pass_time(M, dt);
      frame(M, EV.LOST, dt, w, h);
    }
    return;
  }
  if (act === 3) {
    if (rnd(M) < P) {
      M.ps[h * NS + ST.beat]++;
      M.ps[who * NS + ST.beaten]++;
      log(M, EV.BEAT, h, who);
      M.bx = fx(ax);
      M.by = fy(clamp(ay, 1, 67));
      M.px[h] = M.bx;
      M.py[h] = M.by;
      M.px[who] += k ? 1.6 : -1.6;
      const dt = 1.5;
      move(M, dt);
      if (ax > 90 && Math.abs(ay - 34) < 10 && rnd(M) < K.one) M.oneon = h;
      pass_time(M, dt);
      frame(M, EV.BEAT, dt, h, who);
    } else if (rnd(M) < (X > 87 ? 0.05 : 0.12)) {
      pass_time(M, 1);
      foul(M, who, h, M.bx, M.by);
    } else {
      M.ps[h * NS + ST.lost]++;
      M.ps[who * NS + ST.won]++;
      M.ps[who * NS + ST.tkl]++;
      log(M, EV.LOST, h, who);
      if (rnd(M) < 0.25) {
        pass_time(M, 1);
        restart(M, EV.THROW, rnd(M) < 0.6 ? k : o, M.bx, M.by < 34 ? 0.3 : 67.7);
        return;
      }
      give(M, who, M.bx, M.by);
      move(M, 1.2);
      pass_time(M, 1.2);
      frame(M, EV.LOST, 1.2, who, h);
    }
    return;
  }
  // pass or through ball
  const d = hyp(ax - X, ay - Y),
    dt = d / (d > 26 ? 17 : 13.5) + (1.25 + rnd(M) * 1.5) / slow;
  M.ps[h * NS + ST.pass]++;
  M.ts[k * NT + TS.pass]++;
  if (rnd(M) < P) {
    M.ps[h * NS + ST.ok]++;
    M.ts[k * NT + TS.ok]++;
    const wx = fx(ax),
      wy = fy(ay);
    M.last = h;
    give(M, who, wx, wy);
    if (act === 10) {
      M.ps[h * NS + ST.key] += 0.3;
      const q = nearest(M, o, wx, wy);
      M.ps[q * NS + ST.beaten]++;
      log(M, EV.THRU, h, who);
      if (ax > 80 && rnd(M) < 0.62) M.oneon = who;
    }
    move(M, dt);
    M.px[who] = wx;
    M.py[who] = wy;
    pass_time(M, dt);
    frame(M, act === 10 ? EV.THRU : EV.PASS, dt, h, who);
  } else {
    // cut out, or off the pitch
    const s = 0.45 + rnd(M) * 0.55,
      x = X + (ax - X) * s + gauss(M) * 2,
      y = Y + (ay - Y) * s + gauss(M) * 3;
    if (y < 1.5 || y > 66.5 || (Math.abs(ay - 34) > 24 && rnd(M) < 0.42)) {
      M.bx = fx(clamp(x, 1, 104));
      M.by = fy(y < 34 ? 0.3 : 67.7);
      move(M, dt * s);
      pass_time(M, dt * s);
      frame(M, EV.LOST, dt * s, h, -1);
      restart(M, EV.THROW, o, M.bx, M.by);
      return;
    }
    if (ax > 100 || x > 103) {
      move(M, dt);
      pass_time(M, dt);
      restart(M, EV.GK, o);
      return;
    }
    const w = x > 92 && rnd(M) < 0.5 ? o * 11 : nearest(M, o, fx(x), fy(y));
    M.ps[w * NS + ST.int]++;
    if (X < 38) M.ps[h * NS + ST.err]++;
    log(M, EV.LOST, h, w);
    give(M, w, fx(x), fy(y));
    move(M, dt * s);
    M.px[w] = M.bx;
    M.py[w] = M.by;
    pass_time(M, dt * s);
    frame(M, EV.LOST, dt * s, w, h);
  }
}
export function play(M, until) {
  let n = 0;
  while (!M.over && M.t < until && n++ < 6000) step(M);
  return M;
}
export function finish(M) {
  let n = 0;
  while (!M.over && n++ < 6000) step(M);
  return M;
}
/* the same match many times over: how often each side wins from here */
export function extra(M) {
  M.over = false;
  M.half = 3;
  M.t = 5400;
  for (let i = 0; i < 22; i++) M.fit[i] = Math.min(100, M.fit[i] + 3);
  tire(M);
  kickoff(M, 0);
}
/* a longer look: who tends to score, which side they come down, when it goes wrong */
export function study(M, n, seed, k = 0) {
  const r = {
    w: 0,
    d: 0,
    l: 0,
    gf: 0,
    ga: 0,
    n,
    sc: new Float32Array(22),
    as: new Float32Array(22),
    xf: 0,
    xa: 0,
    lf: 0,
    mf: 0,
    rf: 0,
    la: 0,
    ma: 0,
    ra: 0,
    late: 0,
    pos: 0,
    sco: {},
    bt: new Float32Array(22)
  };
  for (let i = 0; i < n; i++) {
    const c = clone(M);
    c.s = (seed + i * 7919) | 0;
    c.quiet = 1;
    finish(c);
    const a = c.g[k],
      b = c.g[1 - k],
      o = 1 - k;
    r.gf += a;
    r.ga += b;
    if (a > b) r.w++;
    else if (a < b) r.l++;
    else r.d++;
    const key = Math.min(a, 6) + '-' + Math.min(b, 6);
    r.sco[key] = (r.sco[key] || 0) + 1;
    for (let p = 0; p < 22; p++) {
      r.sc[p] += c.ps[p * NS + ST.goal];
      r.as[p] += c.ps[p * NS + ST.asst];
      r.bt[p] += c.ps[p * NS + ST.beaten] + c.ps[p * NS + ST.lost] * 0.3;
    }
    r.xf += c.ts[k * NT + 2];
    r.xa += c.ts[o * NT + 2];
    r.lf += c.ts[k * NT + 9];
    r.mf += c.ts[k * NT + 10];
    r.rf += c.ts[k * NT + 11];
    r.la += c.ts[o * NT + 9];
    r.ma += c.ts[o * NT + 10];
    r.ra += c.ts[o * NT + 11];
    r.pos += c.ts[k * NT + 7] / (c.ts[7] + c.ts[NT + 7]);
    for (const e of c.ev) if (e[1] === EV.GOAL && (e[2] < 11 ? 0 : 1) === o && e[0] > 4500) r.late++;
  }
  return r;
}
export function many(M, n, seed, tweak) {
  const r = { w: 0, d: 0, l: 0, gf: 0, ga: 0, n };
  for (let i = 0; i < n; i++) {
    const c = clone(M);
    c.s = (seed + i * 7919) | 0;
    c.quiet = 1;
    if (tweak) tweak(c);
    finish(c);
    r.gf += c.g[0];
    r.ga += c.g[1];
    if (c.g[0] > c.g[1]) r.w++;
    else if (c.g[0] < c.g[1]) r.l++;
    else r.d++;
  }
  return r;
}
