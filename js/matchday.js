// From the tunnel to the back page.
import {
  S,
  C,
  L,
  F,
  POS,
  PNAME,
  name,
  last,
  age,
  clamp,
  hash,
  dow,
  month,
  fmt,
  fmtL,
  isMe,
  pick,
  chance,
  suits,
  seasonOf,
  seasonName,
  money,
  Cap,
  jobLevel,
  quals
} from './core.js';
import { SHAPES, pickXI, power, styleOf, avgRat } from './squad.js';
import * as LV from './live.js';
import * as RV from './rivals.js';
import * as E from './match.js';
import * as Z from './season.js';
import * as W from './life.js';
import * as G_ from './game.js';
import * as H from './hind.js';
import * as Save from './save.js';
import { report, facts } from './paper.js';
import * as LG from './ledger.js';
import * as RM from './room.js';
import * as DY from './diary.js';
import * as TL from './tales.js';
import * as PP from './threads.js';
import * as EY from './eye.js';
import * as LK from './look.js';
import * as VD from './verdict.js';
import * as SD from './side.js';
import {
  $,
  $$,
  esc,
  act,
  slip,
  shut,
  open_,
  toast,
  mini,
  club,
  clubMark,
  scoreMark,
  dots,
  bar,
  dress,
  posS,
  plural,
  wait,
  still,
  whistle,
  seg
} from './ui.js';
import { kitOf, hex, rgb, lum, contrast } from './shirt.js';
import { compName, V as SV, sgn2, refresh } from './screens.js';
import { dials, askRows, patDo } from './chalk.js';
import * as PA from './pat.js';
import * as FOE from './foe.js';
import { rolesFor, roleOf, ROLES, plain } from './roles.js';
import { Flat } from './flat.js';
import { crowdOn, crowdOff, swell, thump } from './sound.js';
import { fit } from './fit.js';
const { EV } = E,
  pct = v => Math.round(v * 100) + '%',
  el = () => $('#md');
let st = null;
export const now = () => st;
// ---------- the dress rehearsal
/* one night of matches, then a few questions. Changing the team yourself and asking for the whole night again costs a question too,
   and what he's got wrong about the other lot he gets wrong every time, so asking twice doesn't get you closer */
const maxQ = () => 3 + (S.G.nish || 0) + (PP.good('nish') ? 1 : 0) - (PP.cold('nish') ? 1 : 0),
  left = r => maxQ() - r.asks.length - (r.again || 0);
let ask = null;
export function prep() {
  const G = S.G,
    n = Z.nextFor(G.me);
  if (!n) return;
  if (!st) G_.mend();
  const m = n.m,
    o = C(isMe(m[1]) ? m[2] : m[1]),
    P = G.P,
    k3 = [...G.sq[o.id]]
      .filter(i => P.inj[i] <= G.day)
      .sort((a, b) => P.ab[b] - P.ab[a])
      .slice(0, 3),
    h = isMe(m[1]);
  if (!G.reh || G.reh.id !== n.id || G.reh.k !== n.k) G.reh = { id: n.id, k: n.k, asks: [] };
  slip(
    `<div class="from"><b>${esc(compName(n.id, m))}</b><span style="margin-right:42px">${fmt(m[0])}</span></div><div class="card-top" style="margin-top:4px">${clubMark(o, 104)}<div><h2>${h ? '' : 'at '}${esc(o.s)}</h2><p>${o.mgr ? `${esc(o.mgr.n)}, ${esc(o.mgr.tag)}${RV.idea(o.mgr) ? ` who ${RV.idea(o.mgr).t}` : ''}<br>` : ''}Usually a ${SHAPES[styleOf(o.id).sh].n}</p><p style="margin-top:7px">${dots(o.id)}</p></div></div>${between(o, n)}<p><b>Watch:</b> ${k3.map(i => `<button data-a="man:${i}" style="text-decoration:underline;text-underline-offset:3px;padding:11px 0">${esc(last(i))}</button>`).join(', ')}</p>${noticed(o)}${EY.list().length ? `<button class="lnk" data-a="eyes:0">Our last match, in pictures</button>` : ''}<div id="pw">${worries(n)}</div><div class="lap" style="margin-top:16px" id="lap">${lap()}</div><div class="btns"><button class="btn alt sm" data-a="toboard">Go to the chalkboard</button></div>`
  );
}
/* what their manager will have seen, because anybody could have */
const noticed = o => {
  const l = FOE.seen(),
    few = (S.G.led?.m || []).filter(m => m.c === S.G.me).length;
  /* nobody's an expert on two matches, whatever it says on the television */
  if (o.mgr && few < 3 && !FOE.lastTime(o.id))
    return `<p style="margin-top:9px"><b>${esc(last_(o.mgr.n))} hasn't much to go on.</b> ${few ? `He's got ${few === 1 ? 'one of your matches' : 'two of your matches'} to look at` : "Nobody's seen you pick a team here yet"}, so expect what he usually does. Nish wants three before he'll say what anybody sees in us.</p>`;
  const was = FOE.lastTime(o.id);
  return o.mgr && l.length
    ? `<p style="margin-top:9px"><b>${esc(last_(o.mgr.n))} has been to watch us.</b> He'll have noticed ${l.map(x => esc(x.t)).join(l.length > 2 ? ', ' : ' and ')}. ${['He misses a lot.', 'He sees most things.', "He doesn't miss much."][FOE.brain(o.id) > 13 ? 2 : FOE.brain(o.id) > 8 ? 1 : 0]}${was ? ` ${esc(was)}` : ''}</p>`
    : was
      ? `<p style="margin-top:9px">${esc(was)}</p>`
      : '';
};
const last_ = n => n.split(' ').slice(1).join(' ') || n;
const worries = n =>
  PA.before(n)
    .slice(0, 2)
    .map(
      (x, k) =>
        `<div class="fret"><p><b>Pat:</b> “${esc(x.t)}”</p>${x.do ? `<button class="chip" data-a="fret:${k}">${esc(x.do.l)}</button>` : ''}</div>`
    )
    .join('');
act.fret = k => {
  const n = Z.nextFor(S.G.me),
    y = PA.before(n)[+k]?.do;
  patDo(y);
  const e = $('#pw');
  if (e) e.innerHTML = worries(n);
  relap();
};
act.toboard = () => {
  shut();
  SV.team = 'board';
  act.tab('team');
};
/* a sum in progress: how many are done, out of how many */
export const track = (id, n = H.REH) =>
  `<div class="prog" id="${id}" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="0"><i></i><span>0 of ${n}</span></div>`;
export const ticker = (id, word = '') => {
  let lastT = 0;
  return (d, n) => {
    const e = document.getElementById(id),
      now = performance.now();
    if (!e || (d < n && now - lastT < 60)) return;
    lastT = now;
    e.firstChild.style.transform = `scaleX(${n ? d / n : 1})`;
    e.setAttribute('aria-valuenow', d);
    e.lastChild.textContent = word ? word : `${d} of ${n}`;
  };
};
/* somewhere between this and that, nineteen times in twenty */
const span = (w, s) => `${Math.max(0, Math.round((w - 1.96 * s) * 100))} to ${Math.min(100, Math.round((w + 1.96 * s) * 100))}%`,
  one = x => x.toFixed(1);
const wdl = r =>
  `<div class="wdl" style="grid-template-columns:${[r.w, r.d, r.l].map(x => `minmax(38px,${Math.max(x, 0.01)}fr)`).join(' ')}"><i>${pct(r.w)}</i><i>${pct(r.d)}</i><i>${pct(r.l)}</i></div><p style="display:flex;justify-content:space-between;font-size:13px"><span>We win</span><span>Draw</span><span>They win</span></p>`;
function lap() {
  const r = S.G.reh;
  if (!r || r.w == null || !r.top?.map)
    return `<h3>Dress rehearsal</h3><p style="margin:5px 0 11px">Nish can play this match ${H.REH} times tonight and tell you how it goes. He can only guess at the other lot, give or take ${['quite a lot', 'a fair bit', 'a bit', 'very little'][S.G.nish || 0]}.</p><button class="btn sm" data-a="reh">Run it</button>`;
  const w = r.w,
    line =
      w > 0.62
        ? "We win most of them. I've checked the plugs."
        : w > 0.45
          ? "We win it more than they do. I'd still wear a coat."
          : w > 0.3
            ? "It's a coin with three sides."
            : w > 0.16
              ? "We win some of them. I've saved the videos."
              : "I've seen the future and I'd like a lie down.",
    old = r.key && r.key !== H.sheet(),
    k = left(r);
  const side = Math.max(r.la, r.ma, r.ra),
    sd = side === r.la ? 'their left' : side === r.ra ? 'their right' : 'the middle',
    ls = i => esc(last(i));
  const say = [
    r.danger.i >= 0
      ? `<b>Watch ${ls(r.danger.i)}.</b> He scores in ${Math.round((1 - Math.exp(-r.danger.sc)) * 100)}% of them.`
      : '',
    `They come down ${sd}${side > 0.4 ? ` a lot (${pct(side)})` : ''}.`,
    r.weak.i >= 0 ? `${ls(r.weak.i)} has the hardest night of ours.` : '',
    r.soft?.i >= 0 ? `Theirs is ${ls(r.soft.i)}: he gets beaten more than anybody they've got.` : ''
  ].filter(Boolean);
  return `<h3>${r.n} matches later</h3>${wdl(r)}<p class="soft" style="margin-top:6px;font-size:13.5px">Win: ${span(w, r.sw)}. That's the wobble in the sum. What he's guessed wrong about them comes on top.</p><p style="margin-top:8px;color:#dce8f1">${line}</p>
  <div class="nums"><div><b>${one(r.gf)}–${one(r.ga)}</b><small>Goals, us first</small></div><div><b>${Math.round(r.sf)}–${Math.round(r.sa)}</b><small>Shots</small></div><div><b>${pct(r.pos)}</b><small>Of the ball</small></div></div><p style="margin-top:8px">Most likely: ${r.top.map(x => `${x[0].replace('-', '–')} <span class="soft">(${pct(x[1])})</span>`).join(', ')}.</p><p style="margin-top:6px">${say.join(' ')}</p>
  ${old ? `<div class="ans"><p style="margin-bottom:8px;color:#fff">You've changed the team since he ran this.</p>${ask ? track('rp') : k > 0 ? `<button class="chip" data-a="reh">Run it again. That's one of your ${plural(k, 'question')}</button>` : "<p>And that's all the laptops asleep.</p>"}</div>` : ''}
  <div class="ans">${r.asks.map((a, q) => askRow(a, q)).join('')}<p style="margin-bottom:8px">${k > 0 ? `Ask him “what if”. ${plural(k, 'question')} left.` : `That's all ${['three', 'four', 'five', 'six'][S.G.nish || 0]} laptops asleep.`}</p>${
    old
      ? ''
      : ask
        ? track('rp')
        : k > 0
          ? `<div class="chips">${qs()
              .map((q, k) => `<button class="chip" data-a="askn:${k}">${esc(q.l)}</button>`)
              .join('')}</div>`
          : ''
  }</div>`;
}
const askRow = (a, k) => {
  const d = a.b - a.a,
    c = !a.r ? '#fff' : a.r.sure ? (a.r.d > 0 ? '#7fe0a6' : '#ff9f94') : '#fff';
  return `<div style="margin-bottom:12px"><b style="color:#fff">${esc(a.l)}</b><p>${pct(a.a)} to win becomes <b style="color:${c}">${pct(a.b)}</b>${a.s ? `, and it's ${one(a.s.gf)}–${one(a.s.ga)} on average` : ''}. ${esc(a.t)}${a.y ? ` ${esc(a.y)}` : ''}</p>${a.done ? '<p>Done.</p>' : `<button class="chip" data-a="doit:${k}" style="margin-top:6px">Do it</button>`}</div>`;
};
function qs() {
  const G = S.G,
    t = G.tac,
    P = G.P,
    had = new Set((G.reh?.asks || []).map(a => a.l)),
    q = [];
  const add = (l, x) => {
    if (!had.has(l)) q.push({ l, ...x });
  };
  const up = (k, l, m) => {
    if ((t[k] || 0) < 2) add(l, { t: { [k]: (t[k] || 0) + 1 }, y: k + '+' });
    if ((t[k] || 0) > -2 && m) add(m, { t: { [k]: (t[k] || 0) - 1 }, y: k + '-' });
  };
  const alt = SHAPES.map((s, f) => {
    if (f === t.sh) return null;
    const xi = pickXI(G.me, f, { rest: 1 }),
      p = power(xi, s.s);
    return { f, xi, v: p.o + p.d };
  })
    .filter(Boolean)
    .sort((a, b) => b.v - a.v)
    .slice(0, 2);
  const w = G.reh?.weak;
  /* the man with the hardest night, and whoever could have it instead */
  if (w?.i >= 0) {
    const j = G.xi.indexOf(w.i),
      sl = SHAPES[t.sh].s;
    if (j > 0) {
      const c = G.sub
        .filter(i => P.p1[i] && P.inj[i] <= G.day && !P.ban[i])
        .map(i => [i, jobLevel(i, sl[j].p)])
        .sort((a, b) => b[1] - a[1])[0];
      if (c && c[1] > P.ab[w.i] / 10 - 7) add(`${last(c[0])} plays, not ${last(w.i)}`, { swap: [w.i, c[0]], y: 'swap' });
    }
  }
  /* the team Pat would have put out, if you've been fiddling */
  if (!G.pat) {
    const xi = pickXI(G.me, t.sh, SD.opts());
    if (xi.some(i => !G.xi.includes(i))) add("Pat's team plays, not yours", { xi, y: 'pat' });
  }
  /* whatever Pat's fretting about, Nish can check */
  for (const x of PA.before(Z.nextFor(G.me))) {
    const y = x.do;
    if (!y || y.wk || y.swap) continue;
    const n = PA.doing(t, y);
    add(y.l, { t: Object.fromEntries(['ins', 'ro', 'sp', ...LV.KEYS].map(k => [k, n[k]])), y: 'pat' });
  }
  for (const a of alt)
    add(`We play ${SHAPES[a.f].n}`, { t: { sh: a.f, move: {}, arrow: {}, ro: {}, ins: {}, out: null }, xi: a.xi, y: 'shape' });
  up('ment', 'We attack more', 'We play it safe');
  up('press', 'We press higher');
  up('line', 'We push up', 'We drop off');
  up('ctr', 'We break quicker');
  up('cmp', 'We stay tighter');
  up('direct', 'We go long');
  return q.slice(0, 9);
}
/* what there is between you: the map, the last few years, the other fella */
const between = (o, n) => {
  const d = n.id !== 'FRI' && RV.derby(S.G.me, o.id),
    v = o.mgr && RV.met(o.mgr.n),
    l = [
      d === 1
        ? "It's the derby. Nobody will ask you about anything else."
        : d === 2
          ? "It's become one of those. There's no reason for it on a map."
          : '',
      v?.p
        ? `You've met ${v.p === 1 ? 'once' : v.p === 2 ? 'twice' : `${v.p} times`}: won ${v.w}, drawn ${v.d}, lost ${v.l}.`
        : ''
    ].filter(Boolean);
  return l.length ? `<p>${l.join(' ')}</p>` : '';
};
const relap = () => {
  const e = $('#lap');
  if (e) e.innerHTML = lap();
};
act.reh = async () => {
  const G = S.G,
    n = Z.nextFor(G.me),
    e = $('#lap'),
    was = G.reh;
  if (!e || ask) return;
  if (was?.w != null && left(was) <= 0) return;
  ask = 1;
  e.innerHTML = `<h3>Playing it</h3><p style="margin:8px 0 14px">${pick(['Three fans have come on. Nish has put his hood up.', "He's put the big light off, for the laptops.", "It smells of warm dust in there. He says that's normal."])}</p>${track('rp')}`;
  try {
    const r = await H.rehearse(n, ticker('rp'));
    if (S.G !== G) return;
    G.reh = {
      id: n.id,
      k: n.k,
      asks: was?.id === n.id && was.k === n.k ? was.asks || [] : [],
      again: (was?.again || 0) + (was?.w != null ? 1 : 0),
      ...r
    };
  } catch (x) {
    console.error(x);
    toast('One of the laptops has gone to sleep. Try again.');
  } finally {
    ask = null;
  }
  relap();
  Save.save();
};
/* why it might be, in football and not in sums */
const WHY = {
  /* one man for another: the thing that's different about them and pulls the same way as the sum */
  swap: (r, q, x) => {
    if (!x.maybe) return '';
    const G = S.G,
      P = G.P,
      [o, n] = q.swap,
      j = G.xi.indexOf(o);
    if (j < 0) return '';
    const sp = SHAPES[G.tac.sh].s[j].p,
      up = x.d > 0,
      a = quals(o),
      b = quals(n),
      N = last(n),
      O = last(o),
      l = [],
      say = (d, w, good, bad) => {
        if (d > 0 === up && Math.abs(d) >= w) l.push([Math.abs(d) / w, up ? good : bad]);
      };
    say(P.fit[n] - P.fit[o], 8, `${N} has the fresher legs.`, `${N} isn't as fresh.`);
    say(
      suits(n, sp) - suits(o, sp),
      0.05,
      `It's ${N}'s position. It isn't really ${O}'s.`,
      `${N} would be playing somewhere he doesn't.`
    );
    say(jobLevel(n, sp) - jobLevel(o, sp), 1, `${N} is simply better at it.`, `${N} isn't as good at it as ${O}.`);
    for (const [k, w] of [
      [0, 'quicker'],
      [6, 'the better passer'],
      [10, 'the better finisher'],
      [3, 'better in the air']
    ]) {
      const d = b[k] - a[k];
      if (k === 10 && sp < 6) continue;
      say(d, 4, `${N} is ${w}.`, `${O} is ${w}.`);
    }
    return l.sort((p, q) => q[0] - p[0])[0]?.[1] || '';
  },
  'ment+': r => (r.ga > r.was.ga + 0.12 ? 'More of ours up there, and more grass behind them.' : ''),
  'ment-': r => (r.gf < r.was.gf - 0.12 ? "They get less, and so do we. We'd be in for a quiet one." : ''),
  'press+': r => (r.pos > r.was.pos + 0.015 ? 'We get it back sooner. It costs legs, and he can see them going.' : ''),
  'line+': r =>
    r.sa < r.was.sa - 0.4
      ? 'They play further from our goal.'
      : r.ga > r.was.ga + 0.08
        ? 'The space behind is where it hurts.'
        : '',
  'line-': r => (r.sa > r.was.sa + 0.4 ? 'They get more shots, from further out.' : ''),
  'direct+': r => (r.pos < r.was.pos - 0.015 ? 'We see less of the ball that way.' : ''),
  shape: r =>
    r.gf > r.was.gf + 0.1
      ? 'We make more in that shape.'
      : r.ga < r.was.ga - 0.1
        ? "It's harder to get through."
        : r.pos > r.was.pos + 0.02
          ? 'We keep it better, for what that brings.'
          : ''
};
act.askn = async k => {
  const G = S.G,
    q = qs()[+k],
    n = Z.nextFor(G.me);
  if (ask || !q || left(G.reh) <= 0) return;
  ask = 1;
  relap();
  try {
    const r = await H.whatIf(n, q, ticker('rp')),
      R0 = G.reh;
    if (S.G !== G || !R0?.asks) return;
    R0.asks.push({
      l: q.l,
      a: r.wa,
      b: r.wb,
      q,
      r: { d: r.d, se: r.se, sure: r.sure, maybe: r.maybe, none: r.none },
      s: r.sum,
      y: WHY[q.y]?.({ ...r.sum, was: R0 }, q, r) || '',
      t: r.none
        ? pick(['Makes no difference, and he can prove it.', "Same. It's weirdly comforting."])
        : !r.maybe
          ? pick(["He can't tell those two apart.", "That's inside the wobble, so call it the same."])
          : !r.sure
            ? r.d > 0
              ? pick(['Probably better. He said probably twice.', "He'd lean that way. He is leaning."])
              : pick(['Probably worse.', "He wouldn't, but he wouldn't stop you."])
            : r.d > 0.15
              ? pick(['Do it. Please do it.', "I ran it twice because I didn't believe me."])
              : r.d > 0
                ? pick(['Better. A bit better.', 'I like it. The laptop likes it.'])
                : r.d > -0.15
                  ? pick(['Worse, but not embarrassing.', "I wouldn't."])
                  : pick(["I've closed that laptop.", 'No. Oh no.'])
    });
  } catch (x) {
    console.error(x);
    toast('That one crashed. Ask again.');
  } finally {
    ask = null;
  }
  relap();
  Save.save();
};
act.doit = k => {
  const G = S.G,
    a = G.reh.asks[+k],
    q = a.q;
  if (a.done) return;
  if (q.swap) {
    const [x, y] = q.swap,
      j = G.xi.indexOf(x);
    if (j < 0 || G.xi.includes(y)) return toast("The team's changed since. Ask him again.");
    G.xi[j] = y;
    G.sub = G.sub.filter(i => i !== y);
    G.sub.unshift(x);
    G.sub.length = Math.min(9, G.sub.length);
  }
  if (q.t) G.tac = { ...G.tac, ...q.t };
  if (q.xi) {
    G.xi = [...q.xi];
    if (q.t?.sh != null) G.coh[q.t.sh] ??= 25;
    G.sub = G.sub.filter(i => !G.xi.includes(i));
  }
  G.pat = 0;
  G_.mend();
  a.done = 1;
  /* he's already played that one, so tonight's answer is that answer */
  if (a.s && a.s.key === H.sheet()) {
    H.took(a.s.key);
    G.reh = { ...G.reh, ...a.s };
  }
  relap();
  Save.save();
  toast('Done. Nish has gone very pink.');
};
// ---------- kits that don't clash
export function clash(h, a) {
  const A = kitOf(h),
    B = kitOf(a),
    far = (x, y) => Math.hypot(...rgb(x).map((v, i) => v - rgb(y)[i]));
  if (far(A.a, B.a) > 135) return a;
  const o = [B.b, 'w', 'k', 'Y', 'A']
    .map(c => [c, Math.min(far(c, A.a), far(c, A.b) + 60)])
    .sort((x, y) => (y[1] > 135) - (x[1] > 135) || 0)[0][0];
  return `p ${o} ${far(o, B.a) > 90 ? B.a : 'k'} ${lum(o) > 0.4 ? 'k' : 'w'} ${o}`;
}
// ---------- out you go
let opening = 0;
export async function matchday(fx, done) {
  /* two blasts of the whistle are still one match */
  if (opening || st) return;
  opening = 1;
  /* the lights went out halfway through this one */
  const cut = await Save.jotted().then(
    o => (o && o.id === fx.id && o.k === fx.k ? o : null),
    () => null
  );
  opening = 0;
  const G = S.G,
    ch = cut ? [] : G_.mend(),
    m = fx.m,
    me = isMe(m[1]) ? 0 : 1,
    h = C(m[1]),
    a = C(m[2]),
    P = G.P,
    tired = G.xi.filter(i => i >= 0 && P.fit[i] < 72);
  st = { fx, done, me, h, a, op: me ? h : a, kits: [h.kit, clash(h.kit, a.kit)], speed: 1, pics: [], ch, cut };
  if (cut) G.xi = [...cut.xi];
  $('#dock').hidden = true;
  $('#toast').innerHTML = '';
  const ov = $('#over');
  ov.classList.remove('on');
  ov.innerHTML = '';
  /* you like what you like: last time's choice stands */
  st.speed = G.sp || 1;
  st.fast = st.speed === 3;
  let d = el();
  if (!d) {
    d = document.createElement('div');
    d.id = 'md';
    d.className = 'md';
    $('#app').insertBefore(d, ov);
  }
  const xi = G.xi,
    row = i =>
      i >= 0
        ? `<button data-a="man:${i}" style="display:flex;gap:7px;align-items:center;min-height:30px;font-size:15.5px"><b class="num" style="width:22px;text-align:right">${P.no[i]}</b><span>${esc(last(i))}</span>${P.fit[i] < 72 ? '<span style="color:#ffc46b;font-size:13px">tired</span>' : ''}</button>`
        : '<span>Nobody</span>';
  d.innerHTML = `<div class="tun"><div class="tint"></div><div class="z hi"><p style="font-size:15px;text-shadow:0 1px 5px #000">${esc(compName(fx.id, m))}${m[6] === 'n' ? '' : `, ${esc(h.gr || h.s)}`}</p><h1 style="margin-top:6px">${scoreMark(h)} ${esc(h.s)} <br><span style="font-size:.6em;font-weight:600">against</span> ${scoreMark(a)} ${esc(a.s)}</h1></div><div class="z lo"><div><p style="font-weight:700;margin-bottom:5px">${SHAPES[G.tac.sh].n}${
    ch.filter(c => c[0] >= 0).length
      ? `. ${esc(
          ch
            .filter(c => c[0] >= 0)
            .map(c => `${last(c[1])} in for ${last(c[0])}`)
            .join(', ')
        )}`
      : ''
  }</p><div style="columns:2;column-gap:14px">${xi.map(row).join('')}</div></div><div><p style="margin:10px 0 12px;font-size:15px;color:#e2ddd2">${cut ? `It was ${cut.sc[0]}–${cut.sc[1]}${cut.half ? ' at half-time' : `, ${esc(cut.min)} minutes gone,`} when the lights went out. Pat has kept everybody warm.` : esc(patSays(tired, G.cp[fx.id].t === 'F'))}</p><div class="btns" style="margin:0"><button class="btn" data-a="kick">${cut ? 'Carry on from there' : 'Send them out'}</button>${cut ? '' : '<div class="btns two" style="margin:0"><button class="btn dark sm" data-a="mdback">Change the team</button><button class="btn dark sm" data-a="mdprep">Dress rehearsal</button></div>'}</div></div></div></div>`;
}
const patSays = (t, fr) =>
  fr
    ? pick([
        "Pat: “It's a friendly. I've put the good cones out anyway.”",
        'Pat: “It counts for nothing. I was sick twice.”',
        "Pat: “Use everybody. That's what they're for.”",
        'Pat: “Nobody get hurt. That goes for the bench.”',
        "Pat: “If we lose, it doesn't matter. If we win, I'm telling people.”"
      ])
    : t.length > 2
      ? `Pat: “${plural(t.length, 'of them is', 'of them are').replace(/^\d+/, x => ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven'][x])} running on fumes. I can smell it.”`
      : pick([
          "Pat: “I've got a bad feeling. I've had it since 1987.”",
          "Pat: “Whatever happens, there's a chip shop.”",
          'Pat: “They look bigger than us. Everybody looks bigger than us.”',
          "Pat: “If we go one up I'm going to be sick.”",
          "Pat: “Nice evening for it. I hate it when it's nice.”"
        ]);
act.mdback = () => {
  close();
  act.toboard();
};
act.mdprep = () => prep();
function close() {
  st?.view?.dispose();
  crowdOff();
  el()?.remove();
  $('#dock').hidden = false;
  st = null;
  S.live = 0;
}
/* where we'd got to, in case the lights go out */
export const note = () => {
  if (!st?.v || st.over || !S.live) return;
  st.noted = performance.now();
  const v = st.v;
  Save.jot({
    ...st.set,
    tape: v.tape,
    n: v.n,
    sc: [...v.M.g],
    min: LV.minute(),
    half: st.half ? 1 : 0,
    talked: st.talked || null
  });
};
const SHOW = ['', 'chances', 'goals only', 'nothing, skip'];
act.kick = async () => {
  const G = S.G,
    { fx, me, cut } = st;
  if (st.v || st.off) return;
  st.off = 1;
  /* the world exactly as it is at the first whistle, so a match that's opened again is the same match */
  if (!cut) await Save.save();
  if (!st) return;
  const tac = cut ? cut.tac : { ...G.tac },
    xi = cut ? [...cut.xi] : [...G.xi],
    sub = cut ? [...cut.sub] : [...G.sub];
  whistle(1);
  if (cut) G.seed = cut.gs;
  const gs = G.seed;
  S.live = 1;
  const v = LV.make(fx.id, fx.k, xi, tac, sub);
  const lift = cut ? cut.lift : (G.lift || 0) + (G.fan - 55) * 0.0003 * (me ? 0.4 : 1) + RM.together();
  v.M.boost[me] += lift;
  E.tire(v.M);
  st.set = { id: fx.id, k: fx.k, gs, xi: [...xi], sub: [...sub], tac, lift };
  st.M0 = E.clone(v.M);
  st.snaps = [{ t: 0, M: st.M0, g: 1 }];
  st.v = v;
  st.pre = H.plans(v, st.M0, lift);
  /* what he'd have said at kick-off, for when he's asked at half-time */
  st.k0 = H.stands(st.M0, me, v.dec, 300).catch(() => null);
  if (cut) rewind(cut);
  st.fav = 0.5;
  const p = [power(v.xi[me], SHAPES[tac.sh].s), power(v.xi[1 - me], SHAPES[v.T[1 - me].sh].s)];
  st.fav = clamp(0.5 + (p[0].o + p[0].d - (p[1].o + p[1].d)) * 0.028 + (me ? -0.05 : 0.05), 0.05, 0.95);
  const kc = k => {
    const q = kitOf(k);
    return hex(q.a);
  };
  el().innerHTML = `<div class="view" data-a="skiphl"><canvas id="v3"></canvas><div class="sb"><span class="n" style="--c:${kc(st.kits[0])}">${scoreMark(st.h)}${esc(st.h.k)}</span><span class="s" id="sc" style="grid-column:span 2">0–0</span><span class="n aw" style="--c:${kc(st.kits[1])}">${esc(st.a.k)}${scoreMark(st.a)}</span><span class="ck" id="ck1">0'</span></div><div class="say" id="say"></div></div><div class="pan"><div class="tip" id="tip" role="status"></div><button class="momb" data-a="nums" aria-label="The numbers"><canvas class="mom" id="mom" width="720" height="76"></canvas><span>Numbers</span></button><div class="ctl"><button data-a="shouts">Shout<small id="vo">3 left</small></button><button data-a="subs">Change a man<small id="su">${v.max} left</small></button><button data-a="tacs">Change the plan<small id="tn">${SHAPES[tac.sh].n}</small></button><button data-a="speed" id="sp">Showing<small>${SHOW[st.speed]}</small></button></div></div>`;
  crowdOn(clamp(st.h.cap / 50000, 0.25, 1));
  const cv = $('#v3');
  const evening = dow(fx.m[0]) !== 6 || month(fx.m[0]) > 9 || month(fx.m[0]) < 3;
  const o = {
    kits: st.kits,
    me,
    xi: v.xi,
    cap: st.h.cap,
    home: st.h,
    away: st.a,
    night: evening,
    rain: hash(fx.k, fx.m[0]) < 0.3 && month(fx.m[0]) !== 7,
    seed: fx.k + fx.m[0],
    club: st.h.s,
    fill: fx.m[6] === 'n' ? 0.97 : W.full(st.h, G.cp[fx.id], me ? 55 : G.fan, fx.m),
    num: i => G.P.no[i],
    nm: last
  };
  /* phones take the 3D away when they need the memory: carry on from above */ o.lost = () => {
    const old = $('#v3');
    if (!st || !old) return;
    const c = document.createElement('canvas');
    c.id = 'v3';
    old.replaceWith(c);
    st.view = new Flat(c, o);
    st.view.drift(st.v.M.fr.at(-1), 0, 1);
    toast("The camera has gone. You're watching from the scaffolding.");
  };
  try {
    const { View } = await import('./view.js');
    st.view = await View.make(cv, o);
  } catch (e) {
    console.warn('3D off:', e);
    st.view = new Flat(cv, o);
  }
  if (!st) return;
  st.lost = o.lost;
  st.view.drift(v.M.fr.at(cut ? -1 : 0), 0, 1);
  scoreUp();
  await wait(st.view.isGL ? 700 : 250);
  if (!st) return;
  if (cut?.half) await half();
  loop();
};
/* the same match, the same calls at the same moments, with nobody watching */
function rewind(o) {
  const v = st.v,
    M = v.M,
    tape = o.tape || [];
  let k = 0,
    g = 0;
  for (let q = 0; q < 4000; q++) {
    while (k < tape.length && tape[k][0] <= v.n) LV.redo(tape[k++]);
    if (M.over && o.n > v.n && LV.needMore() === 'et') {
      LV.extraTime();
      continue;
    }
    if (v.n >= o.n || M.over) break;
    v.stop = Math.min(o.n, tape[k]?.[0] ?? o.n);
    const r = LV.go(150, 0);
    if (r.k === 'hl' && r.goal) st.snaps.push({ t: M.t, M: E.clone(M), g: 1 });
    else if (Math.floor(M.t / 300) !== g) {
      g = Math.floor(M.t / 300);
      st.snaps.push({ t: M.t, M: E.clone(M) });
    }
  }
  v.stop = null;
  st.lastS = g;
  st.t = M.t;
  st.talked = o.talked;
  v.say.length = 0;
}
const free = () =>
  new Promise(r => {
    let n = 0;
    const f = () => {
      if (!st) return;
      if (open_()) n = 0;
      else if (!st.hold) return r();
      else if (++n > 11) {
        /* everybody's waiting and there's nothing on the screen to press. Whatever lost the whistle, find it again */
        n = 0;
        if (st.half) st.show();
        else st.hold = 0;
      }
      setTimeout(f, 120);
    };
    f();
  });
/* whatever you'd opened is shut: back to the talk if it's half-time, back to the football if it isn't */
const resume = () => {
  if (!st) return;
  note();
  if (st.half) setTimeout(() => st?.half && !open_() && st.show(), still ? 20 : 290);
  else st.hold = 0;
};
/* the camera can fall over. The match can't */
const film = (f, ms = 40000) =>
  new Promise(y => {
    let t = 0,
      over = 0;
    const end = v => {
        if (over) return;
        over = 1;
        clearInterval(iv);
        y(v);
      },
      iv = setInterval(() => {
        if (!st) end(null);
        else if (!document.hidden && (t += 500) > ms) end(null);
      }, 500);
    Promise.resolve()
      .then(f)
      .then(end, e => {
        console.warn('camera:', e);
        try {
          if (st?.view?.isGL) st.lost();
        } catch {}
        end(null);
      });
  });
const sayIt = (t, big) => {
  const e = $('#say');
  if (!e) return;
  t = Cap(t);
  e.className = 'say on' + (big ? ' g' : '');
  e.textContent = t;
  clearTimeout(st.sy);
  st.sy = setTimeout(() => e.classList.remove('on'), big ? 4200 : 3000);
};
const scoreUp = () => {
  const M = st.v.M,
    e = $('#sc');
  if (e) e.textContent = `${M.g[0]}–${M.g[1]}`;
  paintMom();
  const vo = $('#vo');
  if (vo) {
    vo.textContent = st.v.voice ? `${st.v.voice} left` : 'No voice left';
    $('#su').textContent = `${st.v.max - st.v.used[st.me]} left`;
    $('#tn').textContent = SHAPES[st.v.T[st.me].sh].n;
  }
};
function paintMom() {
  const c = $('#mom');
  if (!c) return;
  const x = c.getContext('2d'),
    W_ = c.width,
    H_ = c.height,
    m = st.v.mom,
    w = W_ / Math.max(20, m.length + 1),
    cs = getComputedStyle(document.documentElement),
    mine = cs.getPropertyValue('--club-lit').trim() || '#fff';
  x.clearRect(0, 0, W_, H_);
  x.fillStyle = '#3a4147';
  x.fillRect(0, H_ / 2 - 1, W_, 2);
  m.forEach((q, k) => {
    const a = q[st.me],
      b = q[1 - st.me],
      d = clamp((a - b) * 7.5, -H_ / 2 + 3, H_ / 2 - 3);
    x.fillStyle = d > 0 ? mine : '#8b949b';
    x.fillRect(k * w + 2, d > 0 ? H_ / 2 - d : H_ / 2, w - 4, Math.max(2, Math.abs(d)));
  });
  x.strokeStyle = '#59626a';
  x.setLineDash([4, 4]);
  x.beginPath();
  x.moveTo(9.5 * w, 0);
  x.lineTo(9.5 * w, H_);
  x.stroke();
  x.setLineDash([]);
}
/* a move is shown from a few seconds before; the clock on the wall only goes one way */
const clock = (t, h) => {
  const e = $('#ck1');
  if (!e) return;
  t = Math.max(t, [0, 0, 2700, 5400, 6300][h]);
  if (h === st.ckH && t < st.ckT) return;
  st.ckH = h;
  st.ckT = t;
  e.textContent = LV.minute(t, h) + "'";
};
async function clockTo(t, ms, h = st.v.M.half) {
  const a = st.t ?? 0;
  if (st.fast || still) {
    st.t = t;
    clock(t, h);
    return;
  }
  const t0 = performance.now();
  await new Promise(r => {
    const f = n => {
      if (!st) return;
      const u = Math.min(1, (n - t0) / ms);
      st.t = a + (t - a) * u;
      clock(st.t, h);
      u < 1 ? requestAnimationFrame(f) : r();
    };
    requestAnimationFrame(f);
  });
}
async function loop() {
  let bad = 0;
  while (st) {
    try {
      if (await turn()) return;
    } catch (e) {
      console.error(e);
      if (!st || st.over) return;
      /* once is bad luck. After that, get to the end and read about it */
      if (++bad > 2) st.speed = 3;
      st.fast = st.speed === 3;
      st.hold = 0;
      st.half = 0;
      if (bad > 40) {
        toast('The cameras have given up. Here is how it finished.');
        while (LV.go(9999, 0).k !== 'ft');
        return ft();
      }
      await wait(60);
    }
  }
}
/* one go of the clock. True when it's all over */
async function turn() {
  const v = st.v,
    M = v.M,
    me = st.me;
  await free();
  if (!st) return true;
  const said = v.say.length;
  const lv = st.speed > 1 ? 0 : 1;
  const r = LV.go(150, lv);
  if (st.fast) clock((st.t = M.t), M.half);
  if (Math.floor(M.t / 300) !== st.lastS) {
    st.lastS = Math.floor(M.t / 300);
    st.snaps.push({ t: M.t, M: E.clone(M) });
  }
  if (performance.now() - (st.noted || 0) > 2500) note();
  (st.poss ||= []).push([M.t, M.ts[me * 13 + 7], M.ts[(1 - me) * 13 + 7]]);
  /* he gives up after a few minutes, or when it's stopped being true */
  if (st.tip && (M.t / 60 - st.tip.m > 5 || st.tip.h !== M.half)) {
    st.tip = null;
    tipUp();
  }
  if (v.who_ !== st.who_) {
    st.who_ = v.who_;
    st.view.names?.(v.xi);
  }
  if (r.k === 'tick') nudge();
  const bits = v.say.slice(said).filter(x => !['goal', 'ogoal', 'chance', 'ochance'].includes(x[2]));
  if (r.k === 'tick' || r.k === 'ht' || r.k === 'ft') {
    if (bits.length && !st.fast) sayIt(bits.at(-1)[3]);
    if (!st.fast) {
      st.view.drift(M.fr.at(-1), bits.length ? 1500 : 480);
      swell(clamp((v.mom.at(-1)?.[0] || 0) * 0.1, 0, 1));
      /* the engine has already set its watch for the second half by the time it blows */
      if (r.k === 'ht') await wait(300);
      else await clockTo(M.t, bits.length ? 1500 : 480);
      if (!st) return true;
    }
    scoreUp();
    if (r.k === 'ht') {
      await half(r.half === 4);
      return !st;
    }
    if (r.k === 'ft') {
      const n = LV.needMore();
      whistle(3);
      if (n === 'et') {
        await wait(700);
        LV.extraTime();
        st.t = 5400;
        sayIt('Level. Extra time. Pat has sat down on the grass.', 1);
        await wait(st.fast ? 300 : 2600);
        return !st;
      }
      if (n === 'pens') await pens();
      if (st) ft();
      return true;
    }
  } else if (r.k === 'hl') {
    if (r.goal) st.snaps.push({ t: M.t, M: E.clone(M), g: 1 });
    if (st.speed === 3) {
      scoreUp();
      return false;
    }
    st.view.drift(M.fr[r.from], 420);
    await clockTo(Math.max(0, r.t - 16), 420, r.half);
    if (!st) return true;
    const f0 = M.fr[r.from].e,
      lead = r.inf.pen
        ? `Penalty to ${r.mine ? C(S.G.me).s : st.op.s}.`
        : f0 === EV.CORNER
          ? `Corner to ${r.mine ? C(S.G.me).s : st.op.s}.`
          : f0 === EV.FK
            ? `Free kick, ${r.mine ? C(S.G.me).s : st.op.s}.`
            : '';
    if (lead) sayIt(lead);
    const ok = await film(() =>
      st.view.play(M.fr, r.from, r.to, {
        goal: r.goal,
        mine: r.mine,
        e: r.e,
        inf: r.inf,
        by: r.by,
        p: r.p,
        clock: q => {
          if (!st) return;
          st.t = q;
          clock(q, r.half);
        }
      })
    );
    if (!st) return true;
    sayIt(r.text, r.goal);
    scoreUp();
    const homeG = r.p < 11 === true,
      snapIt = async x => {
        const b = await film(() => st.view.shot(), 6000);
        if (b && st) st.pics.push({ b, mine: r.mine, t: r.t, half: r.half, who: LV.pid(r.p), g: r.g, ...x });
      };
    if (r.goal) {
      swell(homeG ? 'goal' : 'groan');
      await snapIt();
      if (!st) return true;
      await film(() => st.view.celebrate(r, 2300), 12000);
      if (!st) return true;
      if (ok !== 'skip' && !still && !st.fast)
        await film(() => st.view.replay(M.fr, r.from, r.to, { goal: 1, inf: r.inf, e: r.e, by: r.by, p: r.p }));
    } else {
      swell(homeG ? 'ooh' : 'groan');
      if (!st.pics.length && r.inf.xg > 0.2) await snapIt({ miss: 1 });
      await wait(1150);
    }
    if (st) st.t = M.t;
  } else if (r.k === 'inj') {
    scoreUp();
    st.view.drift(M.fr.at(-1), 300);
    await hurtMan(r);
  } else if (r.k === 'red') {
    scoreUp();
    if (!st.fast) {
      sayIt(`Red card! ${last(r.i)} is off.`, 1);
      swell('groan');
      await wait(2400);
    }
    if (st && r.p % 11 === 0 && LV.sideP(r.p) === me) toast('Your goalkeeper is off. Bring one on, or pray.');
  }
  return !st;
}
act.skiphl = () => {
  if (st?.view && !st.fast) st.view.skip();
};
act.speed = () => {
  if (!st) return;
  S.G.sp = st.speed = (st.speed % 3) + 1;
  st.fast = st.speed === 3;
  $('#sp').innerHTML = `Showing<small>${SHOW[st.speed]}</small>`;
  if (st.speed > 1) st.view?.skip();
};
// ---------- things you can do about it
act.shouts = () => {
  const v = st.v;
  slip(
    `<h2>Shout something</h2><p class="body">${v.voice === 3 ? "You have three good ones in you. After that you're just a noise." : v.voice ? `${plural(v.voice, 'good one')} left. Then you're just a noise.` : 'Your voice has gone. You can still wave.'}</p>${v.voice ? LV.SHOUTS.map(x => `<button class="pick" data-a="yell:${x.k}"><span>${esc(x.l)}<br><small class="soft" style="font-weight:450">${esc(x.d)}. Lasts ten minutes</small></span></button>`).join('') : ''}`,
    { done: resume }
  );
};
act.yell = k => {
  if (!st.v.voice) return;
  LV.shout(k, view());
  shut();
  sayIt(st.v.say.at(-1)[3]);
  scoreUp();
};
const planned = () => {
  const o = st?.T0;
  if (!st) return;
  st.T0 = null;
  if (o) {
    const n = st.v.T[st.me],
      ch = [...LV.differs(o.T, n), ...(o.T.sh === n.sh ? LV.told(o.T, n, st.v.xi[st.me], n.sh) : [])];
    if (ch.length) {
      LV.mark(
        ch.join(', ').replace(/^./, c => c.toUpperCase()),
        o.M,
        'plan',
        {
          a: dialsOf(o.T),
          b: dialsOf(n),
          ...view()
        }
      );
      if (!st.half) sayIt('You draw something in the air. Pat draws it again, properly.');
    }
  }
  scoreUp();
  resume();
};
/* what anybody standing there could see: the score, the legs, how many are left, and who's quicker than whom */
const view = () => {
  const v = st.v,
    M = v.M,
    me = st.me,
    q = (s, ps, a) => {
      const sl = SHAPES[v.T[s].sh].s,
        l = [...Array(11).keys()]
          .filter(j => j && M.on[s * 11 + j] && ps.includes(sl[j].p))
          .map(j => M.base[(s * 11 + j) * E.NA + a]);
      return l.length ? l.reduce((x, y) => x + y, 0) / l.length : 60;
    };
  return {
    d: M.g[me] - M.g[1 - me],
    legs: Math.round(legs(me)),
    men: [0, 1].map(k => [...Array(11).keys()].filter(j => M.on[(k ? 1 - me : me) * 11 + j]).length),
    pace: Math.round(q(1 - me, [7, 8, 9], E.AT.pac) - q(me, [2], E.AT.pac)),
    coh: Math.round(S.G.coh[v.T[me].sh] ?? 25)
  };
};
const dialsOf = t => Object.fromEntries(['sh', ...LV.DIFF.map(x => x[0])].map(k => [k, t[k] || 0]));
act.tacs = () => {
  const v = st.v,
    T = v.T[st.me];
  st.T0 ||= { T: { ...T }, M: LV.snap() };
  slip(
    `<h2>Change the plan</h2><div class="chips run" style="margin:12px -18px 6px;padding:0 18px">${SHAPES.map((s, k) => `<button class="chip" data-a="lsh:${k}" aria-pressed="${k === T.sh}">${s.n}</button>`).join('')}</div><button class="lnk" data-a="tellm">Tell one of them something</button><div style="margin-top:8px">${dials(T, 'ldial')}</div><div class="btns"><button class="btn" data-a="shut">${st.half ? 'Back to half-time' : 'Back to the match'}</button></div>`,
    { keep: !!$('.slip .stops'), done: planned }
  );
};
/* one man, and what you want him to do about it */
let ear = -1;
act.tellm = () => {
  const v = st.v,
    me = st.me,
    T = v.T[me],
    sl = SHAPES[T.sh].s;
  ear = -1;
  slip(
    `<h2>Tell who?</h2>${v.xi[me]
      .map((i, j) => {
        if (i < 0 || !v.M.on[me * 11 + j]) return '';
        const r = roleOf(T, j, sl[j].p),
          n = Object.values(T.ins?.[j] || {}).filter(Boolean).length;
        return `<button class="row pl" style="grid-template-columns:32px 1fr" data-a="ltell:${j}"><span class="pos">${POS[sl[j].p]}</span><span><b>${esc(name(i))}</b><small>${esc(ROLES[r].n)}${n ? `, and ${plural(n, 'thing')} you've told him` : ''}</small></span></button>`;
      })
      .join('')}<div class="btns"><button class="btn" data-a="tacs">Back to the plan</button></div>`,
    { done: planned }
  );
};
act.ltell = (j, keep) => {
  const v = st.v,
    T = v.T[st.me],
    sp = SHAPES[T.sh].s[(ear = +j)].p,
    r0 = roleOf(T, ear, sp);
  slip(
    `<h2>${esc(last(v.xi[st.me][ear]))}</h2><div class="chips" style="margin-top:10px">${rolesFor(sp)
      .map(r => `<button class="chip" data-a="lrole:${r}" aria-pressed="${r === r0}">${esc(ROLES[r].n)}</button>`)
      .join(
        ''
      )}</div><p class="soft" style="margin:9px 0 4px;font-size:14.5px">${esc(ROLES[r0].d)}</p>${askRows(T, ear, sp, 'lask')}<div class="btns two"><button class="btn alt" data-a="tellm">Somebody else</button><button class="btn" data-a="shut">${st.half ? 'Back to half-time' : 'Back to the match'}</button></div>`,
    { keep: keep === 1, done: planned }
  );
};
act.lrole = r => {
  const T = st.v.T[st.me],
    ro = { ...T.ro };
  if (r === plain(SHAPES[T.sh].s[ear].p)) delete ro[ear];
  else ro[ear] = r;
  LV.retactic(st.me, { ro }, true);
  act.ltell(ear, 1);
};
act.lask = (k, x) => {
  const T = st.v.T[st.me],
    o = { ...T.ins?.[ear], [k]: +x };
  if (!+x) delete o[k];
  LV.retactic(st.me, { ins: { ...T.ins, [ear]: o } }, true);
  act.ltell(ear, 1);
};
// ---------- Pat, at your elbow
function nudge() {
  if (st.fast || st.half || st.tip) return;
  const v = st.v,
    m = v.M.t / 60;
  if (m < (st.nx || 11) || v.M.half > 2) return;
  const x = PA.during(v, st.poss || [], (st.had ||= {}));
  if (!x) return;
  st.had[x.k] = m;
  st.nx = m + 7;
  st.tip = { ...x, m, h: v.M.half };
  tipUp();
}
function tipUp() {
  const e = $('#tip'),
    x = st?.tip;
  if (!e) return;
  $('#md')?.classList.toggle('tipped', !!x);
  e.innerHTML = x
    ? `<p><b>Pat:</b> “${esc(x.t)}”</p><div>${x.do ? `<button data-a="tipdo" class="p">${esc(x.do.l)}</button>` : ''}<button data-a="tipno" aria-label="Not now">Not now</button></div>`
    : '';
  $('#md')?.style.setProperty('--tip', (x ? e.offsetHeight : 0) + 'px');
}
act.hpdo = () => {
  const y = st.hp?.do;
  st.hp = null;
  /* through the same door as any other change, so it comes back here afterwards */
  if (y?.sub) {
    act.off(y.sub[0]);
    return act.onn(y.sub[1]);
  }
  st.tip = { do: y };
  act.tipdo();
  if (st.half) st.show();
};
act.tipno = () => {
  st.tip = null;
  tipUp();
};
act.tipdo = () => {
  const y = st.tip?.do,
    v = st.v,
    me = st.me;
  st.tip = null;
  tipUp();
  if (!y) return;
  if (y.sub) {
    outJ = y.sub[0];
    return act.onn(y.sub[1]);
  }
  const T = v.T[me],
    o = { T: { ...T }, M: LV.snap() },
    n = PA.doing(T, y),
    t = {};
  for (const k of [...LV.KEYS, 'ins', 'ro']) if (JSON.stringify(n[k] || 0) !== JSON.stringify(T[k] || 0)) t[k] = n[k];
  if (!Object.keys(t).length) return;
  LV.retactic(me, t, true);
  st.T0 = o;
  planned();
};
act.ldial = (k, v) => {
  LV.retactic(st.me, { [k]: +v }, true);
  act.tacs();
};
act.lsh = f => {
  LV.reshape(+f);
  act.tacs();
};
let outJ = null;
act.subs = () => {
  const v = st.v,
    me = st.me,
    left = v.max - v.used[me];
  if (left <= 0) return toast('No changes left. This is your lot.');
  outJ = null;
  const sl = SHAPES[v.T[me].sh].s;
  slip(
    `<h2>Who comes off?</h2><p class="soft" style="margin:4px 0 6px">${plural(left, 'change')} left</p>${v.xi[me]
      .map((i, j) => {
        const p = me * 11 + j;
        if (!v.M.on[p] || i < 0) return '';
        const [rt] = LV.rate(i);
        return `<button class="row pl" style="grid-template-columns:32px 1fr 62px 38px" data-a="off:${j}"><span class="pos">${POS[sl[j].p]}</span><span><b>${esc(name(i))}</b><small>${v.cards[i] === 'y' ? 'Booked. ' : ''}${v.M.fitk[p] < 1 ? '<span class="bad">Hurt</span>' : ''}</small></span><span>${bar(v.M.fit[p], 60, 74)}<small style="margin-top:2px">legs</small></span><b class="r num">${rt.toFixed(1)}</b></button>`;
      })
      .join('')}`,
    { done: resume }
  );
};
act.off = j => {
  const v = st.v,
    me = st.me,
    P = S.G.P;
  outJ = +j;
  const i = v.xi[me][outJ],
    sp = SHAPES[v.T[me].sh].s[outJ].p;
  const l = [...v.sub[me]].sort((a, b) => jobLevel(b, sp) - jobLevel(a, sp));
  slip(
    `<h2>${esc(last(i))} off. Who's on?</h2>${l.map(x => `<button class="row pl" style="grid-template-columns:34px 1fr 40px" data-a="onn:${x}"><span class="pos">${posS(x)}</span><span><b>${esc(name(x))}</b><small>${suits(x, sp) < 0.93 ? 'Out of position' : `Fresh. ${Math.floor(age(x))}`}</small></span><span class="lv r">${Math.round(jobLevel(x, sp))}</span></button>`).join('')}<div class="btns"><button class="btn alt sm" data-a="subs">Somebody else comes off</button></div>`,
    { keep: false, done: resume }
  );
};
act.onn = x => {
  x = +x;
  const v = st.v,
    me = st.me,
    P = S.G.P,
    M = v.M,
    p = me * 11 + outJ,
    out = v.xi[me][outJ],
    sp = SHAPES[v.T[me].sh].s[outJ]?.p;
  /* a double tap isn't two changes */
  if (outJ == null || sp == null || !v.sub[me].includes(x) || v.used[me] >= v.max) return shut();
  const b = LV.snap(),
    /* what you could see from where you were standing */
    info = {
      o: out,
      i: x,
      legs: Math.round(M.fit[p]),
      rt: out >= 0 ? LV.rate(out)[0] : 6,
      y: v.cards[out] === 'y' ? 1 : 0,
      hurt: M.fitk[p] < 1 ? 1 : 0,
      lo: out >= 0 ? Math.round(jobLevel(out, sp)) : 0,
      li: Math.round(jobLevel(x, sp)),
      oop: suits(x, sp) < 0.93 ? 1 : 0,
      sp,
      d: M.g[me] - M.g[1 - me]
    };
  LV.swap(me, outJ, x);
  LV.mark(`${last(x)} for ${last(out)}`, b, 'sub', info);
  outJ = null;
  st.view.names?.(v.xi);
  shut();
  if (!st.half) sayIt(`${last(x)} on for ${last(out)}.`);
  scoreUp();
};
async function hurtMan(r) {
  const v = st.v,
    me = st.me,
    i = r.i;
  if (v.used[me] >= v.max || !v.sub[me].length) {
    if (st.fast) return;
    sayIt(`${last(i)} is hurt, and there's nobody left. He's staying on one leg.`, 1);
    return wait(2000);
  }
  if (st.fast) return cover(r.p % 11);
  st.hold = 1;
  outJ = r.p % 11;
  act.off(outJ);
  $('.slip h2').textContent = `${last(i)} is hurt`;
  const b = $('.slip .btns');
  if (b) b.innerHTML = `<button class="btn alt sm" data-a="stay">Leave him on. He says he's fine</button>`;
  await free();
}
act.stay = () => {
  shut();
  sayIt("He says he's fine. He is not fine.");
};
/* you're not watching, so Pat does it: the best man for that job who's left */
function cover(j) {
  const v = st.v,
    me = st.me,
    P = S.G.P,
    sp = SHAPES[v.T[me].sh].s[j].p,
    c = [...v.sub[me]].sort((a, b) => jobLevel(b, sp) - jobLevel(a, sp))[0];
  if (c != null) LV.swap(me, j, c, 1);
}
// ---------- half-time
const STATS = [
  ['shot', 'Shots'],
  ['sot', 'On target'],
  ['xg', 'Goals the chances deserved'],
  ['corner', 'Corners'],
  ['foul', 'Fouls']
];
const statRows = () => {
  const me = st.me,
    p = LV.poss();
  /* home on the left, away on the right, us in our colours wherever we are */
  const col = k => (k === me ? 'var(--club)' : '#a9aeb0');
  const r = (l, a, b, f = x => Math.round(x)) => {
    const t = a + b || 1;
    return `<div style="padding:7px 0"><div style="display:flex;justify-content:space-between;font-size:15px"><b class="num">${f(a)}</b><span class="soft">${l}</span><b class="num">${f(b)}</b></div><div style="display:grid;grid-template-columns:${a + b ? Math.max(0.02, a / t) : 1}fr ${a + b ? Math.max(0.02, b / t) : 1}fr;gap:3px;margin-top:4px"><i style="height:6px;background:${a + b ? col(0) : '#a9aeb0'};border-radius:3px"></i><i style="height:6px;background:${a + b ? col(1) : '#a9aeb0'};border-radius:3px"></i></div></div>`;
  };
  return (
    `<div class="soft" style="display:flex;justify-content:space-between;font-size:13.5px"><span>${esc(st.h.s)}</span><span>${esc(st.a.s)}</span></div>` +
    r('Possession', p, 100 - p, x => x + '%') +
    STATS.map(([k, l]) => {
      const s = LV.stat(k);
      return r(l, s[0], s[1], k === 'xg' ? x => EY.tenths(x * 100) : undefined);
    }).join('')
  );
};
/* how it's going, for people who'd rather read it. The match waits */
act.nums = k => {
  if (!st?.v || st.over) return;
  if (typeof k === 'string') LK.tabTo(k);
  st.hold = 1;
  LK.numbers(st, statRows, resume);
};
act.livepics = () => {
  if (!st?.v) return;
  st.hold = 1;
  LK.open(EY.digest(st.v, st.me), { live: st, done: resume, back: 'nums' });
};
/* half-time is somewhere you stay until you send them out. Whatever else you open, you come back here */
async function half(et) {
  if (et || st.fast) return;
  whistle(1);
  st.hold = 1;
  st.half = 1;
  st.sums = 2 + (S.G.nish || 0);
  /* and Pat has had fifteen minutes to think about it as well */
  st.tip = null;
  tipUp();
  st.hp = PA.during(st.v, st.poss || [], (st.had ||= {}));
  if (st.hp) st.had[st.hp.k] = 45;
  $('#ck1').textContent = 'HT';
  st.show = () => {
    slip(halfPage(), {
      done: () => {
        if (!st) return;
        st.half = 0;
        st.hold = 0;
        st.t = Math.max(st.t || 0, 2700);
      }
    });
    nishHalf();
  };
  note();
  st.show();
  await free();
  if (st) note();
}
const halfPage = () => {
  const M = st.v.M;
  return `<h2>Half-time</h2><p style="font-size:20px;font-weight:700;margin:6px 0 4px">${esc(st.h.s)} ${M.g[0]}, ${esc(st.a.s)} ${M.g[1]}</p>${statRows()}<div id="htn" class="lap" style="margin:12px 0 4px">${st.htx || `<p style="margin-bottom:8px">Nish is counting.</p>${track('hp1', 1)}`}</div>${st.hp ? `<div class="fret"><p><b>Pat:</b> “${esc(st.hp.t)}”</p>${st.hp.do ? `<button class="chip" data-a="hpdo">${esc(st.hp.do.l)}</button>` : ''}</div>` : ''}${st.talked ? `<div class="said"><b>${esc(st.talked[0])}</b>${esc(st.talked[1])}</div>` : `<h3 class="sub">What do you say?</h3>${G_.TALKS.map(t => `<button class="pick" data-a="talkt:${t.k}"><span>${t.l}<br><small class="soft" style="font-weight:450">${t.d}</small></span></button>`).join('')}`}<div class="btns"><button class="btn" data-a="second">Second half</button><div class="btns two" style="margin:0"><button class="btn alt sm" data-a="subs">Change a man</button><button class="btn alt sm" data-a="tacs">Change the plan</button></div><button class="btn alt sm" data-a="nums">The numbers, and the pictures</button></div>`;
};
const pts = (a, b) => {
  const d = Math.round((a - b) * 100);
  return `${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)}`;
};
/* where we stand, and why it isn't what it was at kick-off. Every number comes from the same nights of matches */
async function nishHalf() {
  const v = st.v,
    me = st.me,
    s0 = st,
    put = h => {
      if (st !== s0) return;
      st.htx = h;
      const e = $('#htn');
      if (e) e.innerHTML = h;
    };
  if (st.htg === v.calls || st.hsum) return;
  if (st.h1 && st.sums <= 0) {
    st.htg = v.calls;
    return put(
      `${st.ht0}<p style="margin-top:8px;color:#dce8f1">He'd do it again for what you've just changed, but the laptops have to go in the fridge.</p>`
    );
  }
  const at = v.calls;
  st.hsum = 1;
  try {
    const M = E.clone(v.M);
    if (!st.h1) {
      const lvl = M.g[0] === M.g[1],
        k0 = await st.k0,
        n = lvl ? 1 : 2,
        now = await H.stands(M, me, v.dec, 400, (d, t) => ticker('hp1')(d, t * n), 5),
        flat = lvl ? now : await H.stands(H.even(M), me, v.dec, 400, (d, t) => ticker('hp1')(t + d, t * n), 5);
      if (st !== s0) return;
      st.h1 = now;
      const goals = now.w - flat.w,
        rest = k0 ? flat.w - k0.w : 0,
        tired = legs(me) - legs(1 - me),
        men = [0, 1].map(q => [...Array(11).keys()].filter(j => M.on[q * 11 + j]).length),
        up = rest > 0,
        /* a reason has to point the same way as the number */
        cause =
          men[me] !== men[1 - me] && men[me] > men[1 - me] === up
            ? up
              ? "they're a man short"
              : "we're a man short"
            : Math.abs(tired) > 2.5 && tired > 0 === up
              ? up
                ? 'our legs are better than theirs'
                : 'their legs are better than ours'
              : up
                ? "there's only half the time left for them to be better than us in"
                : "there's only half the time left to be better than them in",
        why = [];
      if (!lvl) why.push(`${M.g[me] > M.g[1 - me] ? 'Being in front' : 'Being behind'} is ${pts(goals, 0)} of it.`);
      if (k0 && Math.abs(rest) >= 0.02)
        why.push(`${lvl ? `It's moved ${pts(rest, 0)}` : `Take the goals away and it moves ${pts(rest, 0)}`}: ${cause}.`);
      put(
        `${wdl(now)}<p class="soft" style="margin-top:6px;font-size:13.5px">From here, over ${now.n} second halves. Win: ${span(now.w, now.sw)}.</p>${k0 ? `<p style="margin-top:7px;color:#dce8f1"><b>It was ${pct(k0.w)} at kick-off.</b> ${why.join(' ')}</p>` : ''}`
      );
      st.ht0 = st.htx;
      st.htg = at;
    } else {
      st.sums--;
      const e = $('#htn');
      if (e) e.innerHTML = `<p style="margin-bottom:8px">Again, with that.</p>${track('hp1', 1)}`;
      const now = await H.stands(M, me, v.dec, 400, ticker('hp1'), 5),
        was = st.h1,
        se = Math.hypot(now.sw, was.sw),
        d = now.w - was.w;
      if (st !== s0) return;
      put(
        `${wdl(now)}<p class="soft" style="margin-top:6px;font-size:13.5px">The same second halves, with your changes. Win: ${span(now.w, now.sw)}.</p><p style="margin-top:7px;color:#dce8f1"><b>It was ${pct(was.w)} before you changed anything.</b> ${Math.abs(d) < 1.96 * se ? "That's inside the wobble, so he won't say it's helped and he won't say it hasn't." : d > 0 ? 'He thinks that helps.' : "He thinks that's worse. He's looking at his shoes."}${st.sums ? '' : ' That was the last one. The laptops are smoking.'}</p>`
      );
      st.htg = at;
    }
  } catch (e) {
    console.warn(e);
    if (st === s0) {
      st.htg = at;
      put('<p>One of the laptops has gone. Nish says to trust your eyes.</p>');
    }
  } finally {
    s0.hsum = 0;
  }
  /* you changed something else while he was counting */
  if (st === s0 && st.half && st.htg !== v.calls) nishHalf();
}
const legs = s => {
  const M = st.v.M;
  let a = 0,
    n = 0;
  for (let j = 1; j < 11; j++)
    if (M.on[s * 11 + j]) {
      a += M.fit[s * 11 + j];
      n++;
    }
  return n ? a / n : 0;
};
act.talkt = k => {
  if (st.talked) return;
  const v = st.v,
    me = st.me,
    d = v.M.g[me] - v.M.g[1 - me],
    b = LV.snap(),
    q = G_.TALKS.find(q => q.k === k),
    /* the dressing room has made up its mind before you open your mouth, so there's no walking in twice */
    [t, x, ok] = G_.talk(k, d, st.fav, hash(v.seed & 0xffff, v.n + k.length), v.xi[me]);
  LV.lift(x);
  LV.mark(`Team talk: ${q.l.toLowerCase()}`, b, 'talk', {
    ...view(),
    k,
    ok: ok ? 1 : 0,
    fit: G_.suitsTalk(k, d, st.fav) ? 1 : 0
  });
  st.talked = [q.l, t];
  note();
  st.show();
};
act.second = () => {
  whistle();
  shut();
};
// ---------- twelve yards
async function pens() {
  const p = LV.penalties(),
    v = st.v;
  const row = (s, n) =>
    `<div style="display:flex;gap:7px;align-items:center;margin:7px 0;min-height:30px"><b style="width:52px">${esc(s ? st.a.k : st.h.k)}</b>${p.log
      .slice(0, n)
      .filter(x => x[0] === s)
      .map(
        x =>
          `<span style="width:20px;height:20px;border-radius:10px;background:${x[2] ? '#46c07e' : '#d8473c'};display:inline-block"></span>`
      )
      .join('')}</div>`;
  st.hold = 1;
  const say = n => {
    const x = p.log[n - 1];
    return x
      ? `${last(x[1])}: ${x[2] ? pick(['scores.', 'buries it.', 'sends the keeper the wrong way.', 'just creeps in.']) : pick(['saved!', 'over the bar.', 'hits the post!', 'the keeper guessed right.'])}`
      : "Pat can't look. Pat is describing the car park to you.";
  };
  for (let n = 0; n <= p.log.length; n++) {
    slip(`<h2>Penalties</h2>${row(0, n)}${row(1, n)}<p class="body" style="min-height:52px">${esc(say(n))}</p>`, { keep: n > 0 });
    if (n) p.log[n - 1][2] ? thump(0.7) : swell('ooh');
    await wait(n ? 1150 : 1700);
  }
  slip(
    `<h2>${p.a > p.b === (st.me === 0) ? 'You win on penalties' : 'Out on penalties'}</h2>${row(0, 99)}${row(1, 99)}<p class="body">${p.a}–${p.b}. ${p.a > p.b === (st.me === 0) ? "You run on to the pitch. You don't remember deciding to." : 'Nobody says anything on the bus until Watford.'}</p>`,
    { keep: true }
  );
  await wait(2200);
  st.hold = 0;
  shut();
  await wait(300);
}
// ---------- the whistle goes
function ft() {
  const G = S.G,
    v = st.v,
    me = st.me,
    day = G.day;
  st.over = 1;
  crowdOff();
  try {
    st.view.dispose();
  } catch {}
  const f = LV.finish(),
    M = v.M,
    g = [M.g[me], M.g[1 - me]],
    pw = v.pens ? v.pens.a > v.pens.b === (me === 0) : null,
    res = g[0] > g[1] ? 'W' : g[0] < g[1] ? 'L' : pw == null ? 'D' : pw ? 'W' : 'L',
    fr = G.cp[v.id].t === 'F';
  Object.assign(st, { res, g, f, day });
  const mine = (st.mine = f.rs.filter(x => x.s === me)),
    w = mine.filter(x => x.a[E.ST.goal] > 0);
  if (!fr && res === 'W' && g[0] - g[1] === 1 && w.length) G_.remember(w[0].i, 'hero');
  /* taken off before half-time with nothing wrong with him. He'll have noticed */
  for (const m of v.marks)
    if (m.kind === 'sub' && m.t < 2700 && !m.x.hurt && m.x.o >= 0 && hash(m.x.o, day) < 0.6) G_.remember(m.x.o, 'dropped');
  const pic =
    st.pics.filter(p => p.mine && !p.miss).at(-1) || (res === 'L' ? st.pics.filter(p => !p.miss).at(-1) : null) || st.pics.at(-1);
  if (pic) {
    const id = G.mid++;
    Save.putPic(id, pic.b);
    st.pic = URL.createObjectURL(pic.b);
    st.pi = pic;
    G.album.unshift({ id, d: day, cap: `${st.h.k} ${M.g[0]}–${M.g[1]} ${st.a.k}` });
    while (G.album.length > 40) {
      const x = G.album.pop();
      /* the ones stuck in a season review stay */
      if (!G.my.yrs?.some(y => y.pic === x.id)) Save.delPic(x.id);
    }
  }
  let story;
  try {
    const fa = facts(st);
    st.gs = fa.gs;
    st.dec = fa.dec;
    story = report(st, res, g, pw);
  } catch (e) {
    /* the paper can have a blank page. The season can't */
    console.error(e);
    st.gs ||= [];
    story = {
      h: res === 'W' ? 'They won' : res === 'L' ? 'They lost' : 'They drew',
      p: ['Our reporter was locked in the car park.'],
      cap: ''
    };
  }
  st.goals = st.gs.map(q => ({ s: q.s, i: q.i, e: q.e }));
  G.front = { d: day, h: story.h, p: story.p[0] };
  st.story = story;
  st.comp = compName(v.id, v.m);
  st.min = x => LV.minute(x.t, x.half);
  /* what he needs to know, from before the world moves on */
  const B = LG.book(),
    was = B.m.at(-1);
  st.sh0 = st.set.tac.sh;
  st.rest = was ? day - was.d : 9;
  st.changed = was && was.c === G.me ? v.start[me].filter(i => !was.xi.includes(i)).length : 0;
  try {
    st.pics2 = EY.digest(v, me);
    EY.keep(st.pics2);
  } catch (e) {
    console.warn(e);
  }
  if (!fr) LG.started(v.start[me]);
  RM.played(st);
  if (!fr)
    DY.match(st, {
      G: E.ST.goal,
      A: E.ST.asst,
      R: E.ST.red,
      opp: me ? v.m[1] : v.m[2],
      sc: `${g[0]}–${g[1]}`,
      comp: st.comp,
      last: v.q.t !== 'L' && !(v.q.t === 'E' && v.m[5] < 50) && v.q.rd?.at(-1)?.ties.length === 1
    });
  if (!fr)
    (G.post ||= []).push(
      ...TL.match({
        gs: st.gs,
        me,
        won: res === 'W',
        big: v.big || (v.q.t !== 'L' && v.q.rd?.at(-1)?.ties.length <= 2),
        last: v.q.t !== 'L' && v.q.rd?.at(-1)?.ties.length === 1,
        opp: me ? v.m[1] : v.m[2],
        xi: v.start[me].filter(i => i >= 0)
      })
    );
  st.hind = reckon(st, fr).catch(e => {
    if (e.message !== 'stopped') console.warn(e);
    return null;
  });
  S.live = 0;
  Save.rip();
  /* the world moves on a day before you've found your coat */
  G_.wrapMatch();
  Save.save();
  el().innerHTML = `<div class="newspage back"><div class="mast">The Gazette</div><div class="rule"><span>${fmtL(day)}</span><span>Back page</span></div><h2>${esc(story.h)}</h2><div class="spread ${st.pic ? '' : 'nopic'}">${st.pic ? `<div class="g-pic"><img class="ph" src="${st.pic}" alt="${esc(story.cap)}"><p class="cap">${esc(story.cap)}</p></div>` : ''}<div class="g-tale"><p class="res" style="font-weight:800;font-stretch:76%;font-size:24px;line-height:1.05;margin:4px 0 8px">${esc(st.h.s)} ${M.g[0]}, ${esc(st.a.s)} ${M.g[1]}${v.pens ? ` <small>(${v.pens.a}–${v.pens.b} on penalties)</small>` : ''}</p><div class="txt">${story.p.map(p => `<p>${esc(p)}</p>`).join('')}</div></div><div class="g-marks"><h3 class="sub">Marks out of ten</h3>${mine
    .sort((a, b) => b.r - a.r)
    .map(
      x =>
        `<button class="row" style="grid-template-columns:1fr auto 40px;min-height:42px;border-color:#c9c7c0" data-a="man:${x.i}"><b>${esc(name(x.i))}</b><small>${[x.a[E.ST.goal] ? plural(x.a[E.ST.goal], 'goal') : '', x.a[E.ST.asst] >= 1 ? plural(Math.round(x.a[E.ST.asst]), 'assist') : '', x.a[E.ST.red] ? 'sent off' : x.a[E.ST.yel] ? 'booked' : '', v.who[x.i].on ? `on after ${v.who[x.i].on}` : ''].filter(Boolean).join(', ')}</small><b class="r num">${x.r.toFixed(1)}</b></button>`
    )
    .join(
      ''
    )}</div><div class="g-nums"><h3 class="sub">The numbers</h3>${statRows()}</div></div><div class="btns"><button class="btn" data-a="hindp">See it with hindsight</button>${st.pics2 ? '<button class="btn alt" data-a="ftpics">The match in pictures</button>' : ''}<button class="btn alt" data-a="mddone">Back to the desk</button></div></div>`;
}
/* the laptops start as soon as the whistle goes, and carry on wherever you go */
const tell = x => {
  const j = S.job;
  if (!j) return;
  j.p = x;
  const e = $('#hpp'),
    f = $('#hqp');
  if (e && st === j.s0) {
    e.firstChild.style.transform = `scaleX(${x})`;
    e.lastChild.textContent = `${Math.round(x * 100)}%`;
  }
  if (f) f.textContent = `Nish is on the last match: ${Math.round(x * 100)}%`;
};
/* what he'd need to start again, if somebody turned the phone off */
const bag = s0 => {
  const v = s0.v,
    o = {
      cid: S.G.cid,
      s0: {
        me: s0.me,
        day: s0.day,
        res: s0.res,
        g: s0.g,
        gs: s0.gs,
        dec: s0.dec,
        fav: s0.fav,
        f: s0.f,
        sh0: s0.sh0,
        rest: s0.rest,
        changed: s0.changed,
        goals: s0.goals,
        mine: s0.mine,
        snaps: s0.snaps.map(x => ({ t: x.t, g: x.g, M: x.M })),
        pre: s0.pre.map(x => ({ k: x.k, what: x.what, x: x.x, M: x.M })),
        M0: s0.M0,
        pics2: s0.pics2,
        ids: [s0.op.id, s0.h.id, s0.a.id],
        v: {
          id: v.id,
          dec: v.dec,
          marks: v.marks,
          start: v.start,
          T0: v.T0,
          T: v.T,
          who: v.who,
          log: v.log,
          fr: v.q.t === 'F' ? 1 : 0,
          lg: v.q.t === 'L' ? 1 : 0,
          foe: v.foe && { t: { sh: v.foe.t?.sh } },
          M: E.clone(v.M)
        }
      }
    };
  return Save.put('job', o).catch(() => 0);
};
/* nothing's written down while there's a match on, so his notes stay out until it's over */
const put = G => {
  if (S.G !== G) return;
  if (S.live) return void setTimeout(put, 4000, G);
  Save.save().then(() => S.job || Save.del('job'));
};
async function reckon(s0, fr, again) {
  const G = S.G,
    { v, me } = s0,
    tg = 'm' + s0.day + '-' + s0.op.id;
  /* one report for one match, however many times anybody asks */
  if (!fr && LG.book().m.some(m => m.d === s0.day && m.o === s0.op.id && m.c === G.me)) {
    if (again) Save.del('job');
    return null;
  }
  if (S.job) H.halt(S.job.tg);
  const job = (S.job = { p: 0, s0, tg, fr }),
    sn = s0.snaps.filter((x, k, a) => x.g || a.length < 16 || k % 2 === 0 || k === a.length - 1),
    worst = s0.mine.filter(x => x.m > 60 && G.P.p1[x.i]).sort((a, b) => a.r - b.r)[0],
    ask = !again && worst && worst.r < 6.3 && v.start[me].includes(worst.i),
    /* who else could have had the shirt has to be settled today: tomorrow half of them are somewhere else */
    buys = fr || again ? [] : H.signings(v, s0.M0),
    alt = ask ? H.instead(v, s0.M0, worst.i) : null;
  if (!again) bag(s0);
  let r;
  try {
    r = await H.look(v.marks, sn, me, v.dec, s0.pre, x => S.job === job && tell(x), tg);
  } catch (e) {
    if (S.job === job) S.job = null;
    Save.del('job');
    throw e;
  }
  if (S.G !== G) return null;
  if (!fr) r.all = tally(r, s0);
  else r.all = LG.words(r, s0);
  r.rep = VD.build(r, s0, fr);
  VD.keep(r.rep);
  put(S.G);
  if (S.job === job) S.job = null;
  if (st !== s0) {
    /* you've gone back to work. He leaves it on the desk */
    G.rdy = 1;
    toast('Nish has finished. It’s on the laptop.');
    act.tabre?.();
  }
  /* these are extras, so nobody waits for them */
  s0.more = (async () => {
    if (!again && v.foe?.did?.length) {
      const f = {
        did: v.foe.did,
        n: v.foe.mgr,
        ...(await H.pair(H.theirs(v, s0.M0), s0.M0, me, v.dec, { seed: 41, max: 560, tg }))
      };
      r.rep.foe = `<div class="call"><div><b>${esc(f.n || 'The other manager')}</b><b style="color:${HC(f)}">${LG.sg(f.d)}</b></div><p>${f.did.map(x => esc(x.t) + '.').join(' ')} ${
        f.none || !f.maybe
          ? pick(['It made no difference that I can find.', "I can't see that it did anything, for him or for us."])
          : f.d < 0
            ? `${f.sure ? 'It worked' : 'It probably worked'}: ${pct(f.wa)} for us without it, ${pct(f.wb)} with it.`
            : `${f.sure ? 'It helped us' : 'It probably helped us'}, ${pct(f.wa)} to ${pct(f.wb)}. We should write and thank him.`
      }</p></div>`;
    }
    if (alt) {
      const g = { ...alt, ...(await H.pair(s0.M0, alt.M, me, v.dec, { seed: 77, max: 560, tg })) };
      r.rep.rg = `<div class="call"><div><b>What if you'd started ${esc(last(g.inn))}?</b><b style="color:${HC(g)}">${LG.sg(g.d)}</b></div><p>Instead of ${esc(last(g.bad))}, from kick-off: ${pct(g.wa)} to win becomes ${pct(g.wb)}. ${g.none || !g.maybe ? 'Same thing. Sleep well.' : g.d > 0 ? 'You knew that. Now.' : 'Worse. You were right all along.'}</p></div>`;
    }
    for (const b of buys) {
      const x = await H.pair(b.M, s0.M0, me, v.dec, { seed: 55, max: 560, tg });
      if (S.G === G) LG.sign(b.i, x);
    }
    if (S.G === G) Save.save();
  })().catch(e => e.message === 'stopped' || console.warn(e));
  return r;
}
/* the phone went off before he'd finished: pick it up where he put it down */
export async function resumeJob() {
  const b = await Save.get('job').catch(() => null);
  if (!b || S.job) return;
  if (b.cid !== S.G?.cid || S.G.day - b.s0.day > 40) return Save.del('job');
  const s = b.s0,
    s0 = { ...s, op: C(s.ids[0]), h: C(s.ids[1]), a: C(s.ids[2]), min: x => LV.minute(x.t, x.half) };
  reckon(s0, !!s.v.fr, 1).catch(e => {
    if (e.message !== 'stopped') console.warn(e);
    Save.del('job');
  });
}
act.hqstop = () => {
  const j = S.job;
  if (!j) return;
  S.job = null;
  PP.did('nish', -4, 'You told him to stop halfway through');
  H.halt(j.tg);
  Save.del('job');
  toast('He’s put it down. That one won’t be in the book.');
  if (st && st === j.s0) return act.mddone();
  act.tabre?.();
  if (open_()) act.hs();
};
act.mddone = () => {
  const d = st.done;
  if (st.pic) setTimeout(u => URL.revokeObjectURL(u), 5000, st.pic);
  close();
  LV.drop();
  d();
};
// ---------- hindsight
const HC = x => (x.sure && !x.none ? (x.d > 0 ? '#7fe0a6' : '#ff9f94') : '#dce8f1');
act.hindp = async () => {
  const s0 = st,
    e = el();
  e.innerHTML = `<div class="sheetpage walnut hindpage"><div class="lap" id="hp"><h3 style="font-size:26px">Hindsight</h3><p style="margin:8px 0 16px">Nish is playing the match again without you in it. ${st.v.marks.length + st.pre.length > 5 ? 'You did a lot, so it takes a moment.' : "It won't take long."} You don't have to wait. He'll leave it on your laptop.</p><div class="prog" id="hpp"><i style="transform:scaleX(${S.job?.p || 0})"></i><span>${Math.round((S.job?.p || 0) * 100)}%</span></div><div class="btns"><button class="btn" data-a="mddone">Back to the desk. Tell me when it's done</button>${st.pics2 ? '<button class="btn alt" data-a="ftpics">Look at the pictures while you wait</button>' : ''}<button class="lnk" data-a="hqstop" style="color:#8fa5b5">Tell him not to bother</button></div></div></div>`;
  let r = null;
  try {
    r = await st.hind;
  } catch {}
  if (st !== s0) return;
  const p = $('#hp');
  if (!p) return;
  if (!r?.rep) {
    p.innerHTML =
      '<h3>Hindsight</h3><p style="margin:10px 0">The laptops overheated. We\'ll never know.</p><div class="btns"><button class="btn" data-a="mddone">Back to the desk</button></div>';
    return;
  }
  S.G.rdy = 0;
  const h = VD.page(r.rep, 1);
  p.innerHTML = `<div class="h-l"><h3 style="font-size:26px">Hindsight</h3>${h.top}${h.left}</div><div class="h-r">${h.right}<div class="btns">${st.pics2 ? '<button class="btn alt" data-a="ftpics">The match in pictures</button>' : ''}<button class="btn" data-a="mddone">Back to the desk</button></div></div>`;
  graph($('#wl'), r.rep);
  await st.more;
  if (st !== s0) return;
  for (const [q, k] of [
    ['#hfo', 'foe'],
    ['#hrg', 'rg']
  ])
    if ($(q)) $(q).innerHTML = r.rep[k] || '';
};
/* an old report, off the pile */
act.rep = n => {
  const l = VD.list();
  if (typeof n === 'string' && l[+n] && !l[+n].rd_) {
    l[+n].rd_ = 1;
    PP.did('nish', 1.6, 'You read one of his reports to the end');
  }
  if (typeof n !== 'string' || !l[+n])
    return slip(
      `<div class="lap hsb"><h3 style="font-size:23px">The reports</h3><p class="soft">The last five.</p>${l.map((b, k) => `<button class="sumr" style="width:100%;text-align:left" data-a="rep:${k}"><span>${esc(VD.title(b))}<br><small class="soft">${fmt(b.d)}. ${plural(b.all.length, 'decision')}</small></span><b>${LG.sg(b.pre + b.inn)}</b></button>`).join('') || '<p class="empty">None yet.</p>'}<div class="btns"><button class="btn alt sm" data-a="hs">Back to the book</button></div></div>`,
      { cls: 'dark' }
    );
  const b = l[+n],
    h = VD.page(b, 0),
    d = EY.list().findIndex(d => d.d === b.d && d.o === b.o);
  if (!+n) S.G.rdy = 0;
  slip(
    `<div class="lap hsb"><h3 style="font-size:23px">Hindsight</h3>${h.top}<div class="btns"><button class="btn alt sm" data-a="${b.rec[1]}">Do something about it</button>${d >= 0 ? `<button class="btn alt sm" data-a="eyes:${d}">The match in pictures</button>` : ''}</div>${h.right}${h.left}<div class="btns"><button class="btn alt sm" data-a="rep">The other reports</button><button class="btn alt sm" data-a="hs">Back to the book</button></div></div>`,
    { cls: 'dark', done: () => act.tabre?.() }
  );
  graph($('#wl'), b);
};
/* the same few minutes, from the roof: the next good chance after you did it */
act.vnext = (t, h) => {
  const F = st?.v?.M.fr;
  if (!F) return;
  let hf = 1,
    p = -1,
    to = -1;
  const good = new Set([E.EV.GOAL, E.EV.SAVE, E.EV.POST, E.EV.WIDE]);
  F.some((f, k) => {
    if (f.t < p - 20) hf++;
    p = f.t;
    if ((hf > +h || (hf === +h && f.t >= +t)) && good.has(f.e) && (f.e === E.EV.GOAL || f.x?.xg > 0.09)) {
      to = k;
      return true;
    }
    return hf === +h && f.t > +t + 900;
  });
  if (to < 1 || !good.has(F[to].e)) return toast('Nothing worth filming for a quarter of an hour. That was the football.');
  let a = to;
  while (a > 0 && to - a < 7 && F[a].t > F[to].t - 26 && F[a - 1].t <= F[a].t) a--;
  LK.roll(
    F,
    a,
    to,
    { kits: st.kits, me: st.me },
    `${LV.minute(F[to].t, hf)}' ${name(LV.V ? LV.pid(F[to].a) : -1) || ''}`,
    'shut'
  );
};
act.ftpics = () => LK.open(st.pics2, { live: st });
/* what your calls were worth goes in the book */
function tally(r, s) {
  const h = S.G.hs,
    all = LG.enter(r, s);
  for (const x of all) {
    h.n++;
    h.pts += x.d;
    if (s.v.q?.t === 'L' || s.v.lg) h.lp = (h.lp ?? h.pts - x.d) + x.d;
    const gl = `${x.t ? `${LV.minute(x.t, x.half)}', ` : ''}against ${s.op.s}`,
      e = { d: x.d, t: `${x.what} (${gl}): ${sgn2(x.d)} points` };
    h.log.unshift({ w: x.what, d: x.d, g: gl });
    if (!x.sure) continue;
    if (!h.best || x.d > h.best.d) h.best = e;
    if (!h.worst || x.d < h.worst.d) h.worst = e;
    if (x.d > 0 && !(h.sb?.d >= x.d)) h.sb = e;
    if (x.d < 0 && !(h.sw?.d <= x.d)) h.sw = e;
  }
  h.log.length = Math.min(40, h.log.length);
  return all;
}
export function graph(c, b) {
  if (!c) return;
  const x = c.getContext('2d'),
    W_ = c.width,
    H_ = c.height,
    T = Math.max(5700, ...b.line.map(p => p[0])),
    X = t => 46 + (t / T) * (W_ - 60),
    Y = v => H_ - 34 - v * (H_ - 54);
  x.font = '600 20px Archivo';
  x.fillStyle = '#7f95a5';
  x.strokeStyle = '#24394a';
  x.lineWidth = 2;
  for (const v of [0, 0.5, 1]) {
    x.beginPath();
    x.moveTo(46, Y(v));
    x.lineTo(W_ - 14, Y(v));
    x.stroke();
    x.fillText(v * 100 + '', v === 1 ? 4 : v ? 14 : 24, Y(v) + 7);
  }
  for (const m of [15, 30, 45, 60, 75, 90]) x.fillText(m + "'", X(m * 60) - 14, H_ - 8);
  const pts = b.line.concat([[b.T, b.res === 'W' ? 1 : 0]]);
  x.strokeStyle = '#69d39c';
  x.lineWidth = 5;
  x.lineJoin = 'round';
  x.beginPath();
  pts.forEach((p, k) => (k ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1]))));
  x.stroke();
  const at = t => {
    const k = pts.findIndex(p => p[0] >= t);
    if (k < 1) return pts.at(k ? -1 : 0)[1];
    const [a, b] = [pts[k - 1], pts[k]];
    return b[0] > a[0] ? a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]) : b[1];
  };
  for (const [gt, mine] of b.gl) {
    x.fillStyle = mine ? '#fff' : '#ff8a7d';
    x.beginPath();
    x.arc(X(gt), Y(at(gt)), 9, 0, 7);
    x.fill();
  }
  for (const o of b.out) {
    x.fillStyle = '#ffd35c';
    const a = X(o),
      q = Y(at(o));
    x.beginPath();
    x.moveTo(a, q - 12);
    x.lineTo(a + 11, q);
    x.lineTo(a, q + 12);
    x.lineTo(a - 11, q);
    x.fill();
  }
}
