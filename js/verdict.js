// The report. What you did, what you knew, what it was worth, how sure he is, and one thing to do about it. It can be read weeks later.
import { S, C, last, sum, Cap } from './core.js';
import { esc } from './ui.js';
import { SHAPES } from './squad.js';
import * as LG from './ledger.js';
import * as LV from './live.js';
import * as DR from './drill.js';

const pct = v => `${Math.round(v * 100)}%`,
  r2 = v => Math.round(v * 100) / 100;
/* the more things you look at, the easier it is to be fooled by one of them, so the bar goes up with the number of decisions */
const BAR = [1.96, 1.96, 2.24, 2.39, 2.5, 2.58, 2.64, 2.69, 2.73, 2.77, 2.81];
export const bar_ = n => BAR[Math.min(n, 10)];
/* everything the page needs, and nothing it doesn't */
export function build(r, st, fr) {
  const { v, me } = st,
    cup = v.dec,
    m = r.all.length,
    got = cup ? (st.g[0] > st.g[1] ? 3 : st.g[0] < st.g[1] ? 0 : 1.5) : { W: 3, D: 1, L: 0 }[st.res],
    pre = r.pre.length ? r.pre.at(-1).pb - r.pre[0].pa : 0,
    k0 = r.pre.length ? r.pre[0].pa : r.line[0][3],
    inn = r.out.reduce((a, x) => a + x.d, 0),
    se = Math.sqrt(r.all.reduce((a, x) => a + x.se * x.se, 0)),
    b = {
      d: st.day,
      c: S.G.me,
      o: st.op.id,
      h: me ? 0 : 1,
      g: st.g,
      res: st.res,
      cup: cup ? 1 : 0,
      fr: fr ? 1 : 0,
      n: r.n,
      w0: r2(r.line[0][1]),
      d0: r2(r.line[0][2]),
      k0,
      pre,
      inn,
      got,
      se,
      T: Math.round(v.M.t),
      line: r.line.map(p => [Math.round(p[0]), r2(p[1]), p[4] ? 1 : 0]),
      gl: st.goals.map(g => [Math.round(g.e[0]), g.s === me ? 1 : 0]),
      out: r.out.map(x => Math.round(x.t)),
      all: r.all.map(x => ({
        w: x.what,
        t: x.t ? `${LV.minute(x.t, x.half)}'` : '',
        ts: Math.round(x.t || 0),
        hf: x.half || 0,
        d: x.d,
        se: x.se,
        n: x.n,
        firm: !x.none && Math.abs(x.d) > bar_(m) * x.se ? 1 : 0,
        lean: x.maybe && !x.none ? 1 : 0,
        none: x.none ? 1 : 0,
        q: x.said.q,
        pro: x.said.pro,
        con: x.said.con,
        num: x.said.num,
        out: x.said.out,
        said: x.said.said
      }))
    };
  /* the thing nobody could have planned for */
  const l = r.line,
    sw = [];
  for (let k = 1; k < l.length; k++) {
    if (!l[k][4]) continue;
    const g = st.gs.filter(g => g.t <= l[k][0]).at(-1);
    if (g && !sw.some(x => x[1] === g)) sw.push([l[k][3] - l[k - 1][3], g]);
  }
  sw.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
  b.sw = sw
    .filter(x => Math.abs(x[0]) > 0.04)
    .slice(0, 3)
    .map(([d, g]) => [d, `${g.at}' ${last(g.i)} for ${(g.s ? st.a : st.h).s}`]);
  const cheap = (st.pics2?.sh || []).filter(q => q[7] === 'g').sort((a, b) => a[6] - b[6])[0],
    red = v.log?.find(x => x.k === 'red'),
    hurt = v.log?.find(x => x.k === 'inj' && x.s === me);
  b.odd =
    red != null
      ? `${last(red.i)}’s red card.`
      : cheap && cheap[6] < 7
        ? `${last(cheap[3])} scored from a chance worth ${(cheap[6] / 100).toFixed(2)} of a goal. It goes in about once in ${Math.round(100 / Math.max(1, cheap[6]))}.`
        : hurt
          ? `${last(hurt.i)} got hurt.`
          : b.sw[0]
            ? `${b.sw[0][1].replace(/' /, "', ")}. It moved it more than anything you did.`
            : 'Nothing. It went about how it should have, which is unusual.';
  b.rec = advice(st, b);
  return b;
}
/* one thing, and it has to be something you can do before Saturday */
function advice(st, b) {
  const G = S.G,
    P = G.P,
    d = st.pics2,
    v = st.v,
    me = st.me,
    t = v.T0,
    legs = sum([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(j => v.M.fit[me * 11 + j])) / 10,
    sl = SHAPES[t.sh].s;
  const oop = v.start[me].findIndex((i, k) => k && i >= 0 && P.p1[i] !== sl[k].p && P.p2[i] !== sl[k].p && P.p3[i] !== sl[k].p),
    got = d?.say.find(x => x[0] === 'beaten'),
    ones = d ? d.sh.filter(q => q[2] === 1 && q[8] === 'one').length : 0,
    set = st.gs.filter(g => g.s !== me && g.set).length,
    alone = d?.say.find(x => x[0] === 'alone'),
    bad = b.all.filter(x => x.q === 'odd' && x.d < 0).sort((a, z) => a.d - z.d)[0],
    hab = LG.habits()[0];
  if (ones >= 3 && (t.line > 0 || t.off > 0))
    return ['Drop the back line one notch. They ran clear three times or more.', 'toboard'];
  if (legs < 58) return ['Pick fresher legs next time, or give them an easier week. They finished this one on fumes.', 'week'];
  if (set >= 2 || (set && DR.dr().sd < 36))
    return ['Spend a week on set pieces. We’re letting them in from corners and we’ve hardly practised.', 'week'];
  if (oop > 0) return [`Find ${last(v.start[me][oop])} a place he knows. He started this one somewhere he doesn’t play.`, 'why'];
  if (got) return [`Give somebody some help. ${got[2]}`, 'toboard'];
  if (hab) return [`Stop doing this: ${hab.l.toLowerCase()}. It’s ${hab.n} times now and it’s costing you.`, 'hs'];
  if (alone) return [`Get the ball to him or get him off. ${alone[2].split('.')[0]}.`, 'toboard'];
  if (bad) return [`Next time, leave this one alone: ${bad.w.toLowerCase()}.`, 'hs'];
  if (DR.grasp() < 45) return ['Give them a week on the plan. They’re still reading it off the board.', 'week'];
  return ['Change nothing. I know that isn’t very exciting.', 'prep'];
}
const order = b => [...b.all].sort((x, y) => y.firm - x.firm || y.lean - x.lean || Math.abs(y.d) - Math.abs(x.d));
const GRADE = b => {
  const tot = b.pre + b.inn,
    good = b.all.filter(x => x.q === 'good' || x.q === 'fair').length,
    odd = b.all.filter(x => x.q === 'odd').length;
  if (!b.all.length) return ['Nothing to mark', 'Pat’s team, Pat’s shape, and your hands in your pockets.'];
  if (Math.abs(tot) > 1.96 * b.se)
    return tot > 0
      ? [
          b.res === 'L' ? 'Good, and it didn’t help' : 'Good',
          b.res === 'L' ? 'You made them better and they lost anyway. It happens a lot.' : 'You made them better today.'
        ]
      : [
          b.res === 'W' ? 'Poor, and you got away with it' : 'Poor',
          b.res === 'W' ? 'They won in spite of it. Please don’t do it again.' : 'They’d have been better off without you today.'
        ];
  return odd > good
    ? ['Hard to follow', 'Some odd ideas. I can’t prove they cost you anything.']
    : good > odd
      ? ['Sensible', 'Reasonable ideas. I can’t prove they won you anything.']
      : ['In the middle', 'Nothing you’d frame and nothing you’d burn.'];
};
const one = (x, k, live) =>
  `<details class="dec"${k ? '' : ' open'}><summary><span>${x.t ? `${x.t} ` : ''}${esc(x.w)}<br><small class="soft">${x.none ? 'Made no difference' : x.firm ? (x.d > 0 ? 'It helped' : 'It hurt') : x.lean ? (x.d > 0 ? 'Probably helped' : 'Probably hurt') : 'Can’t tell'}</small></span><b class="${x.firm ? (x.d > 0 ? 'good' : 'bad') : ''}">${LG.sg(x.d)}</b></summary><dl class="bits"><dt>What you had to go on</dt><dd>${x.pro?.length || x.con?.length ? `${x.pro.length ? `For it: ${esc(x.pro.join('; '))}.` : ''} ${x.con.length ? `Against it: ${esc(x.con.join('; '))}.` : ''}` : 'Nothing much either way.'} ${{ good: 'I’d have done it.', fair: 'Worth a go.', even: 'A toss-up.', odd: 'I wouldn’t have.' }[x.q] || ''}</dd><dt>What happened</dt><dd>${x.out ? `${esc(Cap(x.out))}. One match, so it doesn’t prove anything.` : 'Nothing you could point at.'}</dd><dt>What the laptops say</dt><dd>${esc(x.num || '')}</dd><dt>How sure</dt><dd>Between ${LG.sg(x.d - 1.96 * x.se)} and ${LG.sg(x.d + 1.96 * x.se)} of a point, from ${x.n} matches each way.</dd><dt>Worth remembering</dt><dd>${learn(x)}</dd></dl>${live && x.ts ? `<button class="chip" data-a="vnext:${x.ts}:${x.hf}">See what came next</button>` : ''}</details>`;
const learn = x => {
  const g = x.q === 'good' || x.q === 'fair';
  return x.none
    ? 'You can stop worrying about this one. It doesn’t matter which way you go.'
    : x.firm && x.d > 0
      ? g
        ? 'Do it again when it looks like this.'
        : 'It worked, and I still wouldn’t have. Do it again and we’ll both find out.'
      : x.firm
        ? g
          ? 'Good reasons, wrong answer. The reasons weren’t worth as much as you thought.'
          : 'You didn’t have much to go on, and it showed.'
        : g
          ? 'It was a fair idea. One match can’t tell you more than that.'
          : 'You were guessing. So am I, on this one.';
};
/* the page. live: it's just finished, so there's film */
export function page(b, live) {
  const tot = b.pre + b.inn,
    l = order(b),
    [gr, gw] = GRADE(b),
    row = (l, v, c = '') => `<div class="sumr ${c}"><span>${l}</span><b>${v}</b></div>`,
    good = [...b.all].filter(x => x.d > 0 && !x.none).sort((x, y) => y.firm - x.firm || y.d - x.d)[0],
    odd =
      [...b.all]
        .filter(x => x.d < 0 && !x.none && (x.firm || x.q === 'odd' || x.lean))
        .sort((x, y) => y.firm - x.firm || x.d - y.d)[0] || b.all.find(x => x.q === 'odd'),
    exp =
      b.w0 > 0.6
        ? 'We should have won'
        : b.w0 > 0.44
          ? 'We were favourites'
          : b.w0 > 0.3
            ? 'Could have gone either way'
            : b.w0 > 0.18
              ? 'They were favourites'
              : 'Nobody gave us a chance';
  const box = (t, v, s = '') => `<div class="vb"><small>${t}</small><p>${v}</p>${s ? `<p class="soft">${s}</p>` : ''}</div>`;
  return {
    top: `<div class="vbs">${box('It finished', `<b>${esc(C(b.o).s)} ${b.h ? 'at home' : 'away'}, ${b.g[0]}–${b.g[1]}</b>`)}${box('Before it started', `<b>${exp}</b>`, `${pct(b.w0)} to win, ${pct(b.d0)} to draw`)}${box('You', `<b>${gr}</b>`, gw)}${box('What you were worth', `<b>${b.all.length ? `${LG.sg(tot)} of a point` : '0'}</b>`, b.all.length ? `Give or take ${(1.96 * b.se).toFixed(2)}${Math.abs(tot) > 1.96 * b.se ? '' : ', so it might be nothing'}` : '')}${good ? box('Your best call', `<b>${good.t} ${esc(good.w)}</b>`, `${LG.sg(good.d)}${good.firm ? '' : ', and I’m not certain'}`) : ''}${odd ? box('The one I’d ask about', `<b>${odd.t} ${esc(odd.w)}</b>`, `${LG.sg(odd.d)}${odd.firm ? '' : ', and I’m not certain'}`) : ''}${box('What nobody saw coming', esc(b.odd))}${box('For next time', `<b>${esc(b.rec[0])}</b>`)}</div>`,
    left: `<p style="margin:12px 0 0">Our chance of winning, minute by minute, from ${b.n.toLocaleString('en-GB')} matches.</p><canvas id="wl" width="700" height="280" style="width:100%;margin:6px 0 8px;display:block"></canvas><div class="sums">${row("Pat's team against theirs, on an average day", b.k0.toFixed(2))}${row('Your team and your plan', LG.sg(b.pre))}${row('What you did during it', LG.sg(b.inn))}${row('Everything else. The football, mostly', LG.sg(b.got - b.k0 - tot))}${row(b.cup ? 'What it came to, with a win worth three' : 'Points', String(b.got), 'end')}</div>${b.sw.length ? `<p style="margin-top:12px;color:#fff">What moved it</p>${b.sw.map(([d, t]) => row(esc(t), LG.sg(d))).join('')}` : ''}`,
    right: `${
      l.length
        ? `<h3 class="sub" style="color:#fff;margin-top:4px">${l.length > 3 ? 'The three that mattered most' : 'What you did'}</h3>${l
            .slice(0, 3)
            .map((x, k) => one(x, k, live))
            .join('')}${
            l.length > 3
              ? `<details class="rest"><summary>The other ${l.length - 3}</summary>${l
                  .slice(3)
                  .map(x => one(x, 1, live))
                  .join('')}</details>`
              : ''
          }`
        : "<p style='color:#fff;margin-top:8px'>You picked Pat's team, in Pat's shape, and you kept your hands in your pockets. Nish respects that. He also has nothing to do now.</p>"
    }${b.fr && l.length ? `<p class="call">It was a friendly, so none of this goes on your record. He's written it down somewhere else.</p>` : ''}<div id="hfo">${b.foe || ''}</div><div id="hrg">${b.rg || ''}</div><p class="soft" style="margin-top:10px">These are matches he played on the laptops, not the one you watched. ${b.all.length > 1 ? 'He asks for more proof when there are more decisions, because if you look at enough of anything something will look odd.' : ''}</p>`
  };
}
export const keep = b => {
  const l = (S.G.reps ||= []);
  if (l[0]?.d === b.d && l[0].o === b.o) l[0] = b;
  else l.unshift(b);
  l.length = Math.min(5, l.length);
};
export const list = () => S.G.reps || [];
export const title = b => `${C(b.o).s} ${b.h ? 'at home' : 'away'}, ${b.g[0]}–${b.g[1]}`;
