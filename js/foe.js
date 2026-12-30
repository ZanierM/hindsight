// The man in the other dugout. He's been to your last few matches, like anybody with a ticket. He hasn't seen your team sheet, he can't hear
// what you say to Pat, and some days he isn't very good at this.
import { S, C, clamp, hash, last, POS, suits, jobLevel, quals, isMe, sum } from './core.js';
import { SHAPES, STY, styleOf, pickXI, bench, power } from './squad.js';
import { ROLES, rolesFor, plain, suitsRole } from './roles.js';
import { fresh } from './paper.js';
import * as LV from './live.js';
import * as E from './match.js';
import * as Z from './season.js';

const code = s => {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 65521;
  return h;
};
/* what sort of manager he is, and what that does to his team. b is how much he takes in */
const KIND = {
  'a talker': { g: 0.003 },
  'a shouter': { t: { press: 1, tempo: 1, cps: 1 }, b: -2, g: 0.004 },
  'a thinker': { t: { trg: 1 }, b: 3 },
  'a tinkerer': { b: 1, tink: 1 },
  'a survivor': { t: { cmp: 1, cps: -1 }, shut: 1 },
  'a motivator': { g: 0.007 },
  'a pragmatist': { t: { ctr: 1, cmp: 1 }, b: 1, shut: 1 },
  'a purist': { t: { bld: 1, direct: -1, cps: 1 }, stub: 1 },
  'a gambler': { t: { ctr: 1 }, wild: 1, b: -1 },
  'a disciplinarian': { t: { cmp: 1, off: 1 }, sd: 0.1 },
  'a firefighter': { t: { cmp: 1, direct: 1 }, shut: 1 },
  'a charmer': { g: 0.003 }
};
const kind = c => KIND[C(c).mgr?.tag] || {};
/* three to nineteen */
export const brain = c => {
  const m = C(c).mgr;
  if (!m || m.care) return 6;
  return clamp(Math.round(10.5 + ((m.rep ?? C(c).rep) - 68) * 0.13 + (hash(code(m.n), 41) - 0.5) * 9 + (kind(c).b || 0)), 3, 19);
};

// ---------- what anybody could have seen
/* your last five that counted, from the stand */
export function film() {
  const G = S.G,
    l = (G.led?.m || []).filter(m => m.c === G.me && m.t).slice(-5),
    n = l.length;
  if (n < 3) return null;
  const av = f => sum(l.map(f)) / n,
    top = {},
    P = G.P;
  let gf = 0,
    ga = 0,
    sf = 0,
    sa = 0;
  for (const m of l)
    for (const [, us, i, , , set] of m.gs) {
      if (us) {
        gf++;
        if (set) sf++;
        else if (i >= 0) top[i] = (top[i] || 0) + 1;
      } else {
        ga++;
        if (set) sa++;
      }
    }
  const best = Object.entries(top)
    .map(([i, k]) => [+i, k])
    .filter(([i]) => P.club[i] === G.me && P.inj[i] <= G.day)
    .sort((a, b) => b[1] - a[1]);
  /* tired legs and late goals; the one at the back everybody goes at; and whether you ever change anything */
  const late = sum(l.map(m => m.gs.filter(g => !g[1] && g[0] >= 76).length)),
    legs = av(m => m.lg ?? 60),
    same = l.every(m => m.sh === l[0].sh && m.t.every((x, q) => x === l[0].t[q])) && n > 3;
  let soft = null;
  {
    const sl = SHAPES[G.tac.sh].s,
      bk = l
        .at(-1)
        .xi.map((i, k) => [i, k])
        .filter(
          ([i, k]) => k && sl[k] && i >= 0 && P.club[i] === G.me && P.inj[i] <= G.day && ['LB', 'CB', 'RB'].includes(POS[sl[k].p])
        )
        .filter(([i]) => l.filter(m => m.xi.includes(i)).length >= Math.min(3, n))
        .map(([i, k]) => [i, POS[sl[k].p], jobLevel(i, sl[k].p)])
        .sort((a, b) => a[2] - b[2]);
    if (bk.length > 2) {
      const rest = sum(bk.slice(1).map(x => x[2])) / (bk.length - 1);
      if (rest - bk[0][2] > 4.5) soft = { i: bk[0][0], p: bk[0][1], x: rest - bk[0][2], top: bk.at(-1) };
    }
  }
  const shs = {};
  for (const m of l) shs[m.sh] = (shs[m.sh] || 0) + 1;
  const sh = Object.entries(shs).sort((a, b) => b[1] - a[1])[0];
  return {
    n,
    t: Object.fromEntries(LV.KEYS.map((k, q) => [k, av(m => m.t[q] || 0)])),
    lr: [0, 1, 2].map(q => av(m => m.lr?.[q] ?? 0.33)),
    gf,
    ga,
    sf,
    sa,
    best,
    late,
    legs,
    same,
    soft,
    sh: +sh[0],
    shn: sh[1]
  };
}
const slot = (sh, ps) =>
  SHAPES[sh].s
    .map((s, k) => [k, POS[s.p]])
    .filter(([, p]) => ps.includes(p))
    .map(x => x[0]);
/* things about you worth doing something about. w how plain it is, do what a man who's understood it does, bad what one who hasn't does */
export const READS = [
  {
    k: 'flank',
    see: f => {
      const s = f.lr[0] > f.lr[2] ? 0 : 2,
        x = f.lr[s];
      return x > 0.27 && x > f.lr[2 - s] * 1.35 ? { w: (x - 0.2) * 6, s, x } : null;
    },
    /* our left is his right */
    do: (o, z) => shade(o, z.s === 0 ? ['RB', 'RW'] : ['LB', 'LW']),
    bad: (o, z) => shade(o, z.s === 0 ? ['LB', 'LW'] : ['RB', 'RW']),
    seen: z => `how much of it comes down our ${z.s ? 'right' : 'left'} (${Math.round(z.x * 100)}% of our attacks)`,
    did: z => `He put an extra man on our ${z.s ? 'right' : 'left'}`,
    wrong: z => `He put an extra man on our ${z.s ? 'left' : 'right'}. We attack down the ${z.s ? 'right' : 'left'}`
  },
  {
    k: 'star',
    see: f => {
      const b = f.best[0];
      return b && b[1] >= 3 && b[1] / Math.max(1, f.gf) >= 0.36
        ? { w: (b[1] / f.gf) * 2, i: b[0], n: b[1], j: f.best[1]?.[0] }
        : null;
    },
    do: o => sit(o),
    bad: o => sit(o, 1),
    seen: z =>
      `${last(z.i)}, who's scored ${['', '', '', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][Math.min(9, z.n)]} of our last few`,
    did: z => `He had ${last(z.i)} followed all night`,
    wrong: z =>
      z.j != null
        ? `He had ${last(z.j)} followed all night. It's ${last(z.i)} who scores them`
        : `He sent a man out to follow ${last(z.i)} and left the space behind him open`
  },
  {
    k: 'high',
    see: f => (f.t.line >= 0.8 ? { w: f.t.line } : null),
    do: (o, z, f, xi) => {
      const quick = front(xi, o) > 70;
      if (quick) up(o, 'ctr', 1);
      o.ins = put(o.ins, slot(o.sh, ['ST']), { fwd: 1 });
    },
    bad: o => up(o, 'line', 1),
    seen: () => 'how high our back line stands',
    did: () => 'He told his front men to go and stand on our back line and then run',
    wrong: () => 'He saw our high line and decided to have one as well'
  },
  {
    k: 'press',
    see: f => (f.t.press >= 0.8 ? { w: f.t.press } : null),
    do: o => {
      up(o, 'direct', 1);
      o.ins = put(o.ins, slot(o.sh, ['CB']), { rsk: -1 });
    },
    bad: o => up(o, 'direct', -1),
    seen: () => 'how hard we chase it',
    did: () => 'He went straight over our press, all night',
    wrong: () => 'He told them to pass their way through our press. In their own box'
  },
  {
    k: 'break',
    see: f => (f.t.ctr >= 0.8 || (f.t.ment <= -0.8 && f.t.direct >= 0.6) ? { w: 1 } : null),
    do: o => {
      up(o, 'cps', 1);
      o.off = 0;
      o.ins = put(put(o.ins, slot(o.sh, ['LB', 'RB']), { ovl: -1 }), slot(o.sh, ['DM', 'CM']).slice(0, 1), { hld: 1 });
    },
    bad: o => up(o, 'ment', 1),
    seen: () => 'how fast we go when we win it',
    did: () => 'He kept his full-backs at home and had us jumped on every time we won it',
    wrong: () => 'He sent everybody forward against a side that lives on the break'
  },
  {
    k: 'deep',
    see: f => (f.t.line <= -0.8 && f.t.ment <= -0.4 ? { w: 0.9 } : null),
    do: o => {
      up(o, 'width', 1);
      up(o, 'ment', 1);
      o.ins = put(o.ins, slot(o.sh, ['AM', 'CM']), { sht: 1 });
    },
    bad: o => up(o, 'direct', 1),
    seen: () => 'how deep we sit',
    did: () => 'He spread them wide and waited outside our box',
    wrong: () => 'He kept hitting it long at a side that never comes out'
  },
  {
    k: 'corners',
    see: f => (f.sf >= 3 && f.sf / Math.max(1, f.gf) >= 0.33 ? { w: 1.1, n: f.sf } : null),
    do: o => (o.sp = { ...o.sp, dm: 1, dp: 1, du: 0, sd: 0.16 }),
    bad: o => (o.sp = { ...o.sp, du: 3 }),
    seen: z => `our corners (${z.n} of our last few came from one)`,
    did: () => 'He had everybody back for our corners, including, I think, the kit man',
    wrong: () => 'He left three up the pitch at our corners. We score from corners'
  },
  {
    k: 'dead',
    see: f => (f.sa >= 3 && f.sa / Math.max(1, f.ga) >= 0.33 ? { w: 1.1, n: f.sa } : null),
    do: (o, z, f, xi) => (o.sp = { ...o.sp, cd: 1, near: tall(xi), sa: Math.max(o.sp?.sa || 0, 0) + 0.24 }),
    bad: o => (o.sp = { ...o.sp, cd: 4 }),
    seen: z => `what happens to us at corners (${z.n} let in lately)`,
    did: () => 'He aimed everything from a dead ball at the far post, because he had seen us defend one',
    wrong: () => 'He had a week to look at how we defend corners and then took them all short'
  },
  {
    k: 'soft',
    see: f => (f.soft ? { w: 0.5 + f.soft.x * 0.1, ...f.soft } : null),
    do: (o, z) => at(o, z.p),
    bad: (o, z) => at(o, z.top[1]),
    seen: z => `${last(z.i)}, who's the one everybody goes at`,
    did: z => `He sent everything at ${last(z.i)}`,
    wrong: z => `He sent everything at ${last(z.top[0])}, who enjoyed it`
  },
  {
    k: 'late',
    see: f => (f.late >= 3 || f.legs < 47 ? { w: 0.7 + f.late * 0.15, n: f.late } : null),
    /* keep something back, then go for the last twenty-five minutes */
    do: (o, z, f, xi, r) => {
      r.late = 1;
      if (o.press > 0) up(o, 'press', -1);
    },
    bad: o => up(o, 'tempo', 1),
    seen: z =>
      z.n >= 3
        ? `how many we let in after 75 minutes (${z.n} in our last few)`
        : 'how little we have left in the last twenty minutes',
    did: () => 'He kept his fast ones for the last half hour, because we go quiet then',
    wrong: () => 'He tried to run us off our feet from the start, and it was his lot who sat down'
  }
];
/* our left-back is on their right */
const at = (o, p) => {
  o.bld = p === 'LB' ? 4 : p === 'RB' ? 3 : 1;
  o.ins = put(
    o.ins,
    slot(o.sh, p === 'LB' ? ['RW', 'RB'] : p === 'RB' ? ['LW', 'LB'] : ['ST']).slice(0, 1),
    p === 'CB' ? { fwd: 1, drb: 1 } : { drb: 1, crs: 1 }
  );
};
// ---------- he's met you before
/* what he tried last time and how it went, kept under his name, so it goes with him when he changes clubs. v is how many points better than
   he'd any right to expect he's done with it, added up */
const notes = n => S.G.my.vs?.[n]?.pl || {};
const lean = (n, k, b) => {
  const x = notes(n)[k];
  /* a poor one does what he did last time whether it worked or not */
  return x ? clamp((x[1] / (x[0] + 1)) * (0.2 + b * 0.05), -0.55, 0.7) : 0;
};
/* v the match, got what we took from it, exp what we'd have expected to */
export function noted(v, got, exp) {
  if (!v.foe?.mgr) return;
  const m = ((S.G.my.vs ||= {})[v.foe.mgr] ||= { p: 0, w: 0, d: 0, l: 0 });
  const pl = (m.pl ||= {});
  for (const x of v.foe.did) {
    const y = (pl[x.k] ||= [0, 0, 0]);
    y[0]++;
    y[1] = Math.round((y[1] * 0.8 + (exp - got) * 0.6) * 100) / 100;
    y[2] = x.bad ? 1 : 0;
  }
  m.lt = { k: v.foe.did.map(x => x.k), ok: exp - got > 0.3 ? 1 : exp - got < -0.3 ? -1 : 0, sh: v.T0.sh };
}
const SHORT = {
  flank: 'doubling up on our stronger side',
  star: 'man-marking our scorer',
  high: 'running in behind',
  press: 'going over our press',
  break: 'keeping his full-backs at home',
  deep: 'waiting outside our box',
  corners: 'packing his box at our corners',
  dead: 'aiming his corners at the far post',
  soft: 'going at our weakest defender',
  late: 'saving his fast ones for the end',
  shape: 'changing his shape to suit ours'
};
/* what you'd remember about the last time, if you were the sort who wrote it down */
export const lastTime = c => {
  const n = C(c).mgr?.n,
    v = n && S.G.my.vs?.[n];
  if (!v?.lt) return '';
  const w = v.lt.k.map(k => SHORT[k]).filter(Boolean);
  return w.length
    ? `Last time he tried ${w.join(' and ')}${v.lt.ok > 0 ? ', and it did him good, so expect it again' : v.lt.ok < 0 ? ", and it got him nowhere, so he'll have thought of something else" : ''}.`
    : '';
};
const up = (o, k, d) => (o[k] = clamp((o[k] || 0) + d, k === 'cps' ? -1 : -2, 2)),
  put = (ins, ks, q) => {
    const r = { ...ins };
    for (const k of ks) r[k] = { ...r[k], ...q };
    return r;
  },
  shade = (o, ps) => {
    const [b, w] = [slot(o.sh, [ps[0]]), slot(o.sh, [ps[1]])];
    /* the winger comes back and the full-back stays with his man */
    o.ins = put(put(o.ins, b, { mrk: 1, prs: 1, ovl: -1 }), w, { def: 1, prs: 1 });
  },
  sit = (o, wrong) => {
    const cb = slot(o.sh, ['CB']),
      dm = slot(o.sh, ['DM', 'CM']);
    if (wrong) o.ins = put(o.ins, cb.slice(0, 2), { fwd: 1, mrk: -1 });
    else {
      o.ins = put(put(o.ins, cb.slice(-1), { mrk: 1, prs: 1 }), dm.slice(0, 1), { mrk: 1 });
    }
  },
  front = (xi, o) => {
    const l = slot(o.sh, ['ST', 'LW', 'RW']).filter(k => xi[k] >= 0);
    return l.length ? sum(l.map(k => quals(xi[k])[0])) / l.length : 60;
  },
  tall = xi => xi.reduce((b, i, k) => (k && i >= 0 && (b < 0 || quals(i)[3] > quals(xi[b])[3]) ? k : b), -1);
/* what he'll have noticed, for somebody on your side who's worried about it */
export const seen = () => {
  const f = film();
  if (!f) return [];
  return READS.map(r => [r, r.see(f)])
    .filter(x => x[1])
    .sort((a, b) => b[1].w - a[1].w)
    .slice(0, 3)
    .map(([r, z]) => ({ k: r.k, t: r.seen(z) }));
};

// ---------- the week before
/* what he usually does: his shape, his habits, the jobs his men are cut out for, and what he does when he's in front or behind */
export function usual(c, xi0) {
  const q = kind(c),
    b = brain(c),
    o = { ...STY, ...styleOf(c) };
  for (const k in q.t || {}) if (!o[k]) o[k] = q.t[k];
  if (q.stub && o.direct > 0) o.direct = 0;
  const xi = xi0 || pickXI(c, o.sh, { rest: 1 });
  o.ro = {};
  o.ins = {};
  SHAPES[o.sh].s.forEach((s, k) => {
    const i = xi[k];
    if (i < 0) return;
    /* a good one notices what a man's good at. The other sort tells him he's a full-back and that's the end of it */
    const r = rolesFor(s.p)
      .map(r => [r, suitsRole(i, r) + (r === plain(s.p) ? 4.5 - b * 0.14 : 0)])
      .sort((x, y) => y[1] - x[1])[0][0];
    if (r !== plain(s.p)) o.ro[k] = r;
  });
  o.sp = {
    sa: clamp((hash(c, 77) - 0.45) * 0.4 + (b - 11) * 0.008, -0.16, 0.3),
    sd: clamp((hash(c, 78) - 0.45) * 0.4 + (b - 11) * 0.008 + (q.sd || 0), -0.16, 0.3)
  };
  if (hash(c, 79) > 0.6) o.sp.cd = 1 + Math.floor(hash(c, 80) * 3);
  o.dr = later(o, q, b);
  return { t: o, xi, b, q };
}
/* in front, behind, and a man short */
function later(o, q, b) {
  const m = o.ment || 0,
    l = o.line || 0,
    lead = q.wild
      ? { ment: clamp(m + 0, -2, 2), ctr: 1 }
      : {
          ment: clamp(m - (q.shut ? 2 : 1), -2, 2),
          line: clamp(l - 1, -2, 2),
          cps: Math.min(0, (o.cps || 0) - 1),
          wst: b > 8 ? 1 : 0,
          cmp: 1
        },
    trail = q.shut
      ? { ment: clamp(m + 1, -2, 2), direct: 1 }
      : {
          ment: clamp(m + (q.wild ? 2 : 1), -2, 2),
          line: clamp(l + 1, -2, 2),
          press: clamp((o.press || 0) + 1, -2, 2),
          tempo: clamp((o.tempo || 0) + 1, -2, 2)
        };
  if (q.shut && o.sh !== 5 && b > 9) lead.sh = 5;
  return {
    at: q.wild ? 57 : q.shut ? 62 : 74 - Math.round(b * 0.4),
    lead,
    trail,
    ten: { ment: clamp(m - 1, -2, 2), cmp: 1, line: clamp(l - 1, -2, 2), ctr: 1 }
  };
}
/* another match in three days that matters more than this one: a few of them get their feet up */
function rested(c, o, id, m) {
  const G = S.G,
    P = G.P,
    n = Z.nextFor(c, m[0] + 1),
    big = (i, k) => LV.bigNight(i, G.cp[i].m[k]);
  if (!n || n.m[0] - m[0] > 4) return null;
  const now = LV.bigNight(id, m) + (G.cp[id].t === 'L' ? 0.2 : 0),
    then = big(n.id, n.k) + (G.cp[n.id].t === 'L' ? 0.2 : 0.35);
  if (then <= now + 0.1) return null;
  const xi = pickXI(c, o.sh, { rest: 1 }),
    out = xi
      .filter((i, k) => k && i >= 0 && P.fit[i] < 90)
      .sort((a, b) => P.fit[a] - P.fit[b])
      .slice(0, 4);
  return out.length ? pickXI(c, o.sh, { rest: 1, out }) : null;
}
/* his team and his plan for you. plain is what he'd do against anybody, which is all a rehearsal can know */
export function plan(c, { plain: any, seed, id, m }) {
  const b = brain(c),
    q = kind(c),
    base = { ...styleOf(c) };
  /* some of them can't leave a thing alone */
  if (q.tink && !any && hash(seed & 0xffff, 5) < 0.4) base.sh = [0, 1, 2, 3, 6][Math.floor(hash(seed & 0xffff, 6) * 5)];
  const xi = (!any && b > 7 && id && rested(c, base, id, m)) || pickXI(c, base.sh, { rest: 1 }),
    u = usual(c, xi),
    o = u.t;
  if (base.sh !== o.sh) {
    o.sh = base.sh;
    o.ro = {};
  }
  const r = {
    t: o,
    xi,
    x0: xi,
    mgr: C(c).mgr?.n,
    b,
    grit: q.g || 0,
    notes: [],
    did: [],
    t0: { ...o, ins: {}, ro: { ...o.ro }, sp: { ...o.sp } }
  };
  if (any) return r;
  const f = film(),
    h = n => hash(seed & 0xffff, n);
  if (f && isMe(m[1]) !== isMe(m[2])) {
    const l = READS.map((x, k) => [x, x.see(f), k])
        .filter(x => x[1])
        /* the plainer it is the likelier he saw it */
        .map(x => [...x, x[1].w * (0.6 + 0.8 * h(20 + x[2])) * (1 + lean(r.mgr, x[0].k, b))])
        .sort((x, y) => y[3] - x[3]),
      /* a side that's done the same thing five weeks running is easier to write down */
      n = (b > 15 ? 3 : b > 11 ? 2 : b > 6 ? 1 : 0) + (f.same && b > 6 ? 1 : 0);
    for (const [x, z, k] of l.slice(0, n)) {
      /* getting it wrong once teaches most people. Not him, always, but most people */
      const once = notes(r.mgr)[x.k]?.[2] ? 0.4 : 1,
        bad = h(40 + k) < clamp((14 - b) * 0.05, 0.02, 0.42) * once * (f.same ? 0.6 : 1);
      (bad ? x.bad : x.do)(o, z, f, xi, r);
      r.did.push({ k: x.k, bad, t: bad ? x.wrong(z) : x.did(z) });
    }
    /* a different shape because of yours, if he's got the men for it and he's clever enough to know that he has */
    if (b > 13 && f.shn >= 4 && h(60) < 0.45) {
      const two = SHAPES[f.sh].s.filter(s => POS[s.p] === 'ST').length > 1,
        mid = SHAPES[f.sh].s.filter(s => ['DM', 'CM', 'AM'].includes(POS[s.p])).length,
        mine = SHAPES[o.sh].s.filter(s => ['DM', 'CM', 'AM'].includes(POS[s.p])).length,
        want = two && ![3, 4, 5].includes(o.sh) ? 3 : mid > mine ? (mid > 3 ? 7 : 0) : -1;
      if (want >= 0 && want !== o.sh) {
        const x2 = pickXI(c, want, { rest: 1 }),
          a = power(xi, SHAPES[o.sh].s),
          z = power(x2, SHAPES[want].s);
        if (z.o + z.d > a.o + a.d - 0.8) {
          const w = usual(c, x2).t;
          r.xi = x2;
          r.t = { ...o, sh: want, ro: {}, ins: {}, dr: w.dr };
          r.did.push({ k: 'shape', t: `He changed to ${SHAPES[want].n} because of our ${SHAPES[f.sh].n}` });
        }
      }
    }
  }
  r.t.dr = later(r.t, q, b);
  return r;
}
/* how much better we are than them, on paper. Everybody has the same paper */
const gap = c => {
  const G = S.G,
    a = power(pickXI(G.me, G.tac.sh, { any: 1 }), SHAPES[G.tac.sh].s),
    b = power(pickXI(c, styleOf(c).sh, { any: 1 }), SHAPES[styleOf(c).sh].s);
  return (a.o + a.d - b.o - b.d) / 2;
};

// ---------- during
let V = null;
const vr = () => LV.dice();
const say = (t, k = 'opp') => V.say.push([V.M.t, V.M.half, k, t]);
/* every few minutes he looks at it and has a think */
export function think() {
  V = LV.V;
  const s = 1 - V.me,
    M = V.M,
    T = V.T[s],
    b = V.foe.b ?? 10,
    q = kind(V.op),
    m = M.t / 60,
    d = M.g[s] - M.g[1 - s] + (V.agg ? V.agg[s] - V.agg[1 - s] : 0),
    X = C(V.op),
    him = X.mgr?.n || 'Their bench';
  subs(s, b, d, m);
  /* the plan for this sort of afternoon. The good ones change it at about the right time, and some of them forget which envelope is which */
  let n = 0;
  for (let j = 0; j < 11; j++) n += M.on[s * 11 + j];
  const dr = V.foe.t.dr,
    w = n < 11 ? 'ten' : m > dr.at && M.half < 3 ? (d > 0 ? 'lead' : d < 0 || (V.foe.late && m > 66) ? 'trail' : 'level') : '';
  if (w && w !== V.foe.w && vr() < 0.45 + b * 0.028) {
    const was = V.foe.w;
    V.foe.w = w;
    const muddle = b < 9 && w !== 'ten' && w !== 'level' && vr() < 0.1,
      t = w === 'level' ? (was ? V.foe.t : null) : dr[muddle ? (w === 'lead' ? 'trail' : 'lead') : w];
    if (t) {
      const o = { ...V.foe.t, ...t };
      if (o.sh !== T.sh) LV.reshape(o.sh, s, false);
      LV.retactic(s, Object.fromEntries(LV.KEYS.map(k => [k, o[k] || 0])));
      M.was[s] = w;
      if (muddle)
        say(
          `${him} has ${w === 'lead' ? 'sent everybody forward. They’re winning' : 'told them to sit in. They’re losing'}. Pat is trying not to look pleased.`
        );
      else if (w === 'lead')
        say(
          fresh([
            `${X.s} drop in. They'd take this now.`,
            `${him} has seen enough football for one day. ${X.s} sit back${o.sh !== T.sh ? ` in a ${SHAPES[o.sh].n}` : ''}.`,
            `${him} holds up a hand, all fingers. ${X.s} are finished with going forward.`,
            `Their full-backs have stopped crossing halfway. ${him} has had a word.`
          ])
        );
      else if (w === 'trail')
        say(
          fresh([
            `${X.s} are throwing bodies forward.`,
            `${him} waves ${X.s} up the pitch.`,
            `${him} has taken his coat off. ${X.s} are coming.`,
            `${X.s} have stopped bothering with the midfield.`
          ])
        );
      else if (w === 'ten') say(`${X.s} have a man fewer and two banks of whoever's left.`);
    }
  }
  if (m > 24 && M.half < 3) weak(s, b, m, him, X);
  if (m > 28 && M.half < 3) adjust(s, b, m, d, him, X);
  /* it isn't working. A new shape, if he's the sort */
  if (M.half === 2 && m < 60 && d < 0 && b > 12 && !V.foe.new && vr() < 0.3 && !V.foe.w) {
    V.foe.new = 1;
    const l = [0, 1, 2, 3, 6]
      .filter(f => f !== T.sh)
      .map(f => [
        f,
        sum(SHAPES[f].s.map((p, k) => (k ? Math.max(...V.xi[s].filter(i => i >= 0).map(i => jobLevel(i, p.p))) : 0)))
      ])
      .sort((a, c) => c[1] - a[1]);
    LV.reshape(l[0][0], s, false);
    V.foe.t = { ...V.foe.t, sh: l[0][0], ro: {}, ins: {} };
    say(`${him} has moved the magnets. ${X.s} are in a ${SHAPES[l[0][0]].n} now.`);
  }
}
/* what's actually happening, which isn't always what he came for. Twice a match at most, and only what he can see from where he's standing */
function adjust(s, b, m, d, him, X) {
  const F = V.foe,
    M = V.M,
    me = V.me;
  if (b < 8 || (F.adj || 0) >= (b > 13 ? 2 : 1) || m < (F.am || 0) || F.w || vr() > 0.05 + b * 0.012) return;
  const ln = [9, 10, 11].map(q => M.ts[me * 13 + q]),
    all = sum(ln),
    us = M.ts[me * 13 + E.TSI.xg],
    them = M.ts[s * 13 + E.TSI.xg],
    k = ln[0] > ln[2] ? 0 : 2,
    z = { s: k, x: ln[k] / (all || 1) };
  const done = t => {
    F.adj = (F.adj || 0) + 1;
    F.am = m + 22;
    say(t);
  };
  /* everything's coming down one side, and it's hurting */
  if (all > 14 && z.x > 0.42 && us > 0.4 && F.sd !== k && !F.did.some(x => x.k === 'flank' && !x.bad)) {
    const o = { sh: V.T[s].sh, ins: { ...V.T[s].ins } };
    READS[0].do(o, z);
    LV.retactic(s, { ins: o.ins });
    F.t = { ...F.t, ins: o.ins };
    F.sd = k;
    return done(
      fresh([
        `${him} has noticed it's all coming down our ${k ? 'right' : 'left'}. He's sent somebody over to stand there.`,
        `${X.s} are doubling up on our ${k ? 'right' : 'left'}. The other side's quieter now, if anybody's interested.`,
        `${him} has been pointing at our ${k ? 'right' : 'left'} for five minutes, and one of them has finally looked up.`
      ])
    );
  }
  /* being taken apart: a yard deeper and closer together, whatever the score */
  if (us - them > 0.8 && d <= 0 && !F.sh2) {
    F.sh2 = 1;
    const T = V.T[s],
      t = { line: clamp((T.line || 0) - 1, -2, 2), cmp: 1, cps: Math.min(0, T.cps || 0) };
    LV.retactic(s, t);
    F.t = { ...F.t, ...t };
    return done(
      fresh([
        `${him} has seen enough of that. ${X.s} have dropped five yards and closed up.`,
        `${X.s} have got closer together. ${him} drew it on his hand.`,
        `There's less room in the middle than there was. ${him} has spotted it's where we were having our fun.`
      ])
    );
  }
  /* he's on top without scoring. A good one leaves it alone; the gamblers and the impatient ones don't */
  if (them - us > 0.9 && d <= 0 && b < 12 && !F.sh2) {
    F.sh2 = 1;
    const t = { ment: clamp((V.T[s].ment || 0) + 1, -2, 2) };
    LV.retactic(s, t);
    F.t = { ...F.t, ...t };
    return done(`${him} wants more of the same, louder. ${X.s} are leaving gaps behind them now.`);
  }
}
/* who's tired, who's booked, who's having a shocker, and what the score needs */
function subs(s, b, d, m) {
  const G = S.G,
    M = V.M,
    sl = SHAPES[V.T[s].sh].s,
    from = 58 + Math.round((12 - b) * 0.8) - (d < 0 && b > 13 ? 6 : 0);
  let hurtOn = 0;
  for (let j = 0; j < 11; j++) if (M.on[s * 11 + j] && M.fitk[s * 11 + j] < 1) hurtOn = 1;
  if (V.used[s] >= V.max || (m < from && !hurtOn) || vr() > (hurtOn ? 0.9 : m > 78 ? 0.55 : 0.34)) return;
  /* the sensible ones keep one in their pocket, in case somebody falls over */
  if (!hurtOn && b > 8 && V.max - V.used[s] === 1 && m < 82) return;
  let a = null,
    av = 0;
  for (let j = 1; j < 11; j++) {
    const p = s * 11 + j,
      i = V.xi[s][j];
    if (!M.on[p] || i < 0) continue;
    const c = V.sub[s]
      .filter(x => G.P.p1[x])
      .map(x => [x, jobLevel(x, sl[j].p)])
      .sort((x, y) => y[1] - x[1])[0];
    if (!c) continue;
    const pos = POS[sl[j].p],
      fwd = ['AM', 'LW', 'RW', 'ST'].includes(pos),
      back = ['CB', 'LB', 'RB', 'DM'].includes(pos);
    /* fresh forwards when he's behind, fresh defenders when he isn't. A poor one mostly looks at who's nearest */
    const v =
      c[1] -
      jobLevel(i, sl[j].p) +
      (78 - M.fit[p]) * 0.42 +
      (M.yel[p] ? (b > 9 ? 2.6 : 1) + (back ? 1 : 0) : 0) +
      (M.fitk[p] < 1 ? 20 : 0) +
      (d < 0 && fwd ? 1.6 : d > 0 && back ? 1.2 : 0) +
      /* pace, for tired legs, if that's what he came for */
      (V.foe.late && fwd && m > 60 ? clamp((quals(c[0])[0] - 68) * 0.12, 0, 2) : 0) -
      /* nobody takes off the one who might get him out of it */
      (d < 0 && b > 8 && M.ps[p * E.NS + E.ST.goal] ? 2.5 : 0) +
      (6.2 - LV.rate(i)[0]) * (b > 8 ? 1.6 : 0.4) +
      vr() * (1 + (19 - b) * 0.35);
    if (v > av) {
      av = v;
      a = [j, c[0]];
    }
  }
  if (a && av > 3.4) LV.swap(s, a[0], a[1]);
}
/* one of yours is on his knees, or on a yellow, and there's a winger standing next to him */
function weak(s, b, m, him, X) {
  const me = V.me,
    M = V.M,
    F = V.foe;
  if (b < 9 || m < (F.wk || 0) || vr() > 0.12 + b * 0.012) return;
  const sl = SHAPES[V.T[me].sh].s;
  let k = -1,
    v = 0,
    why = '';
  for (let j = 1; j < 11; j++) {
    const p = me * 11 + j,
      pos = POS[sl[j].p],
      i = V.xi[me][j];
    if (!M.on[p] || i < 0 || !['LB', 'RB', 'CB'].includes(pos)) continue;
    const t =
      (M.fit[p] < 58 ? (58 - M.fit[p]) * 0.2 + 1 : 0) +
      (M.yel[p] ? 2 : 0) +
      (M.fitk[p] < 1 ? 4 : 0) +
      (suits(i, sl[j].p) < 0.88 ? 2 : 0) +
      (pos === 'CB' ? 0 : 0.8);
    if (t > v) {
      v = t;
      k = j;
      why =
        M.fitk[p] < 1
          ? 'is limping'
          : M.yel[p]
            ? 'is on a yellow'
            : M.fit[p] < 58
              ? 'has nothing left in his legs'
              : "isn't playing where he plays";
    }
  }
  if (k < 0 || v < 2.4) return;
  F.wk = m + 26;
  const i = V.xi[me][k],
    pos = POS[sl[k].p],
    /* our left-back is on their right */
    side = pos === 'LB' ? 4 : pos === 'RB' ? 3 : 1,
    w = slot(V.T[s].sh, side === 4 ? ['RW', 'RB'] : side === 3 ? ['LW', 'LB'] : ['ST']).slice(0, 1),
    ins = put({ ...V.T[s].ins }, w, side === 1 ? { fwd: 1, drb: 1 } : { drb: 1, crs: 1 });
  LV.retactic(s, { bld: side, ins });
  F.t = { ...F.t, bld: side };
  F.at = { i, t: M.t };
  say(
    fresh([
      `${him} has seen that ${last(i)} ${why}. Watch where it goes now.`,
      `${last(i)} ${why}, and they've noticed. Everything's going at him.`,
      `Two of theirs have just pointed at ${last(i)}. He ${why.replace(/^is|^has|^isn't/, x => x)}.`
    ])
  );
}
LV.hook.foe = plan;
LV.hook.think = think;
LV.hook.noted = noted;
