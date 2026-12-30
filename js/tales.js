// Things that happened a long time ago to people who are still here. The Gazette only prints it if every part of it is in the diary.
import { S, C, name, last, clamp, chance, hash, isMe, fmt, year, month, seasonOf, Cap, money } from './core.js';
import * as RM from './room.js';
import * as DY from './diary.js';
import * as RC from './records.js';
import * as RV from './rivals.js';
import * as PP from './threads.js';
import * as Z from './season.js';
import { HURT } from './squad.js';
import { fresh } from './paper.js';

const YRS = [
  'no years',
  'a year',
  'two years',
  'three years',
  'four years',
  'five years',
  'six years',
  'seven years',
  'eight years',
  'nine years',
  'ten years'
];
const ago = d => {
  const n = (S.G.day - d) / 365.25;
  return n < 0.25 ? 'A few weeks ago' : n < 0.8 ? 'Months ago' : Cap(`${YRS[Math.min(10, Math.round(n))]} ago`);
};
const dy = i => S.G.dy?.[i] || [],
  got = (i, k, f) => dy(i).find(e => e[1] === k && e[2] === S.G.me && (!f || f(e))),
  lastOf = (i, k, f) => [...dy(i)].reverse().find(e => e[1] === k && e[2] === S.G.me && (!f || f(e)));
const JOB = i =>
  ({
    0: 'GOALKEEPER',
    1: 'DEFENCE',
    2: 'DEFENCE',
    3: 'DEFENCE',
    4: 'MIDFIELD',
    5: 'MIDFIELD',
    6: 'MIDFIELD',
    7: 'WING',
    8: 'WING',
    9: 'GOALSCORER'
  })[S.G.P.p1[i]];
const SAID = {
  start: 'a start',
  run: 'five starts',
  pos: 'his own position back',
  deal: 'a new contract',
  sell: 'that he could go for a fair price',
  loan: 'a loan',
  band: 'the armband',
  sign: 'that somebody good was coming',
  plan: 'a plan of his own'
};
/* one piece per man per plot, and never two in a month unless something's been won */
const told = () => (S.G.tl ||= { d: -999, k: {} });
const print = (k, h, p, w = 3) => {
  const t = told();
  if (t.k[k]) return null;
  t.k[k] = S.G.day;
  t.d = S.G.day;
  S.G.retro = { d: S.G.day, h, p };
  RC.clip(h, p[0], w);
  return S.G.retro;
};
const quiet = n => S.G.day - told().d < n;
/* the plots. Each looks for things that really happened to him, in order, and gives up if one's missing */
const PLOT = {
  /* you said you would, you did, and look at him now */
  promise: (i, now) => {
    const k = got(i, 'kept', e => S.G.day - e[0] > 280),
      v = k && dy(i).find(e => e[1] === 'vow' && e[3] === k[3] && e[0] <= k[0]);
    if (!k || !v) return null;
    const cap = RM.captain() === i;
    return [
      `The promise that built a ${JOB(i).toLowerCase()}`,
      [
        `${ago(v[0])}, ${name(i)} was promised ${SAID[k[3]] || 'something'} at ${C(S.G.me).s}. He got it. ${now}${cap ? ' as captain' : ''}.`,
        `He has played ${DY.tally(i)[0]} times under ${S.G.my.n}. Asked what the difference had been, he said he'd been told something in ${fmt(v[0]).split(' ').at(-1)}, and it had turned out to be true.`
      ]
    ];
  },
  /* you broke your word, and he stayed */
  broke: (i, now) => {
    const b = got(i, 'broke', e => S.G.day - e[0] > 250);
    if (!b || DY.tally(i)[0] < 25) return null;
    return [
      `He had every reason to leave`,
      [
        `${ago(b[0])}, ${name(i)} was told he'd have ${SAID[b[3]] || 'something'}, and he didn't get it. He stayed anyway. ${now}.`,
        `“I was angry for about a year,” he has said, to anybody who asked. “Then I was busy.”`
      ]
    ];
  },
  /* up from the academy */
  kid: (i, now) => {
    const u = got(i, 'up'),
      d = got(i, 'debut');
    if (!u || !d || DY.tally(i)[0] < 12) return null;
    return [
      `From the bottom pitch to this`,
      [
        `${name(i)} walked in through the academy gate in ${year(u[0])}. His first match was against ${C(d[3]?.[0])?.s || 'somebody'}, and it finished ${d[3]?.[1]}. ${now}.`,
        `The woman who does the academy's teas says she always knew. She says it about all of them.`
      ]
    ];
  },
  /* dreadful, and then not */
  flop: (i, now) => {
    const b = got(i, 'in'),
      l = dy(i).filter(e => e[1] === 'season' && e[2] === S.G.me);
    if (!b || !b[3] || l.length < 1 || l[0][3][4] >= 6.6 || l[0][3][1] < 6) return null;
    const P = S.G.P,
      r = P.apps[i] ? P.rat[i] / P.apps[i] / 10 : 0;
    if (r < 7) return null;
    return [
      `Remember when we all said he was finished?`,
      [
        `${name(i)} cost ${money(b[3])} in ${year(b[0])}. In his first season at ${C(S.G.me).s} he averaged ${l[0][3][4]}, and this newspaper used the word “refund”. ${now}.`,
        `He is averaging ${r.toFixed(1)} this season. This newspaper would like to use a different word.`
      ]
    ];
  },
  /* he had a bad time and somebody asked him about it */
  help: (i, now) => {
    const h = got(i, 'talk', e => ['help', 'lift'].includes(e[3]) && S.G.day - e[0] > 150);
    if (!h || DY.tally(i)[0] < 20) return null;
    return [
      `He asked how I was`,
      [
        `${ago(h[0])}, when nothing was going right for ${name(i)}, his manager asked him to come in and sit down. Neither of them has said what about. ${now}.`,
        `“He didn't have to,” is all ${last(i)} will say. He says it every time.`
      ]
    ];
  },
  /* wanted out */
  stay: (i, now) => {
    const b = got(i, 'blocked', e => S.G.day - e[0] > 250);
    if (!b || DY.tally(i)[0] < 30) return null;
    return [
      `The move that never was`,
      [
        `${ago(b[0])}, a bigger club came for ${name(i)}, and ${C(S.G.me).s} said no. He didn't speak to his manager for a while. ${now}.`,
        `He still has the brochure for the house. It's in a drawer.`
      ]
    ];
  },
  /* from being left out to leading them out */
  band: (i, now) => {
    const c = got(i, 'cap'),
      o =
        c &&
        dy(i).find(e => ((e[1] === 'talk' && ['omit', 'time', 'away'].includes(e[3])) || e[1] === 'broke') && c[0] - e[0] > 90);
    if (!c || !o || RM.captain() !== i) return null;
    return [
      `From the bench to the armband`,
      [
        `${ago(o[0])}, ${name(i)} was in his manager's office asking why he wasn't playing. ${now}, and he was the captain.`,
        `He has kept the notes he took into that meeting. There are four points. All of them, he says, were wrong.`
      ]
    ];
  }
};
const try_ = (l, now, w) => {
  for (const i of l)
    for (const k of ['band', 'promise', 'kid', 'flop', 'broke', 'help', 'stay']) {
      if (told().k[k + i]) continue;
      const r = PLOT[k](i, now(i));
      if (r) return print(k + i, r[0], r[1], w);
    }
  return null;
};
/* you've won something. Whose story is it? */
export function won(what) {
  const G = S.G;
  return try_(
    [...G.sq[G.me]]
      .filter(i => DY.tally(i)[0] > 5)
      .sort((a, b) => (RM.captain() === b) - (RM.captain() === a) || DY.tally(b)[0] - DY.tally(a)[0]),
    i =>
      `${G.fresh ? 'Yesterday' : 'This week'} he won ${/^(the|a) /i.test(what) ? what : `the ${what.replace(/ champions$/, ' title')}`} with ${C(G.me).s}`,
    4
  );
}
/* after a match: who scored it, who for, and who he used to be */
export function match(x) {
  const G = S.G,
    out = [];
  for (const g of x.gs) {
    if (g.i < 0) continue;
    if (g.s !== x.me) {
      /* one of yours, once */
      const o = [...dy(g.i)].reverse().find(e => ['out', 'free'].includes(e[1]) && e[2] === G.me),
        n = DY.tally(g.i)[0];
      if (o && n > 5 && !told().k['old' + g.i + seasonOf(G.day)]) {
        told().k['old' + g.i + seasonOf(G.day)] = G.day;
        out.push({
          from: 'sheila',
          t: `I still had his peg`,
          b: `${name(g.i)} scored against us today. ${n} matches he played for us, and you ${o[1] === 'free' ? 'let him go for nothing' : `sold him${o[3] ? ` for ${money(o[3])}` : ''}`} in ${year(o[0])}. ${got(g.i, 'broke') ? "He didn't celebrate. He looked at your end of the dugout for a bit, though." : "He didn't celebrate. He came down to the laundry afterwards and we had a cup of tea."}`,
          i: g.i
        });
      }
    }
  }
  if (x.big && x.won && !quiet(20)) {
    const l = [...new Set(x.gs.filter(g => g.s === x.me && g.i >= 0).map(g => g.i))];
    try_(l, i => `${Cap(x.last ? 'Yesterday he scored in the final' : 'Yesterday he scored')} against ${C(x.opp).s}`, 3);
  }
  /* a hundred matches and more is worth a page by itself */
  for (const i of x.xi) {
    const n = DY.tally(i)[0];
    if ([100, 200, 300].includes(n) && !told().k['ms' + n + i])
      try_([i], () => `Yesterday he played his ${n}th match for this manager`, 3) ||
        print(
          'ms' + n + i,
          `${n} not out`,
          [
            `${name(i)} played his ${n}th match under ${G.my.n} yesterday. He has scored ${DY.tally(i)[1]} and made ${DY.tally(i)[2]}.`,
            'He was given a clock. He asked if it was a hint.'
          ],
          2
        );
  }
  return out;
}
/* he's said something about you, or you about him, and it's been a while */
export function press() {
  const G = S.G,
    f = Z.nextFor(G.me);
  if (!f || f.id === 'FRI' || G.cp[f.id].t !== 'L') return null;
  const o = isMe(f.m[1]) ? f.m[2] : f.m[1],
    m = C(o).mgr,
    n = f.m[0] - G.day;
  if (!m || m.care || n < 1 || n > 3) return null;
  const s = (G.jab ||= {}),
    was = s[m.n];
  if (was && G.day - was.d > 40 && !was.e) {
    was.e = 1;
    const v = RV.met(m.n);
    const h = was.k === 'dig' ? `${last_(m.n)}: “I haven't forgotten”` : `${last_(m.n)} returns the compliment`;
    G.retro = {
      d: G.day,
      h,
      p: [
        was.k === 'dig'
          ? `In ${fmt(was.d).split(' ').at(-1)} the ${C(G.me).s} manager was asked about ${m.n}, and said his teams were “hard to watch, and he's paid to”. ${m.n} has had it framed. His players walk past it every morning.`
          : `In ${fmt(was.d).split(' ').at(-1)} the ${C(G.me).s} manager called ${m.n} “one of the good ones”. ${m.n} was asked about it yesterday. He went a bit red.`,
        v?.p ? `They have met ${v.p === 1 ? 'once' : `${v.p} times`} before.` : 'They have not met before.'
      ]
    };
    if (was.k === 'dig') {
      RV.heat(G.me, o, 1.4);
      /* and it's gone up on their wall, so they've trained like it */
      C(o).bz = Math.min(2.6, (C(o).bz || 0) + 0.5);
    }
    return null;
  }
  if (was && G.day - was.d < 300) return null;
  /* she asks about people there's something to say about, and never when she's just asked */
  if (
    G.day - (told().k.jab ?? -99) < 55 ||
    !chance(RV.derby(G.me, o) || Math.abs(PP.regard(m.n)) > 14 || Z.place(o) < 5 ? 0.12 : 0.025)
  )
    return null;
  told().k.jab = G.day;
  const r_ = PP.regard(m.n);
  return {
    kick: f.m[0],
    from: 'pike',
    t: `${last_(m.n)}, on Saturday`.replace('on Saturday', 'and you'),
    b:
      r_ <= -15
        ? `${m.n} on Saturday. I hear you two don't exchange cards. ${RV.met(m.n)?.y ? `(${RV.met(m.n).y[1]}. I've got a file.) ` : ''}Anything you'd like to say to him through me?`
        : r_ >= 15
          ? `${m.n} next, and I'm told you get on. It's no use to me, that. Is he any good, or are you just being friendly?`
          : fresh([
              `You've got ${m.n}'s ${C(o).s} next. Do you rate him? On the record, please. I've got a very small space to fill.`,
              `${m.n}. One line. I had a man booked to talk about parking, and he couldn't park.`,
              `What do you make of ${m.n}? He's told me what he makes of you, and I'd like the set.`,
              `${C(o).s} next. If you had to describe ${m.n} to somebody who'd never seen his teams, and wanted to, what would you say?`
            ]),
    ch: [
      [
        '“One of the good ones.”',
        `She writes it down. She looks disappointed. ${last_(m.n)}'s office rings to say thank you.`,
        { do: 'jab', k: 'nice', n: m.n, c: o, a: null }
      ],
      [
        '“Hard to watch, and he’s paid to.”',
        'She writes it down twice, in case she loses one.',
        { do: 'jab', k: 'dig', n: m.n, c: o, fan: 2 }
      ],
      ['“I think about my own team.”', 'She puts the lid back on her pen.', {}]
    ]
  };
}
const last_ = n => n.split(' ').at(-1);
export const DO = {
  jab: (m, f) => {
    (S.G.jab ||= {})[f.n] = { d: S.G.day, k: f.k };
    if (f.k === 'dig') RV.heat(S.G.me, f.c, 0.8);
    PP.warm(
      f.n,
      f.k === 'dig' ? -22 : 15,
      f.k === 'dig' ? `You told the Gazette he was hard to watch` : `You said something nice about him in the Gazette`
    );
  }
};
/* some letters aren't funny */
export const grave = {
  hurt: i => {
    const G = S.G,
      n = Math.round((G.P.inj[i] - G.day) / 30);
    return {
      from: 'anneke',
      t: `${name(i)}`,
      b: `It's ${HURT[G.P.why[i]]?.[0] || 'a bad one'}. I've seen the scan. It will be about ${['no', 'a month', 'two months', 'three months', 'four months', 'five months', 'six months', 'seven months', 'eight months', 'nine months'][clamp(n, 1, 9)]}, if it goes well.\n\nHe knows. He asked me to tell you, because he didn't want to say it out loud again. He's at home. I'd go and see him, if I were you. You don't need to bring anything.`,
      i,
      big: 1
    };
  },
  gone: (i, how) => {
    const [n, g] = DY.tally(i),
      d = got(i, 'debut') || got(i, 'in') || dy(i)[0];
    return {
      from: 'sheila',
      t: `${last(i)}'s peg`,
      b: `${name(i)} came down this morning to hand his kit in. ${n} matches${g > 5 ? ` and ${g} goals` : ''}${d ? `, since ${year(d[0])}` : ''}. He'd folded everything. He never folded anything.\n\nHe asked me to say thank you to you, because he'd tried to and couldn't do it.${got(i, 'broke') ? ' He said to tell you the other thing was forgotten.' : ''}\n\nI'm leaving his name up till Friday.`,
      i,
      big: 1
    };
  },
  down: () => ({
    from: 'sheila',
    t: 'Monday',
    b: `I've washed everything and put it away. It's very quiet. Two of the girls from the ticket office have been crying, and one of the groundsmen has been mowing the same bit since eight.\n\nNobody here thinks it was one thing. Some of them will be let go, and they know who they are before you do.\n\nI'll be in tomorrow, same as always. So will most of them. I thought you should know that.`,
    big: 1
  })
};
/* the long goodbyes, noticed on the morning they happen */
export function daily() {
  const G = S.G,
    P = G.P,
    o = [];
  if (G.me < 0) return o;
  for (const k in G.dy || {}) {
    const e = G.dy[k].at(-1);
    if (!e || e[0] < G.day - 1) continue;
    const i = +k,
      t = told().k;
    if (['out', 'free'].includes(e[1]) && e[2] === G.me && DY.tally(i)[0] >= 100 && !t['bye' + i]) {
      t['bye' + i] = G.day;
      o.push(grave.gone(i));
    }
  }
  for (const i of G.sq[G.me])
    if (P.inj[i] - G.day > 105 && !(told().k['hurt' + i] > G.day - 200)) {
      told().k['hurt' + i] = G.day;
      o.push(grave.hurt(i));
    }
  const p = press();
  if (p) o.push(p);
  return o;
}
/* a line of history for the start of a conversation. He remembers, and he lets you know that he does */
export function echo(i) {
  const G = S.G,
    b = lastOf(i, 'broke', e => G.day - e[0] > 20),
    k = lastOf(i, 'kept', e => G.day - e[0] > 30),
    h = lastOf(i, 'talk', e => ['help', 'lift'].includes(e[3]) && G.day - e[0] > 30),
    l = [];
  if (b && G.day - b[0] < 900)
    l.push(
      `He looks at the calendar on your wall. The last time you told him something, it was ${SAID[b[3]] || 'something else'}, and he's still waiting.`
    );
  else if (k && G.day - k[0] < 900)
    l.push(`The last thing you promised him was ${SAID[k[3]] || 'something'}, and he got it. He sits right back in the chair.`);
  if (h)
    l.push(
      `He sat here in ${['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][month(h[0])]} when it was all going wrong. Neither of you mentions it.`
    );
  if (got(i, 'up')) l.push(`He was a kid when he first sat in this chair. His feet nearly reached the floor.`);
  if (got(i, 'strip') && RM.captain() !== i) l.push(`He glances at the drawer where the armbands live.`);
  return l.length && hash(i, G.day) < 0.6 ? l[Math.floor(hash(G.day, i) * l.length)] : '';
}
