// Nish and his laptops. Before a match he plays it hundreds of times; afterwards he plays it again without your bright ideas.
import { S, hash, clamp, suits, last } from './core.js';
import * as V from './live.js';
import { SHAPES, STY, pickXI, bestShape, eff } from './squad.js';
import { clone, study, putOn, setSide, tire, apply } from './match.js';
import { lift, grasp, instead as untaught, job, asked } from './drill.js';
import { ROLES, ASKS, roleOf, plain, suitsRole } from './roles.js';

// ---------- the laptops. Every job is cut into small piles, so there's always a true number to put on the screen
const PILE = 20;
let pool = null,
  dead = false,
  id = 0;
const line = [],
  out = new Map(),
  SIZE = clamp((globalThis.navigator?.hardwareConcurrency || 2) - 1, 1, 4);
/* one for each spare core */
function boot() {
  if (pool || dead) return pool;
  try {
    pool = Array.from({ length: SIZE }, () => {
      const x = { w: new Worker(new URL('./sim.worker.js', import.meta.url), { type: 'module' }), n: 0 };
      x.w.onmessage = e => settle(e.data.id, e.data.err ? new Error(e.data.err) : null, e.data.r);
      x.w.onerror = unplug;
      return x;
    });
  } catch {
    unplug();
  }
  return pool;
}
/* no laptops allowed here: whatever was on them goes back on the pile and gets done by hand */
function unplug() {
  dead = true;
  for (const x of pool || []) x.w.terminate();
  pool = null;
  for (const j of out.values()) {
    clearTimeout(j.t);
    line.unshift(j);
  }
  out.clear();
  pump();
}
/* a phone that's been in a pocket for ten minutes thinks everything's late. Give it another go before giving up on the laptops, and then do
   it by hand: nobody's match report should go in the bin for that */
function wait(j) {
  j.t = setTimeout(() => {
    if (!out.has(j.id)) return;
    j.late = (j.late || 0) + 1;
    j.late < 4 ? wait(j) : unplug();
  }, 60000);
}
function settle(i, err, r) {
  const j = out.get(i);
  if (!j) return;
  out.delete(i);
  clearTimeout(j.t);
  j.x.n--;
  err ? j.z(err) : j.y(r);
  pump();
}
let hand = 0;
function pump() {
  if (dead) {
    if (hand || !line.length) return;
    hand = 1;
    setTimeout(() => {
      hand = 0;
      const j = line.shift();
      if (!j) return;
      try {
        j.y(study(j.d.alt ? apply(clone(j.d.M), j.d.alt) : j.d.M, j.d.n, j.d.seed, j.d.k));
      } catch (e) {
        j.z(e);
      }
      pump();
    }, 0);
    return;
  }
  for (const x of pool || [])
    while (x.n < 2 && line.length) {
      const j = line.shift();
      j.x = x;
      x.n++;
      out.set(j.id, j);
      wait(j);
      x.w.postMessage({ id: j.id, ...j.d });
    }
}
/* the match report can wait while you're asking him something about the next one */
const send = d =>
  new Promise((y, z) => {
    const j = { id: ++id, d: { ...d, tg: undefined }, tg: d.tg, y, z };
    d.tg ? line.push(j) : line.unshift(j);
    pump();
  });
/* put it down. Anything on that pile goes in the bin, and whatever's already on a laptop finishes and is ignored */
export function halt(tg) {
  for (let k = line.length - 1; k >= 0; k--) if (line[k].tg === tg) line.splice(k, 1)[0].z(new Error('stopped'));
}
const LISTS = new Set(['pt', 'wp', 'dp']);
function join(l) {
  const r = { ...l[0] };
  for (const k in r)
    if (LISTS.has(k)) {
      const o = new Float32Array(l.reduce((n, x) => n + x[k].length, 0));
      let at = 0;
      for (const x of l) {
        o.set(x[k], at);
        at += x[k].length;
      }
      r[k] = o;
    } else if (typeof r[k] === 'number') r[k] = l.reduce((n, x) => n + x[k], 0);
    else r[k] = r[k].map((_, i) => l.reduce((n, x) => n + x[k][i], 0));
  return r;
}
/* the seeds go by the match and not by the laptop, so the answer's the same however many there are */
export function run(d, tick) {
  boot();
  const c = dead ? 5 : PILE,
    n = dead ? Math.min(d.n, globalThis.HINDN || 120) : d.n,
    l = [];
  let got = 0;
  for (let at = 0; at < n; at += c) {
    const m = Math.min(c, n - at);
    l.push(
      send({ ...d, n: m, seed: (d.seed + at * 7919) | 0 }).then(r => {
        got += m;
        tick?.(got, n);
        return r;
      })
    );
  }
  tick?.(0, n);
  return Promise.all(l).then(join);
}
const slim = M => {
  const c = clone(M);
  c.dbg = null;
  return c;
};

// ---------- sums about sums
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
/* the average, and how far out it could be */
export const about = a => {
  const m = mean(a),
    v = a.reduce((x, y) => x + (y - m) * (y - m), 0) / Math.max(1, a.length - 1);
  return [m, Math.sqrt(v / a.length)];
};
/* a cup tie has no points, so a win is worth three and getting to penalties is worth half of that */
const worth = (r, cup) => (cup ? r.wp.map((w, i) => 3 * (w + r.dp[i] / 2)) : r.pt);
const PHI = z => 0.5 * (1 + Math.sign(z) * Math.sqrt(1 - Math.exp((-2 * z * z) / Math.PI)));
/* with it and without it: the same number of matches from the same moment with the same bounces of the ball.
   He stops when he's sure one way or the other, or when the laptops give up */
export async function pair(a, b, me, cup, o = {}, tick) {
  const seed = o.seed || 99,
    max = o.max || 1000;
  let A = null,
    B = null,
    n = 0,
    r = null;
  for (const m of [240, 320, 440, 600]) {
    if (n && n + m > max) break;
    const [x, y] = await Promise.all([
      run({ M: a, n: m, seed: seed + n * 7919, k: me, tg: o.tg }, (d, t) => tick?.(d, t)),
      run({ M: b, n: m, seed: seed + n * 7919, k: me, tg: o.tg })
    ]);
    A = A ? join([A, x]) : x;
    B = B ? join([B, y]) : y;
    n = A.n;
    r = differ(A, B, cup);
    /* looking more than once makes it easier to fool yourself, so he asks for a bit more than usual before he stops early */
    if (Math.abs(r.z) > 2.6 || r.none) break;
  }
  return r;
}
export function differ(A, B, cup) {
  const a = worth(A, cup),
    b = worth(B, cup),
    [d, se0] = about(b.map((x, i) => x - a[i])),
    se = Math.max(se0, 0.002),
    z = d / se;
  return {
    d,
    se,
    z,
    n: A.n,
    p: PHI(z),
    /* it makes less than a twentieth of a point either way, and he can prove it */
    none: Math.abs(d) + 1.64 * se < 0.055,
    sure: Math.abs(z) >= 1.96,
    maybe: Math.abs(z) >= 1.15,
    wa: mean(A.wp),
    wb: mean(B.wp),
    da: mean(A.dp),
    db: mean(B.dp),
    pa: mean(a),
    pb: mean(b)
  };
}

// ---------- before
/* how blurred his view of the other lot is. More laptops, less blur. */
export const blur = () => Math.max(1.2, 4.4 - (S.G.nish || 0) * 1.1);
export const SEED = fx => fx.k * 7 + 11;
/* the match as it will be on the day: everybody has a few more nights' sleep, and what he doesn't know about them he gets wrong the
   same way every time he's asked. Asking twice doesn't help */
export function ready(fx, xi = S.G.xi, tac = S.G.tac) {
  const G = S.G,
    keep = G.seed,
    was = V.V;
  const v = V.make(fx.id, fx.k, xi, { ...tac }, G.sub, 12345, true),
    M = v.M,
    op = 1 - v.me,
    b = blur(),
    nights = Math.max(0, fx.m[0] - G.day);
  M.fr = null;
  for (let i = 0; i < 11; i++) {
    const s = (hash(fx.k * 31 + i, 900 + (G.cp[fx.id].y || 0)) - 0.5) * 2 * b;
    for (let a = 0; a < 18; a++) M.base[(op * 11 + i) * 18 + a] += s;
  }
  for (let p = 0; p < 22; p++) M.fit[p] = Math.min(100, M.fit[p] + nights * 6);
  tire(M);
  G.seed = keep;
  const r = { v, M: slim(M), me: v.me };
  V.back(was);
  return r;
}
const full = o => (o && Object.keys(o).length ? o : 0);
/* which team and which plan is he talking about? */
export const sheet = (xi = S.G.xi, t = S.G.tac) =>
  JSON.stringify([
    xi,
    t.sh,
    ...V.KEYS.map(k => t[k] || 0),
    t.move || {},
    t.arrow || {},
    full(t.ro),
    full(t.ins),
    t.out ?? t.sh,
    t.sp || 0,
    t.dr || 0
  ]);
export const REH = 400;
function sum(r, v, me) {
  const N = r.n,
    [w, sw] = about(r.wp),
    [d] = about(r.dp),
    [p, sp] = about(r.pt),
    xs = [...Array(22).keys()].map(p => ({
      p,
      i: v.xi[p < 11 ? 0 : 1][p % 11],
      mine: (p < 11 ? 0 : 1) === me,
      sc: r.sc[p] / N,
      bt: r.bt[p] / N,
      leg: r.leg[p] / N
    })),
    sc = [...r.sco].map((x, i) => [`${Math.floor(i / 7)}-${i % 7}`, x / N]).sort((a, b) => b[1] - a[1]),
    pick = x => ({ i: x.i, sc: x.sc, bt: x.bt }),
    la = r.la + r.ma + r.ra || 1,
    lf = r.lf + r.mf + r.rf || 1;
  return {
    n: N,
    me,
    w,
    d,
    l: 1 - w - d,
    sw,
    p,
    sp,
    gf: r.gf / N,
    ga: r.ga / N,
    sf: r.sf / N,
    sa: r.sa / N,
    pos: r.pos / N,
    top: sc.slice(0, 3),
    danger: pick(xs.filter(x => !x.mine).sort((a, b) => b.sc - a.sc)[0]),
    ours: pick(xs.filter(x => x.mine).sort((a, b) => b.sc - a.sc)[0]),
    weak: pick(xs.filter(x => x.mine && x.p % 11).sort((a, b) => b.bt - a.bt)[0]),
    soft: pick(xs.filter(x => !x.mine && x.p % 11).sort((a, b) => b.bt - a.bt)[0]),
    la: r.la / la,
    ma: r.ma / la,
    ra: r.ra / la,
    lf: r.lf / lf,
    mf: r.mf / lf,
    rf: r.rf / lf,
    late: r.late / N
  };
}
/* the runs he's comparing with, kept while the page is open */
let kept = null;
export async function rehearse(fx, tick) {
  const { v, M, me } = ready(fx),
    r = await run({ M, n: REH, seed: SEED(fx), k: me }, tick);
  kept = { id: fx.id, k: fx.k, key: sheet(), r };
  return { ...sum(r, v, me), key: sheet() };
}
/* what if we...? The same nights, the same seeds, one thing different */
export async function whatIf(fx, alt, tick) {
  const G = S.G,
    base = ready(fx),
    t = { ...G.tac, ...(alt.t || {}) };
  let xi = alt.xi || [...G.xi];
  if (alt.swap) {
    const [a, b] = alt.swap;
    xi = xi.map(i => (i === a ? b : i));
  }
  const cup = V.decides(fx),
    todo = [];
  let A = kept && kept.id === fx.id && kept.k === fx.k && kept.key === sheet() ? kept.r : null;
  if (!A) todo.push(run({ M: base.M, n: REH, seed: SEED(fx), k: base.me }).then(r => (A = r)));
  const { v, M, me } = ready(fx, xi, t);
  let B = null;
  todo.push(run({ M, n: REH, seed: SEED(fx), k: me }, tick).then(r => (B = r)));
  await Promise.all(todo);
  kept = { id: fx.id, k: fx.k, key: sheet(), r: A, alt: { key: sheet(xi, t), r: B } };
  return { ...differ(A, B, cup), sum: { ...sum(B, v, me), key: sheet(xi, t) } };
}
/* you did what he said, so tonight's answer is already in */
export const took = key => {
  if (kept?.alt?.key === key) kept = { id: kept.id, k: kept.k, key, r: kept.alt.r };
};

// ---------- at kick-off: what the match would have been if Pat had done all of it, and then your changes, one after another
export function plans(v, M0) {
  const G = S.G,
    P = G.P,
    me = v.me,
    t = v.T[me],
    mine = v.start[me],
    ps = bestShape(G.me),
    /* if you've been choosing what they do all week, every step but the last is played by a side that did a bit of everything */
    was_ = untaught(t),
    plain_ = (M, tac) => {
      M.boost[me] += lift(tac, was_?.o) - lift(t);
      if (was_) {
        M.sp[me] = { ...M.sp[me], sa: was_.sa, sd: was_.sd };
        M.eng[me] = was_.eng;
        for (let p = me * 11; p < me * 11 + 11; p++) M.fit[p] = clamp(M.fit[p] + was_.fit, 20, 100);
      }
      tire(M);
      return M;
    },
    side = (xi, tac) => {
      const M = slim(M0),
        T = V.sideOf(xi, { ...STY, move: {}, arrow: {}, ...tac }, v.ease[me]);
      T.sp = { ...T.sp, sa: M0.sp[me].sa, sd: M0.sp[me].sd };
      setSide(M, me, T);
      M.dr[me] = null;
      for (let j = 0; j < 11; j++) {
        M.fit[me * 11 + j] = T.fit[j];
        M.on[me * 11 + j] = xi[j] >= 0 ? 1 : 0;
      }
      return plain_(M, { ...STY, ...tac });
    },
    same = (a, b) => a.every((i, k) => i === b[k]),
    o = [],
    pat = pickXI(G.me, ps, { rest: 1 });
  o.push({ k: 'pat', what: `Pat's team in a ${SHAPES[ps].n}`, M: side(pat, { sh: ps }), xi: pat, sh: ps });
  let was = pat;
  if (t.sh !== ps) {
    was = pickXI(G.me, t.sh, { rest: 1 });
    o.push({
      k: 'shape',
      what: `${SHAPES[t.sh].n}, not ${SHAPES[ps].n}`,
      M: side(was, { sh: t.sh }),
      x: { a: ps, b: t.sh, coh: G.coh[t.sh] ?? 25 }
    });
  }
  if (!same(was, mine)) {
    const inn = mine.filter(i => i >= 0 && !was.includes(i)),
      out = was.filter(i => i >= 0 && !mine.includes(i)),
      moved = mine.filter((i, k) => i >= 0 && was.includes(i) && was[k] !== i).length;
    const av = l => (l.length ? l.reduce((a, i) => a + i, 0) / l.length : 0),
      fresher = av(inn.map(i => P.fit[i])) - av(out.map(i => P.fit[i])),
      worse = av(out.map(i => P.ab[i])) - av(inn.map(i => P.ab[i]));
    o.push({
      /* better men left out because they were tired is a different sort of decision */
      k: inn.length && fresher > 7 && worse > 8 ? 'rest' : 'xi',
      what: inn.length
        ? `${inn.map(short_).join(', ')} in, ${out.map(short_).join(', ')} out`
        : `The same men in different places`,
      M: side(mine, { sh: t.sh }),
      x: {
        inn,
        out,
        moved,
        fi: inn.map(i => P.fit[i]),
        fo: out.map(i => P.fit[i]),
        li: inn.map(i => Math.round(P.ab[i] / 10)),
        lo: out.map(i => Math.round(P.ab[i] / 10)),
        oop: mine.filter((i, k) => k && i >= 0 && suits(i, SHAPES[t.sh].s[k].p) < 0.93)
      }
    });
  }
  /* who's doing what */
  const sl = SHAPES[t.sh].s,
    ro = [],
    ins = [];
  sl.forEach((s, k) => {
    const i = mine[k],
      r = roleOf(t, k, s.p);
    if (i < 0) return;
    if (r !== plain(s.p)) ro.push([i, r, Math.round(job(i, r, s.p)), Math.round(suitsRole(i, r) * 10) / 10]);
    for (const a in t.ins?.[k] || {}) if (t.ins[k][a]) ins.push([i, a, t.ins[k][a], Math.round(asked(i, a, t.ins[k][a]))]);
  });
  if (ro.length || ins.length) {
    const a = ro.map(([i, r]) => `${last(i)} as ${/^[aeiou]/i.test(ROLES[r].n) ? 'an' : 'a'} ${ROLES[r].n.toLowerCase()}`),
      b = ins.map(([i, k, v]) => `${last(i)} told: ${ASKS.find(x => x[0] === k)[v > 0 ? 3 : 2].toLowerCase()}`),
      l = [...a, ...b];
    o.push({
      k: 'role',
      what: l.length > 3 ? `${l.slice(0, 2).join(', ')} and ${l.length - 2} more like that` : l.join(', '),
      M: side(mine, { sh: t.sh, ro: t.ro || {}, ins: t.ins || {} }),
      x: { ro, ins }
    });
  }
  const d = V.differs({ ...STY, sh: t.sh }, t);
  if (d.length || Object.keys(t.move || {}).length || Object.keys(t.arrow || {}).length)
    o.push({
      k: 'tac',
      what: (d.length > 5
        ? `${d.slice(0, 4).join(', ')} and the rest of it`
        : d.length
          ? d.join(', ')
          : 'What you drew on the board'
      ).replace(/^./, c => c.toUpperCase()),
      M: was_ ? plain_(slim(M0), t) : M0,
      x: { b: Object.fromEntries(V.KEYS.map(k => [k, t[k] || 0])), known: Math.round(grasp(t, mine)), sp: t.sp ? 1 : 0 }
    });
  if (was_)
    o.push({
      k: 'train',
      what: 'What you had them do all week',
      M: M0,
      x: {
        wk: was_.wk,
        days: was_.days,
        lift: was_.lift,
        sa: M0.sp[me].sa - was_.sa,
        sd: M0.sp[me].sd - was_.sd,
        eng: was_.eng - M0.eng[me],
        fit: -was_.fit
      }
    });
  /* whatever's left over (a man who isn't fit to be asked, a hole in the side) belongs to the last change you made */
  o.at(-1).M = o.length > 1 ? M0 : o[0].M;
  return o;
}
const short_ = i => last(i);

// ---------- during: how it stands, and what it would be if nobody had scored
export async function stands(M, me, cup, n = 300, tick, seed = 5, tg) {
  const r = await run({ M: slim(M), n, seed, k: me, tg }, tick),
    [w, sw] = about(r.wp),
    [d] = about(r.dp),
    [p, sp] = about(worth(r, cup));
  return { w, d, l: 1 - w - d, sw, p, sp, n: r.n };
}
export const even = M => {
  const c = slim(M);
  c.g = [0, 0];
  return c;
};

// ---------- afterwards: every decision, with and without
export async function look(marks, snaps, me, cup, pre = [], tick, tg) {
  const jobs = marks.length + Math.max(0, pre.length - 1) + 1;
  let done = 0;
  const step = (d, t) => tick?.((done + d / t) / jobs);
  const o = { pre: [], out: [], line: [], n: 0 };
  /* the plan you went out with, one change at a time from the plan Pat would have used. The parts add up to the whole */
  for (let k = 1; k < pre.length; k++) {
    const r = await pair(pre[k - 1].M, pre[k].M, me, cup, { seed: 31, max: 560, tg }, step);
    o.pre.push({ ...r, k: pre[k].k, what: pre[k].what, x: pre[k].x });
    o.n += r.n * 2;
    done++;
  }
  for (let k = 0; k < marks.length; k++) {
    const m = marks[k],
      r = await pair(slim(m.a), slim(m.b), me, cup, { seed: 99 + k * 17, max: marks.length > 7 ? 560 : 1000, tg }, step);
    o.out.push({ ...r, k, kind: m.kind, x: m.x, what: m.what, t: m.t, half: m.half, g: m.g });
    o.n += r.n * 2;
    done++;
  }
  for (const s of snaps) {
    const x = await stands(s.M, me, cup, s.g ? 100 : 60, null, 5, tg);
    o.line.push([s.t, x.w, x.d, x.p, s.g || 0]);
    o.n += x.n;
  }
  done++;
  step(0, 1);
  return o;
}
/* the same match with somebody else in his shirt: the best man for that job who was fit and wasn't playing */
export function instead(v, M0, i) {
  const G = S.G,
    P = G.P,
    me = v.me,
    xi = v.start[me],
    j = xi.indexOf(i);
  if (j < 0) return null;
  const sp = SHAPES[v.T0.sh].s[j].p,
    c = G.sq[G.me]
      .filter(k => !xi.includes(k) && (j ? P.p1[k] : P.p1[k] === 0) && !P.ban[k] && P.inj[k] <= G.day)
      .map(k => [k, eff(k, sp) - (suits(k, sp) < 0.9 ? 6 : 0)])
      .sort((a, b) => b[1] - a[1])[0];
  if (!c) return null;
  const x = V.sideOf(
      xi.map((k, q) => (q === j ? c[0] : k)),
      v.T0,
      v.ease[me]
    ),
    M = slim(M0);
  putOn(M, me * 11 + j, x.at[j], x.fit[j]);
  return { bad: i, inn: c[0], M };
}
/* the same night, if the man in the other dugout had done what he does every week */
export function theirs(v, M0) {
  const op = 1 - v.me,
    f = v.foe,
    M = slim(M0),
    xi = f.x0 || v.start[op],
    T = V.sideOf(xi, { ...STY, ...f.t0 }, v.ease[op]);
  setSide(M, op, T);
  M.dr[op] = V.drawn(xi, { ...STY, ...f.t0 }, v.ease[op], f.t0.dr, T.sp);
  if (xi !== v.start[op])
    for (let j = 0; j < 11; j++) {
      M.fit[op * 11 + j] = T.fit[j];
      M.on[op * 11 + j] = xi[j] >= 0 ? 1 : 0;
    }
  tire(M);
  return M;
}
/* the men you bought who started today. Two of them a match, and the ones he's looked at least go first */
export function signings(v, M0) {
  const G = S.G,
    s = G.led?.s || {};
  return v.start[v.me]
    .filter(i => i >= 0 && s[i])
    .sort((a, b) => s[a].n - s[b].n)
    .slice(0, 2)
    .map(i => {
      const x = instead(v, M0, i);
      return x && { i, M: x.M };
    })
    .filter(Boolean);
}
