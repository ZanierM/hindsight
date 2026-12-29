// What sort of man he is. Fourteen things, made up from who he is and how old he is, so everybody in the world has them and nobody has to be
// saved twice. None of it is true of the real people whose names are in here. Most of it you don't know until you've watched him, talked to
// him, or seen him lose.
import { S, hash, age, clamp } from './core.js';
export const TR = ['amb', 'loy', 'pro', 'tem', 'lea', 'ada', 'con', 'det', 'pre', 'cst', 'inj', 'eth', 'com', 'med'];
const K = Object.fromEntries(TR.map((k, i) => [k, i]));
export const TNAME = {
  amb: 'Ambition',
  loy: 'Loyalty',
  pro: 'Professionalism',
  tem: 'Temperament',
  lea: 'Leadership',
  ada: 'Adaptability',
  con: 'Confidence',
  det: 'Determination',
  pre: 'Big occasions',
  cst: 'Consistency',
  inj: 'Knocks',
  eth: 'Work ethic',
  com: 'Competitiveness',
  med: 'With the press'
};
/* one to twenty, ten and a half being most people. For knocks, high is bad */
export function trait(i, k) {
  const n = K[k];
  if (k === 'inj') return clamp(Math.round(1.5 + hash(i, 206) * 18), 1, 20);
  const G = S.G,
    y = age(i) - 25,
    ab = G.P.ab[i] / 10;
  let v = 10.5 + (hash(i, 210 + n) + hash(i, 250 + n) - 1) * 10.5;
  if (k === 'lea') v += clamp(y * 0.55, -4.5, 4.5);
  else if (k === 'pro') v += clamp(y * 0.2, -2, 2) + (ab > 80 ? 1 : 0);
  else if (k === 'tem' || k === 'pre' || k === 'med') v += clamp(y * 0.22, -2, 2.5);
  else if (k === 'amb') v += clamp(-y * 0.25, -3, 2) + (ab > 82 ? 1 : 0);
  else if (k === 'con') v += (ab > 84 ? 1.5 : 0) + ((G.P.form[i] || 65) - 65) * 0.07;
  else if (k === 'det' && ab > 80) v += 0.8;
  return clamp(Math.round(v + (G.tr?.[i]?.[k] || 0)), 1, 20);
}
/* what he learns, or picks up from somebody, stays with him */
export function grow(i, k, d) {
  const t = ((S.G.tr ||= {})[i] ||= {});
  t[k] = clamp(Math.round(((t[k] || 0) + d) * 10) / 10, -5, 5);
}
/* in words. The middle ones are most of us and aren't worth a line */
const SAY = {
  amb: [
    'Would play here until the lights go out',
    'In no hurry to be anywhere else',
    'Wants to get on',
    'Wants all of it, by Thursday'
  ],
  loy: ['Keeps a bag packed', 'Picks up when the phone rings', 'Sticks with people', "You'd need a crowbar to move him"],
  pro: ['Thinks stretching is for cats', 'Relaxed about training', 'First in, last out', 'Weighs his porridge'],
  tem: ['Goes off like a toaster', 'Wears it all on the outside', 'Hard to wind up', 'Nobody has ever seen him annoyed'],
  lea: ['Happy at the back of the queue', 'Keeps himself to himself', 'People listen to him', 'Runs the room'],
  ada: [
    'Likes his own bed, his own peg and his own country',
    'Takes a while to settle',
    'Settles quickly',
    'At home anywhere with grass'
  ],
  con: ['Talks himself out of things', "Needs telling he's good", 'Backs himself', 'Has never doubted himself, even that time'],
  det: ['His head goes down', 'Can drift out of it', 'Keeps going', 'Would chase a bus and catch it'],
  pre: ['Goes quiet before the big ones', 'Prefers a small crowd', 'Likes a big night', 'The bigger the better'],
  cst: [
    'Brilliant or invisible',
    'Some weeks yes, some weeks no',
    "You know what you'll get",
    'The same every week, like bin day'
  ],
  inj: ['Made of fence posts', 'Hardly ever out', 'Picks up knocks', 'Anneke has a chair with his name on it'],
  eth: ['Economical', 'Paces himself', 'Grafts', 'Never stops'],
  com: ['Takes defeat very well', "Doesn't mind who gets the credit", 'Hates losing', 'Turns the warm-up into a cup final'],
  med: [
    'Says what he thinks to anybody with a microphone',
    'Not keen on cameras',
    'Good with the press',
    'Can talk for an hour and say nothing'
  ]
};
export const band = v => (v < 5 ? 0 : v < 8 ? 1 : v > 16 ? 3 : v > 13 ? 2 : -1);
export const inWords = (i, k) => {
  const b = band(trait(i, k));
  return b < 0 ? null : SAY[k][b];
};
/* ---- what you've found out */
export const known = (i, k) => !!((S.G.kn?.[i] || 0) & (1 << K[k]));
export const howMany = i => {
  let n = 0,
    v = S.G.kn?.[i] || 0;
  while (v) {
    n += v & 1;
    v >>= 1;
  }
  return n;
};
/* find out about one thing, or about a few you didn't know. Says which */
export function learn(i, what = 1) {
  const G = S.G,
    o = [];
  G.kn ||= {};
  if (typeof what === 'string') {
    if (!known(i, what)) o.push(what);
  } else {
    /* the things that stick out are noticed first */
    const l = TR.filter(k => !known(i, k)).sort(
      (a, b) => (band(trait(i, a)) < 0) - (band(trait(i, b)) < 0) || hash(i, 300 + K[a]) - hash(i, 300 + K[b])
    );
    o.push(...l.slice(0, what));
  }
  for (const k of o) G.kn[i] = (G.kn[i] || 0) | (1 << K[k]);
  return o;
}
/* everything worth saying about him that you know */
export const about = i => TR.filter(k => known(i, k) && inWords(i, k)).map(k => ({ k, t: inWords(i, k), v: trait(i, k) }));
