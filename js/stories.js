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
    if: c => c.nx,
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
