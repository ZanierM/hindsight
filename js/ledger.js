// Nish's book. For every decision: whether it was a sensible thing to do at the time, what it was worth over hundreds of matches,
// how sure he is of that, and what actually happened next. Those are four different things and he keeps them in four different columns.
import { hook } from './hook.js';
import { S, C, F, POS, PNAME, name, last, clamp, sum, Cap, money, hash } from './core.js';
import { SHAPES } from './squad.js';
import { fresh, goals } from './paper.js';
import { ST } from './match.js';
import { KEYS } from './live.js';
import { ROLES } from './roles.js';
import * as Z from './season.js';

export const KIND = {
  xi: 'Picking the team',
  shape: 'The shape',
  role: 'Who does what',
  tac: 'The plan before kick-off',
  train: 'Training',
  sub: 'Changing a man',
  plan: 'Changing the plan',
  shout: 'Shouting',
  talk: 'Team talks',
  rest: 'Resting people'
};
const TEN = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
  num = n => TEN[n] || String(n),
  times = n => (n === 1 ? 'once' : n === 2 ? 'twice' : `${num(n)} times`),
  pc = v => `${Math.round(v * 100)}%`,
  list = a => (a.length < 2 ? a[0] || '' : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`),
  sg = (v, n = 2) => (Math.abs(v) < 0.5 * 10 ** -n ? '0' : (v > 0 ? '+' : '−') + Math.abs(v).toFixed(n));
export { sg };

// ---------- the book itself
const tot = () => ({ n: 0, up: 0, dn: 0, v: 0, sure: 0 });
export const book = () => {
  const G = S.G;
  return (G.led ||= { v: 1, y: [], m: [], d: [], best: [], worst: [], s: {}, said: {}, rest: {} });
};
/* a page for each season at each club */
export function page() {
  const G = S.G,
    B = book(),
    p = B.y.at(-1);
  if (p && p.c === G.me && !p.done) return p;
  const n = { c: G.me, d: G.day, m: 0, base: 0, exp: 0, pre: 0, inn: 0, pts: 0, vx: 0, k: {}, sit: {} };
  B.y.push(n);
  if (B.y.length > 40) B.y.shift();
  return n;
}
export const turnOver = () => {
  const p = S.G.led?.y.at(-1);
  if (p) p.done = 1;
};
const put = (t, x) => {
  t.n++;
  if (x.d > 0) t.up += x.d;
  else t.dn += x.d;
  t.v += x.se * x.se;
  if (x.sure || x.none) t.sure++;
};
/* a total and how far out it could be */
export const net = t => {
  const d = t.up + t.dn,
    se = Math.sqrt(t.v);
  return { d, se, z: se ? d / se : 0, sure: Math.abs(d) > 1.96 * se, maybe: Math.abs(d) > 1.15 * se };
};

// ---------- one decision, in words
/* what you could have known when you did it: [for, against], each [code, weight, words] */
function why(x, st) {
  const P = S.G.P,
    a = [],
    b = [],
    q = x.x || {},
    n = i => last(i),
    min = x.t / 60;
  const up = (c, w, t) => a.push([c, w, t]),
    no = (c, w, t) => b.push([c, w, t]);
  if (x.kind === 'sub') {
    if (q.hurt) up('hurt', 4, `${n(q.o)} was hurt`);
    if (q.y) up('booked', 1.5, `${n(q.o)} was booked`);
    if (q.legs < 58) up('legs', 3, `${n(q.o)} had nothing left in his legs`);
    else if (q.legs < 67) up('legs', 2, `${n(q.o)} was running out of legs`);
    if (q.rt < 5.9) up('form', 1.5, `${n(q.o)} was having a bad one`);
    if (q.li - q.lo >= 3) up('better', 2, `${n(q.i)} is the better player`);
    if (q.oop) no('oop', 3, `${n(q.i)} isn't a ${PNAME[POS[q.sp]].toLowerCase()}`);
    if (q.lo - q.li >= 5 && q.legs >= 67) no('worse', 2.5, `${n(q.o)} is the better player and he still had his legs`);
    if (q.rt >= 7.5 && !q.hurt) no('star', 2, `${n(q.o)} was having a very good night`);
    if (min < 44 && !q.hurt) no('early', 2, `it wasn't even half-time`);
  } else if (x.kind === 'plan' || x.kind === 'shout') {
    const D = k =>
        x.kind === 'plan'
          ? (q.b?.[k] || 0) - (q.a?.[k] || 0)
          : {
              push: { line: 1, ment: 1 },
              press: { press: 1, tempo: 1 },
              calm: { tempo: -1, direct: -1 },
              deep: { line: -1, ment: -1, width: -1 },
              long: { direct: 1, ment: 1 }
            }[q.k]?.[k] || 0,
      late = min > 65,
      s = q.d;
    if (D('ment') > 0 && s < 0) up('chase', late ? 2.5 : 1.5, 'we were behind');
    if (D('ment') > 0 && s > 0 && late) no('greedy', 2, 'we were in front, with not long left');
    if (D('ment') < 0 && s > 0)
      up('protect', late ? 2.5 : 1, late ? 'we had something to protect and not long to protect it' : 'we were in front');
    if (D('ment') < 0 && s < 0) no('timid', 2.5, 'we were losing');
    if (D('wst') > 0 && s > 0) up('protect', late ? 1.5 : 0.5, 'we had something to waste time over');
    if (D('off') > 0 && q.pace > 4) no('pace', 1.5, 'one of them only has to time it right once');
    if (D('press') + D('cps') > 0 && q.legs < 68) no('nolegs', 2, `they hadn't the legs for it`);
    if (D('press') + D('cps') > 0 && q.legs >= 78) up('fresh', 1.5, 'they had the legs for it');
    if (D('line') > 0 && q.pace > 4) no('pace', 2, `their front men are quicker than our back ones`);
    if (D('line') < 0 && q.pace > 4) up('pace-', 1.5, `their front men are quicker than our back ones`);
    if (q.a && q.a.sh !== q.b.sh) {
      if (q.coh < 40) no('new', 2, `they've hardly practised that shape`);
      else if (q.coh > 65) up('known', 1, 'they know that shape');
    }
    if (q.men && q.men[0] < q.men[1] && D('ment') < 0) up('ten', 2, 'we were a man short');
    if (x.kind === 'shout' && q.pow < 0.8)
      no('voice', 1.5, q.pow < 0.5 ? "they'd stopped listening to you by then" : "they'd heard you a few times already");
  } else if (x.kind === 'talk') {
    const s = q.d,
      w = s > 0 ? 'in front' : s < 0 ? 'behind' : 'level',
      ok = q.fit;
    if (q.k === 'joke') up('talk', 1, 'a joke is always a gamble');
    else if (ok)
      up('talk', 2.6, `${{ calm: 'calm', fire: 'shouting', praise: 'a bit of praise' }[q.k]} is about right when you're ${w}`);
    else
      no(
        'talk',
        2,
        `${{ calm: 'calm', fire: 'shouting at them', praise: 'praising them', joke: 'a joke' }[q.k]} isn't what most people try when they're ${w}`
      );
  } else if (x.kind === 'xi') {
    const av = l => (l.length ? sum(l) / l.length : 0),
      dl = av(q.li || []) - av(q.lo || []),
      df = av(q.fi || []) - av(q.fo || []);
    if (q.inn?.length) {
      if (dl > 1.5) up('better', 2, 'on paper your lot are better');
      if (dl < -1.5) no('worse', 1 + Math.min(2, -dl * 0.3), 'on paper his are better');
      if (df > 7) up('fresher', 2, 'yours had more sleep in their legs');
      if (df < -7) no('tired', 2, 'yours were the tired ones');
    }
    if (q.oop?.length)
      no(
        'oop',
        2 + q.oop.length * 0.5,
        `${list(q.oop.slice(0, 3).map(n))} ${q.oop.length > 1 ? "weren't" : "wasn't"} in ${q.oop.length > 1 ? 'their' : 'his'} own position`
      );
  } else if (x.kind === 'shape') {
    if (q.coh > 65) up('known', 2, 'they know it backwards');
    else if (q.coh < 40) no('new', 2.5, "they'd hardly practised it");
    else up('known', 0.5, "they've got the hang of it, more or less");
  } else if (x.kind === 'rest') {
    up('fresher', 2.5, 'the ones you left out were running on fumes');
    if (sum(q.lo || []) - sum(q.li || []) > 6 * (q.inn?.length || 1))
      no('worse', 2.5, `there's a long way down from them to who came in`);
    else no('worse', 0.8, 'on paper they were better, tired or not');
    if (q.oop?.length) no('oop', 2, `${list(q.oop.slice(0, 2).map(n))} had to play somewhere else`);
  } else if (x.kind === 'role') {
    const R = [...(q.ro || [])].sort((a, b) => b[3] - a[3]),
      h = R[0],
      l = R.at(-1),
      nm = r => ROLES[r].n.toLowerCase();
    if (h && h[3] > 2.5) up('suits', 2, `${n(h[0])} is made for it`);
    else if (h && h[3] > 0.5) up('suits', 1, `${n(h[0])} can do that job`);
    if (l && l[3] < -3) no('unsuited', 2.5, `${n(l[0])} is no ${nm(l[1])}`);
    const g = [...(q.ro || []).map(r => [r[0], r[2]]), ...(q.ins || []).map(r => [r[0], r[3]])].sort((a, b) => a[1] - b[1])[0];
    if (g && g[1] < 50) no('new', 1.5, `${n(g[0])} had hardly practised it`);
    else if (g && g[1] > 78) up('known', 1, 'they knew what they were doing');
  } else if (x.kind === 'train') {
    if (q.lift > 0.004) up('known', 2, 'they know the plan better than they would have');
    if (q.lift < -0.004) no('new', 2, 'they know the plan less well than they would have');
    if (q.sa > 0.07 || q.sd > 0.07) up('sets', 1.8, 'the corners are better for it');
    if (q.sa < -0.06) no('sets', 1.2, 'nobody has looked at a corner for weeks');
    if (q.eng > 0.016) up('lungs', 1.8, 'they last longer');
    if (q.eng < -0.014) no('lungs', 1.2, "they don't last as long");
    if (q.fit > 3) up('fresh', 1.5, 'they came into it fresher');
    if (q.fit < -3) no('tired', 1.5, 'they came into it tired');
  } else if (x.kind === 'tac') {
    if (q.known != null) q.known < 45 ? no('new', 2, 'they hardly knew it') : q.known > 74 && up('known', 1.5, 'they knew it');
    const m = q.b?.ment || 0,
      f = st?.fav ?? 0.5;
    if (m > 0 && f < 0.35) no('greedy', 1.5, 'they were better than us and you went for them anyway');
    if (m > 0 && f > 0.6) up('chase', 1.5, 'we were the better side and you played like it');
    if (m < 0 && f < 0.35) up('protect', 1.5, 'they were better than us and you knew it');
    if (m < 0 && f > 0.6) no('timid', 1.5, 'we were the better side and you hid it');
  }
  return [a.sort((p, r) => r[1] - p[1]), b.sort((p, r) => r[1] - p[1])];
}
const GRADE = {
  good: ['the right idea', 'sound', 'what I would have done', 'hard to argue with'],
  fair: ['a reasonable gamble', 'fair enough', 'worth a go'],
  even: ['a toss-up', 'neither here nor there'],
  odd: ['hard to explain', 'brave, which is a word I use carefully', 'a strange one']
};
const subject = (x, st) => {
  const q = x.x || {};
  return x.kind === 'sub'
    ? `Bringing ${last(q.i)} on was`
    : x.kind === 'shout'
      ? `Shouting ${x.what} was`
      : x.kind === 'talk'
        ? 'The talk was'
        : x.kind === 'xi'
          ? 'Your team instead of Pat’s was'
          : x.kind === 'shape'
            ? `Going with ${SHAPES[q.b].n} was`
            : x.kind === 'rest'
              ? 'Resting people was'
              : x.kind === 'role'
                ? 'Giving out those jobs was'
                : x.kind === 'train'
                  ? 'Your training was'
                  : x.kind === 'tac'
                    ? 'Your plan was'
                    : 'That was';
};
/* what it was worth, and how sure he is */
export function worth(x) {
  return (worth.last = worth_(x));
}
function worth_(x) {
  const lo = x.d - 1.96 * x.se,
    hi = x.d + 1.96 * x.se;
  return x.none
    ? fresh([
        `I played it ${x.n} times each way and there's nothing in it.`,
        `No difference. I looked hard, because I could tell you wanted one.`,
        `${x.n} matches with, ${x.n} without. You could swap the piles and I wouldn't notice.`
      ])
    : !x.maybe
      ? fresh([
          `I can't split them. It's somewhere between ${sg(lo)} and ${sg(hi)} of a point, which isn't an answer, it's a range.`,
          `After ${x.n} goes each way I still can't tell. Anywhere from ${sg(lo)} to ${sg(hi)}.`,
          `Too close to call: ${sg(lo)} to ${sg(hi)} of a point.`
        ])
      : !x.sure
        ? x.d > 0
          ? fresh([
              `It probably helped. I'm ${pc(x.p)} sure, and that isn't sure.`,
              `Leaning towards yes: ${pc(x.wa)} to win without it, ${pc(x.wb)} with it, and I'm ${pc(x.p)} sure they're different.`
            ])
          : fresh([
              `It probably hurt. ${pc(1 - x.p)} sure.`,
              `Leaning towards no: ${pc(x.wa)} to win without it, ${pc(x.wb)} with it, and I'm ${pc(1 - x.p)} sure they're different.`
            ])
        : x.d > 0
          ? fresh([
              `It took us from ${pc(x.wa)} to ${pc(x.wb)} to win. That's real.`,
              `${pc(x.wa)} to win without it, ${pc(x.wb)} with it. I checked it for loose wires.`
            ])
          : fresh([
              `It took us from ${pc(x.wa)} to ${pc(x.wb)} to win.`,
              `${pc(x.wb)} to win with it. ${pc(x.wa)} if you'd kept your hands in your pockets.`
            ]);
}
/* and then what happened. [good, bad, words] */
function after(x, st) {
  const gs = st.gs,
    me = st.me,
    q = x.x || {},
    rs = st.f?.rs || [];
  if (x.kind === 'sub') {
    const r = rs.find(r => r.i === q.i);
    if (!r) return [0, 0, ''];
    const g = r.a[ST.goal],
      as = Math.round(r.a[ST.asst]);
    if (st.dec && st.dec.i === q.i && st.dec.s === me) return [2, 0, 'scored the winner'];
    if (g) return [2, 0, g > 1 ? `scored ${num(g)}` : 'scored'];
    if (as) return [1, 0, 'made one'];
    if (r.a[ST.red]) return [0, 2, 'was sent off'];
    if (r.m >= 15 && r.r >= 7.2) return [1, 0, 'was very good'];
    if (r.m >= 15 && r.r <= 5.8) return [0, 1, 'was poor'];
    return [0, 0, ''];
  }
  if (['xi', 'shape', 'tac', 'train', 'role', 'rest'].includes(x.kind)) {
    const inn = (q.inn || []).map(i => rs.find(r => r.i === i)).filter(Boolean),
      g = inn.find(r => r.a[ST.goal]),
      w = inn.find(r => r.m > 45 && r.r <= 5.7);
    if (g) return [1, 0, `${last(g.i)} scored`];
    if (w) return [0, 1, `${last(w.i)} had a bad one`];
    return st.res === 'W' ? [1, 0, 'we won'] : st.res === 'L' ? [0, 1, 'we lost'] : [0, 0, ''];
  }
  /* a shout is good for ten minutes. A plan and a talk are given a quarter of an hour, and then it's football again */
  const span = x.kind === 'shout' ? 600 : 900,
    l = gs.filter(g => g.t > x.t && g.t <= x.t + span),
    f = l.filter(g => g.s === me).length,
    c = l.length - f;
  if (!l.length) return [0, 0, ''];
  const g0 = l[0],
    m = Math.max(1, Math.round((g0.t - x.t) / 60)),
    ago = m === 1 ? 'a minute later' : `${num(m)} minutes later`;
  return f > c ? [1, 0, `we scored ${ago}`] : c > f ? [0, 1, `they scored ${ago}`] : [0, 0, 'they scored one and so did we'];
}
/* all four columns, in his own words */
/* “Smith was booked and Smith was tired” is how a computer talks. He's trying not to */
const both = l => {
  if (l.length < 2) return l[0];
  const m = l[0].match(/^(.+?) (was|had|is) /);
  return `${l[0]} and ${m && l[1].startsWith(m[1] + ' ') ? l[1].slice(m[1].length + 1) : l[1]}`;
};
export function judge(x, st) {
  const [a, b] = why(x, st),
    s = sum(a.map(z => z[1])) - sum(b.map(z => z[1])),
    q = s >= 2.5 ? 'good' : s >= 1 ? 'fair' : s > -1 ? 'even' : 'odd',
    [g, w, did] = after(x, st),
    p = a[0]?.[2],
    /* the same man twice in a sentence is “he” the second time */
    c =
      b[0] && p && b[0][2].split(' ')[0] === p.split(' ')[0] && x.kind === 'sub'
        ? b[0][2].replace(/^.+? (was|had|is) /, 'he $1 ')
        : b[0]?.[2],
    /* the reason that goes with the verdict first, and then the one that doesn't */
    because =
      q === 'odd'
        ? c
          ? Cap(c) + (p ? `, although ${p}.` : '.')
          : ''
        : p
          ? Cap(both(a.slice(0, 2).map(z => z[2]))) + (c ? `, but ${c}.` : '.')
          : c
            ? Cap(c) + '.'
            : '',
    said = [`${subject(x, st)} ${fresh(GRADE[q])}. ${because}`.trim(), worth(x)],
    him = x.kind === 'sub' ? last(x.x.i) : '',
    good = (x.sure || x.maybe) && !x.none && x.d > 0,
    bad = (x.sure || x.maybe) && !x.none && x.d < 0,
    d = him ? `${him} ${did}` : did;
  if (g && !good && !bad)
    said.push(
      him && g > 1
        ? fresh([`But ${d}. Enjoy it.`, `None of which matters to ${him}, who ${did}. Let him have it.`])
        : fresh([`${Cap(d)}. I wouldn't build a statue on it.`, `And ${d}. Things happen after other things.`])
    );
  else if (g && bad)
    said.push(
      fresh([
        `And ${d}, so you got away with it.`,
        `Then ${d}. The wrong call, and it came off. Please don't learn anything from it.`
      ])
    );
  else if (w && good)
    said.push(
      fresh([
        `Then ${d}. It was still the right call. That's most of my job, saying that.`,
        `And ${d}. Right idea, wrong ending.`
      ])
    );
  else if (w && bad) said.push(fresh([`And ${d}, which is at least tidy.`, `Then ${d}. I'd rather have been wrong.`]));
  else if (w)
    said.push(fresh([`${Cap(d)}, but I don't think that's why.`, `And ${d}. I looked for the join and I couldn't find one.`]));
  else if (g && good)
    said.push(
      fresh([
        `And ${d}. Right, and it worked. I've put a star on it, in pencil.`,
        `${Cap(d)}, too. Some days it's a lovely game.`
      ])
    );
  return {
    q,
    /* the same thing in pieces: what there was to go on, for it and against it, and what came next */
    pro: a.slice(0, 3).map(z => z[2]),
    con: b.slice(0, 3).map(z => z[2]),
    num: worth.last,
    why: [...b.map(z => '-' + z[0]), ...a.map(z => '+' + z[0])].slice(0, 3),
    out: did,
    said: said.filter(Boolean).join(' ')
  };
}

/* the words without the book, for a friendly */
export const words = (r, st) =>
  [...r.pre.map(x => ({ ...x, kind: x.k, t: 0 })), ...r.out].map(x => ({ ...x, said: judge(x, st) }));
// ---------- writing it down
const RES = { W: 3, D: 1, L: 0 };
export function enter(r, st) {
  const G = S.G,
    B = book(),
    y = page(),
    v = st.v,
    me = st.me,
    M = v.M,
    cup = v.dec,
    all = [...r.pre.map(x => ({ ...x, kind: x.k, t: 0 })), ...r.out],
    k0 = r.line[0] || [0, 0.4, 0.25, 1.4],
    /* a cup tie: three for going through on the night, one and a half for getting to penalties */
    got = cup ? (M.g[me] > M.g[1 - me] ? 3 : M.g[me] < M.g[1 - me] ? 0 : 1.5) : RES[st.res],
    base = r.pre.length ? r.pre[0].pa : k0[3],
    exp = r.pre.length ? r.pre.at(-1).pb : k0[3],
    q = cup ? 1.5 : 1;
  y.m++;
  y.base += base;
  y.exp += exp;
  y.pre += exp - base;
  y.inn += sum(r.out.map(x => x.d));
  y.pts += got;
  y.vx += Math.max(0, 9 * k0[1] + q * q * k0[2] - k0[3] * k0[3]);
  for (const x of all) {
    put((y.k[x.kind] ||= tot()), x);
    const j = x.said || (x.said = judge(x, st));
    const e = {
      d: st.day,
      o: st.op.id,
      k: x.kind,
      w: x.what,
      t: x.kind in PRE ? 'Before kick-off' : `${st.min(x)}'`,
      e: +x.d.toFixed(3),
      s: +x.se.toFixed(3),
      q: j.q,
      y: j.why,
      r: st.res,
      sure: x.sure ? 1 : x.none ? 2 : 0,
      said: j.said,
      x: slim(x)
    };
    B.d.unshift(e);
    if (x.sure) {
      const l = x.d > 0 ? B.best : B.worst,
        /* marked down for the wobble, so the luckiest sum doesn't win */
        v_ = e => Math.abs(e.e) - e.s;
      l.push(e);
      l.sort((a, b) => v_(b) - v_(a));
      l.length = Math.min(5, l.length);
    }
  }
  /* he keeps the numbers for two hundred of them and the sentences for the last thirty */
  B.d.length = Math.min(200, B.d.length);
  for (let k = 30; k < B.d.length; k++) if (!B.best.includes(B.d[k]) && !B.worst.includes(B.d[k])) delete B.d[k].said;
  match(r, st, got, exp);
  sits(y, r, st, got);
  return all;
}
const PRE = { xi: 1, shape: 1, role: 1, tac: 1, train: 1, rest: 1 };
const slim = x =>
  x.kind === 'sub'
    ? { o: x.x.o, i: x.x.i, l: x.x.legs }
    : x.kind === 'shout' || x.kind === 'talk'
      ? { k: x.x.k, d: x.x.d }
      : x.kind === 'shape'
        ? { b: x.x.b }
        : x.kind === 'plan'
          ? { d: x.x.d }
          : undefined;
/* the match, small enough to keep a hundred and thirty of */
function match(r, st, got, exp) {
  const v = st.v,
    me = st.me,
    B = book(),
    ht = [0, 0];
  for (const g of st.gs) if (g.half === 1) ht[g.s === me ? 0 : 1]++;
  B.m.push({
    d: st.day,
    id: v.id,
    c: S.G.me,
    o: st.op.id,
    h: me ? 0 : 1,
    g: [v.M.g[me], v.M.g[1 - me]],
    x: [0, 1].map(k => +v.M.ts[(k ? 1 - me : me) * 13 + 2].toFixed(2)),
    p: got,
    e: +exp.toFixed(2),
    r: st.res,
    ht,
    sh: st.sh0,
    os: v.foe?.t?.sh ?? v.T[1 - me].sh,
    lg: +lung(M_(v), me).toFixed(0),
    /* what anybody in the ground could see: the plan, and which way we went */
    t: KEYS.map(k => v.T0[k] || 0),
    lr: [9, 10, 11].map(
      q => +(v.M.ts[me * 13 + q] / Math.max(1, v.M.ts[me * 13 + 9] + v.M.ts[me * 13 + 10] + v.M.ts[me * 13 + 11])).toFixed(2)
    ),
    xi: v.start[me].slice(),
    subs: Object.keys(v.who)
      .map(Number)
      .filter(i => v.who[i].s === me && v.who[i].on > 0)
      .map(i => [i, v.who[i].on]),
    gs: st.gs.map(g => [g.m, g.s === me ? 1 : 0, g.i, g.as, g.on > 0 ? 1 : 0, g.set]),
    k: r.out.map(x => [
      Math.round(x.t / 60),
      x.kind,
      x.kind === 'shout' || x.kind === 'talk' ? x.x.k : x.kind === 'plan' ? dirs(x.x) : '',
      +x.d.toFixed(3),
      +x.se.toFixed(3)
    ]),
    n: st.rest ?? 9,
    ch: st.changed ?? 0,
    rd: (v.log || []).filter(l => l.k === 'red').length
  });
  while (B.m.length > 130) B.m.shift();
  /* and he writes his up as well */
  if (v.id !== 'FRI') hook.noted?.(v, got, exp);
}
const M_ = v => v.M,
  lung = (M, me) => sum([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(j => M.fit[me * 11 + j])) / 10;
const dirs = q => {
  const D = k => (q.b?.[k] || 0) - (q.a?.[k] || 0);
  return (D('line') < 0 || D('ment') < 0 ? 'back' : '') + (D('line') > 0 || D('ment') > 0 ? 'on' : '');
};
/* from the same position, did you do better or worse than the laptops would have? */
function sits(y, r, st, got) {
  const h = r.line.find(p => p[0] >= 2700);
  const add = (k, p) => {
    if (!p) return;
    const s = (y.sit[k] ||= { n: 0, p: 0, e: 0, v: 0 });
    s.n++;
    s.p += got;
    s.e += p[3];
    s.v += Math.max(0, 9 * p[1] + p[2] - p[3] * p[3]);
  };
  const v = st.v,
    me = st.me,
    ht = [0, 0];
  for (const g of st.gs) if (g.half === 1) ht[g.s === me ? 0 : 1]++;
  add(ht[0] > ht[1] ? 'htup' : ht[0] < ht[1] ? 'htdown' : 'htlev', h);
  add(me ? 'away' : 'home', r.line[0]);
  if (st.fav > 0.6) add('fav', r.line[0]);
  if (st.fav < 0.38) add('dog', r.line[0]);
  if (st.gs.length)
    add(
      st.gs[0].s === me ? 'first' : 'second',
      r.line.find(p => p[0] >= st.gs[0].t)
    );
  void v;
}
export const SIT = {
  home: 'At home',
  away: 'Away',
  fav: 'When we should win',
  dog: "When we shouldn't",
  first: 'After scoring first',
  second: 'After going behind first',
  htup: 'In front at half-time',
  htlev: 'Level at half-time',
  htdown: 'Behind at half-time'
};

// ---------- signings, kept on a page of their own. They're in Pat's team as well as yours, so they can't be added to the rest
export const signed = () => {
  const G = S.G,
    P = G.P;
  return Object.keys(G.mem)
    .map(Number)
    .filter(i => (G.mem[i] || []).some(m => m[0] === 'signed' && m[2] === G.me))
    .map(i => {
      const m = G.mem[i].filter(m => m[0] === 'signed' && m[2] === G.me).at(-1),
        s = book().s[i] || {};
      return {
        i,
        d: m[1],
        fee: m[3] || 0,
        here: P.club[i] === G.me && !(P.flag[i] & F.GONE),
        st: s.st || 0,
        n: s.n || 0,
        w: s.w || 0,
        v: s.v || 0
      };
    })
    .sort((a, b) => b.d - a.d);
};
export function sign(i, x) {
  const s = (book().s[i] ||= { st: 0, n: 0, w: 0, v: 0 });
  s.n++;
  s.w += x.d;
  s.v += x.se * x.se;
}
export const started = xi => {
  const G = S.G,
    B = book();
  for (const i of xi)
    if (i >= 0 && (G.mem[i] || []).some(m => m[0] === 'signed' && m[2] === G.me)) (B.s[i] ||= { st: 0, n: 0, w: 0, v: 0 }).st++;
};
/* what a man's been worth over whoever would have played instead: the average of the ones he's played again, times the starts */
export const value = s => (s.n ? { d: (s.w / s.n) * s.st, a: s.w / s.n, se: (Math.sqrt(s.v) / s.n) * s.st } : null);

// ---------- the same mistake twice
const HABITS = {
  'plan-greedy': 'Opening up when we were already in front',
  'plan-timid': 'Going cautious when we were losing',
  'plan-nolegs': "Pressing when they'd no legs left",
  'plan-pace': 'Pushing up against quicker men',
  'plan-new': "Switching to a shape they don't know",
  'plan-protect': 'Sitting on a lead',
  'plan-chase': 'Throwing men forward when behind',
  'shout-greedy': 'Shouting them forward when we were in front',
  'shout-timid': 'Shouting them back when we were losing',
  'shout-nolegs': "Shouting for a press they'd no legs for",
  'shout-pace': 'Shouting them up the pitch against quicker men',
  'shout-voice': 'Shouting once too often',
  'shout-protect': 'Shouting them back to protect a lead',
  'shout-chase': 'Shouting them forward when behind',
  'sub-oop': 'Putting a man on in the wrong position',
  'sub-worse': 'Taking off the better man when he still had legs',
  'sub-early': 'Changing a man before half-time',
  'sub-star': "Taking off somebody who's playing well",
  'sub-legs': "Changing a man who's run out of legs",
  'sub-booked': "Changing a man who's been booked",
  'sub-form': "Changing a man who's having a bad one",
  'xi-oop': 'Starting men out of position',
  'xi-tired': 'Starting tired men',
  'xi-worse': 'Leaving out better men than the ones you pick',
  'xi-fresher': 'Picking fresh legs',
  'xi-better': 'Picking better men than Pat does',
  'shape-new': "Starting in a shape they haven't practised",
  'talk-talk': 'Team talks'
};
/* things you keep doing, with what they've been worth. Only the ones there's enough of to say anything about */
export function habits(good) {
  const g = {};
  for (const e of book().d) {
    if (S.G.day - e.d > 400) continue;
    const c = e.y?.[0];
    if (!c) continue;
    const k = `${e.k}-${c.slice(1)}`,
      t = (g[k] ||= { k, n: 0, d: 0, v: 0 });
    t.n++;
    t.d += e.e;
    t.v += e.s * e.s;
  }
  return Object.values(g)
    .filter(t => t.n >= 3 && HABITS[t.k] && (good ? t.d > 0 : t.d < 0) && Math.abs(t.d) > 1.3 * Math.sqrt(t.v))
    .sort((a, b) => (good ? b.d - a.d : a.d - b.d))
    .map(t => ({ ...t, l: HABITS[t.k] }));
}

// ---------- things he's noticed. All of it is counted out of the book, and none of it is proof
const CAUTION = [
  "That isn't proof of anything. It's just sitting there, looking like it.",
  'It could be chance. Most things are.',
  "I'm not saying one causes the other. I'm saying I've drawn a circle round it.",
  "It might mean nothing. I've been told I say that too often."
];
export function notice() {
  const G = S.G,
    P = G.P,
    B = book(),
    o = [],
    ms = B.m.filter(m => m.c === G.me && G.day - m.d < 330),
    add = (k, w, t, c) => o.push({ k, w, t, c });
  if (ms.length < 4) return o;
  const wdl = l => {
      const w = l.filter(m => m.r === 'W').length,
        d = l.filter(m => m.r === 'D').length;
      return `won ${num(w)}, drawn ${num(d)}, lost ${num(l.length - w - d)}`;
    },
    /* points against what was expected, per match, and how many wobbles from nothing that is */
    /* two piles of matches: how many wobbles apart are they? */
    apart = (a, b) => (over(a)[0] - over(b)[0]) / (1.25 * Math.sqrt(1 / a.length + 1 / b.length)),
    over = l => {
      const d = sum(l.map(m => m.p - m.e)) / l.length;
      return [d, d / (1.25 / Math.sqrt(l.length))];
    };
  /* goals late on, and what had just been said */
  const ga = ms.flatMap(m => m.gs.filter(g => !g[1]).map(g => ({ g, m }))),
    lateA = ga.filter(x => x.g[0] > 75);
  if (lateA.length >= 4 && lateA.length / ga.length > 0.3) {
    const back = lateA.filter(({ g, m }) =>
      m.k.some(k => k[0] < g[0] && ((k[1] === 'shout' && k[2] === 'deep') || (k[1] === 'plan' && /back/.test(k[2]))))
    );
    add(
      'late',
      lateA.length / ga.length + back.length * 0.12,
      `We've conceded ${num(lateA.length)} goals in the last quarter of an hour, out of ${num(ga.length)}.${back.length >= 2 ? ` ${Cap(num(back.length))} came after you'd told them to sit deeper. You mostly say that when we're under it already, so I'd be careful which way round you read it.` : ''}`,
      !back.length
    );
  }
  const gf = ms.flatMap(m => m.gs.filter(g => g[1]).map(g => ({ g, m }))),
    lateF = gf.filter(x => x.g[0] > 75);
  if (lateF.length >= 5 && lateF.length / gf.length > 0.34)
    add(
      'lateF',
      0.4 + lateF.length / gf.length,
      `${Cap(num(lateF.length))} of our ${num(gf.length)} goals have come after the seventy-fifth minute. Don't let anybody leave early.`
    );
  /* pairs who play next to each other */
  const pairs = {};
  for (const m of ms) {
    const sl = SHAPES[m.sh]?.s;
    if (!sl) continue;
    for (const grp of [[4, 5], [2], [9]]) {
      const l = m.xi.filter((i, k) => i >= 0 && grp.includes(sl[k].p));
      for (let a = 0; a < l.length; a++)
        for (let b = a + 1; b < l.length; b++) {
          const k = [l[a], l[b]].sort((x, y) => x - y).join();
          (pairs[k] ||= { a: l[a], b: l[b], g: grp[0], w: [] }).w.push(m);
        }
    }
  }
  for (const k in pairs) {
    const p = pairs[k],
      wo = ms.filter(m => !p.w.includes(m) && (m.xi.includes(p.a) || m.xi.includes(p.b)));
    if (p.w.length < 5 || wo.length < 3 || P.club[p.a] !== G.me || P.club[p.b] !== G.me) continue;
    const [a, za] = over(p.w),
      [b, zb] = over(wo),
      z = (a - b) / (1.25 * Math.sqrt(1 / p.w.length + 1 / wo.length));
    void za;
    void zb;
    if (Math.abs(z) < 1.35) continue;
    const w = p.g === 2 ? 'at the back' : p.g === 9 ? 'up front' : 'in midfield';
    add(
      'pair' + k,
      0.35 + Math.abs(z) * 0.2,
      z > 0
        ? `${last(p.a)} and ${last(p.b)} together ${w}: ${num(p.w.length)} matches, ${wdl(p.w)}. You've split them up ${times(wo.length)}, and it's ${wdl(wo)}.`
        : `${last(p.a)} and ${last(p.b)} have started together ${w} ${times(p.w.length)}, and it's ${wdl(p.w)}. With only one of them it's ${wdl(wo)}.`,
      1
    );
  }
  /* money */
  const sp = signed().filter(s => s.here && s.fee > 0 && G.day - s.d > 45),
    fee = sum(sp.map(s => s.fee)),
    big = [...sp].sort((a, b) => b.fee - a.fee);
  if (sp.length) {
    const st = sum(sp.map(s => s.st)),
      could = sum(sp.map(s => ms.filter(m => m.d > s.d).length));
    if (could >= 6 && st / could < 0.34)
      add(
        'money',
        0.9 - st / could,
        sp.length > 1
          ? `You've spent ${money(fee)} on ${num(sp.length)} players who've started ${num(st)} ${st === 1 ? 'match' : 'matches'} between them. Frank has gone very quiet.`
          : `${last(big[0].i)} cost ${money(big[0].fee)} and has started ${num(st)} ${st === 1 ? 'match' : 'matches'}. Frank has gone very quiet.`
      );
  }
  for (const s of signed()) {
    const v = value(s);
    if (!v || s.n < 4) continue;
    if (v.a > 0.03 && v.d > 1.2 * v.se)
      add(
        'sign' + s.i,
        0.4 + v.a * 3,
        `${last(s.i)} has been worth about ${sg(v.a)} of a point every time he's started, over whoever would have played instead. ${s.fee ? `He cost ${money(s.fee)}. I haven't told him.` : 'He cost nothing.'}`
      );
    if (v.a < -0.02 && v.d < -1.2 * v.se)
      add(
        'sign' + s.i,
        0.5 - v.a * 3,
        `I've replayed ${num(s.n)} of ${last(s.i)}'s matches with somebody else in his shirt, and we do a bit better. About ${sg(-v.a)} of a point. Don't tell Frank.`
      );
  }
  /* off the bench */
  const im = {};
  for (const m of ms)
    for (const [i, on] of m.subs) ((im[i] ||= { n: 0, m: 0, g: 0, a: 0 }).n++, (im[i].m += Math.max(1, 92 - on)));
  for (const { g } of gf) {
    if (g[4] && im[g[2]]) im[g[2]].g++;
    if (g[3] >= 0 && im[g[3]] && !0) im[g[3]].a++;
  }
  for (const i in im) {
    const x = im[i];
    if (x.g >= 3 && P.club[i] === G.me)
      add(
        'bench' + i,
        0.45 + x.g * 0.06,
        `${last(+i)} has scored ${num(x.g)} in ${x.m} minutes off the bench. He'd like me to say he's available before then as well.`
      );
  }
  /* your voice */
  const sh = {};
  for (const m of ms) for (const k of m.k) if (k[1] === 'shout') (sh[k[2]] ||= []).push(k);
  for (const k in sh) {
    const l = sh[k],
      d = sum(l.map(x => x[3])),
      se = Math.sqrt(sum(l.map(x => x[4] * x[4]))),
      w = {
        push: '“Push up!”',
        press: '“Get after them!”',
        calm: '“Calm down!”',
        deep: '“Drop off!”',
        long: '“Get it forward!”',
        heart: '“Come on!”'
      }[k];
    if (l.length < 5) continue;
    if (Math.abs(d) > 1.4 * se)
      add(
        'shout' + k,
        0.45 + Math.abs(d),
        `You've shouted ${w} ${times(l.length)}. Added up, it's been worth ${sg(d)} of a point. ${d > 0 ? 'I thought it was just noise. I was wrong.' : 'The players say they can hear you fine.'}`
      );
    else if (l.length >= 8)
      add(
        'shout' + k,
        0.3,
        `You've shouted ${w} ${times(l.length)}. Added up, it's worth ${sg(d)} of a point, which is inside the wobble. It's good for the lungs.`
      );
  }
  /* substitutions, early and late */
  const su = ms.flatMap(m => m.k.filter(k => k[1] === 'sub')),
    e1 = su.filter(k => k[0] <= 65),
    e2 = su.filter(k => k[0] >= 80);
  if (e1.length >= 5 && e2.length >= 4) {
    const av = l => sum(l.map(k => k[3])) / l.length;
    if (av(e1) - av(e2) > 0.02)
      add(
        'subt',
        0.4,
        `Your changes before the sixty-fifth minute are worth ${sg(av(e1))} of a point each. After the eightieth it's ${sg(av(e2))}. By then you're mostly just introducing people.`
      );
  }
  /* shapes */
  const by = {};
  for (const m of ms) (by[m.sh] ||= []).push(m);
  const ks = Object.keys(by).filter(k => by[k].length >= 4);
  if (ks.length > 1) {
    const s = ks.map(k => [k, ...over(by[k])]).sort((a, b) => b[1] - a[1]),
      a = s[0],
      z = s.at(-1);
    if (a[1] - z[1] > 0.45 && apart(by[a[0]], by[z[0]]) > 1.2)
      add(
        'shape',
        0.4 + (a[1] - z[1]) * 0.3,
        `In a ${SHAPES[a[0]].n} we've done ${sg(a[1])} points a match better than I expected. In a ${SHAPES[z[0]].n} it's ${sg(z[1])}. ${by[a[0]].length} matches against ${by[z[0]].length}.`,
        1
      );
  }
  /* no time to breathe */
  const tight = ms.filter(m => m.n <= 4),
    same = tight.filter(m => m.ch <= 2),
    rot = tight.filter(m => m.ch >= 4);
  if (same.length >= 3 && rot.length >= 3) {
    const [a] = over(rot),
      [b] = over(same);
    if (Math.abs(a - b) > 0.5 && Math.abs(apart(rot, same)) > 1.2)
      add(
        'rot',
        0.45,
        `Two matches in a week: when you've changed four or more it's ${wdl(rot)}. When you've left it alone it's ${wdl(same)}.`,
        1
      );
  }
  /* going behind */
  const beh = ms.filter(m => m.gs.length && !m.gs[0][1]),
    fst = ms.filter(m => m.gs.length && m.gs[0][1]);
  if (beh.length >= 5) {
    const p = sum(beh.map(m => m.p));
    if (p / beh.length < 0.35)
      add(
        'behind',
        0.5,
        `We've gone behind first ${times(beh.length)} and got ${p ? `${num(Math.round(p))} point${Math.round(p) === 1 ? '' : 's'}` : 'nothing'} back. When we score first it's ${wdl(fst)}.`
      );
    else if (p / beh.length > 1.3)
      add(
        'behind',
        0.55,
        `We've gone behind first ${times(beh.length)} and still taken ${num(Math.round(p))} points. It's not a plan, but it's something.`
      );
  }
  /* home and away */
  const hm = ms.filter(m => m.h),
    aw = ms.filter(m => !m.h);
  if (hm.length >= 5 && aw.length >= 5) {
    const [a] = over(hm),
      [b] = over(aw);
    if (a - b > 0.6 && apart(hm, aw) > 1.3)
      add(
        'ha',
        0.45 + (a - b) * 0.15,
        `At home we're ${sg(a)} points a match on what I expect. Away it's ${sg(b)}. I allow for the travelling. I don't know what else it is. The bus, possibly.`,
        1
      );
    if (b - a > 0.6 && apart(aw, hm) > 1.3)
      add(
        'ha',
        0.45 + (b - a) * 0.15,
        `We're better than I expect away (${sg(b)} a match) and worse at home (${sg(a)}). Have you thought about not telling them which is which?`,
        1
      );
  }
  /* corners and free kicks */
  const sf = gf.filter(x => x.g[5]).length,
    sa = ga.filter(x => x.g[5]).length;
  if (sa >= 5 && sa / ga.length > 0.36)
    add(
      'seta',
      0.4 + sa / ga.length,
      `${Cap(num(sa))} of the ${num(ga.length)} we've let in came from set pieces. Most sides are nearer a quarter.`
    );
  if (sf >= 5 && sf / gf.length > 0.36)
    add(
      'setf',
      0.35 + sf / gf.length,
      `${Cap(num(sf))} of our ${num(gf.length)} goals are from set pieces. Pat has asked for this in writing.`
    );
  /* luck */
  const xl = sum(ms.map(m => m.g[0] - m.g[1] - (m.x[0] - m.x[1])));
  if (ms.length >= 8 && Math.abs(xl) / ms.length > 0.42)
    add(
      'luck',
      0.4 + (Math.abs(xl) / ms.length) * 0.4,
      xl > 0
        ? `Going by the chances, we should be ${Math.round(xl)} goals worse off than we are. It won't last. It never says when.`
        : `Going by the chances, we're ${Math.round(-xl)} goals worse off than we should be. It should turn. I've stopped saying when.`
    );
  for (const h of habits().slice(0, 2))
    add(
      'hab' + h.k,
      0.6 + Math.min(0.4, -h.d),
      `${h.l}: ${times(h.n)}, and ${sg(h.d)} of a point altogether. I'm only telling you because you'd want to know.`
    );
  /* a few days after a night abroad */
  const eu = ms.filter(
      m =>
        m.n <= 4 &&
        B.m.some(q => q.c === m.c && q.d === m.d - m.n && ['UCL', 'UEL', 'UECL'].includes(q.id)) &&
        !['UCL', 'UEL', 'UECL'].includes(m.id)
    ),
    ne = ms.filter(m => !eu.includes(m) && !['UCL', 'UEL', 'UECL'].includes(m.id));
  if (eu.length >= 4 && ne.length >= 4 && Math.abs(apart(eu, ne)) > 1.2)
    add(
      'euro',
      0.45 + Math.abs(apart(eu, ne)) * 0.2,
      apart(eu, ne) < 0
        ? `The match after a European one: ${num(eu.length)} of them, ${wdl(eu)}. I'd have expected ${(sum(eu.map(m => m.e)) / eu.length).toFixed(1)} points each and we've had ${(sum(eu.map(m => m.p)) / eu.length).toFixed(1)}. You changed ${(sum(eu.map(m => m.ch || 0)) / eu.length).toFixed(1)} men a time.`
        : `We're better after a night abroad: ${num(eu.length)} of them, ${wdl(eu)}. Nobody's supposed to be. I've checked the dates.`,
      1
    );
  /* the other lot's shape */
  const bySh = {};
  for (const m of ms) if (m.os != null) (bySh[m.os] ||= []).push(m);
  for (const k in bySh) {
    const l = bySh[k],
      r = ms.filter(m => m.os != null && !l.includes(m));
    if (l.length < 5 || r.length < 5) continue;
    const z = apart(l, r);
    if (Math.abs(z) < 1.4) continue;
    add(
      'os' + k,
      0.4 + Math.abs(z) * 0.2,
      `Against a ${SHAPES[k].n} we've ${wdl(l)}. Against everything else, ${wdl(r)}. ${z > 0 ? "We seem to like it. I'd not tell anybody." : "They seem to know something. There's a new one of those to look at before the next."}`,
      1
    );
  }
  /* one man carrying it */
  const own = gf.filter(x => x.g[2] >= 0),
    tot_ = {};
  for (const x of own) tot_[x.g[2]] = (tot_[x.g[2]] || 0) + 1;
  const [ti, tn] = Object.entries(tot_).sort((a, b) => b[1] - a[1])[0] || [];
  if (tn >= 6 && tn / own.length > 0.36) {
    const wo = ms.filter(m => !m.xi.includes(+ti));
    add(
      'one' + ti,
      0.4 + tn / own.length,
      `${last(+ti)} has scored ${num(tn)} of our ${num(own.length)}. ${wo.length >= 3 ? `Without him in the team it's ${wdl(wo)}.` : "We haven't found out what happens without him, and I'd like to before it matters."}`,
      1
    );
  }
  /* changing the team a lot, and running them into the ground */
  const lot = ms.filter(m => (m.ch || 0) >= 5),
    few = ms.filter(m => (m.ch || 0) <= 2);
  if (lot.length >= 5 && few.length >= 5 && apart(lot, few) < -1.3)
    add(
      'many',
      0.5 - apart(lot, few) * 0.15,
      `When you've changed five or more from the time before: ${wdl(lot)}. When you've changed two at most: ${wdl(few)}.`,
      1
    );
  const flat = ms.filter(m => m.lg != null && m.lg < 56),
    keen = ms.filter(m => m.lg != null && m.lg >= 63);
  if (flat.length >= 5 && keen.length >= 4 && apart(flat, keen) < -1.1)
    add(
      'flat',
      0.5,
      `In ${num(flat.length)} matches they've finished with nothing left, and it's ${wdl(flat)}. When there was something in the tank it's ${wdl(keen)}. That's a training question.`,
      1
    );
  return o.sort((a, b) => b.w - a.w);
}
/* now and then he writes one of them down and leaves it on your desk. Never the same one twice in a season */
export function spot() {
  const G = S.G,
    B = book();
  if ((B.lastN || -99) > G.day - 12) return null;
  const x = notice().find(n => !(B.said[n.k] > G.day - 200) && n.w > 0.45);
  if (!x) return null;
  B.said[x.k] = B.lastN = G.day;
  const T = {
    late: 'The last quarter of an hour',
    money: 'A sum about money',
    luck: 'About luck',
    shape: 'About the shape',
    rot: 'About resting people',
    behind: 'When we go behind',
    ha: 'Home and away',
    seta: 'Set pieces',
    setf: 'Set pieces',
    subt: 'When you change people',
    euro: 'After Europe',
    many: 'When you change everybody',
    flat: 'About their legs'
  };
  return {
    from: 'nish',
    t:
      T[x.k] ||
      (x.k.startsWith('os')
        ? 'Their shape'
        : x.k.startsWith('one')
          ? 'One man'
          : x.k.startsWith('pair')
            ? 'Two men'
            : x.k.startsWith('shout')
              ? 'About the shouting'
              : x.k.startsWith('hab')
                ? "You've got a habit"
                : "I've noticed something"),
    b: x.t + (x.c ? '\n\n' + CAUTION[Math.floor(hash(G.day, 3) * CAUTION.length)] : ''),
    go: 'hs'
  };
}
