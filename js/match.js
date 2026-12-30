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
/* habits: what each man tends to do, nought being nothing in particular. The order is roles.js's order */
export const NB = 16;
const PRS = 0,
  MRK = 1,
  TCK = 2,
  RSK = 3,
  SHT = 4,
  CRS = 5,
  DRB = 6,
  OVL = 7,
  HLD = 8,
  FWD = 9,
  CUT = 10,
  DEF = 11,
  MAG = 12,
  TGT = 13,
  SWP = 14,
  CVR = 15;
/* the plan's settings, all nought until somebody touches them. cmp how tight without the ball, trg when to press (0 when it's on,
   1 a bad touch, 2 out wide, 3 a pass backwards), ctr what to do when we win it, cps what to do when we lose it, bld which way to build,
   off the offside trap, wst how long a throw-in takes */
const TAC0 = {
  line: 0,
  press: 0,
  width: 0,
  tempo: 0,
  direct: 0,
  ment: 0,
  cmp: 0,
  trg: 0,
  ctr: 0,
  cps: 0,
  bld: 0,
  off: 0,
  wst: 0
};
/* set pieces, as places in the team (nought to ten; minus one means whoever's best). cd where the corner goes: 0 anywhere, 1 near post,
   2 far post, 3 on the goalkeeper, 4 short. dm how we defend them: 0 a bit of both, 1 man for man, 2 zones. dp men on the posts, du men left
   up the pitch. fs a free kick in range: 1 always shoot, -1 always cross. fd where a free kick goes. th throw-ins: 1 quick, 2 long.
   sa and sd how well it's been practised, attacking and defending */
export const SP0 = {
  ct: -1,
  cd: 0,
  near: -1,
  far: -1,
  keep: -1,
  edge: -1,
  dm: 0,
  dp: 0,
  du: 1,
  ft: -1,
  fs: 0,
  fd: 0,
  pt: -1,
  th: 0,
  tt: -1,
  sa: 0,
  sd: 0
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
  BEAT: 27,
  OFF: 28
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
export const HC = [-0.087, -0.057, 0.024, 0.005, -0.091, 0.004, 0.041, 0.064];
export const K = {
  /* nobody wide */
  nw: 0.2,
  /* breaking: how much sooner they look forward, how much they like the ball in behind, how far they run; and what closing down costs the legs */
  bf_: 0.2,
  bt: 0.0004,
  br: 0.012,
  pf: 0.8,
  xg: 0.34,
  lb: 0.07,
  sn: -0.026,
  one: 0.17,
  li: 0,
  lo: 2.0,
  mi: 0.5,
  mo: 0.4,
  ml: 0.4,
  risk: 0.07,
  keep: -0.0002,
  shot: 0.0008,
  fm: 0.15,
  tl: 0.3,
  tm: 0.2,
  hi: 0.022,
  run: 13,
  pr: 0.002,
  pt: 0.0068,
  dq: 0.15,
  l1: 8,
  l2: 5,
  p2: 8,
  md: 0.35,
  mu: 0.47,
  lp: 0.4,
  tp: 0.012,
  tq: 0.39,
  wi: 1.6,
  wo: 1.2,
  wc: 0.016,
  di: 0.0034,
  dk: 0.0028,
  prT: 0.46,
  sk: 26,
  thru: -2.25,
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
  fo: 0,
  a2: 0.3,
  /* how far a number ten and a winger come back without the ball */
  ta: 0.3,
  tw: 0.22,
  /* how much worse tired men defend a chance, how careful everybody is in the box, how often a ball over the top is offside */
  lt: 0.7,
  /* the least added time in seconds, how much a tight match opens up at the end, and how much longer the ball stays dead */
  ad: 270,
  sr: 0.6,
  dd: 1.38,
  wv: 0.27,
  of: 0.9,
  og: 0.1,
  fl: 0.115,
  xs: 1.09,
  bk: 0.31,
  /* corners off a block, and off a deflection */
  cb: 0.62,
  cw: 0.15,
  w0: 0.52,
  lw: 0.2,
  ds: 0.16,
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
    /* how easily each of them breaks, one being normal */
    frag: new Float32Array(22).fill(1),
    /* how easily each of them gets booked */
    hot: new Float32Array(22).fill(1),
    /* what a side finds, or doesn't, when it's behind */
    grit: [0, 0],
    /* a country's taste for goals, as a nudge on every shot */
    lb: o.tempo ? Math.log(o.tempo) * 1.12 : 0,
    boost: [0, 0],
    /* how good their lungs are, one being ordinary and less being better */
    eng: [1, 1],
    be: new Float32Array(22 * NB),
    fe: new Float32Array(22),
    we: new Float32Array(22),
    /* what each side's got out of the back line and the goalkeeper: cover, a sweeper */
    cv: [0, 0],
    sw: [0, 0],
    /* flanks with nobody on them, and how clever the back line is */
    na: [0, 0],
    od: [0, 0],
    /* the last time the ball changed hands, and whether the last pass went backwards */
    turn: -99,
    bk: 0,
    /* set pieces: who does what, and how well they've been taught it */
    sp: [SP0, SP0],
    /* a plan in the drawer, for when it's needed */
    dr: [null, null],
    was: ['', '']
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
  M.add = [60 + rnd(M) * 170, K.ad + rnd(M) * 280];
  return M;
}
/* where everybody ends up when we've got it, habits included: fe how far on, we how wide. A winger who comes inside is a striker, and
   gets marked like one. l and r are one if there's nobody out there on that side */
export function lay(sh, be) {
  const fe = new Float32Array(11),
    we = new Float32Array(11);
  let q = 0,
    l = 1,
    r = 1;
  for (let i = 0; i < 11; i++) {
    const b = i * NB,
      c = be[b + CUT],
      y = sh[i * 4 + 1] + sh[i * 4 + 3];
    fe[i] = sh[i * 4] + sh[i * 4 + 2] + 0.075 * be[b + FWD] - (be[b + HLD] > 0 ? 0.075 * be[b + HLD] : 0) + 0.1 * be[b + OVL];
    we[i] = Math.abs(y) * (c > 0 ? 1 - 0.24 * c : 1);
    if (!i) continue;
    if (fe[i] >= 0.86 && we[i] < 0.45) q++;
    /* a flank with nobody on it is a flank nobody has to defend, so they all stand in the middle */
    if (fe[i] >= 0.38 && we[i] >= 0.6) y < 0 ? (l = 0) : (r = 0);
  }
  /* two of them share the marking. Three of them are standing on each other's feet */
  return { fe, we, l, r, na: l + r, nst: q > 2 ? 0.55 : q > 1 ? K.a2 : 1 };
}
export function setSide(M, k, T, only) {
  // new shape or tactics; `only` limits it to some slots
  M.tac[k] = { ...TAC0, ...T.tac };
  if (T.sp) M.sp[k] = T.sp;
  if (T.be) M.be.set(T.be, k * 11 * NB);
  M.cv[k] = M.sw[k] = 0;
  for (let i = 0; i < 11; i++) {
    M.cv[k] += M.be[(k * 11 + i) * NB + CVR];
    M.sw[k] += M.be[(k * 11 + i) * NB + SWP];
  }
  for (let i = 0; i < 11; i++) {
    const p = k * 11 + i,
      s = T.shape[i];
    M.sh[p * 4] = s.x;
    M.sh[p * 4 + 1] = s.y;
    M.sh[p * 4 + 2] = s.ax || 0;
    M.sh[p * 4 + 3] = s.ay || 0;
    if (T.at && (!only || only.includes(i))) for (let a = 0; a < NA; a++) M.base[p * NA + a] = T.at[i][a];
  }
  const y = lay(M.sh.subarray(k * 44, k * 44 + 44), M.be.subarray(k * 11 * NB, (k + 1) * 11 * NB));
  M.fe.set(y.fe, k * 11);
  M.we.set(y.we, k * 11);
  M.na[k] = y.na;
  M.nst[k] = y.nst;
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
    cv: [...M.cv],
    na: [...M.na],
    od: [...M.od],
    sw: [...M.sw],
    sp: [...M.sp],
    dr: [...M.dr],
    was: [...M.was],
    add: [...M.add],
    boost: [...M.boost],
    eng: [...M.eng],
    grit: [...M.grit],
    tac: [{ ...M.tac[0] }, { ...M.tac[1] }],
    nst: [...M.nst],
    hc: [...M.hc],
    q: [...M.q],
    live: 0,
    ex: M.ex ? { ...M.ex, was: { ...M.ex.was } } : null,
    ev: [],
    xgl: [],
    fr: null
  };
  for (const k of [
    'px',
    'py',
    'on',
    'fit',
    'base',
    'sk',
    'sh',
    'ps',
    'ts',
    'drift',
    'fitk',
    'yel',
    'frag',
    'hot',
    'be',
    'fe',
    'we'
  ])
    c[k] = M[k].slice();
  return c;
}

export function tire(M) {
  // tired legs: what each man can do right now, relative to the level of this match
  for (let p = 0; p < 22; p++) {
    const f = M.fit[p],
      low = Math.max(0, 86 - f) / 100,
      s = p < 11 ? 0 : 1,
      h = (s ? -M.hx * 0.6 : M.hx) + M.boost[s] + M.hc[s] + (M.g[s] < M.g[1 - s] ? M.grit[s] : 0),
      b = p * NA,
      k = M.fitk[p];
    for (let a = 0; a < NA; a++) {
      const legs = a < 3 || a === tkl || a === mov || a === wrk ? 25 : a === air || a === fin || a === pos || a === tch ? 17 : 11;
      M.sk[b + a] = ((M.base[b + a] - legs * low - M.ref) / K.sk) * k + h;
    }
  }
  for (let k = 0; k < 2; k++) {
    let v = 0,
      n = 0;
    for (let p = k * 11 + 1; p < k * 11 + 11; p++)
      if (M.on[p] && M.sh[p * 4] < 0.16) {
        v += M.sk[p * NA + pos];
        n++;
      }
    M.od[k] = n ? v / n : -0.5;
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
    L = inp ? clamp(0.2 * X, 4, 19) : clamp(0.14 * X + T.line * 1.5 + 4.5 * M.sw[k] * clamp((X - 40) / 30, 0, 1), 2.2, 17);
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
      const b = p * NB,
        be = M.be,
        v = be[b + OVL],
        c = be[b + CUT];
      if (v) {
        x += 0.1 * v * (X > 34 ? 1 : 0.4);
        if (v > 0) y += (y < 0 ? -0.07 : 0.07) * v;
      }
      if (be[b + FWD]) x += 0.075 * be[b + FWD] * (X > 45 ? 1 : 0.35);
      if (be[b + HLD] > 0) x -= 0.075 * be[b + HLD];
      if (c) y *= c > 0 ? 1 - 0.24 * c * clamp((X - 40) / 30, 0, 1) : 1 - 0.06 * c;
      /* we've just won it, and they were all somewhere else */
      if (T.ctr > 0 && M.t - M.turn < 9 && x > 0.4) x += K.br * T.ctr;
    } else {
      L = clamp(0.51 * X + 1.5 + K.lo * T.line + K.mo * T.ment, 8.5, 53 + K.lo * T.line);
      len = 34.5 - 1.5 * T.line;
      wd = 43 + K.wo * T.width;
      sh = 0.44;
      if (T.cmp) {
        len *= 1 - 0.05 * T.cmp;
        wd *= 1 - 0.055 * T.cmp;
        sh += 0.035 * T.cmp;
      }
      if (T.off) L += 0.9;
      const d = M.be[p * NB + DEF];
      if (d) x -= d > 0 ? 0.13 * d * clamp(x, 0, 1) : 0.1 * d * clamp(x, 0, 1);
      /* get back behind the ball first, and worry about it afterwards */
      if (T.cps < 0 && M.t - M.turn < 10) L += 2.2 * T.cps;
    }
    x = clamp(x, -0.12, 1.28);
    y = clamp(y, -1.12, 1.12);
    tX = L + x * len;
    tY = 34 + (y * wd) / 2 + (Y - 34) * sh;
    const ro = M.be[p * NB + HLD],
      df = ro < 0 ? 1 - 0.8 * ro : 1 - 0.4 * ro;
    tX += M.drift[p * 2] * df;
    tY += M.drift[p * 2 + 1] * df;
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

/* how much they want it back right now: the plan, and whether it's the moment they've been told to wait for */
function eager(M, k) {
  const T = M.tac[k];
  let p = T.press;
  if (T.trg) {
    const on =
      T.trg === 1
        ? M.sk[M.h * NA + tch] < -0.12 || (M.last >= 0 && M.loose)
        : T.trg === 2
          ? Math.abs(M.by - 34) > 19
          : M.bk === 1;
    p += on ? 1.15 : -0.55;
  }
  if (T.cps > 0 && M.t - M.turn < 4 + 0.5 * T.cps) p += 0.55 * T.cps;
  return p < -2.5 ? -2.5 : p > 3 ? 3 : p;
}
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
      X = k ? PL - M.bx : M.bx,
      ep = inp ? 0 : eager(M, k),
      swarm = !inp && T.cps > 0 && M.t - M.turn < 4 + 0.5 * T.cps;
    let p1 = -1,
      p2 = -1,
      d1 = 1e9,
      d2 = 1e9;
    if (!inp) {
      const lim = swarm ? 70 + 5 * T.cps : 66 + (ep > 0 ? K.l1 : K.l2) * ep;
      if (X < lim && !(T.cps < 0 && X > 52 && M.t - M.turn < 6))
        for (let i = b + 1; i < b + 11; i++)
          if (M.on[i]) {
            const dx = M.px[i] - M.bx,
              dy = M.py[i] - M.by,
              /* the ones who like it get there first */
              d = (dx * dx + dy * dy) * (1 - 0.4 * clamp(M.be[i * NB + PRS], -1.2, 1.2));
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
        } else if (p === p2 && ((swarm && T.cps > 1) || X < 32 + K.p2 * (ep + 0.8 * M.be[p * NB + PRS]))) {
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
            let g =
              (0.44 + 0.12 * sk[p * NA + pos] + 0.13 * M.be[p * NB + MRK] - (T.off ? 0.03 : 0)) *
              (X < 24 ? 1.75 : X < 45 ? 1.3 : 1);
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
/* nobody's marking anybody by the end of a close one: nothing before the eightieth minute, all of it from the eighty-eighth */
const stretch = M =>
  (M.half === 2 || M.half === 4) && Math.abs(M.g[0] - M.g[1]) < 2 ? clamp((M.t - (M.half === 2 ? 4800 : 6900)) / 480, 0, 1) : 0;
function pass_time(M, dt, dead) {
  M.t += dt + (dead || 0) * K.dd;
  M.ts[M.k * NT + TS.time] += dt;
  const T = M.tac;
  for (let k = 0; k < 2; k++) {
    const w =
      dt *
      M.eng[k] *
      (0.0092 +
        (M.k === k ? 0 : K.pt * (1 + K.pf * T[k].press + 0.38 * T[k].cps - (T[k].trg ? 0.12 : 0))) +
        0.0007 * T[k].tempo +
        0.0006 * T[k].ment +
        (T[k].ctr > 0 ? 0.0005 * T[k].ctr : 0));
    for (let i = k * 11; i < k * 11 + 11; i++)
      if (M.on[i])
        M.fit[i] = Math.max(
          20,
          M.fit[i] -
            w *
              (i === k * 11 ? 0.2 : 1) *
              (1.18 -
                0.0062 * (M.base[i * NA + sta] - 50) +
                0.1 * Math.abs(M.sh[i * 4 + 2]) +
                M.be[i * NB + PRS] * 0.07 +
                M.be[i * NB + FWD] * 0.05 +
                M.be[i * NB + OVL] * 0.07 +
                M.be[i * NB + DEF] * 0.05)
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
    M.turn = M.t;
    M.bk = 0;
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
  /* the ball's dead and somebody's holding the back of his leg. Tired legs and old injuries go first */
  if (rnd(M) < 0.0034) {
    const w = i =>
      M.on[i] ? M.frag[i] * (M.fit[i] < 74 ? 1 + (74 - M.fit[i]) * 0.05 : 1) * (i % 11 ? 1 : 0.3) * (M.fitk[i] < 1 ? 0 : 1) : 0;
    let t = 0;
    for (let i = 0; i < 22; i++) t += w(i);
    let r = rnd(M) * t;
    for (let i = 0; i < 22; i++)
      if ((r -= w(i)) < 0) {
        hurt(M, i);
        break;
      }
  }
  if (kind === EV.GK) {
    const g = k * 11;
    M.k = k;
    move(M, 9);
    give(M, g, k ? 99.5 : 5.5, 34 + (rnd(M) - 0.5) * 8);
    pass_time(M, 1, 27 + dawdle(M, k, 11));
    frame(M, EV.GK);
  } else if (kind === EV.THROW) {
    M.k = k;
    const S = M.sp[k],
      long = S.th === 2 && (k ? PL - x : x) > 77,
      p = long && fitFor(M, k, S.tt) ? k * 11 + S.tt : nearest(M, k, x, y);
    if (long) {
      /* everybody up. It's a corner with worse manners */
      move(M, 8);
      crowd(M, k, p);
      give(M, p, clamp(x, 1, 104), y < 34 ? 0.6 : 67.4);
      pass_time(M, 1.5, 24 + dawdle(M, k, 6));
      frame(M, EV.THROW);
      delivery(M, p, 0.6 + 0.05 * M.sk[p * NA + str], 2);
      return;
    }
    move(M, S.th === 1 ? 3.2 : 6);
    M.bx = x;
    M.by = y;
    const q = nearest(M, k, x + (k ? -3 : 3), y < 34 ? y + 7 : y - 7);
    give(M, q, clamp(M.px[q] * 0.4 + x * 0.6, 1, 104), y < 34 ? 6 : 62);
    M.last = p;
    pass_time(M, 1.5, (S.th === 1 ? 8 : 15) + dawdle(M, k, 8));
    frame(M, EV.THROW);
  } else if (kind === EV.FK) {
    M.k = k;
    move(M, 9);
    M.bx = x;
    M.by = y;
    const X = k ? PL - x : x,
      Y = k ? PW - y : y,
      dg = hyp(PL - X, Y - 34);
    const S = M.sp[k];
    pass_time(M, 1, 31 + dawdle(M, k, 9));
    if (dg < 29 && Math.abs(Y - 34) < 17 && rnd(M) < (S.fs > 0 ? 0.92 : S.fs < 0 ? 0.24 : 0.62)) {
      const p = fitFor(M, k, S.ft) ? k * 11 + S.ft : best(M, k, i => M.sk[i * NA + lng] * 1.2 + M.sk[i * NA + cro] * 0.5);
      give(M, p, x, y);
      frame(M, EV.FK);
      shoot(M, p, X, Y, { fk: 1 });
    } else if (X > 70 && dg < 46) {
      const p = fitFor(M, k, S.ct) ? k * 11 + S.ct : best(M, k, i => M.sk[i * NA + cro]);
      crowd(M, k, p);
      give(M, p, x, y);
      frame(M, EV.FK);
      delivery(M, p, 0.9, 1, S.fd);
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
    const S = M.sp[k],
      p = fitFor(M, k, S.ct) ? k * 11 + S.ct : best(M, k, i => M.sk[i * NA + cro] + (M.sh[i * 4] < 0.1 ? -2 : 0));
    crowd(M, k, p);
    give(M, p, M.bx, M.by);
    pass_time(M, 1, 31 + dawdle(M, k, 12));
    frame(M, EV.CORNER);
    if (S.cd === 4) {
      /* short. Half of the ground groans */
      let q = -1;
      for (let i = k * 11 + 1; i < k * 11 + 11; i++)
        if (M.on[i] && i !== p && (q < 0 || M.sk[i * NA + tch] + M.sk[i * NA + cro] > M.sk[q * NA + tch] + M.sk[q * NA + cro]))
          q = i;
      const x2 = k ? 15 + rnd(M) * 5 : 90 - rnd(M) * 5,
        y2 = M.by < 34 ? 9 : 59;
      M.short = M.t + 31;
      M.last = p;
      /* two of them come out to him, and the rest of the box waits */
      for (let n = 0; n < 2; n++) {
        let w = -1,
          wd = 1e9;
        for (let i = (1 - k) * 11 + 1; i < (1 - k) * 11 + 11; i++)
          if (M.on[i]) {
            const d = (M.px[i] - x2) ** 2 + (M.py[i] - y2) ** 2;
            if (d < wd && d > (n ? 9 : 0)) {
              wd = d;
              w = i;
            }
          }
        if (w >= 0) {
          M.px[w] = x2 + (k ? -1.2 : 1.2) * (n ? 2.6 : 1);
          M.py[w] = y2 + (y2 < 34 ? 1.3 : -1.3) * (n ? 3 : 1);
        }
      }
      /* the surprise has gone, and so have half of the big men */
      pushOut(M, 0.66);
      goalside(M, k, [p, q], x2, y2);
      /* one in five of them is read by somebody who's seen it in training */
      if (rnd(M) < 0.2) {
        const w = nearest(M, 1 - k, x2, y2);
        give(M, w, x2, y2);
        pass_time(M, 2.2);
        frame(M, EV.LOST, 2.2, w, p);
        return;
      }
      give(M, q, x2, y2);
      pass_time(M, 2.2);
      frame(M, EV.PASS, 2.2, p, q);
      return;
    }
    delivery(M, p, 1, 1, S.cd);
  }
}
/* is the man they've picked for this still on the pitch? */
const fitFor = (M, k, i) => i > 0 && i < 11 && M.on[k * 11 + i] === 1;
/* in front, not long left, and suddenly nobody can find the ball. The referee puts some of it back on and now and then he shows a card */
function dawdle(M, k, s) {
  const w = M.tac[k].wst;
  if (!w || M.g[k] <= M.g[1 - k]) return 0;
  const x = s * w * (M.half > 1 ? 1 : 0.5);
  M.add[M.half > 1 ? 1 : 0] += x * 0.5;
  if (rnd(M) < 0.006 * w) {
    const p = k * 11 + 1 + Math.floor(rnd(M) * 10);
    if (M.on[p]) card(M, p, false);
  }
  return x;
}
/* it's been headed out, and they all come out after it with one arm up */
function pushOut(M, f = 0.62) {
  for (let i = 0; i < 22; i++) {
    if (!M.on[i] || i === M.h || i % 11 === 0) continue;
    const s = i < 11 ? 0 : 1;
    spot(M, i, s, s === M.k);
    M.px[i] += (tX - M.px[i]) * f;
    M.py[i] += (tY - M.py[i]) * f;
  }
}
/* everybody finds his man and stands between him and the goal */
function goalside(M, k, skip, bx, by) {
  const o = (1 - k) * 11,
    busy = new Set();
  for (let i = k * 11 + 1; i < k * 11 + 11; i++) {
    if (!M.on[i] || skip.includes(i) || (k ? PL - M.px[i] : M.px[i]) < 84) continue;
    let w = -1,
      wd = 1e9;
    for (let j = o + 1; j < o + 11; j++) {
      if (!M.on[j] || busy.has(j) || (k ? PL - M.px[j] : M.px[j]) < 82 || hyp(M.px[j] - bx, M.py[j] - by) < 7) continue;
      const d = (M.px[j] - M.px[i]) ** 2 + (M.py[j] - M.py[i]) ** 2;
      if (d < wd) {
        wd = d;
        w = j;
      }
    }
    if (w < 0) return;
    busy.add(w);
    M.px[w] = M.px[i] + (k ? -1 : 1) * (0.7 + rnd(M) * 0.9);
    M.py[w] = M.py[i] + (34 - M.py[i]) * 0.08 + (rnd(M) - 0.5) * 1.6;
  }
}
/* everybody in the box, or on their way out of it */
function crowd(M, k, p) {
  const S = M.sp[k],
    D = M.sp[1 - k],
    ns = M.by < 34 ? -1 : 1;
  let up = 0;
  for (const s of [k, 1 - k])
    for (let i = 1; i < 11; i++) {
      const q = s * 11 + i;
      if (!M.on[q] || q === p) continue;
      const far = ((i * 7919) % 100) / 100,
        wide = ((i * 5407) % 100) / 100;
      let stay = s === k ? M.sh[q * 4] < 0.2 && M.sk[q * NA + air] < 0.1 && i < 5 : false,
        x0,
        y0 = 34 + (wide - 0.5) * 15;
      if (s === k) {
        if (i === S.near || i === S.far || i === S.keep) stay = false;
        x0 = stay ? 58 : i === S.edge ? 85 : 105 - 3.5 - far * 9.5 - 0.8;
        if (i === S.near) {
          x0 = 100.4;
          y0 = 34 + ns * 4.6;
        } else if (i === S.far) {
          x0 = 98.6;
          y0 = 34 - ns * 6;
        } else if (i === S.keep) {
          x0 = 102.6;
          y0 = 34;
        } else if (i === S.edge) y0 = 34 + ns * 6;
      } else {
        /* the ones furthest forward are the ones who stay there */
        if (M.sh[q * 4] > 0.6 && up < D.du) {
          stay = true;
          up++;
        }
        x0 = stay ? 62 - up * 3 : 105 - 3.5 - far * 9.5;
        if (stay) y0 = 34 + (up === 1 ? 6 : up === 2 ? -10 : 18);
      }
      M.px[q] = k ? PL - x0 : x0;
      M.py[q] = y0;
    }
  goalside(M, k, [p], M.bx, M.by);
  M.px[k * 11] = k ? 88 : 17;
  M.px[(1 - k) * 11] = k ? 1.2 : 103.8;
  M.py[(1 - k) * 11] = 34;
}
/* set: 0 open play, 1 a corner or a free kick, 2 a long throw. to: where he's aiming, as above */
function delivery(M, p, q, set, to = 0) {
  // a ball swung into the box
  const k = M.k,
    o = 1 - k,
    S = M.sp[k],
    D = M.sp[o],
    aim = to === 1 ? S.near : to === 2 ? S.far : to === 3 ? S.keep : -1;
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
          ? M.sk[i * NA + air] * K.ca + gauss(M) * 0.9 + (aim > 0 && i === k * 11 + aim ? 1.5 : 0)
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
      /* everybody in the middle, so nobody's near the man crossing it */
      (set ? 0 : 0.09 * M.tac[o].cmp) -
      /* a short corner gives everybody in the box time to find somebody */
      (M.t - (M.short ?? -99) < 9 ? 0.62 : 0) +
      (set ? K.hz : 0) +
      0.42 * M.sk[p * NA + cro] +
      0.3 * (M.sk[a * NA + mov] - M.sk[d * NA + pos]) -
      (to === 3 ? 0.5 : 0.22) * M.sk[gk * NA + cla] +
      (q - 1) * 1.2 +
      (set
        ? /* near post is easy to find, far post is hard to find, and he'll have practised one of them */
          (to === 1 ? 0 : to === 2 ? -0.12 : to === 3 ? -0.62 : 0) +
          (aim > 0 && a === k * 11 + aim ? 0.08 : 0) +
          2 * (S.sa - D.sd) +
          0.075 * D.dp +
          0.075 * (D.du - 1) -
          (D.dm === 2 ? (to === 1 || to === 3 ? 0.14 : -0.1) : 0)
        : 0);
  if (rnd(M) < sig(z)) {
    /* man for man it's his head against yours. In zones he's got a run-up, and there are more of you */
    const dm = set ? D.dm : 0,
      win = sig(
        0.05 +
          (to === 2 && set ? 0.12 : 0) +
          (set ? 0.8 * (S.sa - D.sd) : 0) +
          (dm === 1 ? 1 : dm === 2 ? 0.6 : 0.85) * (M.sk[a * NA + air] - M.sk[d * NA + air]) +
          0.15 * (M.sk[a * NA + str] - M.sk[d * NA + str])
      );
    M.ps[p * NS + ST.ok]++;
    M.ts[k * NT + TS.ok]++;
    if (rnd(M) < win + 0.12) {
      M.ps[a * NS + ST.air]++;
      M.ps[d * NS + ST.airl]++;
      /* right on top of the goalkeeper there's nowhere to swing your head */
      const x = clamp(X, 90, set && to === 3 ? 97.5 : 101),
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
      shoot(M, a, x, y, { head: rnd(M) < 0.78, by: p, d, set, post: set ? D.dp : 0 });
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
  } else if (set && rnd(M) < 0.07 * D.du) {
    /* cleared, and there's somebody up there who's been waiting for it */
    let w = -1;
    for (let i = o * 11 + 1; i < o * 11 + 11; i++) if (M.on[i] && (w < 0 || (k ? M.px[i] > M.px[w] : M.px[i] < M.px[w]))) w = i;
    log(M, EV.CLEAR, d, p);
    give(M, w, M.px[w], M.py[w]);
    M.turn = M.t;
    frame(M, EV.CLEAR, dt, d, w);
  } else {
    const x = k ? 22 + rnd(M) * 16 : 83 - rnd(M) * 16,
      y = 12 + rnd(M) * 44,
      w = rnd(M) < 0.56 ? nearest(M, o, x, y) : nearest(M, k, x, y);
    log(M, EV.CLEAR, d, p);
    give(M, w, x, y);
    if (set) pushOut(M);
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
    /* a high line's only as safe as the people chasing the ball in front of it. Nobody can pick a pass with somebody standing on his foot */
    const q = M.tac[o];
    x *= (1 + K.dq * q.line * (q.line > 0 ? 1 - K.lp * q.press : 1)) * (1 + (q.ment > 0 ? K.mu : K.md) * q.ment);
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
    x *= Math.pow(0.8, Math.min(bl, 4)) * (1 - 0.07 * (c.post || 0));
    if (hyp(PL - X, Y - 34) > 25 && M.sw[o] > 0) x *= 1 + 0.6 * M.sw[o];
    c.bl = bl;
    let lg = 0;
    for (let i = o * 11 + 1; i < o * 11 + 11; i++) lg += M.fit[i];
    x *= 1 + K.lt * (0.72 - lg / 1000);
    x *= 1 + K.sr * stretch(M);
  }
  const xg = clamp(c.pen ? x : x * K.xs, 0.008, 0.93);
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
  /* what it was worth, for the average man who takes shots, in this league: that's the only figure anybody is ever shown. Whole hundredths, so that a
     list of chances, a player's row, the line on the graph and the total at the top all add up to the same thing */
  const worth = Math.max(0.01, Math.round((c.pen ? xg : sig(Math.log(xg / (1 - xg)) + K.lb + M.lb)) * 100) / 100);
  M.ps[p * NS + ST.shot]++;
  M.ps[p * NS + ST.xg] += worth;
  M.ts[k * NT + TS.shot]++;
  M.ts[k * NT + TS.xg] += worth;
  M.xgl.push([M.t, k, worth, p]);
  if (c.by >= 0 || (M.last >= 0 && M.last !== p)) M.ps[(c.by ?? M.last) * NS + ST.key]++;
  const skill = c.head
      ? 0.5 * M.sk[b + fin] + 0.5 * M.sk[b + air]
      : long || c.fk
        ? 0.7 * M.sk[b + lng] + 0.3 * M.sk[b + fin]
        : 0.75 * M.sk[b + fin] + 0.25 * M.sk[b + ner],
    lo = Math.log(xg / (1 - xg)) + K.fin * 1.3 * skill - K.fin * 1.3 * M.sk[gk * NA + sav] + K.lb + M.lb,
    pg = sig(lo),
    r = rnd(M);
  M.pgl?.push([k, pg]);
  M.bx = k ? PL - X : X;
  M.by = k ? PW - Y : Y;
  const inf = { xg: worth, X, Y, ...c };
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
    pb = c.pen || c.head ? 0 : clamp(K.bk + 0.07 * (c.bl || 0), 0.1, 0.5),
    sot = (0.29 + 0.08 * skill) * (pb ? 0.9 / (1 - K.bk) : 1);
  let e;
  if (rr < pb) e = EV.BLOCK;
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
  if (e === EV.WIDE && q < K.cw && !c.pen) {
    /* off somebody's shin */
    restart(M, EV.CORNER, k, 0, inf.yy < 34 ? 10 : 58);
  } else if (e === EV.WIDE) {
    move(M, 6);
    restart(M, EV.GK, o);
  } else if ((e === EV.SAVE && q < 0.52) || (e === EV.POST && q < 0.3)) {
    give(M, gk, k ? 4 : 101, clamp(inf.yy, 30, 38));
    move(M, 4);
    pass_time(M, 5);
    frame(M, EV.WON, 4);
  } else if (q < (e === EV.BLOCK ? K.cb : 0.86) && !c.pen) {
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
  if (rnd(M) < (0.168 + (X > 75 ? 0.05 : 0) + 0.02 * M.tac[1 - k].press) * (M.yel[d] ? 0.2 : 1) * M.hot[d])
    card(M, d, rnd(M) < 0.022);
  if (rnd(M) < 0.007 * M.frag[a]) hurt(M, a);
  if (box) {
    log(M, EV.PEN, a, d);
    const p = fitFor(M, k, M.sp[k].pt) ? k * 11 + M.sp[k].pt : best(M, k, i => M.sk[i * NA + fin] * 0.7 + M.sk[i * NA + ner]);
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
/* the plan you left in the drawer: for when you're in front, for when you're behind, and for when there are ten of you */
function drawer(M) {
  if (M.t < (M.dt || 0)) return;
  M.dt = M.t + 45;
  for (let k = 0; k < 2; k++) {
    const d = M.dr[k];
    if (!d) continue;
    let n = 0;
    for (let i = 0; i < 11; i++) n += M.on[k * 11 + i];
    const w =
      n < 11 && d.ten
        ? 'ten'
        : M.half > 1 && M.t > d.at
          ? M.g[k] > M.g[1 - k]
            ? 'lead'
            : M.g[k] < M.g[1 - k]
              ? 'trail'
              : 'level'
          : '';
    if (!w || w === M.was[k]) continue;
    const T = w === 'level' ? (M.was[k] ? d.base : null) : d[w];
    if (T) {
      setSide(M, k, T);
      tire(M);
    }
    if (T || M.was[k]) M.was[k] = w;
  }
}
export function step(M) {
  if (M.over || endCheck(M)) return;
  if (M.ex && M.t > M.ex.t) hush(M);
  if (!M.live && (M.dr[0] || M.dr[1])) drawer(M);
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
  const ep = eager(M, o),
    be = M.be,
    hb = h * NB,
    pr = clamp((3.6 - nd) / 3.6, 0, 1) * (1 + 0.12 * ep),
    /* won it a moment ago */
    brk = T.ctr && M.t - M.turn < 9 && X > 18 ? T.ctr : 0;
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
  if (
    ni >= 0 &&
    nd < 2.6 &&
    !isG &&
    rnd(M) < 0.225 + K.pr * ep + 0.03 * sk[ni * NA + wrk] + 0.045 * be[ni * NB + TCK] + 0.02 * be[ni * NB + PRS]
  ) {
    const w = sig(
        -0.18 + 0.62 * (0.75 * sk[ni * NA + tkl] + 0.25 * sk[ni * NA + str]) - 0.62 * (0.72 * sk[b + tch] + 0.28 * sk[b + str])
      ),
      r = rnd(M);
    if (
      r <
      (K.fl + 0.025 * ep - 0.02 * sk[ni * NA + tkl] + 0.034 * be[ni * NB + TCK]) * (X > 87 ? K.wv : 1) * (M.yel[ni] ? 0.6 : 1)
    ) {
      pass_time(M, 1.2);
      foul(M, ni, h, M.bx, M.by);
      return;
    }
    if (rnd(M) < w) {
      M.ps[ni * NS + ST.won]++;
      M.ps[ni * NS + ST.tkl]++;
      M.ps[h * NS + ST.lost]++;
      M.ts[k * NT + TS.time] += 0;
      log(M, EV.LOST, h, ni, 1);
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
    risk = (1 - K.risk * T.ment + K.rq * cq) * (1 - 0.26 * be[hb + RSK]) * (1 - 0.14 * brk),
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
    x *= 1 + K.sr * stretch(M);
    if (dg > 19) x *= 1 + 0.16 * sk[b + lng];
    else x *= 1 + 0.06 * sk[b + fin];
    cons(
      x * (dg > 18 ? 0.8 : 1) +
        (dg > 18 ? K.fo + K.shot * T.ment : K.sn) +
        K.sq * Math.max(0, cq) +
        (dg > 18 ? 0.0036 : 0.006) * be[hb + SHT],
      4,
      -1,
      0,
      0,
      x
    );
  }
  // find a man
  const line = fx(lastLine(M, o)),
    slow = 1 + 0.1 * T.tempo + 0.06 * brk;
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
      K.tp * Math.abs(T.tempo) * (1 - 2.4 * sk[b + pas]) +
      K.ds * Math.max(0, -T.direct) +
      K.wz * T.width +
      K.cl * cq * (X > 70 ? K.cz : 1) -
      K.nw * M.na[k] * (X > 52 ? 1 : 0.4),
    fw = 0.00016 * Math.max(0.1, 1 + 0.5 * T.direct + K.fm * T.ment + 0.5 * be[hb + RSK] + K.bf_ * brk),
    /* which way they've been told to take it */
    zb = T.bld && X < 70 ? T.bld : 0;
  for (let j = k * 11; j < k * 11 + 11; j++) {
    if (j === h || on[j] === 0) continue;
    let x = k ? PL - px[j] : px[j],
      y = k ? PW - py[j] : py[j];
    const dx = x - X,
      dy = y - Y,
      d2 = dx * dx + dy * dy;
    if (d2 < 16 || d2 > 2700 || dx < -34) continue;
    const d = Math.sqrt(d2),
      f = M.fe[j],
      wy_ = M.we[j];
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
      (d > 20
        ? (D.cmp && Math.abs(y - 34) > 17 ? 0.17 * D.cmp : 0) +
          0.16 * sk[b + vis] +
          K.lg * Math.max(0, T.direct) +
          K.po * Math.max(0, ep) +
          (be[j * NB + TGT] ? be[j * NB + TGT] * (0.34 + 0.24 * sk[j * NA + str] + 0.2 * sk[j * NA + air]) : 0)
        : 0) -
      (d > 11 ? 0.058 * (d - 11) : 0) +
      (deep ? 0.4 : 0.26) * (op - 3) +
      (deep ? 0.6 : 0.44) * (ln - 1.6 + (d > 24 ? 0.55 : 0)) -
      (deep && y > 14 && y < 54 ? 0.86 : x > 72 ? 0.2 : 0) +
      0.14 * sk[j * NA + tch] -
      (dx > 12 ? 0.28 : 0) +
      /* told to try things, and good enough to */
      (dx > 6 ? 0.2 * be[hb + RSK] * sk[b + vis] : 0);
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
    /* give it to him. He knows what to do with it */
    else {
      u += 0.0014 * be[j * NB + MAG];
      if (zb) {
        const wy0 = Math.abs(y - 34);
        if (zb === 1 ? wy0 < 14 : zb === 2 ? wy0 > 18 : zb === 3 ? y < 23 : y > 45) u += 0.0021;
      }
    }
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
            D.line * (D.line > 0 ? 1 - K.lp * D.press : 1) * (K.tl + 0.22 * (sk[j * NA + pac] - sk[q * NA + pac])) +
            K.tm * D.ment -
            /* they've all gone home, so there's no behind to put it in */
            (D.cps < 0 && M.t - M.turn < 10 ? 0.9 : 0) +
            K.prT * Math.max(0, ep) * (X < 62 ? 1 : 0.3) +
            K.hi * Math.max(0, 80 - line) +
            0.42 * sk[b + vis] +
            0.1 * be[j * NB + FWD] * (1 + 0.5 * sk[j * NA + mov]) -
            0.38 * M.cv[o] -
            0.3 * M.sw[o] * (line < 66 ? 1 : 0.3) -
            (D.off ? 0.6 + 0.9 * M.od[o] : 0) +
            0.18 * sk[b + pas] +
            0.46 * (sk[j * NA + pac] - sk[q * NA + pac]) +
            0.24 * (sk[j * NA + mov] - sk[q * NA + pos]) +
            /* get too close to a man and he only has to turn once */
            0.2 * be[q * NB + MRK] -
            0.85 * pr -
            0.018 * Math.max(0, d - 18) +
            (f >= 0.86 && wy_ < 0.45 ? -K.at * M.nst[k] : wy_ > 0.45 ? K.lw : K.am) * 0.5
        );
      cons(
        pt * (threat(rx, ry) + 0.04) -
          (1 - pt) * 0.006 * risk +
          0.0012 * T.direct +
          0.0011 * be[hb + RSK] +
          0.0012 * be[j * NB + FWD] +
          K.bt * brk,
        10,
        j,
        rx,
        ry,
        pt
      );
    }
  }
  // go yourself
  {
    const cut = be[hb + CUT],
      run_ = be[hb + DRB],
      wing = M.fe[h] > 0.5 && M.we[h] > 0.45;
    let gx = X + (wing && X > 74 ? 5 : 7),
      gy =
        Y +
        (34 - Y) * (X > 74 ? (wing ? clamp(K.ci + 0.3 * cut, 0.12, 0.92) : 0.25) : 0.06 + 0.09 * Math.max(0, cut)) +
        gauss(M) * 2.5,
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
        cons(q * (threat(X + m, gy) + keep) - 0.003 + (X > 40 ? 0.0008 : 0) + 0.0012 * run_ + 0.0012 * brk, 2, -1, X + m, gy, q);
      } else {
        const q = sig(
          0.2 +
            0.55 * (sk[b + tch] * 0.7 + sk[b + pac] * 0.3) -
            0.55 * (sk[fi * NA + tkl] * 0.55 + sk[fi * NA + pos] * 0.2 + sk[fi * NA + pac] * 0.25) +
            0.13 * be[fi * NB + MRK]
        );
        cons(
          q * (threat(gx, gy) + keep + 0.013) - (1 - q) * risk * (threat(PL - X, PW - Y) + 0.009) + 0.0045 * run_,
          3,
          fi,
          gx,
          gy,
          q
        );
      }
    }
  }
  // swing it in
  if (X > 74 && Math.abs(Y - 34) > 13.5) {
    let n = 0;
    for (let i = k * 11 + 1; i < k * 11 + 11; i++) if (M.on[i] && i !== h && fx(M.px[i]) > 86 && Math.abs(M.py[i] - 34) < 14) n++;
    if (n)
      cons(
        0.021 + 0.01 * Math.min(n, 3) + 0.008 * sk[b + cro] + K.wc * T.width - 0.01 * pr + 0.011 * be[hb + CRS],
        9,
        -1,
        0,
        0,
        0.3
      );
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
      big = best(M, k, i => be[i * NB + TGT] * 9 + (i === h ? -99 : 0)),
      tg_ = be[big * NB + TGT] > 0.4,
      w =
        rnd(M) < (tg_ ? 0.4 + 0.1 * (1 + M.sk[big * NA + air]) : 0.4)
          ? tg_
            ? big
            : nearest(M, k, fx(x), fy(y))
          : nearest(M, o, fx(x), fy(y));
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
      log(M, EV.LOST, h, who, 1);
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
    M.bk = ax < X - 3 ? 1 : 0;
    M.loose = P < 0.7 ? 1 : 0;
    give(M, who, wx, wy);
    if (act === 10) {
      M.ps[h * NS + ST.key] += 0.3;
      const q = nearest(M, o, wx, wy);
      M.ps[q * NS + ST.beaten]++;
      log(M, EV.THRU, h, who);
      if (ax > 80 && rnd(M) < (D.off ? 0.8 : 0.62)) M.oneon = who;
    }
    move(M, dt);
    M.px[who] = wx;
    M.py[who] = wy;
    pass_time(M, dt);
    frame(M, act === 10 ? EV.THRU : EV.PASS, dt, h, who);
  } else {
    /* a flag. The whole back line has its arm up already */
    if ((act === 10 && rnd(M) < K.of) || (act !== 10 && ax > line - 1.5 && ax > 60 && rnd(M) < K.og * (D.off ? 1.5 : 1))) {
      log(M, EV.OFF, who, h);
      move(M, 1.6);
      pass_time(M, 1.6);
      M.bx = fx(clamp(ax - 6, 30, 98));
      M.by = fy(clamp(ay, 4, 64));
      restart(M, EV.FK, o, M.bx, M.by);
      return;
    }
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
/* how many a side scores from these shots: the chance of none, one, two... */
const DA = new Float64Array(16),
  DB = new Float64Array(16);
function tot(D, l, k) {
  D.fill(0);
  D[0] = 1;
  for (const x of l) if (x[0] === k) for (let i = 15; i >= 0; i--) D[i] = D[i] * (1 - x[1]) + (i ? D[i - 1] * x[1] : 0);
}
/* the rest of this match, played n times from where it stands now. A shot is counted for what it was worth and not for whether it
   went in, which says the same thing on average and wobbles far less: a fifth of the matches for the same certainty.
   pt, wp and dp hold one answer for each match (points, chance of a win, chance of a draw), so two runs can be compared pair by pair */
export function study(M, n, seed, k = 0) {
  const o = 1 - k,
    r = {
      n,
      w: 0,
      d: 0,
      l: 0,
      gf: 0,
      ga: 0,
      pt: new Float32Array(n),
      wp: new Float32Array(n),
      dp: new Float32Array(n),
      sc: new Float32Array(22),
      as: new Float32Array(22),
      xf: 0,
      xa: 0,
      sf: 0,
      sa: 0,
      lf: 0,
      mf: 0,
      rf: 0,
      la: 0,
      ma: 0,
      ra: 0,
      late: 0,
      pos: 0,
      set: 0,
      seta: 0,
      sco: new Float32Array(49),
      bt: new Float32Array(22),
      leg: new Float32Array(22)
    },
    g0 = [M.g[k], M.g[o]],
    t0 = Float32Array.from(M.ts),
    p0 = Float32Array.from(M.ps);
  for (let i = 0; i < n; i++) {
    const c = clone(M);
    c.s = (seed + i * 7919) | 0;
    c.quiet = 1;
    c.pgl = [];
    finish(c);
    tot(DA, c.pgl, k);
    tot(DB, c.pgl, o);
    let w = 0,
      d = 0;
    for (let a = 0; a < 16; a++)
      if (DA[a] > 1e-9)
        for (let b = 0; b < 16; b++) {
          const q = DA[a] * DB[b],
            x = g0[0] + a,
            y = g0[1] + b;
          if (x > y) w += q;
          else if (x === y) d += q;
          r.sco[Math.min(6, x) * 7 + Math.min(6, y)] += q;
        }
    r.w += w;
    r.d += d;
    r.l += 1 - w - d;
    r.wp[i] = w;
    r.dp[i] = d;
    r.pt[i] = 3 * w + d;
    for (let p = 0; p < 22; p++) {
      const b = p * NS;
      r.sc[p] += c.ps[b + ST.goal] - p0[b + ST.goal];
      r.as[p] += c.ps[b + ST.asst] - p0[b + ST.asst];
      r.bt[p] += c.ps[b + ST.beaten] - p0[b + ST.beaten] + (c.ps[b + ST.lost] - p0[b + ST.lost]) * 0.3;
      r.leg[p] += c.fit[p];
    }
    const T = (s, q) => c.ts[s * NT + q] - t0[s * NT + q];
    r.gf += T(k, 2) * 0 + c.pgl.reduce((s, x) => s + (x[0] === k ? x[1] : 0), 0);
    r.ga += c.pgl.reduce((s, x) => s + (x[0] === o ? x[1] : 0), 0);
    r.xf += T(k, 2);
    r.xa += T(o, 2);
    r.sf += T(k, 0);
    r.sa += T(o, 0);
    r.lf += T(k, 9);
    r.mf += T(k, 10);
    r.rf += T(k, 11);
    r.la += T(o, 9);
    r.ma += T(o, 10);
    r.ra += T(o, 11);
    r.pos += T(k, 7) / (T(k, 7) + T(o, 7) || 1);
    for (const e of c.ev) if (e[1] === EV.GOAL && (e[2] < 11 ? 0 : 1) === o && e[0] > 4500 && c.half === 2) r.late++;
  }
  return r;
}
/* what's different this time: a new side, one new man, or a bit of belief */
export function apply(M, a) {
  for (const x of a || []) {
    if (x.side) setSide(M, x.k, x.side, x.only);
    if (x.on) putOn(M, x.on.p, x.on.at, x.on.fit);
    if (x.boost) {
      M.boost[x.k] += x.boost;
      tire(M);
    }
  }
  return M;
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
