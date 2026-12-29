// What goes on whether you're looking or not: the club nobody fancied, the one that ran out of road, the country that's suddenly good, and what everybody's copying this year.
import { S, C, L, R, clamp, hash, chance, pick, year, seasonName } from './core.js';
import { IDEAS, idea } from './rivals.js';

/* the season's just finished. Who did what nobody said they would, and which ideas it was done with */
export function judge(id, t) {
  const G = S.G,
    n = t.length,
    w = (G.wire ||= { y: year(G.day), up: [], dn: [], id: {} });
  if (w.y !== year(G.day)) G.wire = { y: year(G.day), up: [], dn: [], id: {} };
  const q = G.wire,
    top = L(id).tier === 1;
  t.forEach((c, k) => {
    const x = C(c),
      m = x.mgr,
      v = (x.exp - k - 1) / n;
    if (m && !m.care && G.day - m.since > 200) {
      const i = idea(m),
        key = i && Object.keys(IDEAS).find(z => IDEAS[z] === i);
      if (key) {
        const e = (q.id[key] ||= [0, 0]);
        e[0] += v;
        e[1]++;
      }
    }
    if (!top) return;
    if (k < 4 && x.exp > Math.max(6, n * 0.4)) q.up.push([c, k + 1, x.exp, id]);
    if (x.exp < 4 && k >= n * 0.45) q.dn.push([c, k + 1, x.exp, id]);
  });
}
/* 1 July: who's got a good one coming, and who hasn't */
export function newYear(y, note) {
  const G = S.G;
  /* a chance, not a promise. The players still have to do it */
  for (const id in G.lg) {
    const l = G.lg[id];
    if (l.tier !== 1 || id === 'EUR' || !chance(0.34)) continue;
    const c = l.teams.map(C).filter(c => c.id !== G.me && c.exp > l.teams.length * 0.3 && c.exp < l.teams.length * 0.75);
    if (c.length) pick(c).gold = y;
  }
  if (chance(0.45)) {
    const c = G.clubs.filter(c => c.id !== G.me && c.rep > 79 && c.lg !== 'EUR' && !(c.slide >= y - 6));
    if (c.length) {
      const x = pick(c);
      x.slide = y + 2;
      note({ k: 'slide', c: x.id, d: G.day });
    }
  }
  if (!G.boom || G.boom.to < y) {
    if (chance(0.5)) {
      const l = [
        'Norway',
        'Japan',
        'Morocco',
        'Ecuador',
        'Senegal',
        'United States',
        'Turkey',
        'Sweden',
        'Colombia',
        'Austria',
        'Mexico',
        'Australia',
        'Croatia',
        'Serbia',
        'Scotland',
        'Denmark',
        'Chile',
        'Greece',
        'Nigeria',
        'South Korea',
        'Switzerland'
      ].filter(n => S.nat.includes(n) && n !== G.boom?.n);
      G.boom = { n: pick(l), from: y, to: y + 4 };
      note({ k: 'boom', n: G.boom.n, d: G.day });
    }
  }
  /* everybody copies whoever it worked for */
  const l = Object.entries(G.wire?.id || {})
    .filter(([, e]) => e[1] > 12)
    .map(([k, e]) => [k, e[0] / e[1], e[1]])
    .sort((a, b) => b[1] - a[1]);
  if (l.length > 2 && l[0][0] !== G.fad?.k) {
    G.fad = { k: l[0][0], y, out: l.at(-1)[0] };
    note({ k: 'fad', i: G.fad.k, d: G.day });
  }
}
/* how the good year and the bad one feel from the inside */
export const wind = c => (c.gold === S.G.year ? 1.7 : c.slide >= S.G.year ? -1.1 : null);
/* a chairman's read something. Two in five of them want the thing that worked */
export const think = def => (S.G.fad && chance(0.4) ? S.G.fad.k : def());
export const crop = nat => (S.G.boom && S.nat[nat] === S.G.boom.n && S.G.boom.to >= S.G.year ? 1 : 0);
const TH = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
/* July, and there are eleven pages to fill */
export function letter() {
  const G = S.G,
    q = G.wire,
    near = c => C(c).rep,
    l = [];
  if (!q || q.told || q.y !== year(G.day)) return null;
  q.told = 1;
  const u = q.up.sort((a, b) => near(b[0]) - near(a[0]) || b[2] - a[2]).slice(0, 2),
    d = q.dn.sort((a, b) => near(b[0]) - near(a[0])).slice(0, 2);
  for (const [c, k, e, id] of u)
    l.push(
      `${C(c).s} finished ${TH(k)} in ${L(id).name}. ${k === 1 ? `They've won it. Nobody had them down for better than ${TH(e)}.` : `We said ${TH(e)}. We've had a letter about it.`}`
    );
  for (const [c, k, , id] of d)
    l.push(`${C(c).s} came ${TH(k)} in ${L(id).name}. People are walking past the ground quite slowly.`);
  if (G.fad?.y === year(G.day))
    l.push(
      `Everybody wants a manager who ${IDEAS[G.fad.k].t}. A year ago it was going out of fashion. I wrote that. I'd like you to forget I wrote that.`
    );
  if (G.boom?.from === year(G.day))
    l.push(`I'm told to keep an eye on ${G.boom.n}. There's something in the water, or there's finally some water.`);
  if (l.length < 2) return null;
  return {
    from: 'pike',
    t: 'My review of the year',
    b: `Before you read it in the paper, and before my editor takes the jokes out.\n\n${l.join('\n\n')}`,
    pull: 'review'
  };
}
