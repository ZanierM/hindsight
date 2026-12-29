// Tomorrow's back page. It works out what actually happened first, and only then thinks of something to say about it.
import { S, C, L, POS, name, last, age, hash, isMe, seasonOf, Cap } from './core.js';
import * as LV from './live.js';
import * as E from './match.js';
import * as Z from './season.js';
import * as W from './life.js';
const { EV, ST } = E,
  U = Math.random;
/* the same line twice in a month and people write in */
export function fresh(l) {
  const G = S.G,
    h = (G.lines ||= []),
    /* a line's own words, without the names in it, are what gets remembered */
    id = s =>
      Math.floor(
        hash([...s.replace(/\p{Lu}[\p{L}’'-]*/gu, '')].reduce((a, c) => (a * 31 + c.codePointAt(0)) | 0, 7) & 0xffffff, 9) * 1e6
      );
  const ok = l.filter(s => !h.includes(id(s))),
    p = ok.length ? ok : l,
    s = p[Math.floor(U() * p.length)];
  h.push(id(s));
  if (h.length > 240) h.splice(0, h.length - 240);
  return s;
}
const TEN = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
  num = n => TEN[n] || String(n),
  mins = n => (n === 1 ? 'a minute' : `${num(n)} minutes`);
/* every goal: who, when, from whom, and what it did to the score */
export function goals(v) {
  const g = [0, 0];
  return v.M.ev
    .filter(e => e[1] === EV.GOAL)
    .map(e => {
      const s = e[2] < 11 ? 0 : 1,
        i = v.goalBy?.get(e) ?? v.xi[s][e[2] % 11],
        as = v.asBy?.get(e) ?? -1,
        half = e[0] > 5400 && v.M.half > 2 ? 4 : e[0] > 2700 ? 2 : 1,
        was = [...g];
      g[s]++;
      const m = Math.floor(e[0] / 60) + 1;
      return {
        s,
        i,
        as,
        t: e[0],
        half,
        m,
        at: LV.minute(e[0], half),
        pen: !!e[4]?.pen,
        set: e[4]?.pen || e[4]?.fk || e[4]?.set ? 1 : 0,
        was,
        now: [...g],
        e,
        on: v.who[i]?.on || 0
      };
    });
}
/* what happened, in order of how much of the back page it deserves */
export function facts(st) {
  const v = st.v,
    G = S.G,
    me = st.me,
    op = 1 - me,
    f = [],
    gs = goals(v),
    M = v.M,
    a = M.g[me],
    b = M.g[op],
    end = Math.round(M.t / 60),
    add = (k, w, x) => f.push({ k, w, ...x }),
    diff = g => g[me] - g[op];
  /* the goal that decided it: the last time somebody went in front, if they stayed there */
  let dec = null;
  if (a !== b) {
    const w = a > b ? 1 : -1;
    for (const g of gs) if (Math.sign(diff(g.now)) === w && Math.sign(diff(g.was)) !== w) dec = g;
  }
  const lev = a === b && gs.length ? gs.at(-1) : null,
    worst = Math.min(0, ...gs.map(g => diff(g.now))),
    best = Math.max(0, ...gs.map(g => diff(g.now)));
  for (const s of [me, op]) {
    const by = {};
    for (const g of gs) if (g.s === s) (by[g.i] ||= []).push(g);
    for (const i in by) if (by[i].length >= 3) add(s === me ? 'hat' : 'ohat', 12, { i: +i, n: by[i].length });
  }
  for (const g of gs) {
    const mine = g.s === me,
      sub = g.on > 0,
      ago = Math.max(1, g.m - g.on);
    if (mine && sub)
      add(g === dec ? 'subwin' : g === lev ? 'sublev' : 'subgoal', g === dec ? 11 : g === lev ? 9 : 5, {
        i: g.i,
        on: g.on,
        ago,
        g
      });
    if (!mine && sub && (g === dec || g === lev)) add('osub', 6, { i: g.i, on: g.on, ago, g });
    if (mine && g.as >= 0 && v.who[g.as]?.on > 0 && (g === dec || g === lev))
      add('subset', 7, { i: g.as, to: g.i, on: v.who[g.as].on, ago: Math.max(1, g.m - v.who[g.as].on), g });
    if (mine && age(g.i) < 20) add('kid', 6, { i: g.i, g });
    if (mine && G.P.since[g.i] > 1 && G.day - G.P.since[g.i] < 21 && !G.P.apps[g.i]) add('debut', 8, { i: g.i, g });
  }
  if (worst <= -2 && a > b) add('back2', 12, { n: -worst });
  else if (worst <= -2 && a === b) add('back2d', 10, { n: -worst });
  else if (worst === -1 && a > b) add('back1', 6);
  if (best >= 2 && a < b) add('threw2', 12, { n: best });
  else if (best >= 2 && a === b) add('threw2d', 10, { n: best });
  else if (best === 1 && a < b) add('threw1', 5);
  const late = gs.at(-1);
  if (late && late.t > 5100 && Math.abs(a - b) <= 1 && (late === dec || late === lev))
    add(late.s === me ? (late === dec ? 'late' : 'latelev') : late === dec ? 'olate' : 'olatelev', 9, {
      i: late.i,
      at: late.at,
      g: late
    });
  for (const x of v.log || []) {
    const mine = x.s === me,
      leftM = Math.max(1, end - Math.floor(x.t / 60));
    if (x.k === 'red') {
      if (mine) add(a > b ? 'tenwin' : a === b && leftM > 20 ? 'tendraw' : 'red', a > b ? 11 : 8, { i: x.i, m: leftM, at: x.at });
      else add('ored', a > b ? 5 : 8, { i: x.i, m: leftM, at: x.at });
    }
    if (x.k === 'miss') add(mine ? 'pmiss' : 'opmiss', Math.abs(a - b) <= 1 ? 8 : 4, { i: x.i, at: x.at, saved: x.saved });
    if (x.k === 'inj' && mine && x.i >= 0) add('inj', G.P.inj[x.i] - G.day > 40 ? 7 : 3, { i: x.i });
  }
  const gk = st.f?.rs.filter(x => G.P.p1[x.i] === 0) || [];
  for (const x of gk) {
    const n = Math.round(x.a[ST.save]);
    if (x.s === me && n >= 6 && a >= b) add('keeper', 6 + (n - 6), { i: x.i, n });
    if (x.s === op && n >= 7 && a <= b) add('okeeper', 6 + (n - 7), { i: x.i, n });
  }
  /* a big one gone wrong, or gone very right */
  const gap = (C(st.op.id)?.rep ?? 70) - C(G.me).rep;
  if (v.q.t === 'K' && a > b && gap > 9) add('shock', 10);
  if (v.q.t === 'K' && a < b && gap < -9) add('shame', 10);
  if (v.q.t === 'L') {
    const r = Z.runOf(G.me, 9).map(([m]) => Z.resOf(m, G.me)),
      run = f_ => {
        let n = 0;
        /* today is the first of them */
        while (n < r.length && f_(r[n])) n++;
        return n;
      };
    if (a > b) {
      const dry = (() => {
        let n = 1;
        while (n < r.length && r[n] !== 'W') n++;
        return n - 1;
      })();
      if (dry >= 5) add('drought', 8, { n: dry });
      const w = run(x => x === 'W');
      if (w >= 4) add('streak', 4 + Math.min(4, w - 4), { n: w });
    } else {
      const no = run(x => x !== 'W');
      const l = run(x => x === 'L');
      if (l >= 4) add('slump', 8, { n: l });
      else if (no >= 6) add('rut', 6, { n: no });
    }
  }
  return { gs, dec, list: f.sort((x, y) => y.w - x.w) };
}
/* [headlines, sentences] */
const SAY = {
  hat: [
    x => [`${x.p} takes the ball home`, `Three for ${x.p}`, `${x.p}, ${x.p}, ${x.p}`],
    x => [`${x.p} got ${num(x.n)} and has the ball under his arm. Nobody has had the heart to ask for it back.`]
  ],
  ohat: [
    x => [`${x.p} helps himself`, `Three times ${x.p}`],
    x => [`${x.p} scored ${num(x.n)}, and by the last of them ${x.me} were more or less holding the door for him.`]
  ],
  subwin: [
    x => [`From the bench to the back page`, `${x.p} comes on, ${x.p} sorts it`, `Fresh legs, one goal`, `Warm-up, then ${x.p}`],
    x => [
      `${x.gaffer} sent ${x.p} on after ${x.on} minutes, and ${mins(x.ago)} later he'd won it.`,
      `${x.p} had been on for ${mins(x.ago)}. That was all it took.`,
      `It was ${x.p} who settled it, ${mins(x.ago)} after he'd taken his coat off.`
    ]
  ],
  sublev: [
    x => [`${x.p} off the bench and off the hook`, `Saved by the substitute`],
    x => [`${x.p} came on after ${x.on} minutes and got ${x.me} level ${mins(x.ago)} later.`]
  ],
  subgoal: [
    x => [`${x.p} makes his point`],
    x => [
      `${x.p}, on as a substitute, needed ${mins(x.ago)} to get his name in the paper.`,
      `There was a goal for ${x.p} as well, who'd started the day in a bib.`
    ]
  ],
  subset: [x => [`The bench has its say`], x => [`The pass for ${x.q} came from ${x.p}, who'd been on for ${mins(x.ago)}.`]],
  osub: [
    x => [`Their bench, our problem`],
    x => [`It was a substitute who hurt ${x.me}: ${x.p}, ${mins(x.ago)} after coming on.`]
  ],
  kid: [
    x => [`Boy oh boy, ${x.p}`, `${x.p}, ${x.age}`],
    x => [`${x.p} is ${x.age}. He scored, he ran to the wrong corner, and his mum has bought every copy of this newspaper.`]
  ],
  debut: [
    x => [`Hello, ${x.p}`, `${x.p} says hello`],
    x => [`It was ${x.p}'s first match for the club. He scored, and asked somebody which way the changing rooms were.`]
  ],
  back2: [
    x => [`From the dead`, `${x.me} get up and win it`, `Write them off at your peril`],
    x => [
      `They were ${num(x.n)} down. People were on the bus. There are people who still think ${x.me} lost.`,
      `${Cap(num(x.n))} goals behind, ${x.me} won it. Half the main stand had gone to beat the traffic.`
    ]
  ],
  back2d: [
    x => [`${x.me} find a way back`, `Down, not out`],
    x => [`${x.me} were ${num(x.n)} down and drew. It felt like a win, and it's worth remembering that it wasn't.`]
  ],
  back1: [
    x => [`${x.me} turn it round`, `Behind, then ahead`],
    x => [`${x.me} went behind first, which they've promised to stop doing.`, `They had to come from behind to do it.`]
  ],
  threw2: [
    x => [`Thrown away`, `How did that happen?`, `${x.me} give it all back`],
    x => [`${x.me} led by ${num(x.n)} and lost. There's no kind way to put it, so we've put it at the bottom of the page.`]
  ],
  threw2d: [
    x => [`Two points down the drain`, `${x.me} let them back in`],
    x => [`${x.me} were ${num(x.n)} in front and drew. The dressing-room door stayed shut for a long time.`]
  ],
  threw1: [
    () => [`Lead today, gone tomorrow`],
    x => [`${x.me} had been in front.`, `${x.me} scored first, for all the good it did them.`]
  ],
  late: [
    x => [`At the death!`, `${x.p} at the last`, `Late, late show`, `Last bus, first class`],
    x => [`The winner came on ${x.at} minutes. A man in row F had just told everybody he'd settle for a point.`]
  ],
  latelev: [
    x => [`${x.p} saves the day`, `Rescued`],
    x => [`${x.p} got them level on ${x.at} minutes, and the whole bench ran a surprisingly long way.`]
  ],
  olate: [
    x => [
      `Cruel`,
      `So close, ${x.me}`,
      x.at.includes('+') ? `Stoppage-time heartbreak` : `Heartbreak on ${x.at}`,
      `Ninety minutes is a long time`
    ],
    x => [`${x.p} won it for ${x.op} on ${x.at} minutes. You could hear the seats folding up.`]
  ],
  olatelev: [x => [`Robbed by the clock`, `Two points, gone`], x => [`They were ${x.at} minutes into it when ${x.p} equalised.`]],
  tenwin: [
    x => [`Ten men will do`, `One short, three points`],
    x => [`${x.p} was sent off on ${x.at} minutes. The other ten decided it was easier with more room.`]
  ],
  tendraw: [x => [`Ten men hold on`], x => [`${x.me} played the last ${x.m} minutes with ten after ${x.p} went, and hung on.`]],
  red: [
    x => [`${x.p} walks`, `Seeing red`],
    x => [
      `${x.p} was sent off on ${x.at} minutes, and it was a long way back from there.`,
      `${x.p}'s red card on ${x.at} minutes left ${x.me} with ten men and a great deal of grass.`
    ]
  ],
  ored: [
    x => [`Eleven against ten`],
    x => [
      `${x.op} lost ${x.p} to a red card on ${x.at} minutes, and played the rest of it with ten.`,
      `${x.p} was sent off for ${x.op} on ${x.at} minutes. He's still asking what for.`
    ]
  ],
  pmiss: [
    x => [`Spot of bother`, `Twelve yards of trouble`],
    x => [
      `${x.p} ${x.saved ? 'had a penalty saved' : 'put a penalty where the car park is'} on ${x.at} minutes. He won't want to talk about it, so don't.`
    ]
  ],
  opmiss: [
    x => [`Let off from the spot`],
    x => [
      `${x.p} ${x.saved ? 'had a penalty saved' : 'missed a penalty'} for ${x.op} on ${x.at} minutes. ${x.me} have thanked him.`
    ]
  ],
  keeper: [
    x => [`The great wall of ${x.p}`, `${x.p} says no`, `Hands like that`],
    x => [`${x.p} made ${num(x.n)} saves. ${x.op} have asked to see his gloves.`]
  ],
  okeeper: [
    x => [`${x.p} shuts up shop`],
    x => [`${x.p} saved ${num(x.n)} of them for ${x.op}. Some days the goal has a man in it.`]
  ],
  inj: [
    x => [`${x.p} limps off`],
    x => [
      `${x.p} went off hurt, and Anneke didn't like the look of it.`,
      `The bad news was ${x.p}, who was helped off and didn't argue.`
    ]
  ],
  shock: [
    x => [`Giants, killed`, `${x.op} out. Yes, out`],
    x => [`Nobody gave ${x.me} a chance. One man had put two pounds on it, by mistake, and he's having a lovely evening.`]
  ],
  shame: [
    x => [`Dumped`, `${x.me} out, and it's no fluke`],
    x => [`${x.op} are a long way down the ladder from here. They'll be telling their grandchildren.`]
  ],
  drought: [
    x => [`At last`, `Remember this feeling?`],
    x => [`It was ${x.me}'s first win in ${num(x.n + 1)} league matches. Some of the younger fans asked what it was.`]
  ],
  streak: [
    x => [`And again`, `${Cap(num(x.n))} in a row`],
    x => [`That's ${num(x.n)} wins in a row. Pat Dunmore has started wearing the same socks.`]
  ],
  rut: [
    () => [`Still waiting`],
    x => [`That's ${num(x.n)} league matches without a win now, and people have started counting out loud.`]
  ],
  slump: [
    x => [`${Cap(num(x.n))} in a row, the wrong way`, `Where does it stop?`],
    x => [`It's ${num(x.n)} defeats in a row. ${x.gaffer} said the performance was better, and it was, a bit.`]
  ]
};
export function report(st, res, g, pw) {
  const v = st.v,
    G = S.G,
    me = C(G.me).s,
    op = st.op.s,
    [a, b] = g,
    d = a - b,
    rs = st.f.rs,
    best = rs.filter(x => x.s === st.me).sort((x, y) => y.r - x.r)[0],
    F = facts(st),
    { gs, list } = F,
    os = rs.filter(x => x.s !== st.me && x.a[ST.goal] > 0).sort((x, y) => y.a[ST.goal] - x.a[ST.goal]),
    sc = rs.filter(x => x.s === st.me && x.a[ST.goal] > 0).sort((x, y) => y.a[ST.goal] - x.a[ST.goal]),
    away = st.me === 1,
    fr = v.q.t === 'F',
    n = i => last(i),
    say = (f, k) =>
      fresh(
        SAY[f.k][k]({
          ...f,
          p: f.i >= 0 ? n(f.i) : '',
          q: f.to >= 0 ? n(f.to) : '',
          me,
          op,
          gaffer: G.my.n,
          age: f.i >= 0 ? Math.floor(age(f.i)) : 0
        })
      ),
    /* in a friendly only the really silly things make the paper */
    top = list.find(f => f.w >= (fr ? 12 : 8) && f.k !== 'inj');
  let h;
  if (fr && !top && Math.abs(d) < 4)
    h = fresh(
      d > 0
        ? [`${me} win, for no reason`, 'Good legs, good lungs', 'A nice run-out', `${n(best.i)} looks ready`]
        : d < 0
          ? [`It doesn't count, say ${me}`, 'Only a friendly', 'Good to get that out of the way', `${op} not that friendly`]
          : ['Friendly stays friendly', 'Both sides get some air', 'Nobody hurt, nobody happy']
    );
  else if (pw != null)
    h = fresh(
      pw
        ? [`${me} hold their nerve`, `Twelve yards from heaven`, `Spot on`]
        : [`${me} miss out`, `Spot of bother`, `Out, on penalties, again`]
    );
  else if (top) h = say(top, 0);
  else if (d >= 4)
    h = fresh([
      `${me} run riot`,
      `${['', '', '', '', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][Math.min(9, a)] || a} and easy`,
      `Mercy!`,
      `${op} taken apart`
    ]);
  else if (d <= -4) h = fresh([`${me} in pieces`, `Don't look`, `${b} reasons to go home early`, `Horror show`]);
  else if (d > 1)
    h = fresh([
      `${me} stroll it`,
      `Job done`,
      `Too good`,
      `${n(best.i)} runs the show`,
      away ? `Smash and drive home` : `Lights, camera, ${me}`,
      `Never in doubt`,
      `${op} sent packing`,
      `Feet up by the hour`
    ]);
  else if (d === 1)
    h = fresh([
      `${sc[0] ? n(sc[0].i) : me} does it`,
      `Just enough`,
      `${me} edge it`,
      `One will do`,
      `Winning ugly, still winning`,
      `Three points, one fingernail`,
      `By the skin of their shins`,
      `Phew`
    ]);
  else if (d === 0)
    h = fresh(
      a === 0
        ? [`Nil, nil, nothing`, `Ninety minutes, no goals`, `Bring a book`, `Goalless and breathless`]
        : a > 2
          ? [`Did you see that?`, `${a}–${b} and breathe`, `Bonkers`]
          : [
              `All square`,
              `Honours even`,
              `A point each, and home for tea`,
              `Shared`,
              `Nothing between them`,
              `Half a loaf`,
              `Level best`
            ]
    );
  else if (d === -1)
    h = fresh([
      `Not quite`,
      `${me} fall short`,
      `${os[0] ? n(os[0].i) : op} the difference`,
      `Close, no prize`,
      `So near, so what`,
      `One short`,
      `Beaten, just`
    ]);
  else
    h = fresh([
      `Second best`,
      `${op} too strong`,
      `A long way back`,
      `${os[0] ? n(os[0].i) : op} hurts ${me}`,
      `One to forget`,
      `${me} left standing`,
      `Long coach, short highlights`
    ]);
  const lst = gs.map(e => `${n(e.i)} (${e.at}${e.pen ? ', penalty' : ''})`),
    p = [];
  const gate =
    away || v.m[6] === 'n'
      ? Math.round(
          st.h.cap * (v.m[6] === 'n' ? 0.97 : Math.min(0.995, W.full(st.h, G.cp[v.id], 55, v.m) + (hash(v.k, 5) - 0.5) * 0.06))
        )
      : G.gate || Math.round(st.h.cap * 0.8);
  p.push(
    Cap(
      `${gs.length ? `${lst.slice(0, 5).join(', ')}${lst.length > 5 ? ` and ${lst.length - 5} more` : ''} scored in front of ${gate.toLocaleString('en-GB')} at ${st.h.gr || st.h.s}.` : `Nobody scored in front of ${gate.toLocaleString('en-GB')} at ${st.h.gr || st.h.s}, although several people tried.`} ${best ? `${name(best.i)} was the best man in ${/^[AEIOU]/.test(me) ? 'an' : 'a'} ${me} shirt.` : ''}`
    )
  );
  /* what decided it, and anything else you'd tell somebody who wasn't there */
  const told = [],
    seen = new Set();
  for (const f of list) {
    if (told.length >= (fr ? 1 : 3)) break;
    const grp = { subwin: 's', sublev: 's', late: 'l', latelev: 'l', back1: 'b', back2: 'b' }[f.k] || f.k;
    if (seen.has(grp) || f.w < 3) continue;
    seen.add(grp);
    told.push(Cap(say(f, 1)));
  }
  if (told.length) p.push(told.join(' '));
  const xa = LV.stat('xg'),
    ex = xa[st.me] - xa[1 - st.me];
  p.push(
    fresh(
      fr
        ? [
            'It was a friendly. It was, on the whole, friendly.',
            'It counted for nothing. The man running the raffle took it very seriously.',
            `Nobody gets points for this. Somebody should have told the bench.`,
            `${G.my.n} said the result didn't matter, and asked twice what the result was.`
          ]
        : ex > 0.8 && d <= 0
          ? [
              `${me} made the better chances and will wonder, all the way home, how that happened.`,
              `On another day ${me} win this comfortably. It was not another day.`
            ]
          : ex < -0.8 && d >= 0
            ? [
                `${op} had the better of it. ${G.my.n} was seen thanking the goalkeeper, the crossbar and a steward.`,
                `It should have been different. ${me} aren't going to ring anybody about it.`
              ]
            : d > 0
              ? [
                  `${G.my.n} spent the last ten minutes pointing at things. It seemed to work.`,
                  `“I never doubted it,” said nobody in the dugout.`,
                  away
                    ? `The away end sang. The home end remembered it had left the oven on.`
                    : `The whole ground sang on the way out, in at least three keys.`,
                  away
                    ? `They clapped ${me} back onto the bus, and one man clapped the bus.`
                    : `${op} asked for the ball back at the end, as a souvenir. It was the only time they'd had it.`,
                  `${G.my.n} said the lads were “magnificent”, then “fine”, then asked who had moved the car.`,
                  `The assistant, Pat Dunmore, was seen smiling. A steward has been told.`,
                  `It wasn't always pretty. Nobody has asked for it to be done again more nicely.`
                ]
              : d < 0
                ? [
                    `${G.my.n} shook every hand there was to shake and then stood for a while, facing the wrong way.`,
                    `The board watched from row A. Nobody touched the sandwiches.`,
                    `${G.my.n} was asked for three positives. He is still thinking about the second.`,
                    away
                      ? `It's a long way home from ${st.h.s}, and tonight it's longer.`
                      : `They left in ones and twos. The man with the drum left it on his seat.`,
                    `“We go again,” said ${G.my.n}. Nobody asked where.`,
                    `Pat Dunmore said he'd seen it coming. He says that every week, and he's usually right.`
                  ]
                : [
                    `Neither side did enough to win and both did enough to lose.`,
                    `A draw was fair, in the way that rain is fair.`,
                    `Both managers called it a good point. They can't both be right.`,
                    `${G.my.n} said it was one point gained. The table says it was two dropped, but the table is like that.`,
                    `Everybody went home with something, and nobody could say what it was.`
                  ]
    )
  );
  const tp = point(st, gs, list);
  if (tp) p.push(tp);
  const pc = st.pi;
  const cap = pc
    ? pc.miss
      ? `${n(pc.who)} goes close for ${pc.mine ? me : op}`
      : `${n(pc.who)} makes it ${pc.g[0]}–${pc.g[1]}, minute ${LV.minute(pc.t, pc.half)}`
    : '';
  return { h: Cap(h), p, cap: Cap(cap), k: top?.k };
}
/* what the phone-ins will be about: the call that had something happen after it, and if none did, the last one you made */
function point(st, gs, list) {
  const v = st.v,
    ms = v.marks;
  if (!ms.length) return '';
  const at = m => LV.minute(m.t, m.half),
    after = m => gs.find(g => g.t > m.t && g.t - m.t < 600);
  let m = null,
    how = '';
  for (const x of [...ms].reverse()) {
    if (
      x.kind === 'sub' &&
      (list.some(f => f.i === x.x?.i && f.k.startsWith('sub')) || list.some(f => f.k === 'subset' && f.i === x.x?.i))
    )
      return '';
    const g = after(x);
    if (!g || x.kind === 'talk') continue;
    m = x;
    how =
      g.s === st.me
        ? `a goal ${mins(Math.max(1, Math.round((g.t - x.t) / 60)))} later`
        : `they conceded ${mins(Math.max(1, Math.round((g.t - x.t) / 60)))} later`;
    break;
  }
  m ||= ms.at(-1);
  const w = m.what.replace(/^“|”$/g, '').replace(/[.!]$/, ''),
    what =
      m.kind === 'sub'
        ? `${w}, on ${at(m)} minutes`
        : m.kind === 'talk'
          ? 'the half-time team talk'
          : m.kind === 'shout'
            ? `the shout of “${w}” on ${at(m)} minutes`
            : `${w.replace(/^./, c => c.toLowerCase())}, on ${at(m)} minutes`;
  return how
    ? `The talking point: ${what}, and ${how}. ${fresh(['Whether one had anything to do with the other is what the phone-ins are for.', 'The phone-ins open at six.', 'People will say one led to the other. People say a lot of things.'])}`
    : `The talking point: ${what}. ${fresh(['The phone-ins open at six.', 'Expect somebody called Keith to ring in about it.', 'Opinion in the car park was split.'])}`;
}
