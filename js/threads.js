// What's gone on between you and everybody else, and what came of it. Managers you've played, the four people down the corridor, the stands,
// and Deborah Pike's notebook. Every sentence in here has something behind it that really happened, or it isn't said.
import { S, C, F, name, last, clamp, isMe, LMON, fmtY, year, month, Cap, money } from './core.js';
import * as Z from './season.js';
import * as RM from './room.js';
import * as DY from './diary.js';
import * as RC from './records.js';
import { easing } from './squad.js';
import { fresh } from './paper.js';
import { become } from './career.js';

const T = () => (S.G.my.th ||= { q: [], d: -999, k: {} }),
  num = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] ?? String(n),
  plural = (n, a, b) => `${num(n)} ${n === 1 ? a : b || a + 's'}`,
  ln = n => n.split(' ').slice(1).join(' ') || n,
  once = k => (T().k[k] ? false : ((T().k[k] = S.G.day), true)),
  /* the paper has room for one of these at a time */
  quiet = n => S.G.day - Math.max(T().d, S.G.tl?.d ?? -999, S.G.retro?.d ?? -999) >= n,
  print = (h, p, w = 2) => {
    T().d = S.G.day;
    S.G.retro = { d: S.G.day, h, p };
    RC.clip(h, p[0], w);
  },
  mon = d => LMON[month(d) - 1];

// ---------- the other managers
export const LV = [
  [-45, 'A feud'],
  [-15, 'Needle'],
  [15, 'Polite'],
  [45, 'Respect'],
  [999, 'A friend']
];
const vs = n => ((S.G.my.vs ||= {})[n] ||= { p: 0, w: 0, d: 0, l: 0 });
export const regard = n => S.G.my.vs?.[n]?.r || 0;
export const word = r => LV.find(x => r < x[0])[1];
/* why is a line you could read out to him */
export function warm(n, d, why) {
  if (!n || n === 'Caretaker') return;
  const v = vs(n),
    was = v.r || 0;
  v.r = Math.round(clamp(was + d, -100, 100));
  if (why) {
    v.y = [S.G.day, why];
    (v.h ||= []).unshift([S.G.day, why, d]);
    v.h.length = Math.min(6, v.h.length);
  }
}
const mgr = c => (c >= 0 && C(c).mgr && !C(c).mgr.care ? C(c).mgr : null);
/* which club he's at now, if any */
const whereIs = n => S.G.clubs.find(c => c.mgr?.n === n)?.id ?? -1;
/* he sells to people he likes, and he makes the others pay for the paper it's written on */
export const terms = c => {
  const m = mgr(c),
    r = m ? regard(m.n) : 0;
  return r >= 45
    ? [-0.06, `${m.n} likes you, and he's told them not to be silly about it.`]
    : r <= -45
      ? [0.1, `${m.n} hasn't forgotten, so there's a bit on top. He asked them to call it administration.`]
      : null;
};
/* you've just played him. a is ours */
export function played(op, a, b, x) {
  const G = S.G,
    m = mgr(op),
    out = [];
  if (m) {
    const v = vs(m.n),
      z = a - b;
    warm(
      m.n,
      /* being beaten isn't an insult. Being beaten by five, or in the ninety-third minute, is closer */
      (z >= 3 ? -5 : z > 0 ? 0 : z === 0 ? 2 : 2.5) +
        (v.p > 2 ? 1.5 : 0) +
        (x.red ? -3 : 0) +
        (x.late && z > 0 ? -4 : 0) +
        (x.ko ? -1.5 : 0),
      z >= 3
        ? `You beat him ${a}–${b} on ${fmtY(G.day)}`
        : x.late && z > 0
          ? `You beat him with a late one, ${a}–${b}`
          : x.ko && z < 0
            ? `He knocked you out, ${b}–${a}`
            : ''
    );
    /* one that used to be yours */
    if (m.i != null && m.my) {
      const t = m.ty || [0, 0, 0];
      if (once('pupil' + m.n))
        out.push({
          from: m.n,
          t: z > 0 ? 'You might have let me' : z < 0 ? 'Sorry, boss' : 'Honours even',
          b: `${t[0]} matches I played for you${t[1] ? `, and I scored ${t[1]}` : ''}. ${m.bk ? "You told me something once that didn't turn out to be true. I've got players of my own now, and I've done the same to two of them. " : m.kp ? "You said you'd do something for me once, and you did it. I've tried to be like that. It's a lot harder than you made it look. " : ''}${z > 0 ? `Then you came here and did that to me. ${a}–${b}. I learnt more this afternoon than in the whole of it.` : z < 0 ? `I used your half-time talk, the one about the bus. It still works.` : `I could hear you shouting all afternoon and I kept nearly doing what you said.`}`
        });
    }
    out.push(...turnOf(m.n, op));
  }
  return out;
}
/* something's become something else. He says so, or the paper does */
function turnOf(n, c) {
  const v = vs(n),
    w = v.r <= -45 ? 'feud' : v.r >= 45 ? 'mate' : '',
    o = [];
  if (!w || v.st === w) return o;
  v.st = w;
  const h = (v.h || []).filter(x => x[1] && x[2] * (w === 'feud' ? -1 : 1) > 0).slice(0, 3);
  if (w === 'mate')
    o.push({
      from: n,
      t: 'My number',
      b: `We've done this ${v.p === 1 ? 'once' : `${v.p} times`} now, and I've decided you're all right. Here's my number. If you want one of mine I won't mess you about, and if I need a reference for a kitchen I'll ring.`
    });
  else if (h.length)
    print(
      `They used to shake hands`,
      [
        `${S.G.my.n} and ${n} have stopped pretending. ${h.map(x => `${x[1]}.`).join(' ')}`,
        `Neither would discuss it. ${n}'s office said he was in a meeting, and he could be heard in the background saying that he wasn't. ${c >= 0 ? `Anybody hoping to buy a player from ${C(c).s} should take a bigger envelope.` : ''}`.trim()
      ],
      3
    );
  return o;
}

// ---------- down the corridor
export const STAFF = {
  pat: {
    n: 'Pat',
    on: 'He gets round the grumpy ones on a Monday, so you don’t have to',
    off: 'He says “right you are”, and nothing else'
  },
  nish: {
    n: 'Nish',
    on: 'He’ll run one more “what if” than he’s paid for',
    off: 'He runs one fewer “what if”. He says it’s the electricity'
  },
  frank: { n: 'Frank', on: 'His reports come in a day early', off: 'His reports come in a day late. There was traffic' },
  anneke: {
    n: 'Anneke',
    on: 'She gets them back a bit sooner. She won’t say how',
    off: 'She does it by the book. It’s a long book'
  }
};
export const staff = k => S.G.my.stf?.[k]?.v ?? 50;
export function did(k, d, why) {
  const s = ((S.G.my.stf ||= {})[k] ||= { v: 50, h: [], o: 0 });
  /* a day's good work is a day's good work, however many times you press the button */
  if (s.d === S.G.day && Math.sign(d) === s.s) return;
  s.d = S.G.day;
  s.s = Math.sign(d);
  s.v = Math.round(clamp(s.v + d, 0, 100) * 10) / 10;
  if (why) {
    s.h.unshift([S.G.day, why, d]);
    s.h.length = Math.min(5, s.h.length);
  }
}
export const good = k => S.G.me >= 0 && staff(k) >= 72;
export const cold = k => S.G.me >= 0 && staff(k) <= 28;
const STF = {
  pat: {
    hi: [
      'Twelve biscuits',
      y =>
        `I've been counting. You've done what I said more often than anybody I've ever worked for, and two of them were related to me. ${y}Any of them that starts moping, leave him to me. I'll have him by Monday.`
    ],
    lo: [
      'Nothing',
      y =>
        `Is something wrong? No. Nothing's wrong. I said a few things, you did other things. ${y}That's how it works. I'll be in the van.`
    ]
  },
  nish: {
    hi: [
      'I bought a cable',
      y =>
        `Nobody's ever read all the pages before. ${y}So I've bought a cable with my own money, and I can run one more of them on a matchday. Please don't tell the chair there's a cable.`
    ],
    lo: [
      'The printer',
      y =>
        `I've stopped printing them in colour. ${y}It's fine. A lot of people prefer a feeling. I've turned one of them off to save electricity.`
    ]
  },
  frank: {
    hi: [
      'Two sugars',
      y =>
        `In thirty-one years I've had four managers who listened, and you're the one who's still alive. ${y}You'll have my reports a day early from now on. I'll write them in the car.`
    ],
    lo: [
      'Sent from a lay-by',
      y =>
        `I sit in the rain so that you can say no in the dry. ${y}I'm not complaining. The reports might take a bit longer. There's a café.`
    ]
  },
  anneke: {
    hi: [
      'Thank you for waiting',
      y =>
        `You leave them alone until I say so. You'd be surprised how rare that is. ${y}In return I'll come in early. They'll be ready a bit sooner, and they'll complain about it.`
    ],
    lo: [
      'For the file',
      y =>
        `I'm writing this down so that it's written down. ${y}I said they weren't ready, and they played. From now on it takes as long as it says in the book.`
    ]
  }
};

// ---------- her notebook
/* you said something with your name on it */
export function quoted(m, k) {
  const G = S.G,
    a = m.ch?.[k]?.[0] || '';
  /* “No.” isn't something anybody can hold you to */
  if (!/^“/.test(a) || a.length < 26 || G.me < 0) return;
  const t = Z.tab(C(G.me).lg);
  T().q.unshift({
    d: G.day,
    a,
    c: G.me,
    pl: Z.place(G.me),
    p: t.find(x => x.c === G.me)?.p || 0,
    i: m.i ?? null,
    b: m.b.length < 170 ? m.b : ''
  });
  T().q.length = Math.min(14, T().q.length);
}
function recall() {
  const G = S.G,
    t = Z.tab(C(G.me).lg).find(x => x.c === G.me),
    pl = Z.place(G.me);
  if (!t || t.p < 6 || !quiet(38)) return;
  const x = T().q.find(
    q => !q.u && q.c === G.me && G.day - q.d > 55 && G.day - q.d < 300 && q.p > 3 && t.p > q.p && Math.abs(q.pl - pl) >= 4
  );
  if (!x) return;
  x.u = 1;
  const l = Z.runOf(G.me, 60).filter(([m]) => m[0] > x.d),
    w = l.filter(([m]) => Z.resOf(m, G.me) === 'W').length,
    up = pl < x.pl;
  print(
    fresh(
      up
        ? ['He did say', 'The notebook was right', 'We wrote it down at the time']
        : ['He did say', 'From the notebook', 'We wrote it down at the time']
    ),
    [
      `In ${mon(x.d)}, with ${C(G.me).s} ${TH(x.pl)}, ${G.my.n} told this newspaper: ${x.a} Since then they have won ${num(w)} of ${num(l.length)}, and this morning they are ${TH(pl)}.`,
      up
        ? 'He was offered the chance to say it again. He said he couldn’t remember saying it the first time, and looked pleased.'
        : 'He was offered the chance to say something else. He said he’d have a think, and got into somebody else’s car.'
    ]
  );
}
const TH = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

// ---------- the stands
/* they sing about people who've done something, and it has to be something */
function sing() {
  const G = S.G,
    P = G.P,
    s = (T().sg ||= {});
  const l = G.sq[G.me]
    .filter(i => !s[i] && P.par[i] < 0 && DY.tally(i)[0] >= 15)
    .map(i => {
      const d = (G.dy?.[i] || []).filter(e => e[2] === G.me && G.day - e[0] < 700),
        n = k => d.filter(e => e[1] === k).length;
      return [
        i,
        n('hero') * 2 + n('hat') * 3 + n('final') * 4 + n('won') + (n('up') ? 2 : 0),
        n('hero'),
        n('hat'),
        n('final'),
        n('up')
      ];
    })
    .filter(x => x[1] >= 6)
    .sort((a, b) => b[1] - a[1])[0];
  if (!l) return null;
  const [i, , h, t, f, u] = l;
  s[i] = G.day;
  P.mor[i] = Math.min(96, P.mor[i] + 6);
  const y = [
    f ? `${num(f)} in finals` : '',
    t ? plural(t, 'hat-trick') : '',
    h ? plural(h, 'winner') : '',
    u ? 'up from our own academy' : ''
  ].filter(Boolean);
  DY.log(i, 'song');
  return {
    from: 'sheila',
    t: `They've got a song about ${last(i)}`,
    b: `${Cap(y.join(', ').replace(/, ([^,]*)$/, ' and $1'))}, so they've written him a song. ${fresh(["It's got four verses and only one of them rhymes. He pretended he hadn't heard it, and then he hummed it in the lunch queue.", "It's to the tune of something, but nobody can agree what. His mum's asked for the words.", 'They sang it at the bus, at the hotel and at a man who only looked like him.', "It's got his name in it nine times, in case he forgets."])} If you ever sell him, go out by the back.`,
    i
  };
}
/* you've sold the man in the song */
export function left(i, to, fee) {
  const G = S.G;
  if (G.me < 0 || !T().sg?.[i]) return null;
  delete T().sg[i];
  G.fan = clamp(G.fan - 7, 2, 99);
  const n = DY.tally(i);
  return {
    from: 'sheila',
    t: 'They sang it to the bus',
    b: `About two hundred of them stood outside and sang ${last(i)}'s song until he'd gone${to >= 0 ? ` to ${C(to).s}` : ''}. ${n[0]} matches, ${n[1]} goals${fee ? `, and ${money(fee)}` : ''}. Then they sang one about you. I didn't know you could get that to rhyme.`,
    i
  };
}

// ---------- going back
/* the first time you take a team to a place you used to work */
function back() {
  const G = S.G,
    f = Z.nextFor(G.me);
  if (!f || f.id === 'FRI' || f.m[0] - G.day !== 1 || !isMe(f.m[2])) return null;
  const o = f.m[1],
    c = [...G.my.clubs].reverse().find(c => c.c === o && c.to);
  if (!c || c.p < 10 || !once('back' + o + '_' + c.to)) return null;
  const won = G.my.hon.filter(
      h => h.c === o || (h.c == null && h.y && +String(h.y).slice(0, 4) >= year(c.from) && +String(h.y).slice(0, 4) < year(c.to))
    ),
    q = won.length * 2 + (c.w / c.p - 0.4) * 8 - (c.how === 'resigned' ? 2.5 : 0) + (c.how === 'sacked' && !won.length ? -1 : 0),
    rec = `${c.p} matches, ${c.w} won`;
  /* it does something to you, either way */
  G.lift = (G.lift || 0) + (q > 1 ? 0.012 : -0.012);
  print(`He's back tomorrow`, [
    `${G.my.n} takes ${C(G.me).s} to ${C(o).s} tomorrow, where he was the manager until ${fmtY(c.to)}. ${rec}${
      won.length
        ? `, and ${won
            .map(h => h.n)
            .slice(0, 3)
            .join(', ')}`
        : ''
    }.${c.how === 'sacked' ? ' They sacked him.' : c.how === 'resigned' ? ' He walked out.' : ''}`,
    q > 1
      ? 'They are expected to stand up and clap. It will last until about the third minute.'
      : c.how === 'resigned'
        ? 'A banner has been made. This newspaper has seen it, and it can’t be printed, although the spelling is good.'
        : 'Some of them will clap and some of them won’t, and they’ll argue about it on the way home.'
  ]);
  return {
    from: 'pat',
    t: 'Your old place',
    b:
      q > 1
        ? `They still like you there. The man on the gate asked if you still have the same coat. The lads have noticed, and they've got their chins up.`
        : `I wouldn't use the front door tomorrow. The lads have heard about it as well, and it's making them quiet.`
  };
}

// ---------- a year on
function anniversary() {
  const G = S.G,
    c = G.my.clubs.at(-1);
  if (!quiet(12)) return;
  const n = Math.round((G.day - c.from) / 365.25);
  if (n > 0 && Math.abs(G.day - c.from - n * 365.25) < 1 && c.p > 20 && once('yr' + c.c + '_' + n)) {
    const s = G.sq[G.me].filter(i => (G.P.since[i] || 0) < c.from || (G.dy?.[i] || []).every(e => e[1] !== 'in'));
    return print(`${Cap(n === 1 ? 'a year' : `${num(n)} years`)} in the same chair`, [
      `${G.my.n} has been at ${C(G.me).s} for ${n === 1 ? 'a year' : `${num(n)} years`} today: ${c.p} matches, ${c.w} won, ${c.d} drawn, ${c.p - c.w - c.d} lost. ${s.length ? `${Cap(plural(s.length, 'player'))} in the building ${s.length === 1 ? 'was' : 'were'} there when he walked in.` : 'Not one player is left from the day he walked in.'}`,
      `The chair is the original.`
    ]);
  }
  const m = (G.my.rk?.m || []).find(m => m[1] === G.me && Math.abs(G.day - m[0] - 365) < 1 && Math.abs(m[6]) >= 5.5);
  if (m && G.day - (T().ago ?? -999) > 150 && once('ago' + m[0])) {
    T().ago = G.day;
    const now = Z.place(G.me);
    print(m[6] > 0 ? 'A year ago today' : 'A year ago today, unfortunately', [
      `${C(G.me).s} ${m[3]}, ${C(m[2]).s} ${m[4]}. ${m[6] > 0 ? 'People who were there still go on about it, and so do several thousand who weren’t.' : 'The club shop had to withdraw a calendar.'} ${now ? `This morning they are ${TH(now)}.` : ''}`,
      m[6] > 0
        ? `${G.my.n} said he hadn't noticed the date. It was written on his hand.`
        : `${G.my.n} was asked if he remembered it. He asked which one, which was the wrong answer.`
    ]);
  }
}
/* the old one's gone, and the young one he looked after is still here */
function heirloom() {
  const G = S.G,
    P = G.P,
    now = (G.room?.men || []).map(m => [m[0], m[1]]),
    k = (T().mn ||= {});
  for (const [a, b] of now) k[a + '_' + b] ??= [G.day, P.ab[b], G.names[a]];
  for (const q in k) {
    const [a, b] = q.split('_').map(Number),
      [d, ab, n] = k[q];
    if (P.club[b] !== G.me && P.par[b] !== G.me) {
      delete k[q];
      continue;
    }
    if (P.club[a] === G.me && !(P.flag[a] & F.GONE)) continue;
    delete k[q];
    const up = Math.round((P.ab[b] - ab) / 10);
    if (G.day - d < 150 || up < 1) continue;
    const m = DY.tally(b)[0];
    P.mor[b] = Math.min(96, P.mor[b] + 4);
    return {
      from: 'pat',
      t: 'He left him his boots',
      b: `${n} cleared his peg out. He'd been looking after ${last(b)} since ${mon(d)}, and the lad's gone up ${plural(up, 'level')} since${m ? `, and played ${plural(m, 'match', 'matches')} for you` : ''}. He's left him his boots. They're two sizes too big. ${last(b)} has put them on the shelf and won't let anybody move them.`,
      i: b
    };
  }
  return null;
}
/* a manager you know has lost his job, or got one */
function exchange() {
  const G = S.G;
  for (const n in G.my.vs || {}) {
    const v = G.my.vs[n],
      c = whereIs(n);
    if (v.at === undefined) {
      v.at = c;
      continue;
    }
    if (v.at === c) continue;
    const was = v.at;
    v.at = c;
    if (Math.abs(v.r || 0) < 30) continue;
    if (c < 0) {
      const beat = v.t > G.day - 16 && v.g?.[0] > v.g?.[1];
      if (v.r > 0)
        return {
          from: n,
          t: 'If you hear of anything',
          b: `They've let me go. ${beat ? `It was the ${v.g[0]}–${v.g[1]} that did it, so thank you for that. ` : ''}I'm not ringing for sympathy, I've got a wife for that and she isn't giving me any either. If you hear of anything, you've got the number.`
        };
      return {
        from: 'pike',
        t: `${ln(n)} has gone`,
        b: `${C(was)?.s || 'They'} have sacked ${n}. ${beat ? `You beat him ${v.g[0]}–${v.g[1]} the week before. ` : ''}I asked if he had a message for you. He did. I've put it in the shredder, as a kindness.`
      };
    }
    if (was < 0 && v.r > 0)
      return {
        from: n,
        t: 'Back in work',
        b: `${C(c).s} have given me a go. ${C(c).lg === C(G.me).lg ? 'So we’re in the same division, and I shall have to stop liking you until May.' : 'I’ve got a desk and a plant. If you need to lend anybody out, we’ve got pegs.'}`
      };
  }
  return null;
}

// ---------- the clock
/* every morning. At most one letter, and most mornings none */
export function daily() {
  const G = S.G,
    out = [];
  if (G.me < 0) return out;
  for (const d of G.deals.slice(-60)) {
    if (d[0] < G.day - 1 || T().dl === d[0] + '_' + d[1]) continue;
    const [day, i, from, to, fee] = d;
    if (from === G.me) {
      const l = left(i, to, fee);
      if (l) {
        T().dl = day + '_' + i;
        out.push(l);
      }
    }
  }
  const b = back();
  if (b) out.push(b);
  anniversary();
  if (G.day % 7 === 2 && !out.length) {
    const e = exchange() || heirloom();
    if (e) out.push(e);
  }
  if (G.day % 7 === 5) {
    recall();
    for (const k in G.my.stf || {}) {
      const s = G.my.stf[k],
        w = s.v >= 72 ? 'hi' : s.v <= 28 ? 'lo' : '';
      if (!w && Math.abs(s.v - 50) < 14) s.o = '';
      if (w && s.o !== w && !out.length) {
        s.o = w;
        const y = s.h.find(x => x[2] > 0 === (w === 'hi'));
        out.push({ from: k, t: STF[k][w][0], b: STF[k][w][1](y ? `${y[1]}, for one. ` : '') });
      }
    }
    if (good('anneke') && G.day % 2) for (const i of G.sq[G.me]) if (G.P.inj[i] - G.day > 9) G.P.inj[i] -= 1;
    if (good('pat')) {
      const i = G.sq[G.me].filter(i => G.P.par[i] < 0).sort((a, b) => G.P.mor[a] - G.P.mor[b])[0];
      if (i != null && G.P.mor[i] < 62) G.P.mor[i] += 3;
    }
  }
  return out;
}
export function monthly() {
  const G = S.G;
  if (month(G.day) === 6) {
    const b = become();
    if (b) print(b[0], b[1], 3);
  }
  /* people forget, a bit */
  for (const k in G.my.stf || {}) G.my.stf[k].v = Math.round((50 + (G.my.stf[k].v - 50) * 0.96) * 10) / 10;
  const now = new Set(G.clubs.map(c => c.mgr?.n));
  for (const n in G.my.vs || {}) {
    const v = G.my.vs[n];
    if (v.r) v.r = Math.round(v.r * 0.985 * 10) / 10;
    /* one afternoon, years ago, against somebody who's stopped */
    if (v.p < 3 && Math.abs(v.r || 0) < 12 && !now.has(n) && G.day - (v.t || 0) > 900) delete G.my.vs[n];
  }
  /* once in a while, and nobody gets a second song the same month */
  return month(G.day) % 2 ? sing() : null;
}
/* who played while she was still shaking her head */
export function team(xi) {
  const e = xi.filter(i => i >= 0 && easing(i) > 2);
  if (e.length) did('anneke', -2.5 * e.length, `You played ${last(e[0])} before she'd finished with him`);
  else if (S.G.sq[S.G.me].some(i => easing(i) > 2 && S.G.P.ab[i] / 10 > 0)) did('anneke', 1.4, 'You waited');
}
/* people worth knowing about: for the page with your name at the top */
export function people() {
  const G = S.G,
    l = Object.entries(G.my.vs || {})
      .filter(([, v]) => Math.abs(v.r || 0) >= 15 && v.p)
      .sort((a, b) => Math.abs(b[1].r) - Math.abs(a[1].r))
      .slice(0, 5)
      .map(([n, v]) => {
        const c = whereIs(n);
        return {
          n,
          c,
          w: word(v.r),
          r: v.r,
          t: `${c >= 0 ? C(c).s : 'Out of work'}. Won ${v.w}, drawn ${v.d}, lost ${v.l}${v.y ? `. ${v.y[1]}` : ''}`
        };
      });
  return l;
}
export const desk = () =>
  Object.entries(STAFF).map(([k, x]) => {
    const s = S.G.my.stf?.[k],
      v = staff(k);
    return {
      k,
      n: x.n,
      v,
      w: v >= 72 ? 'With you' : v <= 28 ? 'Sulking' : v > 58 ? 'Coming round' : v < 42 ? 'A bit quiet' : 'Fine',
      t:
        v >= 72
          ? x.on
          : v <= 28
            ? x.off
            : s?.h[0]
              ? s.h[0][1]
              : 'You’ve not given him much to go on'.replace('him', k === 'anneke' ? 'her' : 'him')
    };
  });
