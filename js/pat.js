// Pat, and what he's worried about. Every worry in here is something you could go and check. He's checked.
import { S, C, clamp, last, name, POS, PNAME, suits, jobLevel, quals, fitNow, isMe, hash, sum } from './core.js';
import { SHAPES, STY, styleOf, pickXI, eff, easing } from './squad.js';
import { ROLES, roleOf, plain, suitsRole, NB, BE } from './roles.js';
import { set, grasp } from './drill.js';
import * as LV from './live.js';
import * as E from './match.js';

const A = E.AT,
  q = (i, a) => (i < 0 ? 40 : quals(i)[a]),
  av = l => (l.length ? sum(l) / l.length : 0),
  ab = (l, x) => l[(hash(x, 61) * l.length) | 0],
  num = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six'][n] || n;
const HB = Object.fromEntries(BE.map((k, i) => [k, i]));
/* who's where: places in the team by position */
const at = (sh, ps) =>
  SHAPES[sh].s
    .map((s, k) => [k, POS[s.p]])
    .filter(x => ps.includes(x[1]))
    .map(x => x[0]);
const MID = ['DM', 'CM', 'AM'],
  FULL = ['LB', 'RB'],
  WIDE = ['LW', 'RW'],
  FRONT = ['LW', 'RW', 'ST'];
const ins = (t, k, o) => ({ ...t.ins, [k]: { ...t.ins?.[k], ...o } });
const legsOf = l => av(l.map(i => S.G.P.fit[i]));
let memo = { key: '', l: [] };
/* before a match: the two or three things most worth saying, worst first. do is what the button does */
export function before(fx) {
  const G = S.G,
    P = G.P,
    t = { ...STY, ...G.tac },
    xi = G.xi,
    m = fx?.m,
    o = m ? (isMe(m[1]) ? m[2] : m[1]) : -1,
    key = [o, m?.[0], xi, t, G.day].map(x => JSON.stringify(x)).join('|');
  if (memo.key === key) return memo.l;
  const sl = SHAPES[t.sh].s,
    l = [],
    x0 = (G.day * 7 + G.me) | 0,
    add = (k, w, s, y) => l.push({ k, w, t: Array.isArray(s) ? ab(s, x0 + k.length * 13 + k.charCodeAt(0)) : s, do: y }),
    mids = at(t.sh, MID),
    cbs = at(t.sh, ['CB']).filter(k => xi[k] >= 0),
    fbs = at(t.sh, FULL).filter(k => xi[k] >= 0),
    sts = at(t.sh, ['ST']).filter(k => xi[k] >= 0),
    out = xi.filter((i, k) => k && i >= 0),
    ro = k => roleOf(t, k, sl[k].p),
    n = i => last(i);
  /* somebody's in the wrong place, and there's somebody else */
  xi.forEach((i, k) => {
    if (!k || i < 0) return;
    const u = suits(i, sl[k].p);
    if (u > 0.9) return;
    const c = G.sq[G.me]
      .filter(j => !xi.includes(j) && fitNow(j) && P.p1[j] && suits(j, sl[k].p) > 0.95 && !easing(j))
      .map(j => [j, eff(j, sl[k].p)])
      .sort((a, b) => b[1] - a[1])[0];
    if (c && c[1] > eff(i, sl[k].p) - 5)
      add(
        'oop',
        3 + (0.95 - u) * 6,
        [
          `${n(i)} at ${PNAME[POS[sl[k].p]].toLowerCase()}. Does he know? ${n(c[0])} does it for a living.`,
          `You've got ${n(i)} playing ${PNAME[POS[sl[k].p]].toLowerCase()}. ${n(c[0])} is sat there with his boots on.`
        ],
        { l: `Put ${n(c[0])} in`, swap: [i, c[0]] }
      );
  });
  /* he's kept goal himself, once, and he doesn't want to again */
  const gk = G.sq[G.me].filter(i => P.p1[i] === 0 && fitNow(i)).length;
  if (gk < 2)
    add(
      'gk',
      gk ? 2.7 : 6,
      gk
        ? [
            `We've got one goalkeeper. One. If he sneezes, it's me.`,
            `One fit goalkeeper, and he keeps looking at the stairs. Get me another.`
          ]
        : `We haven't got a goalkeeper. I don't know how else to put it.`,
      null
    );
  /* both flanks, one of them empty */
  const T = LV.sideOf(xi, t),
    y = E.lay(Float32Array.from(T.shape.flatMap(s => [s.x, s.y, s.ax, s.ay])), T.be);
  if (y.na && at(t.sh, [...FULL, ...WIDE]).length > 2)
    for (const s of [0, 1])
      if (s ? y.r : y.l) {
        const k = at(t.sh, [s ? 'RB' : 'LB'])[0],
          inn = ro(k) === 'ifb';
        add(
          'wide',
          2.6,
          [
            `Everybody's coming inside on the ${s ? 'right' : 'left'}. Who's out there? The linesman?`,
            `There's nobody on the ${s ? 'right' : 'left'} when we've got it. It's a big pitch to leave half of.`
          ],
          inn
            ? { l: `${n(xi[k])} stays out there`, ro: { [k]: 'wb' } }
            : { l: `${n(xi[k])} goes round the outside`, ins: { [k]: { ovl: 1 } } }
        );
        break;
      }
  /* legs */
  if (t.press + t.cps > 0 && legsOf(out) < 84)
    add(
      'legs',
      1.6 + (84 - legsOf(out)) * 0.12,
      [
        `You want them to chase it all over the pitch on those legs? I've seen fresher men at a bus stop.`,
        `They're tired, and we're pressing. I'll have the oxygen ready.`
      ],
      { l: 'Press less', t: { press: Math.min(0, t.press - 1), cps: Math.min(0, t.cps) } }
    );
  for (const k of fbs) {
    const i = xi[k],
      up = ro(k) === 'wb' || (t.ins?.[k]?.ovl || 0) > 0 || t.ment > 0;
    if (P.fit[i] < 79 && up) {
      const c = G.sq[G.me]
        .filter(j => !xi.includes(j) && fitNow(j) && suits(j, sl[k].p) > 0.95 && P.fit[j] > 85)
        .sort((a, b) => eff(b, sl[k].p) - eff(a, sl[k].p))[0];
      add(
        'fb',
        1.8 + (79 - P.fit[i]) * 0.08,
        [
          `${n(i)} is meant to be up and down all day on ${Math.round(P.fit[i])} per cent? He came up the stairs on his hands this morning.`,
          `${n(i)}'s legs have gone and you've got him overlapping.`
        ],
        c != null && eff(c, sl[k].p) > eff(i, sl[k].p) - 5
          ? { l: `Play ${n(c)} instead`, swap: [i, c] }
          : ro(k) === 'wb'
            ? { l: 'Tell him to stay at home', ro: { [k]: null } }
            : { l: 'Tell him to stay at home', ins: { [k]: { ovl: -1 } } }
      );
      break;
    }
  }
  if (sts.length === 1 && !at(t.sh, ['AM']).length && t.ment <= 0 && t.direct <= 0 && ro(sts[0]) !== 'f9') {
    const c = mids.filter(k => POS[sl[k].p] === 'CM' && xi[k] >= 0).sort((a, b) => q(xi[b], A.mov) - q(xi[a], A.mov))[0],
      any = mids.some(k => (t.ins?.[k]?.fwd || 0) > 0 || ['b2b', 'ap'].includes(ro(k)));
    if (c && !any)
      add(
        'alone',
        1.3,
        [
          `${n(xi[sts[0]])} will be on his own up there. I've seen lighthouses with more company.`,
          `Who's going to stand next to ${n(xi[sts[0]])}? He talks to himself when he's lonely.`
        ],
        { l: `Send ${n(xi[c])} up to join him`, ins: { [c]: { fwd: 1 } } }
      );
  }
  /* two that go and nobody that stays */
  const stp = cbs.filter(k => ro(k) === 'stp'),
    cov = cbs.filter(k => ro(k) === 'cov');
  if (stp.length > 1 && !cov.length)
    add('stp', 1.9, `Two of them going to meet it and nobody behind. It's a front door with no house.`, {
      l: `${n(xi[stp[0]])} covers`,
      ro: { [stp[0]]: 'cov' }
    });
  /* longs balls to short men */
  if (t.direct > 0 && sts.length) {
    const k = sts.sort((a, b) => q(xi[b], A.air) + q(xi[b], A.str) - q(xi[a], A.air) - q(xi[a], A.str))[0],
      i = xi[k],
      v = (q(i, A.air) + q(i, A.str)) / 2 - P.ab[i] / 10;
    if (v < -4)
      add(
        'small',
        1.4 - v * 0.05,
        `You want it long, to ${n(i)}? ${P.ht?.[i] ? `He's ${feet(P.ht[i])}.` : "He couldn't win a header in a lift."}`,
        { l: 'Keep it on the floor', t: { direct: 0 } }
      );
    else if (v > 5 && ro(k) !== 'tf')
      add('tf', 1, `If it's going long, aim it at ${n(i)}. He's built like a chest freezer.`, {
        l: `Make him the target`,
        ro: { [k]: 'tf' }
      });
  }
  if (t.off && set('off', 1) < 55)
    add('trap', 1.7, `An offside trap. They've practised it about twice. Somebody always stays to tie his boot.`, {
      l: 'Leave the trap at home',
      t: { off: 0 }
    });
  if (grasp(t, xi) < 42)
    add(
      'new',
      1.5,
      [
        `They don't know this yet. They keep looking at each other, and then at me.`,
        `This is new to them. Give them a week of it, or give them something they know.`
      ],
      G.drl?.wk === 'plan' ? null : { l: 'Spend the week on the plan', wk: 'plan' }
    );
  /* the wrong man on the corners */
  if (t.sp?.ct != null) {
    const c = out.sort((a, b) => q(b, A.cro) - q(a, A.cro))[0];
    if (!xi.includes(t.sp.ct) || q(t.sp.ct, A.cro) < q(c, A.cro) - 8)
      add(
        'ct',
        1.1,
        `${xi.includes(t.sp.ct) ? `${n(t.sp.ct)} on corners? My mother hit a better ball, and she was a goalkeeper.` : `${n(t.sp.ct)} takes our corners and he isn't playing.`} ${n(c)} can cross it.`,
        { l: `${n(c)} takes them`, sp: { ct: c } }
      );
  }
  if (o >= 0) {
    const os = styleOf(o),
      ox = pickXI(o, os.sh, { rest: 1 }),
      fr = at(os.sh, FRONT)
        .map(k => ox[k])
        .filter(i => i >= 0),
      fast = [...fr].sort((a, b) => q(b, A.pac) - q(a, A.pac))[0],
      slow = av(cbs.map(k => q(xi[k], A.pac))),
      gap = av(fr.map(i => q(i, A.pac))) - slow,
      om = at(os.sh, MID).length;
    if ((t.line > 0 || t.off) && gap > 2.5)
      add(
        'pace',
        2 + (gap - 2.5) * 0.12 + t.line * 0.3,
        [
          `${n(fast)} is quick, and we're going to stand on halfway and wave him through. That's the plan, is it?`,
          `Their front lot are quicker than our back lot, and you want the line high. I'll bring binoculars.`
        ],
        { l: 'Drop the line', t: { line: Math.min(0, t.line - 1), off: 0 } }
      );
    if (om > mids.length && t.cmp <= 0 && t.width >= 0)
      add(
        'mid',
        1.5 + (om - mids.length) * 0.3,
        [
          `They'll have ${num(om)} in the middle and we've got ${num(mids.length)}. I can count that high.`,
          `We're one short in the middle. It'll be like the last day of a sale in there.`
        ],
        { l: 'Keep it tight', t: { cmp: 1, width: Math.min(0, t.width) } }
      );
    /* and now and then there's something nice to say */
    const wk = at(os.sh, FULL)
        .map(k => [k, ox[k]])
        .filter(x => x[1] >= 0)
        .sort((a, b) => q(a[1], A.pac) - q(b[1], A.pac))[0],
      mine = wk && at(t.sh, [POS[SHAPES[os.sh].s[wk[0]].p] === 'LB' ? 'RW' : 'LW'])[0];
    if (mine && xi[mine] >= 0 && q(xi[mine], A.pac) - q(wk[1], A.pac) > 8 && !(t.ins?.[mine]?.drb > 0))
      add(
        'fast',
        1.2 + (q(xi[mine], A.pac) - q(wk[1], A.pac)) * 0.03,
        [
          `${n(wk[1])}, their full-back. I've seen quicker wardrobes. Give it to ${n(xi[mine])} and let him run.`,
          `${n(xi[mine])} against ${n(wk[1])}. It's a sports car against a shed.`
        ],
        { l: `Tell ${n(xi[mine])} to run at him`, ins: { [mine]: { drb: 1 } }, t: { bld: POS[sl[mine].p] === 'LW' ? 3 : 4 } }
      );
  }
  l.sort((a, b) => b.w - a.w);
  memo = { key, l: l.slice(0, 3) };
  return memo.l;
}
const feet = h => {
  const i = Math.round(h / 2.54);
  return `five foot ${['nothing', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'][i - 60] || i - 60}`.replace(
    /^five foot (1[2-9])$/,
    'over six foot'
  );
};

// ---------- during. He can see what you can see: legs, cards, where it's going, and the clock
/* ticks: the last few times the clock was looked at, [seconds, our time on the ball, theirs] */
export function during(v, ticks, had) {
  const G = S.G,
    P = G.P,
    M = v.M,
    me = v.me,
    op = 1 - me,
    t = v.T[me],
    sl = SHAPES[t.sh].s,
    m = M.t / 60,
    d = M.g[me] - M.g[op],
    left = v.max - v.used[me],
    l = [],
    n = i => last(i),
    p = k => me * 11 + k,
    on = k => M.on[p(k)] && v.xi[me][k] >= 0,
    add = (k, w, s, y) => {
      if (!had[k] || m - had[k] > 32) l.push({ k, w, t: fresh_(s), do: y });
    },
    subFor = k => {
      const c = v.sub[me]
        .filter(i => P.p1[i] && suits(i, sl[k].p) > 0.88)
        .map(i => [i, jobLevel(i, sl[k].p)])
        .sort((a, b) => b[1] - a[1])[0];
      return left > 0 && c && c[1] > jobLevel(v.xi[me][k], sl[k].p) - 9 ? c[0] : null;
    };
  if (M.half > 2 || M.over) return null;
  const men = s => [...Array(11).keys()].filter(j => M.on[s * 11 + j]).length;
  if (men(me) < 11 && men(op) === 11 && !v.T0.dr?.ten && (t.cmp < 1 || t.ment > -1))
    add('ten', 4, [`Ten of us. Get them in close and make it horrible.`, `We're a man down. Let's be hard to walk through.`], {
      l: 'Tighten up',
      t: { cmp: Math.max(1, t.cmp || 0), ment: Math.min(t.ment || 0, d > 0 ? -2 : -1) }
    });
  if (men(op) < 11 && men(me) === 11 && t.ment < 1 && d <= 0)
    add(
      'ten2',
      3.4,
      [
        `They've got ten. Spread them out and they'll run out of people.`,
        `Ten of them! Go round the outside. There's nobody there. There can't be.`
      ],
      { l: 'Go wide and go for it', t: { width: Math.min(2, (t.width || 0) + 1), ment: 1 } }
    );
  for (let k = 1; k < 11; k++) {
    if (!on(k)) continue;
    const i = v.xi[me][k],
      f = M.fit[p(k)],
      pos = POS[sl[k].p],
      c = subFor(k),
      s = `${c != null ? `Get ${n(c)} on.` : ''}`;
    if (M.fitk[p(k)] < 1 && c != null)
      add('hurt' + i, 5, [`${n(i)}'s hobbling. He says he isn't. ${s}`, `${n(i)} is running like a man with one shoe. ${s}`], {
        l: `${n(c)} for ${n(i)}`,
        sub: [k, c]
      });
    else if (m > 50 && f < (FULL.includes(pos) ? 57 : 52) && c != null)
      add(
        'legs' + i,
        2.4 + (57 - f) * 0.1 + (FULL.includes(pos) ? 0.5 : 0),
        [
          `${n(i)}'s legs have gone. He's waiting for them. ${s}`,
          `${n(i)} has just asked the linesman how long's left. ${s}`,
          `${n(i)} is finished. He's leaning on their winger. ${s}`
        ],
        { l: `${n(c)} for ${n(i)}`, sub: [k, c] }
      );
    if (
      M.yel[p(k)] &&
      m > 20 &&
      m < 84 &&
      ['LB', 'RB', 'CB', 'DM', 'CM'].includes(pos) &&
      M.hot[p(k)] > 1.02 &&
      !((t.ins?.[k]?.tck || 0) < 0)
    )
      add(
        'yel' + i,
        1.9 + M.hot[p(k)],
        [
          `${n(i)}'s on a yellow and he's looking at people. Tell him to stay on his feet.`,
          `One more from ${n(i)} and we're ten. He's got that face on.`
        ],
        m > 55 && c != null ? { l: `${n(c)} for ${n(i)}`, sub: [k, c] } : { l: 'Stay on your feet', ins: { [k]: { tck: -1 } } }
      );
  }
  /* one of theirs is on a yellow, and he's standing next to our winger */
  const os = SHAPES[v.T[op].sh].s;
  for (let k = 1; k < 11; k++) {
    const pos = POS[os[k].p];
    if (!FULL.includes(pos) || !M.yel[op * 11 + k] || !M.on[op * 11 + k]) continue;
    const w = at(t.sh, [pos === 'LB' ? 'RW' : 'LW'])[0];
    if (w && on(w) && !((t.ins?.[w]?.drb || 0) > 0))
      add(
        'run' + v.xi[op][k],
        2.2,
        [
          `${n(v.xi[op][k])}'s been booked. Run at him. Run at him till he cries.`,
          `Their ${PNAME[pos].toLowerCase()}'s on a yellow. Give it to ${n(v.xi[me][w])} every time.`
        ],
        { l: `${n(v.xi[me][w])}, run at him`, ins: { [w]: { drb: 1 } }, t: { bld: pos === 'LB' ? 4 : 3 } }
      );
  }
  /* balls over the top */
  const thru = M.ev.filter(e => e[1] === E.EV.THRU && e[0] > M.t - 1500 && (e[2] < 11 ? 0 : 1) === op).length;
  if (m > 14 && thru >= 4 && (t.line || 0) > -1)
    add(
      'line',
      1.6 + thru * 0.3,
      [
        `That's ${num(thru)} times they've been in behind us. I'm getting a stiff neck.`,
        `They keep putting it over the top and we keep looking surprised.`
      ],
      { l: 'Drop off a bit', t: { line: (t.line || 0) - 1, off: 0 } }
    );
  /* who's had it lately */
  const a = ticks.find(x => x[0] > M.t - 1080);
  if (a && M.t - a[0] > 700) {
    const o1 = M.ts[me * 13 + 7] - a[1],
      o2 = M.ts[op * 13 + 7] - a[2],
      s = o1 / (o1 + o2 || 1),
      mids = at(t.sh, MID).filter(on).length,
      om = at(v.T[op].sh, MID).length;
    if (s < 0.37 && mids <= om && (t.cmp || 0) < 1)
      add(
        'mid',
        1.7 + (0.37 - s) * 8,
        [
          `We've had it ${Math.round(s * 100)} per cent of the last quarter of an hour. The middle's a rumour.`,
          `I can't remember what the ball looks like. We need bodies in the middle.`
        ],
        { l: 'Pack the middle', t: { cmp: 1, width: Math.min(0, (t.width || 0) - 1) } }
      );
  }
  const legs = av(
    [...Array(10).keys()]
      .map(k => k + 1)
      .filter(on)
      .map(k => M.fit[p(k)])
  );
  if (m > 48 && (t.press || 0) + (t.cps || 0) > 0 && legs < 60)
    add(
      'press',
      2 + (60 - legs) * 0.08,
      [`They can't press on those legs. They can barely stand on them.`, `Call the dogs off. The dogs are lying down.`],
      { l: 'Stop pressing', t: { press: Math.min(0, (t.press || 0) - 1), cps: Math.min(0, t.cps || 0) } }
    );
  if (m > 77 && d === 1 && (t.ment || 0) >= 0 && !v.T0.dr?.lead)
    add(
      'shut',
      2.3,
      [
        `Shall we shut the door? It's only a door.`,
        `One up, and not long. I'd stop now. I'd have stopped at kick-off.`,
        `Can we have a boring bit? Please?`
      ],
      { l: 'Shut up shop', t: { ment: -1, wst: 1 } }
    );
  if (m > 70 && d < 0 && (t.ment || 0) < 1 && !v.T0.dr?.trail)
    add(
      'go',
      2.3 + (m > 82 ? 0.8 : 0),
      [
        `We're losing, and we're playing as if somebody's asleep upstairs.`,
        `We might as well lose by two as by one. I've never said that out loud before.`
      ],
      { l: 'Go for it', t: { ment: 1, tempo: Math.min(2, (t.tempo || 0) + 1) } }
    );
  const st = at(t.sh, ['ST']).filter(on);
  if (m > 32 && m < 80 && st.length === 1) {
    const k = st[0],
      tch = M.ps[p(k) * E.NS + E.ST.touch],
      al = av(
        [...Array(10).keys()]
          .map(j => j + 1)
          .filter(on)
          .map(j => M.ps[p(j) * E.NS + E.ST.touch])
      );
    if (tch < al * 0.36 && !v.off[me].length) {
      const c = at(t.sh, ['CM', 'AM'])
        .filter(on)
        .sort((x, y) => q(v.xi[me][y], A.mov) - q(v.xi[me][x], A.mov))[0];
      if (c && !((t.ins?.[c]?.fwd || 0) > 0))
        add(
          'alone',
          1.5,
          [
            `${n(v.xi[me][k])}'s touched it ${num(Math.round(tch))} times and one of them was the coin toss.`.replace(
              'no times',
              'not once'
            ),
            `${n(v.xi[me][k])}'s up there on his own. He's started waving at us.`
          ],
          { l: `${n(v.xi[me][c])}, get up with him`, ins: { [c]: { fwd: 1 } } }
        );
    }
  }
  return l.sort((a, b) => b.w - a.w)[0] || null;
}
let last_ = '';
/* never the same one twice running */
const fresh_ = l => {
  if (!Array.isArray(l)) return l;
  const r = l.filter(x => x.slice(0, 18) !== last_),
    x = r[Math.floor(Math.random() * r.length)] || l[0];
  last_ = x.slice(0, 18);
  return x;
};
/* what the button does, to a plan */
export function doing(t, y) {
  const o = { ...t, ...(y.t || {}) };
  if (y.ins) for (const k in y.ins) o.ins = ins(o, k, y.ins[k]);
  if (y.ro) {
    o.ro = { ...o.ro, ...y.ro };
    for (const k in y.ro) if (!y.ro[k]) delete o.ro[k];
  }
  if (y.sp) o.sp = { ...o.sp, ...y.sp };
  return o;
}
