// Everything you did, and how it looks from here. Nothing in this file is made up: if it isn't written down it didn't happen.
import {
  S,
  C,
  L,
  F,
  name,
  last,
  age,
  sum,
  clamp,
  money,
  value,
  fmtY,
  year,
  month,
  seasonOf,
  seasonName,
  isMe,
  hash,
  Cap
} from './core.js';
import * as Z from './season.js';
import * as W from './life.js';
import * as CA from './career.js';
import * as RV from './rivals.js';
import * as KD from './kids.js';

const plural = (n, a, b) => `${n} ${n === 1 ? a : b || a + 's'}`,
  TH = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const my = () => (S.G.my.rk ||= { m: [], men: {}, sg: [], tab: [], clip: [], club: {} });
const club = () => (my().club[S.G.me] ||= { from: S.G.my.clubs.at(-1).from, run: 0, best: 0 });

// ---------- after every match that counts
export function played(op, a, b, x) {
  const G = S.G,
    r = my(),
    c = club(),
    h = x.home ? 1 : 0,
    gap = C(op).rep - C(G.me).rep;
  /* how far it was from what anybody expected, and how much it mattered */
  const v =
    (a - b) * 1.1 +
    (a > b ? Math.max(0, gap * 0.16) : a < b ? Math.min(0, gap * 0.16) : 0) +
    (a > b ? 1 : a < b ? -1 : 0) * ((x.ko ? 0.6 : 0) + (x.last ? 3 : 0) + (RV.derby(G.me, op) ? 1.4 : 0)) +
    (h ? 0 : a > b ? 0.3 : 0);
  r.m.push([G.day, G.me, op, a, b, h, Math.round(v * 10) / 10, x.id]);
  if (r.m.length > 40) {
    const s = [...r.m].sort((p, q) => q[6] - p[6]),
      keep = new Set([...s.slice(0, 10), ...s.slice(-10), ...r.m.slice(-5)]);
    r.m = r.m.filter(m => keep.has(m));
  }
  if (a >= b) {
    c.run++;
    if (c.run > c.best) {
      c.best = c.run;
      c.bd = G.day;
    }
  } else c.run = 0;
  const z = a - b;
  if (!c.win || z > c.win[0] || (z === c.win[0] && a > c.win[1])) if (z > 0) c.win = [z, a, b, op, G.day];
  if (!c.los || -z > c.los[0]) if (z < 0) c.los = [-z, a, b, op, G.day];
  for (const i of x.xi) {
    if (i < 0) continue;
    const m = (r.men[i] ||= { n: name(i), st: 0, c: G.me });
    m.st++;
  }
  const n = Object.keys(r.men);
  if (n.length > 160) for (const i of n) if (r.men[i].st < 12 && !isMe(G.P.club[i])) delete r.men[i];
}
/* something worth cutting out. Sheila has scissors */
export function clip(h, p, w = 1) {
  const l = my().clip;
  if (l[0]?.d === S.G.day && l[0].h === h) return;
  l.unshift({ d: S.G.day, h, p, w, c: S.G.me });
  if (l.length > 30) {
    const k = l.reduce((b, x, j) => (j > 5 && x.w <= l[b].w ? j : b), l.length - 1);
    l.splice(k, 1);
  }
}

// ---------- the ones you bought
export function bought(i, f, w) {
  const G = S.G,
    l = my().sg;
  l.push({
    i,
    n: name(i),
    f: f || 0,
    w,
    d: G.day,
    c: G.me,
    a0: G.P.capps[i],
    ab: G.P.ab[i],
    lv: Math.round(W.levelOf(G.me) * 10),
    b: Math.max(1, W.budget(C(G.me)))
  });
  if (l.length > 90) {
    const s = l.map(x => [x, Math.abs(rate(x))]).sort((a, b) => a[1] - b[1]);
    l.splice(l.indexOf(s[0][0]), 1);
  }
}
export function sold(i, f) {
  const x = my().sg.findLast?.(x => x.i === i && x.out == null);
  if (!x) return;
  x.out = f || 0;
  x.a1 = S.G.P.capps[i];
  x.od = S.G.day;
}
const here = x => x.out == null && S.G.names[x.i] === x.n && (S.G.P.club[x.i] === x.c || S.G.P.par[x.i] === x.c);
/* what he gave you and what he left you with, against what he cost. In budgets, so a bargain at Barrow counts the same as one at Bayern */
export function rate(x) {
  const P = S.G.P,
    on = here(x),
    n = (on ? P.capps[x.i] : (x.a1 ?? x.a0)) - x.a0,
    back = x.out ?? (on ? value(x.i) : 0),
    good = clamp(((on ? P.ab[x.i] : x.ab) - x.lv) / 10 + 2, -3, 8);
  return (back - x.f) / x.b + n * 0.012 * good - (x.f / x.b) * (n < 12 && S.G.day - x.d > 300 ? 0.8 : 0);
}
export const did = x => {
  const P = S.G.P,
    on = here(x),
    n = (on ? P.capps[x.i] : (x.a1 ?? x.a0)) - x.a0;
  return `${x.f ? money(x.f) : 'Free'}. ${n ? plural(n, 'match', 'matches') : 'Never played'}. ${on ? `Worth ${money(value(x.i))} now` : x.out ? `Sold for ${money(x.out)}` : x.out === 0 ? 'Left for nothing' : 'Gone'}`;
};
export function signings() {
  const l = my()
    .sg.filter(x => S.G.day - x.d > 150 || x.out != null)
    .map(x => [x, rate(x)])
    .sort((a, b) => b[1] - a[1]);
  return {
    best: l
      .filter(x => x[1] > 0.1)
      .slice(0, 4)
      .map(x => x[0]),
    worst: l
      .filter(x => x[1] < -0.08)
      .slice(-4)
      .reverse()
      .map(x => x[0])
  };
}

// ---------- the night they print the table
export function season() {
  const G = S.G,
    P = G.P,
    r = my(),
    c = club(),
    id = C(G.me).lg,
    t = Z.tab(id);
  if (!t[0]?.p) return;
  const y = seasonOf(G.day),
    k = t.findIndex(x => x.c === G.me) + 1;
  r.tab.push({ y, id, me: G.me, n: G.cp[id].name, t: t.map(x => [x.c, x.p, x.f - x.a, x.pts]) });
  if (r.tab.length > 40) r.tab.shift();
  if (!c.fin || L(id).tier < c.fin[2] || (L(id).tier === c.fin[2] && k < c.fin[0])) c.fin = [k, id, L(id).tier, y];
  for (const i of G.sq[G.me]) {
    if (P.gls[i] > (c.gls?.[0] || 4)) c.gls = [P.gls[i], name(i), y];
    if (P.apps[i] > (c.app?.[0] || 9)) c.app = [P.apps[i], name(i), y];
  }
  for (const d of G.deals) {
    if (d[0] < c.from) continue;
    if (d[3] === G.me && d[4] > (c.inn?.[0] || 0)) c.inn = [d[4], name(d[1]), year(d[0])];
    if (d[2] === G.me && d[4] > (c.out?.[0] || 0)) c.out = [d[4], name(d[1]), year(d[0])];
  }
}
/* somebody very good has stopped. They put his name on the wall at headquarters */
export function retired(i) {
  const G = S.G,
    P = G.P,
    v = P.caps[i] * 0.7 + P.capps[i] + P.cgls[i] * 1.4 + Math.max(0, P.ab[i] / 10 - 70) * 6;
  if (v < 120) return;
  const l = (G.hall ||= []);
  l.push({
    n: name(i),
    y: year(G.day),
    nat: P.nat[i],
    p: P.p1[i],
    caps: P.caps[i],
    a: P.capps[i],
    g: P.cgls[i],
    v: Math.round(v),
    c: P.club[i],
    my: (G.my.rk?.men?.[i]?.st || 0) > 20 ? 1 : 0
  });
  l.sort((a, b) => b.v - a.v);
  l.length = Math.min(40, l.length);
}
export const men = (n = 5) =>
  Object.values(my().men)
    .sort((a, b) => b.st - a.st)
    .slice(0, n);
export const best = () =>
  [...my().m]
    .filter(m => m[3] > m[4])
    .sort((a, b) => b[6] - a[6])
    .slice(0, 5);
export const worst = () =>
  [...my().m]
    .filter(m => m[3] < m[4])
    .sort((a, b) => a[6] - b[6])
    .slice(0, 5);
export const rec = () => my();
export const foe = () => {
  const l = Object.entries(S.G.my.vs || {}).sort((a, b) => b[1].p - a[1].p)[0];
  return l && l[1].p > 2 ? { n: l[0], ...l[1] } : null;
};

// ---------- what's on the shelf, and why
export function shelf() {
  const G = S.G,
    r = my(),
    o = [],
    m = G.my;
  for (const c of m.clubs.slice(0, -1).slice(-4))
    o.push([
      `A mug from ${C(c.c).s}`,
      `${plural(c.p, 'match', 'matches')}. ${c.how === 'sacked' ? 'They let you keep it. It has a chip in it that wasn’t there before' : 'Sheila posted it on'}`
    ]);
  const f = men(1)[0];
  if (f?.st > 40) o.push([`${f.n}'s shirt`, `Signed. You picked him ${f.st} times, and it's the most you've picked anybody`]);
  const b = best()[0];
  if (b && b[6] > 4) o.push(['A match ball', `${C(b[1]).s} ${b[3]}, ${C(b[2]).s} ${b[4]}. ${fmtY(b[0])}. It's lost some air`]);
  const w = worst()[0];
  if (w && w[6] < -5)
    o.push([
      'A brick',
      `Through the window of the bus, the night it was ${w[4]}–${w[3]} at ${w[5] ? 'home' : C(w[2]).s}. Pat had it mounted`
    ]);
  if ((m.kn?.war || 0) > 0)
    o.push([
      'An empty cardboard box',
      `The chair had it ready. He's asked for it back ${m.kn.war > 1 ? 'more than once' : 'twice'}`
    ]);
  if ((m.der?.[0] || 0) > 2)
    o.push(['A scarf in the wrong colours', `From somebody who lost a bet. ${plural(m.der[0], 'derby', 'derbies')} won`]);
  const g = KD.worth?.(G.me);
  if (G.me >= 0 && g?.l?.[0]?.[1] > 30)
    o.push(['A very small pair of boots', `${name(g.l[0][0])}'s, from the academy. He's played ${g.l[0][1]} times since`]);
  if (Math.abs(m.hsp || 0) > 3)
    o.push([
      `A graph in a frame`,
      `From Nish. ${(m.hsp || 0) > 0 ? 'It goes up' : "It goes down. He says it's still a lovely graph"}`
    ]);
  for (const x of (G.hall || []).filter(h => h.my).slice(0, 2))
    o.push([`${x.n}'s armband`, `He stopped in ${x.y}. He left it on your desk and didn't say anything`]);
  return o;
}

// ---------- the last one
/* the paper on the day you stop. Every line of it comes out of the drawer */
export function obit() {
  const G = S.G,
    m = G.my,
    r = my(),
    P_ = sum(m.clubs.map(c => c.p)),
    W_ = sum(m.clubs.map(c => c.w)),
    D_ = sum(m.clubs.map(c => c.d)),
    a = m.clubs[0],
    z = m.clubs.at(-1),
    yrs = Math.max(1, Math.round((G.day - m.start) / 365)),
    k = CA.known(),
    sg = signings(),
    b = best()[0],
    w = worst()[0],
    f = men(1)[0],
    e = foe(),
    cups = m.hon.filter(x => !/^Manager of the/.test(x.n)),
    H = cups.length,
    cl = [...new Set(m.clubs.map(c => c.c))],
    o = [];
  const h = H > 6 ? `The end of ${m.n}` : H ? `${m.n} calls it a day` : `${m.n} has stopped`;
  o.push(
    `${m.n} has retired from football management after ${plural(yrs, 'year')}, ${plural(P_, 'match', 'matches')} and ${H ? plural(H, 'trophy', 'trophies') : 'no trophies'}. ${m.sacks ? `${m.sacks === 1 ? 'One chairman' : `${m.sacks} chairmen`} once said ${m.sacks === 1 ? 'he was' : 'they were'} making the right decision.` : 'Nobody ever sacked him, which is rarer than winning things.'}`
  );
  o.push(
    `It began at ${C(a.c).s} on ${fmtY(a.from)}. ${
      cl.length > 1
        ? `It took in ${cl
            .slice(1)
            .map(c => C(c).s)
            .join(', ')
            .replace(/, ([^,]*)$/, ' and $1')}.`
        : 'It ended there, too. There was only ever the one.'
    } ${P_ ? `He won ${W_}, drew ${D_} and lost ${P_ - W_ - D_}, and could describe most of them from the third minute.` : 'He never picked a team. He says he had one in mind.'}`
  );
  if (H) {
    const n = {};
    for (const x of cups) (n[x.n] ||= []).push(x.y);
    o.push(
      `He won ${Object.entries(n)
        .map(
          ([q, y]) =>
            `${q}${y.length > 1 ? ` ${['', '', 'twice', 'three times', 'four times', 'five times'][y.length] || y.length + ' times'}` : ''} (${y.join(', ')})`
        )
        .join('; ')}.`
    );
  }
  if (b)
    o.push(
      `People will talk about ${C(b[1]).s} ${b[3]}, ${C(b[2]).s} ${b[4]}, on ${fmtY(b[0])}.${w ? ` He would rather they didn't talk about ${fmtY(w[0])}, when it was ${w[3]}–${w[4]} ${w[5] ? 'at home to' : 'at'} ${C(w[2]).s}.` : ''}`
    );
  if (f)
    o.push(
      `Nobody played for him more than ${f.n}, whom he picked ${f.st} times.${e ? ` Nobody stood in the other dugout more than ${e.n}: ${plural(e.p, 'meeting')}, ${e.w} won, ${e.l} lost, and one conversation about parking.` : ''}`
    );
  if (sg.best[0] || sg.worst[0])
    o.push(
      `${sg.best[0] ? `His best signing was ${sg.best[0].n}. ${did(sg.best[0])}.` : ''}${sg.worst[0] ? ` He'd rather not discuss ${sg.worst[0].n}. ${did(sg.worst[0])}.` : ''}`.trim()
    );
  if (k.length)
    o.push(
      `He'll be remembered as a manager who ${k.map(x => ({ kids: 'played the kids', goals: 'thought four-three was a perfectly good score', tight: 'was very hard to score against', trade: 'sold players for more than he paid', spend: 'spent it', room: 'players would have run through a wall for', over: 'got more out of teams than was in them', box: 'was never more dangerous than when somebody had a box ready', calls: 'usually shouted the right thing', press: 'had people hunted down', deep: 'waited for you to make a mistake, and brought sandwiches', keep: 'would have kept the ball until the ground was sold', long: 'got it forward and worried about it later', brave: 'always went looking for another one', tink: 'could never leave a team alone', same: 'picked the same eleven until they qualified for a pension', word: 'did what he said he would', liar: 'said a lot of things', stays: 'stayed' })[x.k]).join(', and who ')}.`
    );
  o.push(
    `${Math.abs(m.hsp || 0) < 1 ? "His analyst has been through every decision he ever made and says that, added together, they came to nothing. He says that's much better than most people." : (m.hsp || 0) > 0 ? `His analyst has been through every decision he ever made. Added together they were worth ${(m.hsp || 0).toFixed(1)} points more than leaving it to his assistant. The analyst cried. He says it was the screen.` : `His analyst has been through every decision he ever made. Added together they cost ${Math.abs(m.hsp || 0).toFixed(1)} points. "But what would we have talked about?" said the analyst.`}`
  );
  o.push(
    `Pat Dunmore, who sat next to him, was asked for a word. "He was all right," said Pat Dunmore, and then he had to go and check on something in the van.`
  );
  return { h, p: o };
}
