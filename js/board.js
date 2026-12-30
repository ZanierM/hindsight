// The room upstairs with the good biscuits. What they want besides winning, what you can ask for, and what they say when it's going wrong.
import { S, C, L, F, age, sum, clamp, hash, money, roundM, chance, isMe, month, seasonOf, Cap } from './core.js';
import * as W from './life.js';
import * as Z from './season.js';
import * as DL from './deal.js';
import * as OW from './owners.js';

const plural = (n, a, b) => `${n} ${n === 1 ? a : b || a + 's'}`,
  tb = () => Z.tab(C(S.G.me).lg).find(x => x.c === S.G.me),
  /* the ones played and the ones still on the wall, because not every league plays everybody twice */
  games = () => tb().p + S.G.cp[C(S.G.me).lg].m.filter(m => m[3] < 0 && (m[1] === S.G.me || m[2] === S.G.me)).length,
  part = () => clamp(tb().p / Math.max(1, games()), 0, 1);

// ---------- what else they want
const kids = () => sum([...S.G.sq[S.G.me]].filter(i => age(i) < 22 && S.G.P.par[i] < 0).map(i => S.G.P.st[i]));
const GOALS = {
  youth: {
    make: k => ({ n: Math.round((kids() + ({ local: 45, fan: 55 }[k] || 30) * (1 - part())) / 5) * 5 }),
    say: g => `Give ${g.n} starts to players under 22`,
    why: "It's cheaper than buying them, and their mums come.",
    now: g => ({ v: kids(), t: `${plural(kids(), 'start')} so far`, ok: kids() >= g.n * part() * 0.9 }),
    done: g => kids() >= g.n
  },
  wages: {
    make: () => ({ n: Math.round(Math.max(W.wageCap(C(S.G.me)) * 1.03, DL.wageBill(S.G.me) * 1.02) / 500) * 500 }),
    say: g => `Keep the wages under ${money(g.n)} a week`,
    why: 'Somebody upstairs has a spreadsheet, and one box in it goes red.',
    now: g => ({ v: DL.wageBill(S.G.me), t: `${money(DL.wageBill(S.G.me))} now`, ok: DL.wageBill(S.G.me) <= g.n }),
    done: g => DL.wageBill(S.G.me) <= g.n
  },
  net: {
    make: k => ({ n: k === 'debt' ? 0 : roundM(C(S.G.me).bud * 0.45) }),
    say: g => (g.n ? `Don't spend more than ${money(g.n)} more than you bring in` : 'Bring in more for players than you spend'),
    why: 'Buying is fun. Selling is what pays for the fun.',
    now: g => {
      const v = S.G.fin.bought + DL.owed(S.G.me) - S.G.fin.sold - DL.coming(S.G.me);
      return { v, t: v > 0 ? `${money(v)} spent, after sales` : `${money(-v)} made`, ok: v <= g.n };
    },
    done: g => S.G.fin.bought + DL.owed(S.G.me) - S.G.fin.sold - DL.coming(S.G.me) <= g.n
  },
  goals: {
    make: () => ({ n: clamp(Math.round((1.15 + (0.5 - (S.G.aim.n - 1) / 20) * 0.7) * 10) / 10, 1, 1.9) }),
    say: g => `Score ${g.n} goals a match in the league`,
    why: "People have paid. They'd like to stand up now and again.",
    now: g => ({
      v: tb().p ? tb().f / tb().p : 0,
      t: tb().p
        ? tb().p < 4
          ? `${tb().f} in ${tb().p}. Too early to say`
          : `${(tb().f / tb().p).toFixed(1)} a match`
        : 'Not started',
      ok: !tb().p || tb().f / tb().p >= g.n - 0.05
    }),
    done: g => tb().f / Math.max(1, tb().p) >= g.n - 0.05
  },
  tight: {
    make: () => ({ n: clamp(Math.round((1.45 - (0.5 - (S.G.aim.n - 1) / 20) * 0.6) * 10) / 10, 1, 1.8) }),
    say: g => `Let in no more than ${g.n} goals a match in the league`,
    why: 'One-nil is a lovely score. You can go home and still remember it.',
    now: g => ({
      v: tb().p ? tb().a / tb().p : 0,
      t: tb().p
        ? tb().p < 4
          ? `${tb().a} in ${tb().p}. Too early to say`
          : `${(tb().a / tb().p).toFixed(1)} a match`
        : 'Not started',
      ok: !tb().p || tb().a / tb().p <= g.n + 0.05
    }),
    done: g => tb().a / Math.max(1, tb().p) <= g.n + 0.05
  }
};
const WANT = {
  local: ['youth', 'tight', 'wages'],
  fan: ['youth', 'goals', 'tight'],
  fund: ['net', 'wages', 'youth'],
  rich: ['goals', 'goals', 'youth'],
  debt: ['net', 'wages', 'net']
};
/* two things, from what sort of owner he is */
export function set() {
  const G = S.G;
  OW.boss();
  const l = [...new Set(WANT[G.chair.t])],
    a = l.splice(Math.floor(hash(G.me + 1, 300 + seasonOf(G.day)) * l.length), 1)[0],
    b = l.length ? l[Math.floor(hash(G.me + 1, 400 + seasonOf(G.day)) * l.length)] : null;
  G.goals = [a, b].filter(Boolean).map(k => ({ k, ...GOALS[k].make(G.chair.t) }));
}
/* what they'd say about each of them today */
export const list = () => (S.G.goals || []).map(g => ({ g, say: GOALS[g.k].say(g), why: GOALS[g.k].why, ...GOALS[g.k].now(g) }));
export const early = () => tb().p < 5;
/* the end of a season, before anybody's numbers are put back to nought */
export function judge() {
  const G = S.G;
  if (!G.goals || G.goals.d || tb()?.p < 10) return;
  G.verdict = { y: seasonOf(G.day), c: G.me, l: G.goals.map(g => ({ say: GOALS[g.k].say(g), ok: GOALS[g.k].done(g) })) };
}
export function verdict() {
  const v = S.G.verdict;
  if (!v || v.c !== S.G.me) return '';
  delete S.G.verdict;
  let d = 0;
  for (const x of v.l) d += x.ok ? 4 : -5;
  W.board(d);
  const y = v.l.filter(x => x.ok),
    n = v.l.filter(x => !x.ok),
    low = x => x.say.replace(/^./, c => c.toLowerCase());
  const q = l => l.map(x => `“${low(x)}”`).join(' and ');
  return !n.length
    ? ` You did the other things, too. I'd asked for ${q(y)}. I'd stopped expecting people to do the other things.`
    : !y.length
      ? ` I also asked for ${q(n)}. I have it written down. You don't seem to.`
      : ` As for the rest: ${q(y)}, yes. ${q(n).replace(/^“./, x => x.toUpperCase())}, no. I'd call that a draw.`;
}
export function monthly() {
  const G = S.G;
  if (!G.goals) set();
  if (early()) return;
  for (const x of list()) W.board(x.ok ? 0.7 : -1.6);
}

// ---------- knocking on the door
const share = () => W.budget(C(S.G.me));
export const ASKS = {
  bud: { l: 'More money for players', v: () => roundM(share() * 0.35), t: v => `${money(v)}`, cost: v => v },
  wage: {
    l: 'More room for wages',
    v: () => Math.round((W.wageCap(C(S.G.me)) * 0.08) / 100) * 100,
    t: v => `${money(v)} a week`,
    cost: v => v * 30
  },
  tr: { l: 'A better training ground', v: () => roundM(share() * 0.2 + 6e4), t: v => `It'd cost ${money(v)}`, cost: v => v },
  yo: { l: 'A better academy', v: () => roundM(share() * 0.2 + 6e4), t: v => `It'd cost ${money(v)}`, cost: v => v },
  time: { l: 'More time', v: () => 0, t: () => 'And a kinder target', cost: () => 0 }
};
export const wait = () => Math.max(0, 75 - (S.G.day - (S.G.askb ?? -999)));
/* what he's likely to say, going by his face */
export function odds(k) {
  const G = S.G,
    c = C(G.me),
    v = ASKS[k].cost(ASKS[k].v()),
    t = OW.boss() && G.chair.t,
    given = (G.gave || 0) > G.day - 300 ? 0.2 : 0;
  if (k === 'time') return clamp(0.25 + (G.bd - 30) * 0.008 + (OW.KIND[t].wait - 1) * 0.8 - given, 0.05, 0.85);
  const rich = clamp((c.bank - v * 1.2) / Math.max(1, v * 2), -0.5, 0.25);
  return clamp(
    0.12 +
      (G.bd - 45) * 0.013 +
      { rich: 0.35, fan: 0.15, local: 0, fund: -0.12, debt: -0.25 }[t] +
      rich +
      (list().filter(x => x.ok).length - 1) * 0.06 +
      ((S.G.owx ?? 52) - 50) * 0.005 -
      given,
    0.02,
    0.95
  );
}
export const face = p =>
  p > 0.65 ? "He's in a good mood." : p > 0.4 ? 'He might.' : p > 0.18 ? "I wouldn't bet on it." : "He'll laugh.";
export function ask(k) {
  const G = S.G,
    c = C(G.me),
    A = ASKS[k],
    v = A.v(),
    p = odds(k);
  if (wait() || G.embargo) return null;
  G.askb = G.day;
  if (!chance(p)) {
    W.board(k === 'time' ? -5 : -2.5);
    return {
      ok: 0,
      t:
        k === 'time'
          ? '“Time,” he said, and looked at his watch, and then at the league table, and then at you.'
          : {
              fund: 'He said he would take it to the people upstairs. There is nobody upstairs. I have been.',
              debt: 'He showed you a letter from the bank. It was quite short.',
              rich: 'He asked what happened to the last lot.',
              fan: "He'd love to. He turned his pockets out so you could see.",
              local: 'He told you what he started with. It was eleven pounds. It took forty minutes.'
            }[G.chair.t]
    };
  }
  G.gave = G.day;
  if (k === 'time') {
    G.aim.n = Math.min(G.aim.n + 2, (G.lg[C(G.me).lg]?.teams.length || 20) - 1);
    G.aim.soft = 1;
    reword();
    G.bd = clamp(G.bd + 7, 0, 100);
    G.fan = clamp(G.fan - 4, 2, 99);
    return {
      ok: 1,
      t: `He's taken the pressure off. ${G.aim.s} will do. The supporters have heard, and they aren't as understanding.`
    };
  }
  let t = '';
  if (k === 'bud') {
    c.bud += v;
    if (OW.KIND[G.chair.t].take === 0 && c.bank < v * 1.5) c.bank += v;
    t = `There's another ${money(v)} for players.`;
  } else if (k === 'wage') {
    G.capx = (G.capx || 0) + v;
    t = `You can go ${money(v)} a week higher on wages.`;
  } else {
    c.bank -= v;
    c[k] = clamp(c[k] + 7, 5, 99);
    t =
      k === 'tr'
        ? "They're starting on the training ground on Monday. Pat's asked if there'll be a radiator."
        : "There'll be a new building for the academy. Frank's cried.";
  }
  /* nothing's free */
  if ((k === 'bud' || k === 'wage') && G.aim.n > 1 && !G.aim.half && part() < 0.75) {
    G.aim.n = Math.max(1, G.aim.n - (G.aim.n > 8 ? 2 : 1));
    reword();
    t += ` He wants something for it: ${G.aim.s.replace(/^./, x => x.toLowerCase())}, now.`;
  }
  return { ok: 1, t };
}
export const TH = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
function reword() {
  const a = S.G.aim;
  a.s = a.n === 1 ? 'Win the league' : `Finish ${TH(a.n)} or better`;
  a.long = `${a.s}. We shook hands on it.`;
}

// ---------- twice a season they send for you
export function called() {
  const G = S.G,
    p = part(),
    n = p > 0.68 ? 2 : p > 0.36 ? 1 : 0,
    key = seasonOf(G.day) * 10 + n;
  if (!n || (G.met ?? 0) >= key || G.ult || G.my.clubs.at(-1).p < 6) return null;
  G.met = key;
  const pl = Z.place(G.me),
    ok = pl <= G.aim.n,
    l = list(),
    bad = l.filter(x => !x.ok),
    hurt = G.sq[G.me].filter(i => G.P.inj[i] > G.day && G.P.ab[i] / 10 > W.levelOf(G.me) - 3).length,
    low = s => s.replace(/^./, c => c.toLowerCase());
  /* you gave them your word last time */
  let w = '';
  if (G.word?.y === seasonOf(G.day)) {
    w = ok
      ? 'You said it would come right, and it has. I told them you would. I told them quite quietly. '
      : "In the autumn you looked me in the eye and said it'd come right. ";
    W.board(ok ? 6 : -9);
    G.word = null;
  }
  return {
    from: 'chair',
    t: n === 1 ? 'A word, upstairs' : 'Upstairs again, please',
    b: `${w}We're ${TH(pl)}. I asked for this: ${low(G.aim.s)}. ${ok ? ['So nobody has touched the good biscuits, because nobody was nervous.', "They've started saying “we” again."][n - 1] : ['So there were some long faces, and they ate all the good biscuits.', "It isn't November any more. There weren't any biscuits."][n - 1]}\n\n${
      bad.length
        ? `I also asked you to ${bad.map(x => low(x.say)).join(', and to ')}. ${bad[0].t}. ${n === 1 ? "That isn't going well either." : 'Nor is that.'}`
        : `You're doing the rest of what I asked, and I've had it minuted.`
    }\n\nWhat shall I tell them?`,
    big: 1,
    up: 1,
    ch: ok
      ? [
          [
            '“That we’re going to finish higher.”',
            "They liked that. They've written it down, so now you have to.",
            { bd: 5, vow_: 1, do: 'higher' }
          ],
          ['“That it’s early.”', "It isn't that early, but they nodded.", { bd: 1 }],
          ['“That I could do with some help.”', '', { do: 'upstairs' }]
        ]
      : [
          [
            '“That it’ll come right.”',
            "They've decided to believe you. They've also decided to remember it.",
            { bd: 6, do: 'myword' }
          ],
          [
            hurt > 2 ? `“That ${hurt} of my best players are in the bath.”` : '“That we’ve been unlucky.”',
            hurt > 2
              ? "They hadn't thought of that. They've sent down some grapes."
              : 'Somebody at the back wrote “unlucky” and underlined it. It might have been a U.',
            { bd: hurt > 2 ? 5 : -2 }
          ],
          [
            '“That it’s my fault.”',
            'It went very quiet. Then somebody passed you a biscuit, and it was a good one.',
            { bd: 2, sup: 3 }
          ]
        ]
  };
}
export const DO = {
  myword: () => {
    S.G.word = { y: seasonOf(S.G.day) };
    return '';
  },
  higher: () => {
    const a = S.G.aim;
    if (a.n > 1 && !a.half) {
      a.n--;
      reword();
      return `They liked that. They've written it down, so now it's official: ${a.s.replace(/^./, c => c.toLowerCase())}.`;
    }
    return '';
  },
  upstairs: () => {
    S.G.askb = -999;
    return 'He says his door is open. It’s next to the other door. You can ask him for something from the club folder.';
  }
};

// ---------- the last warning
export function warn() {
  const G = S.G,
    t = tb(),
    left = games() - t.p;
  if (left < 3) return null;
  const w = OW.boss().wait,
    n = Math.min(left, w > 1.1 ? 6 : w < 0.9 ? 4 : 5),
    /* what a side in this position ought to manage, and a bit */
    pts = Math.max(3, Math.round(n * clamp(1.55 - (G.aim.n / S.G.cp[C(G.me).lg].teams.length) * 0.75, 0.8, 1.6)));
  G.ult = { p0: t.p, s0: t.pts, n, pts, y: seasonOf(G.day) };
  return {
    from: 'chair',
    t: `${plural(pts, 'point')} from ${plural(n, 'match', 'matches')}`,
    b: `I've been told to be clear, so I've written it down.\n\n${plural(pts, 'point')} from the next ${plural(n, 'league match', 'league matches')}. If you get them, we'll say no more about it, and I'll be the first to shake your hand. If you don't, I've already got a box.`,
    big: 1
  };
}
/* null while it's still going, otherwise did he do it */
export function ultimate() {
  const G = S.G,
    u = G.ult;
  if (!u) return null;
  const t = tb();
  if (u.y !== seasonOf(G.day) || t.p < u.p0) {
    delete G.ult;
    return { ok: 1, quiet: 1 };
  }
  const got = t.pts - u.s0,
    n = t.p - u.p0;
  if (got >= u.pts) {
    delete G.ult;
    return { ok: 1, got };
  }
  if (n >= u.n || got + (u.n - n) * 3 < u.pts) {
    delete G.ult;
    return { ok: 0, got };
  }
  return null;
}
export const due = () => {
  const u = S.G.ult;
  if (!u) return '';
  const t = tb();
  return `${plural(Math.max(0, u.pts - (t.pts - u.s0)), 'more point')} from ${plural(u.n - (t.p - u.p0), 'match', 'matches')}, or that's it`;
};
