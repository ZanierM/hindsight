// Three men, one table, no agreement. Pat says whether he'd fit, Frank says whether he can play, Nish says whether it adds up. You decide, and it's remembered.
import { S, C, F, POS, PNAME, name, last, age, value, clamp, jobLevel, suits, money, quals, isMe } from './core.js';
import { SHAPES, avgRat } from './squad.js';
import * as W from './life.js';
import * as G_ from './game.js';
import * as DL from './deal.js';

const plural = (n, a, b) => `${n} ${n === 1 ? a : b || a + 's'}`;
const of = (l, i) => l[(i * 7 + S.G.day) % l.length],
  low = p => PNAME[POS[p]].toLowerCase();
/* where he'd go in the side Pat's got on the wall, and who'd be sitting next to Pat instead */
function pat(i) {
  const G = S.G,
    P = G.P,
    off = G_.guess(i).mid - P.ab[i] / 10,
    sl = SHAPES[G.tac.sh].s;
  let b = null;
  for (let j = 0; j < 11; j++) {
    const p = sl[j].p;
    if (suits(i, p) < 0.93) continue;
    /* the best man in the building for it, whoever's in the team this week */
    const m = G.sq[G.me].reduce(
        (x, k) => (suits(k, p) > 0.93 && jobLevel(k, p) > (x == null ? -1 : jobLevel(x, p)) ? k : x),
        null
      ),
      d = jobLevel(i, p) + off - (m == null ? 40 : jobLevel(m, p));
    if (!b || d > b.d) b = { p, m, d };
  }
  const t = G.tac;
  if (!b)
    return {
      v: -1,
      t: `He's a ${low(P.p1[i])}. We don't play with one. We could change the shape for him, and I could change my name.`
    };
  const q = quals(i),
    seen = G_.know(i) > 1,
    M = b.m == null ? '' : last(b.m);
  if (seen && t.press > 0 && P.p1[i] > 3 && q[13] < 58 && b.d < 5)
    return {
      v: -1,
      t: `You want them running at people for ninety minutes. I've watched him, and he prefers to be there when it arrives.`
    };
  if (seen && t.line > 0 && P.p1[i] === 2 && q[0] < 55)
    return {
      v: -1,
      t: `We defend on halfway and he turns like a wardrobe on the stairs. Somebody will knock it over him and that'll be that.`
    };
  if (b.d > 2)
    return {
      v: 1,
      t: M
        ? of(
            [
              `Straight in at ${low(b.p)}. ${M} won't like it, and that never hurt ${M}.`,
              `He plays, ${M} sits with me. I'd take that.`
            ],
            i
          )
        : `We haven't got a ${low(b.p)}. That's a point in his favour.`
    };
  if (b.d > -1.5)
    return {
      v: age(i) < (b.m != null ? age(b.m) : 40) - 3 ? 1 : 0,
      t:
        age(i) < (b.m != null ? age(b.m) : 40) - 3
          ? `Not much between him and ${M} today. But ${M} won't be ${Math.floor(age(b.m))} for ever, and he's been trying.`
          : `He's ${M} with a different haircut. Do we need two?`
    };
  return {
    v: age(i) < 21 && b.d > -7 ? 0 : -1,
    t:
      age(i) < 21 && b.d > -7
        ? `He'd not get past ${M} yet. I'd have him about the place, if somebody else is paying.`
        : `He's not better than ${M}. I don't know why we're all sitting here.`
  };
}
function frank(i) {
  const G = S.G,
    P = G.P,
    k = G_.know(i);
  if (k < 2)
    return {
      v: null,
      t: G.scout.some(x => x.i === i)
        ? "I'm going to see him this week. Ask me when I'm back, and I've had a wash."
        : "I haven't seen him, so I won't make it up. Not in front of Nish. Send me and I'll tell you."
    };
  const lv = W.levelOf(G.me),
    m = G_.guess(i).mid,
    h = P.ht[i] || 181,
    p = G_.pots(i),
    more = p === 'Could be anything' || p === 'A lot more to come',
    sz = h > 187 ? " And he's a proper size." : h < 174 ? " He's small, mind. I had to stand up to find him." : '';
  if (more && m > lv - 9)
    return {
      v: 1,
      t: `Never mind now. Think about him in three years. ${p === 'Could be anything' ? "I haven't written “anything” in capitals since 2009" : "There's a lot more in there"}.${sz}`
    };
  if (m > lv + 1 + (h < 174 ? 1.5 : 0))
    return { v: 1, t: of(['He can play. I stopped writing and just watched.', "Get him. I'll drive."], i) + sz };
  if (m > lv - 4)
    return {
      v: h > 187 ? 1 : 0,
      t:
        (h > 187
          ? "He's decent, and he heads it like he's cross with it."
          : "He'd do a job. I've never lost sleep over one like him, either way.") + (h > 187 ? sz : '')
    };
  return {
    v: -1,
    t: `No. I drove a long way for that and the pie was cold.${h > 187 ? ' Lovely height, though. It hurts me to say it.' : ''}`
  };
}
function nish(i) {
  const G = S.G,
    P = G.P,
    c = P.club[i],
    /* before October there's only last year to go on, and he'll say so */
    old = P.apps[i] < 8 && P.lap?.[i] > 7,
    n = old ? P.lap[i] : P.apps[i],
    r = old ? P.lrt[i] / 10 : n ? avgRat(i) : 0,
    /* seven out of ten in a harder league is worth more than seven out of ten in an easier one */
    adj = r + (c >= 0 ? (W.levelOf(c) - W.levelOf(G.me)) * 0.035 : 0),
    v = value(i),
    a = c < 0 ? 0 : DL.asking(i).v,
    dear = v > 0 ? a / v : 1,
    g = Math.floor(age(i)),
    front = P.p1[i] > 5,
    did =
      (front
        ? old
          ? `${plural(P.lgl[i], 'goal')} in ${n}`
          : `${plural(P.gls[i], 'goal')} and ${plural(P.ast[i], 'assist')} in ${n}`
        : `${r.toFixed(1)} over ${plural(n, 'match', 'matches')}`) + (old ? ' last season' : '');
  if (n < 8) {
    /* no football to count, but there's always a price */
    const h = n ? `He's played ${n === 1 ? 'once' : `${n} times`}` : "He hasn't played";
    if (a > 0 && dear > 1.3)
      return {
        v: -1,
        t: `${h} this season, so there's nothing to count. There is a price, though: ${money(a)} for ${money(v)} of player. I can count that.`
      };
    if (a > 0 && dear < 0.92 && g < 30)
      return {
        v: 1,
        t: `${h} this season, so I can't tell you if he's any good. I can tell you he's ${money(v)} of player for ${money(a)}. I like it when that happens.`
      };
    return { v: null, t: `${h} this season. That's not a sample, that's an anecdote. Ask me again when he's done eight.` };
  }
  let s = adj > 7.05 ? 1 : adj > 6.65 ? 0 : -1,
    t =
      s > 0
        ? `${did}. ${c >= 0 && C(c).lg !== C(G.me).lg ? "I've allowed for the league. " : ''}He's good at the things that last.`
        : s === 0
          ? `${did}. That's the middle of the graph. I've got a lot of people in the middle of the graph.`
          : `${did}${adj < r - 0.15 ? ', and that was in an easier league' : ''}. I tried it three ways and he's below the line in all of them.`;
  if (dear > 1.45) {
    s--;
    t += ` They want ${money(a)} and I make him ${money(v)}.`;
  } else if (dear && dear < 0.95) {
    s++;
    t += ` And at ${money(a)} he's cheap. I make him ${money(v)}.`;
  }
  if (g > 30 && a > 0) {
    s--;
    t += ` He's ${g}, so whatever we pay, we won't see it again.`;
  }
  return { v: clamp(s, -1, 1), t };
}
export const VOICE = { pat, frank, nish };
const rec = k => S.G.my.mt?.[k];
/* sit them down. What they say today is what they said */
export function meet(i) {
  const G = S.G,
    v = {},
    t = {};
  for (const k in VOICE) {
    const r = VOICE[k](i);
    v[k] = r.v;
    t[k] = r.t;
  }
  const l = Object.values(v).filter(x => x != null);
  if (l.length) {
    G.mt = (G.mt || []).filter(m => m.i !== i || m.in);
    G.mt.unshift({ i, d: G.day, v, lv: Math.round(W.levelOf(G.me) * 10), ab: G.P.ab[i], me: G.me });
    G.mt.length = Math.min(G.mt.length, 40);
  }
  const up = l.filter(x => x > 0).length,
    dn = l.filter(x => x < 0).length;
  return {
    v,
    t,
    rec: Object.fromEntries(Object.keys(VOICE).map(k => [k, rec(k)?.[1] > 1 ? rec(k) : null])),
    sum:
      up && dn
        ? 'They look at each other, and then they all look at you.'
        : up > 1
          ? 'They agree. Pat asks for it to be written down.'
          : dn > 1
            ? "Nobody wants him. That's never stopped a manager before."
            : "They've had a biscuit each and they're waiting for you."
  };
}
export function signed(i, o) {
  const m = S.G.mt?.find(m => m.i === i && S.G.day - m.d < 60);
  if (!m) return;
  m.in = 1;
  m.a0 = S.G.P.capps[i];
  m.fee = o?.T ? DL.total(o.T) : o?.fee || 0;
  if (o?.loan) m.loan = 1;
  return m;
}
/* ten months on: how did he do, and who said so */
function after(m) {
  const G = S.G,
    P = G.P,
    i = m.i,
    a = P.ab[i] / 10,
    lv = W.levelOf(G.me);
  if (P.flag[i] & F.GONE || m.me !== G.me) return null;
  if (m.in) {
    const n = P.capps[i] - m.a0,
      sold = G.deals.findLast?.(d => d[1] === i && d[2] === G.me && d[0] > m.d);
    if (m.loan)
      return n > 14
        ? { ok: 1, t: `${name(i)} played ${n} times for us` }
        : n < 6
          ? { ok: 0, t: `${name(i)} played ${n === 1 ? 'once' : n ? `${n} times` : 'no football at all'} for us` }
          : null;
    if (sold && sold[4] > m.fee * 1.25)
      return { ok: 1, t: `We paid ${money(m.fee)} for ${name(i)} and sold him for ${money(sold[4])}` };
    if (sold)
      return sold[4] < m.fee * 0.7 ? { ok: 0, t: `We paid ${money(m.fee)} for ${name(i)} and got ${money(sold[4])} back` } : null;
    if (P.club[i] !== G.me && P.par[i] !== G.me) return null;
    if (n >= 20 && a > lv - 2.5) return { ok: 1, t: `${name(i)} has played ${n} times since we signed him, and we'd miss him` };
    if (a - m.ab / 10 > 3) return { ok: 1, t: `${name(i)} is a much better player than the one we signed` };
    if (n < 12)
      return {
        ok: 0,
        t: `${name(i)} has played ${n === 1 ? 'once' : n ? `${n} times` : 'no football at all'} since we signed him`
      };
    return a < lv - 4 ? { ok: 0, t: `${name(i)} hasn't been good enough` } : null;
  }
  if (P.club[i] < 0 || isMe(P.club[i])) return null;
  const c = C(P.club[i]).s;
  if (a > lv + 1.5 && a > m.ab / 10 + 1.5) return { ok: 1, t: `We didn't sign ${name(i)}. He's at ${c}, and he's got better` };
  if (a < m.ab / 10 - 2 || a < lv - 6) return { ok: 0, t: `We didn't sign ${name(i)}. He's at ${c}, and it's going badly` };
  return null;
}
const SAID = {
  pat: {
    1: [
      "I said he'd fit. I don't say it often, so I'd like it noted.",
      'I told you. I was cheerful about it at the time, too. You should have taken a photograph.'
    ],
    0: [
      'I said no. I say no a lot, but I meant that one.',
      "I did mention it. I'm not going to go on about it. I am going to bring it up at Christmas."
    ]
  },
  frank: {
    1: [
      "I knew. You get a feeling, in the car park. Nish hasn't got a graph for it.",
      'I said get him. Put that on my gravestone, under the height.'
    ],
    0: ['I said no, and it cost me a day and a pie to find out.', 'I had him down as a no. I can show you the beer mat.']
  },
  nish: {
    1: [
      "The numbers liked him. I'm not saying anything. I've left the graph on your desk.",
      'I had him above the line. He has stayed above the line. I may have it framed.'
    ],
    0: [
      'He was below the line. He is still below the line. It was quite a clear line.',
      "I did say. It's on slide four. Nobody got to slide four."
    ]
  }
};
export function daily() {
  const G = S.G,
    out = [];
  if (!G.mt?.length || G.me < 0 || G.day % 7 !== 3) return out;
  const m = G.mt.findLast ? G.mt.findLast(m => !m.done && G.day - m.d > 290) : null;
  if (!m) return out;
  m.done = 1;
  G.mt = G.mt.filter(x => !x.done);
  const r = after(m);
  if (!r) return out;
  const right = [],
    wrong = [];
  G.my.mt ||= {};
  for (const k in m.v) {
    if (!m.v[k]) continue;
    const ok = m.v[k] > 0 === !!r.ok,
      b = (G.my.mt[k] ||= [0, 0]);
    b[1]++;
    if (ok) b[0]++;
    (ok ? right : wrong).push(k);
  }
  /* only worth a letter if somebody was right and somebody wasn't */
  if (!right.length || !wrong.length) return out;
  const w = right[(m.i + G.day) % right.length],
    N = { pat: 'Pat', frank: 'Frank', nish: 'Nish' };
  out.push({
    from: w,
    t: `About ${last(m.i)}`,
    b: `${r.t}. ${SAID[w][r.ok][m.i % 2]}\n\nFor the record, ${wrong.map(k => N[k]).join(' and ')} said ${r.ok ? 'no' : 'yes'}.`,
    i: m.i
  });
  return out;
}
