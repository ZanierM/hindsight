// Another summer. One club as it really was, its two divisions as they really were, and everybody else made up. The facts are in the data, not in here.
import { S, C, F, name, last, clamp, level, madeUp, resetPool, pool, money } from './core.js';
import * as W from './life.js';
import * as Z from './season.js';

export const list = world => Object.fromEntries(world).past || [];
/* the same map with different names on it */
export function dress(w, o) {
  const clubs = w.clubs.map(c => [...c]),
    ids = {},
    all = new Set([...o.A, ...o.B].map(x => x[0]));
  const free = [];
  clubs.forEach((c, i) => {
    if (c[3] !== o.a && c[3] !== o.b) return;
    if (all.has(c[1])) ids[c[1]] = i;
    else free.push(i);
  });
  const copy = {};
  for (const n in o.new) {
    const [full, k, kit, gr, cap] = o.new[n];
    let i = free.shift();
    if (i == null) {
      /* one more than there's room for: somebody else's players, under another name */
      i = clubs.length;
      copy[i] = ids[o.B[6 + Object.keys(copy).length][0]];
      clubs.push([]);
    }
    clubs[i] = [full, n, k, o.b, kit, gr, cap, 70, o.cc];
    ids[n] = i;
  }
  for (const n in o.gr) {
    if (ids[n] == null) continue;
    clubs[ids[n]][5] = o.gr[n][0];
    clubs[ids[n]][6] = o.gr[n][1];
  }
  for (const [l, id] of [
    [o.A, o.a],
    [o.B, o.b]
  ])
    for (const [n, v] of l) {
      clubs[ids[n]][3] = id;
      clubs[ids[n]][7] = n === o.me ? o.rep : v / 10 + 1.5;
    }
  /* everybody else goes back to the division they were in. One comes up, whoever's in the way goes down to where he came from */
  const div = Object.fromEntries(w.leagues.map(l => [l.id, [...l.teams]])),
    by = {};
  clubs.forEach((c, i) => c[1] && (by[c[1]] ??= i));
  const at = i => Object.keys(div).find(l => div[l].includes(i)),
    lv = {};
  for (const n in o.lv || {}) if (by[n] != null && ids[n] == null) lv[by[n]] = o.lv[n];
  for (const l in o.want_ || {}) {
    const want = new Set(o.want_[l].map(n => by[n]));
    for (const i of want) {
      const from = at(i);
      if (i == null || !from || from === l) continue;
      const out = div[l].find(j => !want.has(j));
      if (out == null) break;
      div[l][div[l].indexOf(out)] = i;
      div[from][div[from].indexOf(i)] = out;
      clubs[i][3] = l;
      clubs[out][3] = from;
    }
  }
  /* the ones nobody has written down are as good as the division they've landed in */
  for (const l in o.want_ || {}) {
    const v = div[l]
      .map(i => lv[i])
      .filter(Boolean)
      .sort((a, b) => a - b);
    div[l].forEach((i, k) => (lv[i] ??= (v[0] || 640) - 6 - (k % 5) * 3));
  }
  for (const i in lv) clubs[i][7] = lv[i] / 10 + 1.5;
  for (const n in o.gr) if (ids[n] == null && by[n] != null) [clubs[by[n]][5], clubs[by[n]][6]] = o.gr[n];
  const leagues = w.leagues.map(l =>
      l.id === o.a
        ? { ...l, teams: o.A.map(x => ids[x[0]]) }
        : l.id === o.b
          ? { ...l, teams: o.B.map(x => ids[x[0]]) }
          : { ...l, teams: div[l.id] }
    ),
    inn = o.A.map(x => ids[x[0]]),
    was = new Set([...Object.values(ids)]),
    euro = {};
  let k = 0;
  if (o.eu) {
    /* the ones who'd really qualified, then whoever's left from countries nobody watches */
    const got = new Set(),
      home = new Set([...Object.keys(o.want_ || {}), o.a, o.b]),
      spare = Object.values(w.euro)
        .flatMap(e => e.teams)
        .filter(c => !was.has(c) && !home.has(clubs[c][3]));
    for (const id in w.euro) {
      const t = (o.eu[id] || []).map(n => ids[n] ?? by[n]).filter(c => c != null && !got.has(c) && got.add(c));
      for (const c of [
        ...w.euro[id].teams.filter(c => spare.includes(c)),
        ...spare,
        ...inn,
        ...div.ENG1,
        ...div.ESP1,
        ...div.GER1,
        ...div.FRA1
      ])
        if (t.length < w.euro[id].teams.length && !got.has(c)) {
          got.add(c);
          t.push(c);
        }
      euro[id] = { ...w.euro[id], teams: t };
    }
  } else
    for (const id in w.euro)
      euro[id] = { ...w.euro[id], teams: w.euro[id].teams.map(c => (was.has(c) ? inn[k++ % inn.length] : c)) };
  return { ...w, clubs, leagues, euro, ded: Object.entries(o.ded).map(([n, v]) => [ids[n], v, 1]), ids, copy, lv, me: ids[o.me] };
}
export function crowd(csv, w, o) {
  const [head, ...rows] = csv.split('\n'),
    back = 2026 - o.y,
    out = [head],
    by = {};
  for (const r of rows) {
    if (!r) continue;
    const c = r.split(',');
    if (+c[6] === w.me) continue;
    if (+c[11] === w.me) c[11] = '';
    c[10] = Math.max(o.y - 1999, +c[10] - back);
    c[20] = 0;
    (by[c[6]] ||= []).push(c);
    out.push(c.join(','));
  }
  for (const to in w.copy)
    for (const c of by[w.copy[to]] || []) out.push([...c.slice(0, 6), to, ...c.slice(7, 11), '', ...c.slice(12)].join(','));
  for (const r of o.rows) out.push(r.replace('@', w.me));
  return out.join('\n');
}
/* new names for everybody who wasn't there, and every side as good as it was */
export function settle(w, o) {
  const G = S.G,
    P = G.P,
    me = w.me;
  pool();
  for (let i = 0; i < G.np; i++)
    if (P.club[i] !== me) {
      G.names[i] = madeUp(P.nat[i]);
      P.flag[i] &= ~F.REAL;
    }
  resetPool();
  const list = [...o.A, ...o.B].filter(x => x[1]).map(([n, v]) => [w.ids[n], v]);
  for (const c in w.lv || {}) list.push([+c, w.lv[c]]);
  for (const l in o.cut || {})
    for (const c of G.lg[l]?.teams || []) {
      list.push([c, Math.round(level(c) * 10) + o.cut[l]]);
      C(c).rep = clamp(C(c).rep + o.cut[l] / 10, 35, 95);
    }
  for (const [c, v] of list) {
    for (let k = 0; k < 3; k++) {
      const d = Math.round(v - level(c) * 10);
      for (const i of G.sq[c]) {
        P.ab[i] = clamp(P.ab[i] + d, 350, 915);
        P.pot[i] = clamp(P.pot[i] + d, P.ab[i], 940);
      }
    }
  }
  for (const [c, n] of w.ded) (G.cp[G.clubs[c].lg].ded ||= {})[c] = n;
  G.past.me = me;
  G.past.t = o.open;
  G.past.want = o.want.map(n => G.names.indexOf(n));
}
export const story = () => (S.G.past && S.G.me === S.G.past.me ? S.G.past : null);
/* July. Everybody else has noticed who's playing in the second division */
export function daily() {
  const p = story(),
    G = S.G,
    P = G.P;
  if (!p?.want?.length || G.day < 5 || G.day % 5) return;
  const i = p.want.shift();
  if (P.club[i] !== G.me) return;
  const l = G.clubs
    .filter(c => c.rep > 82 && c.id !== G.me && c.lg !== C(G.me).lg && c.bud > W.ask(i) * 0.6)
    .sort((a, b) => b.rep - a.rep);
  if (l.length) W.offer(l[Math.floor(l.length * 0.3)].id, i);
}
/* the end of a season, next to the one that happened */
export function turn(pl, t) {
  const p = story(),
    G = S.G;
  if (!p || !t) return null;
  p.n = (p.n || 0) + 1;
  if (p.n !== 1) return null;
  const r = p.real,
    d = t.pts - r.pts;
  return {
    from: 'nish',
    t: 'The one that happened',
    b: `I've got the real one here. ${r.w} won, ${r.d} drawn, ${r.l} lost, ${r.pts} points after the nine came off, and top. We were ${pl === 1 ? 'top too' : `${pl}${pl === 2 ? 'nd' : pl === 3 ? 'rd' : 'th'}`}, with ${t.pts}. ${d > 3 ? "So that's better than history. I've checked it twice. I'd leave it there, but I know you." : d > -6 ? "So it's about the same. You've gone to a lot of trouble to do what they did." : 'So history did it better. History had the same players.'}\n\nThey didn't win the league again until ${r.title}. I'm only saying.`,
    big: 1
  };
}
export function won(y) {
  const p = story();
  if (!p || p.done) return null;
  p.done = 1;
  return {
    from: 'pat',
    t: "It's back where it was",
    b: `Champions. From where they put us. The real lot took until ${p.real.title}, and we've done it in ${y}${y < p.real.title ? ', which makes us early' : y > p.real.title ? ", so we're a bit late" : ', to the year'}.\n\nThe captain hasn't said anything. He's folded his shirt up very carefully and put it on the seat next to him.`,
    big: 1
  };
}
