// The desk, the dressing room, the market, the league and everybody in them.
import {
  S,
  C,
  L,
  F,
  POS,
  PI,
  PNAME,
  age,
  name,
  last,
  short,
  fmt,
  fmtL,
  fmtY,
  dow,
  dom,
  month,
  year,
  LDAY,
  LMON,
  MON,
  DAY,
  clamp,
  money,
  value,
  yrsLeft,
  fairWage,
  fitNow,
  isMe,
  suits,
  quals,
  ATN,
  habit,
  HNAME,
  seasonOf,
  seasonName,
  sum,
  hash,
  ymd,
  roundM,
  roundW,
  START,
  Cap
} from './core.js';
import { SHAPES, HURT, avgRat, eff } from './squad.js';
import * as Z from './season.js';
import * as W from './life.js';
import * as G_ from './game.js';
import {
  $,
  $$,
  esc,
  act,
  page,
  paint,
  dress,
  slip,
  shut,
  toast,
  seg,
  lev,
  bar,
  dots,
  club,
  mini,
  cloth,
  blank,
  moodWord,
  posN,
  posS,
  plural,
  colours,
  kitFor,
  at
} from './ui.js';
import { chalk } from './chalk.js';
import { fit } from './fit.js';
import * as Save from './save.js';
export const V = {
  tab: 'desk',
  team: 'room',
  mkt: 'frank',
  wld: 'table',
  lg: null,
  f: { pos: null, max: null, can: true, free: false, end: false, q: '' }
};
export const wood = () => {
  const G = S.G;
  return G.me < 0 ? 'formica' : C(G.me).rep < 63 ? 'formica' : C(G.me).rep < 81 ? 'oak' : 'walnut';
};
export const compName = (id, m) => {
  const q = S.G.cp[id];
  if (!q) return '';
  if (q.t === 'L' || q.t === 'F') return q.name;
  if (q.t === 'E' && m[5] < 50) return `${q.name}, league phase`;
  const r = q.rd?.find(r =>
    r.ties.some(t => {
      const k = q.m.indexOf(m);
      return t[2] === k || t[3] === k;
    })
  );
  return q.name + (r ? ', ' + r.n.toLowerCase() : '');
};
const opp = m => (isMe(m[1]) ? m[2] : m[1]),
  when = d => {
    const n = d - S.G.day;
    return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n < 7 ? LDAY[dow(d)] : fmt(d);
  };
const CAPN = s => s.replace(/^./, c => c.toUpperCase());
// ---------- the desk
export function desk() {
  const G = S.G,
    d = G.day,
    k = G.me < 0 ? null : C(G.me);
  const cal = `<div class="cal"><b>${LDAY[dow(d)]}</b><strong>${dom(d)}</strong><span>${LMON[month(d) - 1]}</span></div>`;
  const un = G_.unread(),
    m = un.find(x => x.ch && !x.done) || un[0];
  let fx = '';
  if (k) {
    const n = Z.nextFor(G.me);
    if (n) {
      const o = C(opp(n.m)),
        h = isMe(n.m[1]);
      fx = `<button class="fix paper" data-a="prep"><small>${esc(compName(n.id, n.m))}</small><div class="vs">${blank(o.kit, 170, 1)}<h2>${esc(o.s)}</h2></div><p>${when(n.m[0])}, ${h ? 'at home' : 'away'}<br><span class="soft">${esc(G_.stands(o.id))}</span></p>${n.id === 'FRI' && G_.opener() ? `<p class="soft">Season starts ${fmt(G_.opener().m[0])}</p>` : ''}${G.reh?.k === n.k && G.reh.id === n.id && G.reh.w != null ? `<div class="hand">Nish says ${Math.round(G.reh.w * 100)}% we win</div>` : ''}</button>`;
    } else
      fx = `<div class="fix paper"><small>No fixtures</small><h2 class="cond">The season is over</h2><p>Keep blowing the whistle and the next one starts ${Z.turns(k.lg) ? 'on 1 July' : 'just after Christmas'}.</p></div>`;
  } else
    fx = `<button class="fix paper" data-a="jobs"><small>Situations vacant</small><div class="vs" style="grid-template-columns:1fr"><h2>${G.jobs.length ? plural(G.jobs.length, 'job') + ' going' : 'Nothing today'}</h2></div><p>Ring somebody before the biscuits run out.</p></button>`;
  const post = m
    ? letter(m, un.length)
    : `<div class="letter paper k-pat"><div class="from"><b>${G.me < 0 ? 'The kitchen table' : 'Pat Dunmore'}</b></div><h3>Nothing on the desk</h3><p>${G.me < 0 ? 'The phone is on. You checked.' : "I don't like it. Blow the whistle before something hears us."}</p></div>`;
  const hls = headlines(),
    hl = hls[0],
    al = G.album[0],
    big = fit.two || fit.wide,
    lc = G.hs.log[0];
  const hon = G.my.hon;
  return (
    paint(`<section class="desk ${wood()}"><h1 class="vh" style="position:absolute;left:-9999px">Your desk</h1><div class="top">${cal}${fx}</div><div class="post">${un.length > 2 ? '<div class="peek" style="transform:rotate(-1.900deg) translate(3px,5px)"></div>' : ''}${un.length > 1 ? '<div class="peek" style="transform:rotate(1.300deg) translate(-2px,3px)"></div>' : ''}${post}</div>
  <div class="things"><button class="thing gaz" data-a="gaz" style="box-shadow:var(--shade)"><div class="mast">The Gazette</div><h3>${esc(hl.h)}</h3><p>${esc(hl.p)}</p>${big && hls[1] ? `<h3 class="two">${esc(hls[1].h)}</h3><p>${esc(hls[1].p)}</p>` : ''}</button>${k ? `<button class="thing folder" data-a="club"><b>${esc(k.s)}</b><span>${esc(G.aim.s)}</span><span>Board: ${G_.mood(G.bd).toLowerCase()}</span></button>` : `<button class="thing folder" data-a="career"><b>Your CV</b><span>${plural(G.my.p || sum(G.my.clubs.map(c => c.p)), 'match', 'matches')}</span></button>`}
  <button class="thing tea" data-a="tea" aria-label="Your tea"><img class="mug" src="img/mug.webp" alt="" width="330" height="314"></button><button class="thing pola" data-a="album"><span class="im" data-pic="${al?.id || ''}" style="${al ? '' : 'background:#39483d url(img/hero.webp) 50% 62%/cover'}"></span><span>${al ? esc(al.cap) : 'Photos go here'}</span></button>
  <button class="thing cbt" data-a="cab" aria-label="Trophies">${
    hon.length
      ? `<div class="cups">${[...new Set(hon.map(h => h.art))]
          .slice(0, 3)
          .map(a => `<img src="img/cup_${a}.webp" alt="">`)
          .join('')}</div>`
      : '<img class="keys" src="img/keys.webp" alt="" width="300" height="296">'
  }</button><button class="thing lap hs" data-a="hs"><h3>Hindsight</h3><p>${G.hs.n ? `Your calls: ${sgn(G.hs.pts)} points this season` : 'Nish is waiting for you to make a decision'}</p>${big && lc ? `<p style="margin-top:6px">Last one: ${esc(lc.w)}, ${sgn2(lc.d)}</p>` : ''}</button></div></section>`),
    pics()
  );
}
export const sgn = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1);
export async function pics(root = page()) {
  for (const e of $$('[data-pic]', root)) {
    if (!e.dataset.pic) continue;
    const b = await Save.getPic(e.dataset.pic);
    e.style.background = b ? `#223 url(${URL.createObjectURL(b)}) center/cover` : '#39483d url(img/hero.webp) 50% 62%/cover';
  }
}
const keyOf = m =>
  ({ pat: 'pat', sheila: 'sheila', nish: 'nish', frank: 'frank', anneke: 'anneke', pike: 'pike', bev: 'bev', chair: 'chair' })[
    m.from
  ] || 'letter';
const letter = (m, n) =>
  `<button class="letter paper k-${keyOf(m)}" data-a="mail:${m.id}">${n > 1 ? `<span class="more">${n}</span>` : ''}<span class="from"><b>${esc(G_.who(m.from))}</b><span>${fmt(m.d)}</span></span><h3>${esc(m.t)}</h3><p>${esc(m.b)}</p>${m.ch && !m.done && (fit.two || fit.wide) ? '<span class="hand">Wants an answer</span>' : ''}</button>`;
let kept = null;
act.mail = id => {
  const m = G_.item(+id);
  if (!m) return;
  const G = S.G;
  kept = m;
  if (!m.ch) m.read = 1;
  const rep = m.rep && m.i != null ? report(m.i) : '';
  slip(
    `<div class="from"><b>${esc(G_.who(m.from))}</b><span style="margin-right:42px">${fmt(m.d)}</span></div><h2 style="margin-top:8px">${esc(m.t)}</h2><div class="body">${esc(m.b)}</div>${rep}${m.said ? `<div class="said">${m.said[0] ? `<b>${esc(m.said[0])}</b>` : ''}${esc(m.said[1])}</div>` : m.ch ? `<div style="margin-top:12px">${m.ch.map((c, k) => `<button class="pick" data-a="ans:${m.id}:${k}">${esc(c[0])}</button>`).join('')}</div>` : ''}<div class="btns">${m.i != null && !m.rep ? `<button class="btn alt sm" data-a="man:${m.i}">Look at ${esc(last(m.i))}</button>` : ''}${m.rep ? `<button class="btn sm" data-a="man:${m.i}">See him, and make an offer</button>` : ''}${m.go === 'deal' ? `<button class="btn sm" data-a="deal:${m.i}">Carry on</button>` : ''}${m.go === 'contracts' ? '<button class="btn sm" data-a="contracts">Talk contracts</button>' : ''}${m.go === 'year' ? `<button class="btn sm" data-a="year:${m.yr}">See the season</button>` : ''}${m.ids ? m.ids.map(i => `<button class="btn alt sm" data-a="man:${i}">${esc(name(i))}, ${PNAME[POS[G.P.p1[i]]].toLowerCase()}</button>`).join('') : ''}</div>`,
    {
      cls: 'k-' + keyOf(m),
      done: () => {
        if (V.tab === 'desk') desk();
        nav();
      }
    }
  );
  /* unfolded, you can see the pile it came off, so take it off the pile */
  if (fit.two && V.tab === 'desk') {
    desk();
    nav();
  }
};
act.ans = (id, k, t) => {
  const m = G_.item(+id);
  t?.classList?.add('ticked');
  const was = S.G.me;
  G_.answer(m, +k);
  setTimeout(() => {
    if (S.G.me !== was) {
      colours(S.G.me);
      shut();
      V.tab = 'desk';
      desk();
      nav();
      return;
    }
    act.mail(id);
  }, 180);
  Save.save();
};
const report = i => {
  const q = quals(i).slice(),
    P = S.G.P,
    a = P.ab[i] / 10,
    gk = P.p1[i] === 0;
  const ks = gk ? [16, 17, 5, 12] : [...Array(15).keys()];
  const r = ks.map(k => [k, q[k] - a]).sort((x, y) => y[1] - x[1]);
  return `<div class="three"><div>${lev(i)}<small style="display:block">Level</small></div><div><b>${Math.floor(age(i))}</b><small>Age</small></div><div><b>${P.club[i] < 0 ? 'Free' : money(W.ask(i))}</b><small>Asking price</small></div></div><p><b>Good at:</b> ${r
    .slice(0, 3)
    .map(x => ATN[x[0]].toLowerCase())
    .join(', ')}. <b>Not so good:</b> ${r
    .slice(-2)
    .map(x => ATN[x[0]].toLowerCase())
    .join(', ')}.${habit(i) >= 0 ? ` ${HNAME[habit(i)]}.` : ''}</p>`;
};
let tea = 0;
act.tea = () => {
  const T = [
    'You drink some tea.',
    'More tea. Good for thinking.',
    'You could stop any time.',
    'Sheila has brought another one without being asked.',
    'That was the pen pot.'
  ];
  toast(T[Math.min(T.length - 1, tea++)]);
};
// ---------- the paper
export function headlines() {
  const G = S.G,
    o = [];
  const A = c => C(c)?.s || '',
    my = G.me >= 0 ? C(G.me).lg : G.my.clubs.length ? C(G.my.clubs.at(-1).c).lg : 'ENG1',
    near = c => C(c)?.lg === my || (C(c)?.rep || 0) > 79;
  /* only news somebody here would read */ for (let k = G.news.length - 1; k >= 0 && o.length < 14; k--) {
    const x = G.news[k];
    if (G.day - x.d > 21) break;
    if (x.c != null && !near(x.c)) continue;
    const h = hash(x.d * 7 + (x.c || 0), 3);
    if (x.k === 'sack')
      o.push({
        d: x.d,
        h: [`${A(x.c)} sack ${lastN(x.n)}`, `${lastN(x.n)} out at ${A(x.c)}`, `Taxi for ${lastN(x.n)}`][(h * 3) | 0],
        p: `${x.n} is out of work after a run that ${A(x.c)} described as “a run”.`
      });
    else if (x.k === 'hire')
      o.push({ d: x.d, h: `${A(x.c)} turn to ${lastN(x.n)}`, p: `${x.n} says there is “a lot to work with”. There always is.` });
    else if (x.k === 'poach')
      o.push({
        d: x.d,
        h: [`${A(x.to)} take ${lastN(x.n)}`, `${lastN(x.n)} leaves ${A(x.c)} for ${A(x.to)}`][(h * 2) | 0],
        p: `${A(x.to)} liked what ${x.n} had done at ${A(x.c)}, so they've taken him, and his tracksuit. ${A(x.c)} are looking for a manager.`
      });
    else if (x.k === 'leave')
      o.push({ d: x.d, h: `${lastN(x.n)} walks away`, p: `${x.n} has left ${A(x.c)} to spend more time with his family. His family have asked for details.` });
    else if (x.k === 'champ')
      o.push(
        Z.LGX[x.id]?.first
          ? { d: x.d, h: `${A(x.c)} finish top`, p: `${G.cp[x.id]?.name || ''}: first in the table. Now they have to do it all again in the play-offs.` }
          : { d: x.d, h: `${A(x.c)} are champions`, p: `${G.cp[x.id]?.name || ''}: done and dusted.` }
      );
    else if (x.k === 'cupwon' && x.c != null)
      o.push({ d: x.d, h: `${A(x.c)} win it`, p: `${G.cp[x.id]?.name || ''} winners. The ribbon is already in a puddle.` });
    else if (x.k === 'retire')
      o.push({ d: x.d, h: `${lastN(x.n)} hangs them up`, p: `${x.n} retires, and his knees put out a statement.` });
  }
  for (let k = G.deals.length - 1; k >= 0 && G.day - G.deals[k][0] < 8; k--) {
    const [d, i, a, b, f] = G.deals[k];
    if (
      isMe(a) ||
      isMe(b) ||
      f > 4e7 ||
      (f > 3e6 && ((a >= 0 && C(a).lg === my) || (b >= 0 && C(b).lg === my))) ||
      (f > 1.2e7 && ((a >= 0 && near(a)) || (b >= 0 && near(b))))
    )
      o.push({
        d,
        v: f,
        h: `${last(i)} to ${b < 0 ? 'nobody' : A(b)}`,
        p: `${name(i)} has left ${a < 0 ? 'the queue' : A(a)}${f ? ` for ${money(f)}` : ' for nothing'}.`
      });
  }
  if (G.front && G.day - G.front.d < 6) o.unshift({ ...G.front, d: 1e6 });
  o.sort((x, y) => y.d - x.d || (y.v || 0) - (x.v || 0));
  const q = G_.summer() && G_.opener();
  if (q) {
    const n = q.m[0] - G.day,
      w = Math.round(n / 7),
      h = q.m[1] === G.me,
      a = C(h ? q.m[2] : q.m[1]),
      fav = [...L(C(G.me).lg).teams].map(C).sort((x, y) => x.exp - y.exp);
    o.push(
      {
        d: G.day,
        h:
          n > 10
            ? `${['', '', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][Math.min(10, w)] || 'Many'} weeks to go`
            : 'Nearly time',
        p: `The season starts on ${fmtL(q.m[0])}. Until then, please enjoy photographs of men jogging.`
      },
      {
        d: G.day,
        h: h ? `${A(G.me)} start at home` : `${A(G.me)} start away`,
        p: `The fixtures are out. ${A(G.me)} begin ${h ? `against ${a.s} at ${C(G.me).gr || 'home'}` : `at ${a.s}`}. ${G.my.n} says you have to play everybody once, and then you have to do it again.`
      },
      {
        d: G.day,
        h: isMe(fav[0].id) ? 'You are the favourites' : `${fav[0].s} the favourites`,
        p: `The bookmakers fancy ${fav[0].s}, then ${fav[1].s}, then ${fav[2].s}. They fancy ${fav.at(-1).s} least, and have asked us to say it's nothing personal.`
      }
    );
  }
  if (o.length < 5) {
    const id = G.me >= 0 ? C(G.me).lg : 'ENG1',
      P = G.P,
      tb = Z.tab(id),
      t = tb[0],
      r = W.race(id).find(x => !isMe(x.c) && x.n),
      l = L(id).teams.flatMap(c => G.sq[c]),
      g = l.length ? l.reduce((a, b) => (P.gls[b] > P.gls[a] ? b : a)) : null;
    if (t.p)
      o.push({
        d: G.day,
        h: `${A(t.c)} still top`,
        p: `${t.pts} points from ${t.p}. Everybody else is “taking it one game at a time”.`
      });
    if (r && r.sec < 45)
      o.push({
        d: G.day,
        h: `${lastN(r.n)} feels the draught`,
        p: `${r.n} is ${W.odds(r.sec)} to be the next one out in ${G_.art(L(id).name)}. ${A(r.c)} say they are right behind him, which is where you stand to push.`
      });
    if (g != null && P.gls[g] > 3)
      o.push({
        d: G.day,
        h: `${last(g)} has ${P.gls[g]}`,
        p: `${name(g)} of ${A(P.club[g])} is top scorer in ${G_.art(L(id).name)}. Goalkeepers were unavailable for comment.`
      });
    if (!o.length) o.push({ d: G.day, h: 'Nothing happened', p: 'It is the summer. A man has painted a line.' });
  }
  return o;
}
/* the bottom of page seven */
const ADS = [
  ['Lost', "One glove. Goalkeeper's, left hand, large. Please ring before Saturday."],
  ['Weather', 'Rain, then a different sort of rain. Turning to rain later.'],
  ['Crossword, an apology', 'Fourteen down should have been “offside”. We all had “heartbreak” too.'],
  ['Groundsman denies feelings', 'He says the grass is fine, and there will be no more questions about the grass.'],
  ['For sale', 'Turnstile. One careful owner. Must be collected, slowly, one person at a time.'],
  ['Local man right all along', 'He said so in the pub, he says. The pub has asked not to be named.'],
  ['Pie prices up again', 'Supporters have called for calm, and gravy.'],
  ['Seagull still at large', 'He was last seen over the main stand with a corner flag.'],
  ['Whistle found', 'It was in the other pocket. The referee has given himself a free-kick.'],
  ['Wanted', 'Ball boy. Must have own arms. No dreamers.'],
  ['Bus late', 'The driver blames the opposition. The opposition blames the driver.'],
  ['Lonely hearts', 'Centre-half, no nonsense, seeks winger to stand on.'],
  ['Correction', 'Yesterday we said the match had “everything”. It did not have a second goal.'],
  ['Yoga', 'Tuesdays in the away end. Bring a mat. Leave the flares.'],
  ['Chess', 'White to play and hit it long.'],
  ['Found', 'Half-time orange, 1987. Owner may be emotional.']
];
const lastN = n => (n || '').split(' ').at(-1);
act.gaz = () => {
  const o = headlines(),
    G = S.G;
  slip(
    `<div class="newspage" style="margin:-16px -18px -20px;padding-top:20px"><div class="mast">The Gazette</div><div class="rule"><span>${fmtL(G.day)}</span><span>Late edition</span></div>${o
      .slice(0, 9)
      .map((x, k) =>
        k
          ? `<h3 style="font-weight:850;font-stretch:70%;font-size:23px;line-height:1;border-top:1px solid #17181a;padding-top:10px;margin-top:12px">${esc(x.h)}</h3><p class="txt" style="font-size:15.5px;margin-top:4px">${esc(x.p)}</p>`
          : `<h2 style="padding-right:0">${esc(x.h)}</h2><p class="txt">${esc(x.p)}</p>`
      )
      .join(
        ''
      )}<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;border-top:3px double #17181a;margin-top:16px;padding-top:12px">${[
      0, 1
    ]
      .map(k => ADS[(Math.floor(G.day / 2) * 2 + k) % ADS.length])
      .map(
        a =>
          `<div><b style="font-weight:800;font-stretch:78%;font-size:17px">${a[0]}</b><p class="txt" style="font-size:14px;margin-top:3px">${a[1]}</p></div>`
      )
      .join('')}</div></div>`,
    { cls: 'k-pike' }
  );
};
// ---------- the club folder
act.club = () => {
  const G = S.G,
    k = C(G.me),
    P = G.P,
    c = G.my.clubs.at(-1),
    wg = sum(G.sq[G.me].map(i => P.wage[i]));
  slip(`<h2>${esc(k.n)}</h2><p class="soft">${esc(k.gr)}${k.gr ? ', ' : ''}${k.cap.toLocaleString('en-GB')} seats</p><div class="three"><div><b>${Z.tab(k.lg).find(x => x.c === G.me)?.p ? G_.ord(Z.place(G.me)) : '–'}</b><small>${esc(L(k.lg).name)}</small></div><div><b>${c.w}-${c.d}-${c.p - c.w - c.d}</b><small>Your record</small></div><div><b>${G.hs.n ? sgn(G.hs.pts) : '0'}</b><small>From your calls</small></div></div>
  <div class="kv"><span>The board wants</span><span>${esc(G.aim.s)}</span><span>The board</span><span class="${G.bd < 25 ? 'bad' : G.bd > 60 ? 'good' : ''}">${G_.mood(G.bd)}</span><span>The fans</span><span>${G_.fans(G.fan)}</span><span>To spend on players</span><span>${money(k.bud)}</span><span>In the bank</span><span class="${k.bank < 0 ? 'bad' : ''}">${money(k.bank)}</span><span>Wages</span><span>${money(wg)} a week</span><span>Room for wages</span><span>${money(G_.wageRoom())} a week</span><span>Academy</span><span>${stars(k.yo)}</span><span>Training ground</span><span>${stars(k.tr)}</span></div><h3 class="sub">Who works here</h3><div class="kv"><span>${esc(G.chair.n)}</span><span>Owns it. ${CAPN(G.chair.of)}</span>${['pat', 'nish', 'frank', 'anneke', 'sheila'].map(x => `<span>${G_.STAFF[x][0]}</span><span>${G_.STAFF[x][1]}</span>`).join('')}</div><div class="btns"><button class="btn alt sm" data-a="career">Your career so far</button><button class="btn alt sm" data-a="opts">Save, sound and starting again</button></div>`);
};
const stars = v =>
  v < 25 ? 'A field' : v < 42 ? 'Basic' : v < 58 ? 'Decent' : v < 74 ? 'Good' : v < 88 ? 'Excellent' : 'Best there is';
act.career = () => {
  const G = S.G,
    m = G.my,
    p = sum(m.clubs.map(c => c.p)),
    w = sum(m.clubs.map(c => c.w));
  slip(
    `<h2>${esc(m.n)}</h2><p class="soft">${p ? `${plural(p, 'match', 'matches')}, ${Math.round((w / p) * 100)}% won` : 'No matches yet'}. Known ${m.rep > 84 ? 'around the world' : m.rep > 74 ? 'across the country' : m.rep > 62 ? 'in the trade' : 'to your family'}.</p>${m.clubs
      .slice()
      .reverse()
      .map(
        c =>
          `<div class="row" style="grid-template-columns:28px 1fr auto">${mini(C(c.c).kit)}<span><b>${esc(C(c.c).s)}</b><small>${fmtY(c.from)} to ${c.to ? fmtY(c.to) : 'now'}${c.how === 'sacked' ? ', sacked' : ''}</small></span><span class="r num">${c.w}-${c.d}-${c.p - c.w - c.d}</span></div>`
      )
      .join(
        ''
      )}${m.yrs?.length ? `<h3 class="sub">Season by season</h3>${[...m.yrs].reverse().map(y => `<button class="row" style="grid-template-columns:28px 1fr auto" data-a="year:${y.id}">${mini(C(y.c).kit)}<span><b>${y.y}</b><small>${esc(C(y.c).s)}, ${esc(y.ln)}</small></span><span class="r"><b>${G_.ord(y.pl)}</b></span></button>`).join('')}` : ''}${m.hon.length ? `<h3 class="sub">Won</h3>${m.hon.map(h => `<div class="row" style="grid-template-columns:1fr auto"><b>${esc(h.n)}</b><span class="soft">${h.y}</span></div>`).join('')}` : ''}`
  );
};
/* one season, printed */
const bars = (y, w = 100 / y.n) => {
  const mx = Math.max(...y.dist, 0.01);
  return `<div class="yb" role="img" aria-label="How often we finished in each place">${y.dist.map((v, k) => `<i class="${k + 1 === y.pl ? 'on' : ''}" style="height:${v ? Math.max(3, (v / mx) * 100) : 0}%"></i>`).join('')}</div><div class="yx"><span>1st</span><span>${G_.ord(y.n)}</span></div>`;
};
const path = y => {
  const n = y.line.length,
    X = k => 34 + (k / Math.max(1, n - 1)) * 278,
    Y = p => 8 + ((p - 1) / (y.n - 1)) * 84;
  return `<svg class="yl" viewBox="0 0 320 100" role="img" aria-label="Where we were after each match"><path class="g" d="M34 ${Y(1)}H312M34 ${Y(y.n)}H312"/><text x="0" y="${Y(1) + 4}">1st</text><text x="0" y="${Y(y.n) + 4}">${G_.ord(y.n)}</text><polyline points="${y.line.map((p, k) => `${X(k).toFixed(1)},${Y(p).toFixed(1)}`).join(' ')}"/><circle cx="${X(n - 1)}" cy="${Y(y.line.at(-1))}" r="5"/></svg>`;
};
const nish = y => {
  const d = Math.round(y.pts - y.mp),
    a = Math.abs(d),
    w = `${a} ${a === 1 ? 'point' : 'points'}`;
  return d > 7
    ? `You got ${w} more than the laptops expected. They'd like to know how. So would I.`
    : d > 2
      ? `${w.replace(/^./, c => c.toUpperCase())} better than the laptops expected. Enjoy it quietly.`
      : d > -3
        ? 'Almost exactly what the laptops expected. All that shouting, and here we are.'
        : d > -8
          ? `${w} short of what the laptops expected. They're being very kind about it.`
          : `${w} short of what the laptops expected. One of them has asked to work for somebody else.`;
};
act.year = id => {
  const y = (S.G.my.yrs || []).find(y => y.id === +id);
  if (!y) return toast('Somebody has used that one to light the stove.');
  const [w, d, l, f, a] = y.rec,
    kv = r => `<div class="kv yk">${r.filter(Boolean).map(([k, v, c]) => `<span>${k}</span><span class="${c || ''}">${v}</span>`).join('')}</div>`;
  slip(
    `<h2>${y.y}, with hindsight</h2><p class="soft">${esc(C(y.c).s)}, ${esc(y.ln)}</p>${y.pic ? `<div class="yp" data-pic="${y.pic}" role="img" aria-label="${esc(y.cap)}"></div><p class="soft" style="font-size:13.5px;margin-top:5px">${esc(y.cap)}</p>` : ''}<div class="three"><div><b>${G_.ord(y.pl)}</b><small>of ${y.n}</small></div><div><b>${y.pts}</b><small>Points</small></div><div><b class="${y.calls.pts < -0.05 ? 'bad' : y.calls.pts > 0.05 ? 'good' : ''}">${sgn(y.calls.pts)}</b><small>From your calls</small></div></div>${kv([
      ['Won, drawn, lost', `${w}, ${d}, ${l}`],
      ['Goals', `${f} for, ${a} against`],
      ['The board wanted', `${esc(y.aim)}. ${y.ok ? 'Done' : 'Not done'}`, y.ok ? 'good' : 'bad'],
      y.champ && y.pl > 1 && ['Top of the table', esc(y.champ)]
    ])}<div class="cols"><div><h3 class="sub">Where we were</h3>${path(y)}<div class="yx" style="padding-left:11%"><span>First match</span><span>Last match</span></div></div><div><h3 class="sub">The same season, 2,000 times</h3>${bars(y)}<p style="margin-top:8px">On average: ${Math.round(y.mp)} points and ${G_.ord(Math.round(y.mpl))}. We finished ${G_.ord(y.pl)} or better in ${y.as > 0.995 ? 'nearly all' : y.as < 0.005 ? 'almost none' : `${Math.round(y.as * 100)}%`} of them. ${nish(y)}</p></div></div>${y.calls.n ? `<h3 class="sub">Your calls</h3><p>${plural(y.calls.n, 'decision')}. ${Math.abs(y.calls.lp) >= 0.5 ? `Without them, about ${Math.round(y.pts - y.calls.lp)} points in the league.` : "Without them we'd have finished with about the same."}</p>${kv([y.best && ['The best', esc(y.best)], y.worst && ['The worst', esc(y.worst)]])}` : ''}<div class="cols"><div><h3 class="sub">The men</h3>${kv([
      y.top && ['Top scorer', `${esc(y.top[0])}, ${y.top[1]}`],
      y.man && ['Best man', `${esc(y.man[0])}, ${y.man[1].toFixed(2)} from ${y.man[2]}`],
      y.kid && ['Best of the kids', `${esc(y.kid[0])}, ${y.kid[1].toFixed(2)} from ${y.kid[2]}`],
      y.big && ['The big one', esc(y.big)],
      y.bad && ['The other one', esc(y.bad)]
    ])}</div><div>${y.cups.length ? `<h3 class="sub">Cups</h3>${kv(y.cups.map(([n, t, w]) => [esc(n), esc(t), w ? 'good' : '']))}` : ''}<h3 class="sub">Money</h3>${kv([
      ['Through the gate', money(y.fin.gate)],
      ['Television', money(y.fin.tv)],
      ['Wages', money(y.fin.wages)],
      ['Spent on players', money(y.fin.bought)],
      ['Players sold', money(y.fin.sold)]
    ])}</div></div><div class="btns"><button class="btn alt sm" data-a="career">All your seasons</button></div>`,
    { cls: 'k-nish' }
  );
  pics($('#over'));
};
act.cab = () => {
  const h = S.G.my.hon;
  if (!h.length) return toast('The keys to the trophy cabinet. Sheila keeps the vacuum cleaner in it.');
  const r = [];
  for (let i = 0; i < h.length; i += 3) r.push(h.slice(i, i + 3));
  slip(
    `<div class="cab" style="margin:-16px -18px -20px;padding-top:44px"><h2 style="color:#f3e8d5;padding:0 18px 8px">Things you\'ve won</h2>${r.map(x => `<div class="sh">${x.map(t => `<figure><img src="img/cup_${t.art}.webp" alt=""></figure>`).join('')}</div><div style="display:flex;justify-content:space-evenly;padding:2px 5% 10px">${x.map(t => `<div class="cap" style="width:29%;text-align:center">${esc(t.n)}<br>${t.y}</div>`).join('')}</div>`).join('')}</div>`
  );
};
act.album = () => {
  const a = S.G.album;
  if (!a.length) return toast('Nothing yet. The first one goes in after your next match.');
  slip(
    `<h2>The album</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px">${a
      .slice(0, 40)
      .map(
        (x, k) =>
          `<div class="pola" style="transform:rotate(${(k % 3) - 1}deg)"><span class="im" data-pic="${x.id}"></span><span>${esc(x.cap)}</span></div>`
      )
      .join('')}</div>`
  );
  pics($('#over'));
};
act.hs = () => {
  const h = S.G.hs;
  slip(
    `<h2>Hindsight</h2><p class="body">After every match Nish plays it again a few hundred times without your changes. This is what your decisions have been worth.</p>${
      h.n
        ? `<div class="three"><div><b class="${h.pts < 0 ? 'bad' : 'good'}">${sgn(h.pts)}</b><small>Points</small></div><div><b>${h.n}</b><small>Decisions</small></div><div><b>${h.was != null ? sgn(h.was) : '–'}</b><small>Last season</small></div></div>${h.best ? `<h3 class="sub">Your best call</h3><p>${esc(h.best.t)}</p>` : ''}${h.worst ? `<h3 class="sub">Your worst</h3><p>${esc(h.worst.t)}</p>` : ''}${
            h.log.length
              ? `<h3 class="sub">Lately</h3>${h.log
                  .slice(0, 12)
                  .map(
                    x =>
                      `<div class="row" style="grid-template-columns:1fr auto"><span>${esc(x.w)}<small>${esc(x.g)}</small></span><b class="${x.d < 0 ? 'bad' : 'good'}">${sgn2(x.d)}</b></div>`
                  )
                  .join('')}`
              : ''
          }`
        : '<p class="empty">No decisions yet. Shout something. Change something. He\'ll be watching.</p>'
    }`
  );
};
export const sgn2 = v => (v > 0.004 ? '+' : v < -0.004 ? '−' : '') + Math.abs(v).toFixed(2);
// ---------- the squad
export function order() {
  const G = S.G,
    P = G.P;
  return [
    G.xi.filter(i => i >= 0),
    G.sub.filter(i => i >= 0),
    G.sq[G.me].filter(i => !G.xi.includes(i) && !G.sub.includes(i)).sort((a, b) => P.ab[b] - P.ab[a])
  ];
}
export function team(keep) {
  const G = S.G;
  if (G.me < 0)
    return paint(
      `<div class="sheetpage ${wood()}"><div class="paper"><p class="empty">You haven\'t got a team. Find a job first.</p></div></div>`
    );
  const top = `<div class="bartop">${seg(
    'tm',
    [
      ['room', 'Dressing room'],
      ['board', 'Chalkboard'],
      ['list', 'List']
    ],
    V.team
  )}</div>`;
  const names = () => {
    const [a, b, c] = order();
    return `<div>${list(a, 'Starting')}</div><div>${list(b, 'Bench')}${list(c, 'Also here')}${list(G_.lent(), 'Out on loan')}</div>`;
  };
  /* unfolded, the board stays up on the left while you go through the names on the right */
  if (V.team === 'board' || (V.team === 'list' && fit.two)) {
    paint(`<div class="duo team">${top}<div class="wall" id="chalk"></div></div>`, keep);
    return chalk(
      $('#chalk'),
      false,
      V.team === 'list' ? () => `<div class="cbs pane names"><div class="paper">${names()}</div></div>` : null
    );
  }
  const [a, b, c] = order(),
    out = G_.lent();
  if (V.team === 'list')
    return paint(top + `<div class="sheetpage ${wood()}"><div class="paper names">${names()}</div></div>`, keep);
  const bays = l => {
    const o = [];
    for (let i = 0; i < l.length; i += 3) {
      const q = l.slice(i, i + 3);
      o.push(
        `<div class="bay">${q.map((x, j) => peg(x, j)).join('')}${[1, 2]
          .filter(j => j >= q.length)
          .map(j => `<i class="peg none" style="left:${j * 33.333}%;background-position:${j * 50}% 0"></i>`)
          .join('')}</div>`
      );
    }
    if (o.length & 1 && (fit.two || fit.wide)) o.push('<div class="bay mt"></div>');
    return `<div class="bays">${o.join('')}</div>`;
  };
  paint(
    top +
      `<div class="room"><h2 class="bench">Starting in a ${SHAPES[G.tac.sh].n}</h2>${bays(a)}<h2 class="bench">Bench</h2>${bays(b)}${c.length ? `<h2 class="bench">Also here</h2>${bays(c)}` : ''}${out.length ? `<h2 class="bench">Out on loan</h2>${bays(out)}` : ''}</div>`,
    keep
  );
}
const peg = (i, j) => {
  const P = S.G.P,
    inj = P.inj[i] > S.G.day;
  return `<button class="peg" style="left:${j * 33.333}%" data-a="man:${i}">${cloth(i, 264, j)}${inj ? `<span class="tag inj" title="Injured">✚</span>` : P.ban[i] ? '<span class="tag red" title="Suspended">!</span>' : P.mor[i] < 30 ? '<span class="tag un" title="Unhappy">☹</span>' : ''}<span class="tape"><span>${esc(last(i))}</span><b class="num">${Math.round(P.ab[i] / 10)}</b>${bar(inj ? 8 : P.fit[i], 65, 82)}</span></button>`;
};
const list = (l, t) =>
  l.length
    ? `<h2 class="sub" style="margin-top:${t === 'Starting' ? 0 : 20}px">${t}</h2>${l
        .map(i => {
          const P = S.G.P;
          return `<button class="row pl" style="grid-template-columns:32px 1fr 62px 34px" data-a="man:${i}"><span class="pos">${posS(i)}</span><span><b>${esc(name(i))}</b><small>${Math.floor(age(i))}, ${status(i)}</small></span><span>${bar(P.fit[i], 65, 82)}<small style="margin-top:3px">${P.apps[i] ? avgRat(i).toFixed(1) : '–'}</small></span><span class="lv r">${Math.round(P.ab[i] / 10)}</span></button>`;
        })
        .join('')}`
    : '';
export const status = i => {
  const G = S.G,
    P = G.P;
  if (P.inj[i] > G.day) return `<span class="bad">${HURT[P.why[i]]?.[0] || 'injured'}, ${back(P.inj[i] - G.day)}</span>`;
  if (P.ban[i]) return `<span class="bad">suspended for ${plural(P.ban[i], 'match', 'matches')}</span>`;
  if (P.par[i] >= 0) return P.club[i] === G.me ? `on loan from ${esc(C(P.par[i]).s)}` : `on loan at ${esc(C(P.club[i]).s)}`;
  if (P.lst[i]) return 'for sale';
  return moodWord(P.mor[i]).toLowerCase();
};
const back = d =>
  d < 8 ? `${d} day${d === 1 ? '' : 's'}` : d < 60 ? `${Math.round(d / 7)} weeks` : `${Math.round(d / 30)} months`;
/* turning to something else puts away whatever was open on the facing page */
const put_ = () => fit.two && $('.on > .slip') && shut();
act.tm = k => {
  V.team = k;
  put_();
  team();
};
// ---------- one man
const MEM = {
  promise: "You promised him he'd play",
  kept: 'You kept that promise',
  broke: "You promised he'd play. He didn't",
  cold: 'You showed him the door and the window',
  signed: 'You signed him',
  sold: 'You sold him',
  released: 'You let him go',
  renewed: 'You gave him a new contract',
  blocked: 'You stopped him moving to a bigger club',
  lowball: 'You made a silly offer for him',
  hero: 'Scored a winner for you',
  dropped: 'You took him off early'
};
act.man = i => {
  i = +i;
  at(`man:${i}`);
  const G = S.G,
    P = G.P,
    mine = P.club[i] === G.me,
    /* yours, but away */
    out = !mine && P.par[i] >= 0 && P.par[i] === G.me && G.me >= 0,
    away = !mine && P.par[i] >= 0,
    c = P.club[i],
    k = out ? 3 : G_.know(i),
    a = P.ab[i] / 10;
  const q = quals(i).slice(),
    gk = P.p1[i] === 0,
    ks = gk ? [16, 17, 5, 12, 6] : [...Array(15).keys()],
    r = ks.map(x => [x, q[x]]).sort((x, y) => y[1] - x[1]);
  const p = G_.pots(i),
    sc = G.scout.find(t => t.i === i),
    of = G_.offerFor(i),
    more = S.nat[P.nat[i]];
  const others = [P.p2[i], P.p3[i]].filter(x => x < 99).map(x => PNAME[POS[x]].toLowerCase());
  slip(`<div class="card-top">${cloth(i, 330, i % 3)}<div><h2>${esc(name(i))}</h2><p>${posN(i)}${others.length ? `, also ${others.join(' and ')}` : ''}<br>${esc(more)}, ${P.ht[i] ? (P.ht[i] / 100).toFixed(2) + '\u00a0m' : ''}${['left', '', 'both'][P.foot[i]] ? `, ${P.foot[i] === 2 ? 'both feet' : 'left-footed'}` : ''}<br>${c < 0 ? 'No club' : mine ? status(i) : club(c)}${away ? `<br>On loan from ${esc(C(P.par[i]).s)} until the summer` : ''}</p></div></div>
  <div class="three"><div>${lev(i)}<small style="display:block">Level</small></div><div><b>${Math.floor(age(i))}</b><small>${p || 'Age'}</small></div><div><b>${money(mine || away || c < 0 ? value(i) : W.ask(i))}</b><small>${mine || away || c < 0 ? 'Worth' : "They'd want"}</small></div></div>
  ${mine && G.vow?.[i] ? `<p style="margin:10px 0 4px"><b>You promised him a start by ${fmtL(G.vow[i].by)}.</b></p>` : ''}${mine ? `<div class="q"><span>Fitness</span>${bar(P.fit[i], 65, 82)}<b>${P.fit[i]}</b></div><div class="q"><span>Mood: ${moodWord(P.mor[i]).toLowerCase()}</span>${bar(P.mor[i], 36, 60)}<b>${P.mor[i]}</b></div>` : ''}
  <h3 class="sub">This season</h3><p>${P.apps[i] ? `${plural(P.apps[i], 'match', 'matches')}, ${gk ? `${P.cs[i]} clean sheets` : `${plural(P.gls[i], 'goal')}, ${plural(P.ast[i], 'assist')}`}, average ${avgRat(i).toFixed(1)}` : "Hasn't played."}</p>
  ${k > 0 ? `<h3 class="sub">What he\'s like</h3>${habit(i) >= 0 ? `<p style="margin-bottom:4px"><b>${HNAME[habit(i)]}</b></p>` : ''}${(k > 1 ? (r.length > 6 ? [...r.slice(0, 4), ...r.slice(-2)] : r) : r.slice(0, 2)).map(([x, v]) => `<div class="q"><span>${ATN[x]}</span>${bar(v, 50, 66)}<b>${k > 1 ? Math.round(v) : '?'}</b></div>`).join('')}` : '<p class="soft" style="margin-top:12px">Nobody has watched him properly yet. Send Frank.</p>'}
  ${mine || c < 0 ? '' : ''}<h3 class="sub">Contract</h3><p>${c < 0 ? "None. He's free, and he's warm." : `${mine || k > 1 ? money(P.wage[i]) + ' a week, until' : 'Until'} June ${2000 + P.end[i]}${(mine || out) && yrsLeft(i) < 0.6 ? '. <b class="bad">Nearly up</b>' : ''}`}</p>
  ${
    G.mem[i]?.length
      ? `<h3 class="sub">What he remembers</h3>${G.mem[i]
          .slice()
          .reverse()
          .map(
            m =>
              `<div class="row" style="grid-template-columns:1fr auto;min-height:40px"><span>${MEM[m[0]] || m[0]}</span><small>${fmtY(m[1])}</small></div>`
          )
          .join('')}`
      : ''
  }
  <div class="btns">${G.me < 0 ? '' : out ? `<button class="btn sm" data-a="talk:${i}">Offer him a new contract</button>${W.windowOpen() ? `<button class="btn alt sm" data-a="recall:${i}">Call him back</button>` : `<p class="soft" style="text-align:center">You can call him back when the window opens${month(G.day) > 8 ? ' in January' : ' on 1 July'}.</p>`}` : away ? `<button class="btn alt sm" data-a="star:${i}">${G.short.includes(i) ? 'Off your list' : 'Add to your list'}</button><p class="soft" style="text-align:center">He's out on loan, so nobody can buy him until the summer.</p>` : mine ? (P.par[i] >= 0 ? '' : `<button class="btn sm" data-a="talk:${i}">Offer him a new contract</button><div class="btns two" style="margin:0"><button class="btn alt sm" data-a="lst:${i}">${P.lst[i] ? 'Take him off the market' : 'Put him up for sale'}</button><button class="btn alt sm" data-a="lout:${i}">Send him on loan</button></div><button class="btn alt sm" data-a="rel:${i}">Let him go</button>`) : `${of ? `<button class="btn sm" data-a="deal:${i}">Your offer: ${['waiting', 'they want more', 'accepted', '', '', '', '', '', 'turned down'][of.st] || ''}</button>` : `<button class="btn sm" data-a="deal:${i}">${c < 0 ? 'Talk to him' : 'Make an offer'}</button>`}<div class="btns two" style="margin:0"><button class="btn alt sm" data-a="scout:${i}" ${sc || k > 1 ? 'disabled' : ''}>${sc ? 'Frank is on his way' : k > 1 ? 'Frank has seen him' : 'Send Frank to look'}</button><button class="btn alt sm" data-a="star:${i}">${G.short.includes(i) ? 'Off your list' : 'Add to your list'}</button></div>`}</div>`);
};
act.star = i => {
  const s = S.G.short,
    k = s.indexOf(+i);
  k >= 0 ? s.splice(k, 1) : s.unshift(+i);
  act.man(i);
  if (V.tab === 'mkt') market(true);
};
act.scout = i => {
  if (G_.send(+i)) {
    toast('Frank has gone to find the car.');
    act.man(i);
  } else toast('Frank and both his cousins are already out. Three at a time.');
};
act.lst = i => {
  G_.list(+i, S.G.P.lst[i] ? 0 : 1);
  act.man(i);
};
act.lout = i => {
  const c = G_.loanOut(+i);
  if (c) {
    shut();
    toast(`${last(+i)} has gone to ${c.s} until the summer.`);
    G_.mend();
    refresh();
  } else toast('Nobody at the right level has room for him.');
};
act.recall = i => {
  i = +i;
  const c = S.G.P.club[i];
  G_.recall(i);
  shut();
  toast(`${last(i)} is back from ${C(c).s}. He's brought them a mug.`);
  refresh();
  Save.save();
};
act.rel = i => {
  i = +i;
  const P = S.G.P,
    c = Math.round(P.wage[i] * 52 * Math.max(0.1, yrsLeft(i)) * 0.45);
  slip(
    `<h2>Let ${esc(last(i))} go?</h2><p class="body">Paying up his contract costs ${money(c)}. He leaves today and he can't come back.</p><div class="btns"><button class="btn" data-a="relok:${i}">Pay it and shake his hand</button><button class="btn alt" data-a="man:${i}">Keep him</button></div>`
  );
};
act.relok = i => {
  i = +i;
  const n = last(i);
  G_.release(i);
  G_.mend();
  shut();
  toast(`${n} has gone.`);
  refresh();
  Save.save();
};
/* ---- money talks */
act.talk = i => deal_(+i, true);
act.deal = i => deal_(+i, false);
let D = {};
function deal_(i, renew) {
  const G = S.G,
    P = G.P,
    c = P.club[i],
    o = G_.offerFor(i),
    free = c < 0,
    k = C(G.me);
  if (!renew && !free && !(o && o.st === 2)) {
    const ask = o?.st === 1 ? o.ask : W.ask(i),
      op = [0.8, 0.9, 1, 1.12].map(x => roundM(ask * x));
    if (!W.windowOpen())
      return slip(
        `<h2>The window is shut</h2><p class="body">You can't buy anybody until it opens${month(G.day) < 7 ? ' on 1 July' : ' in January'}. Put ${esc(last(i))} on your list and stare at him.</p><div class="btns"><button class="btn alt" data-a="star:${i}">${G.short.includes(i) ? 'Off your list' : 'Add to your list'}</button></div>`
      );
    if (o && o.st === 0)
      return slip(
        `<h2>Waiting</h2><p class="body">${esc(C(c).s)} have your offer${o.loan ? '' : ` of ${money(o.fee)}`}. They'll ring ${G_.deadlineDay() ? 'within the hour' : 'tomorrow'}. Blow the whistle.</p>`
      );
    /* a figure you've nudged stays nudged; a new conversation starts at the price they're asking */
    const up = D.up;
    D = { i, fee: up && D.i === i && D.fee ? D.fee : op[2], up };
    return slip(
      `<h2>An offer for ${esc(last(i))}</h2><p class="body">${o?.st === 1 ? `${esc(C(c).s)} would do it at ${money(o.ask)}.` : `Frank thinks ${esc(C(c).s)} want about ${money(ask)}.`} You have ${money(k.bud)}. ${keenWord(i)}</p><div class="chips">${op.map(v => `<button class="chip num" data-a="fee:${v}" aria-pressed="${v === D.fee}">${money(v)}</button>`).join('')}</div><div class="btns two"><button class="btn alt sm" data-a="step:-1">A bit less</button><button class="btn alt sm" data-a="step:1">A bit more</button></div><div class="btns"><button class="btn" data-a="bid" ${D.fee > k.bud ? 'disabled' : ''}>${D.fee > k.bud ? `You haven't got ${money(D.fee)}` : `Offer ${money(D.fee)}`}</button>${age(i) < 25 ? '<button class="btn alt" data-a="loan">Ask to borrow him instead</button>' : ''}</div>`,
      { keep: $('.slip') && D.up }
    );
  }
  if (o?.loan)
    return slip(
      `<h2>${esc(Cap(last(i)))} on loan</h2><p class="body">Until the end of June. You pay his wages: ${money(P.wage[i])} a week. You have room for ${money(G_.wageRoom())}.</p><div class="btns"><button class="btn" data-a="loanok:${i}" ${P.wage[i] > G_.wageRoom() * 1.02 ? 'disabled' : ''}>${P.wage[i] > G_.wageRoom() * 1.02 ? 'Too much for the wage bill' : 'Bring him in'}</button></div>`
    );
  if (free && W.keen(i, G.me) < 0.24)
    return slip(
      `<h2>He says no</h2><p class="body">${esc(name(i))} would rather wait. ${esc(k.s)} aren't the club he sees when he closes his eyes.</p>`
    );
  const t = G_.terms(i);
  if (t.dead)
    return slip(
      `<h2>They've walked out</h2><p class="body">${esc(last(i))}'s agent has stopped answering. Try again in a few weeks, with flowers.</p>`
    );
  if (D.i !== i || !D.wage || D.renew !== renew || D.t !== t.d) D = { i, wage: t.open, yrs: t.yrs, renew, t: t.d, up: D.up };
  const room = G_.wageRoom() + (renew ? P.wage[i] : 0),
    bad = D.wage > room;
  slip(
    `<h2>${renew ? `A new contract for ${esc(last(i))}` : `${esc(Cap(last(i)))}'s agent`}</h2><p class="body">He wants ${money(t.open)} a week for ${plural(t.yrs, 'year')}. ${renew ? `He's on ${money(P.wage[i])}. ` : ''}You have room for ${money(room)}.${t.said ? ` ${t.said}` : G_.grudge(i) ? ` ${G_.grudge(i)}` : ''}</p><div class="kv"><span>Wage</span><span>${money(D.wage)} a week</span></div><div class="btns two"><button class="btn alt sm" data-a="wg:-1">Less</button><button class="btn alt sm" data-a="wg:1">More</button></div><div class="kv" style="margin-top:8px"><span>Length</span><span>${plural(D.yrs, 'year')}</span></div><div class="btns two"><button class="btn alt sm" data-a="yr:-1">Shorter</button><button class="btn alt sm" data-a="yr:1">Longer</button></div><div class="btns"><button class="btn" data-a="sign" ${bad ? 'disabled' : ''}>${bad ? 'Too much for the wage bill' : 'Put it to them'}</button><p class="soft" style="text-align:center">${t.pat === 1 ? 'One more no and they leave.' : `They'll listen to ${plural(t.pat, 'more offer')}.`}</p></div>`,
    { keep: D.up }
  );
}
const keenWord = i => {
  const k = W.keen(i, S.G.me);
  return k > 0.75
    ? "He'd walk here."
    : k > 0.5
      ? "He'd be interested."
      : k > 0.35
        ? "He'd need persuading."
        : "He almost certainly won't come.";
};
const redo = () => {
  D.up = 1;
  deal_(D.i, D.renew);
  D.up = 0;
};
act.fee = v => {
  D.fee = +v;
  redo();
};
act.step = s => {
  D.fee = roundM(D.fee * (1 + 0.035 * s) + (D.fee < 1e6 ? 25e3 : 1e5) * s);
  redo();
};
act.wg = s => {
  D.wage = roundW(D.wage * (1 + 0.04 * s));
  redo();
};
act.yr = s => {
  D.yrs = clamp(D.yrs + +s, 1, 5);
  redo();
};
act.bid = () => {
  const e = G_.bid(D.i, D.fee);
  if (e) return toast(e);
  shut();
  toast(`Offer sent for ${last(D.i)}. ${G_.deadlineDay() ? "They'll ring within the hour." : "They'll ring tomorrow."}`);
  refresh();
  Save.save();
};
act.loan = () => {
  G_.bid(D.i, 0, true);
  shut();
  toast(`You've asked to borrow ${last(D.i)}.`);
  refresh();
};
act.loanok = i => {
  G_.sign(+i, 0, 1);
  shut();
  toast(`${last(+i)} is here. He's found the good peg.`);
  refresh();
  Save.save();
};
act.sign = () => {
  const i = D.i,
    r = G_.haggle(i, D.wage, D.yrs),
    t = S.G.talk['t' + i];
  if (r.ok) {
    D.renew ? G_.renew(i, D.wage, D.yrs) : G_.sign(i, D.wage, D.yrs);
    S.G.pat && G_.auto();
    const ren = D.renew;
    slip(
      `<div style="text-align:center">${cloth(i, 480, 1).replace('<canvas', '<canvas style="width:62%"')}<h2 style="padding:0;margin-top:6px">${ren ? `${esc(Cap(last(i)))} stays` : `Welcome, ${esc(last(i))}`}</h2><p class="body">${ren ? 'Signed, in the good pen.' : `Number ${S.G.P.no[i]}. Sheila has done the letters already. She had a feeling.`}</p></div><div class="btns"><button class="btn" data-a="shut">Good</button></div>`,
      { done: refresh }
    );
    D = {};
    Save.save();
    return;
  }
  if (r.end) return deal_(i, D.renew);
  t.said =
    [
      'They laughed, but kindly.',
      'He looked at his shoes. His agent looked at yours.',
      "A long pause. You could hear somebody else's phone."
    ][t.pat % 3] + " They've come down a bit.";
  D.wage = Math.min(D.wage, t.open);
  redo();
};
act.contracts = () => {
  const G = S.G,
    P = G.P,
    l = G_.own()
      .filter(i => yrsLeft(i) < 1.6)
      .sort((a, b) => P.end[a] - P.end[b] || P.ab[b] - P.ab[a]);
  slip(
    `<h2>Contracts</h2>${l.map(i => `<button class="row pl" data-a="talk:${i}"><span class="pos">${posS(i)}</span><span><b>${esc(name(i))}</b><small>${Math.floor(age(i))}, ${money(P.wage[i])} a week${P.club[i] === G.me ? '' : `, at ${esc(C(P.club[i]).s)}`}</small></span><span class="r ${yrsLeft(i) < 0.6 ? 'bad' : ''}">June ${2000 + P.end[i]}</span></button>`).join('') || '<p class="empty">Everybody is signed up for ages.</p>'}`
  );
};
// ---------- the market
const mrow = (i, x = '') => {
  const P = S.G.P,
    c = P.club[i];
  return `<button class="row pl" style="grid-template-columns:30px 1fr auto" data-a="man:${i}">${c >= 0 ? mini(C(c).kit) : '<span class="pos">Free</span>'}<span><b>${esc(name(i))}</b><small>${posN(i)}, ${Math.floor(age(i))}. ${c < 0 ? 'No club' : esc(C(c).s)}${P.par[i] >= 0 ? `, on loan from ${esc(C(P.par[i]).s)}` : ''}${x ? `<br>${x}` : ''}</small></span><span class="r">${lev(i)}<small>${c < 0 ? 'Free' : isMe(c) ? 'Yours' : P.par[i] >= 0 ? 'On loan' : money(W.ask(i))}</small></span></button>`;
};
const rows = a => (a.length ? `<div class="rows">${a.join('')}</div>` : '');
const shopping = () => {
  const l = S.G.short;
  return l.length ? rows(l.map(i => mrow(i))) : '<p class="empty">Your list is empty. Add players from their page.</p>';
};
/* what's on the go, and what's done */
const dealing = () => {
  const G = S.G,
    o = G.offers,
    bd = G.bids.filter(b => b.st === 0),
    dn = G.deals
      .filter(d => isMe(d[2]) || isMe(d[3]))
      .slice(-12)
      .reverse();
  return `${o.length ? `<h3 class="sub" style="margin-top:0">You want</h3>${rows(o.map(x => mrow(x.i, `<b class="${x.st === 2 ? 'good' : x.st === 8 ? 'bad' : ''}">${['Waiting to hear', `They want ${money(x.ask)}`, 'Accepted. Talk to him', '', '', '', '', '', 'Turned down'][x.st] || ''}</b>`)))}` : ''}${bd.length ? `<h3 class="sub">They want</h3>${rows(bd.map(x => `<button class="row pl" style="grid-template-columns:30px 1fr auto" data-a="bidm:${x.id}">${mini(C(x.c).kit)}<span><b>${esc(name(x.i))}</b><small>${esc(C(x.c).s)}</small></span><b>${money(x.fee)}</b></button>`))}` : ''}${dn.length ? `<h3 class="sub">Done</h3>${rows(dn.map(d => `<div class="row" style="grid-template-columns:1fr auto"><span><b>${esc(name(d[1]))}</b><small>${isMe(d[3]) ? `from ${d[2] < 0 ? 'nowhere' : esc(C(d[2]).s)}` : `to ${d[3] < 0 ? 'nowhere' : esc(C(d[3]).s)}`}, ${fmt(d[0])}</small></span><b>${d[4] ? money(d[4]) : 'Free'}</b></div>`))}` : ''}${!o.length && !bd.length && !dn.length ? '<p class="empty">No deals on the go.</p>' : ''}<div class="btns"><button class="btn alt sm" data-a="contracts">Contracts running out</button></div>`;
};
/* what everybody else has been buying: biggest clubs and biggest money first, but recent */
const elsewhere = () => {
  const G = S.G,
    my = C(G.me).lg,
    l = G.deals
      .filter(([d, i, a, b]) => !isMe(a) && !isMe(b) && b >= 0 && G.day - d < 45)
      .map(d => [d, (C(d[3]).lg === my ? 2 : 0) + (d[4] || 0) / 2e7 + C(d[3]).rep / 40 - (G.day - d[0]) / 12])
      .sort((x, y) => y[1] - x[1])
      .slice(0, 9)
      .map(x => x[0])
      .sort((x, y) => y[0] - x[0]);
  return `<h2 class="sub" style="margin-top:0">Done elsewhere</h2>${l.length ? l.map(([d, i, a, b, f]) => `<button class="row pl" style="grid-template-columns:30px 1fr auto" data-a="man:${i}">${mini(C(b).kit)}<span><b>${esc(name(i))}</b><small>${a < 0 ? 'No club' : esc(C(a).s)} to ${esc(C(b).s)}, ${fmt(d).slice(4)}</small></span><b>${f ? money(f) : 'Free'}</b></button>`).join('') : '<p class="empty">Nobody has bought anybody. Everybody is pretending to be asleep.</p>'}`;
};
/* before you buy a left-back, look at your left-backs */
const depth = () => {
  const G = S.G,
    P = G.P,
    sq = G.sq[G.me],
    of = j =>
      sq
        .map(i => [i, (P.ab[i] / 10) * suits(i, j)])
        .filter(([i, v]) => suits(i, j) > 0.93)
        .sort((x, y) => y[1] - x[1])
        .slice(0, 3);
  return `<h2 class="sub" style="margin-top:0">What you've got</h2>${POS.map((p, j) => {
    const l = of(j),
      old = l.length && age(l[0][0]) > 31,
      thin = l.length < 2 || l[1][1] < l[0][1] - 6,
      note = !l.length ? '' : l.length < 2 ? 'Nobody behind him' : old ? `He's ${Math.floor(age(l[0][0]))}` : thin ? 'Then it drops off' : '';
    return `<div class="row dep"><span class="pos">${p}</span><span>${l.slice(0, note ? 2 : 3).map(([i, v], k) => `<button data-a="man:${i}" class="${k ? 'soft' : ''}">${k ? '' : '<b>'}${esc(last(i))}${k ? '' : '</b>'} <span class="num">${Math.round(v)}</span></button>`).join('') || '<span class="bad">Nobody at all</span>'}</span><small>${note}</small></div>`;
  }).join('')}`;
};
export function market(keep) {
  const G = S.G,
    k = G.me < 0 ? null : C(G.me);
  if (!k)
    return paint(
      `<div class="sheetpage ${wood()}"><div class="paper"><p class="empty">Nobody lets you buy footballers without a club.</p></div></div>`
    );
  const open = W.windowOpen(),
    dl = W.daysLeft(),
    s = V.mkt;
  if (s === 'frank' && !G.finds) G_.find();
  let b = '';
  if (s === 'frank')
    b = `<p style="margin-bottom:6px">Frank reckons these would help. He writes them on beer mats and he likes them tall.</p>${
      rows((G.finds || []).filter(i => G.P.club[i] !== G.me).map(i => mrow(i))) ||
      '<p class="empty">Frank hasn\'t found anybody you can afford. He\'s found a lovely café.</p>'
    }<h3 class="sub">Send him after somebody in particular</h3><div class="chips">${POS.map((p, j) => `<button class="chip" data-a="want:${j}">${PNAME[p]}</button>`).join('')}</div>`;
  else if (s === 'list') b = shopping();
  else if (s === 'deals') b = dealing();
  else {
    const f = V.f;
    b = `<input class="inp" id="q" placeholder="Search by name" value="${esc(f.q)}" autocomplete="off" aria-label="Search by name"><div class="chips run" style="margin-top:9px"><button class="chip" data-a="fp:" aria-pressed="${f.pos == null}">Anybody</button>${POS.map((p, j) => `<button class="chip" data-a="fp:${j}" aria-pressed="${f.pos === j}">${PNAME[p]}</button>`).join('')}</div><div class="chips" style="margin-top:8px"><button class="chip" data-a="ft:can" aria-pressed="${f.can}">Would come</button><button class="chip" data-a="ft:max" aria-pressed="${!!f.max}">Under 23</button><button class="chip" data-a="ft:free" aria-pressed="${f.free}">No club</button><button class="chip" data-a="ft:end" aria-pressed="${f.end}">Contract nearly up</button></div><div id="res" style="margin-top:8px">${results()}</div>`;
  }
  const busy = G.offers.length || G.bids.some(b => b.st === 0);
  paint(
    `<div class="sheetpage duo ${wood()}"><div class="paper pane"><div class="head"><h1>Transfers</h1><p>${money(k.bud)} to spend<br>${G_.deadlineDay() ? `<b class="bad">Shuts at 11 tonight</b>` : open ? `Shuts ${dl < 1 ? 'today' : `in ${plural(dl, 'day')}`}` : `Shut until ${month(G.day) < 7 ? '1 July' : '1 January'}`}</p></div>${seg(
      'mk',
      [
        ['frank', 'Frank'],
        ['find', 'Search'],
        ['list', 'Your list'],
        ['deals', 'Deals']
      ],
      s
    )}${b}</div>${fit.two ? `<div class="paper pane">${s === 'deals' ? elsewhere() : (busy ? dealing() + '<br>' : '') + depth()}</div>` : ''}</div>`,
    keep
  );
  const q = $('#q');
  if (q)
    q.oninput = () => {
      V.f.q = q.value;
      $('#res').innerHTML = results();
    };
}
function results() {
  const f = V.f,
    r = G_.search({ pos: f.pos, max: f.max, can: f.can && !f.q, free: f.free, end: f.end, q: G_.plain(f.q.trim()), n: 40 });
  return rows(r.map(i => mrow(i))) || '<p class="empty">Nobody fits that.</p>';
}
act.mk = k => {
  V.mkt = k;
  put_();
  market();
};
act.fp = p => {
  V.f.pos = p === '' ? null : +p;
  market(true);
};
act.ft = k => {
  V.f[k] = k === 'max' ? (V.f.max ? null : 23) : !V.f[k];
  market(true);
};
act.want = p => {
  const r = G_.find(+p);
  S.G.finds = r;
  for (const i of r) S.G.sc[i] = Math.max(S.G.sc[i] || 0, 1);
  market(true);
  toast(r.length ? 'Frank has turned the mat over.' : "Frank says there isn't one. Not at your prices.");
};
act.bidm = id => {
  const m = S.G.inbox.find(m => m.bid === +id);
  if (m) act.mail(m.id);
};
// ---------- the league, and everybody else's
/* a wide page has room for the rest of the columns, and the last five */
const standings = (id, t = Z.tab(id), q = S.G.cp[id], old) => {
  /* America splits down the middle */
  if (q?.halves && !old && t.length === q.teams.length)
    return ['Eastern Conference', 'Western Conference']
      .map((n, k) => `<h3 class="sub"${k ? '' : ' style="margin-top:0"'}>${n}</h3>${standings(id, t.filter(x => q.halves[k].includes(x.c)), q)}`)
      .join('');
  const half = q?.halves && !old,
    X = half ? { h: 8 } : Z.LGX[id] || {},
    n = t.length,
    big = fit.wide,
    mid = big || fit.two,
    cut = new Set(
      [
        X.ucl,
        (X.ucl || 0) + (X.uel || 0),
        (X.ucl || 0) + (X.uel || 0) + (X.uecl || 0),
        X.h,
        X.u,
        X.po?.[1],
        X.d ? n - X.d : 0
      ].filter(Boolean)
    );
  return `<table class="${big ? 'big' : mid ? 'mid' : ''}"><thead><tr><th></th><th></th><th>P</th>${mid ? '<th>W</th><th>D</th><th>L</th>' : ''}${big ? '<th>F</th><th>A</th>' : ''}<th>GD</th><th>Pts</th>${big ? '<th>Last five</th>' : ''}</tr></thead><tbody>${t.map((x, k) => `<tr class="${isMe(x.c) ? 'me' : ''} ${cut.has(k) ? 'cut' : ''}"><td>${k + 1}</td><td><button data-a="cl:${x.c}">${club(x.c)}</button></td><td>${x.p}</td>${mid ? `<td>${x.w}</td><td>${x.d}</td><td>${x.l}</td>` : ''}${big ? `<td>${x.f}</td><td>${x.a}</td>` : ''}<td>${gd(x.f - x.a)}</td><td><b>${x.pts}</b></td>${big ? `<td>${x.p && !old ? five(x.c, id) : ''}</td>` : ''}</tr>`).join('')}</tbody></table><p class="soft" style="margin-top:10px;font-size:13.5px">${legend(X, n)}${Object.entries(q?.ded || {}).filter(([c]) => t.some(x => x.c === +c)).map(([c, v]) => ` ${esc(C(+c).s)}: ${plural(v, 'point')} taken off.`).join('')}</p>`;
};
/* last season's table, if anybody kept it */
const drawer = id => {
  const q = S.G.cp[id],
    o = q?.old;
  if (o)
    return (
      `<h3 class="sub" style="margin-top:0">${o.s ? o.y : seasonName(o.y)}</h3>` +
      standings(id, o.t.map(([c, p, w, d, l, f, a, pts]) => ({ c, p, w, d, l, f, a, pts })), { ded: o.ded, teams: [] }, 1)
    );
  if (q?.prev) return `<h3 class="sub" style="margin-top:0">How it finished</h3>${q.prev.map((c, k) => `<button class="row" style="grid-template-columns:28px 1fr" data-a="cl:${c}"><span class="soft">${k + 1}</span><b>${club(c)}</b></button>`).join('')}`;
  return '<p class="empty">Nobody kept last season\'s. Come back when this one\'s finished.</p>';
};
const roll = id => {
  const h = (S.G.hist[id] || []).filter(x => x[1] != null && C(x[1]));
  return [...h].reverse().map(([y, c, r]) => `<div class="row" style="grid-template-columns:78px 1fr;min-height:46px"><span class="soft num">${y}</span><span><b>${club(c)}</b>${r != null && r >= 0 && C(r) ? `<small>beat ${esc(C(r).s)}</small>` : ''}</span></div>`).join('');
};
const winners = id => {
  const X = Z.LGX[id] || {},
    a = roll(id),
    b = X.ko ? roll(id + 'K') : '',
    c = X.po ? roll(id + 'P') : '',
    o = [
      b && [X.ko[1], b],
      a && [X.first || 'Champions', a],
      c && ['Up through the play-offs', c]
    ].filter(Boolean);
  return o.length ? o.map(([t, r], k) => `<h3 class="sub"${k ? '' : ' style="margin-top:0"'}>${esc(t)}</h3>${r}`).join('') : '<p class="empty">Nobody has won it yet. Not since you started looking.</p>';
};
const five = (c, id) =>
  `<span class="fmd sm">${Z.runOf(c, 5, id)
    .reverse()
    .map(([m]) => {
      const x = Z.resOf(m, c);
      return `<i class="${x}">${x}</i>`;
    })
    .join('')}</span>`;
const diary = () => {
  const G = S.G;
  if (G.me < 0) return '<p class="empty">No club, no fixtures.</p>';
  const all = [];
  for (const id in G.cp) for (const m of G.cp[id].m) if (isMe(m[1]) || isMe(m[2])) all.push([m, id]);
  all.sort((a, b) => a[0][0] - b[0][0]);
  const done = all.filter(x => x[0][3] >= 0).slice(fit.wide ? -12 : -6),
    nx = all.filter(x => x[0][3] < 0).slice(0, 16),
    rw = ([m, id]) => {
      const o = opp(m),
        h = isMe(m[1]),
        r = m[3] >= 0 ? Z.resOf(m, G.me) : '';
      return `<button class="row" style="grid-template-columns:62px 1fr${r ? ' auto auto' : ''}" data-a="cl:${o}"><span class="soft num" style="font-size:13.5px">${fmt(m[0]).slice(4)}</span><span>${club(o)}<small>${esc(compName(id, m))}, ${m[6] === 'n' ? 'neutral ground' : h ? 'home' : 'away'}</small></span>${r ? `<span class="fmd"><i class="${r}">${r}</i></span><b class="num">${m[3]}–${m[4]}</b>` : ''}</button>`;
    };
  return `<div class="cols">${done.length ? `<div><h3 class="sub gone">Played</h3>${done.map(rw).join('')}</div>` : ''}<div><h3 class="sub">Coming up</h3>${nx.map(rw).join('') || '<p class="empty">Nothing left to play.</p>'}</div></div>`;
};
const cupIds = () =>
  Object.keys(S.G.cp)
    .filter(x => S.G.cp[x].t !== 'L' && S.G.cp[x].rd !== undefined)
    .sort((a, b) => mineIn(b) - mineIn(a));
const bookies = id =>
  `<p style="margin-bottom:6px">The bookmakers' view of who goes next in ${esc(G_.art(L(id).name))}.</p>${rows(
    W.race(id).map(
      x =>
        `<button class="row ${isMe(x.c) ? 'mine' : ''}" style="grid-template-columns:1fr auto" data-a="cl:${x.c}"><span><b>${esc(isMe(x.c) ? 'You' : x.n || '')}</b><small>${club(x.c)}</small></span><b class="num ${x.sec < 18 ? 'bad' : ''}" style="font-size:19px">${W.odds(x.sec)}</b></button>`
    )
  )}`;
const leaders = id => {
  const G = S.G,
    P = G.P,
    l = L(id).teams.flatMap(c => G.sq[c]),
    top = f =>
      l
        .filter(i => f(i) > 0)
        .sort((a, b) => f(b) - f(a) || P.mins[a] - P.mins[b])
        .slice(0, 12);
  return [
    ['Goals', i => P.gls[i]],
    ['Assists', i => P.ast[i]],
    ['Average rating', i => (P.apps[i] > 7 ? avgRat(i) : 0), i => avgRat(i).toFixed(2)]
  ].map(
    ([t, f, v = f]) =>
      `<div><h3 class="sub">${t}</h3>${
        top(f)
          .map(
            (i, k) =>
              `<button class="row" style="grid-template-columns:24px 1fr auto;min-height:44px" data-a="man:${i}"><span class="soft">${k + 1}</span><span><b>${esc(name(i))}</b><small>${club(P.club[i])}</small></span><b class="num">${v(i)}</b></button>`
          )
          .join('') || '<p class="soft" style="font-size:14.5px">Nobody yet.</p>'
      }</div>`
  );
};
export function world(keep) {
  const G = S.G,
    my = G.me >= 0 ? C(G.me).lg : 'ENG1';
  V.lg ||= my;
  const s = V.wld,
    id = V.lg,
    sub = t => `<h2 class="sub" style="margin-top:0">${esc(t)}</h2>`;
  let b = '',
    r = '';
  if (s === 'table') b = V.sea === 1 ? drawer(id) : V.sea === 2 ? winners(id) : standings(id);
  else if (s === 'fix') b = diary();
  else if (s === 'cups')
    b = cupIds()
      .map(x => {
        const c = G.cp[x];
        const st = c.win != null ? `Won by ${esc(C(c.win).s)}` : c.rd.length ? c.rd.at(-1).n : 'League phase';
        return `<button class="row" style="grid-template-columns:1fr auto" data-a="cup:${x}"><b>${esc(c.name)}</b><span class="${mineIn(x) ? 'good' : 'soft'}">${mineIn(x) ? "You're in it" : st}</span></button>`;
      })
      .join('');
  else if (s === 'sack') b = bookies(id);
  else {
    const l = leaders(id);
    if (fit.two) {
      b = l[0];
      r = l[1] + l[2];
    } else b = `<div class="cols three3">${l.join('')}</div>`;
  }
  /* unfolded, the facing page has whatever goes with it */
  if (fit.two && !r)
    r =
      s === 'table'
        ? G.me >= 0
          ? sub(C(G.me).s) + diary()
          : leaders(id)[0]
        : s === 'cups'
          ? cupIds().length
            ? cupPage(cupIds()[0])
            : sub(L(my).name) + standings(my)
          : sub(L(s === 'sack' ? id : my).name) + standings(s === 'sack' ? id : my);
  const pickL =
    s === 'table' || s === 'sack' || s === 'stats'
      ? `<select class="inp" id="lg" aria-label="League" style="margin-bottom:10px">${Object.values(G.lg)
          .filter(l => l.id !== 'EUR' && l.id !== 'OUT')
          .map(
            l =>
              `<option value="${l.id}" ${l.id === id ? 'selected' : ''}>${esc(l.name)}${['gb', 'us'].includes(l.cc) ? '' : `, ${W.country(l.cc)}`}</option>`
          )
          .join('')}</select>${s === 'table' ? `<div class="chips" style="margin:-2px 0 12px">${['Now', 'Last season', 'Winners'].map((t, k) => `<button class="chip" data-a="sea:${k}" aria-pressed="${(V.sea || 0) === k}">${t}</button>`).join('')}</div>` : ''}`
      : '';
  paint(
    `<div class="sheetpage duo ${wood()}"><div class="paper pane">${seg(
      'wl',
      [
        ['table', 'Table'],
        ['fix', 'Fixtures'],
        ['cups', 'Cups'],
        ['sack', 'Sack race'],
        ['stats', 'Players']
      ],
      s
    )}${pickL}${b}</div>${fit.two ? `<div class="paper pane">${r}</div>` : ''}</div>`,
    keep
  );
  const e = $('#lg');
  if (e)
    e.onchange = () => {
      V.lg = e.value;
      world();
    };
}
const gd = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
const mineIn = id => {
  const G = S.G,
    c = G.cp[id];
  if (G.me < 0) return 0;
  if (c.win != null) return 0;
  if (c.late?.includes(G.me)) return 1;
  const r = c.rd.at(-1);
  return +(r
    ? r.ties.some(t => t[4] < 0 && (t[0] === G.me || t[1] === G.me)) ||
      r.ties.some(t => t[4] === G.me) ||
      (r.thru || []).includes(G.me)
    : (c.teams || []).includes(G.me));
};
const legend = (X, n) => {
  const o = [];
  if (X.ucl) o.push(`Top ${X.ucl}: Champions League`);
  if (X.uel) o.push(`next ${X.uel}: Europa League`);
  if (X.uecl) o.push(`next ${X.uecl}: Conference League`);
  if (X.u) o.push(`Top ${X.u} go up`);
  if (X.h) o.push(`Top ${X.h} in each half: play-offs`);
  if (X.ko && !X.h) o.push(`Top ${X.ko[0]}: ${X.ko[1]}`);
  if (X.po) o.push(`${X.po[0]} to ${X.po[1]}: play-offs`);
  if (X.d) o.push(`Bottom ${X.d} go down`);
  return o.join('. ') + (o.length ? '.' : '');
};
act.sea = k => {
  V.sea = +k;
  world();
};
act.wl = k => {
  V.wld = k;
  V.sea = 0;
  put_();
  world();
};
act.cup = id => {
  at(`cup:${id}`);
  slip(cupPage(id));
};
const cupPage = id => {
  const q = S.G.cp[id];
  let b = '';
  if (q.t === 'E') {
    const t = Z.tab(id);
    b = `<h3 class="sub">League phase</h3><table><thead><tr><th></th><th></th><th>P</th><th>GD</th><th>Pts</th></tr></thead><tbody>${t.map((x, k) => `<tr class="${isMe(x.c) ? 'me' : ''} ${k === 8 || k === 24 ? 'cut' : ''}"><td>${k + 1}</td><td><button data-a="cl:${x.c}">${club(x.c)}</button></td><td>${x.p}</td><td>${gd(x.f - x.a)}</td><td><b>${x.pts}</b></td></tr>`).join('')}</tbody></table>`;
  }
  const rd = q.rd
    .slice()
    .reverse()
    .map(
      r =>
        `<h3 class="sub">${esc(r.n)}</h3>${r.ties
          .map(t => {
            const a = q.m[t[2]],
              z = t[3] >= 0 ? q.m[t[3]] : null,
              sc =
                a[3] < 0
                  ? fmt(a[0]).slice(4)
                  : z
                    ? z[3] < 0
                      ? `${a[3]}–${a[4]}`
                      : `${a[3] + z[4]}–${a[4] + z[3]}`
                    : `${a[3]}–${a[4]}`;
            const w = c => (t[4] === c ? `<b>${club(c)}</b>` : t[4] >= 0 ? `<span class="soft">${club(c)}</span>` : club(c));
            return `<div class="row" style="grid-template-columns:1fr auto;min-height:56px"><span>${w(t[0])}<br>${w(t[1])}</span><span class="r num"><b>${sc}</b>${t[5] ? `<small>${t[5][0]}–${t[5][1]} pens</small>` : ''}</span></div>`;
          })
          .join('')}`
    )
    .join('');
  return `<h2>${esc(q.name)}</h2>${q.win != null ? `<p class="body">Won by ${esc(C(q.win).n)}.</p>` : ''}${q.late ? `<p class="body">${q.late.includes(S.G.me) ? 'You come in at' : 'The big clubs come in at'} the third round, when it gets cold.</p>` : ''}${rd}${b}${S.G.hist[id]?.length ? `<h3 class="sub">Winners before</h3>${roll(id)}` : ''}`;
};
/* how they've been getting on, and who's next */
const lately = c => {
  const rw = ([m, id]) => {
    const h = m[1] === c,
      o = h ? m[2] : m[1],
      r = m[3] >= 0 ? Z.resOf(m, c) : '';
    return `<button class="row" style="grid-template-columns:58px 1fr auto${r ? ' auto' : ''};min-height:46px" data-a="cl:${o}"><span class="soft num" style="font-size:13.5px">${fmt(m[0]).slice(4)}</span><span>${club(o)}<small>${esc(S.G.cp[id].name)}, ${m[6] === 'n' ? 'neutral' : h ? 'home' : 'away'}</small></span>${r ? `<span class="fmd"><i class="${r}">${r}</i></span><b class="num">${m[3]}–${m[4]}</b>` : '<span></span>'}</button>`;
  };
  const a = Z.runOf(c, 5).reverse(),
    b = Z.ahead(c, 3);
  return `${a.length ? `<h3 class="sub">Last five</h3>${a.map(rw).join('')}` : ''}${b.length ? `<h3 class="sub">Next</h3>${b.map(rw).join('')}` : ''}`;
};
act.cl = c => {
  c = +c;
  at(`cl:${c}`);
  const G = S.G,
    k = C(c),
    P = G.P,
    t = G.cp[k.lg] ? Z.tab(k.lg).find(x => x.c === c) : null,
    sq = [...G.sq[c]].sort((a, b) => P.ab[b] - P.ab[a]);
  slip(
    `<div class="card-top">${blank(k.kit, 330, c % 3)}<div><h2>${esc(k.n)}</h2><p>${esc(k.gr || '')}${k.gr ? '<br>' : ''}${k.cap.toLocaleString('en-GB')} seats</p></div></div><div class="three"><div><b>${t?.p ? G_.ord(Z.place(c)) : '–'}</b><small>${esc(L(k.lg)?.name || '')}</small></div><div><b>${t ? t.pts : '–'}</b><small>Points</small></div><div><b>${isMe(c) ? W.odds(G.bd + 8) : W.odds(k.sec ?? 60)}</b><small>Next to go</small></div></div><p>${isMe(c) ? 'Managed by you.' : k.mgr ? `Managed by ${esc(k.mgr.n)}, ${esc(k.mgr.tag)}. Likes a ${SHAPES[k.mgr.f].n}.` : ''}</p><p style="margin-top:8px">${dots(c)}</p>${lately(c)}<h3 class="sub">Squad</h3>${sq
      .slice(0, 26)
      .map(
        i =>
          `<button class="row pl" style="min-height:46px" data-a="man:${i}"><span class="pos">${posS(i)}</span><span><b>${esc(name(i))}</b><small>${Math.floor(age(i))}${P.apps[i] ? `, ${plural(P.apps[i], 'match', 'matches')}${P.gls[i] ? `, ${plural(P.gls[i], 'goal')}` : ''}` : ''}</small></span>${lev(i)}</button>`
      )
      .join('')}`
  );
};
act.jobs = () => {
  const G = S.G,
    j = G.jobs.filter(x => x.c !== G.me).sort((a, b) => C(b.c).rep - C(a.c).rep);
  slip(
    `<h2>Situations vacant</h2><p class="body">Known to be available: you.</p>${
      j
        .map(x => {
          const c = C(x.c),
            ap = (G.apps || []).some(a => a.c === x.c),
            p = G_.chanceOf(x.c);
          return `<div class="row" style="grid-template-columns:30px 1fr auto">${mini(c.kit)}<span><b>${esc(c.s)}</b><small>${esc(G_.stands(c.id))}. ${p > 0.6 ? "They'd love you" : p > 0.35 ? "You'd have a chance" : p > 0.12 ? 'Long shot' : 'Dreaming'}</small></span><button class="chip" data-a="apply:${x.c}" ${ap ? 'disabled' : ''}>${ap ? 'Sent' : 'Apply'}</button></div>`;
        })
        .join('') || '<p class="empty">No vacancies today. Somebody will lose 5–0 at the weekend.</p>'
    }`
  );
};
act.apply = c => {
  G_.apply(+c);
  act.jobs();
  toast('Letter sent. You signed it twice by accident.');
};
export function refresh() {
  ({ desk, team, mkt: market, wld: world })[V.tab]?.(true);
  nav();
}
let navf = () => {};
export const nav = () => navf(),
  onNav = f => {
    navf = f;
  };
