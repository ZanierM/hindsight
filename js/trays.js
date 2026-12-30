// Where the letters go. Sheila's trays: who it's from, what it's about, whether it's waiting for you, and everything else about the same man.
import { S, name } from './core.js';
import * as RM from './room.js';

export const TRAYS = [
  ['ask', 'Wants an answer'],
  ['all', 'Everything'],
  ['men', 'Players'],
  ['train', 'Training'],
  ['med', 'Medical'],
  ['deal', 'Transfers'],
  ['scout', 'Scouting'],
  ['board', 'Board'],
  ['press', 'Media'],
  ['staff', 'Staff'],
  ['old', 'Put away']
];
export const TN = Object.fromEntries(TRAYS);
/* which letters are allowed to stop the whistle. The big ones always are */
export const BELLS = [
  ['men', 'Players', 1],
  ['deal', 'Transfers', 1],
  ['board', 'The board', 1],
  ['med', 'Anneke', 1],
  ['train', 'Training', 0],
  ['scout', 'Scouting', 0],
  ['press', 'The press', 0],
  ['staff', 'Staff and biscuits', 0]
];
export const bell = k => S.G.bell?.[k] ?? BELLS.find(b => b[0] === k)?.[2] ?? 0;
export const ring = (k, v) => ((S.G.bell ||= {})[k] = v ? 1 : 0);
export function tray(m) {
  if (m.bid != null || m.go === 'deal' || m.go === 'reg') return 'deal';
  if (m.go === 'kids') return 'train';
  if (m.iv || m.up || m.from === 'chair') return 'board';
  if (m.from === 'anneke') return 'med';
  if (m.from === 'frank' || m.rep) return 'scout';
  if (m.from === 'pike') return 'press';
  if (m.talk || m.vw || m.go === 'contracts') return 'men';
  if (m.i != null && m.from === name(m.i)) return 'men';
  if (['pat', 'nish', 'sheila', 'bev'].includes(m.from)) return m.i != null && m.from === 'pat' ? 'men' : 'staff';
  /* another club's notepaper */
  if (S.G.clubs.some(c => c.n === m.from)) return 'deal';
  return 'staff';
}
export const wants = m => !!m.ch && !m.done;
/* does it stop the days going by? */
/* a kettle can wait on the desk by itself. Things that happen to be funny never stop the week */
export const stops = m => !!(m.big || m.stop || (m.ch && !m.sid && (m.bid != null || bell(tray(m)))));
const box = m => (m.arc ? 'old' : tray(m));
export function find({ k = 'all', q = '', old = 0 } = {}) {
  const w = q.trim().toLowerCase(),
    l = S.G.inbox.filter(m =>
      k === 'old' ? m.arc : (w || !m.arc) && (k === 'all' || (k === 'ask' ? wants(m) : box(m) === k || (w && tray(m) === k)))
    );
  const o = !w
    ? l
    : l.filter(m =>
        `${RM.post.who?.(m.from) || m.from} ${m.t} ${m.b} ${m.i != null ? name(m.i) : ''} ${m.said?.join(' ') || ''}`
          .toLowerCase()
          .includes(w)
      );
  return o.slice().sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || (old ? a.id - b.id : b.id - a.id));
}
export const count = k =>
  S.G.inbox.filter(m => !m.arc && (k === 'ask' ? wants(m) : (k === 'all' || tray(m) === k) && (!m.read || wants(m)))).length;
/* the ones about the same man, or the same conversation, as one line in the tray */
const key = m => (m.i != null && ['men', 'deal'].includes(tray(m)) ? `${tray(m)}${m.i}` : m.pv != null ? 'p' + m.pv : 'm' + m.id);
export function piles(l) {
  const o = [],
    by = {};
  for (const m of l) {
    const k = key(m),
      p = by[k];
    /* only if it's still going on: a complaint in August and a testimonial in May aren't one conversation */
    if (p && Math.abs(p.at(-1).d - m.d) < 75) p.push(m);
    else o.push((by[k] = [m]));
  }
  return o;
}
/* everything there's been about him lately, letters and otherwise, oldest first */
export function story(m) {
  const G = S.G;
  if (m.i == null) {
    const l = [];
    for (let x = m; x; x = G.inbox.find(q => q.nx === x.id)) l.unshift({ d: x.d, m: x });
    for (let x = m.nx != null && G.inbox.find(q => q.id === m.nx); x; x = x.nx != null && G.inbox.find(q => q.id === x.nx))
      l.push({ d: x.d, m: x });
    return l.length > 1 ? l : [];
  }
  const l = G.inbox.filter(x => x.i === m.i && Math.abs(x.d - m.d) < 200).map(x => ({ d: x.d, m: x }));
  for (const e of G.dy?.[m.i] || [])
    if (
      Math.abs(e[0] - m.d) < 200 &&
      ['vow', 'kept', 'broke', 'new', 'in', 'out', 'loan', 'home', 'cap', 'strip', 'talk'].includes(e[1])
    )
      l.push({ d: e[0], e });
  l.sort((a, b) => a.d - b.d || (a.m ? 0 : 1) - (b.m ? 0 : 1) || (a.m && b.m ? a.m.id - b.m.id : 0));
  return l.length > 1 ? l.slice(-10) : [];
}
export const put = m => {
  m.arc = 1;
  m.read = 1;
  m.pin = 0;
};
/* nothing in here's waiting, so it can all go in the drawer */
export const tidy = l => {
  let n = 0;
  for (const m of l)
    if (!wants(m) && !m.pin && !m.arc) {
      put(m);
      n++;
    }
  return n;
};
/* Sheila goes round on a Monday: read, answered and a month old goes in the drawer by itself */
export function monday() {
  for (const m of S.G.inbox) if (!m.arc && m.read && !wants(m) && !m.pin && S.G.day - m.d > 28) put(m);
}
