// Frank and his two cousins. What they know depends on where they've been, and what they say depends on who they are.
import { S, C, name, last, age, clamp, hash, isMe, Cap } from './core.js';
import * as W from './life.js';
import * as PP from './threads.js';

export const PLACES = [
  { k: 'isles', n: 'Britain', cc: 'gb sc ie wa gi' },
  { k: 'low', n: 'France and the Low Countries', cc: 'fr be nl lu' },
  { k: 'iber', n: 'Spain and Portugal', cc: 'es pt ad' },
  { k: 'med', n: 'Italy and the Adriatic', cc: 'it hr si rs ba al gr cy' },
  { k: 'mid', n: 'Germany and the middle', cc: 'de at ch pl cz sk hu' },
  { k: 'north', n: 'Scandinavia', cc: 'dk no se fi is lv lt' },
  { k: 'east', n: 'Turkey and the East', cc: 'tr ua ro bg md ge am az kz il' },
  { k: 'south', n: 'South America', cc: 'br ar co cl' },
  { k: 'usa', n: 'North America', cc: 'us mx' },
  { k: 'far', n: 'Asia and Australia', cc: 'sa jp au' }
];
const AT = {};
PLACES.forEach((p, j) => p.cc.split(' ').forEach(c => (AT[c] = j)));
const FAR = new Set([7, 8, 9]);
/* a man without a club is wherever his passport's from */
export const placeOf = i => {
  const c = S.G.P.club[i];
  return c >= 0 ? (AT[C(c).cc] ?? 6) : home();
};
export const home = () => (S.G.me >= 0 ? (AT[C(S.G.me).cc] ?? 0) : 0);
export const MEN = [
  { n: 'Frank', from: 'frank', eye: 1, lean: 0, t: 'Good judge. Likes them tall.' },
  { n: 'Cousin Derek', from: 'Cousin Derek', eye: 1.5, lean: 1.3, t: "Sees the best in people. That's the trouble." },
  {
    n: 'Cousin Moira',
    from: 'Cousin Moira',
    eye: 0.7,
    lean: -0.9,
    t: 'Never smiles. Rarely wrong. Hates everybody by about a point.'
  }
];
/* what we start with: our own country, and as much of the rest as the name over the door opens */
const base = j => {
  const h = home(),
    r = C(S.G.me).rep;
  return j === h ? 80 : clamp(FAR.has(j) !== FAR.has(h) ? 4 + (r - 55) * 0.9 : 14 + (r - 55) * 1.1, 4, 55);
};
export function net() {
  const G = S.G;
  if (!G.net || G.net.c !== G.me)
    G.net = {
      c: G.me,
      v: PLACES.map((_, j) => Math.round(base(j))),
      at: [home(), home(), home()],
      ok: G.net?.ok || [0, 0, 0],
      n: G.net?.n || [0, 0, 0]
    };
  return G.net;
}
export const knows = j => net().v[j];
export const word = v => (v > 74 ? 'Inside out' : v > 54 ? 'Well' : v > 34 ? 'A bit' : v > 16 ? 'Barely' : 'Not at all');
/* petrol, and a hotel with a kettle */
export const cost = j =>
  j === home() ? 0 : Math.round(clamp(W.wageCap(C(S.G.me)) * (FAR.has(j) ? 0.012 : 0.006), 150, 40000) / 50) * 50;
export function post(k, j) {
  net().at[k] = j;
}
export function weekly() {
  const G = S.G,
    n = net();
  let t = 0;
  for (let j = 0; j < PLACES.length; j++) {
    const m = n.at.filter(a => a === j).length,
      b = base(j);
    n.v[j] = m ? Math.min(98, n.v[j] + (100 - n.v[j]) * 0.045 * Math.sqrt(m)) : n.v[j] > b ? Math.max(b, n.v[j] - 0.5) : n.v[j];
  }
  for (const a of n.at) t += cost(a);
  C(G.me).bank -= t;
}
/* would anybody have mentioned him to us this week? */
export const word_ = i => hash(i, 7000 + Math.floor(S.G.day / 7)) < 0.12 + (knows(placeOf(i)) / 100) * 0.95;

// ---------- a trip
export function send(i) {
  const G = S.G,
    n = net(),
    busy = new Set(G.scout.map(t => t.s ?? 0)),
    j = placeOf(i),
    seen = G.rp?.[i]?.s || [];
  if (G.scout.length >= 3 || G.scout.some(t => t.i === i)) return null;
  /* whoever's already there, and hasn't already told us */
  const k = [0, 1, 2]
    .filter(k => !busy.has(k) && !seen.includes(k))
    .sort((a, b) => (n.at[a] === j ? 0 : 1) - (n.at[b] === j ? 0 : 1) || a - b)[0];
  if (k == null) return null;
  const there = n.at[k] === j;
  G.scout.push({
    i,
    s: k,
    by:
      G.day +
      Math.max(
        1,
        (there ? 2 : FAR.has(j) ? 6 : 4) +
          Math.floor(hash(i, G.day) * 2) -
          (PP.good('frank') ? 1 : 0) +
          (PP.cold('frank') ? 1 : 0)
      )
  });
  return MEN[k];
}
export const again = i => {
  const r = S.G.rp?.[i];
  return !!r && fresh(i) && r.s.length < 2 && r.w > 1.2;
};
export const fresh = i => {
  const r = S.G.rp?.[i];
  return !r || S.G.day - r.d < 330;
};
/* what he came back with. He believes it. That isn't the same as it being right */
export function look(i, k) {
  const G = S.G,
    P = G.P,
    m = MEN[k],
    v = knows(placeOf(i)),
    sd = clamp((3.4 - v * 0.024) * m.eye, 0.6, 4.4) * (age(i) < 20 ? 1.25 : 1),
    /* two throws, so most of them land near the middle */
    z = (hash(i, 8100 + k) + hash(i, 8200 + k) + hash(i, 8300 + k) - 1.5) * 2,
    tall = k === 0 ? clamp(((P.ht[i] || 181) - 182) * 0.14, -1.6, 2.2) : 0,
    e = z * sd + m.lean + tall,
    r = ((G.rp ||= {})[i] ||= { s: [], e: 0, w: 0, d: 0 }),
    q = r.s.length;
  if (q && !fresh(i)) {
    r.s = [];
    r.e = 0;
  }
  r.e = Math.round(((r.e * r.s.length + e) / (r.s.length + 1)) * 100) / 100;
  r.w = Math.round((r.s.length ? sd * 0.72 : sd) * 100) / 100;
  r.s.push(k);
  r.d = G.day;
  return { r, v, m };
}
export const sure = w =>
  w < 1.3
    ? "I'd put my car on it."
    : w < 2.1
      ? "I'm fairly sure."
      : w < 3
        ? "I wouldn't swear to it."
        : "I'm guessing, if I'm honest. I don't know the place.";
/* he's one of ours now, so we'll find out */
export function bought(i) {
  const r = S.G.rp?.[i];
  if (r && r.s.length) (S.G.rv ||= []).push({ i, d: S.G.day, e: r.e, s: r.s.at(-1) });
}
const GOT = [
  [
    e => `I told you he was better than that. He was better than that when I saw him. I may have been looking at the other lad.`,
    e =>
      `I undersold him. He's a good bit better than I said. I'd like it in writing that I'm sorry, and I'd like it in writing that I found him.`
  ],
  [
    e => `I thought he was smashing. He was very polite. I see now that isn't the same thing.`,
    e => `Told you! Well, I told you less than this, but in the same direction.`
  ],
  [e => `He's worse than I said. I didn't think there was room.`, e => `He's better than I reported. It won't happen again.`]
];
export function daily() {
  const G = S.G,
    out = [],
    n = net();
  for (const x of G.rv || [])
    if (G.day - x.d >= 40 && !x.x) {
      x.x = 1;
      if (G.P.club[x.i] !== G.me) continue;
      n.n[x.s]++;
      if (Math.abs(x.e) < 1.8) n.ok[x.s]++;
      else if (Math.abs(x.e) >= 2.6)
        out.push({
          from: MEN[x.s].from,
          t: `About ${last(x.i)}`,
          b: `${name(x.i)} has been here six weeks and everybody's had a proper look. ${GOT[x.s][x.e > 0 ? 0 : 1](x.e)}`,
          i: x.i
        });
    }
  if (G.rv) G.rv = G.rv.filter(x => !x.x);
  /* old reports go in the bin, or this drawer won't shut */
  if (G.day % 30 === 0) for (const i in G.rp || {}) if (G.day - G.rp[i].d > 700) delete G.rp[i];
  return out;
}
