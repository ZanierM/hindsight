// What lands on the desk between matches. Players only ever get football here; the nonsense belongs to the staff, the weather and the bus.
import { S, C, age, last, pick, chance, dow, month } from './core.js';
const young = c => c.any(i => c.P.flag[i] & 16 && age(i) < 19.5),
  win3 = c => c.r.slice(0, 3).filter(x => x === 'W').length === 3,
  lose3 = c => c.r.length > 2 && c.r.slice(0, 3).every(x => x !== 'W');
export const STORY = [
  {
    id: 'kettle',
    from: 'sheila',
    t: 'The kettle has died',
    b: "Eleven years, that kettle. It went during the under-18s' half-time. I don't want to be dramatic but I've lowered the flag.",
    ch: [
      ['Buy the good kettle', 'It boils in forty seconds. The physio room cried.', { mor: 3, cash: -0.02 }],
      ['Buy the cheap kettle', 'It makes a noise like a small aeroplane. Tea by Thursday.', { mor: 1 }],
      ['We are a coffee club now', 'Sheila has not spoken since Tuesday.', { mor: -3 }]
    ]
  },
  {
    id: 'bus',
    from: 'pat',
    t: 'The team bus',
    b: "Driver's off with his back. The replacement has a tape of whale noises and says he “doesn't do” motorways.",
    if: c => c.nx && c.nx.m[2] === c.G.me,
    ch: [
      [
        'Take the whale man',
        '',
        {
          roll: [
            0.5,
            ['They arrive so relaxed that two of them have to be woken up. Everyone feels marvellous.', { fit: 4, mor: 2 }],
            ['Five hours forty. The centre-halves now know a lot about krill.', { fit: -6 }]
          ]
        }
      ],
      ['Put them on the train', 'They sat with the away fans, lost at cards and signed a baby.', { fan: 6, fit: -1 }],
      ['Hire a proper coach', 'Reclining seats and a fridge. The chair has seen the invoice.', { cash: -0.1, fit: 3 }]
    ]
  },
  {
    id: 'frost',
    from: 'sheila',
    t: 'The pitch is like a car park',
    b: 'I dropped a ball on the training ground and it rang.',
    if: c => c.cold,
    ch: [
      [
        'Train on it anyway',
        '',
        {
          roll: [
            0.6,
            ['Tough lads. Cold lads, but tough. You can see it in their shoulders.', { coh: 5 }],
            ["Three bruised hips and a goalkeeper who won't come down off the crossbar.", { fit: -6, mor: -2 }]
          ]
        }
      ],
      [
        'Use the school hall',
        'You worked on shape between the climbing ropes. The trophy cabinet had netball things in it.',
        { coh: 3 }
      ],
      ['Day off', 'They thank you by all going to the same garden centre.', { fit: 5, mor: 3 }]
    ]
  },
  {
    id: 'pie',
    from: 'chair',
    t: 'The pie situation',
    b: 'The pie people want to be our official pie partner. They would like their pie on your coat.',
    ch: [
      [
        'Wear the pie',
        'It is a big pie. It lights up. The fans have a song about it by Saturday.',
        { fan: 5, cash: 0.35, bd: 2 }
      ],
      ['The coat stays plain', "Dignity costs money, says the chair, and he's worked out how much.", { bd: -2, fan: 1 }],
      ['Only if they feed the players', 'A van arrives. Anneke stands in front of it with her arms out.', { mor: 4, fit: -3 }]
    ]
  },
  {
    id: 'nishlaptop',
    from: 'nish',
    t: 'Fourth laptop',
    if: c => !(c.G.nish || 0),
    b: "So I've got three laptops, and they're great, but I think there's a version of me with four.",
    ch: [
      [
        'Buy him the fourth',
        "He names it. He won't tell you the name. It finds a gap down their left side. You get one more question before every match.",
        { cash: -0.05, coh: 3, do: 'laptop' }
      ],
      ['Three is plenty', 'He nods slowly at each of the three, like a man choosing.', {}],
      ['What do the three do?', 'An hour and ten minutes later you understand set pieces, and he feels seen.', { coh: 4 }]
    ]
  },
  {
    id: 'patmood',
    from: 'pat',
    t: 'I had a dream',
    b: 'We were eight-nil up and I was happy. I woke up in a terrible state.',
    ch: [
      ['Give Pat a hug', 'Pat goes stiff, like a deckchair. Then says “thanks, gaffer” to the wall.', { mor: 2 }],
      ['Tell Pat to write it down', "It's good. It's a bit long.", {}],
      ['Read it to the players', 'They love it. Someone has printed T-shirts. Pat wears one under a jumper.', { mor: 5 }]
    ]
  },
  {
    id: 'boots',
    from: 'sheila',
    t: 'Pink boots',
    b: 'Nine pairs of pink boots have come. Nine. In my day you had black boots or you had bare feet and an apology.',
    ch: [
      ['Let them wear what they like', 'The training ground looks like a wedding. They run about like it, too.', { mor: 3 }],
      ['Black boots only', 'Order is restored. So is the price of boot polish.', { mor: -2, coh: 3, fan: 2 }]
    ]
  },
  {
    id: 'fog',
    from: 'pat',
    t: 'Fog',
    b: "I took the session this morning and I'd say it went well, but I only saw the first ten minutes. After that it was just voices.",
    if: c => c.cold,
    ch: [
      ['Do it again tomorrow', 'Clear skies. Turns out four of them had gone home at ten past eleven.', { coh: 4, mor: -1 }],
      ['Trust the voices', 'You ask how the shape looked. “Moist,” says Pat.', { fit: 2 }]
    ]
  },
  {
    id: 'choir',
    from: 'chair',
    t: 'The male voice choir',
    b: "My brother-in-law's choir would like to sing before kick-off. There are sixty of them and they do not do short songs.",
    ch: [
      [
        'Let them sing',
        '',
        {
          roll: [
            0.6,
            [
              'Nineteen minutes of it. The opposition had to stand there in shorts. Our lot had stayed inside.',
              { fan: 4, boost: 0.03 }
            ],
            ['Kick-off was delayed, the pie queue rioted, and there was an encore.', { fan: -4, bd: 3 }]
          ]
        }
      ],
      ['A firm no', "The chair's wife has stopped waving to you.", { bd: -3 }],
      ['Half-time, one verse', 'They did one verse. It had eleven parts.', { bd: 2 }]
    ]
  },
  {
    id: 'school',
    from: 'pat',
    t: 'School visit',
    b: "Year 4 want to interview a footballer. They've sent the questions. Number six is “are you rich and why”.",
    ch: [
      ['Send some players', 'They lose a game of heads down, thumbs up and come back glowing.', { fan: 6, mor: 2, fit: -1 }],
      [
        'Go yourself',
        'A girl called Edie asks why you never play two up front. You think about it all night.',
        { fan: 5, coh: 2 }
      ],
      ['Send Pat', 'The school has asked for some time to process the visit.', { fan: -1 }]
    ]
  },
  {
    id: 'gull',
    from: 'sheila',
    t: "It's the seagull again",
    b: "He's had a sock, a banana and a corner flag. He's not frightened of me. I respect him, but it can't go on.",
    ch: [
      ['Make him the mascot', "He turns up to every home game, unpaid. He's had better reviews than the winger.", { fan: 7 }],
      ['Get a plastic owl', 'The seagull and the owl appear to have become close.', { fan: 2 }],
      ['Feed him', 'There are now forty seagulls.', { mor: -2, fan: 1 }]
    ]
  },
  {
    id: 'nets',
    from: 'nish',
    t: 'A set-piece idea',
    b: "It's a corner. Everyone stands in a line like they're waiting for a bus, then they all go. I've tested it on the interns.",
    ch: [
      [
        'Work on it all week',
        '',
        {
          roll: [
            0.62,
            ['The first time it looks like a fire drill. By Friday it looks like a goal.', { coh: 5, boost: 0.03 }],
            ['The bus queue got into an argument about who was next.', { coh: -2 }]
          ]
        }
      ],
      ['Put it in a drawer', 'He puts it in a drawer. He has a drawer for these.', {}]
    ]
  },
  {
    id: 'heating',
    from: 'chair',
    t: 'About the heating',
    b: 'I have seen the heating bill. I propose jumpers.',
    if: c => c.cold,
    ch: [
      [
        'Jumpers',
        "The canteen looks like a lighthouse keepers' convention. The board is delighted.",
        { bd: 5, mor: -4, cash: 0.06 }
      ],
      ['Leave the heating on', 'You are warm. You are being invoiced.', { bd: -3, mor: 2 }],
      ['Heating for the players, jumpers for the staff', 'Pat now wears two and says one is for grief.', { bd: 1, mor: 1 }]
    ]
  },
  {
    id: 'kidcall',
    from: 'pat',
    t: '{pn}, in training',
    b: '{pn} is {age} and has just nutmegged two of the first team before ten in the morning. I had a word. The word was “again”.',
    who: young,
    ch: [
      [
        'Move him up to train with the first team',
        "He turns up an hour early and carries everybody's bag, including the kit man's.",
        { him: 12, do: 'bump' }
      ],
      ['Not yet. Keep him hungry', 'He goes back to the under-18s and does it to them instead.', { him: 3 }],
      ['Tell the Gazette', 'Now everybody knows, including three bigger clubs.', { fan: 5, him: 5 }]
    ]
  },
  {
    id: 'capt',
    from: 'pat',
    t: 'Who picks the music?',
    b: "It's got political. The defenders want something with a tune, and the wingers want something with a warning.",
    ch: [
      ['Let the captain choose', 'It is forty minutes of soft rock. Nobody dares say a thing.', { coh: 3 }],
      ['No music', "You can hear the studs, the tape and Pat's breathing.", { mor: -3, coh: 2 }],
      ['Your music', 'They have never warmed up so quickly, to get outside.', { fit: 2, mor: -1 }]
    ]
  },
  {
    id: 'statue',
    from: 'chair',
    t: 'A statue',
    b: "I've had a sketch done. It's of me. I'd like it by the main entrance, holding a ball, with more hair.",
    ch: [
      ['Wonderful idea', 'It arrives. The ball is accurate.', { bd: 7, fan: -7 }],
      ['Perhaps a statue of the fans?', "He says he'll think about it, which is what he says about wages.", { fan: 5, bd: -3 }],
      ['Spend it on the academy', 'You can hear him folding up the sketch.', { yo: 2, bd: -2 }]
    ]
  },
  {
    id: 'dog',
    from: 'sheila',
    t: "There's a dog",
    b: 'He was on the penalty spot at seven this morning. No collar. Very good positional sense.',
    ch: [
      ['Keep him', "He sleeps on the bibs and barks at offsides. He's right more often than you'd think.", { mor: 6, fan: 3 }],
      ['Find his owner', 'He belongs to a lady at number forty. She brings him on match days, and a cake.', { fan: 4, mor: 2 }]
    ]
  },
  {
    id: 'press1',
    from: 'pike',
    t: 'A profile',
    b: "I'd like to do a big piece. You, at home, being human. Do you own a dog, or could you borrow one?",
    ch: [
      [
        'Say yes',
        '',
        {
          roll: [
            0.6,
            ["Four pages. You're holding a mug in every photograph. People stop you in shops to be nice.", { fan: 8, rep: 1 }],
            ['The headline is THE MAN WITH NO CURTAINS.', { fan: -3 }]
          ]
        }
      ],
      ['Say no', 'She writes it anyway, from the pavement.', { fan: -2 }],
      ['Offer her Pat', 'The piece wins an award in the sadness category.', { fan: 5 }]
    ]
  },
  {
    id: 'yoga',
    from: 'anneke',
    t: 'Yoga',
    b: "I want them to do yoga. The goalkeeper is already doing yoga, but he thinks it's stretching.",
    ch: [
      ['Every morning', "Thirty men breathing at the same time. It's like living next to a harbour.", { fit: 6, coh: -2 }],
      ['Once a week', 'Two pulled muscles from laughing. Fewer from football.', { fit: 3 }],
      ['Absolutely not', "She looks at you as if you're a before picture.", { fit: -2 }]
    ]
  },
  {
    id: 'ref',
    from: 'pat',
    t: 'I know the referee',
    b: "He gave a penalty against me in 1994. I've still got the shorts.",
    if: c => c.nx,
    ch: [
      ['Let it go, Pat', 'Pat lets it go to somewhere you can still see it.', {}],
      ['Say something nice to him before the game', 'You compliment his whistle. He seems moved.', { boost: 0.015 }],
      ['Bring the shorts', 'The referee signs them. Pat has never been so angry or so happy.', { mor: 3 }]
    ]
  },
  {
    id: 'loss3',
    from: 'pike',
    t: 'Three words',
    b: 'Readers have been asked for three words to describe the season. I can print eleven of the four thousand replies. Do you want to comment?',
    if: lose3,
    ch: [
      ['“We will be fine.”', 'Your four words are printed very small under their three.', { fan: 2, bd: 1 }],
      [
        "“It's on me, not the players.”",
        "The dressing room hears about it. Nobody says anything, but someone's left you the good chair.",
        { mor: 7, bd: -3, fan: 2 }
      ],
      [
        '“Some of them need to look in the mirror.”',
        'All the mirrors at the training ground have been turned round.',
        { mor: -8, fan: 3 }
      ]
    ]
  },
  {
    id: 'win3',
    from: 'chair',
    t: "I've been doing sums",
    b: "Three wins. If we win them all from here we'll win everything. I've bought a bigger flag.",
    if: win3,
    ch: [
      ['Buy an even bigger flag', 'Shipping can see it.', { bd: 5, fan: 2 }],
      ['Calm down, everybody', 'He lowers the flag to a sensible height, then goes and stands under it.', { bd: -1, coh: 2 }],
      [
        "Ask for money while he's happy",
        '',
        {
          roll: [
            0.6,
            ["He's written you a cheque and dotted the i in his name with a football.", { bud: 0.8, bd: -2 }],
            ["He's happy, not daft.", { bd: -3 }]
          ]
        }
      ]
    ]
  },
  {
    id: 'tooth',
    from: 'anneke',
    t: 'Everyone has the same cough',
    b: 'It started with the reserve goalkeeper and it is moving forward through the team in order of position.',
    if: c => c.cold,
    ch: [
      ['Send them all home', 'They come back pink and rested, and a bit behind on the shape.', { fit: 4, coh: -4 }],
      [
        'Carry on, windows open',
        '',
        {
          roll: [
            0.5,
            ['The fresh air fixes it. The papers have gone, but the cough has too.', { fit: 1 }],
            ['It has reached the strikers.', { fit: -9 }]
          ]
        }
      ],
      ["Sheila's soup", "Nobody knows what's in it. Nobody coughs again. Nobody dares.", { fit: 3, mor: 1 }]
    ]
  },
  {
    id: 'gym',
    from: 'anneke',
    t: 'A machine',
    b: "It's a tank of water with a treadmill in it. They run and they don't hurt. I've never wanted anything this much.",
    ch: [
      ['Buy it', 'It takes up the entire boot room. Two lads have learned to swim.', { cash: -0.6, tr: 3, fit: 3 }],
      ['Fill a skip with water', "It's not the same, but it's character-building, and so is the smell.", { fit: 1, mor: 1 }],
      ['No', 'She goes back to the bag of frozen peas. The peas are from 2019.', {}]
    ]
  },
  {
    id: 'frankcar',
    from: 'frank',
    t: 'The Volvo',
    b: "It's passed its MOT, gaffer. I want you to know I cried. That's 412,000 miles, and I've seen eleven good players.",
    ch: [
      [
        'Buy Frank a new car',
        'He looks at it for a week, then drives it to where the Volvo is so that they can meet.',
        { cash: -0.18, mor: 1 }
      ],
      ['Frame the certificate', 'It hangs in the corridor, above a photo of the only cup.', { mor: 2 }]
    ]
  },
  {
    id: 'bev',
    from: 'bev',
    t: "Hello, dear. It's Bev",
    b: "You won't know me. I taught grade four for thirty years, then I did hockey. Now I do this. Same job: snacks, tears and somebody's mother. I have a boy you should look at.",
    if: c => c.win,
    ch: [
      ["Look at Bev's boy", '', { do: 'bevboy' }],
      ['Not today, Bev', "“That's all right, dear. I've written it down.” You believe that she has.", {}]
    ]
  },
  {
    id: 'grass',
    from: 'sheila',
    t: 'The groundsman has feelings',
    b: "He says if anyone slides on their knees after a goal again he'll put the sprinklers on. He's got the lever. I've seen the lever.",
    ch: [
      ['Tell the lads: no knee slides', 'They now celebrate by jogging back, like accountants.', { mor: -1, coh: 1 }],
      [
        "Tell the groundsman it's only grass",
        'The pitch comes up heavy on Saturday. For everyone. Mostly for you.',
        { boost: -0.02, mor: 2 }
      ],
      [
        'Ask him to pick a spot for it',
        "He's painted a tiny X by the corner flag. It's the most he's ever given anyone.",
        { mor: 3, fan: 2 }
      ]
    ]
  },
  {
    id: 'drone',
    from: 'nish',
    t: "Somebody's drone",
    b: "There's a drone over the training pitch. It's either the opposition or the lad from number twelve. I've waved at it in both languages.",
    if: c => c.nx && (!c.G.y0 || c.G.day > 3600),
    ch: [
      [
        'Train in the wrong shape',
        '',
        {
          roll: [
            0.6,
            ["On Saturday they set up to stop something you've never once done.", { boost: 0.04 }],
            ["By Friday your own lads weren't sure which shape was the joke.", { coh: -5 }]
          ]
        }
      ],
      ['Ignore it', 'It films forty minutes of Pat putting out cones. Somebody has set it to music.', { fan: 3 }],
      ['Sheila and the hosepipe', 'It was the lad from number twelve. You owe him a drone.', { cash: -0.01, mor: 3 }]
    ]
  },
  {
    id: 'oldboy',
    from: 'sheila',
    t: 'A visitor',
    b: "There's an old boy in reception who played here in 1966. He's brought his own mug.",
    ch: [
      [
        'Let him talk to the players',
        'Ten minutes. No shouting. You could hear them not looking at their phones.',
        { mor: 6, coh: 2 }
      ],
      ['Give him a tour', "He shows you where the bath was. You've been keeping cones in it.", { fan: 4 }]
    ]
  },
  {
    id: 'ice',
    from: 'anneke',
    t: 'Rest',
    b: 'I have a chart. The chart is red. If the chart gets any redder I will have to use a different pen.',
    if: c => c.xi.reduce((a, i) => a + c.P.fit[i], 0) / Math.max(1, c.xi.length) < 84,
    ch: [
      ['Two days off', 'The chart goes orange, and Anneke does too, slightly, which is her smiling.', { fit: 9, coh: -2 }],
      ['Light training only', 'Head tennis. The goalkeeper is unbeaten and unbearable.', { fit: 4, mor: 1 }],
      ["No rest. There's a season on", 'She has bought another red pen.', { fit: -3, coh: 4 }]
    ]
  },
  {
    id: 'quiz',
    from: 'pat',
    t: 'Quiz night',
    b: "The supporters' club want us at their quiz. There's a round on you. I've seen the questions. You won't like question four.",
    ch: [
      [
        'Go, and take the players',
        'You come eleventh. They get question four wrong on purpose, and you love them for it.',
        { fan: 7, mor: 3, fit: -1 }
      ],
      ['Send a signed ball', "It's first prize. The winner asks if there's a second prize.", { fan: 1 }]
    ]
  },
  {
    id: 'fax',
    from: 'chair',
    t: 'My nephew',
    b: "My nephew has played a lot of football on the computer and has some thoughts. He is nineteen. I've told him you'd be thrilled.",
    ch: [
      [
        'Listen to him',
        '',
        {
          roll: [
            0.45,
            ["He's spotted that you never overload the far side at corners. He's right. It's unbearable.", { coh: 5, bd: 3 }],
            ['He wants to play 2-0-8. He has a slideshow.', { bd: 3, mor: -1 }]
          ]
        }
      ],
      ['Send him to Nish', "There are now two of them in the dark room. They've ordered a rug.", { bd: 2, coh: 2 }],
      ["I'm a bit busy, sorry", 'The nephew has a podcast. You are on it now.', { bd: -4, fan: -2 }]
    ]
  },
  {
    id: 'rain',
    from: 'pat',
    t: "It's stopped raining",
    b: "It's stopped raining. I don't trust it.",
    ch: [
      ['Get them all outside', 'Best session for a month. Pat stands under the only tree, waiting.', { coh: 5, mor: 2 }],
      ["Pat's right. Stay in", "It rains at four. Pat doesn't say anything. Pat doesn't need to.", { coh: 2 }]
    ]
  },
  {
    id: 'number',
    from: 'sheila',
    t: "We've run out of letter E",
    b: "Printing names on shirts is all E's, did you know that? I've got one left and a very long centre-half.",
    ch: [
      ['Use threes', "From the stand you can't tell. From the pitch it's all anyone can talk about.", { fan: 3, mor: 1 }],
      [
        'Drive to the wholesaler',
        "Sheila comes back with four hundred E's and a look in her eye. You're covered until about 2041.",
        { cash: -0.01 }
      ]
    ]
  },
  {
    id: 'away',
    from: 'pat',
    t: 'The hotel',
    b: "I've booked us a hotel. There's a wedding in it. The band's good.",
    if: c => c.nx && c.nx.m[2] === c.G.me,
    ch: [
      ['Change the hotel', 'The new one is silent. So silent that nobody can sleep.', { cash: -0.05, fit: 1 }],
      [
        'Earplugs',
        '',
        {
          roll: [
            0.6,
            ['They slept like cattle.', { fit: 2 }],
            ["By ten o'clock the back four were in a conga.", { fit: -5, mor: 6 }]
          ]
        }
      ]
    ]
  },
  {
    id: 'mind',
    from: 'nish',
    t: 'What the numbers say',
    b: 'We pass backwards more than anybody in the division. I made a graph, but it goes the wrong way.',
    ch: [
      [
        'Tell them to pass forwards',
        'You say “forwards” so often on Tuesday that the word stops meaning anything. They do it, though.',
        { coh: 4 }
      ],
      ['Backwards is fine', 'He writes “backwards is fine” on a sticky note and looks at it for a while.', {}]
    ]
  },
  {
    id: 'cake',
    from: 'sheila',
    t: "It's somebody's birthday",
    b: "It's always somebody's birthday. There are twenty-six of them. I'm making a cake a fortnight and I'm running out of sprinkles.",
    ch: [
      [
        'Cake for everyone',
        'Morale is excellent. Anneke has taken a photograph of the plate, for evidence.',
        { mor: 4, fit: -2 }
      ],
      ['Fruit platter', 'They sang Happy Birthday to a melon.', { mor: -1, fit: 1 }]
    ]
  },
  {
    id: 'clause',
    from: 'chair',
    t: 'Naming rights',
    b: 'Somebody would like to pay us to rename {ground}. They make drain unblocker.',
    if: c => c.k.gr,
    ch: [
      ['Take the money', 'The new sign goes up at night. So do the fans.', { bud: 1.6, fan: -14, bd: 5 }],
      ['Never', 'You say it into a microphone. They cheer for so long that you say it again.', { fan: 11, bd: -5 }],
      ['Name one drain after them', 'There is a small ceremony. It is the best drain in the league.', { fan: 3, cash: 0.1 }]
    ]
  },
  {
    id: 'tired',
    from: 'pat',
    t: 'You look tired',
    b: "I'm only saying. You've got yesterday's shirt on, and it's got tomorrow's tactics on it.",
    ch: [
      ['Go home early', 'You sleep for eleven hours and dream about nothing at all. Bliss.', { boost: 0.02 }],
      [
        "I'm fine",
        "You fall asleep in the video room. The players tiptoe out one by one. Somebody's put a bib over you.",
        { mor: 3 }
      ]
    ]
  },
  {
    id: 'wall',
    from: 'sheila',
    t: "There's a hole in the dressing room wall",
    b: "It's the shape of a boot. I'm not asking questions, but it's your size.",
    if: c => c.r[0] === 'L',
    ch: [
      ['Own up', "You sign it. It's framed now. Visitors get a talk about it.", { mor: 5 }],
      ['Hang a picture over it', "It's a picture of the seaside. It hangs at knee height.", { mor: 1 }]
    ]
  },
  {
    id: 'bet',
    from: 'pat',
    t: 'The crossbar challenge',
    b: 'They want you in it. All of them. You, from the halfway line, in those shoes.',
    ch: [
      [
        'Have a go',
        '',
        {
          roll: [
            0.3,
            [
              "It hits the bar. It actually hits the bar. You walk off without a word, and you'll never have to buy a drink here again.",
              { mor: 11, fan: 5 }
            ],
            ['You hit the tea hut. The tea hut had it coming.', { mor: 4 }]
          ]
        }
      ],
      ["Managers don't do that", 'They make a chicken noise until lunch.', { mor: -2 }]
    ]
  },
  {
    id: 'wages',
    from: 'chair',
    t: 'The electricity man',
    b: "He's here about the floodlights. They're either too bright or not paid for. He was vague and holding a spanner.",
    if: c => c.rep < 68,
    ch: [
      ['Pay him', "He turns them off and on again, and they're perfect. That'll be four thousand pounds.", { cash: -0.05 }],
      [
        'Hide',
        'You, the chair and Pat stand behind the roller for twenty-five minutes. You learn a lot about each other.',
        { bd: 5 }
      ]
    ]
  },
  {
    id: 'cam',
    from: 'pike',
    t: 'Somebody has a lip-reader',
    b: "We've had a lip-reader look at what you said to the fourth official. We can't print it. Could you say something else?",
    if: c => c.r[0] === 'L' || c.r[0] === 'D',
    ch: [
      ['“I said have a nice evening.”', 'They print it. The fourth official has it on a mug.', { fan: 6 }],
      ['“No comment.”', 'They print a row of stars where the words would go. Your mother rings.', { fan: 2 }],
      ['Say it again, slowly', "You've been fined, and you're trending.", { fan: 8, cash: -0.08, bd: -3 }]
    ]
  },
  {
    id: 'clock',
    from: 'nish',
    t: 'The last ten minutes',
    b: "I've looked into the last ten minutes. We're scared of them. All of us. I'm scared of them and I'm not even playing.",
    ch: [
      [
        'Extra running on Wednesdays',
        'They hate you on Wednesday and love you on Saturday at twenty to five.',
        { fit: -4, tr: 1, coh: 2 }
      ],
      ['Practise holding the ball in the corner', "It's ugly, it's cynical and they're wonderful at it.", { coh: 5 }]
    ]
  },
  {
    id: 'scarves',
    from: 'sheila',
    t: 'Two thousand scarves',
    b: "The scarf order's come. Two thousand of them. They're beautiful. They're in {opp}'s colours.",
    if: c => c.nx,
    ch: [
      [
        'Sell them to the away end',
        "They sell out in nine minutes. You've never been thanked by an away end before.",
        { cash: 0.12, fan: -3 }
      ],
      ['Send them back', "The driver says it's happened three times this week, and he's only got one other customer.", {}],
      [
        'Unpick them. All of them',
        "The whole squad sat in a circle and unpicked. It's the best team-building you've ever done.",
        { mor: 3, coh: 3 }
      ]
    ]
  },
  {
    id: 'bins',
    from: 'pat',
    t: "Somebody's been in our bins",
    b: "They've taken Tuesday's tactics and left the banana skins. I'd have left both.",
    if: c => c.nx,
    ch: [
      [
        'Put some fake tactics out',
        '',
        {
          roll: [
            0.6,
            ['On matchday their manager is seen holding a drawing of a duck, looking worried.', { boost: 0.04 }],
            ['They were better than the real ones. Nish would like them back.', { coh: 2 }]
          ]
        }
      ],
      ['Buy a shredder', 'Pat shreds everything: tactics, parking tickets, a cheque.', { cash: -0.03, coh: 1 }],
      ['Leave them a nice note', "They leave one back. You're sort of friends now.", { mor: 2 }]
    ]
  },
  {
    id: 'lift',
    from: 'pat',
    t: 'The back four are in the lift',
    b: "It says maximum three. They went in as a unit. They're very proud of that, but they've been in there since ten.",
    ch: [
      [
        "Leave them. It's good for the shape",
        'Fifty minutes, shoulder to shoulder. When the doors opened they stepped out in a straight line.',
        { coh: 7, mor: -1 }
      ],
      ['Get them out', 'The fireman wants a photograph. The left-back wants the toilet.', { mor: 2 }],
      ['Send the midfield in to get them', 'The lift now has eight people in it.', { coh: 3, fit: -2 }]
    ]
  },
  {
    id: 'whistle',
    from: 'sheila',
    t: 'Your whistle',
    b: "It's been through the wash with the socks. It still works, but only dogs come.",
    ch: [
      ["Keep it. It's lucky", 'Four dogs and a greyhound at training. Pressing has never been better.', { fit: 2, mor: 2 }],
      ['Get a new one', "It's so loud that the under-12s next door stopped playing. So did a wedding.", { cash: -0.01, coh: 2 }]
    ]
  },
  {
    id: 'mascot',
    from: 'chair',
    t: 'The mascot wants terms',
    b: "He has an agent. I didn't know that was possible. He'd like three years, and somewhere to hang the head.",
    ch: [
      ['Give him the three years', 'He kisses the badge. It takes a while, because of the nose.', { fan: 5, cash: -0.04 }],
      ["Take the head off and we'll talk", "It's Pat's cousin. It was always Pat's cousin.", { mor: 3 }],
      ['Let him go', "He's picked up by a garden centre within the hour.", { fan: -5 }]
    ]
  },
  {
    id: 'tannoy',
    from: 'sheila',
    t: 'The tannoy',
    b: "It only plays one song now, and it's a Christmas one. The lad who fixes it is on a cruise.",
    ch: [
      ['Play the Christmas one', "By the second verse the whole ground's in. It's oddly moving. A man proposes.", { fan: 6 }],
      ['Silence, then', 'For the first time in years you can hear what the crowd thinks of you.', { fan: -3 }],
      ['Give Pat the microphone', "“Afternoon. Careful on the steps. We'll probably lose.” They love it.", { fan: 7, bd: -2 }]
    ]
  },
  {
    id: 'eleven',
    from: 'pike',
    t: 'Our readers have picked your team',
    b: "Fourteen thousand votes. It's got nine strikers in it, and somebody's dad at left-back. Any thoughts?",
    ch: [
      ['“I like the dad.”', "The dad is interviewed at his gate. He says he's ready.", { fan: 7 }],
      ["“Who's in goal?”", "Nobody was in goal. There's a correction on page two.", { fan: 3 }],
      ["“That's my job.”", 'Fourteen thousand people have found out where to write to.', { fan: -4, mor: 3 }]
    ]
  },
  {
    id: 'sleep',
    from: 'anneke',
    t: 'Sleep',
    b: "I gave them all a watch that counts sleep. One says eleven hours. One says it's been in a drawer. One says he's a horse.",
    ch: [
      [
        'Phones off at ten',
        "They read books. One of them has finished a book. He won't stop talking about it.",
        { fit: 5, mor: -2 }
      ],
      [
        'Black curtains for everybody',
        'They sleep so well that two miss breakfast, and one misses Tuesday.',
        { fit: 6, coh: -2, cash: -0.02 }
      ],
      ['Find out about the horse', "He's put it on a horse.", { mor: 4 }]
    ]
  },
  {
    id: 'crane',
    from: 'chair',
    t: 'I have accidentally ordered a crane',
    b: "I thought it was a bird, for the pond. It's outside. It's ours until Friday.",
    ch: [
      [
        'Film training from the top',
        "Nish has gone up and says he's never coming down. The videos are extraordinary.",
        { coh: 7 }
      ],
      [
        'Hang a very big flag from it',
        'You can see it from the motorway. People have been getting off the motorway.',
        { fan: 8 }
      ],
      ['Send it back', 'They charge for bringing it, for taking it away, and for the look on your face.', { cash: -0.05, bd: 2 }]
    ]
  },
  {
    id: 'ducks',
    from: 'sheila',
    t: 'Ducks',
    b: "There's a nest in the penalty area. Six eggs. She's better in the air than either of our centre-halves.",
    ch: [
      [
        'Move training',
        "You train on the car park until they hatch. The passing's terrible. The parking's excellent.",
        { coh: -3, fan: 8 }
      ],
      [
        'Build her a little house',
        "It has a slate roof. The players did the guttering. It's worth more than the tea hut.",
        { mor: 5, fan: 4, cash: -0.02 }
      ],
      ['Practise free-kicks round her', "She's ducked twice. Nobody will let you say it.", { coh: 3 }]
    ]
  },
  {
    id: 'raffle',
    from: 'pat',
    t: "I've won something",
    b: "It's the meat raffle. Eleven chops. I've never won anything, and I don't know how to stand.",
    ch: [
      [
        'Barbecue for everybody',
        "Pat does the cooking in a tie. For about an hour, Pat is happy, and tells everyone it won't last.",
        { mor: 7, fit: -3 }
      ],
      ["Enjoy it, Pat. It's yours", "He's named them. He can't eat them now.", { mor: 2 }],
      ['Swap them for a left-back', 'Two clubs ring. Two.', { fan: 3 }]
    ]
  },
  {
    id: 'wronglad',
    from: 'frank',
    t: 'Wrong lad',
    b: "Six weeks I've watched their number nine, gaffer. It turns out they'd swapped shirts for a bet. I've been watching the other one.",
    if: c => c.win,
    ch: [
      ['Was the other one any good?', '', { do: 'bevboy' }],
      ['Go back and watch the right one', "He's rung from the ground. They've swapped again.", {}],
      ['Come home, Frank', "He's in the car. He's told you which roads. All of them.", { mor: 1 }]
    ]
  },
  {
    id: 'ballboys',
    from: 'pat',
    t: 'The ball boys are quicker than us',
    b: "I timed it. The ball was back before our lads had finished complaining. One's nine.",
    ch: [
      [
        'Race them',
        'The nine-year-old wins. Your winger asks for the best of three. The nine-year-old wins that too.',
        { mor: 4, fit: -2 }
      ],
      ['Hot chocolate for all of them', 'Marshmallows. The ball now comes back with a salute.', { fan: 5 }],
      ["Get the nine-year-old's number", "It's his mum's number. She'd like him home by six.", { yo: 3 }]
    ]
  },
  {
    id: 'song',
    from: 'pat',
    t: "They've got a song about you",
    b: "It rhymes. It's got a clap in it. I won't tell you what your name rhymes with, but I've looked and they're right.",
    if: c => c.fan > 45,
    ch: [
      [
        'Learn the words',
        'You join in from the dugout. Eleven players turn round. One of them scores.',
        { fan: 8, boost: 0.015 }
      ],
      ["Pretend you haven't heard", "You were tapping your foot. It's on television.", { fan: 3 }]
    ]
  },
  {
    id: 'powercut',
    from: 'sheila',
    t: 'Power cut',
    b: "All the lights went in the tunnel. Everyone held hands. I'm not saying who with.",
    ch: [
      ['Finish the session by torch', "They passed to voices. Tomorrow they'll pass to people. It's a breakthrough.", { coh: 6 }],
      [
        'Fish and chips in the dark',
        'Thirty-one portions on the bus with the hazard lights on. Nobody will ever forget it.',
        { mor: 6, fit: -2, cash: -0.01 }
      ]
    ]
  },
  {
    id: 'snow',
    from: 'pat',
    t: 'Snow',
    b: "Eight inches. There's forty people outside with shovels, and one with a tray. I don't think he's here to help.",
    if: c => [12, 1, 2].includes(c.m),
    ch: [
      [
        'Pick up a shovel',
        "You clear the centre circle with a retired postman. He tells you about 1979. You'd have sold him your car.",
        { fan: 9, fit: -1 }
      ],
      [
        'Send the players out to help',
        'The snowball fight was four against four, compact, with quick transitions.',
        { mor: 6, fan: 4, fit: -3 }
      ],
      ['Soup for the volunteers', "Sheila's had it ready since November.", { fan: 6 }]
    ]
  },
  {
    id: 'heat',
    from: 'anneke',
    t: 'It is too hot',
    b: 'Thirty-one degrees. I have put the cones in the shade because I was worried about the cones.',
    if: c => [7, 8].includes(c.m),
    ch: [
      ['Train at six in the morning', 'The birds were surprised. The goalkeeper brought a pillow.', { coh: 4, mor: -2, fit: 2 }],
      ['Sprinklers on', 'They ran through it shouting, for an hour. That was the fitness work.', { mor: 5, fit: 3 }],
      ['Carry on', 'Two of them are now a different colour from their own arms.', { fit: -6, coh: 4 }]
    ]
  },
  {
    id: 'top1',
    from: 'pat',
    t: "We're top",
    b: "We're top. I've checked it in three papers. I don't know who to tell, or how to stand.",
    if: c => c.pl === 1 && c.r.length > 4,
    ch: [
      ['Cut it out and frame it', "It's in the corridor, with the date on it. “In case,” says Pat.", { mor: 4, fan: 3 }],
      ['Say nothing to anybody', 'Everybody knows. The milkman winked.', { coh: 2 }],
      ['Tell Pat to enjoy it', "He's tried. He's got a headache.", { mor: 3 }]
    ]
  },
  {
    id: 'last1',
    from: 'chair',
    t: "I've turned the table upside down",
    b: "We look marvellous. I've had it printed like that and sent to my mother.",
    if: c => c.pl === c.n && c.r.length > 4,
    ch: [
      ['Turn it back round, please', 'He does it slowly, and then goes and sits in his car.', { bd: -2, coh: 3 }],
      ['Leave it for your mother', "She's rung to say congratulations. You didn't have the heart.", { bd: 5 }],
      [
        "We'll turn it round on the pitch",
        "It's the best line you've ever said. You hope somebody wrote it down.",
        { fan: 5, mor: 5 }
      ]
    ]
  },
  {
    id: 'lap5',
    from: 'nish',
    t: 'Fifth laptop',
    b: 'The four of them have started to agree with each other. I need one that argues.',
    if: c => (c.G.nish || 0) === 1,
    ch: [
      [
        'Buy the difficult one',
        'It says no to everything. Nish has never been happier. One more question before every match.',
        { cash: -0.05, do: 'laptop' }
      ],
      ['Argue with him yourself', "You disagreed with a pie chart for forty minutes. He's thanked you for your data.", { coh: 3 }]
    ]
  },
  {
    id: 'lap6',
    from: 'nish',
    t: 'I know how this sounds',
    b: "Six. Then I'll stop. I've drawn a picture of six, and it's a hexagon. That's nature.",
    if: c => (c.G.nish || 0) === 2,
    ch: [
      [
        'Give the man his hexagon',
        'The dark room hums now. The lights in the corridor dim when he presses enter.',
        { cash: -0.06, do: 'laptop' }
      ],
      ['Five is a pentagon. Pentagons are fine', 'He looks at you with something like pity.', {}]
    ]
  },
  {
    id: 'ladder',
    from: 'sheila',
    t: 'The ladder has gone',
    b: "Somebody's borrowed the ladder and not brought it back. I can see it from here. It's on the roof, and so is the groundsman.",
    ch: [
      ['Get him down', 'He comes down at teatime with four footballs and a frisbee from 1998.', { mor: 2, cash: 0.01 }],
      ["Leave him, he's happy", "He's got a chair up there now. He waved at the left-back during a corner.", { fan: 3 }],
      ['Send Frank up', "Frank says it's the best view of a full-back he's ever had. There are now two men on the roof.", { mor: 3 }]
    ]
  },
  {
    id: 'parking',
    from: 'chair',
    t: 'My parking space',
    b: "Somebody has parked in it. A small yellow car with a cushion in the back. I've been driving round for twenty minutes.",
    ch: [
      ["It's Nish's. I'll have a word", "Nish moves it. He moves it eleven inches. He'd measured.", { bd: 3 }],
      ['Paint you a bigger one', "It's the size of a penalty area. He reverses into it with his arms out.", { bd: 5, cash: -0.01 }],
      ['First come, first served', 'The players cheer. The chair parks on the centre circle.', { mor: 4, bd: -4 }]
    ]
  },
  {
    id: 'latvia',
    from: 'frank',
    t: 'I have been to Latvia',
    b: "Four flights, gaffer. One boy. He's very good. He's also eleven. I'd like to claim for a hat.",
    ch: [
      ['Pay for the hat', "It's a good hat. He's wearing it indoors.", { cash: -0.01, mor: 1 }],
      ["Write the boy's name down", "It's on a beer mat, and the beer mat is in the safe. See you in seven years.", { yo: 2 }],
      ['No more Latvia', 'He looks at the globe on your desk and turns it to Lithuania.', {}]
    ]
  },
  {
    id: 'bucket',
    from: 'pat',
    t: 'The dugout leaks',
    b: "It's dry everywhere else. I've put a bucket down where you stand.",
    if: c => c.nx && c.nx.m[1] === c.G.me,
    ch: [
      ['Stand in the bucket', "The camera finds you at once. You're a painting now.", { fan: 5 }],
      ['Fix the roof', "It's fixed. Pat misses the sound.", { cash: -0.03 }],
      [
        'Swap dugouts with them',
        '',
        {
          roll: [
            0.5,
            ['They spend ninety minutes looking up.', { boost: 0.03 }],
            ["They'd brought their own bucket. It was a better bucket.", { boost: -0.01 }]
          ]
        }
      ]
    ]
  },
  {
    id: 'wifi',
    from: 'nish',
    t: 'Somebody is using the internet',
    b: "All of it. It's coming from the boot room. It's either a film or a very long goal.",
    ch: [
      ['Go and look', "Nine of them round one phone, watching an old final. They've been crying since extra time.", { mor: 4 }],
      ['Change the password', "It's thirty-one letters long now, and Pat has written it on the wall.", { coh: 2 }],
      ['Buy more internet', 'It arrives on a lorry. Nish signs for it like a new father.', { cash: -0.03, tr: 1 }]
    ]
  },
  {
    id: 'manners',
    from: 'bev',
    t: 'A word about manners',
    b: "I rang one of your players to wish him happy birthday, dear, and he said thank you. That's all. I thought you should know that one of them says thank you.",
    ch: [
      ['Which one?', "“Oh, I couldn't say, dear. But I'd keep him.”", { mor: 2 }],
      ['Start a chart', 'Gold stars. The goalkeeper is winning, and he knows it.', { coh: 4 }]
    ]
  },
  {
    id: 'throwins',
    from: 'nish',
    t: 'We are very bad at throw-ins',
    b: "We throw it, and then it's theirs. I've watched two hundred. In one of them it hit Anneke.",
    ch: [
      ['Practise them all morning', "By noon somebody can reach the car park. It was the chair's car.", { coh: 4, fit: -2, bd: -1 }],
      ['Throw it to somebody good', 'He writes that down and underlines “somebody good”.', { coh: 2 }],
      ['Kick it out further up', "It's a theory. Nish has gone to lie down with it.", {}]
    ]
  },
  {
    id: 'satsumas',
    from: 'sheila',
    t: 'Half-time oranges',
    b: "The greengrocer's shut, so it's satsumas. I've peeled sixty. I can't feel my thumbs.",
    ch: [
      ['Satsumas it is', "They're sweet, and they come apart in your hand, like our midfield.", { fit: 2, mor: 1 }],
      ['Anneke has a drink', "It's green. It has bits in. They run faster, mostly away from it.", { fit: 4, mor: -2 }],
      ['Give Sheila the day off', 'She comes in anyway, to check. She leaves a note on the satsumas.', { mor: 3 }]
    ]
  },
  {
    id: 'cup1911',
    from: 'chair',
    t: "I've found a cup",
    b: 'It was behind the boiler. It says 1911 on it, and “Runners-up”, though somebody has had a go at that part with a key.',
    if: c => !c.G.my.hon.some(h => h.art !== 'star'),
    ch: [
      ['Put it in the cabinet', "You tell visitors it's a cup. You don't tell them which.", { fan: 3 }],
      ['Polish the truth back on', "You'd be amazed how proud people can be of 1911.", { fan: 5, bd: -1 }],
      ['Give it back to the boiler', 'The boiler goes out that night. Nobody says anything.', { mor: -1 }]
    ]
  },
  {
    id: 'coat',
    from: 'pike',
    t: 'About the coat',
    b: "Readers want to know where it's from. We've had four hundred letters about your coat and three about the football.",
    ch: [
      ["“It's an old one.”", 'By teatime every shop in town has sold out of old ones.', { fan: 4 }],
      ['“Ask me about the football.”', 'She asks about the football. You both regret it.', { fan: 1, bd: 1 }],
      ["“Sheila's cousin made it.”", "Sheila's cousin has had to get a second phone.", { fan: 5 }]
    ]
  },
  {
    id: 'lilac',
    from: 'chair',
    t: "My wife's idea",
    b: "She thinks the away kit should be lilac. She's brought some curtains in to show you.",
    ch: [
      ['Lilac it is', 'They look like a box of expensive chocolates. It outsells the last one four to one.', { cash: 0.3, fan: -2, mor: -1 }],
      ['Keep the curtains, keep the kit', 'The curtains are up in the press room. Everybody says how calm it feels.', { bd: 3 }],
      ['Let the fans vote', "Lilac loses by nine. The chair's wife has asked for a recount.", { fan: 6, bd: -2 }]
    ]
  },
  {
    id: 'gordon',
    from: 'sheila',
    t: "The school's tortoise",
    b: "We're minding him for the holidays. He's called Gordon. He's in the centre circle and he won't be hurried.",
    if: c => !c.cold,
    ch: [
      ['Let Gordon watch training', 'He tracks back more than the wingers do. Pat has pointed this out.', { coh: 3, mor: 2 }],
      ['Put him in the boot room', "He's on the good towels. He has his own peg.", { mor: 3 }],
      ['Race him', 'The left-back won, but they had to go to the film.', { mor: 4, fit: -1 }]
    ]
  },
  {
    id: 'icebath',
    from: 'anneke',
    t: 'A sandwich',
    b: "There is a sandwich in the ice bath. It was there yesterday also. I'm not angry. I'm a professional.",
    ch: [
      ['Find out whose', "Everybody points at everybody. It's the best teamwork you've seen all month.", { coh: 4 }],
      ['Ban sandwiches', "By Friday there's a man at the back gate with a coat full of baguettes.", { fit: 2, mor: -3 }],
      ['Buy a fridge', 'It hums. She has labelled every shelf, and one of the players.', { cash: -0.02, fit: 1 }]
    ]
  },
  {
    id: 'catjoke',
    from: 'pat',
    t: "They've stopped laughing at my joke",
    b: "The one about the goalkeeper's cat. Nothing. A lad at the back said “is he all right?”",
    ch: [
      ['Laugh at the next one', "You laugh too early. He hadn't started.", { mor: 2 }],
      ["It's the delivery, Pat", "He's out in the car park, rehearsing. There's a pause in it now. It's a very long pause.", { mor: 3 }],
      ["It's a sad joke, Pat", "“It's a sad cat,” says Pat.", {}]
    ]
  },
  {
    id: 'scoreboard',
    from: 'sheila',
    t: "The scoreboard's stuck",
    b: "It says HOME 3. It's said it since Tuesday. There hasn't been a match.",
    if: c => c.nx && c.nx.m[1] === c.G.me,
    ch: [
      [
        'Leave it. It looks nice',
        '',
        {
          roll: [
            0.5,
            ['The visitors come out, look up, and talk among themselves.', { boost: 0.03 }],
            ['The referee makes you cover it with a tablecloth. The tablecloth gets a cheer.', { fan: 3 }]
          ]
        }
      ],
      ['Mend it', 'It says nil now. Everybody agrees it was better before.', { cash: -0.02 }],
      [
        'Bring back the old man with the numbers',
        "He's eighty-one and he's quick. They sing his name every time he moves a nought.",
        { fan: 7 }
      ]
    ]
  },
  {
    id: 'spelling',
    from: 'bev',
    t: 'Spelling',
    b: "Your letter to my client had two mistakes in it, dear. I've marked it. Seven out of ten. He'd still like to talk.",
    if: c => c.win,
    ch: [
      ['Write it out again', "Nine and a half. She's put a smiley face on it.", { rep: 1 }],
      ['Blame Pat', "“Pat's is worse, dear. Pat's is just a drawing.”", { mor: 2 }]
    ]
  },
  {
    id: 'intern',
    from: 'nish',
    t: 'I have an intern now',
    b: "She asked why we do it like that. Nobody's ever asked. I've told everybody to stop what they're doing.",
    ch: [
      [
        'Do it her way',
        '',
        {
          roll: [
            0.6,
            ["It's better. It's obviously better. Nish has given her his second-best chair.", { coh: 6 }],
            ['Her way turns out to be how they did it in 1987. Frank is delighted.', { coh: 1, mor: 2 }]
          ]
        }
      ],
      ["Because we've always done it like that", 'She writes it down. It sounds worse written down.', {}],
      [
        'Give her a laptop',
        "She's closed forty-one of his forty-four windows. He's grieving, but he's quicker.",
        { coh: 3, tr: 1, cash: -0.02 }
      ]
    ]
  },
  {
    id: 'handshake',
    from: 'pat',
    t: 'The handshake',
    b: "They've got a handshake. It's got nine parts. Kick-off's at three, so they'll have to start it at ten to.",
    ch: [
      ['Learn it', 'You get as far as part six and hit Anneke. They love you for it.', { mor: 5 }],
      ['Cut it to three parts', "There's a meeting. There's a vote. Part seven survives.", { coh: 3 }],
      ['Normal handshakes', "They shake hands like undertakers. It's quite chilling. Everybody else noticed.", { mor: -2, boost: 0.015 }]
    ]
  },
  {
    id: 'museum',
    from: 'chair',
    t: 'The club museum',
    b: "I've had a room done out. There's a shirt, a boot and a pie. The pie is from 1974 and it hasn't changed. I've asked what's in it. Nobody knows.",
    ch: [
      ['Open it to the public', 'Forty people a day come to look at the pie.', { fan: 5, cash: 0.05 }],
      ['Have the pie tested', "The laboratory has written back. They'd like to know if there's any more.", { bd: 1 }],
      ['Add something from this season', 'You give it a whistle. It looks lonely, next to the pie.', { fan: 3, bd: 1 }]
    ]
  },
  {
    id: 'breakfast',
    from: 'pat',
    t: 'Half past twelve',
    b: "They've moved the kick-off to half past twelve. That's breakfast. I can't be miserable on toast.",
    if: c => c.nx,
    ch: [
      ['Pasta at eight in the morning', 'They eat it in silence, like men in a film about prison.', { fit: 2, mor: -1 }],
      ['Let them sleep in', 'They arrive with pillow marks on their faces and look marvellous.', { fit: 4, coh: -1 }],
      ['Pat, you cook', "Eggs. He's a genius with eggs. Nobody can understand why he'd kept it quiet.", { mor: 5 }]
    ]
  },
  {
    id: 'chipshop',
    from: 'pike',
    t: "We've got your team",
    b: "Our man says he found your team sheet in a chip shop. It's got eleven names on it, and a sausage order. Do you deny it?",
    if: c => c.nx,
    ch: [
      ['“I deny the sausage.”', "That's the headline. You'll be asked about it for years.", { fan: 6 }],
      ['Change the team', 'You change it back an hour later. Their scout has had a terrible day.', { boost: 0.02, coh: -2 }],
      ['“No comment, and two pickled eggs.”', 'She delivers them herself.', { fan: 3 }]
    ]
  },
  {
    id: 'frankstop',
    from: 'frank',
    t: 'My wife says I should stop',
    b: "I said one more season. She said that's what I told her mother in 1996.",
    ch: [
      ['One more season, Frank', "He's out of the door before you've finished saying it. The Volvo clears its throat.", { mor: 3 }],
      ['Go home, Frank', "He goes home and scouts next door's lad over the fence. He sends you a report. It's good.", { yo: 2 }],
      ['What does she think of our left-back?', "She says he dives in. She's right. She's always been right.", { coh: 3 }]
    ]
  },
  {
    id: 'mirror',
    from: 'sheila',
    t: 'They want a bigger mirror',
    b: "I said what for. They said to see themselves. I said that's what the telly's for, and it all went a bit quiet.",
    ch: [
      ['Buy the mirror', "They're ready by quarter past two. They're still looking at it at five to three.", { mor: 3, cash: -0.01 }],
      [
        "Take down the one they've got",
        "The goalkeeper's parting hasn't been straight since, and he's looking at the ball instead.",
        { mor: -2, coh: 3 }
      ],
      ['Hang the league table there', "They look at that instead. It's doing them good, in a cold sort of way.", { coh: 4, mor: -1 }]
    ]
  },
  {
    id: 'consultant',
    from: 'chair',
    t: 'I have hired a consultant',
    b: 'He charged me nine thousand, and he says we should try to win more of our matches.',
    ch: [
      ['Frame it', "It's up in reception, next to the invoice. People assume it's a joke.", { fan: 3, bd: 1 }],
      ['Ask him how', "“Score more goals,” he says. That's another nine thousand.", { bd: 2, cash: -0.09 }],
      ['Pat says that for nothing', "The chair listens to Pat for ten minutes and decides he'd rather pay.", { bd: -1, mor: 3 }]
    ]
  },
  {
    id: 'cricket',
    from: 'pat',
    t: 'The coach has gone to the wrong ground',
    b: "He's very sorry. He's at a ground, he says, and it's a lovely ground. It's got a pavilion. They're having tea.",
    if: c => c.nx && c.nx.m[2] === c.G.me,
    ch: [
      ['Get taxis', 'Nine taxis in a line. People on the pavement take their hats off.', { cash: -0.03, fit: 1 }],
      ['Walk the last bit', 'By the end there are three hundred people walking with them, and a dog.', { fan: 7, fit: -3 }],
      ['Tell him to stay for the tea', "He's umpiring now. He won't be back till Monday.", { mor: 3 }]
    ]
  },
  {
    id: 'cones',
    from: 'pat',
    t: "We've lost a cone",
    b: "We had forty. We've got thirty-nine. I've counted them twice, and the second time I counted them angrily.",
    ch: [
      ['Find the cone', "It's on the statue in the square. It suits him.", { fan: 4 }],
      ['Buy a cone', "It's a slightly different orange. Pat can't look at it.", { cash: -0.01 }],
      ['Train with thirty-nine', 'The shape goes a bit wrong on the left, where the cone would have been.', { coh: -2, mor: 2 }]
    ]
  },
  {
    id: 'poem',
    from: 'pike',
    t: "A reader's poem",
    b: "It's about you. It's eleven verses, and the word he's rhymed with your name isn't one we can print.",
    ch: [
      ['Print it with stars', "It's read out on the radio, mostly as beeps.", { fan: 5 }],
      ['Write one back', "Yours is four lines and it doesn't rhyme. He's framed it.", { fan: 6 }],
      ['“Which word?”', "She tells you. You have to sit down. It's quite good.", { mor: 1 }]
    ]
  },
  {
    id: 'waltz',
    from: 'anneke',
    t: "The goalkeeper's knees",
    b: "They click. I've counted. It's a waltz. I can make them stop, but I think he would miss them.",
    ch: [
      ['Make them stop', "Silence. He looks down at them now and then, like a man who's lost a dog.", { fit: 3 }],
      ['Leave the waltz', 'The defenders say it helps to know where he is.', { coh: 3 }]
    ]
  },
  {
    id: 'tunnel',
    from: 'sheila',
    t: 'The tunnel wants painting',
    b: "It's cream. It's been cream since the war. Shall I do it something frightening?",
    ch: [
      ['Do it black', 'Visitors come down it like a school party in a cave.', { boost: 0.02, cash: -0.01 }],
      ['Do it in our colours', "The lads touch the wall on the way out. You've got wet hands and a tradition.", { mor: 4 }],
      [
        'Do it pale pink',
        '',
        {
          roll: [
            0.5,
            ["You'd read that it makes people feel weak. The other lot come out yawning.", { boost: 0.035 }],
            ['Your lot walk down it too. Nobody had thought of that.', { boost: -0.015 }]
          ]
        }
      ]
    ]
  },
  {
    id: 'stars',
    from: 'pat',
    t: 'My horoscope',
    b: "It says a tall stranger will bring good news. I've been in the car park since eight. There's been one tall stranger, and he was lost.",
    ch: [
      ['Go and stand with him', "You wait together. It's oddly nice. Nobody comes.", { mor: 2 }],
      ['Read him a better one', "You make it up. “Things will be fine.” He asks which paper that's in.", { mor: 3 }],
      [
        'Send out the centre-half',
        "“We've got a corner that works, Pat.” “There he is,” says Pat, very quietly.",
        { coh: 2, mor: 2 }
      ]
    ]
  },
  {
    id: 'radio',
    from: 'chair',
    t: "I've been on the radio",
    b: "I said we'd finish in the top half, or the bottom half, or the middle. I covered it. They've asked me back.",
    ch: [
      ['Well done', "He's bought headphones.", { bd: 4 }],
      ['Perhaps leave it to me', 'He leaves it to you for nearly a day.', { bd: -2, coh: 1 }],
      ['Send Pat next time', "Pat gets his own hour. It's called “It'll End in Tears”. It's very popular.", { fan: 6, bd: 1 }]
    ]
  },
  {
    id: 'bells',
    from: 'chair',
    t: 'The church has complained',
    b: "The vicar says we're far too loud when we score. I've told him it doesn't happen that often.",
    ch: [
      [
        'Invite him to a match',
        "He stands with the loud end. He knows all the words, and he's improved the third verse.",
        { fan: 5 }
      ],
      ['Ring the bells before kick-off', 'Eleven grown men walk out to church bells. You can feel it in your teeth.', { boost: 0.02, fan: 2 }],
      ['Apologise', "He forgives you. It's sort of his thing.", { bd: 1 }]
    ]
  },
  {
    id: 'everybody',
    from: 'nish',
    t: "I've left something running",
    b: "I asked the laptops who'd win if every team in the world played every other team. That was Thursday. It's printing the answer now. It's four thousand pages.",
    ch: [
      ['What does it say?', '“It says it depends.”', { coh: 2 }],
      ['Turn it off', "It's quieter. A light in the car park comes back on.", { cash: 0.01 }],
      ["Print the page we're on", "We're on page sixty-one. It's pinned to the door. People touch it.", { mor: 4 }]
    ]
  },
  {
    id: 'bibs',
    from: 'sheila',
    t: "Somebody's shrunk the bibs",
    b: "It was me. I'm telling you because I respect you. They're a very small bib now.",
    ch: [
      ['Wear them anyway', 'It looks like a stag night, but nobody can hide in one.', { mor: 4 }],
      ['Buy new bibs', "They're so orange that a helicopter came down for a look.", { cash: -0.01, coh: 1 }],
      ['Shirts against skins', 'Anneke has taken your name.', { fit: -3, mor: 3 }]
    ]
  },
  {
    id: 'armband',
    from: 'pat',
    t: 'The armband has gone',
    b: "He says he can't lead without it. He says he can feel a draught.",
    ch: [
      ['Make one out of tape', 'It says CAPTIN. He wears it for a month.', { mor: 3 }],
      ["He doesn't need one", "You're right. He points at things exactly as much as before.", { coh: 3 }],
      ['Has anybody asked the seagull?', 'It was the seagull.', { mor: 4 }]
    ]
  },
  {
    id: 'biscuits',
    from: 'sheila',
    t: "They've found the good biscuits",
    b: "I'd put them in a box marked “tax”.",
    ch: [
      ['Share them out', 'One each, and a round of applause.', { mor: 4, fit: -1 }],
      ['Hide them better', "They're in a box marked “defending”. Nobody's been near it.", { coh: 2 }]
    ]
  },
  {
    id: 'chairbday',
    from: 'chair',
    t: "It's my birthday",
    b: "I don't want a fuss. I've written down the sort of fuss I don't want.",
    ch: [
      ['Follow the list', "There's a band. There's a cake in the shape of a stand he'd like to build.", { bd: 6, cash: -0.04 }],
      ['A card, signed by everybody', "He's read what Pat wrote. He'd like to talk about what Pat wrote.", { bd: 2 }],
      ['Win him a match', "He's told all of row A that you promised.", { bd: 3, boost: 0.01 }]
    ]
  },
  {
    id: 'greenhouse',
    from: 'pike',
    t: 'The house behind the goal',
    b: "A Mrs Attwell has forty-one of your footballs in her greenhouse. She says you can have them back when you learn to shoot.",
    ch: [
      ['Go round with flowers', 'You come back with thirty-nine balls, a marrow and some advice about your right-back.', { fan: 5, coh: 1 }],
      ['Practise shooting', 'An hour, in the rain. Forty-three.', { fit: -2, coh: 3 }],
      ['Buy her a stronger greenhouse', 'She calls the new roof the East Stand.', { cash: -0.03, fan: 3 }]
    ]
  },
  {
    id: 'frankphone',
    from: 'frank',
    t: 'The new phone',
    b: "I rang a man in Belgium on it and got the speaking clock. Nice fella. He thinks it's ten past four.",
    ch: [
      ['Give him back the old one', "It's got a dial. He strokes it.", { mor: 2 }],
      ['Teach him', "Two hours. He can now take a photograph of his ear. You've had sixty.", { coh: 1, mor: 2 }],
      ['Let him write letters', "They're beautiful. A club president in Ghent has written back by hand.", { rep: 1 }]
    ]
  },
  {
    id: 'staffmatch',
    from: 'pat',
    t: 'Staff against the under-16s',
    b: "Thursday. I'm in goal and Sheila's up front. We did try to tell her about offside. She said no.",
    ch: [
      ['Play', 'You lose nine–two. Sheila gets both. The video is everywhere.', { fan: 6, mor: 5 }],
      ['Referee it', 'You give Sheila a penalty, so that everybody can go home.', { mor: 4 }],
      ['Somebody should mind the phones', 'You hear the cheering through the wall. Sheila, again.', { bd: 1 }]
    ]
  },
  {
    id: 'oldowner',
    from: 'chair',
    t: 'A man at the gate',
    b: "He says he used to own this club. He's got a key, and it works.",
    ch: [
      [
        'Give him a cup of tea',
        "He looks at the pitch for an hour and says “never buy a big one up front, they get bored”. You write it down.",
        { fan: 2, bd: 1 }
      ],
      ['Change the lock', 'He helps the locksmith.', { cash: -0.01 }],
      ['Give him a seat for life', 'Row A, seat one. He falls asleep in it at two–nil, smiling.', { fan: 5, bd: -1 }]
    ]
  },
  {
    id: 'warmup',
    from: 'anneke',
    t: 'The warm-up',
    b: "They do nine minutes. The sheet says fifteen. I've been watching them from behind a skip.",
    ch: [
      ['Fifteen, from now on', 'They do fifteen. They tell her about every one of them.', { fit: 5, mor: -2 }],
      ['Let Anneke lead it', "It's eighteen. Nobody speaks. The goalkeeper has found a new muscle.", { fit: 7, mor: -3, coh: 1 }],
      ["Nine's fine", 'She looks at you, then at a chart, then at you.', { fit: -2, mor: 2 }]
    ]
  },
  {
    id: 'finalsuits',
    from: 'chair',
    t: 'I have ordered suits',
    b: "It's a final. There have to be suits. They're the colour of a swimming pool.",
    if: c => c.nx && c.nx.m[6] === 'n' && c.G.cp[c.nx.id].t !== 'F',
    ch: [
      ['Wear the suits', 'In forty years this photograph will still be funny.', { fan: 6, mor: 4 }],
      ['Tracksuits', 'They look like they mean it.', { boost: 0.015, bd: -2 }],
      ['Let them choose', 'Eleven men, eleven suits, one cape.', { mor: 6 }]
    ]
  },
  {
    id: 'sums',
    from: 'pat',
    t: "I've done the sums",
    b: "We need four points, or three and some luck, or two and a miracle. I've rung about the miracle.",
    if: c => [4, 5].includes(c.m) && c.pl > c.n - 5 && c.r.length > 4,
    ch: [
      ['Pin the sums on the wall', "They stand in front of it as if it's a painting. Then they go and train.", { coh: 3, mor: 2 }],
      ['Burn the sums', "The alarm goes off. They're all outside anyway, so you train.", { mor: 5 }],
      ['Any news on the miracle?', "You're on hold. The music's nice.", { mor: 3 }]
    ]
  },
  {
    id: 'balcony',
    from: 'chair',
    t: "I can't sleep",
    b: "I've measured the balcony at the town hall. It'll hold thirty, if nobody jumps.",
    if: c => [4, 5].includes(c.m) && c.pl <= 2 && c.r.length > 4,
    ch: [
      ['Please stop measuring things', "He's measured the bus.", { bd: 2, coh: 2 }],
      ['Tell them no jumping', "The captain says he can't promise that.", { mor: 5 }],
      ['Will it hold Pat?', "Pat won't be on it. Pat will be in the car, with the engine running.", { mor: 4, bd: 1 }]
    ]
  },
  {
    id: 'shouting',
    from: 'nish',
    t: 'About your shouting',
    b: "I've looked at everything you've shouted this season. It's in a bar chart. Some of the bars go down.",
    if: c => (c.G.hs?.n || 0) > 14,
    ch: [
      ['Show me', 'The best thing you did all season was a sneeze.', { coh: 3 }],
      ['Shout less', 'You get to the ninth minute.', { mor: 2 }],
      ['Shout better', 'You practise in the car. A man at the lights is now very motivated.', { mor: 3, fan: 1 }]
    ]
  },
  {
    id: 'ham',
    from: 'sheila',
    t: 'New Year resolutions',
    b: 'I made them all write one down. Nine say “gym”, eleven say “less phone” and one says “more ham”.',
    if: c => c.m === 1,
    ch: [
      ['Pin them up', 'By the tenth, only the ham is still going.', { mor: 3 }],
      ["Write yours", "“Smile more.” You try it on the goalkeeper. He asks Anneke if you're ill.", { mor: 3, fan: 1 }],
      ['Back the ham man', "He's never trained better. There's something in it. It's ham.", { mor: 4 }]
    ]
  },
  {
    id: 'party',
    from: 'chair',
    t: 'The Christmas party',
    b: "I've booked the skittle alley. They remember us, so there's a deposit.",
    if: c => c.m === 12,
    ch: [
      ['Go on, then', 'Nobody is hurt. Somebody has brought a skittle home.', { mor: 7, fit: -3 }],
      ['When we stop playing', "There's always another game. That's rather the point of it.", { mor: -2, fit: 1 }],
      ['Invite the fans', "Two thousand turn up. It's a small skittle alley.", { fan: 8, fit: -1 }]
    ]
  },
  {
    id: 'quiet',
    from: 'frank',
    t: "It's very quiet",
    b: "The window's shut. Nobody's rung since Tuesday. I've put the beer mats in alphabetical order.",
    if: c => !c.win && [2, 9].includes(c.m),
    ch: [
      ['Have a week off', "He's in Slovenia. “Just for the lakes.” There's a match on.", {}],
      ['Look at our own kids', "He finds one. He'd been here three years. He'd been carrying the balls.", { yo: 2, mor: 1 }],
      ['Sort them by how good they are', 'There are now two piles. One of them is a mat.', { mor: 1 }]
    ]
  }
];
/* a question on the way in or out */
export const PRESS = {
  big: [
    [
      "It's a big one tomorrow. Nervous?",
      [
        ["“I haven't slept since Tuesday.”", 'They like you for it.', { fan: 3 }],
        ["“It's just another game.”", 'Nobody believes you, but the players sleep better.', { mor: 2 }],
        ["“We're going to win.”", "It's on the back page, and on their dressing room wall.", { fan: 5, boost: -0.015, bd: 1 }]
      ]
    ],
    [
      'Do you have a plan for {opp}?',
      [
        ['“Score more than they do.”', 'Eleven journalists write it down. One of them underlines it.', { fan: 3 }],
        ["“Yes, and I'm not telling you.”", "They know it's a bluff, because Pat put his head in his hands.", { mor: 2, coh: 1 }],
        ['“Nish has six.”', "He has nine. He's upset that you said six.", { coh: 3 }]
      ]
    ],
    [
      'What have you made of {opp} this season?',
      [
        ['“Good side. Lovely grass.”', 'The grass is delighted.', { fan: 1 }],
        ["“We've watched every minute of them.”", "Nish has. You've seen the good bits.", { coh: 2 }],
        ['“Overrated.”', 'Their manager has cut it out and laminated it.', { fan: 6, boost: -0.02 }]
      ]
    ],
    [
      'Would you take a draw now?',
      [
        ["“I'd take it home and frame it.”", 'It gets a laugh, and a note from the chair.', { fan: 2, bd: -2 }],
        ['“No.”', 'Shortest answer of the season. The players have put it on a T-shirt.', { mor: 4, fan: 2 }],
        ['“Is somebody offering?”', 'Nobody was offering.', { fan: 2 }]
      ]
    ],
    [
      "Is there anything you'd like to say to the fans?",
      [
        ['“Bring a coat.”', 'They bring coats. They hold them over their heads and sing.', { fan: 6 }],
        ['“Get here early and make a noise.”', 'They did. Somebody brought a tuba.', { fan: 4, boost: 0.01 }],
        ['“Sorry about the pies.”', 'The pie people have asked for a meeting.', { fan: 5, bd: -2 }]
      ]
    ],
    [
      "Who's going to start up front?",
      [
        ["“You'll find out at two o'clock.”", 'Fair enough, she says, and rings Sheila, who tells her.', {}],
        ['“Whoever trains best.”', "You've never seen training like it. Somebody slid into the tea hut.", { mor: 3, fit: -2 }],
        ['“Me.”', 'By teatime a man in a pub has you down as a false nine.', { fan: 5 }]
      ]
    ],
    [
      "There's a rumour you've got a lucky scarf.",
      [
        ["“It's a towel.”", "There's a shop in town selling the towel.", { fan: 5 }],
        ["“I don't believe in luck.”", 'You said it while touching the table. Everybody saw the table.', { fan: 3 }],
        ["“It's Pat's, and it isn't lucky.”", "Pat wore it in 1994. He doesn't talk about 1994. He does, in fact, a lot.", { mor: 3 }]
      ]
    ],
    [
      "What's the mood like in there?",
      [
        ['“Loud.”', "They can be heard, being loud, behind you. It's perfect.", { mor: 3 }],
        ["“Pat's in it.”", "That's the whole quote. It's the headline, too.", { fan: 4 }],
        ['“Like a library with a ball in it.”', 'The librarian has written in. She says that would be lovely.', { coh: 3 }]
      ]
    ],
    [
      'What keeps you awake at night?',
      [
        ['“Throw-ins.”', 'Nish hears it on the radio and has to pull over.', { coh: 2 }],
        ['“The seagull.”', 'A spokesman for the seagull was not available.', { fan: 4 }],
        ["“Nothing. I'm asleep by nine.”", 'A mattress company has been in touch.', { fan: 3, mor: 1 }]
      ]
    ],
    [
      'Are you a better manager than you were a year ago?',
      [
        ["“I've got a better coat.”", 'Everybody looks at the coat. It is a better coat.', { fan: 4 }],
        ['“I make different mistakes now.”', 'The board nods. The board has a list.', { bd: 2, fan: 2 }],
        ["“Ask me when it's over.”", "“It's never over,” she says, and writes that down as well.", { coh: 1 }]
      ]
    ]
  ],
  bad: [
    [
      'Do you still have the dressing room?',
      [
        ["“I've got the key here.”", 'Laughter, some of it kind.', { fan: 3 }],
        ['“Ask me in May.”', 'She writes “May?” and underlines the question mark.', { bd: 1 }],
        ["“They're with me. Watch.”", 'The players saw it. Now they have to be.', { mor: 5, boost: 0.01 }]
      ]
    ],
    [
      'How long can this go on?',
      [
        ['“About ninety minutes, usually.”', "It gets the biggest laugh of the week. It's been a quiet week.", { fan: 4 }],
        ["“We're closer than it looks.”", 'It looks quite far.', { mor: 2 }],
        [
          '“I take full responsibility.”',
          "The chair is relieved. He'd been worried about whose fault it was.",
          { mor: 4, bd: -2 }
        ]
      ]
    ],
    [
      'Have you spoken to the chair?',
      [
        [
          '“Every day. He rings me from the bath.”',
          "He's rung again to say please don't tell people about the bath.",
          { fan: 6, bd: -3 }
        ],
        ["“He's been very supportive.”", 'Four people in the room breathe in at the same time.', { bd: 3 }],
        ['“About football?”', 'A pause so long that a camera switches itself off.', { fan: 3, bd: -1 }]
      ]
    ],
    [
      'What would you say to the ones booing?',
      [
        ["“I'd have booed too.”", 'You can feel the whole town like you a bit more.', { fan: 7, mor: -2 }],
        ['“They paid. They can sing what they like.”', 'They sing it, but with less feeling.', { fan: 4 }],
        ['“Boo me, not the lads.”', 'The lads heard. So did the boos, which now have your name in them.', { mor: 6, fan: -1 }]
      ]
    ],
    [
      'Is it the players, or is it you?',
      [
        ['“Yes.”', "She waits. You don't add anything.", { fan: 5 }],
        ["“It's me. That's what I'm for.”", 'You can hear twenty-five men liking you through a wall.', { mor: 6, bd: -1 }],
        ["“It's the grass.”", "The groundsman has written to the paper. It's a long letter.", { fan: 2, mor: 1 }]
      ]
    ],
    [
      'What did you say to them afterwards?',
      [
        ["“I can't tell you. There was a vicar in the corridor.”", 'The vicar has confirmed it.', { fan: 5 }],
        ['“Very little. I was looking for the door.”', "It's the best thing you've said in weeks, and it's about a door.", { fan: 3, mor: 1 }],
        ["“That they're better than that.”", 'They read it, and they sit up a bit.', { mor: 4 }]
      ]
    ]
  ],
  good: [
    [
      'Can you win it?',
      [
        ['“Why not?”', 'She prints it in letters four inches high.', { fan: 6, bd: 2 }],
        ["“Don't be silly.”", 'She prints that too, smaller.', { coh: 1 }],
        ['“Ask Pat.”', 'Pat says no. The players are delighted. Nothing brings them together like Pat.', { mor: 5 }]
      ]
    ],
    [
      "What's the secret?",
      [
        ['“Good players.”', 'Twenty-six men stand up a little straighter.', { mor: 4 }],
        ['“Soup.”', "Sheila's phone hasn't stopped.", { fan: 5 }],
        ['“Me, mostly.”', 'It was a joke. In print it looks less like one.', { mor: -3, fan: 1 }]
      ]
    ],
    [
      'Are you enjoying this?',
      [
        ['“Every minute.”', 'Your face, in the photograph, is doing something else.', { fan: 3 }],
        ["“I'll enjoy it in June.”", "The board likes this answer more than any you've given.", { bd: 3 }],
        ["“I've started humming.”", 'Pat confirms the humming. Pat would like it to stop.', { mor: 3, fan: 2 }]
      ]
    ],
    [
      'Bigger clubs must be looking at you.',
      [
        ["“I'm looking at Saturday.”", 'The chair has had it embroidered on a cushion.', { bd: 4 }],
        ['“Which ones?”', 'It was too quick. Everybody noticed how quick it was.', { fan: -4, rep: 1 }],
        [
          "“They can look. I've got a good parking space.”",
          "It's not your parking space. The chair is prepared to discuss it.",
          { fan: 5, bd: 2 }
        ]
      ]
    ],
    [
      "Do you ever think it's going too well?",
      [
        ['“Pat does that for me.”', "Pat's been doing it since the second win.", { mor: 4 }],
        ['“No.”', 'You knock on the desk afterwards. The desk is plastic.', { fan: 2, coh: -1 }],
        ['“Every night, at about four.”', "The chair says he's up then too, and you can ring.", { bd: 2, fan: 3 }]
      ]
    ],
    [
      'Who deserves the credit?',
      [
        ['“The lads.”', "It's the oldest answer there is. It still works.", { mor: 5 }],
        ['“Sheila.”', "Sheila's had it put on a mug. She's had it put on all the mugs.", { mor: 3, fan: 4 }],
        ["“Nish, but don't tell him. He'll go pink.”", "He's gone pink.", { coh: 3 }]
      ]
    ]
  ]
};
export const pressQ = (c, had = []) => {
  const k = lose3(c) ? 'bad' : win3(c) ? 'good' : 'big',
    l = PRESS[k],
    f = l.filter(q => !had.includes(q[0])),
    q = pick(f.length ? f : l);
  had.push(q[0]);
  if (had.length > 10) had.shift();
  return { q: q[0], ch: q[1] };
};
