// The young ones: what each of them's working on, who turned out late, who never turned out, and what the whole building's been worth.
import { S, C, F, POS, PNAME, name, last, age, clamp, hash, isMe, money, month, year, suits, chance } from './core.js';
import { trait } from './mind.js';

/* 0 pace, 1 stamina, 2 strength, 3 air, 4 tackling, 5 reading, 6 passing, 7 vision, 8 touch, 9 crossing, 10 finishing, 11 long shots, 12 nerve, 13 work, 14 movement, 16 stops, 17 crosses */
export const WORK = {
  all: { n: 'A bit of everything', d: 'Gets better at football. Quickest way to do that.' },
  legs: { n: 'Legs and lungs', d: 'Faster, stronger, tireder.', up: [0, 1, 2], dn: [7, 8] },
  ball: { n: 'On the ball', d: 'Passing, touch, and looking up.', up: [6, 7, 8], dn: [2, 4] },
  goal: { n: 'In front of goal', d: 'Two hundred shots, then the cones go home.', up: [10, 12, 14], dn: [4, 5], no: [0, 2] },
  stop: { n: 'Stopping people', d: 'Tackling, heading, and standing in the right place.', up: [3, 4, 5], dn: [7, 10] },
  keep: { n: 'Shots and crosses', d: 'Pat kicks things at him.', up: [16, 17, 12], dn: [6], gk: 1 },
  pos: { n: 'Another position', d: 'Slower at everything else while he learns it.' }
};
export const plan = i => S.G.kid?.[i];
/* the position next door, if he hasn't already got it */
const DOOR = { 1: [3, 2, 7], 2: [4, 1], 3: [1, 2, 8], 4: [5, 2], 5: [4, 6], 6: [5, 9], 7: [8, 9, 1], 8: [7, 9, 3], 9: [7, 6, 8] };
export const doors = i => (DOOR[S.G.P.p1[i]] || []).filter(p => suits(i, p) < 0.96).slice(0, 2);
export const can = i =>
  Object.keys(WORK).filter(
    k =>
      (S.G.P.p1[i] === 0 ? !['goal', 'stop', 'pos'].includes(k) : k !== 'keep') &&
      (k !== 'pos' || (S.G.P.p3[i] > 90 && doors(i).length))
  );
export function set(i, k, p) {
  const G = S.G,
    was = G.kid?.[i];
  (G.kid ||= {})[i] = { k, d: G.day, ab: was?.ab ?? G.P.ab[i], d0: was?.d0 ?? G.day, ...(k === 'pos' ? { p: +p, n: 0 } : {}) };
}
/* what it does to how fast he comes on */
export const rate = i => {
  const k = plan(i)?.k;
  return !k ? 1 : k === 'all' ? 1.1 : k === 'pos' ? 0.8 : 1;
};
/* the first of the month: somebody holds a clipboard next to him */
export function monthly() {
  const G = S.G,
    P = G.P,
    out = [];
  for (const q in G.kid || {}) {
    const i = +q,
      x = G.kid[q];
    if (P.club[i] !== G.me || (age(i) > 23 && x.k !== 'pos') || P.flag[i] & F.GONE) {
      if (P.par[i] !== G.me) delete G.kid[q];
      continue;
    }
    const W_ = WORK[x.k],
      v = 0.3 + (C(G.me).tr - 50) * 0.003 + (trait(i, 'eth') + trait(i, 'pro') - 21) * 0.012;
    if (W_.up) {
      const z = ((G.kq ||= {})[i] ||= {});
      for (const a of W_.up) z[a] = clamp(Math.round(((z[a] || 0) + v) * 100) / 100, -3, 5);
      for (const a of W_.dn) z[a] = clamp(Math.round(((z[a] || 0) - v * 0.3) * 100) / 100, -3, 5);
      /* he's got as much out of it as there is */
      if (!x.full && W_.up.every(a => z[a] >= 5)) {
        x.full = 1;
        out.push({
          from: 'pat',
          t: `${last(i)} has finished that`,
          b: `There's nothing more I can teach ${name(i)} about ${{ legs: 'running', ball: 'the ball', goal: 'the goal', stop: 'stopping people', keep: 'keeping it out' }[x.k]}. He knows it all. He's started telling me. Give him something else to do.`,
          i
        });
      }
    } else if (x.k === 'pos') {
      x.n += 1 + (trait(i, 'ada') - 10) * 0.05 - (age(i) > 25 ? 0.2 : 0);
      if (x.n >= 7 && P.p3[i] > 90) {
        if (P.p2[i] > 90) P.p2[i] = x.p;
        else P.p3[i] = x.p;
        G.kid[q] = { ...x, k: 'all' };
        out.push({
          from: 'pat',
          t: `${last(i)} can play ${PNAME[POS[x.p]].toLowerCase()}`,
          b: `It's taken seven months and a lot of pointing, but ${name(i)} knows where a ${PNAME[POS[x.p]].toLowerCase()} stands. Put him there and he won't look round for help. Much.`,
          i
        });
      }
    }
  }
  return out;
}
export const mine = () =>
  S.G.sq[S.G.me].filter(i => age(i) < 22 && S.G.P.par[i] < 0).sort((a, b) => S.G.P.pot[b] - S.G.P.pot[a] || a - b);
/* better, worse or the same since we started looking */
export const gone_ = i => {
  const x = plan(i);
  return x ? (S.G.P.ab[i] - x.ab) / 10 : 0;
};
/* the four of the year Pat walks round with a cup of tea and has a look at them all */
export function quarterly() {
  const G = S.G,
    P = G.P,
    l = mine().filter(i => plan(i) && G.day - plan(i).d0 > 80);
  if (l.length < 2) return null;
  const s = l.map(i => [i, gone_(i)]).sort((a, b) => b[1] - a[1]),
    [a, u] = s[0],
    [b, v] = s.at(-1);
  return {
    from: 'pat',
    t: 'The young ones',
    b: `I've been round them with a cup of tea. ${name(a)} has come on the most. ${u > 3 ? "He's a different player." : u > 1 ? 'You can see it from here.' : "Not that you'd notice without your glasses."} ${v < 0.4 ? `${name(b)} hasn't moved. ${P.st[b] < 3 && P.apps[b] < 5 ? "He hasn't played, either, and those two things have met." : trait(b, 'eth') < 8 ? 'He thinks training is something that happens to other people.' : "It's not for want of trying. Some of them wait."}` : `Even ${last(b)} is a bit better.`}`,
    i: a,
    go: 'kids'
  };
}

// ---------- nobody knows. That's the job
/* one in fourteen is slow to start, and it can't be seen from the outside until it happens */
export const late = i => hash(i, 1407) < 0.07;
/* what he might become moves about, both ways. It goes up for the ones who play and work, and down for the ones who were going to be brilliant */
export function drift(i, a, play) {
  if (a > 27 || !chance(a < 20 ? 0.05 : a < 23 ? 0.06 : 0.04)) return 0;
  const w = (trait(i, 'pro') + trait(i, 'eth') - 21) * 0.11 + (play - 0.42) * 1.9,
    l = late(i) ? (a > 21 ? 2.6 : -0.6) : -0.3;
  return w + l;
}
/* when a body starts to answer back. Not the same day for everybody */
export const turns = i => (hash(i, 1408) - 0.5) * 3.2;

// ---------- the ones who came through here
export function intake(l) {
  const G = S.G,
    y = year(G.day);
  G.grad ||= {};
  for (const i of l) G.grad[i] = { c: G.me, y, pot: G.P.pot[i], a0: 0, n: name(i) };
}
export function worth(c = S.G.me) {
  const G = S.G,
    P = G.P,
    r = { n: 0, st: 0, sold: 0, l: [] };
  for (const q in G.grad || {}) {
    const g = G.grad[q],
      i = +q;
    if (g.c !== c) continue;
    /* somebody else is wearing his number now */
    if (G.names[i] !== g.n) continue;
    r.n++;
    const f = G.deals.filter(d => d[1] === i && d[2] === c).reduce((x, d) => Math.max(x, d[4] || 0), g.f || 0);
    if (f) g.f = f;
    if (P.club[i] === c) g.u = P.capps[i];
    r.st += g.u || 0;
    r.sold += f;
    r.l.push([i, g.u || 0, f, g.y]);
  }
  r.l.sort((a, b) => b[1] + b[2] / 2e5 - a[1] - a[2] / 2e5);
  return r;
}
export function yearly() {
  const w = worth(),
    G = S.G;
  if (w.n < 6) return null;
  const [i, u, f] = w.l[0];
  return {
    from: 'nish',
    t: 'What the academy has been worth',
    b: `${w.n} lads have come up since you got here. Between them they've played ${w.st} times for us and we've sold ${w.sold ? `${money(w.sold)} worth of them` : 'none of them'}.\n\n${u > 10 || f ? `The best of them is ${name(i)}: ${f ? `sold for ${money(f)}` : `${u} matches`}. ` : ''}${w.st > 60 || w.sold > 5e6 ? "I worked out what it would have cost to buy that. I've left the number with the chair and he's gone for a lie-down." : "It hasn't paid for the goalposts yet. It takes about six years. Everybody who builds one is gone by then."}`,
    go: 'kids'
  };
}
