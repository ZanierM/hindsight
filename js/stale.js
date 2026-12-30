// Questions that have answered themselves. A letter's only waiting for you while the thing it's about is still true: once the match has been
// played, or he's been picked, or somebody else has bought him, Sheila writes on the bottom what happened and puts it in the tray.
import { S, C, F, last, isMe, fitNow, pick } from './core.js';
import { STORY } from './stories.js';
import * as RM from './room.js';
import * as W from './life.js';
import * as Z from './season.js';

const rows = Object.fromEntries(STORY.filter(s => s.if).map(s => [s.id, s.if]));
const DONE = {
  omit: [
    "He's been picked since. He's folded the letter up and put it in his shoe.",
    "You've played him. He'd like it known that he never said anything."
  ],
  kid: ['He got on. He has told everybody, including the man who did the telling.'],
  cameo: ['He got a proper game. He came in to say never mind, and stayed for a biscuit.'],
  place: ["He's back where he plays. He's stopped drawing the pitch for you."],
  hooked: ['You left him on. He looked at the board every time it went up, but you left him on.'],
  slump: ['He scored, or played as if he might. Nobody has mentioned it, in case it stops.'],
  payslip: ["He's stopped looking at other people's envelopes. For now."],
  adrift: ["He's been seen at somebody's barbecue. He held the tongs."],
  wing: ["They've sorted it out themselves. You can hear the older one explaining things."],
  row: ["They've made it up. Nobody knows how. One of them has a new mug."],
  revolt: ["It's gone quiet out there. Whatever they were going to say, they've stopped wanting to."],
  morale: ["He says it's better than it was, and you can tear that one up."],
  leak: ['Whatever was going to be said has been said, or nobody cares any more.'],
  bigger: ["He's unpacked his bag. Pat says it was mostly socks."],
  grand: ['The moment passed. So did the captain, on his way to the car.'],
  farewell: ["That's been settled somewhere else."]
};
const PLAYED = {
  pike: [
    'The match was played while she waited. She asked the opposition the same question, and they answered it.',
    "It was about a match that's finished. She's crossed it out and written “was unavailable”.",
    'She went to print without you. You “could not be reached”, which is true of the car park.'
  ],
  bus: ['They got there. Nobody will say how.'],
  x: ['It was about Saturday, and Saturday has been.']
};
/* why nobody needs an answer any more, or nothing if they do */
export function over(m, c) {
  const G = S.G,
    P = G.P,
    i = m.i,
    mine = i != null && P.club[i] === G.me;
  if (m.kick != null && Z.runOf(G.me, 6).some(([x]) => x[0] === m.kick)) return pick(PLAYED[m.from] || PLAYED[m.sid] || PLAYED.x);
  if (m.bid != null) {
    const b = G.bids.find(b => b.id === m.bid);
    if (b && b.st === 0 && mine) return null;
    return mine
      ? `${m.c != null ? C(m.c).s : 'They'} have stopped asking.`
      : `${last(i)} has gone, so there's nothing left to sell.`;
  }
  const act = k => m.ch.some(x => x[2]?.do === k);
  if (act('lendhim')) {
    if (!mine || P.par[i] >= 0) return `${last(i)} isn't here to be borrowed.`;
    if (!W.windowOpen()) return 'The window shut. They borrowed somebody from down the road.';
    if (!fitNow(i)) return `${last(i)} is hurt. They've asked for a different one, with two legs.`;
    if (P.lst[i]) return "You've put him up for sale since. They only had bus fare.";
  }
  if (act('snap') && !W.windowOpen()) return 'The window shut on it.';
  if (act('nowhere') && !mine) return `He's gone. She printed the photograph instead.`;
  if (act('join')) {
    if (m.c === G.me) return "You're already there.";
    const at = C(m.c)?.mgr;
    if (at && !at.care && G.day - m.d > 2 && !G.jobs.some(j => j.c === m.c)) return `${C(m.c).s} have given it to ${at.n}.`;
  }
  if (act('glove') && G.sq[G.me].filter(j => P.p1[j] === 0 && fitNow(j)).length > 1)
    return "We've got two now. Pat has sat down.";
  if (act('jab') && m.ch[0][2].c != null && G.day - m.d > 4)
    return 'She found something else to put in the space. It was an advert for gutters.';
  if (m.vw && i != null && !mine) return `${last(i)} doesn't work here any more.`;
  if (m.talk && i != null) {
    if (!mine) return `${last(i)} doesn't work here any more. You can hear the pegs.`;
    if (G.day - m.d > 1 && !c.men().has(m.talk + ':' + i)) {
      if (!fitNow(i)) return `${last(i)} is hurt. He says it can wait, and so can he, because he's lying down.`;
      if (G.vow?.[i]) return "You've given him your word about something since. He's waiting to see.";
      const h = (G.room?.h || []).filter(q => q.d >= m.d),
        on = h.some(q => q.s?.includes(i) || (q.b && i in q.b));
      if (['omit', 'kid', 'cameo', 'place', 'hooked', 'slump'].includes(m.talk) && !on)
        return "He says it doesn't matter now. He said it to the floor.";
      return pick(DONE[m.talk] || ["He says it doesn't matter now."]);
    }
  }
  /* the weather's changed, or you've won one */
  if (m.sid && rows[m.sid] && G.day - m.d > 2)
    try {
      if (!rows[m.sid](c.now()))
        return pick([
          "That's sorted itself out.",
          "It isn't like that any more, so nobody needs to do anything about it.",
          'Pat says never mind, it stopped.'
        ]);
    } catch {}
  return null;
}
/* go through the tray. Returns the ones that went in the bin, so whoever wrote them can be told */
export function tidy(now) {
  const G = S.G,
    out = [];
  if (!G || G.me < 0) return out;
  let q = null,
    x = null;
  const c = {
    men: () => (q ||= new Set(RM.queue(1).map(a => a.k + ':' + a.i))),
    now: () => (x ||= now())
  };
  for (const m of G.inbox) {
    if (!m.ch || m.done) continue;
    const y = over(m, c);
    if (!y) continue;
    m.done = m.read = 1;
    m.gone = 1;
    m.said = ['', y];
    m.sd = G.day;
    /* being picked is an answer, and he took it as one */
    if (
      m.talk &&
      ['omit', 'kid', 'cameo', 'place', 'hooked'].includes(m.talk) &&
      DONE[m.talk].includes(y) &&
      G.P.club[m.i] === G.me
    )
      G.P.mor[m.i] = Math.min(96, G.P.mor[m.i] + 3);
    if (m.bid != null) {
      const b = G.bids.find(b => b.id === m.bid);
      if (b?.st === 0) b.st = -1;
    }
    out.push(m);
  }
  return out;
}
