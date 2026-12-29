// Five lots of people, and they don't want the same thing. The board want points, the owner wants what he wants, the stands want a song, the players want a game and the Gazette wants a story.
import { S, C, L, name, last, age, sum, clamp, hash, money, roundM, chance, pick, isMe, month } from './core.js';
import * as W from './life.js';
import * as Z from './season.js';
import * as OW from './owners.js';
import * as BR from './board.js';
import * as RM from './room.js';
import * as CA from './career.js';

const G_ = () => S.G;
export const own = () => (S.G.owx ??= 52);
export const med = () => (S.G.med ??= 50);
/* one thing at a time, and what it was */
export function move(k, d, why) {
  const G = S.G;
  if (k === 'own') G.owx = clamp(own() + d, 0, 100);
  if (k === 'med') G.med = clamp(med() + d, 0, 100);
  if (why && Math.abs(d) >= 1.5) (G.aw ||= {})[k] = [why, d > 0 ? 1 : -1, G.day];
}
/* what the chair sees when the board and the man who pays for the board are both looking at you */
export const nerve = () => (own() - 50) * 0.12;

// ---------- once a month
export function monthly() {
  const G = S.G,
    l = BR.early() ? [] : BR.list(),
    ok = l.filter(x => x.ok).length,
    t = Z.tab(C(G.me).lg).find(x => x.c === G.me),
    low = s => s.replace(/^./, c => c.toLowerCase());
  if (l.length) {
    const bad = l.find(x => !x.ok);
    move(
      'own',
      ok === l.length ? 4 : ok ? -0.5 : -5,
      bad ? `He asked you to ${low(bad.say)}` : 'You did the other things he asked'
    );
  }
  if (OW.KIND[G.chair.t].wait < 1 && G.aim && t.p > 4)
    move(
      'own',
      clamp((G.aim.n - Z.place(G.me)) * 0.9, -4, 3),
      Z.place(G.me) > G.aim.n ? "He's bored of waiting" : "He's enjoying the table"
    );
  move('own', (50 - own()) * 0.06);
  move('med', (50 - med()) * 0.1);
  /* what they print is what people think, about a month later */
  G.my.rep = clamp(G.my.rep + (med() - 50) * 0.012, 20, 96);
  if (Math.abs(med() - 50) > 18) G.fan = clamp(G.fan + (med() - 50) * 0.06, 2, 99);
  /* the stands like a goal and one of their own */
  if (t.p > 6) {
    const g = t.f / t.p,
      kid = G.xi.some(i => i >= 0 && G.grad?.[i]?.c === G.me);
    if (g > 1.75) G.fan = clamp(G.fan + 1.5, 2, 99);
    if (g < 0.95) G.fan = clamp(G.fan - 1.5, 2, 99);
    if (kid) G.fan = clamp(G.fan + 1, 2, 99);
    G.aw ||= {};
    G.aw.fan =
      g > 1.75
        ? [`${g.toFixed(1)} goals a match`, 1, G.day]
        : g < 0.95
          ? [`${g.toFixed(1)} goals a match, and it's a long walk home`, -1, G.day]
          : kid
            ? ['One of their own is in the team', 1, G.day]
            : G.aw.fan;
  }
}
/* you've been asked something with a microphone in it */
export function pressed(m, k) {
  const c = m.ch?.[k]?.[2] || {},
    dull = /no comment/i.test(m.ch?.[k]?.[0] || '');
  move(
    'med',
    dull ? -3 : clamp(1.4 + (c.fan || 0) * 0.35 - (c.mor || 0) * 0.15, -3, 5),
    dull ? 'You had no comment' : (c.fan || 0) > 3 ? 'You gave them a line' : null
  );
}
export const ducked = () => move('med', -4, "You didn't ring back");

// ---------- who's with you
const word = (v, l) => l[v < 20 ? 0 : v < 40 ? 1 : v < 60 ? 2 : v < 80 ? 3 : 4];
export function all() {
  const G = S.G,
    k = C(G.me),
    pl = Z.place(G.me),
    t = Z.tab(k.lg).find(x => x.c === G.me),
    w = q => (G.aw?.[q] && G.day - G.aw[q][2] < 120 ? G.aw[q][0] : ''),
    s = RM.support(),
    f = Z.runOf(G.me, 5).map(([m]) => Z.resOf(m, G.me)),
    won = f.filter(x => x === 'W').length;
  return [
    {
      k: 'board',
      n: 'The board',
      v: G.bd,
      w: word(G.bd, ['Reaching for the phone', 'Restless', 'Watching', 'Content', 'Delighted']),
      want: 'Points',
      y:
        t?.p > 4
          ? pl <= G.aim.n
            ? `You're ${BR.TH(pl)}, and they asked for ${BR.TH(G.aim.n)}`
            : `They asked for ${BR.TH(G.aim.n)} and you're ${BR.TH(pl)}`
          : "Too early to say. They're saying it anyway"
    },
    {
      k: 'own',
      n: G.chair.n,
      v: own(),
      w: word(own(), ['Not returning calls', 'Cooling', 'Polite', 'Warm', 'Talks about you at dinner']),
      want: {
        local: 'A club that lasts',
        fan: 'To enjoy it',
        fund: 'What is left over',
        rich: 'To win, soon',
        debt: 'To pay the bank'
      }[G.chair.t],
      y: w('own') || OW.boss().n
    },
    {
      k: 'fan',
      n: 'The supporters',
      v: G.fan,
      w: word(G.fan, ['Bedsheets', 'Muttering', 'With you, just', 'Singing', 'Tattoos']),
      want: 'Goals, derbies and somebody local',
      y:
        f.length > 2
          ? `${won ? (won === 1 ? 'One win' : `${['', '', 'Two', 'Three', 'Four', 'Five'][won]} wins`) : 'No wins'} in the last ${['', '', '', 'three', 'four', 'five'][f.length]}${w('fan') ? `. ${w('fan')}` : ''}`
          : w('fan') || 'They bought the scarf. They want to see you wear it'
    },
    {
      k: 'room',
      n: 'The players',
      v: s,
      w: word(s, ['Have stopped listening', 'Grumbling', 'Getting on with it', 'Behind you', 'Through a wall']),
      want: 'To play, and to be told the truth',
      y: RM.supWord(s)
    },
    {
      k: 'med',
      n: 'The Gazette',
      v: med(),
      w: word(med(), ['Sharpening pencils', 'Unkind', 'Fair', 'Friendly', 'Writing your book']),
      want: 'A story',
      y: w('med') || 'Deborah Pike has your number. She uses it'
    }
  ];
}

// ---------- you can't please all of them
const PULL = [
  {
    id: 'price',
    from: 'chair',
    who: () => 1,
    t: 'Four pounds',
    b: () =>
      `I'm putting the tickets up by four pounds. It'll bring in about ${money(price())} by May. The supporters won't like it, so I'd like you to say you do.`,
    ch: [
      ['Say you’re behind it', 'You said “investment”. They heard “four pounds”.', { a: { own: 9, fan: -9 }, do: 'tick' }],
      ['Say it’s his decision', 'Everybody heard what you didn’t say.', { a: { own: -3, fan: -2 }, do: 'tick' }],
      [
        'Say it’s too much',
        'They sang about it on Saturday. He was sitting right in front of them. The tickets have stayed where they were.',
        { a: { own: -11, fan: 9, med: 4 } }
      ]
    ]
  },
  {
    id: 'leak',
    from: 'pike',
    who: () => RM.support() < 80,
    t: 'Off the record',
    b: () =>
      `I know something went on in that dressing room this week. I'll write it with you or without you. With you, it's kinder to you.`,
    ch: [
      [
        'Tell her, off the record',
        'It’s in on Thursday. “A source close to the manager.” They’ve worked out who’s close to the manager.',
        { a: { med: 10, room: -5 } }
      ],
      [
        'Say nothing happened',
        'She writes that nothing happened, in a way that makes it sound like something.',
        { a: { med: -5, room: 4 } }
      ],
      ['Tell her about the kit van instead', 'It did break down. It’s a lovely piece. Page thirty.', { a: { med: 2 } }]
    ]
  },
  {
    id: 'protest',
    from: 'sheila',
    who: () => ['fund', 'debt'].includes(S.G.chair.t),
    t: 'There’s a march',
    b: () =>
      `The supporters are marching on Saturday. It's about him upstairs, not you. They've got a drum. They want to know if you'll come out and wave.`,
    ch: [
      ['Go out and wave', 'You waved. There’s a photograph. He’s seen the photograph.', { a: { fan: 11, own: -13, med: 4 } }],
      [
        'Send them some tea',
        'Sheila took the urn out. Nobody could decide whose side the tea was on.',
        { a: { fan: 4, own: -3 } }
      ],
      ['Stay inside', 'You could hear the drum. You turned the radio up.', { a: { fan: -7, own: 6 } }]
    ]
  },
  {
    id: 'day',
    from: 'chair',
    who: () => 1,
    t: 'The new boiler people',
    b: () =>
      `We've got a sponsor for the dressing room. They make boilers. They'd like the whole squad on Wednesday, all day, in the boilers' own hats. It's worth ${money(price() * 0.6)}.`,
    ch: [
      [
        'They’ll be there',
        'Eleven of them were in the photograph. One of them is holding a valve.',
        { a: { own: 8, room: -4 }, fit: -5, do: 'boil' }
      ],
      ['Send the kids', 'The kids loved it. One of them has an apprenticeship.', { a: { own: 1 }, do: 'boil2' }],
      ['Not before a match', 'He’s told the boiler people you have a cold.', { a: { own: -8, room: 4 } }]
    ]
  },
  {
    id: 'off',
    from: 'captain',
    who: () => Z.runOf(S.G.me, 3).filter(([m]) => Z.resOf(m, S.G.me) === 'W').length > 1,
    t: 'Sunday',
    b: () =>
      `The lads have asked me to ask. We've won a couple. Could we have Sunday and Monday off? It's somebody's birthday. It's nearly always somebody's birthday.`,
    ch: [
      [
        'Take two days',
        'They’ve gone before you finish the sentence. The chair rang on Monday and Sheila told him it was a hologram.',
        { a: { room: 6, board: -3 }, fit: 5 }
      ],
      ['Take Sunday', 'They nod. It’s what they were going to ask for in the first place.', { a: { room: 2 }, fit: 2 }],
      ['Win a cup first', 'You can hear the birthday being cancelled.', { a: { room: -5, board: 2 } }]
    ]
  },
  {
    id: 'kid',
    from: 'chair',
    who: () => W.levelOf(S.G.me) < 84,
    t: 'My nephew',
    b: () =>
      `My sister's boy has started filming things. He'd like to follow you about for a month. He says it's a documentary. The supporters would love it.`,
    ch: [
      [
        'Let him in',
        'He’s got you asleep in a chair with a biscuit on your chest. A million people have seen the biscuit.',
        { a: { own: 6, fan: 6, room: -5, med: 3 } }
      ],
      ['Only the training ground', 'It’s twenty minutes of cones. It’s oddly moving.', { a: { own: 2, fan: 2 } }],
      ['No cameras', 'The nephew is making something about boats instead.', { a: { own: -6, room: 4, med: -2 } }]
    ]
  }
];
const price = () => roundM(C(S.G.me).cap * 18 * 0.75 * 4);
export const feel = a => {
  const G = S.G;
  for (const k in a)
    if (k === 'board') W.board(a[k]);
    else if (k === 'fan') G.fan = clamp(G.fan + a[k], 2, 99);
    else if (k === 'room') RM.fx({ sup: a[k] });
    else move(k, a[k]);
};
export function pull() {
  const G = S.G,
    u = (G.pl ||= {}),
    l = PULL.filter(p => !(u[p.id] > G.day - 330) && p.who());
  if (!l.length || G.day - (G.pld || -99) < 38 || G.my.clubs.at(-1).p < 5) return null;
  const p = pick(l);
  u[p.id] = G.day;
  G.pld = G.day;
  const cap = RM.captain();
  return {
    from: p.from === 'captain' ? (cap >= 0 ? name(cap) : 'pat') : p.from,
    t: p.t,
    b: p.b(),
    pull: p.id,
    big: 1,
    ch: p.ch.map(c => [...c])
  };
}
export const DO = {
  tick: () => {
    C(S.G.me).bank += price();
    return '';
  },
  boil: () => {
    C(S.G.me).bank += roundM(price() * 0.6);
    return '';
  },
  boil2: () => {
    C(S.G.me).bank += roundM(price() * 0.3);
    return '';
  }
};
