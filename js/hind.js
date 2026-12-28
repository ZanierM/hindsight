// Nish and his laptops. Before a match he plays it hundreds of times; afterwards he plays it again without your bright ideas.
import { S, C, R, hash, clamp, last, suits, POS, name } from './core.js';
import * as V from './live.js';
import { SHAPES, STY } from './squad.js';
import { clone, many, study, putOn, setSide, tire, AT } from './match.js';
let pool = null,
  n = 0,
  dead = false;
const q = new Map(),
  SIZE = clamp((globalThis.navigator?.hardwareConcurrency || 2) - 1, 1, 4);
/* one laptop for each spare core */
function boot() {
  if (pool || dead) return pool;
  try {
    pool = Array.from({ length: SIZE }, () => {
      const w = new Worker(new URL('./sim.worker.js', import.meta.url), { type: 'module' });
      w.onmessage = e => {
        const p = q.get(e.data.id);
        q.delete(e.data.id);
        if (!p) return;
        e.data.err ? p[1](new Error(e.data.err)) : p[0](e.data.r);
      };
      w.onerror = () => {
        dead = true;
        for (const x of pool || []) x.terminate();
        pool = null;
        for (const [, p] of q) p[1](new Error('worker'));
        q.clear();
      };
      return w;
    });
  } catch {
    dead = true;
    pool = null;
  }
  return pool;
}
const plus = (a, b) =>
  typeof a === 'number'
    ? a + b
    : Array.isArray(a)
      ? a.map((x, i) => plus(x, b[i]))
      : ArrayBuffer.isView(a)
        ? a.map((x, i) => x + b[i])
        : Object.fromEntries(
            [...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [
              k,
              a[k] == null ? b[k] : b[k] == null ? a[k] : plus(a[k], b[k])
            ])
          );
const slim = M => {
  const c = clone(M);
  c.dbg = null;
  return c;
};
const applyAlt = (M, a) => {
  for (const x of a || []) {
    if (x.side) setSide(M, x.k, x.side);
    if (x.on) putOn(M, x.on.p, x.on.at, x.on.fit);
    if (x.boost) {
      M.boost[x.k] += x.boost;
      tire(M);
    }
  }
  return M;
};
async function local(d) {
  await new Promise(r => setTimeout(r, 0));
  const c = Math.min(d.n, 60);
  if (d.job === 'study') return study(d.M, c, d.seed, d.k);
  if (d.job === 'alts') return d.alts.map(a => many(applyAlt(clone(d.M), a), c, d.seed));
  const o = [];
  for (const [a, b] of d.pairs) {
    o.push([many(a, c, d.seed), many(b, c, d.seed)]);
    await new Promise(r => setTimeout(r, 0));
  }
  return o;
}
const one = (x, d) =>
  new Promise((y, z) => {
    const id = ++n;
    q.set(id, [y, z]);
    x.postMessage({ id, ...d });
    setTimeout(() => {
      if (q.has(id)) {
        q.delete(id);
        z(new Error('slow'));
      }
    }, 60000);
  });
/* the matches are dealt out between the laptops; the seeds make the answer the same however many there are */
const call = d => {
  const P = boot();
  if (!P) return local(d);
  const k = Math.min(P.length, Math.max(1, Math.floor(d.n / 16))),
    sz = Math.ceil(d.n / k),
    jobs = [];
  for (let i = 0; i < k; i++) {
    const at = i * sz,
      m = Math.min(sz, d.n - at);
    if (m > 0) jobs.push(one(P[i], { ...d, n: m, seed: d.seed + at * 7919 }));
  }
  return Promise.all(jobs)
    .then(r => r.reduce(plus))
    .catch(e => {
      if (dead) return local(d);
      throw e;
    });
};
/* how blurred his view of the other lot is. More laptops, less blur. */
export const blur = () => Math.max(1.2, 4.4 - (S.G.nish || 0) * 1.1);
function ready(fx) {
  const G = S.G,
    keep = G.seed;
  const v = V.make(fx.id, fx.k, G.xi, { ...G.tac }, G.sub, 12345),
    M = v.M,
    op = 1 - v.me;
  M.fr = null;
  const b = blur();
  for (let i = 0; i < 11; i++) {
    const s = (hash(fx.k * 31 + i, G.day) - 0.5) * 2 * b;
    for (let a = 0; a < 18; a++) M.base[(op * 11 + i) * 18 + a] += s;
  }
  tire(M);
  G.seed = keep;
  const r = { v, M: slim(M), me: v.me };
  V.drop();
  return r;
}
export async function rehearse(fx, N = 260) {
  const { v, M, me } = ready(fx),
    r = await call({ job: 'study', M, n: N, seed: fx.k * 7 + 11, k: me });
  const xs = [...Array(22).keys()].map(p => ({
    p,
    i: v.xi[p < 11 ? 0 : 1][p % 11],
    mine: (p < 11 ? 0 : 1) === me,
    sc: r.sc[p] / N,
    bt: r.bt[p] / N
  }));
  const sco = Object.entries(r.sco).sort((a, b) => b[1] - a[1])[0];
  return {
    w: r.w / N,
    d: r.d / N,
    l: r.l / N,
    gf: r.gf / N,
    ga: r.ga / N,
    top: sco[0],
    topn: sco[1] / N,
    danger: xs.filter(x => !x.mine).sort((a, b) => b.sc - a.sc)[0],
    ours: xs.filter(x => x.mine).sort((a, b) => b.sc - a.sc)[0],
    weak: xs.filter(x => x.mine && x.p % 11).sort((a, b) => b.bt - a.bt)[0],
    la: r.la / (r.la + r.ma + r.ra || 1),
    ma: r.ma / (r.la + r.ma + r.ra || 1),
    ra: r.ra / (r.la + r.ma + r.ra || 1),
    pos: r.pos / N,
    late: r.late / N,
    n: N,
    me
  };
}
/* what if we...? */
export async function whatIf(fx, alt, N = 220) {
  const G = S.G,
    { v, M, me } = ready(fx);
  const t = { ...G.tac, ...(alt.t || {}) };
  let xi = [...G.xi];
  if (alt.swap) {
    const [a, b] = alt.swap;
    xi = xi.map(i => (i === a ? b : i));
  }
  const side = V.sideOf(alt.xi || xi, t, v.ease[me]);
  const r = await call({ job: 'alts', M, n: N, seed: 4242, alts: [[], [{ k: me, side }]] });
  const pt = x => {
    const wn = me ? x.l : x.w,
      ls = me ? x.w : x.l;
    return { w: wn / x.n, d: x.d / x.n, l: ls / x.n, p: (3 * wn + x.d) / x.n };
  };
  return [pt(r[0]), pt(r[1])];
}
/* afterwards: every decision, with and without */
export async function look(marks, snaps, me, cup) {
  const pt = x => {
      const wn = me ? x.l : x.w;
      return cup ? ((wn + x.d * 0.5) / x.n) * 3 : (3 * wn + x.d) / x.n;
    },
    /* how much a match's points jump about, so we know what's a difference and what's a wobble */
    vr = x => {
      const wn = (me ? x.l : x.w) / x.n,
        d = x.d / x.n,
        q = cup ? 1.5 : 1,
        m = 3 * wn + q * d;
      return 9 * wn + q * q * d - m * m;
    };
  const pairs = marks.map(m => [slim(m.a), slim(m.b)]),
    out = [];
  if (pairs.length) {
    for (let k = 0; k < pairs.length; k++) {
      const left = clamp((5700 - marks[k].t) / 5700, 0.08, 1),
        N = Math.round(Math.min(700, 320 / left) * Math.min(1, 5 / pairs.length));
      const [[a, b]] = await call({ job: 'pairs', pairs: [pairs[k]], n: N, seed: 99 + k * 17 });
      const e = pt(b) - pt(a),
        /* a small answer from a wobbly sum is mostly wobble, so it's marked down */
        se = Math.sqrt((vr(a) + vr(b)) / a.n) || 0.001,
        sure = Math.abs(e) > se * 1.25,
        d = e * ((e * e) / (e * e + se * se)),
        wa = (me ? a.l : a.w) / a.n,
        wb = (me ? b.l : b.w) / b.n;
      out.push({ k, d, sure, wa, wb, what: marks[k].what, t: marks[k].t, half: marks[k].half, g: marks[k].g });
    }
  }
  const line = [];
  for (const s of snaps) {
    const r = await call({ job: 'alts', M: slim(s.M), n: 56, seed: 5, alts: [[]] });
    const x = r[0];
    line.push([s.t, (me ? x.l : x.w) / x.n, x.d / x.n]);
  }
  return { out, line };
}
/* the man he'd have started instead */
export async function regret(M0, me, xi, sub, sh, bad, ease = 0) {
  const G = S.G,
    sl = SHAPES[sh].s,
    j = xi.indexOf(bad);
  if (j < 1) return null;
  const c = sub
    .filter(i => G.P.p1[i] && i !== bad)
    .map(i => [i, (G.P.ab[i] / 10) * suits(i, sl[j].p)])
    .sort((a, b) => b[1] - a[1])[0];
  if (!c || c[1] < (G.P.ab[bad] / 10) * suits(bad, sl[j].p) - 7) return null;
  const at = V.sideOf([c[0]].concat(Array(10).fill(-1)), { ...STY, sh }).at[0];
  const x = V.sideOf(
    xi.map((i, k) => (k === j ? c[0] : i)),
    { ...STY, sh },
    ease
  ).at[j];
  const r = await call({
    job: 'alts',
    M: slim(M0),
    n: 240,
    seed: 77,
    alts: [[], [{ on: { p: me * 11 + j, at: x, fit: G.P.fit[c[0]] } }]]
  });
  const f = y => (me ? y.l : y.w) / y.n;
  return { bad, inn: c[0], a: f(r[0]), b: f(r[1]) };
}
