// Asking somebody to come in and sit down. What you can talk about depends on what's happened, and how it goes depends on him.
import {
  S,
  C,
  F,
  POS,
  PNAME,
  name,
  last,
  age,
  clamp,
  chance,
  pick,
  suits,
  fitNow,
  yrsLeft,
  isMe,
  Cap,
  month,
  hash
} from './core.js';
import { SHAPES, HURT, easing } from './squad.js';
import { trait, known, learn, grow } from './mind.js';
import * as RM from './room.js';
import * as VW from './vows.js';
import * as KD from './kids.js';
import * as DY from './diary.js';
import * as Z from './season.js';
import * as W from './life.js';
import * as LV from './live.js';
import { echo } from './tales.js';

const P_ = () => S.G.P,
  r_ = () => RM.room(),
  t = (i, k) => trait(i, k),
  ago = k => S.G.day - (r_().last[k] ?? -999);
/* how often he's been sat in that chair lately. The fourth pat on the back in a month is just a hand */
const worn = i => 1 / (1 + 0.45 * (r_().tk?.[i] || []).filter(d => S.G.day - d < 70).length);
const good = (i, v, m = 0) => {
  const w = worn(i);
  RM.bump(i, v * w, 'said');
  if (m) P_().mor[i] = clamp(P_().mor[i] + Math.round(m * w), 5, 98);
};
const bad = (i, v, m = 0) => {
  RM.bump(i, -v, 'said');
  if (m) P_().mor[i] = clamp(P_().mor[i] - m, 5, 98);
};
const form = (i, v) => (P_().form[i] = clamp(P_().form[i] + v, 20, 99));
const roll = (i, p) => chance(clamp(p + (RM.trust(i) - 50) * 0.005, 0.06, 0.94));
const pos = p => PNAME[POS[p]].toLowerCase();
/* how he's trained, out of ten, this week */
export const drill = i => S.G.room?.tr?.[i] ?? null;
export const drillWord = v =>
  v == null
    ? ''
    : v >= 7.8
      ? 'Best trainer this week'
      : v >= 6.9
        ? 'Training well'
        : v >= 5.8
          ? 'Training as usual'
          : v >= 5
            ? 'Going through the motions'
            : 'Training badly';
const lastRed = i => (S.G.dy?.[i] || []).some(e => e[1] === 'red' && S.G.day - e[0] < 24);
const lately = (i, w, d) => (S.G.mem[i] || []).some(m => m[0] === w && m[2] === S.G.me && S.G.day - m[1] < d);
/* who's in his shirt */
const rival = i => {
  const P = P_();
  return S.G.xi.find(
    j => j >= 0 && j !== i && (P.p1[j] === P.p1[i] || suits(i, SHAPES[S.G.tac.sh].s[S.G.xi.indexOf(j)].p) > 0.96)
  );
};
const newDoor = i => KD.doors(i)[0];

/* l: what you say. if: whether it'd make sense. q: what happens when he sits down. ch: what you can say next, and how he takes it */
export const TOPIC = {
  ask: { l: "What's on your mind?", if: () => true, now: i => RM.tell(i, 'ask') },
  praise: { l: "You've been playing well", if: i => P_().apps[i] > 0, now: i => RM.tell(i, 'praise') },
  telling: { l: "You've not been good enough", if: i => P_().apps[i] > 0, now: i => RM.tell(i, 'telling') },
  lift: {
    l: 'Keep going. It’ll come back',
    if: i => P_().form[i] < 58 && (RM.share(i)?.v || 0) > 0.25,
    now: i => {
      learn(i, 'con');
      if (roll(i, 0.48 + (12 - t(i, 'con')) * 0.02)) {
        form(i, 8);
        good(i, 4, 4);
        return pick([
          `${last(i)} doesn't say much. On the way out he picks up a ball that isn't his and takes it with him. He's better on Thursday.`,
          `He thought you'd got him in to drop him. You can see his shoulders come down about four inches.`
        ]);
      }
      good(i, 1);
      return `“I know,” says ${last(i)}. He does know. Knowing hasn't helped so far.`;
    }
  },
  work: {
    l: "You've been excellent in training",
    if: i => drill(i) != null,
    now: i => {
      learn(i, 'eth');
      const v = drill(i);
      if (v >= 6.9) {
        good(i, 3.5, 3);
        form(i, 2);
        return `Nobody ever says it about training. ${last(i)} checks behind him, in case you meant somebody else.`;
      }
      if (v >= 5.8) return `“Have I?” He thinks about it. He's been the same as he always is, and both of you know it.`;
      bad(i, 2);
      return `He's been awful in training. He looks at Pat. Pat looks at the ceiling. ${last(i)} wonders what else you haven't noticed.`;
    }
  },
  slack: {
    l: 'What’s going on in training?',
    if: i => drill(i) != null,
    now: i => {
      learn(i, 'pro');
      const v = drill(i),
        fair = v < 5.8;
      if (!fair) {
        bad(i, 5, 4);
        return `${last(i)} has been one of the better ones all week. He asks if you've got him mixed up with somebody. You had, a bit.`;
      }
      if (roll(i, 0.4 + (t(i, 'pro') - 9) * 0.03)) {
        grow(i, 'eth', 0.5);
        r_().tr[i] = 6.6;
        good(i, 1.5);
        return `He's got no excuse and he doesn't look for one. He's first out the next morning. Pat timed it.`;
      }
      bad(i, 3, 3);
      return `“I save it for Saturdays,” says ${last(i)}. You both think about his last few Saturdays.`;
    }
  },
  omit: {
    l: 'Why you’re not in the team',
    if: i => !S.G.xi.includes(i) && fitNow(i) && RM.standing(i) !== 'fringe',
    q: i => `${last(i)} sits down. He's brought his boots in with him, which is either a coincidence or a message.`,
    ch: i => {
      const j = rival(i),
        tired = P_().fit[i] < 82 || easing(i) > 0;
      return [
        [
          j != null ? `“${last(j)} is ahead of you at the moment.”` : '“Somebody else is ahead of you at the moment.”',
          () => {
            const fair = j != null && P_().ab[j] + P_().form[j] >= P_().ab[i] + P_().form[i] - 6;
            learn(i, 'com');
            if (fair && roll(i, 0.35 + (t(i, 'pro') + t(i, 'com') - 20) * 0.025)) {
              good(i, 3);
              form(i, 4);
              return `He doesn't like it. He'd have liked it less from somebody else. He goes and trains as if ${j != null ? last(j) : 'the other lad'} is watching.`;
            }
            bad(i, fair ? 1 : 4, fair ? 2 : 5);
            return fair
              ? `“At the moment,” he says. He's going to hang on to that bit.`
              : `He asks which bit of the last month you've been watching. It's quite a good question.`;
          }
        ],
        [
          '“I’m looking after you. You need the rest.”',
          () => {
            if (tired) {
              good(i, 4.5, 3);
              return `He looks at his legs as if they've been talking about him. He knows it's true. “Next week, then,” he says.`;
            }
            bad(i, 4, 3);
            return `He's never felt better in his life. He tells you his resting heart rate. It's very good. Now he thinks you made it up.`;
          }
        ],
        [
          '“You’ll get a proper run. Five starts, before you know it.”',
          () => {
            VW.make(i, 'run', 5);
            good(i, 5, 12);
            return `He says it back to you. “Five starts.” He says it again to somebody in the corridor.`;
          },
          () => !VW.at(i)
        ]
      ];
    }
  },
  time: {
    l: 'How much you’re going to play',
    if: i => !VW.at(i),
    q: i =>
      `“Go on,” says ${last(i)}. ${RM.STAND[RM.standing(i)]}. He's got his own number in mind, and it's written all over him.`,
    ch: i => [
      [
        '“You’ll start soon.”',
        () => {
          VW.make(i, 'start');
          good(i, 3, 11);
          return `${last(i)} asks when. You say soon. He says he'll hold you to that, and he will.`;
        }
      ],
      [
        '“You’ll get your share. No more than that.”',
        () => {
          const st = RM.standing(i);
          if (st === 'star' || st === 'first') {
            bad(i, 2, 4);
            return `“My share,” he says, as if you'd offered him some of his own dinner.`;
          }
          good(i, 3, 3);
          return `He nods. He'd worked that out. It's nice to be told by a person.`;
        }
      ],
      [
        '“You’re not in my plans.”',
        () => {
          learn(i, 'pro');
          P_().flag[i] |= F.WANTS;
          bad(i, 6, 14);
          if (t(i, 'pro') > 12) RM.bump(i, 4);
          return t(i, 'pro') > 12
            ? `He thanks you for being straight with him. He shakes your hand. It's horrible.`
            : `He laughs, and then he sees you're not laughing. His agent will ring by lunchtime. His agent rings before he's got to the car.`;
        }
      ]
    ]
  },
  role: {
    l: 'Playing somewhere different',
    if: i => P_().p1[i] !== 0 && newDoor(i) != null && !r_().yes?.[i],
    q: i => `You draw it on the back of an envelope. ${last(i)}, ${pos(newDoor(i))}. He turns the envelope round.`,
    ch: i => {
      const p = newDoor(i);
      return [
        [
          '“It’s for the team. I need you to do it.”',
          () => {
            learn(i, 'ada');
            if (roll(i, 0.35 + (t(i, 'ada') - 9) * 0.035 + (t(i, 'pro') - 10) * 0.015)) {
              (r_().yes ||= {})[i] = p;
              good(i, 2);
              return `“All right,” he says. “If you need it.” He won't complain about playing ${pos(p)} now. He'll just be slightly in the wrong place.`;
            }
            bad(i, 3, 2);
            return `He's a ${pos(P_().p1[i])}. His dad was a ${pos(P_().p1[i])}. He gives you the envelope back.`;
          }
        ],
        [
          '“I think it might be your best position.”',
          () => {
            learn(i, 'amb');
            if (roll(i, 0.3 + (t(i, 'amb') - 9) * 0.03)) {
              (r_().yes ||= {})[i] = p;
              good(i, 4, 3);
              return `He'd never thought of that. He's thinking of it now. He's asked if the best ones earn more.`;
            }
            bad(i, 2);
            return `He's quiet for a bit. “So you don't think I'm good at this one,” he says. It wasn't what you said. It's what he heard.`;
          }
        ]
      ];
    }
  },
  learn: {
    l: 'Learning a new position, properly',
    if: i => P_().p1[i] !== 0 && age(i) < 31 && P_().p3[i] > 90 && newDoor(i) != null && S.G.kid?.[i]?.k !== 'pos',
    q: i => `It'd take most of a year. Extra mornings with Pat, and a lot of pointing. ${last(i)} listens.`,
    ch: i =>
      KD.doors(i).map(p => [
        `“${Cap(pos(p))}. Start on Monday.”`,
        () => {
          learn(i, 'ada');
          if (roll(i, 0.5 + (t(i, 'ada') + t(i, 'pro') - 20) * 0.02)) {
            KD.set(i, 'pos', p);
            VW.check(i);
            good(i, 2.5);
            return `He's in. Pat has already put the cones out. Pat has put out too many cones.`;
          }
          bad(i, 2);
          return `He'll think about it. You know what that means, and so does he. He doesn't start on Monday.`;
        }
      ])
  },
  away: {
    l: 'The talk about you leaving',
    if: i =>
      !VW.has(i, 'sell') &&
      (S.G.bids.some(b => b.i === i && S.G.day - b.d < 40) ||
        P_().flag[i] & F.WANTS ||
        (RM.standing(i) === 'star' && t(i, 'amb') > 12)),
    q: i => {
      const b = S.G.bids.filter(b => b.i === i && S.G.day - b.d < 40).at(-1);
      return b
        ? `${C(b.c).s} have been asking. ${last(i)} knows they have, and he knows you know.`
        : `${last(i)} has heard other clubs' names in the same sentence as his. Some of the time it was him saying it.`;
    },
    ch: i => [
      [
        '“I won’t stand in your way, if it’s fair.”',
        () => {
          VW.make(i, 'sell');
          good(i, 7, 9);
          return `He's surprised. He'd prepared a speech and now he's got nowhere to put it. He'll play for you till the day it happens.`;
        }
      ],
      [
        '“You’re not for sale. I’m building this round you.”',
        () => {
          learn(i, 'loy');
          if (roll(i, 0.3 + (t(i, 'loy') - t(i, 'amb')) * 0.03)) {
            P_().flag[i] &= ~F.WANTS;
            good(i, 6, 6);
            return `“Round me,” he says. He tries not to look pleased, and he's got the wrong face for it.`;
          }
          bad(i, 3, 5);
          return `He's heard that one. The last lad they built it round is playing in Qatar.`;
        }
      ],
      [
        '“Stay. We’re going to sign somebody.”',
        () => {
          VW.make(i, 'sign');
          good(i, 4, 6);
          return `“Who?” You tell him you can't say. He nods slowly. He'll be counting pegs until the window shuts.`;
        },
        () => !VW.has(i, 'sign')
      ]
    ]
  },
  deal: {
    l: 'A new contract',
    if: i => P_().par[i] < 0 && !VW.has(i, 'deal') && yrsLeft(i) < 3 && !RM.wont(i),
    q: i =>
      `He's here until June ${2000 + P_().end[i]}. ${yrsLeft(i) < 1 ? 'His agent has started answering the phone with your name.' : "There's no hurry, which is the best time to talk."}`,
    ch: i => [
      ['“Let’s sort it out now.”', () => ({ go: 'talk:' + i })],
      [
        '“I’ll get it done in the next few weeks.”',
        () => {
          VW.make(i, 'deal');
          good(i, 4, 7);
          return `He shakes your hand on it. In football, a handshake's worth nothing at all unless you break it.`;
        }
      ]
    ]
  },
  loan: {
    l: 'Going out on loan',
    if: i => age(i) < 24 && P_().par[i] < 0 && !VW.has(i, 'loan') && ['kid', 'fringe', 'squad'].includes(RM.standing(i)),
    q: i => `Somewhere smaller, with worse showers, where he'd play every week.`,
    ch: i => [
      [
        '“I’ll find you a club before the window shuts.”',
        () => {
          VW.make(i, 'loan');
          good(i, 4, 6);
          return `He'd go tomorrow. He'd go in those shoes. He asks if they let you choose the number.`;
        }
      ],
      [
        '“I’d sooner keep you here and watch you.”',
        () => {
          if (t(i, 'amb') > 13) {
            bad(i, 1.5, 3);
            return `“Watch me do what?” he says, and it's fair enough.`;
          }
          good(i, 3, 2);
          return `He likes that. He's got a drawer here.`;
        }
      ]
    ]
  },
  plan: {
    l: 'What you need to work on',
    if: i => age(i) < 23 && !S.G.kid?.[i] && !VW.has(i, 'plan'),
    q: i => `He's got a list of his own. Number one is free kicks. Everybody's number one is free kicks.`,
    ch: i => [
      ['“Let’s decide it now.”', () => ({ go: 'kid:' + i })],
      [
        '“I’ll have a plan for you in a fortnight.”',
        () => {
          VW.make(i, 'plan');
          good(i, 4, 4);
          return `“A plan,” says ${last(i)}. Nobody's ever had a plan for him before. The last one had a nickname for him.`;
        }
      ]
    ]
  },
  old: {
    l: 'Looking after one of the young ones',
    if: i =>
      age(i) > 27 &&
      r_().men.length < 3 &&
      !r_().men.some(m => m[0] === i) &&
      S.G.sq[S.G.me].some(j => age(j) < 21.5 && !r_().men.some(m => m[1] === j)),
    q: i => `${last(i)} remembers the one who looked after him. He still sends him a card.`,
    ch: i =>
      S.G.sq[S.G.me]
        .filter(j => age(j) < 21.5 && !r_().men.some(m => m[1] === j))
        .sort((a, b) => RM.bond(i, b) - RM.bond(i, a) || P_().pot[b] - P_().pot[a])
        .slice(0, 4)
        .map(j => [
          `“${last(j)}. Keep an eye on him.”`,
          () => {
            learn(i, 'lea');
            if (roll(i, 0.42 + (t(i, 'lea') + t(i, 'pro') - 20) * 0.03)) {
              RM.DO.mentor({ i, j });
              return `He'd be glad to. By Thursday ${last(j)} is folding his kit. Nobody told him to. ${last(i)} just looked at it.`;
            }
            bad(i, 1);
            return `He says he's got three of his own at home. He'll say hello to the lad.`;
          }
        ])
  },
  lead: {
    l: 'Being one of the leaders',
    if: i => age(i) > 20 && r_().cap !== i,
    q: i => {
      const c = RM.captain();
      return `${c >= 0 ? `${last(c)} has the armband. ` : 'Nobody has the armband. '}${known(i, 'lea') ? `You know what ${last(i)}'s like in there.` : `You're not sure what ${last(i)}'s like when you're out of the room.`}`;
    },
    ch: i => [
      ['“The armband’s yours.”', () => ({ band: i })],
      [
        '“I’d like you to be vice-captain.”',
        () => {
          const w = r_().vc;
          r_().vc = i;
          learn(i, 'lea');
          good(i, 5, 5);
          if (w != null && w !== i && w >= 0 && P_().club[w] === S.G.me) RM.bump(w, -5, 'band-');
          DY.log(i, 'vice');
          return `“Vice,” says ${last(i)}. “So if he falls over.” If he falls over, yes.`;
        },
        () => r_().vc !== i
      ],
      [
        '“I need you to say more in there.”',
        () => {
          learn(i, 'lea');
          if (roll(i, 0.25 + (t(i, 'lea') - 7) * 0.045)) {
            grow(i, 'lea', 0.6);
            good(i, 3, 2);
            return `He says he didn't think it was his place. You tell him it is. He's louder on Saturday, and mostly it's helpful.`;
          }
          return `He looks at you as if you'd asked him to sing. He won't. Some of them don't, and it's not a crime.`;
        }
      ]
    ]
  },
  disc: {
    l: 'That red card, and what it cost us',
    if: i => lastRed(i),
    q: i => `He's sat very straight. He's wearing a shirt with a collar.`,
    ch: i => [
      [
        '“Two weeks’ wages.”',
        () => {
          learn(i, 'tem');
          C(S.G.me).bank += P_().wage[i] * 2;
          bad(i, t(i, 'pro') > 11 ? 1 : 6, 3);
          for (const j of S.G.sq[S.G.me]) if (j !== i && t(j, 'pro') > 12) RM.bump(j, 0.8);
          if (chance(0.4 + (t(i, 'pro') - 10) * 0.03)) grow(i, 'tem', 0.6);
          return t(i, 'pro') > 11
            ? `“Fair enough.” He asks where it goes. It goes on the Christmas party. He'll be paying for his own turkey.`
            : `He says it was never a red. He's got the clip on his phone. He plays it for you, and it's a red.`;
        }
      ],
      [
        '“Don’t do it again.”',
        () => {
          learn(i, 'tem');
          good(i, 1.5);
          if (chance(0.25)) grow(i, 'tem', 0.4);
          return `He won't. He says he won't. The last manager's still got a tape of him saying he wouldn't.`;
        }
      ],
      [
        '“I’d have done the same.”',
        () => {
          good(i, 6, 4);
          for (const j of S.G.sq[S.G.me]) if (j !== i && t(j, 'pro') > 13) RM.bump(j, -1.2);
          return `He laughs, properly. It's round the building by lunch. The sensible ones have looked at each other.`;
        }
      ]
    ]
  },
  help: {
    l: 'How are you, really?',
    if: i =>
      (r_().s[i] != null && r_().s[i] < 62) || lately(i, 'mate', 60) || P_().inj[i] - S.G.day > 14 || RM.rows(i).length > 0,
    q: i =>
      P_().inj[i] - S.G.day > 14
        ? `${last(i)} has ${HURT[P_().why[i]]?.[0] || 'a long one'}. He's been watching the others train through a window.`
        : r_().s[i] != null && r_().s[i] < 62
          ? `${last(i)} hasn't been here long. He's still using the map on his phone to get home.`
          : lately(i, 'mate', 60)
            ? `The peg next to ${last(i)} has been empty since his mate left. He hangs his coat on it.`
            : `Somebody in there isn't speaking to him. He hasn't mentioned it. Everybody else has.`,
    ch: i => [
      [
        '“Take a couple of days. Go home.”',
        () => {
          P_().fit[i] = clamp(P_().fit[i] - 4, 30, 100);
          good(i, 7, 9);
          if (r_().s[i] != null) r_().s[i] = Math.min(100, r_().s[i] + 9);
          return `He doesn't know what to say, so he says thank you twice. He's back on Thursday, a bit behind, and a bit more like himself.`;
        }
      ],
      [
        '“What would help?”',
        () => {
          learn(i, 1);
          const l = RM.leaders(4).find(j => j !== i);
          good(i, 4, 5);
          if (l != null && r_().s[i] != null) r_().s[i] = Math.min(100, r_().s[i] + 6);
          return `It takes him a while. It's not a big thing. It's never a big thing.${l != null ? ` ${last(l)} drives past his house every morning, it turns out. That's that sorted.` : ''}`;
        }
      ],
      [
        '“You’re a footballer. Get on with it.”',
        () => {
          bad(i, 8, 8);
          if (t(i, 'det') > 14) form(i, 3);
          return `“Right,” says ${last(i)}. He closes the door behind him with a lot of care.`;
        }
      ]
    ]
  },
  sorry: {
    l: 'I got something wrong',
    if: i =>
      ago('sorry' + i) > 60 && (lately(i, 'broke', 160) || (S.G.room.at[i] || []).some(a => a[1] <= -5 && S.G.day - a[2] < 45)),
    q: i => `He didn't expect to be asked in for this. ${last(i)} sits on the edge of the chair.`,
    ch: i => [
      [
        '“I should have handled it better.”',
        () => {
          r_().last['sorry' + i] = S.G.day;
          learn(i, 'pro');
          if (roll(i, 0.62 + (t(i, 'pro') - 10) * 0.02)) {
            RM.bump(i, 9, 'said');
            P_().mor[i] = clamp(P_().mor[i] + 6, 5, 98);
            return `He lets you get to the end. “All right,” he says. It isn't forgotten. It's been put down somewhere, though, and he's not carrying it about.`;
          }
          RM.bump(i, 2, 'said');
          return `He hears you out. He says he'd like to see it, not hear it. That's not a no.`;
        }
      ],
      [
        '“I’m sorry you feel like that.”',
        () => {
          r_().last['sorry' + i] = S.G.day;
          bad(i, 4, 3);
          return `He repeats it back to you slowly, one word at a time. It sounds worse every time.`;
        }
      ]
    ]
  },
  room: {
    l: 'What’s it like in there?',
    if: i => RM.leaders(4).includes(i),
    q: i => `People tell ${last(i)} things. It'd be up to him whether he tells you.`,
    ch: i => {
      const u = S.G.sq[S.G.me]
        .filter(j => j !== i && P_().mor[j] < 45 && P_().par[j] < 0)
        .sort((a, b) => P_().mor[a] - P_().mor[b])[0];
      return [
        [
          '“Tell me what they’re saying.”',
          () => {
            if (RM.trust(i) < 40) return `“They're fine,” he says. He's looking at the door. They're not fine.`;
            const n = {};
            for (const j of S.G.sq[S.G.me])
              for (const w of RM.why(j)) if (w.v < 0 && !['trust', 'said'].includes(w.k)) n[w.t] = (n[w.t] || 0) + 1;
            const l = Object.entries(n)
              .filter(x => x[1] > 1)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 2);
            good(i, 2);
            return l.length
              ? `He gives it to you straight. “A few of them are saying the same things.” ${l.map(x => `${x[0]}: that's ${x[1]} of them.`).join(' ')}`
              : `“Honestly? They're all right. Somebody's nicking the good shampoo. That's about it.”`;
          }
        ],
        ...(u != null
          ? [
              [
                `“Have a word with ${last(u)} for me.”`,
                () => {
                  if (RM.trust(i) < 42) return `He says he's not your messenger. It's said nicely. He means it.`;
                  if (chance(clamp(0.35 + (t(i, 'lea') - 9) * 0.035 + RM.bond(i, u) * 0.02, 0.1, 0.85))) {
                    RM.bump(u, 5, 'mateword');
                    P_().mor[u] = clamp(P_().mor[u] + 6, 5, 98);
                    good(i, 1);
                    return `You see them in the car park, talking for a long time over the roof of a car. ${last(u)} is a bit better the next day. Neither of them mentions it.`;
                  }
                  RM.bump(u, -1.5);
                  return `${last(u)} asks ${last(i)} whether you sent him. ${last(i)} is a terrible liar.`;
                }
              ]
            ]
          : [])
      ];
    }
  }
};
export const canTalk = i => ago('u' + i) >= 7;
/* what there is to talk about, today, with him. The most to the point first */
const RANK = [
  'sorry',
  'help',
  'disc',
  'away',
  'omit',
  'ask',
  'lift',
  'praise',
  'telling',
  'slack',
  'work',
  'time',
  'deal',
  'room',
  'loan',
  'plan',
  'old',
  'lead',
  'role',
  'learn'
];
export function topics(i) {
  const P = P_();
  if (!r_() || P.club[i] !== S.G.me) return [];
  const own = P.par[i] < 0;
  return RANK.filter(
    k =>
      ago('u' + i + k) >= (['praise', 'telling'].includes(k) ? 14 : 30) &&
      (own || ['ask', 'praise', 'telling', 'lift', 'omit', 'help', 'work', 'slack', 'disc', 'sorry'].includes(k))
  )
    .filter(k => {
      /* one or the other about training, whichever's nearer the truth, unless there's nothing in it */
      if (k === 'slack') return drill(i) != null && drill(i) < 5.8;
      if (k === 'work') return drill(i) != null && drill(i) >= 6.9;
      return TOPIC[k].if(i);
    })
    .map(k => ({ k, l: TOPIC[k].l, more: !!TOPIC[k].ch }));
}
/* he's sat down. What could you say? */
export const open = (i, k) => {
  const T = TOPIC[k];
  if (!T?.ch) return null;
  return {
    q: [T.q(i), echo(i)].filter(Boolean).join(' '),
    ch: T.ch(i)
      .map((c, n) => ({ n, l: c[0], ok: !c[2] || c[2]() }))
      .filter(c => c.ok)
  };
};
const mark = (i, k) => {
  const r = r_();
  r.last['u' + i] = r.last['u' + i + k] = S.G.day;
  const l = ((r.tk ||= {})[i] ||= []);
  l.push(S.G.day);
  if (l.length > 6) l.shift();
  DY.log(i, 'talk', k);
};
export function say(i, k, n) {
  const T = TOPIC[k];
  if (!T || !canTalk(i) || !topics(i).some(t => t.k === k)) return '';
  const c = T.ch ? T.ch(i)[n] : [T.l, () => T.now(i)];
  if (!c || (c[2] && !c[2]())) return '';
  /* how worn he is counts the ones before this, not this one */
  const a = RM.trust(i),
    w = worn(i),
    o = c[1]();
  if (!T.ch && RM.trust(i) > a && ['praise', 'ask'].includes(k)) r_().t[i] = Math.round((a + (RM.trust(i) - a) * w) * 10) / 10;
  if (o?.go && o.go.startsWith('kid')) return o;
  mark(i, k);
  return o;
}

// ---------- everybody at once
const res = () => (r_().h || []).slice(0, 5);
const n_ = () => S.G.cp[C(S.G.me).lg]?.teams.length || 20;
const lp = () => Z.tab(C(S.G.me).lg)?.find?.(x => x.c === S.G.me)?.p ?? Z.runOf(S.G.me, 60, C(S.G.me).lg).length;
/* which one speaks up, and whether he's with you */
const voice = () => {
  const l = RM.leaders(4),
    a = l.filter(i => RM.trust(i) < 44).sort((x, y) => RM.trust(x) - RM.trust(y))[0];
  return { yes: l.find(i => RM.trust(i) >= 52) ?? l[0], no: a };
};
export const MEET = {
  new: {
    t: 'First day',
    if: () => S.G.my.clubs.length > 0 && S.G.day - S.G.my.clubs.at(-1).from < 15,
    q: () => `They've all got chairs. Two of them have put their chairs near the door.`,
    ch: [
      [
        '“Everybody starts level.”',
        {
          mor: 4,
          who: i =>
            ['fringe', 'kid', 'squad'].includes(RM.standing(i)) ? 5 : ['star', 'first'].includes(RM.standing(i)) ? -1 : 1
        },
        `The ones at the back sit up. The ones at the front wonder what they did to deserve level.`
      ],
      [
        '“You’re a good side. I’m here to help.”',
        { mor: 3, who: i => (RM.standing(i) === 'star' ? 4 : 2) },
        `It's polite, and it goes down politely. Somebody says, “Nice to meet you,” and means it.`
      ],
      [
        '“Things are going to change.”',
        { mor: -2, who: i => (t(i, 'pro') > 12 ? 4 : t(i, 'ada') < 9 ? -4 : 0), form: 2 },
        `Nobody asks what. A few of them look pleased. A few of them look at the photograph of the last manager.`
      ]
    ]
  },
  start: {
    t: 'What we want from this season',
    if: () => [7, 8].includes(month(S.G.day)) && lp() < 4,
    q: () => `The chair wants this: ${S.G.aim.s.toLowerCase()}. They want to know what you want.`,
    ch: [
      [
        '“That, and a bit more.”',
        { mor: 4, who: i => (t(i, 'amb') > 12 ? 4 : t(i, 'con') < 8 ? -2 : 1), big: 1 },
        `There's a noise. It's a good noise. Nish will want to know what “a bit” is.`
      ],
      [
        '“One match at a time.”',
        { mor: 1, who: i => (t(i, 'pro') > 11 ? 2 : 0) },
        `Somebody was going to say it. It might as well be you.`
      ],
      [
        '“Work hard and nobody will get shouted at.”',
        { mor: 0, who: i => (t(i, 'eth') > 11 ? 3 : -1), form: 1 },
        `Fair rules. Pat is standing behind you, nodding at the wrong moments.`
      ]
    ]
  },
  run: {
    t: 'This run',
    if: () => res().length >= 4 && res().reduce((a, m) => a + m.got, 0) <= res().length * 0.65,
    q: () => `Nobody's talking. There's a radio on somewhere and nobody wants to be the one to turn it off.`,
    ch: [
      [
        '“This one’s on me. Not you.”',
        { mor: 7, who: i => (t(i, 'con') < 11 ? 5 : 2), bd: -1 },
        `They didn't expect that. It isn't completely true and they know it isn't, and that's why it works.`
      ],
      [
        '“You’re better than this, and I’ve got the tapes.”',
        { mor: 2, who: i => (t(i, 'pro') > 10 ? 3 : -2), form: 3 },
        `You show them eleven minutes from October. They were good in October. You leave it on a bit too long.`
      ],
      [
        '“Some of you won’t be here in January.”',
        { mor: -7, who: i => (t(i, 'det') > 13 ? 2 : -5), form: 5 },
        `It gets a reaction. It gets a very good Tuesday. After that it gets an agent on every phone in the building.`
      ]
    ]
  },
  drop: {
    t: 'Staying up',
    if: () => lp() > 12 && Z.place(S.G.me) > n_() - 6,
    q: () => `The table's on the wall. Somebody has put a coat over it.`,
    ch: [
      [
        '“Look at it. Then forget it.”',
        { mor: 3, who: i => (t(i, 'pre') > 10 ? 3 : 0), form: 2 },
        `You take the coat off. They look. It's only numbers. You put the coat back.`
      ],
      [
        '“Think about the people who work here.”',
        { mor: 1, who: i => (t(i, 'loy') > 10 ? 6 : 1), boost: 0.02 },
        `You name them. Sheila. The two lads who cut the grass. Nobody makes a joke, which is how you know.`
      ],
      [
        '“Nobody else thinks you can do it.”',
        { mor: 0, who: i => (t(i, 'com') > 12 ? 5 : -2), boost: 0.025 },
        `Half of them want to prove everybody wrong. The other half thinks everybody has a point.`
      ]
    ]
  },
  title: {
    t: 'The thing nobody’s mentioning',
    if: () => lp() > n_() && Z.place(S.G.me) <= 3,
    q: () => `They're near the top with the end in sight. Everybody's touching wood. You're running out of wood.`,
    ch: [
      [
        '“We’re going to win it.”',
        { mor: 5, who: i => (t(i, 'pre') > 11 ? 4 : t(i, 'pre') < 8 ? -4 : 1), boost: 0.015 },
        `You said it out loud. Pat had to go and stand outside.`
      ],
      [
        '“Same as last week. Nothing’s different.”',
        { mor: 2, who: () => 2 },
        `Everything's different. But it's nice of you to say so, and some of them sleep.`
      ],
      [
        '“You’ll remember this for the rest of your lives.”',
        { mor: 3, who: i => (age(i) > 29 ? 5 : t(i, 'pre') < 8 ? -3 : 1), boost: 0.012 },
        `The old ones go quiet. They know. The young ones will know later.`
      ]
    ]
  },
  final: {
    t: 'The big one',
    if: () => {
      const f = Z.nextFor(S.G.me);
      return !!f && f.m[0] - S.G.day < 5 && LV.bigNight(f.id, f.m) >= 0.55;
    },
    q: () =>
      `They've all had messages from people they went to school with. There's one more of these to do before the match, and it's this.`,
    ch: [
      [
        '“Enjoy it.”',
        { mor: 4, who: i => (t(i, 'pre') < 10 ? 3 : 1), boost: 0.012 },
        `“You enjoy it,” says somebody. It's the first laugh of the week.`
      ],
      [
        '“Nobody remembers who lost.”',
        { mor: 0, who: i => (t(i, 'pre') > 11 ? 3 : -3), boost: 0.02 },
        `That isn't true. They'll all remember. But you can feel the room get smaller, and that's what you wanted.`
      ],
      [
        'Say nothing. Read out the team',
        { mor: 1, who: i => (S.G.xi.includes(i) ? 3 : -1), boost: 0.008 },
        `Eleven names. You hear every one of them land.`
      ]
    ]
  },
  row: {
    t: 'What’s going on in here',
    if: () => RM.support() < 44 || r_().ties.filter(t => t[2] <= -7).length > 0,
    q: () =>
      `${r_().ties.some(t => t[2] <= -7) ? 'Two of them are sitting as far apart as the walls allow.' : 'Nobody looks up when you come in.'}`,
    ch: [
      ['Let them have it out', { mor: 0, who: () => 0, air: 1 }, ''],
      [
        '“Whatever it is, it stops at that door.”',
        { mor: -1, who: i => (t(i, 'pro') > 11 ? 3 : -2) },
        `They look at the door. It's a normal door. It'll have to do.`
      ],
      [
        '“If it’s me, say so.”',
        { mor: 2, who: i => (RM.trust(i) < 45 ? 6 : 1), bd: -1 },
        `It's a long pause. Then somebody does, and it's not even unreasonable. You write it down. They see you write it down.`
      ]
    ]
  },
  band: {
    t: 'The new captain',
    if: () => {
      const c = r_().cap;
      return c >= 0 && lately(c, 'captain', 12);
    },
    q: () => `${last(RM.captain())} is standing next to you. He doesn't know what to do with his arms.`,
    ch: [
      [
        '“He’s earned it.”',
        { mor: 2, who: i => (RM.bond(i, RM.captain()) > 3 ? 3 : 0), cap: 5 },
        `There's some clapping. It starts with his mates and it spreads. He looks at his boots.`
      ],
      [
        '“If you’ve got a problem, take it to him first.”',
        { mor: 0, who: () => 1, cap: 3, lea: 1 },
        `He looks at you. You hadn't mentioned that part. By Friday he's had four of them, and one was about parking.`
      ]
    ]
  }
};
/* a meeting that's about something. Once in a month, or they stop hearing you */
export const canMeet = () => ago('meet') >= 28;
export const meets = () => (r_() ? Object.keys(MEET).filter(k => ago('meet' + k) > 60 && MEET[k].if()) : []);
export function gather(k, n) {
  const M = MEET[k],
    c = M?.ch[n],
    r = r_(),
    G = S.G;
  if (!c || !canMeet() || !meets().includes(k)) return '';
  if (c[1].air) {
    r.last['meet' + k] = G.day;
    const o = RM.meet();
    for (const t of r.ties) if (t[2] <= -7 && chance(0.45)) t[2] += 5;
    return o;
  }
  r.last.meet = r.last['meet' + k] = G.day;
  const [l, f, say] = c,
    v = voice(),
    /* the same words are worth more from somebody they believe */
    w = clamp(0.45 + RM.support() / 90, 0.5, 1.4);
  for (const i of G.sq[G.me]) {
    const d = f.who(i);
    RM.bump(i, d > 0 ? d * w : d, Math.abs(d) > 2 ? 'meet' : null);
    P_().mor[i] = clamp(P_().mor[i] + Math.round(f.mor * (f.mor > 0 ? w : 1)), 5, 98);
    if (f.form) form(i, f.form);
  }
  if (f.boost) G.lift = clamp((G.lift || 0) + f.boost * w, -0.12, 0.12);
  if (f.bd) W.board(f.bd);
  const cap = RM.captain();
  if (cap >= 0 && f.cap) RM.bump(cap, f.cap, 'band');
  if (cap >= 0 && f.lea) grow(cap, 'lea', 0.6);
  if (f.big) W.board(1);
  let x = '';
  if (v.no != null && chance(0.55)) {
    RM.bump(v.no, -1.5);
    for (const j of RM.friends(v.no)) RM.bump(j, -1);
    x = ` ${last(v.no)} says what a couple of them are thinking, and he doesn't say it quietly. You let him finish.`;
  } else if (v.yes != null && RM.trust(v.yes) >= 52)
    x = ` ${last(v.yes)} says, “You heard him,” and that helps more than anything you said.`;
  return say + x;
}
