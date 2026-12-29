// How Pat picks a team, and why. Every reason he gives you is one that moved the number.
import { S, C, POS, PNAME, last, age, suits, jobLevel, quals, fitNow, isMe, clamp, hash } from './core.js';
import { SHAPES, eff, easing, frail, HURT } from './squad.js';
import { roleOf, suitsRole, plain, ROLES } from './roles.js';
import * as Z from './season.js';
import * as W from './life.js';
import * as RM from './room.js';
import * as VW from './vows.js';
import * as RV from './rivals.js';

const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
/* what sort of match it is, who's coming, and when the one after that is */
export function scene() {
  const G = S.G,
    P = G.P,
    f = Z.nextFor(G.me);
  if (!f) return null;
  const m = f.m,
    o = isMe(m[1]) ? m[2] : m[1],
    after = Z.nextFor(G.me, m[0] + 1),
    gap = after ? after.m[0] - m[0] : 20,
    fr = f.id === 'FRI',
    weak = W.levelOf(o) < W.levelOf(G.me) - 7,
    big = !fr && (W.levelOf(o) > W.levelOf(G.me) + 1.5 || RV.derby(G.me, o) || (G.cp[f.id].t !== 'L' && !weak)),
    xi = (C(o).xi || []).filter(i => i >= 0),
    fast = ps =>
      xi
        .filter(i => ps.includes(POS[P.p1[i]]))
        .map(i => [i, quals(i)[0]])
        .sort((a, b) => b[1] - a[1])[0];
  return { o, gap, fr, weak, big, d: m[0], lw: fast(['LW']), rw: fast(['RW']), st: fast(['ST']) };
}
/* everything besides how good he is and how tired he is */
export const reasons = (x = scene()) => {
  if (!x) return () => [];
  const G = S.G,
    P = G.P,
    h = (G.room?.h || []).filter(m => m.d > G.day - 9),
    due = {};
  for (const v of VW.list()) if (['start', 'run'].includes(v.k)) due[v.i] = v.risk ? 2.4 : 1;
  const memo = new Map();
  return (i, sp, k) => {
    const key = i * 16 + k;
    if (memo.has(key)) return memo.get(key);
    const o = [],
      add = (k, v, j) => Math.abs(v) > 0.15 && o.push({ k, v, j }),
      n = h.filter(m => m.s.includes(i)).length;
    if (n > 2) add('busy', -(n - 2) * (x.big ? 0.6 : 1.7), n);
    if (!x.big && x.gap < 5 && P.fit[i] < 90) add('soon', -(90 - P.fit[i]) * 0.07);
    if (P.fit[i] < 80 && frail(i) > 1.25) add('frail', x.big ? -0.6 : -1.5);
    if (age(i) < 21.5 && P.pot[i] - P.ab[i] > 40 && P.ab[i] / 10 > W.levelOf(G.me) - 9 && (x.fr || x.weak))
      add('kid', x.fr ? 4 : 1.6);
    if (due[i]) add('word', due[i]);
    const w = sp === 1 ? x.lw : sp === 3 ? x.rw : sp === 2 ? x.st : null;
    const r = roleOf(G.tac, k, sp);
    if (r !== plain(sp)) add('role', clamp(suitsRole(i, r) * 0.14, -1.4, 1.4), r);
    if (w && w[1] > 82) add('pace', clamp((quals(i)[0] - 74) * 0.07, -1.6, 1.4), w[0]);
    memo.set(key, o);
    return o;
  };
};
/* the whole sum for one man in one place, in pieces */
const pieces = (i, sp, why, big, k) => {
  const P = S.G.P,
    f = P.fit[i],
    o = {
      level: jobLevel(i, sp),
      form: (P.form[i] - 65) * 0.035,
      mood: (P.mor[i] - 65) * 0.018,
      legs: (f >= 88 ? 0 : -(88 - f) * 0.17) - (f < 68 ? (68 - f) * 0.35 : 0) - (big ? 0 : Math.max(0, 80 - f) * 0.22),
      back: easing(i) ? -5 - Math.min(4, easing(i) * 0.6) : 0,
      place: P.p1[i] === sp ? 0 : P.p2[i] === sp ? -1.9 : -2.6
    };
  const u = suits(i, sp);
  if (u < 0.9) o.place -= 3 + (0.9 - u) * 45;
  const who = {};
  for (const x of why(i, sp, k)) {
    o[x.k] = x.v;
    who[x.k] = x.j;
  }
  return { o, who, v: Object.values(o).reduce((a, b) => a + b, 0) };
};
const side = sp =>
  ({ 1: 'on the right', 3: 'on the left', 2: 'in the middle', 7: 'out on the right', 8: 'out on the left', 9: 'up front' })[sp] ||
  'in there';
/* i is playing, j isn't, and this is why. Written so that both names are in it */
const SAY = {
  legs: (a, b, x) => [
    `${b} was asleep in the physio room at ten past ten. ${a} was outside, doing sprints. You see my problem.`,
    `Not ${b}. Not on those legs. He'd get to the ball on Tuesday. ${a}.`,
    `${b} is better, and ${b} can hardly get up the stairs. ${a} can manage it today.`,
    `I'd have ${b}, but his legs have gone. You can hear them. ${a} is fresh.`,
    `${b} needs a sit down. He won't say so. ${a} starts.`
  ],
  busy: (a, b, x) => [
    `${b} has played ${NUM[x] || x} times in nine days. ${a} can have a go. It's only fair, and it's only football.`,
    `${b} is the better fit ${'{side}'}, but he's played ${NUM[x] || x} times in nine days. ${a} can manage it today.`
  ],
  soon: (a, b) => [`There's another one in a few days, and I want ${b} for that. So it's ${a}. If I'm wrong I'll deny this.`],
  frail: (a, b) => [`${b} is made of breadsticks and he's tired. Anneke gave me a look. ${a} plays.`],
  back: (a, b) => [`${b} has only just come back. He says he's ready. He said that last time, from the stretcher. ${a} starts.`],
  place: (a, b) => [
    `${b} could do it ${'{side}'}, but ${a} does it every week. I like a man who knows where he's standing.`,
    `${b} is the better player. ${a} is the better ${'{pos}'}. I'm picking a ${'{pos}'}.`
  ],
  form: (a, b) => [
    `${b} is a better player than ${a}, just not this month.`,
    `${a} has been good lately and ${b} hasn't. That's all there is to it. I checked it with Nish and he was unbearable.`
  ],
  mood: (a, b) => [`${b} has got a face on. ${a} wants to play. I'll have the one who wants to play.`],
  kid: (a, b) => [
    `If the lad's ever going to play, it's today. ${b} can shout at him from the bench.`,
    `It's a good one for ${a} to learn in. ${b} knows what a football looks like already.`
  ],
  word: (a, b) => [`You promised ${a}. I was stood there. ${b} understands, or he will when I've told him.`],
  pace: (a, b, x) => [
    `${a} is quick enough to deal with ${x}. ${b} isn't. Nobody has told ${b} I've said that.`,
    `${x} is rapid. ${b} would need a bus. So it's ${a}.`
  ],
  role: (a, b, x) => [`You asked for a ${x}. That's ${a}. ${b} would be doing an impression of one.`],
  level: (a, b) => [`${a}, because he's better at it than ${b}. I'd love there to be more to it than that.`]
};
/* one line for every place in the team, and the ones worth talking about first */
export function explain() {
  const G = S.G,
    P = G.P,
    x = scene(),
    sl = SHAPES[G.tac.sh].s,
    why = reasons(x),
    say = G.say || {},
    out = [];
  const used = {};
  const spare = G.sq[G.me].filter(i => !G.xi.includes(i));
  G.xi.forEach((i, k) => {
    if (i < 0) return;
    const sp = sl[k].p,
      A = pieces(i, sp, why, x?.big, k),
      fit = spare.filter(j => fitNow(j) && suits(j, sp) > 0.85 && !(say.out || []).includes(j)),
      alt = fit.map(j => [j, pieces(j, sp, why, x?.big, k)]).sort((a, b) => b[1].o.level - a[1].o.level || b[1].v - a[1].v)[0],
      next = fit.map(j => [j, pieces(j, sp, why, x?.big, k)]).sort((a, b) => b[1].v - a[1].v)[0],
      lost = spare
        .filter(j => !fitNow(j) && suits(j, sp) > 0.95 && jobLevel(j, sp) > A.o.level + 0.5)
        .sort((a, b) => jobLevel(b, sp) - jobLevel(a, sp))[0],
      pos = PNAME[POS[sp]].toLowerCase(),
      r = { k, i, sp, alt: next?.[0] ?? alt?.[0] ?? null, w: 0, t: '' },
      h = Math.floor(hash(i + G.day, 700 + k) * 7);
    const fill = t => t.replace('{side}', side(sp)).replaceAll('{pos}', pos);
    if (say.pin?.[k] === i) {
      r.t = `Because you said so. ${last(i)}, ${pos}. I've written down that it was you.`;
      r.w = 9;
      r.you = 1;
    } else if (!G.pat) {
      r.t = 'You picked him. Ask yourself.';
    } else if (alt && alt[1].o.level > A.o.level + 0.3 && A.v >= alt[1].v - 0.7) {
      const ks = new Set([...Object.keys(A.o), ...Object.keys(alt[1].o)]);
      let b = ['place', -9];
      for (const q of ks) {
        if (q === 'level') continue;
        const d = (A.o[q] || 0) - (alt[1].o[q] || 0);
        if (d > b[1]) b = [q, d];
      }
      const j = b[0] === 'pace' ? (A.who.pace ?? alt[1].who.pace) : b[0] === 'busy' ? alt[1].who.busy : null,
        rl = b[0] === 'role' ? (ROLES[roleOf(G.tac, k, sp)]?.n || pos).toLowerCase() : null,
        l = SAY[b[0]](last(i), last(alt[0]), b[0] === 'pace' ? (j != null ? last(j) : 'their lad') : rl || j);
      const u = b[0];
      used[u] = (used[u] ?? h) + 1;
      r.t = fill(l[used[u] % l.length]);
      r.w = 4 + b[1];
      r.alt = alt[0];
    } else if (lost != null) {
      const inj = P.inj[lost] > G.day;
      r.t = inj
        ? `${last(lost)} would play if he could, and he can't. He has ${HURT[P.why[lost]]?.[0] || 'a knock'}. So it's ${last(i)}.`
        : `${last(lost)} is suspended, which he'll tell you was harsh. It's ${last(i)}.`;
      r.w = 3;
    } else if (P.p1[i] !== sp) {
      const n = P.p2[i] === sp || P.p3[i] === sp;
      r.t = n
        ? `He's really a ${PNAME[POS[P.p1[i]]].toLowerCase()}, but he's done this before. ${next ? `I had a look at ${last(next[0])} there as well. I didn't enjoy it.` : 'There isn’t anybody else.'}`
        : `He's a ${PNAME[POS[P.p1[i]]].toLowerCase()}. I know. We haven't got a ${pos} who can stand up.`;
      r.w = n ? 2 : 6;
    } else if (next && A.v - next[1].v < 1.6) {
      r.t = [
        `Close between him and ${last(next[0])}. I changed my mind in the car and then changed it back.`,
        `Him or ${last(next[0])}. Nish had one name and I had the other, so we tossed a biscuit.`,
        `Could have been ${last(next[0])}. If it goes wrong, I'll say it nearly was.`
      ][k % 3];
      r.w = 1.5;
    } else if (next)
      r.t = [`Picks himself.`, `Him, and it isn't close.`, `Who else? No, really, who else?`, `I wrote him down first.`][h % 4];
    else r.t = `He's the only one we've got. Wrap him in something.`;
    out.push(r);
  });
  return { x, l: out, top: out.filter(r => r.w > 1.4).sort((a, b) => b.w - a.w) };
}
/* you've disagreed with him about one man. He'll do as he's told until the final whistle */
export function insist(k, i) {
  const s = (S.G.say ||= { sh: S.G.tac.sh });
  (s.pin ||= {})[k] = i;
  s.out = (s.out || []).filter(j => j !== i);
}
export function drop(i) {
  const s = (S.G.say ||= { sh: S.G.tac.sh });
  s.out = [...new Set([...(s.out || []), i])];
  for (const k in s.pin || {}) if (s.pin[k] === i) delete s.pin[k];
}
export const opts = () => {
  const G = S.G,
    x = scene();
  return {
    rest: x?.big ? 0 : 1,
    why: reasons(x),
    pin: G.say?.pin,
    out: G.say?.out,
    keep: (G.room?.h?.[0]?.d ?? -99) > G.day - 12 && G.xi?.length === 11 ? G.xi : null
  };
};
