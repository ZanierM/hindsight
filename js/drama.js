// January and August, when everybody loses their heads: somebody else wants him, the paper says somebody else wants him, his agent wants something, his knee says no, and it all shuts at eleven.
import { fresh } from './paper.js';
import {
  S,
  C,
  L,
  R,
  F,
  name,
  last,
  age,
  value,
  clamp,
  hash,
  isMe,
  money,
  roundM,
  roundW,
  fairWage,
  pick,
  chance,
  ri,
  rf,
  month,
  seasonOf,
  yrsLeft,
  dow as dowOf
} from './core.js';
import * as W from './life.js';
import * as DL from './deal.js';
import * as RM from './room.js';
import { trait } from './mind.js';

const plural = (n, a, b) => `${n} ${n === 1 ? a : b || a + 's'}`;
export const book = () => {
  const G = S.G,
    k = seasonOf(G.day) * 2 + (month(G.day) < 7 ? 1 : 0);
  if (!G.wd || G.wd.k !== k) G.wd = { k, n: 0, rt: 0, l: [], no: G.wd?.no || {}, mine: 0 };
  return G.wd;
};

// ---------- agents. All invented, and all on another call
const AGENTS = [
  { n: 'Bev', cut: 1, pat: 0, t: 'Fair, quick, and has never once been wrong about parking.' },
  { n: 'Clive Pender', cut: 1.7, pat: 0, t: 'Lovely shoes. You are paying for the shoes.' },
  { n: 'Marguerite Oyelaran', cut: 1.1, pat: -1, t: "Doesn't repeat herself. Doesn't expect to have to." },
  { n: 'Tobias Kline', cut: 1.35, pat: 0, stir: 1, t: 'Always has another club on the other line. Sometimes there is one.' },
  { n: 'Uncle Ray', cut: 0.6, pat: 1, t: "Isn't an agent. Is an uncle. Has brought a folder." }
];
export const agent = i => {
  const a = age(i);
  if (a > 31 && trait(i, 'pro') > 13)
    return { n: 'himself', k: -1, cut: 0, pat: 1, t: "He does his own deals. He's brought his own pen." };
  const k = a < 20.5 && hash(i, 611) < 0.6 ? 4 : Math.floor(hash(i, 612) * 4);
  return { ...AGENTS[k], k };
};
export const liking = i => S.G.agt?.[agent(i).k] || 0;
export const please = (i, v) => {
  const k = agent(i).k;
  if (k >= 0) (S.G.agt ||= {})[k] = clamp((S.G.agt[k] || 0) + v, -3, 3);
};
/* what the agent wants for himself. It comes out of the bank, and the chair sees it go */
export const agentFee = (i, wage, yrs, renew) => {
  const a = agent(i);
  return wage < 2000 ? 0 : roundM(wage * 52 * yrs * 0.05 * a.cut * (renew ? 0.5 : 1) * (1 - liking(i) * 0.08));
};
export function payAgent(i, wage, yrs, renew) {
  const v = agentFee(i, wage, yrs, renew);
  C(S.G.me).bank -= v;
  S.G.fin.agents = (S.G.fin.agents || 0) + v;
  return v;
}

// ---------- somebody else wants him
function other(i) {
  const G = S.G,
    P = G.P,
    a = P.ab[i] / 10,
    f = DL.asking(i).v;
  let b = null,
    bv = 0.42;
  for (let n = 0; n < 90; n++) {
    const c = G.clubs[Math.floor(R() * G.clubs.length)];
    if (isMe(c.id) || c.id === P.club[i] || c.lg === 'OUT' || c.lg === 'EUR' || c.bud < f * 1.02 || G.sq[c.id].length > 29)
      continue;
    const lv = W.levelOf(c.id);
    if (a < lv - 2.5 || a > lv + 7) continue;
    const k = W.keen(i, c.id) + rf(0, 0.25);
    if (k > bv) {
      bv = k;
      b = c;
    }
  }
  return b;
}
/* returns letters. Called every morning, and every few hours on the last day */
export function rivals(dead) {
  const G = S.G,
    P = G.P,
    out = [];
  if (!W.windowOpen()) return out;
  for (const o of [...G.offers]) {
    const i = o.i,
      c = P.club[i];
    if (o.loan || c < 0 || o.st > 2 || o.snap) continue;
    if (o.riv) {
      if (dead ? (G.hour || 0) < (o.riv.h ?? 0) : G.day < o.riv.by) continue;
      const r = o.riv,
        k = C(r.c),
        me = W.keen(i, G.me) + (o.st === 2 ? 0.08 : 0),
        them = W.keen(i, r.c);
      delete o.riv;
      o.rivd = 1;
      if (k.bud >= r.fee && (o.st < 2 ? them > 0.36 : them + rf(-0.12, 0.12) > me)) {
        W.transfer(i, r.c, r.fee, roundW(Math.max(P.wage[i] * 1.08, fairWage(P.ab[i] / 10, k.lg, age(i)))), age(i) > 30 ? 2 : 4);
        G.offers = G.offers.filter(x => x !== o);
        delete G.talk['t' + i];
        W.wipe();
        out.push({
          from: 'frank',
          t: `${k.s} have got ${last(i)}`,
          b:
            o.st < 2
              ? `${C(c).s} took their money while we were still thinking: ${money(r.fee)}. I'd driven past his house twice.`
              : `He had two pens on the table and he picked up ${k.s}'s. ${money(r.fee)}. ${them > me + 0.1 ? 'He was always going to, if they rang.' : 'It was close. That makes it worse.'}`,
          i,
          big: 1
        });
      } else
        out.push({
          from: 'frank',
          t: `${k.s} have gone home`,
          b:
            o.st === 2
              ? `He's told ${k.s} he'd rather come here. I've checked it was him on the phone. Sign him before he thinks about it.`
              : `${k.s} have bought somebody else, or run out of money, or patience. It's just us now.`,
          i,
          big: 1
        });
      continue;
    }
    if (o.rivd || hash(i * 13 + 5, seasonOf(G.day) * 2 + (month(G.day) < 7 ? 1 : 0)) > 0.5) continue;
    if (!chance((P.lst[i] ? 0.12 : 0.07) + (agent(i).stir ? 0.07 : 0) + (dead ? 0.12 : 0) + (o.n > 1 ? 0.06 : 0))) continue;
    const k = other(i);
    if (!k) {
      o.rivd = 1;
      continue;
    }
    const fee = Math.min(k.bud, roundM(DL.asking(i).v * rf(0.99, 1.1)));
    o.riv = { c: k.id, fee, by: G.day + ri(2, 4), h: Math.min(5, (G.hour || 0) + 2) };
    if (o.st < 2 && fee > o.ask) {
      o.ask = fee;
      if (o.st === 1 && o.T) o.want = DL.counter(i, o.T, c, G.me, fee).t;
    }
    if (G.talk['t' + i]) for (const q of ['want', 'open', 'min']) G.talk['t' + i][q] = roundW(G.talk['t' + i][q] * 1.06);
    const them = W.keen(i, k.id),
      me = W.keen(i, G.me),
      a = agent(i);
    out.push({
      from: a.k >= 0 ? a.n : C(c).n,
      t: `${k.s} want ${last(i)} too`,
      b: `${a.k >= 0 ? `${a.n} here.` : ''} ${k.s} have offered ${money(fee)} for ${name(i)}. ${them > me + 0.1 ? 'He likes the sound of them.' : me > them + 0.1 ? "He'd sooner come to you, but he won't wait by the phone." : "He says he doesn't mind which. He minds a bit about the money."} ${dead ? 'You have about six hours.' : `They want it done by ${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dowOf(o.riv.by)]}.`}`,
      i,
      big: 1,
      go: 'deal'
    });
  }
  return out;
}

// ---------- the paper says
/* a club that needs somebody, and the somebody. Six in ten of these happen, because six in ten of these were true */
export function brew() {
  const G = S.G,
    P = G.P,
    w = book(),
    out = [];
  for (const r of w.l) {
    if (r.done || r.by > G.day) continue;
    r.done = 1;
    w.n++;
    const c = C(r.c);
    if (P.club[r.i] !== r.o) {
      if (P.club[r.i] === r.c) w.rt++;
      continue;
    }
    if (!r.ok || !W.windowOpen()) continue;
    if (isMe(r.o)) {
      const n = G.bids.length;
      if (c.bud > W.ask(r.i) * 0.7) W.offer(r.c, r.i);
      if (G.bids.length > n) {
        w.rt++;
        if (r.up) G.bids.at(-1).max = roundM(G.bids.at(-1).max * 1.08);
      }
      continue;
    }
    const f = W.ask(r.i);
    if (c.bud < f || W.keen(r.i, r.c) < 0.4 || G.sq[r.o].length < 20 || P.par[r.i] >= 0) continue;
    W.transfer(
      r.i,
      r.c,
      f,
      roundW(Math.max(P.wage[r.i] * 1.05, fairWage(P.ab[r.i] / 10, c.lg, age(r.i)))),
      age(r.i) > 30 ? 2 : 4
    );
    c.got = (c.got || 0) + 1;
    w.rt++;
  }
  if (!W.windowOpen() || W.daysLeft() < 3 || w.l.filter(r => !r.done).length > 5 || !chance(0.34)) return out;
  const own = w.mine < 3 && chance(0.2) ? eyes() : null,
    x = own || W.fancy();
  if (!x || w.l.some(r => r.i === x.i)) return out;
  const r = {
    i: x.i,
    c: x.c,
    o: P.club[x.i],
    d: G.day,
    by: Math.min(G.day + ri(3, 8), G.day + Math.max(1, W.daysLeft() - 1)),
    ok: chance(0.6)
  };
  w.l.unshift(r);
  if (w.l.length > 14) w.l.pop();
  if (own) {
    w.mine++;
    out.push({
      from: 'pike',
      t: `${C(x.c).s} and ${last(x.i)}`,
      b: `I'm hearing ${C(x.c).s} like ${name(x.i)}. I've got it from ${pick(['two people, one of them sober', 'somebody who knows his driver', 'a man who was fitting their carpets'])}, so it's going in tomorrow. Do you want to say anything?`,
      i: x.i,
      ru: 1,
      ch: [
        ['“He’s going nowhere.”', '', { do: 'nowhere' }],
        ['“Every player has his price.”', '', { do: 'price' }],
        ['“No comment.”', 'She writes “declined to deny it”, which is what that means.', {}]
      ]
    });
  }
  return out;
}
/* who'd want one of yours */
function eyes() {
  const G = S.G,
    P = G.P,
    l = G.sq[G.me].filter(
      i => P.par[i] < 0 && P.ab[i] / 10 > W.levelOf(G.me) - 3 && age(i) < 31 && !G.bids.some(b => b.i === i && b.st === 0)
    );
  if (!l.length) return null;
  const i = pick(l),
    k = other(i);
  return k ? { i, c: k.id } : null;
}
export const DO = {
  nowhere: m => {
    const w = book();
    w.no[m.i] = S.G.day;
    RM.bump(m.i, 4, 'deal');
    return `It's the headline. ${last(m.i)} has cut it out. If you sell him now, so will everybody else.`;
  },
  price: m => {
    const r = book().l.find(r => r.i === m.i && !r.done);
    if (r) {
      r.ok = chance(0.85);
      r.up = 1;
    }
    RM.bump(m.i, -7);
    return `She underlines “price”. Somebody at ${r ? C(r.c).s : 'another club'} will be underlining it too, and so will ${last(m.i)}.`;
  }
};
/* you said he was going nowhere */
export function ate(i) {
  const G = S.G,
    d = G.wd?.no?.[i];
  if (d == null) return '';
  delete G.wd.no[i];
  if (G.day - d > 150) return '';
  G.fan = clamp(G.fan - 6, 2, 99);
  G.my.rep = clamp(G.my.rep - 0.6, 20, 95);
  return ` The Gazette has printed “He's going nowhere” again, with the date on it.`;
}
export const heard = () => {
  const w = S.G.wd;
  return w ? w.l.filter(r => S.G.day - r.d < 8) : [];
};
export const pikes = () => {
  const w = S.G.wd;
  return w?.n > 2 ? `She's been right ${plural(w.rt, 'time')} out of ${w.n} this window.` : '';
};

// ---------- the medical
export { medical } from './squad.js';
/* would they knock something off for the knee? */
export const knock = i => {
  const a = DL.asking(i);
  return a.poor || S.G.P.lst[i] || yrsLeft(i) < 1 || hash(i, 733) < 0.5;
};

// ---------- the last day
export function late() {
  const G = S.G,
    P = G.P,
    lv = W.levelOf(G.me),
    bud = C(G.me).bud;
  for (let n = 0; n < 500; n++) {
    const i = Math.floor(R() * G.np),
      c = P.club[i];
    if (c < 0 || isMe(c) || P.par[i] >= 0 || P.flag[i] & F.GONE || C(c).lg === 'OUT' || G.sq[c].length < 22) continue;
    const a = P.ab[i] / 10;
    if (a < lv - 2.5 || a > lv + 5 || a > W.levelOf(c) - 0.5 || age(i) > 32 || W.keen(i, G.me) < 0.45) continue;
    const f = roundM(DL.asking(i).v * 0.72);
    if (f > bud || f < 25e3 || G.offers.some(o => o.i === i)) continue;
    return {
      from: C(c).n,
      t: `Do you want ${last(i)}?`,
      b: `${fresh([`${C(c).s} have bought somebody they didn't mean to and there's no peg left for ${name(i)}.`, `${C(c).s} have one squad number left and two men to put it on. ${name(i)} is the other one.`, `${name(i)} has fallen out with somebody at ${C(c).s} over a parking space, and it's been a long summer.`, `${C(c).s} need the money before midnight, and ${name(i)} is what they've got.`, `${C(c).s}'s new man has looked at ${name(i)} and said “no”. That was the whole meeting.`])} You can have him for ${money(f)}, which is less than they'd have told you yesterday. He needs an answer today. So does his wife.`,
      i,
      f,
      big: 1,
      snap: 1,
      ch: [
        ['Go on, then', '', { do: 'snap' }],
        ['No, thanks', 'Somebody says “plan C” just before the line goes.', {}]
      ]
    };
  }
  return null;
}

// ---------- the list
const LIMIT = 25;
export const rules = c => {
  const l = L(C(c)?.lg);
  return !!l && l.tier <= 2 && !['us', 'mx', 'br', 'ar', 'co', 'cl', 'jp', 'au'].includes(l.cc);
};
/* twenty-two or over when the year began. Kids don't count, and don't let them hear you say so */
export const senior = i => age(i, S.G.day - ((month(S.G.day) + 5) % 12) * 30) > 21;
export const seniors = () => S.G.sq[S.G.me].filter(senior);
export const listed = () => seniors().filter(i => !S.G.unreg?.includes(i)).length;
export function shut() {
  const G = S.G,
    P = G.P;
  G.unreg = [];
  if (G.me < 0 || !rules(G.me)) return null;
  const l = seniors().sort((a, b) => P.ab[b] - P.ab[a]);
  if (l.length <= LIMIT) return null;
  const gk = l.filter(i => P.p1[i] === 0).slice(0, 2),
    on = new Set([...gk, ...l.filter(i => !gk.includes(i)).slice(0, LIMIT - gk.length)]);
  G.unreg = l.filter(i => !on.has(i));
  G.regby = G.day + 3;
  return {
    from: 'pat',
    t: 'The list',
    b: `The league only lets us name ${LIMIT} men over twenty-one, and we've got ${l.length}. I've left out ${G.unreg
      .map(last)
      .join(', ')
      .replace(
        /, ([^,]*)$/,
        ' and $1'
      )}. They can't play until ${month(G.day) > 6 ? 'January' : 'the summer'}. You've got three days to change my mind, and then it goes in the post.`,
    big: 1,
    go: 'reg'
  };
}
export const canList = () => S.G.regby >= S.G.day;
export function flip(i) {
  const G = S.G,
    u = (G.unreg ||= []),
    k = u.indexOf(i);
  if (k >= 0) {
    if (listed() >= LIMIT) return false;
    u.splice(k, 1);
  } else u.push(i);
  return true;
}
/* it's gone in the post. The ones who aren't on it find out from the noticeboard */
export function posted() {
  const G = S.G,
    P = G.P;
  for (const i of G.unreg || []) {
    P.mor[i] = clamp(P.mor[i] - 14, 5, 99);
    RM.bump(i, -8);
  }
}
/* somebody without a club can sign in November, if there's a line left on the form */
export function late_(i) {
  if (!W.windowOpen() && rules(S.G.me) && senior(i) && listed() > LIMIT) {
    (S.G.unreg ||= []).push(i);
    return true;
  }
  return false;
}
export { LIMIT };
