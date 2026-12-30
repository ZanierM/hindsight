// Things players come and say to you, and what you can say back. Nobody turns up without a reason: every one of these starts with something
// that has actually happened. The men themselves are quoted as little as possible. They'd only deny it.
// ch: [what you say, what happens, what it does]. A choice can be a gamble whose odds depend on who he is: { roll: [chance, good, bad] }
export const TALK = {
  /* a senior man who isn't playing */
  omit: {
    gap: 55,
    t: ['{p} wants a word', 'Have you got a minute?', '{p} is in the doorway'],
    b: [
      "He's standing in your doorway with his coat on, and it isn't because he's cold. He's not started for {weeks} weeks, and he's counted. He thinks he's better than the man who has. {knows}",
      "{pn} has worked out how many minutes he's had lately. He did it on the back of a team sheet. He'd like to know what he's done wrong, and he asked it very politely, which was worse.",
      "He's not shouting. He's shut the door behind him, and sat down without being asked. {weeks} weeks, he says. He'd like a reason, and he'd like it to be a football one.",
      "{pn} used to play here. That's how he put it. {weeks} weeks since he started, and he'd like to know if anybody's told the programme editor, because he's still in it.",
      "He's knocked, which he never does. {pn} hasn't started for {weeks} weeks and he says he's trained better than he's ever trained, and Pat, who doesn't take sides, coughed. {knows}",
      "{pn} asked if you had a minute and then used eleven of them. It came to this: {weeks} weeks, no start, and nobody's said why.",
      "He's brought his boots in with him and put them on your desk. {pn} says they're clean, and that's his point."
    ],
    ch: (c, i, t) => [
      [
        "You'll start soon. My word.",
        'He shakes your hand properly. He will remember the date.',
        { him: 14, tru: 4, vow: 'start' }
      ],
      [
        "The man in front of you is playing better. That's the reason.",
        '',
        {
          roll: [
            0.25 + t('com') * 0.03 + t('pro') * 0.012,
            [
              "He doesn't like it. He nods anyway, and he's first out for training the next day.",
              { him: 2, tru: 6, form: 5, kn: 'com' }
            ],
            ["He says that isn't what the ball says. He goes home, and then he rings his agent.", { him: -9, tru: -5, kn: 'com' }]
          ]
        }
      ],
      [
        "I'm saving you for the ones that matter.",
        '',
        {
          roll: [
            0.4 + t('ada') * 0.01,
            ['He thinks about that. He decides to like it.', { him: 6, tru: 1, due: [35, 'saved'] }],
            ['“Which ones are those?” he asks, and waits, and you both look at the fixture list.', { him: -4, tru: -4 }]
          ]
        }
      ],
      [
        "There's the door, and there's the window. One's open.",
        'He goes quiet, then goes home, then rings his agent. By teatime the rest of them know.',
        { him: -16, tru: -14, do: 'wants', sup: -1 }
      ]
    ]
  },
  /* a youngster */
  kid: {
    gap: 80,
    t: ['A knock at the door', '{p} has been sent by his mum', 'The lad would like a word'],
    b: [
      "{pn} is {age}. He's been outside your door for ten minutes, working up to knocking. He'd like to know if he's any nearer the team than he was in the summer.",
      "It's {pn}. He trains like he's being filmed. He wants to know what he has to do to get a game, and he's brought a pen.",
      "{pn} would like a chance. He didn't say it like that. He said he'd carry the bags, if it helped, and then went red.",
      "{pn} is {age} and he's done everything Pat's asked, including the thing with the tyres, which was a joke. He'd like to know when.",
      "He's written it down so he'd get it right. It says: {pn}, {age}, ready. The word “ready” has been crossed out and put back.",
      "{pn} asked what he should work on. You could see he was hoping you'd say “nothing, you're playing”. He's got a very honest face, for a footballer.",
      "The coaches say {pn} stays behind until somebody turns the lights off. He's {age}. He wants to know if anybody's noticed, apart from the electricity company.",
      "{pn} has been offered a night out by the older ones and said no, he might be needed. He's asking if he might be."
    ],
    ch: (c, i, t) => [
      [
        "You'll get a start this month. I mean it.",
        "He leaves without opening the door properly and has to come back for his shoe. He's rung home before he's reached the car park.",
        { him: 16, tru: 9, vow: 'start' }
      ],
      [
        "Keep doing what you're doing. It's being noticed.",
        '',
        {
          roll: [
            0.35 + t('pro') * 0.025,
            ["He believes you, and he does. Pat's found him in the gym twice.", { him: 5, tru: 3, grow: ['eth', 0.6] }],
            ["He's heard that one. The last manager said it too.", { him: -5, tru: -3 }]
          ]
        }
      ],
      [
        'Go out on loan and play every week.',
        "He's not sure. Then he thinks about playing every week. He'd go.",
        { him: 2, tru: 2, do: 'wantsloan' }
      ],
      [
        "You're not ready. I'd be lying if I said you were.",
        '',
        {
          roll: [
            0.3 + t('det') * 0.03,
            [
              "It hurts, you can see it. He's out there an hour early in the morning.",
              { him: -2, tru: 5, grow: ['det', 0.8], form: 4 }
            ],
            ['He says thank you, very quietly. Pat has to go and find him.', { him: -10, tru: -2 }]
          ]
        }
      ]
    ]
  },
  /* the captain, about the room */
  morale: {
    gap: 45,
    t: ['The captain shuts the door', "It isn't about him", 'A quiet word from the armband'],
    b: [
      "{pn} doesn't want anything. He says that first. He says the room's not right: people are eating in their cars. {who}He thought you should hear it from him and not from the Gazette.",
      "The captain has asked for ten minutes. {pn} says there are two tables at lunch now, and nobody's laughing at either of them. {who}He'd like you to do something. He didn't say what.",
      "{pn} says he's tried. He says a captain can do about half of it. {who}The other half is you."
    ],
    ch: (c, i, t) => [
      ['Get everybody in. Now.', '', { do: 'meeting' }],
      [
        "Leave it with me. I'll see them one at a time.",
        "It takes most of a week and four pots of tea. It's worth it.",
        { sup: 2.5, mor: 3, tru: 4, coh: -2 }
      ],
      [
        "That's your job, isn't it?",
        "He looks at the armband, and then at you. He does it, because he's that sort of man. He won't be back to ask.",
        { tru: -12, him: -8, mor: 1 }
      ],
      [
        'Take them all out. Put it on my card.',
        "Bowling. The goalkeeper won. There was singing. It didn't fix anything, and everybody feels better.",
        { mor: 6, sup: 1, fit: -3, cash: -4 }
      ]
    ]
  },
  /* he's outgrown the place, or thinks he has */
  bigger: {
    gap: 90,
    t: ["{p} thinks it's time", 'A conversation you knew was coming', '{p} has something to say'],
    b: [
      "{pn} says he's been happy here. He says it the way people do before they say something else. He thinks he can play at a higher level, and he'd like to find out while he still can. {knows}",
      "He's thought about it a lot, he says. {pn} wants to play for the big ones, on the big nights, and he isn't sure those are coming here.",
      "It's about the future. {pn} has been looking at the table and he's been looking at the calendar, and he'd like to leave in the next window, with your blessing if you've got one."
    ],
    ch: (c, i, t) => [
      [
        "If a proper bid comes in, I won't stand in your way.",
        'He shakes your hand. He plays with his shoulders down for the first time in weeks.',
        { him: 14, tru: 8, vow: 'sell' }
      ],
      [
        "Look at what we're building. Stay and be part of it.",
        '',
        {
          roll: [
            clampP(0.12 + t('loy') * 0.032 + (c.over > 0 ? 0.18 : -0.05) - t('amb') * 0.008),
            [
              "He listens. You're quite good at this. He'll give it until the summer.",
              { him: 9, tru: 7, due: [120, 'building'], kn: 'loy' }
            ],
            ["He says he looked, and that's why he's here.", { him: -7, tru: -2, kn: 'amb', do: 'wants' }]
          ]
        }
      ],
      [
        "You've got a contract.",
        "He knows. He's read it. So has his agent, twice, this morning.",
        { him: -15, tru: -13, do: 'wants' }
      ]
    ]
  },
  /* always on, never for long */
  cameo: {
    gap: 60,
    t: ['Eleven minutes', '{p} is warm. He is always warm', 'About the bench'],
    b: [
      "{pn} has come on {n} times in the last few matches, and never with more than a quarter of an hour left. He says he's got the cleanest shirt at the club. He's joking. He isn't joking.",
      "{pn} says by the time he's found out who he's marking, the fourth official's got the board up. He'd like a proper go, or he'd like to know why not.",
      "{pn} has come on {n} times, mostly to stand in a wall. He'd like to start one and see what the first half looks like.",
      "{pn} has worked out that he's warmed up for longer than he's played. He says he's now the fittest spectator in the league.",
      'He does the running up and down, he takes the bib off, he gets eight minutes. {pn} would like to be tired, just once, in front of people.',
      "{pn} said his nan leaves before he comes on, because of the bus. That's {n} times now. He'd like her to see one."
    ],
    ch: (c, i, t) => [
      [
        "You'll get a start. You've earned one.",
        'He goes out like a man who has found a tenner.',
        { him: 13, tru: 5, vow: 'start' }
      ],
      [
        "You change matches for me. That's a job, and you're the best at it.",
        '',
        {
          roll: [
            0.3 + t('ada') * 0.015 + t('loy') * 0.015,
            ["He hadn't thought of it as a job. He quite likes having one.", { him: 7, tru: 5, kn: 'ada' }],
            ['“So is the kit man,” he says.', { him: -6, tru: -3 }]
          ]
        }
      ],
      [
        'Everybody wants to start. There are eleven shirts.',
        "He says he can count. He's been counting for weeks.",
        { him: -7, tru: -4 }
      ]
    ]
  },
  /* asked to be something he isn't */
  place: {
    gap: 70,
    t: ['{p} would like his own position back', "It isn't complicated, he says", 'Wrong side of the pitch'],
    b: [
      "{pn} is a {pos}. He's told you before. He's been playing somewhere else for {n} matches and he says it's like being asked to write with your foot.",
      "He'll play anywhere for the team, he says, and then he says he's a {pos}. {pn} would like to be one again before he forgets how.",
      "{pn} went to the wrong place for a team photograph, out of habit. {n} matches now. He's a {pos}, and he'd like it back.",
      "He can do it, he says, he's not saying he can't. He's saying he's a {pos}, and he's got {n} matches' worth of evidence, and none of it's flattering.",
      '{pn} asked Pat what a {pos} does these days. Pat told him. {pn} said that sounded nice.'
    ],
    ch: (c, i, t) => [
      [
        "You'll be a {pos} again from now on.",
        "He's delighted. He's already gone to stand there.",
        { him: 12, tru: 5, vow: 'pos' }
      ],
      [
        'I need you there. Nobody else can do it.',
        '',
        {
          roll: [
            0.25 + t('ada') * 0.02 + t('pro') * 0.02,
            [
              "He grumbles, and then he asks you for the videos. He's going to learn it properly.",
              { him: 3, tru: 5, kn: 'ada', do: 'learnspot' }
            ],
            ["He says that's what people say when they've not signed anybody.", { him: -7, tru: -4 }]
          ]
        }
      ],
      ["Play where you're told.", "He does. He'll do exactly that and nothing more.", { him: -11, tru: -9, form: -5 }]
    ]
  },
  /* taken off, again */
  hooked: {
    gap: 55,
    t: ["{p} didn't shake your hand", 'The board keeps coming up with his number on it', 'A water bottle has been kicked'],
    b: [
      "{pn} has been taken off early {n} times in a month. He's not angry, he says. The water bottle disagrees. He'd like to finish a match again some time.",
      "He says he's starting to flinch when the fourth official bends down. {pn} wants to know if it's his legs, his football or his face.",
      "{pn} says he's forgotten what a final whistle sounds like from the grass. {n} times in a month, off early. He'd like to hear one.",
      "He's not saying anything about it. He's just told Sheila to stop washing the bottom half of his shirt, because it doesn't get used. {n} times in a month."
    ],
    ch: (c, i, t) => [
      [
        "It's your legs. I'm looking after you.",
        '',
        {
          roll: [
            0.35 + t('pro') * 0.03,
            ['He asks Anneke, and Anneke says yes. That settles it.', { him: 6, tru: 5 }],
            ['He says his legs are fine. He runs up the stairs to prove it, and comes down slower.', { him: -4, tru: -2 }]
          ]
        }
      ],
      [
        "You were poor. When you're not, you'll stay on.",
        '',
        {
          roll: [
            0.2 + t('com') * 0.025 + t('tem') * 0.015,
            ['“Fair,” he says, after quite a long time.', { him: 1, tru: 5, form: 6, kn: 'tem' }],
            ['The door closes very hard, for a door with a slow hinge.', { him: -11, tru: -8, kn: 'tem' }]
          ]
        }
      ],
      [
        "I'm sorry. I should have said something.",
        "He wasn't expecting that. Neither was Pat, who was listening.",
        { him: 8, tru: 7 }
      ]
    ]
  },
  /* he's seen what the new man's on */
  payslip: {
    gap: 260,
    t: ['Somebody left a payslip on the photocopier', '{p} can do sums', 'About the money'],
    b: [
      "{pn} knows what {other} earns. Everybody knows what {other} earns. He'd like to talk about why it's {x} what he gets, given who plays every week.",
      "It isn't about the money, says {pn}, and then it's about the money. {other} is on {x} his wages. He thinks that's a funny way to say thank you.",
      '{pn} and {other} share a lift in. This morning {pn} asked him to put petrol in, and it came out that {other} is on {x} what he is. It was a quiet drive.',
      "He isn't jealous, he says. {pn} just thinks that if {other} is worth {x} what he's worth, somebody ought to be able to tell which one's which on a Saturday."
    ],
    ch: (c, i, t) => [
      [
        "You're right. I'll sort you a new deal.",
        'He thanks you. He writes down the date, for his agent.',
        { him: 11, tru: 5, vow: 'deal' }
      ],
      [
        "We'll talk in the summer.",
        '',
        {
          roll: [
            0.25 + t('loy') * 0.03,
            ['He can wait. He says he can wait. He has a face for it.', { him: -1, tru: 1, due: [150, 'summer'] }],
            ["“The summer,” he says, as if it were a place he'd been and not liked.", { him: -8, tru: -5 }]
          ]
        }
      ],
      ['What he earns is his business.', "He says that's the trouble with it. It's everybody's.", { him: -10, tru: -7 }]
    ]
  },
  /* two of them don't get on */
  row: {
    gap: 70,
    t: ['There has been an incident with a bib', 'Two men, one ball, some words', 'Pat had to stand in the middle'],
    b: [
      '{pn} and {other} had a disagreement in training. It started over a throw-in and ended with Pat holding a corner flag. {why}',
      "It's {pn} and {other} again. {why} Nobody was hurt. A cone was hurt. The rest of them are pretending to do stretches."
    ],
    ch: (c, i, t) => [
      ['Both of you. My office.', '', { do: 'rowboth' }],
      [
        '{p} was out of order.',
        "{p} apologises, looking at the floor. {other} is pleased. The room has noticed whose side you're on.",
        { do: 'rowhim' }
      ],
      ['{other} was out of order.', '{other} says sorry to the wall. {p} thinks you got it right.', { do: 'rowother' }],
      ["Leave them to it. They're grown men.", '', { do: 'rowleave' }]
    ]
  },
  /* a signing who hasn't landed yet */
  adrift: {
    gap: 90,
    t: ['{p} is eating lunch on his own', "He's still using the visitors' peg", 'The new man'],
    b: [
      "{pn} has been here {weeks} weeks and he still knocks before he goes into the dressing room. He's a good player, says Pat. He's just not here yet.",
      "It isn't the football. {pn} has learned everybody's name and nobody's told him the jokes. He says he's fine. Sheila says he isn't, and Sheila's never wrong about pegs.",
      "{pn} goes straight home. {weeks} weeks he's been here. He says he likes it at home. There's nobody there, says Sheila, so she took him a pie.",
      "They laughed at something at lunch and {pn} laughed too, about a second later. He's been here {weeks} weeks. {leader} noticed. That's why he's in your doorway and not {pn}."
    ],
    ch: (c, i, t) => [
      [
        'Ask {leader} to look after him.',
        "{leader} moves his bag to the next peg along, and that's most of it done.",
        { do: 'buddy' }
      ],
      [
        'Give him some time off to get sorted.',
        "He comes back with a kettle and a sofa. It helps more than you'd think.",
        { him: 8, tru: 6, settle: 12, fit: 0, hisfit: 6, form: -2 }
      ],
      [
        "Football's the same everywhere. Get on with it.",
        '',
        {
          roll: [
            0.2 + t('ada') * 0.03 + t('det') * 0.01,
            ['He does, as it happens.', { tru: -1, settle: 8, kn: 'ada' }],
            ["He says yes, boss. He's stopped looking up when people walk in.", { him: -10, tru: -6, settle: -8, kn: 'ada' }]
          ]
        }
      ]
    ]
  },
  /* an old head and a young one */
  wing: {
    gap: 150,
    t: ['{p} has had an idea', '{p} wants to borrow a teenager', 'Under his wing'],
    b: [
      "{pn} has been watching {other} in training. He says the lad's got everything except somebody to tell him when to go to bed. He'd like to take him on, if you don't mind.",
      "{pn} remembers being {other}'s age. He remembers who helped, too. He's offering."
    ],
    ch: (c, i, t) => [
      [
        'Take him. Teach him everything, except the driving.',
        "They've got pegs next to each other by lunchtime.",
        { do: 'mentor' }
      ],
      ['You worry about your own game.', "He says he was. He says that's what it's for, at his age.", { him: -6, tru: -5 }]
    ]
  },
  /* he can't hit a barn door */
  slump: {
    gap: 75,
    t: ["{p} isn't himself", "Nothing's coming off for {p}", '{p} has stopped asking for the ball'],
    b: [
      "Everything {pn} tries at the moment hits a shin. He's stopped trying some of it. He came to say he knows, and he's sorry, and he looked like he hadn't slept.",
      "{pn} says he'd understand if you left him out. Nobody says that who's all right.",
      "{pn} hid in the warm-up. Not literally, though Pat did have to look for him. He'd like to talk about it, if you've got the good biscuits.",
      "It's all going a yard behind him. {pn} says he's tried trying harder and he's tried not trying, and he'd like to know if there's a third one."
    ],
    ch: (c, i, t) => [
      [
        "You're playing on Saturday. I don't care if you miss ten.",
        '',
        {
          roll: [
            0.35 + t('det') * 0.02 + t('con') * 0.01,
            ["He nods, and then nods again. He's got somebody on his side.", { him: 10, tru: 11, form: 9, kn: 'con' }],
            ["He says thank you. You can see it's gone in as more weight and not less.", { him: 2, tru: 5, form: -3, kn: 'con' }]
          ]
        }
      ],
      [
        "Take a week. Don't touch a ball.",
        'He goes fishing. He hates fishing. He comes back wanting to kick something.',
        { him: 6, tru: 6, form: 6, hisfit: 10 }
      ],
      [
        "You're better than this, and you know it. So show me.",
        '',
        {
          roll: [
            0.1 + t('com') * 0.03 + t('pro') * 0.012,
            ['Something in his jaw changes. Good.', { him: 3, tru: 2, form: 11, kn: 'com' }],
            ["He does know. That wasn't the problem.", { him: -9, tru: -7, form: -5, kn: 'com' }]
          ]
        }
      ]
    ]
  },
  /* the last season, said properly */
  farewell: {
    gap: 400,
    t: ["{p}'s last season", '{pn}'],
    b: [
      "{pn} shuts the door gently. He's {age}. He says his knees have told him, and he wanted to tell you before anybody else did: this is the last one. He'd like to finish it here, and he'd like to finish it on the pitch, if there's a way."
    ],
    ch: () => [
      [
        "You'll get your day. I promise you that.",
        "He can't quite say anything. He shakes your hand with both of his.",
        { him: 18, tru: 14, vow: 'start', sup: 1.5, due: [1, 'lastone'] }
      ],
      [
        'Stay on after. Work with the kids.',
        "He'd thought nobody would ask. He says he'd like that very much.",
        { him: 15, tru: 12, yo: 6, sup: 1, due: [1, 'lastone'] }
      ],
      [
        'Thank you for telling me.',
        "He nods. There isn't a lot more to say, and neither of you spoils it.",
        { him: 4, tru: 5, due: [1, 'lastone'] }
      ]
    ]
  },
  /* it's in the paper */
  leak: {
    gap: 60,
    from: 'pike',
    t: ['“Sources inside the dressing room”', 'I thought you should see this before it goes in', "Somebody's been talking"],
    b: [
      "I've got somebody in your dressing room telling me the players have stopped listening. I'm not going to say who. It goes in tomorrow unless you'd like to say something first. {gripe}",
      "It's a short piece. It says your players are unhappy, and it says it with some detail. {gripe} I always ring first. It's only polite."
    ],
    ch: () => [
      [
        'It was me who told you. I wanted some peace.',
        'She laughs. She runs it on page nine, next to a crossword. The dressing room hears about it and rather likes it.',
        { sup: 1.5, fan: 2 }
      ],
      [
        "Every club has a bad month. We'll sort it out ourselves.",
        "It goes in, and it sounds like a man who knows what he's doing.",
        { bd: -1, sup: 1 }
      ],
      ['Find out who it was.', '', { do: 'leakhunt' }],
      [
        'No comment.',
        "“‘No comment,’ said the manager, whose players have plenty.” It's the back page.",
        { fan: -4, bd: -4, sup: -1 }
      ]
    ]
  },
  /* they've had a meeting without you */
  revolt: {
    gap: 75,
    t: ['Three of them, and nobody sat down', "They've had a meeting. You weren't at it", 'The players have asked to see you'],
    b: [
      "{pn} did the talking. {others} stood behind him. They've lost faith, he says, and he says it without enjoying it. {gripe} They're not refusing to play. They thought you should know that it was discussed."
    ],
    ch: (c, i, t) => [
      [
        "You're right about some of that. Here's what changes.",
        "It costs you something to say it, and they can see that it does. It isn't fixed. It's started.",
        { sup: 9, mor: 7, tru: 6, bd: -2, due: [40, 'after'] }
      ],
      [
        "There's one manager here. Shut the door on your way out.",
        '',
        {
          roll: [
            clampP(0.18 + (c.bd - 40) * 0.006 + (c.over > 0 ? 0.12 : 0)),
            [
              'Nobody moves. Then somebody does. It could have gone either way, and it went yours.',
              { sup: 5, mor: -3, bd: 2, tru: -5 }
            ],
            ['They shut it. You hear them talking in the corridor for a long time.', { sup: -5, mor: -8, bd: -7, tru: -10 }]
          ]
        }
      ],
      [
        'A day off for everybody, and then we start again.',
        'Some of them take it as a day off and some of them take it as a start.',
        { sup: 4, mor: 5, coh: -4, fit: 4 }
      ]
    ]
  },
  /* things are good, and they'd like you to know */
  grand: {
    gap: 160,
    t: ['Something on your desk with a ribbon on', "They've clubbed together", 'The lads have got you a present'],
    b: [
      "It's a coat. It's a terrible coat. They all put in for it, even the ones who don't play, and {p} was sent to give it to you because he's the only one who could do it without laughing. He said they'd run through a wall. He said not to test it with an actual wall.",
      '{pn} says the lads want to do an extra session on Thursday. Their idea. Pat had to sit down.'
    ],
    ch: () => [
      [
        'Tell them thank you. And tell them I mean it.',
        'He tells them. He does your voice, badly, and they love it.',
        { sup: 2, mor: 3, coh: 4 }
      ],
      [
        "Tell them it's appreciated, and that we've won nothing yet.",
        "He grins. That's what they said you'd say. Somebody's won a pound.",
        { sup: 1, form_all: 2, coh: 3 }
      ]
    ]
  }
};
function clampP(v) {
  return Math.max(0.04, Math.min(0.94, v));
}
/* what comes back later, if you said something and somebody was listening */
export const LATER = {
  saved: {
    yes: [
      '{p} got his big one',
      "You said you were saving {p} for the ones that mattered. You weren't lying. He's told everybody.",
      { him: 6, tru: 8 }
    ],
    no: [
      'The ones that matter',
      "You told {p} you were saving him. There have been some big ones since, and he watched them in a coat. He's stopped asking. It isn't better when they stop asking.",
      { him: -10, tru: -12 }
    ]
  },
  building: {
    yes: [
      '{p} is glad he stayed',
      "He came to say you were right. He said it quickly, and he won't be saying it again, but he said it.",
      { him: 9, tru: 10 }
    ],
    no: [
      '{p} has seen what you were building',
      "You asked {p} to stay and be part of something. He's had a look at the table. He'd like to leave now, please, and he'd rather not hear about the building.",
      { him: -14, tru: -12, do: 'wants' }
    ]
  },
  summer: {
    yes: ['', '', null],
    no: [
      "It's the summer",
      "You said the summer, and it is, and {p} has mentioned it twice. His contract hasn't got any longer and nor has his patience.",
      { him: -10, tru: -9 }
    ]
  },
  after: {
    yes: [
      'The door is open again',
      "{p} stopped by. No reason. He asked how you were. Three weeks ago he was leading a delegation, so I'd call that a result.\n\nI've put the good biscuits back out.",
      { sup: 3, mor: 3 }
    ],
    no: [
      "It's gone quiet, and I don't mean nicely",
      "You told them things would change. They've been watching for it, and they've told me they're still watching. I'd get a move on.",
      { sup: -5, mor: -5, bd: -3 }
    ]
  }
};
/* a row needs a reason, and there always is one */
export const ROWS = {
  place: "They both want the same shirt, and there's one of it.",
  hot: 'Neither of them is the sort to let a thing go.',
  blame: "Somebody said whose fault the last goal was. They don't agree.",
  old: "They've never really got on. Nobody can remember the start of it."
};
/* what he's fed up with, short enough for the paper */
export const GRIPE = {
  play: 'They say good players are being left to rot.',
  promise: 'They say promises are being made and not kept.',
  form: "They say the football's bad and the mood's worse.",
  money: 'They say some people here are paid a lot more than others, and that everybody knows.',
  place: 'They say people are being played all over the place.'
};
