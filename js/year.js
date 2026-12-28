// The season, with hindsight. On the last night but one Nish plays the whole year again, and prints it.
import { S, C, L, R, age, name, seasonName, seasonOf, isMe } from './core.js';
import { SHAPES, pickXI, power, styleOf, goalsFor, avgRat } from './squad.js';
import * as Z from './season.js';

const N = 2000,
  ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'),
  CAP = s => s.replace(/^./, c => c.toUpperCase());
/* win and draw chances from two lots of expected goals */
function split(a, b) {
  const p = l => {
    const o = [Math.exp(-l)];
    for (let k = 1; k < 11; k++) o.push((o[k - 1] * l) / k);
    return o;
  };
  const x = p(a),
    y = p(b);
  let w = 0,
    d = 0;
  for (let i = 0; i < 11; i++)
    for (let j = 0; j < 11; j++)
      if (i > j) w += x[i] * y[j];
      else if (i === j) d += x[i] * y[j];
  return [w, d];
}
/* where we were after each of our matches */
function climb(q, me) {
  const T = {};
  for (const c of q.teams) T[c] = [-(q.ded?.[c] || 0), 0, 0];
  const ms = q.m.filter(m => m[3] >= 0).sort((a, b) => a[0] - b[0]),
    o = [];
  let on = false;
  const mark = () => {
    if (!on) return;
    on = false;
    const a = T[me];
    let p = 1;
    for (const c of q.teams) {
      const b = T[c];
      if (+c !== me && (b[0] > a[0] || (b[0] === a[0] && (b[1] > a[1] || (b[1] === a[1] && b[2] > a[2]))))) p++;
    }
    o.push(p);
  };
  ms.forEach((m, k) => {
    const x = T[m[1]],
      y = T[m[2]];
    if (x && y) {
      x[0] += m[3] > m[4] ? 3 : m[3] === m[4] ? 1 : 0;
      y[0] += m[4] > m[3] ? 3 : m[3] === m[4] ? 1 : 0;
      x[1] += m[3] - m[4];
      y[1] += m[4] - m[3];
      x[2] += m[3];
      y[2] += m[4];
    }
    if (m[1] === me || m[2] === me) on = true;
    if (!ms[k + 1] || ms[k + 1][0] !== m[0]) mark();
  });
  return o;
}
/* the same fixtures, the same men, different afternoons */
function again(q, me, from, t) {
  const G = S.G,
    A = power(pickXI(me, G.tac.sh, { any: 1 }), SHAPES[G.tac.sh].s),
    side = {},
    of = c => (side[c] ??= power(pickXI(c, styleOf(c).sh, { any: 1 }), SHAPES[styleOf(c).sh].s)),
    base = {},
    ms = [];
  for (const x of t) base[x.c] = [x.pts, x.f - x.a];
  for (const m of q.m) {
    if (m[3] < 0 || m[0] < from || (m[1] !== me && m[2] !== me)) continue;
    const h = m[1] === me,
      c = h ? m[2] : m[1],
      [w, d] = split(goalsFor(A, of(c), h ? 1 : -1), goalsFor(of(c), A, h ? -1 : 1)),
      f = h ? m[3] : m[4],
      a = h ? m[4] : m[3];
    base[me][0] -= f > a ? 3 : f === a ? 1 : 0;
    base[c][0] -= a > f ? 3 : f === a ? 1 : 0;
    ms.push([c, w, w + d]);
  }
  const dist = new Array(t.length + 1).fill(0),
    ids = t.map(x => x.c),
    fin = t.findIndex(x => x.c === me) + 1;
  let mp = 0,
    mpl = 0,
    as = 0;
  for (let k = 0; k < N; k++) {
    let mine = base[me][0];
    const ex = {};
    for (const [c, w, d] of ms) {
      const r = R();
      if (r < w) mine += 3;
      else if (r < d) {
        mine++;
        ex[c] = (ex[c] || 0) + 1;
      } else ex[c] = (ex[c] || 0) + 3;
    }
    let p = 1;
    for (const c of ids)
      if (c !== me) {
        const v = base[c][0] + (ex[c] || 0);
        if (v > mine || (v === mine && base[c][1] > base[me][1])) p++;
      }
    dist[p]++;
    mp += mine;
    mpl += p;
    if (p <= fin) as++;
  }
  return { dist: dist.slice(1).map(x => +(x / N).toFixed(4)), mp: +(mp / N).toFixed(1), mpl: +(mpl / N).toFixed(1), as: +(as / N).toFixed(3) };
}
export function compose(met) {
  const G = S.G,
    P = G.P,
    me = G.me,
    lg = C(me)?.lg,
    q = G.cp[lg],
    club = G.my.clubs.at(-1);
  if (!q || !q.teams.includes(me)) return null;
  const t = Z.tab(lg),
    row = t.find(x => x.c === me),
    all = [];
  for (const id in G.cp) if (G.cp[id].t !== 'F') for (const m of G.cp[id].m) if (m[3] >= 0 && m[0] >= club.from && (isMe(m[1]) || isMe(m[2]))) all.push([m, id]);
  if (all.filter(x => x[1] === lg).length < 5) return null;
  const sq = G.sq[me].filter(i => P.apps[i]),
    n = all.length,
    by = (f, l = sq) => l.reduce((a, b) => (a == null || f(b) > f(a) ? b : a), null),
    top = by(i => P.gls[i] * 1000 - P.mins[i] / 100),
    reg = sq.filter(i => P.apps[i] >= Math.max(5, n * 0.4)),
    best = by(avgRat, reg.length ? reg : sq),
    kid = by(avgRat, sq.filter(i => age(i) < 21.5 && P.apps[i] > 7 && i !== best)),
    say = ([m, id]) => {
      const h = isMe(m[1]);
      return `${h ? m[3] : m[4]}–${h ? m[4] : m[3]} ${h ? 'at home to' : 'away at'} ${C(h ? m[2] : m[1]).s}`;
    },
    gap = ([m]) => (isMe(m[1]) ? 1 : -1) * (m[3] - m[4]),
    gl = ([m]) => m[3] + m[4],
    s = [...all].sort((a, b) => gap(b) - gap(a) || gl(b) - gl(a)),
    big = gap(s[0]) > 0 ? s[0] : null,
    bad = gap(s.at(-1)) < 0 ? [...s].reverse()[0] : null;
  /* how far we got in everything else */
  const cups = [];
  for (const id in G.cp) {
    const c = G.cp[id];
    if (c.t === 'L' || c.t === 'F' || !c.rd) continue;
    let r = null,
      tie = null;
    for (const x of c.rd) {
      const z = x.ties.find(z => z[0] === me || z[1] === me);
      if (z) {
        r = x;
        tie = z;
      }
    }
    if (c.win === me) cups.push([c.name, 'Won it', 1]);
    else if (tie) {
      const o = tie[0] === me ? tie[1] : tie[0];
      if (tie[4] >= 0 && tie[4] !== me) cups.push([c.name, r.n === 'Final' ? `Lost the final to ${C(o).s}` : `Out in the ${r.n.toLowerCase()}, to ${C(o).s}`, 0]);
    } else if (c.t === 'E' && c.teams.includes(me)) cups.push([c.name, `${CAP(ord(Z.tab(id).findIndex(x => x.c === me) + 1))} in the league phase, and out`, 0]);
  }
  const al = G.album.filter(a => a.d >= club.from && a.d > G.day - 365),
    pic = (big && al.find(a => a.d === big[0][0])) || al[0],
    y = q.y ?? seasonOf(G.day);
  return {
    y: L(lg).cal === 'S' ? String(y) : seasonName(y),
    c: me,
    lg,
    ln: q.name,
    pl: Z.place(me),
    n: t.length,
    pts: row.pts,
    rec: [row.w, row.d, row.l, row.f, row.a],
    aim: G.aim.s,
    ok: met(t.map(x => x.c)),
    line: climb(q, me),
    ...again(q, me, club.from, t),
    calls: { n: G.hs.n, pts: +(+G.hs.pts).toFixed(2), lp: +(+(G.hs.lp ?? G.hs.pts)).toFixed(2) },
    best: G.hs.sb?.t || null,
    worst: G.hs.sw?.t || null,
    champ: C(t[0].c).s,
    top: top != null && P.gls[top] ? [name(top), P.gls[top]] : null,
    man: best != null ? [name(best), +avgRat(best).toFixed(2), P.apps[best]] : null,
    kid: kid != null ? [name(kid), +avgRat(kid).toFixed(2), P.apps[kid]] : null,
    big: big ? say(big) : null,
    bad: bad ? say(bad) : null,
    cups,
    fin: { ...G.fin },
    pic: pic?.id || null,
    cap: pic?.cap || ''
  };
}
