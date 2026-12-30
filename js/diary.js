// What happened to each of them while you were there. Only things that did happen, written down on the day.
import { S, C, F, clamp, money, seasonOf } from './core.js';
import { avgRat } from './squad.js';
import * as RM from './room.js';

/* how long a thing is worth remembering. The small ones go first when the page is full */
const KEEP = {
  in: 9,
  up: 9,
  debut: 9,
  out: 9,
  free: 9,
  won: 9,
  cap: 8,
  broke: 8,
  kept: 8,
  goal1: 8,
  ms: 8,
  final: 9,
  season: 7,
  hat: 7,
  new: 7,
  strip: 7,
  bad: 6,
  loan: 6,
  home: 6,
  blocked: 6,
  hero: 5,
  song: 9,
  vow: 5,
  better: 5,
  worse: 5,
  stand: 4,
  red: 5,
  nine: 4,
  talk: 2,
  dropped: 1
};
const MAX = 60;
/* old memories that were already being kept, under their old names */
const FROM = {
  promise: null,
  kept: null,
  broke: null,
  signed: 'in',
  sold: 'out',
  released: 'free',
  renewed: 'new',
  captain: 'cap',
  stripped: 'strip',
  praise: null,
  telling: null,
  mate: null,
  cold: 'cold',
  lowball: null
};
export function log(i, k, x) {
  const G = S.G;
  if (!G?.my || i == null || i < 0) return;
  const l = ((G.dy ||= {})[i] ||= []);
  /* the same thing isn't news twice in a day */
  if (l.some(e => e[0] === G.day && e[1] === k && e[3] === (x ?? null))) return;
  l.push([G.day, k, G.me, x ?? null]);
  if (l.length > MAX) {
    let b = 0;
    for (let j = 1; j < l.length - 6; j++) if ((KEEP[l[j][1]] ?? 3) < (KEEP[l[b][1]] ?? 3)) b = j;
    l.splice(b, 1);
  }
}
/* things the rest of the game already remembers, passed along */
export const heard = (i, w, x) => {
  const k = w in FROM ? FROM[w] : w;
  if (k) log(i, k, x);
};
/* how many he's played, scored and made for you */
export const tally = i => S.G.dn?.[i] || [0, 0, 0];

/* after a proper match */
export function match(st, o) {
  const G = S.G,
    P = G.P,
    v = st.v,
    me = st.me,
    big = o.last ? 1 : 0;
  for (const q of st.f.rs) {
    if (q.s !== me) continue;
    const i = q.i,
      n = ((G.dn ||= {})[i] ||= [0, 0, 0]),
      a = q.a,
      g = a[o.G],
      as = Math.round(a[o.A]);
    if (!n[0] && (P.since[i] || 0) >= (G.my.clubs.at(-1)?.from ?? 0)) log(i, 'debut', [o.opp, o.sc]);
    if (!n[1] && g) log(i, 'goal1', [o.opp, o.sc]);
    n[0]++;
    n[1] += g;
    n[2] += as;
    if ([50, 100, 200, 300].includes(n[0])) log(i, 'ms', n[0]);
    if (g >= 3) log(i, 'hat', [o.opp, g]);
    else if (big && g) log(i, 'final', [o.opp, o.comp]);
    if (a[o.R]) log(i, 'red', o.opp);
    else if (q.r >= 9 && !g) log(i, 'nine', [o.opp, +q.r.toFixed(1)]);
    if (P.inj[i] - G.day > 20) log(i, 'bad', P.inj[i] - G.day);
  }
}
/* the first of the month: has he come on, gone off, or changed his mind about what he is? */
export function monthly() {
  const G = S.G,
    P = G.P,
    z = (G.dz ||= {});
  for (const i of G.sq[G.me]) {
    const s = P.par[i] >= 0 ? null : RM.standing(i),
      q = z[i];
    if (!q) {
      z[i] = [P.ab[i], s];
      continue;
    }
    const d = P.ab[i] - q[0];
    if (Math.abs(d) >= 25) {
      log(i, d > 0 ? 'better' : 'worse', [Math.round(q[0] / 10), Math.round(P.ab[i] / 10)]);
      q[0] = P.ab[i];
    }
    if (s && q[1] && s !== q[1]) log(i, 'stand', s);
    q[1] = s;
  }
  for (const k in z) if (P.club[k] !== G.me && P.par[k] !== G.me) delete z[k];
}
/* the last day of the season, before the counters go back to nought */
export function season() {
  const G = S.G,
    P = G.P;
  for (const i of G.sq[G.me])
    if (P.apps[i] > 2)
      log(i, 'season', [
        seasonOf(G.day),
        P.apps[i],
        P.p1[i] ? P.gls[i] : P.cs[i],
        P.ast[i],
        +avgRat(i).toFixed(1),
        P.p1[i] ? 0 : 1
      ]);
  /* and people who went years ago get a paragraph, not a book */
  for (const k in G.dy || {}) {
    const l = G.dy[k];
    if (P.club[k] === G.me || P.par[k] === G.me || G.day - l.at(-1)[0] < 700 || l.length < 9) continue;
    G.dy[k] = l
      .slice()
      .sort((a, b) => (KEEP[b[1]] ?? 3) - (KEEP[a[1]] ?? 3) || b[0] - a[0])
      .slice(0, 8)
      .sort((a, b) => a[0] - b[0]);
  }
}
/* a save from before anybody wrote this down */
export function mend() {
  const G = S.G;
  if (!G?.my || G.dy) return;
  G.dy = {};
  const d = G.day,
    me = G.me;
  for (const k in G.mem || {})
    for (const [w, day, c, x] of G.mem[k]) {
      G.day = day;
      G.me = c;
      if (['kept', 'broke'].includes(w)) log(+k, w, 'start');
      else heard(+k, w, x);
    }
  G.day = d;
  G.me = me;
}
const W_ = {
  start: 'a start',
  run: 'five starts',
  pos: 'his own position back',
  deal: 'a new contract',
  sell: 'he could go for a fair price',
  loan: 'a loan',
  band: 'the armband',
  sign: 'a signing',
  plan: 'a plan of his own'
};
const TALK = {
  ask: 'how he is',
  praise: 'how well he’s playing',
  telling: 'how he’s been playing',
  lift: 'getting his form back',
  work: 'his training',
  slack: 'his training',
  omit: 'why he’s not in the team',
  time: 'how much he’ll play',
  role: 'playing somewhere else',
  learn: 'learning a new position',
  away: 'leaving',
  deal: 'a new contract',
  loan: 'going on loan',
  plan: 'what he works on',
  old: 'looking after a young one',
  lead: 'leading',
  disc: 'that red card',
  help: 'how he’s settling',
  sorry: 'something you got wrong',
  room: 'the dressing room'
};
const ST_ = {
  star: 'He thinks he’s a star',
  first: 'He expects to start now',
  squad: 'He sees himself as one of the squad',
  kid: 'Still learning',
  fringe: 'He knows he’s on the edge of it'
};
/* one entry, in words */
export function tell(e) {
  const [, k, , x] = e,
    c = i => C(i)?.s || 'somebody',
    v = x?.[0] != null && Array.isArray(x) ? c(x[0]) : '';
  return (
    {
      in: () => `Signed${x ? ` for ${money(x)}` : ', for nothing'}`,
      up: () => 'Came up from the academy',
      debut: () => `First match, against ${v}, ${x[1]}`,
      goal1: () => `First goal, against ${v}`,
      ms: () => `${x} matches`,
      hat: () => `${x[1] === 3 ? 'A hat-trick' : `${x[1]} goals`} against ${v}`,
      final: () => `Scored in the final: ${x[1]}`,
      red: () => `Sent off against ${c(x)}`,
      nine: () => `${x[1]} out of ten against ${v}`,
      hero: () => 'Scored the winner',
      song: () => 'They wrote him a song',
      bad: () => `A bad injury. ${Math.round(x / 7)} weeks`,
      better: () => `Got better: ${x[0]} to ${x[1]}`,
      worse: () => `Slipped: ${x[0]} to ${x[1]}`,
      stand: () => ST_[x] || '',
      season: () =>
        `${x[0]}/${String(x[0] + 1).slice(2)}: ${x[1]} matches, ${x[2] || 'no'} ${x[5] ? 'clean sheet' : 'goal'}${x[2] === 1 ? '' : 's'}, average ${x[4]}`,
      won: () => `Won it: ${x}`,
      new: () => 'Signed a new contract',
      vow: () => `You promised him ${W_[x] || 'something'}`,
      kept: () => `You kept your word: ${W_[x] || 'a promise'}`,
      broke: () => `You broke your word: ${W_[x] || 'a promise'}`,
      talk: () => `You talked about ${TALK[x] || 'things'}`,
      cap: () => 'You made him captain',
      vice: () => 'You made him vice-captain',
      strip: () => 'You took the armband off him',
      loan: () => `Went on loan to ${c(x)}`,
      home: () => `Called back from ${c(x)}`,
      out: () => `Sold${x ? ` for ${money(x)}` : ''}`,
      free: () => 'You let him go',
      blocked: () => 'You stopped him moving to a bigger club',
      dropped: () => 'You took him off early',
      cold: () => 'You showed him the door and the window',
      lowball: () => 'You made a silly offer for him'
    }[k]?.() || ''
  );
}
