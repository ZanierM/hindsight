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
  Cap,
  jobLevel,
  era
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
import * as DL from './deal.js';
import * as MT from './meet.js';
import * as WD from './drama.js';
import * as SC from './scout.js';
import * as OW from './owners.js';
import * as BR from './board.js';
import * as KD from './kids.js';
import * as RV from './rivals.js';
import * as CA from './career.js';
import * as PP from './threads.js';
import * as AU from './audience.js';
import * as SU from './summer.js';
import * as RC from './records.js';
import { IDEAS } from './rivals.js';
import { chalk } from './chalk.js';
import { fit } from './fit.js';
import * as Save from './save.js';
import * as LG from './ledger.js';
import * as RM from './room.js';
import * as VW from './vows.js';
import * as DY from './diary.js';
import * as TY from './trays.js';
import * as BF from './brief.js';
import * as OF from './office.js';
import * as HB from './hub.js';
import * as SH from './shop.js';
import * as GD from './guide.js';
import { about, howMany, TR, trait, known } from './mind.js';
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
/* stay: it's the same desk, so don't move his chair */
export function desk(stay) {
  /* anything that's answered itself since you last sat down */
  if (!S.live) G_.tidy();
  const G = S.G,
    d = G.day,
    k = G.me < 0 ? null : C(G.me);
  const td = BF.items().filter(x => x.w >= 5).length,
    cal = `<button class="cal" data-a="diary" aria-label="Today, in the diary"><b>${LDAY[dow(d)]}</b><strong>${dom(d)}</strong><span>${LMON[month(d) - 1]}</span><em class="hand">${td ? `${td > 9 ? 'lots' : ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][td]} to do` : 'the diary'}</em></button>`;
  const un = G_.unread(),
    m = un.find(x => x.ch && !x.done) || un[0];
  let fx = '';
  if (k) {
    const n = Z.nextFor(G.me);
    if (n) {
      const o = C(opp(n.m)),
        h = isMe(n.m[1]);
      fx = `<button class="fix paper" data-a="prep"><small>${esc(compName(n.id, n.m))}${n.id !== 'FRI' && RV.derby(G.me, o.id) ? ', the derby' : ''}</small><div class="vs">${blank(o.kit, 170, 1)}<h2>${esc(o.s)}</h2></div><p>${when(n.m[0])}, ${h ? 'at home' : 'away'}<br><span class="soft">${esc(G_.stands(o.id))}</span></p>${n.id === 'FRI' && G_.opener() ? `<p class="soft">Season starts ${fmt(G_.opener().m[0])}</p>` : ''}${G.reh?.k === n.k && G.reh.id === n.id && G.reh.w != null ? `<div class="hand">Nish says ${Math.round(G.reh.w * 100)}% we win</div>` : ''}</button>`;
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
    paint(
      `<section class="desk ${wood()}"><h1 class="vh" style="position:absolute;left:-9999px">Your desk</h1><div class="top">${cal}${fx}</div><div class="post">${un.length > 2 ? '<div class="peek" style="transform:rotate(-1.900deg) translate(3px,5px)"></div>' : ''}${un.length > 1 ? '<div class="peek" style="transform:rotate(1.300deg) translate(-2px,3px)"></div>' : ''}${post}<div class="trow">${big && GD.note() ? '<button class="seektab" data-a="pats">Pat’s list</button>' : '<button class="seektab" data-a="seek">Where’s the…?</button>'}<button class="traytab" data-a="trays:${TY.count('ask') > 1 ? 'ask' : 'all'}">All the letters${TY.count('ask') ? `<b>${TY.count('ask')} waiting</b>` : ''}</button></div></div>
  <div class="things">${big ? '' : GD.note()}<button class="thing gaz" data-a="gaz" style="box-shadow:var(--shade)"><div class="mast">The Gazette</div><h3>${esc(hl.h)}</h3><p>${esc(hl.p)}</p>${big && hls[1] ? `<h3 class="two">${esc(hls[1].h)}</h3><p>${esc(hls[1].p)}</p>` : ''}</button>${k ? `<button class="thing folder" data-a="club"><b>${esc(k.s)}</b><span>${esc(G.aim.s)}</span><span>Board: ${G_.mood(G.bd).toLowerCase()}</span></button>` : `<button class="thing folder" data-a="career"><b>Your CV</b><span>${plural(G.my.p || sum(G.my.clubs.map(c => c.p)), 'match', 'matches')}</span></button>`}
  <button class="thing tea" data-a="tea" aria-label="Your tea"><img class="mug" src="img/mug.webp" alt="" width="330" height="314"></button><button class="thing pola${RC.rec().clip.length > 2 || G.album.length > 12 ? ' more' : ''}" data-a="album"><span class="im" data-pic="${al?.id || ''}" style="${al ? '' : 'background:#39483d url(img/hero.webp) 50% 62%/cover'}"></span><span>${al ? esc(al.cap) : 'Photos go here'}</span></button>
  <button class="thing cbt" data-a="cab" aria-label="Trophies">${
    hon.length
      ? `<div class="cups">${[...new Set(hon.map(h => h.art))]
          .slice(0, 3)
          .map(a => `<img src="img/cup_${a}.webp" alt="">`)
          .join('')}</div>`
      : '<img class="keys" src="img/keys.webp" alt="" width="300" height="296">'
  }</button><button class="thing lap hs" data-a="hs"><h3>Hindsight</h3>${S.job ? `<p id="hqp">Nish is on the last match: ${Math.round(S.job.p * 100)}%</p>` : G.rdy ? '<p><b>The report’s ready</b></p>' : ''}<p>${G.hs.n ? `Your calls: ${sgn(G.hs.pts)} points this season` : 'Nish is waiting for you to make a decision'}</p>${big && lc ? `<p style="margin-top:6px">Last one: ${esc(lc.w)}, ${sgn2(lc.d)}</p>` : ''}</button></div></section>`,
      stay
    ),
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
  `<button class="letter paper k-${keyOf(m)}" data-a="mail:${m.id}">${n > 1 ? `<span class="more">${n}</span>` : ''}<span class="from"><b>${esc(G_.who(m.from))}</b><span>${fmt(m.d)}</span></span><h3>${esc(m.t)}</h3><p>${esc(m.b)}</p>${m.ch && !m.done ? `<span class="hand">${wants(m)}</span>` : ''}</button>`;
/* and when it stops wanting one */
const wants = m => {
  const by = G_.dueBy(m),
    n = by == null ? 9 : by - S.G.day;
  if (m.kick != null && by === m.kick) return n < 1 ? 'Wants an answer before kick-off' : 'Wants an answer before the match';
  return by == null
    ? 'Wants an answer'
    : n < 1
      ? 'Wants an answer today'
      : n === 1
        ? 'Wants an answer by tomorrow'
        : `Wants an answer by ${fmt(by)}`;
};
let kept = null;
act.mail = id => {
  const m = G_.item(+id);
  if (!m) return;
  G_.tidy();
  const G = S.G;
  kept = m;
  if (!m.ch) m.read = 1;
  const rep = m.rep && m.i != null ? report(m.i) : '';
  slip(
    `<div class="from"><b>${esc(G_.who(m.from))}</b><span style="margin-right:42px">${fmt(m.d)}</span></div><h2 style="margin-top:8px">${esc(m.t)}</h2><div class="body">${esc(m.b)}</div>${rep}${m.said ? `<div class="said">${m.said[0] ? `<b>${esc(m.said[0])}</b>` : ''}${esc(m.said[1])}</div>` : m.ch ? `<p class="soft" style="margin-top:12px;font-size:14px">${wants(m)}.</p><div style="margin-top:4px">${m.ch.map((c, k) => `<button class="pick" data-a="ans:${m.id}:${k}">${esc(c[0])}</button>`).join('')}</div>` : ''}<div class="btns">${m.i != null && !m.rep ? `<button class="btn alt sm" data-a="man:${m.i}">Look at ${esc(last(m.i))}</button>` : ''}${m.rep ? `<button class="btn sm" data-a="man:${m.i}">See him, and make an offer</button>` : ''}${m.bid != null && m.ch && !m.done && !G.bids.find(b => b.id === m.bid)?.rel ? `<button class="btn sm" data-a="hag:${m.bid}">Talk terms</button>` : ''}${m.go === 'deal' ? `<button class="btn sm" data-a="deal:${m.i}">Carry on</button>` : ''}${m.nx ? `<button class="btn sm" data-a="mail:${m.nx}">Go on</button>` : ''}${m.go === 'kids' && G.me >= 0 ? '<button class="btn sm" data-a="kids">The young ones</button>' : ''}${m.go === 'reg' && WD.canList() ? '<button class="btn sm" data-a="reg">See the list</button>' : ''}${m.up && m.done ? '<button class="btn sm" data-a="upstairs">Go upstairs</button>' : ''}${m.go === 'contracts' ? '<button class="btn sm" data-a="contracts">Talk contracts</button>' : ''}${m.go === 'year' ? `<button class="btn sm" data-a="year:${m.yr}">See the season</button>` : ''}${m.ids ? m.ids.map(i => `<button class="btn alt sm" data-a="man:${i}">${esc(name(i))}, ${PNAME[POS[G.P.p1[i]]].toLowerCase()}</button>`).join('') : ''}${m.go === 'revs' ? '<button class="btn sm" data-a="revs">All of them</button>' : ''}${m.vw ? '<button class="btn alt sm" data-a="vows">What you’ve promised</button>' : ''}</div>${HB.foot(m)}`,
    {
      cls: 'k-' + keyOf(m),
      done: () => {
        HB.from.trays = 0;
        if (V.tab === 'desk') desk(true);
        nav();
      }
    }
  );
  /* unfolded, you can see the pile it came off, so take it off the pile */
  if (fit.two && V.tab === 'desk') {
    desk(true);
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
    const y = $('.slip .in')?.scrollTop || 0;
    act.mail(id);
    if ($('.slip .in')) $('.slip .in').scrollTop = y;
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
    .join(', ')}.${habit(i) >= 0 ? ` ${HNAME[habit(i)]}.` : ''}</p>${
    about(i).length
      ? `<p style="margin-top:8px"><b>As a man:</b> ${about(i)
          .map(x => esc(x.t) + '.')
          .join(' ')} <span class="soft">Frank asked around.</span></p>`
      : ''
  }`;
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
  /* a long one, about something that took years */
  if (G.retro && G.day - G.retro.d < 4) o.push({ d: G.day + 1, h: G.retro.h, p: G.retro.p.join(' '), long: 1 });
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
      o.push({
        d: x.d,
        h: `${A(x.c)} turn to ${lastN(x.n)}`,
        p: x.old
          ? `${x.n} has hung up his boots and bought a whistle. He says he always knew he'd be a manager, which will be news to his managers.`
          : `${x.n} says there is “a lot to work with”. There always is.`
      });
    else if (x.k === 'poach')
      o.push({
        d: x.d,
        h: [`${A(x.to)} take ${lastN(x.n)}`, `${lastN(x.n)} leaves ${A(x.c)} for ${A(x.to)}`][(h * 2) | 0],
        p: `${A(x.to)} liked what ${x.n} had done at ${A(x.c)}, so they've taken him, and his tracksuit. ${A(x.c)} are looking for a manager.`
      });
    else if (x.k === 'leave')
      o.push({
        d: x.d,
        h: `${lastN(x.n)} walks away`,
        p: `${x.n} has left ${A(x.c)} to spend more time with his family. His family have asked for details.`
      });
    else if (x.k === 'champ')
      o.push(
        Z.LGX[x.id]?.first
          ? {
              d: x.d,
              h: `${A(x.c)} finish top`,
              p: `${G.cp[x.id]?.name || ''}: first in the table. Now they have to do it all again in the play-offs.`
            }
          : { d: x.d, h: `${A(x.c)} are champions`, p: `${G.cp[x.id]?.name || ''}: done and dusted.` }
      );
    else if (x.k === 'cupwon' && x.c != null)
      o.push({ d: x.d, h: `${A(x.c)} win it`, p: `${G.cp[x.id]?.name || ''} winners. The ribbon is already in a puddle.` });
    else if (x.k === 'knee')
      o.push({
        d: x.d,
        h: `${last(x.i)} fails his medical`,
        p: `${name(x.i)} got as far as ${A(x.c)}'s car park. The knee is said to be “keen to move on”.`
      });
    else if (x.k === 'woe')
      o.push({
        d: x.d,
        h: `${A(x.c)} can't pay the milkman`,
        p: `${A(x.c)} say reports of a cash problem are “disappointing”. The milkman says so too. They'll have to sell.`
      });
    else if (x.k === 'admin')
      o.push({
        d: x.d,
        h: `${A(x.c)} go under`,
        p: `${A(x.c)} are in administration${x.n ? ` and have lost ${x.n} points` : ''}. Everything's for sale, including the big roller.`
      });
    else if (x.k === 'slide')
      o.push({
        d: x.d,
        h: `${A(x.c)} tighten the belt`,
        p: `${A(x.c)} say there will be no big signings this summer. Or lights in the west stand. Older supporters say they've seen this one before.`
      });
    else if (x.k === 'boom')
      o.push({
        d: x.d,
        h: `Watch ${x.n}`,
        p: `Scouts say there's a generation coming through in ${x.n} that nobody planned. The ${x.n} federation says it planned it.`
      });
    else if (x.k === 'fad')
      o.push({
        d: x.d,
        h: `Everybody's at it`,
        p: `This summer's fashion: a manager who ${IDEAS[x.i].t}. It worked for somebody, so now it'll have to work for everybody.`
      });
    else if (x.k === 'saved')
      o.push({
        d: x.d,
        h: `${A(x.c)} pull through`,
        p: `${A(x.c)} have found the money. Nobody will say which sofa it was down.`
      });
    else if (x.k === 'bought')
      o.push({
        d: x.d,
        h: [`${A(x.c)} sold`, `New owner at ${A(x.c)}`][(h * 2) | 0],
        p: `${A(x.c)} belong to ${{ rich: 'somebody with a yacht', fund: 'an investment fund', fan: 'a man who used to sell programmes there', local: 'a local family' }[x.t]} now. ${{ rich: 'The manager has been told he has their full support, twice.', fund: 'It described the club as “undervalued”, and then the pies.', fan: 'He cried at the signing. The pen ran.', local: "They've promised a new roof, and a different smell." }[x.t]}`
      });
    else if (x.k === 'retire')
      o.push({ d: x.d, h: `${lastN(x.n)} hangs them up`, p: `${x.n} retires, and his knees put out a statement.` });
  }
  for (let k = G.deals.length - 1; k >= 0 && G.day - G.deals[k][0] < 8; k--) {
    const [d, i, a, b, f] = G.deals[k];
    if (
      isMe(a) ||
      isMe(b) ||
      f > 4e7 * era('fee') ||
      (f > 3e6 * era('fee') && ((a >= 0 && C(a).lg === my) || (b >= 0 && C(b).lg === my))) ||
      (f > 1.2e7 * era('fee') && ((a >= 0 && near(a)) || (b >= 0 && near(b))))
    )
      o.push({
        d,
        v: f,
        h: `${last(i)} to ${b < 0 ? 'nobody' : A(b)}`,
        p: `${name(i)} has left ${a < 0 ? 'the queue' : A(a)}${f ? ` for ${money(f)}` : ' for nothing'}.`
      });
  }
  for (const n of SU.news().slice(-3))
    o.push(
      n.win
        ? {
            d: n.d + 1,
            h: `${n.win} win it`,
            p: `${n.win} have won ${SU.KNOWN[n.t.k]}. The rest of the world has congratulated them through its teeth.`
          }
        : {
            d: n.d,
            h: `${n.m[1]} ${n.m[3]}–${n.m[4]} ${n.m[2]}`,
            p: `${Cap(SU.KNOWN[n.t.k])}${n.t.ko.length ? `, ${SU.RN[n.t.ko.at(-1).n]}` : ''}. ${n.m[6] ? `${SU.win(n.m)} went through on penalties, and the other lot are looking at the grass.` : Math.abs(n.m[3] - n.m[4]) > 2 ? 'It could have been more. It was asked to be less.' : 'It was hot, and it went on a bit.'}`
          }
    );
  for (const r of WD.heard().slice(0, 3))
    if (!r.done)
      o.push({
        d: r.d,
        h: [`${A(r.c)} want ${last(r.i)}`, `${last(r.i)} to ${A(r.c)}?`, `${A(r.c)} watching ${last(r.i)}`][
          (hash(r.i, r.d) * 3) | 0
        ],
        p: `The Gazette understands ${A(r.c)} like ${name(r.i)}${r.o >= 0 ? ` of ${A(r.o)}` : ''}. ${WD.pikes().replace("She's", 'We have') || 'You read it here first, and possibly only.'}`
      });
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
    wg = DL.wageBill(G.me),
    ow = DL.owed(G.me),
    cm = DL.coming(G.me);
  slip(`<h2>${esc(k.n)}</h2><p class="soft">${esc(k.gr)}${k.gr ? ', ' : ''}${k.cap.toLocaleString('en-GB')} seats</p><div class="three"><div><b>${Z.tab(k.lg).find(x => x.c === G.me)?.p ? G_.ord(Z.place(G.me)) : '–'}</b><small>${esc(L(k.lg).name)}</small></div><div><b>${c.w}-${c.d}-${c.p - c.w - c.d}</b><small>Your record</small></div><div><b>${G.hs.n ? sgn(G.hs.pts) : '0'}</b><small>From your calls</small></div></div>
  <div class="kv"><span>The board wants</span><span>${esc(G.aim.s)}</span>${G.ult ? `<span class="bad">You need</span><span class="bad">${BR.due()}</span>` : ''}<span>The board</span><span class="${G.bd < 25 ? 'bad' : G.bd > 60 ? 'good' : ''}">${G_.mood(G.bd)}</span><span>The fans</span><span>${G_.fans(G.fan)}</span><span>To spend on players</span><span>${money(k.bud)}</span><span>In the bank</span><span class="${k.bank < 0 ? 'bad' : ''}">${money(k.bank)}</span>${ow ? `<span>Still to pay for players</span><span>${money(ow)}</span>` : ''}${cm ? `<span>Still to come for players</span><span>${money(cm)}</span>` : ''}<span>Wages</span><span>${money(wg)} a week</span><span>Room for wages</span><span>${money(G_.wageRoom())} a week</span><span>Academy</span><span>${stars(k.yo)}</span><span>Training ground</span><span>${stars(k.tr)}</span></div>${G.embargo ? '<p class="bad" style="margin-top:10px">The league has stopped us buying players until the bank is back above nothing.</p>' : ''}<div class="btns two"><button class="btn alt sm" data-a="five">Who's with you</button><button class="btn alt sm" data-a="kids">The young ones</button></div><h3 class="sub">What else they want</h3>${wants_()}<div class="btns"><button class="btn sm" data-a="upstairs">Go upstairs and ask for something</button></div><h3 class="sub">Who works here</h3><div class="kv"><span>${esc(G.chair.n)}</span><span>Owns it. ${CAPN(G.chair.of)}</span><span>What sort of owner</span><span>${OW.boss().n}</span>${['pat', 'nish', 'frank', 'anneke', 'sheila'].map(x => `<span>${G_.STAFF[x][0]}</span><span>${G_.STAFF[x][1]}</span>`).join('')}</div><div class="btns"><button class="btn alt sm" data-a="career">Your career so far</button><button class="btn alt sm" data-a="opts">Save, sound and starting again</button></div>`);
};
const wants_ = () =>
  (S.G.goals ? BR.list() : [])
    .map(
      x =>
        `<div class="row" style="grid-template-columns:1fr auto"><span><b>${esc(x.say)}</b><small>${esc(x.why)}</small></span><span class="r ${BR.early() ? '' : x.ok ? 'good' : 'bad'}">${x.t}</span></div>`
    )
    .join('');
/* the room with the good biscuits */
act.upstairs = () => {
  const G = S.G,
    w = BR.wait(),
    k = OW.boss();
  slip(
    `<h2>${esc(G.chair.n)}</h2><p class="body">${k.t}</p><div class="kv"><span>The board</span><span>${G_.mood(G.bd)}</span><span>They want</span><span>${esc(G.aim.s)}</span>${G.ult ? `<span class="bad">You need</span><span class="bad">${BR.due()}</span>` : ''}</div>${wants_()}<h3 class="sub">Ask for</h3>${
      G.embargo
        ? '<p class="soft">There isn\'t any. That\'s the whole trouble.</p>'
        : w
          ? `<p class="soft">You were only just up here. Leave it ${w > 45 ? 'a couple of months' : w > 14 ? 'a few weeks' : 'a few days'}.</p>`
          : Object.keys(BR.ASKS)
              .map(q => {
                const a = BR.ASKS[q];
                return `<button class="row pl" style="grid-template-columns:1fr auto" data-a="upask:${q}"><span><b>${a.l}</b><small>${a.t(a.v())}</small></span><span class="r soft">${BR.face(BR.odds(q))}</span></button>`;
              })
              .join('') +
            '<p class="soft">One thing at a time, and not again for a while. If it\'s money, he\'ll want something back.</p>'
    }`
  );
};
act.upask = k => {
  const r = BR.ask(k);
  if (!r) return act.upstairs();
  slip(
    `<h2>${r.ok ? 'He said yes' : 'He said no'}</h2><p class="body">${esc(r.t)}</p><div class="btns"><button class="btn" data-a="shut">${r.ok ? 'Thank him and leave' : 'Leave, quietly'}</button></div>`,
    { done: refresh }
  );
  Save.save();
};
/* twenty-five names and a stamp */
act.reg = i => {
  const G = S.G,
    P = G.P,
    can = WD.canList();
  if (typeof i === 'string' && can && !WD.flip(+i)) toast(`That's ${WD.LIMIT}. Take somebody off first.`);
  const l = WD.seniors().sort((a, b) => P.p1[a] - P.p1[b] || P.ab[b] - P.ab[a]),
    n = WD.listed();
  slip(
    `<h2>The list</h2><p class="body">${n} of ${WD.LIMIT}. ${can ? 'Anybody not on it can’t play until the next window. Players of twenty-one and under don’t need a place.' : "It's gone in the post."}</p>${l
      .map(
        j =>
          `<button class="row pl" data-a="reg:${j}" aria-pressed="${!G.unreg?.includes(j)}" ${can ? '' : 'disabled'}><span class="pos">${posS(j)}</span><span><b class="${G.unreg?.includes(j) ? 'soft' : ''}">${esc(name(j))}</b><small class="${G.unreg?.includes(j) ? 'bad' : ''}">${G.unreg?.includes(j) ? 'Left off' : `${Math.floor(age(j))}, on the list`}</small></span>${lev(j)}</button>`
      )
      .join('')}<div class="btns"><button class="btn" data-a="shut">That's the list</button></div>`,
    {
      keep: typeof i === 'string',
      done: () => {
        G_.mend();
        S.G.pat && G_.auto();
        refresh();
        Save.save();
      }
    }
  );
};
const stars = v =>
  v < 25 ? 'A field' : v < 42 ? 'Basic' : v < 58 ? 'Decent' : v < 74 ? 'Good' : v < 88 ? 'Excellent' : 'Best there is';
act.career = () => {
  const G = S.G,
    m = G.my,
    kn = CA.known(),
    pp = PP.people(),
    p = sum(m.clubs.map(c => c.p)),
    w = sum(m.clubs.map(c => c.w));
  slip(
    `<h2>${esc(m.n)}</h2><p class="soft">${p ? `${plural(p, 'match', 'matches')}, ${Math.round((w / p) * 100)}% won` : 'No matches yet'}. Known ${m.rep > 84 ? 'around the world' : m.rep > 74 ? 'across the country' : m.rep > 62 ? 'in the trade' : 'to your family'}.</p>${m.clubs
      .slice()
      .reverse()
      .map(
        c =>
          `<div class="row" style="grid-template-columns:28px 1fr auto">${mini(C(c.c).kit)}<span><b>${esc(C(c.c).s)}</b><small>${fmtY(c.from)} to ${c.to ? fmtY(c.to) : 'now'}${c.how === 'sacked' ? ', sacked' : c.how === 'resigned' ? ', walked out' : c.how === 'expired' ? ', contract up' : ''}</small></span><span class="r num">${c.w}-${c.d}-${c.p - c.w - c.d}</span></div>`
      )
      .join('')}${
      m.yrs?.length
        ? `<h3 class="sub">Season by season</h3>${[...m.yrs]
            .reverse()
            .map(
              y =>
                `<button class="row" style="grid-template-columns:28px 1fr auto" data-a="year:${y.id}">${mini(C(y.c).kit)}<span><b>${y.y}</b><small>${esc(C(y.c).s)}, ${esc(y.ln)}</small></span><span class="r"><b>${G_.ord(y.pl)}</b></span></button>`
            )
            .join('')}`
        : ''
    }${G.me >= 0 ? `<h3 class="sub">Your contract</h3><div class="kv"><span>Until</span><span>${CA.whenOf()}</span><span>Paid</span><span>${money(CA.con().w)} a week</span>${m.earn ? `<span>Earned so far</span><span>${money(m.earn)}</span>` : ''}<span>If they sack you</span><span>${money(CA.owedMe())}</span></div>` : m.earn ? `<p class="soft">Earned so far: ${money(m.earn)}</p>` : ''}${kn.length ? `<h3 class="sub">What you're known for</h3>${kn.map(k => `<div class="row" style="grid-template-columns:1fr"><span><b>${esc(k.n)}</b><small>${esc(k.t)}</small></span></div>`).join('')}` : ''}${pp.length ? `<h3 class="sub">Other managers</h3>${pp.map(k => `<div class="row" style="grid-template-columns:1fr auto"><span><b>${esc(k.n)}</b><small>${esc(k.t)}</small></span><span class="hand">${k.w}</span></div>`).join('')}` : ''}${
      G.me >= 0
        ? `<h3 class="sub">Down the corridor</h3>${PP.desk()
            .map(
              k =>
                `<div class="row" style="grid-template-columns:1fr auto"><span><b>${k.n}</b><small>${esc(k.t)}</small></span><span class="hand">${k.w}</span></div>`
            )
            .join('')}`
        : ''
    }${m.der ? `<p class="soft">Derbies: won ${m.der[0]}, drawn ${m.der[1]}, lost ${m.der[2]}</p>` : ''}${m.hon.length ? `<h3 class="sub">Won</h3>${m.hon.map(h => `<div class="row" style="grid-template-columns:1fr auto"><b>${esc(h.n)}</b><span class="soft">${h.y}</span></div>`).join('')}` : ''}${G.me >= 0 ? '<div class="btns"><button class="btn alt sm" data-a="jobs">See who else is looking</button><button class="btn alt sm" data-a="walk">Resign</button></div>' : ''}<div class="btns"><button class="btn alt sm" data-a="recs">The records</button><button class="btn alt sm" data-a="bye">Retire</button></div>`
  );
};
act.walk = () =>
  slip(
    `<h2>Walk out?</h2><p class="body">You'd leave ${esc(C(S.G.me).s)} tonight, with nothing but the coat. They don't owe you anything if it's your idea.</p><div class="btns"><button class="btn" data-a="walkok">Resign</button><button class="btn alt" data-a="career">Sit back down</button></div>`
  );
act.walkok = () => {
  if (S.G.me < 0) return;
  G_.resign();
  shut();
  Save.save();
  outf();
};
let outf = () => {};
export const onOut = f => (outf = f);
/* five lots of people */
act.five = () => {
  const l = AU.all();
  slip(
    `<h2>Who's with you</h2>${l
      .map(
        x =>
          `<div class="say3"><div><b>${esc(x.n)}</b><small>Wants: ${x.want.replace(/^./, c => c.toLowerCase())}</small></div><span class="hand">${esc(x.w)}</span><div style="grid-column:1/-1">${bar(x.v, 38, 58)}</div><p>${esc(x.y)}.</p></div>`
      )
      .join('')}<p class="soft">They don't all want the same thing. That's most of the job.</p>`
  );
};
/* the ones with boots still too big */
act.kids = () => {
  const G = S.G,
    P = G.P,
    r = RM.room(),
    l = KD.mine(),
    w = KD.worth();
  slip(
    `<h2>The young ones</h2><p class="body">${l.length ? 'Tap one to give him something to work on, or somebody to follow about.' : "There's nobody under twenty-two. It's very quiet."}</p>${l
      .slice(0, 18)
      .map(i => {
        const x = KD.plan(i),
          m = r.men.find(q => q[1] === i),
          u = KD.gone_(i);
        return `<button class="row pl" data-a="kid:${i}"><span class="pos">${posS(i)}</span><span><b>${esc(name(i))}</b><small>${Math.floor(age(i))}. ${x ? KD.WORK[x.k].n : 'No plan'}${m ? `, with ${esc(last(m[0]))}` : ''}${u >= 1 ? '. <span class="good">Coming on</span>' : u <= -1 ? '. <span class="bad">Going back</span>' : ''}</small></span>${lev(i)}</button>`;
      })
      .join('')}${
      w.n
        ? `<h3 class="sub">What the academy's been worth</h3><p>${plural(w.n, 'lad')} up since you came, ${plural(w.st, 'match', 'matches')} played, ${w.sold ? `${money(w.sold)} in sales` : 'nobody sold'}.</p>${w.l
            .filter(x => x[1] > 4 || x[2])
            .slice(0, 5)
            .map(
              ([i, u, f]) =>
                `<div class="row" style="grid-template-columns:1fr auto"><span><b>${esc(name(i))}</b><small>${plural(u, 'match', 'matches')}</small></span><span class="r">${f ? money(f) : P.club[i] === G.me ? 'Still here' : 'Gone'}</span></div>`
            )
            .join('')}`
        : ''
    }`
  );
};
act.kid = i => {
  i = +i;
  const x = KD.plan(i),
    r = RM.room(),
    m = r.men.find(q => q[1] === i),
    q = G_.pots(i);
  slip(
    `<h2>${esc(name(i))}</h2><p class="body">${Math.floor(age(i))}, ${posN(i).toLowerCase()}. ${q ? `${q}, they think.` : ''} ${x && S.G.day - x.d0 > 40 ? `${KD.gone_(i) >= 1 ? `Up ${KD.gone_(i).toFixed(1)}` : KD.gone_(i) <= -1 ? `Down ${Math.abs(KD.gone_(i)).toFixed(1)}` : 'About the same'} since ${fmtY(x.d0)}.` : ''}</p><h3 class="sub">What's he working on?</h3>${KD.can(
      i
    )
      .flatMap(k => (k === 'pos' ? KD.doors(i).map(p => [k, p]) : [[k]]))
      .map(
        ([k, p]) =>
          `<button class="row" style="grid-template-columns:1fr auto;text-align:left" data-a="kidset:${i}:${k}${p != null ? ':' + p : ''}" aria-pressed="${x?.k === k && (p == null || x.p === p)}"><span><b>${k === 'pos' ? `Learning ${PNAME[POS[p]].toLowerCase()}` : KD.WORK[k].n}</b><small>${KD.WORK[k].d}</small></span><span class="hand">${x?.k === k && (p == null || x.p === p) ? 'This' : ''}</span></button>`
      )
      .join(
        ''
      )}<h3 class="sub">Who's looking after him?</h3><p>${m ? `${esc(name(m[0]))}. He's picking things up, the good and the bad.` : 'Nobody yet.'}</p><div class="btns">${m || age(i) > 21.5 ? '' : `<button class="btn alt sm" data-a="wing:${i}">Find him somebody older</button>`}<button class="btn alt sm" data-a="man:${i}">Look at him properly</button><button class="btn alt sm" data-a="kids">All of them</button></div>`
  );
};
act.kidset = (i, k, p) => {
  KD.set(+i, k, typeof p === 'string' ? +p : null);
  VW.check(+i);
  act.kid(i);
  Save.save();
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
    kv = r =>
      `<div class="kv yk">${r
        .filter(Boolean)
        .map(([k, v, c]) => `<span>${k}</span><span class="${c || ''}">${v}</span>`)
        .join('')}</div>`;
  slip(
    `<h2>${y.y}, with hindsight</h2><p class="soft">${esc(C(y.c).s)}, ${esc(y.ln)}</p>${y.pic ? `<div class="yp" data-pic="${y.pic}" role="img" aria-label="${esc(y.cap)}"></div><p class="soft" style="font-size:13.5px;margin-top:5px">${esc(y.cap)}</p>` : ''}<div class="three"><div><b>${G_.ord(y.pl)}</b><small>of ${y.n}</small></div><div><b>${y.pts}</b><small>Points</small></div><div><b class="${y.calls.pts < -0.05 ? 'bad' : y.calls.pts > 0.05 ? 'good' : ''}">${sgn(y.calls.pts)}</b><small>From your calls</small></div></div>${kv(
      [
        ['Won, drawn, lost', `${w}, ${d}, ${l}`],
        ['Goals', `${f} for, ${a} against`],
        ['The board wanted', `${esc(y.aim)}. ${y.ok ? 'Done' : 'Not done'}`, y.ok ? 'good' : 'bad'],
        y.champ && y.pl > 1 && ['Top of the table', esc(y.champ)]
      ]
    )}<div class="cols"><div><h3 class="sub">Where we were</h3>${path(y)}<div class="yx" style="padding-left:11%"><span>First match</span><span>Last match</span></div></div><div><h3 class="sub">The same season, 2,000 times</h3>${bars(y)}<p style="margin-top:8px">On average: ${Math.round(y.mp)} points and ${G_.ord(Math.round(y.mpl))}. We finished ${G_.ord(y.pl)} or better in ${y.as > 0.995 ? 'nearly all' : y.as < 0.005 ? 'almost none' : `${Math.round(y.as * 100)}%`} of them. ${nish(y)}</p></div></div>${y.calls.n ? `<h3 class="sub">Your calls</h3><p>${plural(y.calls.n, 'decision')}. ${Math.abs(y.calls.lp) >= 0.5 ? `Without them, about ${Math.round(y.pts - y.calls.lp)} points in the league.` : "Without them we'd have finished with about the same."}</p>${kv([y.best && ['The best', esc(y.best)], y.worst && ['The worst', esc(y.worst)]])}` : ''}<div class="cols"><div><h3 class="sub">The men</h3>${kv(
      [
        y.top && ['Top scorer', `${esc(y.top[0])}, ${y.top[1]}`],
        y.man && ['Best man', `${esc(y.man[0])}, ${y.man[1].toFixed(2)} from ${y.man[2]}`],
        y.kid && ['Best of the kids', `${esc(y.kid[0])}, ${y.kid[1].toFixed(2)} from ${y.kid[2]}`],
        y.big && ['The big one', esc(y.big)],
        y.bad && ['The other one', esc(y.bad)]
      ]
    )}</div><div>${y.cups.length ? `<h3 class="sub">Cups</h3>${kv(y.cups.map(([n, t, w]) => [esc(n), esc(t), w ? 'good' : '']))}` : ''}<h3 class="sub">Money</h3>${kv(
      [
        ['Through the gate', money(y.fin.gate)],
        ['Television', money(y.fin.tv)],
        ['Wages', money(y.fin.wages)],
        ['Spent on players', money(y.fin.bought)],
        ['Players sold', money(y.fin.sold)]
      ]
    )}</div></div><div class="btns"><button class="btn alt sm" data-a="career">All your seasons</button></div>`,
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
  const cl = RC.rec().clip,
    sh = RC.shelf();
  if (!a.length && !cl.length && !sh.length) return toast('Nothing yet. The first one goes in after your next match.');
  slip(
    `<h2>What you've kept</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px">${a
      .slice(0, 40)
      .map(
        (x, k) =>
          `<div class="pola" style="transform:rotate(${(k % 3) - 1}deg)"><span class="im" data-pic="${x.id}"></span><span>${esc(x.cap)}</span></div>`
      )
      .join(
        ''
      )}</div>${sh.length ? `<h3 class="sub">On the shelf</h3>${sh.map(x => `<div class="row" style="grid-template-columns:1fr"><span><b>${esc(x[0])}</b><small>${esc(x[1])}.</small></span></div>`).join('')}` : ''}${cl.length ? `<h3 class="sub">Cut out and kept</h3><div class="clips">${cl.map((x, k) => `<div class="clipd" style="transform:rotate(${((k * 7) % 5) - 2}deg)"><b>${esc(x.h)}</b><p>${esc(x.p)}</p><small>${fmtY(x.d)}</small></div>`).join('')}</div>` : ''}`
  );
  pics($('#over'));
};
/* Nish's book. One page at a time, so it never looks like homework */
let leaf = 'sum';
act.hsp = k => {
  leaf = k;
  act.hs();
};
const pm = (v, se) => `${LG.sg(v)} <span class="soft">±${(1.96 * se).toFixed(1)}</span>`,
  hue = t => (t.sure ? (t.d > 0 ? 'good' : 'bad') : '');
const LEAF = {
  /* where the points came from. The rows add up */
  sum: () => {
    const y = LG.page(),
      k = Object.values(y.k),
      t = LG.net(k.reduce((a, x) => ({ up: a.up + x.up, dn: a.dn + x.dn, v: a.v + x.v }), { up: 0, dn: 0, v: 0 })),
      rest = y.pts - y.exp - y.inn,
      luck = 1.96 * Math.sqrt(y.vx),
      row = (l, v, c = '') => `<div class="sumr ${c}"><span>${l}</span><b>${v}</b></div>`;
    if (!y.m)
      return `<p style="margin-top:10px">Nothing in the book for this season yet. ${S.G.hs.n ? `Before he bought the book he had you down for ${LG.sg(S.G.hs.pts)} points from ${plural(S.G.hs.n, 'decision')}.` : "Shout something. Change something. He'll be watching."}</p>`;
    return `<p style="margin:10px 0 12px;color:#fff;font-size:17px">${t.sure ? (t.d > 0 ? `Your decisions have been worth about ${t.d.toFixed(1)} points this season.` : `Your decisions have cost about ${(-t.d).toFixed(1)} points this season.`) : `${plural(y.m, 'match', 'matches')} in, he still can't say whether you're helping.`}</p><div class="sums">${row("Pat's team every week, on average days", y.base.toFixed(1))}${row('Your teams and your plans', LG.sg(y.pre, 1))}${row('What you did during matches', LG.sg(y.inn, 1))}${row(`Everything else. ${Math.abs(rest) > luck ? 'More than luck usually manages' : 'Luck, mostly'}`, LG.sg(rest, 1))}${row(`Points from ${plural(y.m, 'match', 'matches')}`, y.pts.toFixed(y.pts % 1 ? 1 : 0), 'end')}</div><p class="soft" style="margin-top:10px;font-size:13.5px">Your part is ${LG.sg(t.d)}, give or take ${(1.96 * t.se).toFixed(2)}. Luck on its own can move ${plural(y.m, 'match', 'matches')} by ${luck.toFixed(0)} points either way.</p>${sits(y)}<details style="margin-top:14px"><summary>How he works it out</summary><p style="margin-top:6px">He plays every match again, hundreds of times, from the moment you decided something: once with it and once without it, with the same bounces of the ball. The gap is what it was worth. Each one starts from where the last one left off, so nothing gets counted twice. He counts chances and not goals, because a shot that hits the post was still a good idea. A cup win counts as three points and getting to penalties as one and a half.</p></details>`;
  },
  kind: () => {
    const y = LG.page(),
      l = Object.entries(y.k).map(([k, x]) => [k, x, LG.net(x)]),
      sg = LG.signed().filter(s => s.st || s.here);
    return `<p style="margin:10px 0 4px">What each sort of decision has been worth this season, in points.</p>${
      l.length
        ? l
            .sort((a, b) => b[2].d - a[2].d)
            .map(
              ([k, x, t]) =>
                `<div class="sumr"><span>${LG.KIND[k] || k}<br><small class="soft">${plural(x.n, 'decision')}. ${t.sure ? (t.d > 0 ? 'It helps' : 'It hurts') : t.maybe ? (t.d > 0 ? 'Probably helps' : 'Probably hurts') : "Can't tell yet"}</small></span><b class="${hue(t)}">${pm(t.d, t.se)}</b></div>`
            )
            .join('')
        : '<p class="empty">Nothing yet.</p>'
    }${
      sg.length
        ? `<h3 class="sub" style="color:#fff">Your signings</h3><p style="margin-bottom:4px">Against whoever would have played instead. Kept apart from the rest, because they're in Pat's team as well.</p>${sg
            .slice(0, 12)
            .map(s => {
              const v = LG.value(s);
              return `<button class="sumr" style="width:100%;text-align:left" data-a="man:${s.i}"><span>${esc(name(s.i))}<br><small class="soft">${s.fee ? money(s.fee) : 'Free'}, ${plural(s.st, 'start')}${s.here ? '' : ', gone'}</small></span><b class="${v ? hue({ d: v.d, sure: Math.abs(v.d) > 1.96 * v.se }) : ''}">${v ? pm(v.d, v.se) : '<span class="soft">not yet</span>'}</b></button>`;
            })
            .join('')}`
        : ''
    }`;
  },
  seen: () => {
    const l = LG.notice().slice(0, 6),
      bad = LG.habits().slice(0, 3),
      good = LG.habits(true).slice(0, 3),
      hab = h =>
        `<div class="sumr"><span>${esc(h.l)}<br><small class="soft">${plural(h.n, 'time')}</small></span><b class="${h.d > 0 ? 'good' : 'bad'}">${pm(h.d, Math.sqrt(h.v))}</b></div>`;
    return `<p style="margin:10px 0 4px">${l.length ? "Things he's drawn a circle round. None of it is proof." : 'Nothing worth a circle yet. Give him a few more matches.'}</p>${l.map(x => `<p class="sumr" style="display:block;color:#dce8f1">${esc(x.t)}</p>`).join('')}${bad.length ? `<h3 class="sub" style="color:#fff">The same mistake twice</h3>${bad.map(hab).join('')}` : ''}${good.length ? `<h3 class="sub" style="color:#fff">What you're good at</h3>${good.map(hab).join('')}` : ''}`;
  },
  book: () => {
    const B = LG.book(),
      one = (e, k, w) =>
        `<details class="dec"><summary><span>${esc(e.w)}<br><small class="soft">${esc(e.t)}, ${esc(C(e.o)?.s || '')}, ${fmt(e.d)}</small></span><b class="${e.sure === 1 ? (e.e > 0 ? 'good' : 'bad') : ''}">${sgn2(e.e)}</b></summary><p>${esc(e.said || 'He only keeps the words for the last thirty.')}</p></details>`;
    return `<div class="btns two"><button class="btn alt sm" data-a="rep">The reports</button><button class="btn alt sm" data-a="eyes">In pictures</button></div>${S.job ? `<p style="margin-top:10px" id="hqp">Nish is on the last match: ${Math.round(S.job.p * 100)}%</p><button class="chip" data-a="hqstop">Tell him not to bother</button>` : ''}${B.best.length ? `<h3 class="sub" style="color:#fff">Your best calls</h3>${B.best.slice(0, 3).map(one).join('')}` : ''}${B.worst.length ? `<h3 class="sub" style="color:#fff">Your worst</h3>${B.worst.slice(0, 3).map(one).join('')}` : ''}<h3 class="sub" style="color:#fff">Lately</h3>${B.d.slice(0, 16).map(one).join('') || '<p class="empty">No decisions yet. Shout something. Change something. He\'ll be watching.</p>'}`;
  }
};
/* the same positions he's seen a thousand times, and what you got out of them */
const sits = y => {
  const l = Object.keys(LG.SIT)
    .filter(k => y.sit[k]?.n >= 3)
    .map(k => {
      const s = y.sit[k],
        d = (s.p - s.e) / s.n,
        se = Math.sqrt(s.v) / s.n;
      if (s.n < 6)
        return `<div class="sumr"><span>${LG.SIT[k]}<br><small class="soft">${plural(s.n, 'match', 'matches')}. He wants six before he'll put a number on it</small></span><b class="soft">not yet</b></div>`;
      return `<div class="sumr"><span>${LG.SIT[k]}<br><small class="soft">${plural(s.n, 'match', 'matches')}, ${(s.p / s.n).toFixed(1)} points each. He'd say ${(s.e / s.n).toFixed(1)}</small></span><b class="${Math.abs(d) > 1.96 * se ? (d > 0 ? 'good' : 'bad') : ''}">${LG.sg(d, 1)}</b></div>`;
    });
  return l.length
    ? `<h3 class="sub" style="color:#fff">When it's like this</h3><p style="margin-bottom:4px">Points a match against what he'd expect from the same position.</p>${l.join('')}`
    : '';
};
act.hs = () => {
  /* he's just finished: that's what you came for */
  if (S.G.rdy && S.G.reps?.length) return act.rep('0');
  const on = $('.slip .hsb');
  slip(
    `<div class="lap hsb"><h3 style="font-size:24px">Hindsight</h3><div class="seg" role="group" style="margin-top:10px">${[
      ['sum', 'The sum'],
      ['kind', 'By kind'],
      ['seen', 'Noticed'],
      ['book', 'The book']
    ]
      .map(([k, l]) => `<button data-a="hsp:${k}" aria-pressed="${k === leaf}">${l}</button>`)
      .join('')}</div>${LEAF[leaf]()}</div>`,
    { keep: !!on, cls: 'dark' }
  );
  if (on) $('.slip .in').scrollTop = 0;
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
    return HB.roster(
      [
        ['Starting', a],
        ['Bench', b],
        ['Also here', c],
        ['Out on loan', G_.lent()]
      ],
      status
    );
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
      `<div class="room"><div class="pins"><button class="pin paper" data-a="room"><b>${RM.supWord(RM.support())}</b><span>${esc(last(RM.captain()))} has the armband</span></button><button class="pin paper" data-a="why"><b>Why this team?</b><span>${G.pat ? 'Pat picked it' : 'You picked it'}</span></button><button class="pin paper" data-a="vows"><b>Promises</b><span>${VW.list().length ? `${VW.list().length} to keep${VW.list().some(v => v.risk) ? ', <i class="bad">one at risk</i>' : ''}` : 'You don’t owe anybody'}</span></button><button class="pin paper" data-a="moods"><b>Moods</b><span>${(n => (n ? `${plural(n, 'man', 'men')} unhappy` : 'Nobody unhappy'))(G.sq[G.me].filter(i => G.P.mor[i] < 37 && G.P.par[i] < 0).length)}</span></button></div><h2 class="bench">Starting in a ${SHAPES[G.tac.sh].n}</h2>${bays(a)}<h2 class="bench">Bench</h2>${bays(b)}${c.length ? `<h2 class="bench">Also here</h2>${bays(c)}` : ''}${out.length ? `<h2 class="bench">Out on loan</h2>${bays(out)}` : ''}</div>`,
    keep
  );
}
const peg = (i, j) => {
  const P = S.G.P,
    inj = P.inj[i] > S.G.day;
  return `<button class="peg" style="left:${j * 33.333}%" data-a="man:${i}">${cloth(i, 264, j)}${inj ? `<span class="tag inj" title="Injured">✚</span>` : P.ban[i] ? '<span class="tag red" title="Suspended">!</span>' : P.mor[i] < 30 ? '<span class="tag un" title="Unhappy">☹</span>' : ''}<span class="tape"><span>${esc(last(i))}</span><b class="num">${Math.round(P.ab[i] / 10)}</b>${bar(inj ? 8 : P.fit[i], 65, 82)}</span></button>`;
};
export const status = i => {
  const G = S.G,
    P = G.P;
  if (P.inj[i] > G.day) return `<span class="bad">${HURT[P.why[i]]?.[0] || 'injured'}, ${back(P.inj[i] - G.day)}</span>`;
  if (P.ban[i]) return `<span class="bad">suspended for ${plural(P.ban[i], 'match', 'matches')}</span>`;
  if (P.par[i] >= 0) return P.club[i] === G.me ? `on loan from ${esc(C(P.par[i]).s)}` : `on loan at ${esc(C(P.club[i]).s)}`;
  if (G.unreg?.includes(i) && P.club[i] === G.me) return '<span class="bad">not on the list</span>';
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
/* how he feels about things, and what's behind it. Nothing moves his mood that isn't on this list */
const feels = i => {
  const l = RM.why(i)
    .filter(w => w.k !== 'trust')
    .slice(0, 4);
  const w = OF.drill(i);
  return `${l.length ? `<ul class="why">${l.map(w => `<li class="${w.v > 0 ? 'up' : 'dn'}">${esc(w.t)}</li>`).join('')}</ul>` : ''}<details><summary>What’s behind that</summary>${HB.facets(
    i
  )
    .map(
      f => `<p class="line"><small>${f.l}</small><span class="${f.v > 1 ? 'good' : f.v < -1 ? 'bad' : ''}">${esc(f.t)}</span></p>`
    )
    .join(
      ''
    )}</details><p style="margin-top:8px">${RM.trustWord(RM.trust(i))}. <span class="soft">${RM.STAND[RM.standing(i)]}.${w != null ? ` ${OF.drillWord(w)}.` : ''}</span></p>`;
};
/* what you know about him as a man. It fills up as you watch him, talk to him and lose with him */
const who_ = (i, mine) => {
  const l = about(i),
    n = howMany(i),
    G = S.G;
  if (!n && !mine) return '';
  const f = mine ? RM.friends(i, 2) : [],
    foe = mine ? RM.rows(i) : [],
    r = mine ? RM.room() : null,
    m = r?.men.find(q => q[0] === i || q[1] === i),
    nm = j => `<button data-a="man:${j}" style="text-decoration:underline;text-underline-offset:3px">${esc(last(j))}</button>`;
  return `<h3 class="sub">The man</h3><p>${l.length ? l.map(x => esc(x.t) + '.').join(' ') : 'Nothing unusual that anybody has noticed.'} <span class="soft">${n >= TR.length ? '' : n < 4 ? 'You hardly know him.' : n < 9 ? "There's more to him than that." : 'You know him pretty well.'}</span></p>${mine && r.cap === i ? '<p style="margin-top:6px"><b>He\'s your captain.</b></p>' : ''}${f.length || foe.length || m || (mine && r.s[i] != null) ? `<p style="margin-top:6px">${f.length ? `Close to ${f.map(nm).join(' and ')}. ` : ''}${foe.length ? `Not speaking to ${foe.map(nm).join(' or ')}. ` : ''}${m ? (m[0] === i ? `Looking after ${nm(m[1])}. ` : `${nm(m[0])} is looking after him. `) : ''}${r.s[i] != null ? `Still settling in: ${r.s[i] < 40 ? 'early days' : r.s[i] < 70 ? 'getting there' : 'nearly'}.` : ''}</p>` : ''}${G.me < 0 ? '' : ''}`;
};
const answered = (i, t) =>
  slip(
    `<h2>${esc(last(i))}</h2><div class="said" style="margin-top:14px">${esc(t)}</div><div class="btns"><button class="btn alt sm" data-a="man:${i}">Back to him</button></div>`
  );
act.band = i => {
  i = +i;
  const was = RM.captain(),
    ok = RM.armband(i);
  answered(
    i,
    `${ok ? `${last(i)} puts it on and checks it in the window when he thinks nobody's looking. The room seems happy with it.` : `${last(i)} takes it. A couple of the older ones look at each other. They'd have picked somebody else.`}${was >= 0 && was !== i ? ` ${last(was)} hands it over without saying anything.` : ''}`
  );
  Save.save();
};
act.wing = i => {
  i = +i;
  const P = S.G.P,
    r = RM.room(),
    l = S.G.sq[S.G.me]
      .filter(j => j !== i && age(j) > 27 && P.par[j] < 0 && !r.men.some(m => m[0] === j))
      .sort(
        (a, b) =>
          trait(b, 'pro') +
          trait(b, 'lea') -
          trait(a, 'pro') -
          trait(a, 'lea') +
          (P.p1[b] === P.p1[i] ? 4 : 0) -
          (P.p1[a] === P.p1[i] ? 4 : 0)
      );
  if (r.men.length >= 3) return answered(i, "Three of them are already looking after somebody. Any more and it's a school.");
  slip(
    `<h2>Who looks after ${esc(last(i))}?</h2><p class="body">He'll pick things up from him, the good and the bad.</p>${
      l
        .slice(0, 8)
        .map(
          j =>
            `<button class="row" style="grid-template-columns:1fr auto;text-align:left" data-a="wingok:${i}:${j}"><span><b>${esc(name(j))}</b><small>${Math.floor(age(j))}. ${esc(
              ['pro', 'lea', 'eth', 'tem']
                .filter(k => known(j, k))
                .map(k => about(j).find(x => x.k === k)?.t)
                .filter(Boolean)
                .slice(0, 2)
                .join('. ') || "You don't know him that well"
            )}</small></span><span class="pos">${posS(j)}</span></button>`
        )
        .join('') || '<p class="empty">There isn\'t anybody old enough.</p>'
    }`
  );
};
act.wingok = (i, j) => {
  RM.DO.mentor({ i: +j, j: +i });
  answered(+i, `${last(+j)} says he'd be glad to. ${last(+i)} has moved his boots to the next peg before anybody's told him to.`);
  Save.save();
};
/* the small print, in ordinary print */
const small = (i, mine, out) => {
  const c = DL.clause(i),
    x = DL.loan(i),
    G = S.G,
    l = [];
  if (x && (x.own === G.me || x.at === G.me)) {
    const us = x.at === G.me;
    l.push(
      `${us ? 'You pay' : `${C(x.at).s} pay`} ${x.sh === 1 ? 'all' : `${x.sh * 100}%`} of his wages${x.opt ? `, and ${us ? 'you' : 'they'} ${x.opt === 'obl' ? 'have to' : 'can'} buy him in June for ${money(x.f)}` : ''}.`
    );
  }
  if (mine || out) {
    if (c?.rel) l.push(`Anybody who pays ${money(c.rel)} can talk to him.`);
    if (c?.so && c.so.o === G.me) l.push(`${C(c.so.c).s} get ${c.so.p}% of anything over ${money(c.so.paid)} when you sell him.`);
    if (c?.bon)
      l.push(
        `${C(c.bon.c).s} get ${money(c.bon.amt)} if he plays ${plural(Math.max(1, DL.APPS - (G.P.capps[i] - c.bon.a0)), 'more match', 'more matches')}.`
      );
    if (c?.bb) l.push(`${C(c.bb.c).s} can have him back for ${money(c.bb.f)} until August ${year(c.bb.to)}.`);
  } else if (c) {
    if (c.so?.c === G.me) l.push(`You get ${c.so.p}% of anything over ${money(c.so.paid)} when he's sold.`);
    if (c.bon?.c === G.me)
      l.push(
        `They owe you ${money(c.bon.amt)} if he plays ${plural(Math.max(1, DL.APPS - (G.P.capps[i] - c.bon.a0)), 'more match', 'more matches')}.`
      );
    if (c.bb?.c === G.me) l.push(`You can have him back for ${money(c.bb.f)} until August ${year(c.bb.to)}.`);
  }
  return l.map(t => `<p class="soft">${esc(t)}</p>`).join('');
};
/* how he's getting on where he is */
const loan_ = i => {
  const h = DL.how(i);
  return h
    ? `<h3 class="sub">At ${esc(C(S.G.P.club[i]).s)}</h3><p><b class="${h.bad ? 'bad' : ''}">${h.l}.</b> ${esc(h.ev)}</p>`
    : '';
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
  <div class="three"><div>${lev(i)}<small style="display:block">Level</small></div><div><b>${Math.floor(age(i))}</b><small>${p || 'Age'}</small></div><div><b>${money(mine || away || c < 0 ? value(i) : DL.asking(i).v)}</b><small>${mine || away || c < 0 ? 'Worth' : "They'd want"}</small></div></div>
  ${VW.list()
    .filter(v => v.i === i)
    .map(
      v =>
        `<div class="vow${v.risk ? ' risk' : ''}"><p><b>You promised him ${esc(VW.SAID[v.k](v.v))}${v.k === 'sell' ? '' : `, by ${fmt(v.v.by)}`}.</b></p><p>${esc(v.t)}</p>${v.go !== `man:${i}` ? `<div class="chips"><button class="chip" data-a="${v.go}">${esc(v.l)}</button></div>` : ''}</div>`
    )
    .join(
      ''
    )}${mine ? `<div class="q"><span>Fitness</span>${bar(P.fit[i], 65, 82)}<b>${P.fit[i]}</b></div><div class="q"><span>Mood: ${moodWord(P.mor[i]).toLowerCase()}</span>${bar(P.mor[i], 36, 60)}<b>${P.mor[i]}</b></div>${feels(i)}` : ''}
  <h3 class="sub">This season</h3><p>${P.apps[i] ? `${plural(P.apps[i], 'match', 'matches')}, ${gk ? `${P.cs[i]} clean sheets` : `${plural(P.gls[i], 'goal')}, ${plural(P.ast[i], 'assist')}`}, average ${avgRat(i).toFixed(1)}` : "Hasn't played."}</p>
  ${k > 0 ? `<h3 class="sub">What he\'s like</h3>${habit(i) >= 0 ? `<p style="margin-bottom:4px"><b>${HNAME[habit(i)]}</b></p>` : ''}${(k > 1 ? (r.length > 6 ? [...r.slice(0, 4), ...r.slice(-2)] : r) : r.slice(0, 2)).map(([x, v]) => `<div class="q"><span>${ATN[x]}</span>${bar(v, 50, 66)}<b>${k > 1 ? Math.round(v) : '?'}</b></div>`).join('')}` : '<p class="soft" style="margin-top:12px">Nobody has watched him properly yet. Send somebody.</p>'}${k === 2 && G.rp?.[i] && SC.fresh(i) ? `<p class="soft">${G.rp[i].s.map(q => SC.MEN[q].n).join(' and ')} saw him on ${fmt(G.rp[i].d)}. “${SC.sure(G.rp[i].w)}”</p>` : ''}
  ${mine || c < 0 ? '' : ''}<h3 class="sub">Contract</h3><p>${c < 0 ? "None. He's free, and he's warm." : `${mine || k > 1 ? money(P.wage[i]) + ' a week, until' : 'Until'} June ${2000 + P.end[i]}${(mine || out) && yrsLeft(i) < 0.6 ? '. <b class="bad">Nearly up</b>' : ''}`}</p>${small(i, mine, out)}${out ? loan_(i) : ''}
  ${who_(i, mine)}
  ${HB.tale(i)}
  <div class="btns">${G.me < 0 ? '' : out ? `<button class="btn sm" data-a="talk:${i}">Offer him a new contract</button>${W.windowOpen() ? `<button class="btn alt sm" data-a="recall:${i}">Call him back</button>` : `<p class="soft" style="text-align:center">You can call him back when the window opens${month(G.day) > 8 ? ' in January' : ' on 1 July'}.</p>`}` : away ? `<button class="btn alt sm" data-a="star:${i}">${G.short.includes(i) ? 'Off your list' : 'Add to your list'}</button><p class="soft" style="text-align:center">He's out on loan, so nobody can buy him until the summer.</p>` : mine ? (P.par[i] >= 0 ? '' : `<div class="btns two" style="margin:0"><button class="btn sm" data-a="word:${i}">Have a word</button><button class="btn sm" data-a="talk:${i}">New contract</button></div><div class="btns two" style="margin:0"><button class="btn alt sm" data-a="lst:${i}">${P.lst[i] ? 'Take him off the market' : 'Put him up for sale'}</button><button class="btn alt sm" data-a="lout:${i}">Send him on loan</button></div>${age(i) < 22 ? `<button class="btn alt sm" data-a="kid:${i}">What he's working on</button>` : ''}<button class="btn alt sm" data-a="rel:${i}">Let him go</button>`) : `${of ? `<button class="btn sm" data-a="deal:${i}">Your offer: ${['waiting', 'they want more', 'accepted', '', '', '', '', '', 'turned down'][of.st] || ''}</button>` : `<button class="btn sm" data-a="deal:${i}">${c < 0 ? 'Talk to him' : 'Make an offer'}</button>`}${DL.clause(i)?.bb?.c === G.me && W.windowOpen() ? `<button class="btn sm" data-a="fetch:${i}" ${DL.clause(i).bb.f > C(G.me).bud ? 'disabled' : ''}>Buy him back for ${money(DL.clause(i).bb.f)}</button>` : ''}<button class="btn alt sm" data-a="three:${i}">Ask Pat, Frank and Nish</button><div class="btns two" style="margin:0"><button class="btn alt sm" data-a="scout:${i}" ${sc || (k > 1 && !SC.again(i)) ? 'disabled' : ''}>${sc ? `${SC.MEN[sc.s ?? 0].n} is on the way` : k > 1 ? (SC.again(i) ? 'Send another cousin' : "We've seen him") : 'Send somebody to look'}</button><button class="btn alt sm" data-a="star:${i}">${G.short.includes(i) ? 'Off your list' : 'Add to your list'}</button></div>`}${G.me < 0 ? '' : `<button class="btn alt sm" data-a="cmpadd:${i}">Put him next to somebody</button>`}</div>`);
};
act.star = i => {
  const s = S.G.short,
    k = s.indexOf(+i);
  k >= 0 ? s.splice(k, 1) : s.unshift(+i);
  act.man(i);
  if (V.tab === 'mkt') market(true);
};
act.scout = i => {
  const m = G_.send(+i);
  if (m) {
    toast(`${m.n} has gone to find the car.`);
    act.man(i);
  } else
    toast(
      S.G.scout.length > 2
        ? 'Frank and both his cousins are already out. Three at a time.'
        : "Everybody who hasn't seen him is out looking at somebody else."
    );
};
/* where Frank and the cousins spend the week */
const whereabouts = () => {
  const n = SC.net();
  return `<h3 class="sub">Where they are</h3>${SC.MEN.map((m, k) => {
    const j = n.at[k],
      t = S.G.scout.find(t => (t.s ?? 0) === k);
    return `<button class="row pl" style="grid-template-columns:1fr auto" data-a="where:${k}"><span><b>${m.n}</b><small>${m.t}${n.n[k] ? ` Right about ${n.ok[k]} of the last ${n.n[k]} we bought.` : ''}</small></span><span class="r"><b>${esc(SC.PLACES[j].n)}</b><small style="display:block">${t ? `Out watching ${esc(last(t.i))}` : `Knows it: ${SC.word(n.v[j]).toLowerCase()}`}</small></span></button>`;
  }).join('')}<p class="soft">The better they know a place, the more players they hear about and the less they guess.</p>`;
};
act.where = k => {
  k = +k;
  const n = SC.net(),
    m = SC.MEN[k];
  slip(
    `<h2>Where to, ${m.n}?</h2><p class="body">${m.t}</p>${SC.PLACES.map((p, j) => [p, j])
      .sort((a, b) => n.v[b[1]] - n.v[a[1]])
      .map(
        ([p, j]) =>
          `<button class="row pl" style="grid-template-columns:1fr auto" data-a="wherego:${k}:${j}"><span><b>${esc(p.n)}</b><small>We know it: ${SC.word(n.v[j]).toLowerCase()}</small></span><span class="r">${n.at[k] === j ? '<b>There now</b>' : SC.cost(j) ? `${money(SC.cost(j))} a week` : 'Nothing'}</span></button>`
      )
      .join('')}`
  );
};
act.wherego = (k, j) => {
  SC.post(+k, +j);
  shut();
  toast(`${SC.MEN[+k].n} has packed. ${SC.PLACES[+j].n}, until you say otherwise.`);
  market(true);
  Save.save();
};
act.lst = i => {
  G_.list(+i, S.G.P.lst[i] ? 0 : 1);
  act.man(i);
};
act.lout = i => {
  i = +i;
  const l = DL.homes(i),
    P = S.G.P;
  slip(
    `<h2>Where to, for ${esc(last(i))}?</h2><p class="body">${l.length ? `Until the end of June. You can fetch him back ${month(S.G.day) > 6 && month(S.G.day) < 12 ? 'in January' : 'before the window shuts'} if he isn't playing. He's on ${money(P.wage[i])} a week.` : 'Nobody at the right level has room for him. Ask again next week.'}</p>${l
      .map(
        x =>
          `<button class="row pl" style="grid-template-columns:30px 1fr" data-a="loutok:${i}:${x.c}">${mini(C(x.c).kit)}<span><b>${esc(C(x.c).s)}</b><small>${DL.QUEUE[x.q]} They pay ${x.sh === 1 ? 'all his wages' : `${x.sh * 100}% of his wages`}${x.fee ? ` and ${money(x.fee)} for the loan of him` : ''}.${x.opt ? ` They can buy him in June for ${money(x.opt)}.` : ''}</small></span></button>`
      )
      .join('')}<div class="btns"><button class="btn alt" data-a="man:${i}">Keep him here</button></div>`
  );
};
act.loutok = (i, c) => {
  i = +i;
  const x = DL.homes(i).find(x => x.c === +c);
  if (!x || S.G.P.club[i] !== S.G.me) return act.lout(i);
  const k = G_.loanOut(i, x);
  shut();
  toast(`${last(i)} has gone to ${k.s} until the summer.`);
  G_.mend();
  refresh();
  Save.save();
};
/* sit the three of them down */
act.three = i => {
  i = +i;
  const m = MT.meet(i),
    G = S.G,
    W3 = { pat: ['Pat', 'Would he fit?'], frank: ['Frank', 'Can he play?'], nish: ['Nish', 'Does it add up?'] },
    mine = G_.offerFor(i);
  slip(
    `<h2>What about ${esc(last(i))}?</h2>${Object.keys(W3)
      .map(
        k =>
          `<div class="say3"><div><b>${W3[k][0]}</b><small>${W3[k][1]}</small></div><span class="hand">${m.v[k] == null ? 'No idea' : m.v[k] > 0 ? 'Yes' : m.v[k] < 0 ? 'No' : 'If you like'}</span><p>${esc(m.t[k])}</p>${m.rec[k] ? `<small class="soft">Right ${m.rec[k][0]} times out of ${m.rec[k][1]} so far.</small>` : ''}</div>`
      )
      .join(
        ''
      )}<p class="body" style="margin-top:12px">${m.sum}</p><div class="btns"><button class="btn" data-a="deal:${i}">${mine ? 'Back to the offer' : G.P.club[i] < 0 ? 'Talk to him' : 'Make an offer'}</button>${G_.know(i) < 2 && !G.scout.some(t => t.i === i) ? `<button class="btn alt sm" data-a="scout:${i}">Send somebody to look</button>` : ''}<button class="btn alt sm" data-a="man:${i}">Leave it for now</button></div>`
  );
  Save.save();
};
/* they want him, and you want it done properly */
let HG = null;
act.hag = (id, k, v) => {
  id = +id;
  if (typeof k !== 'string') k = '';
  const G = S.G,
    b = G.bids.find(x => x.id === id);
  if (!b || b.st !== 0 || b.rel) return;
  if (HG?.id !== id || !k) HG = { id, fee: b.fee, up: b.inst ? 0 : 1, so: b.so || 0, bb: b.bb || 0 };
  if (k === 'fee') HG.fee = roundM(Math.max(b.fee * 0.7, HG.fee * (1 + 0.04 * v) + (HG.fee < 1e6 ? 25e3 : 1e5) * v));
  else if (k) HG[k] = +v;
  const t = hagT(b),
    p = (h, key, l) =>
      `<div class="pk"><span>${h}</span><div class="chips">${l.map(([v, w]) => `<button class="chip" data-a="hag:${id}:${key}:${v}" aria-pressed="${HG[key] === v}">${w}</button>`).join('')}</div></div>`;
  slip(
    `<h2>Selling ${esc(last(b.i))}</h2><p class="body">${esc(C(b.c).s)} are offering ${esc(DL.spell(DL.terms(b), b.i))}. You make him worth ${money(value(b.i))}. Ask for too much and they'll go.</p><div class="kv"><span>The price</span><span>${money(HG.fee)}</span></div><div class="btns two"><button class="btn alt sm" data-a="hag:${id}:fee:-1">A bit less</button><button class="btn alt sm" data-a="hag:${id}:fee:1">A bit more</button></div>${
      b.inst || b.inst0
        ? p('When they pay', 'up', [
            [0, 'Over two summers'],
            [1, 'All now']
          ])
        : ''
    }${p('Your cut of any profit', 'so', [
      [0, 'None'],
      [10, '10%'],
      [20, '20%']
    ])}${p('Can you buy him back?', 'bb', [
      [0, 'No'],
      [1, `Yes, for ${money(roundM(total_(t) * 1.4 + (t.bon || 0)))}`]
    ])}<div class="btns"><button class="btn" data-a="hagok:${id}">Put it to them</button><button class="btn alt sm" data-a="bidm:${id}">Back to the letter</button></div>`,
    { keep: !!k }
  );
};
const total_ = t => DL.total(t),
  hagT = b => {
    const s = b.inst || b.inst0 || 0,
      r = s ? s / Math.max(b.fee, s * 1.2) : 0,
      inst = HG.up ? 0 : roundM(HG.fee * r);
    return { fee: HG.fee - inst, inst, bon: b.bon || 0, so: HG.so, bb: HG.bb };
  };
act.hagok = id => {
  id = +id;
  const b = S.G.bids.find(x => x.id === id);
  if (!b || !HG) return;
  const r = G_.hagged(id, hagT(b));
  if (r == null) return shut();
  HG = null;
  toast(r === 2 ? "They've said yes." : r ? "They've come back with something." : "They've gone.");
  const m = S.G.inbox.find(m => m.bid === id);
  m ? act.mail(m.id) : shut();
  Save.save();
};
/* you kept first refusal on him */
act.fetch = i => {
  i = +i;
  const x = DL.clause(i)?.bb,
    G = S.G;
  if (!x || x.c !== G.me || !W.windowOpen() || x.f > C(G.me).bud) return;
  G.offers = G.offers.filter(o => o.i !== i);
  G.offers.push({ i, fee: x.f, T: DL.blank(x.f), st: 2, by: G.day, n: 1, ask: x.f });
  deal_(i);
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
    k = C(G.me),
    no = renew ? RM.wont(i) : '';
  if (no)
    return slip(
      `<h2>He won't talk about it</h2><p class="body">${esc(no)}</p><div class="btns"><button class="btn alt sm" data-a="man:${i}">Back to him</button></div>`
    );
  if (!renew && !free && !(o && o.st === 2)) {
    if (o?.st === 1 && o.loan)
      return slip(
        `<h2>${esc(C(c).s)} on ${esc(last(i))}</h2><p class="body">${esc(o.why)}</p>${loanKv(i, o.want)}<div class="btns"><button class="btn" data-a="tkln:${i}">Agree to that</button><button class="btn alt" data-a="loan:${i}">Ask for something else</button></div>`
      );
    const view = DL.asking(i),
      ask = view.v,
      op = [0.8, 0.9, 1, 1.12].map(x => roundM(ask * x)),
      want = o?.st === 1 && !o.loan ? o.want : null;
    if (!W.windowOpen())
      return slip(
        `<h2>The window is shut</h2><p class="body">You can't buy anybody until it opens${month(G.day) < 7 ? ' on 1 July' : ' in January'}. Put ${esc(last(i))} on your list and stare at him.</p><div class="btns"><button class="btn alt" data-a="star:${i}">${G.short.includes(i) ? 'Off your list' : 'Add to your list'}</button></div>`
      );
    if (o && o.st === 0)
      return slip(
        `<h2>Waiting</h2><p class="body">${esc(C(c).s)} have your offer${o.loan || !o.T ? '' : `: ${esc(DL.spell(o.T, i))}`}. They'll ring ${G_.deadlineDay() ? 'within the hour' : 'tomorrow'}. Blow the whistle.</p>${o.riv ? rivalLine(o) : ''}`
      );
    /* a figure you've nudged stays nudged; a new conversation starts at the price they're asking */
    const up = D.up,
      t0 = want || { fee: op[2] };
    if (!(up && D.i === i && D.fee))
      D = {
        i,
        fee: DL.total(t0),
        late: t0.inst ? clamp(t0.inst / DL.total(t0), 0, 0.7) : 0,
        bon: t0.bon ? t0.bon / DL.total(t0) : 0,
        so: t0.so || 0,
        bb: t0.bb || 0,
        more: !!want,
        up
      };
    const T = shape(),
      cr = DL.credit(G.me),
      bad =
        T.fee > k.bud
          ? `You haven't got ${money(T.fee)}`
          : T.inst > cr
            ? cr
              ? `The board won't owe more than ${money(cr)}`
              : "The board won't owe any more"
            : '',
      cant =
        want && (want.fee > k.bud ? `You haven't got ${money(want.fee)}` : want.inst > cr ? "The board won't owe that much" : '');
    const pick_ = (h, key, l) =>
      `<div class="pk"><span>${h}</span><div class="chips">${l.map(([v, w]) => `<button class="chip" data-a="trm:${key}:${v}" aria-pressed="${Math.abs((D[key] || 0) - v) < 0.045}">${w}</button>`).join('')}</div></div>`;
    return slip(
      `<h2>An offer for ${esc(last(i))}</h2>${
        want
          ? `<p class="body">${esc(C(c).s)} would do it for ${esc(DL.spell(want, i))}. ${esc(o.why || '')}</p><div class="btns"><button class="btn" data-a="tkit:${i}" ${cant ? 'disabled' : ''}>${cant || 'Agree to that'}</button></div><h3 class="sub">Or try them with</h3>`
          : `<p class="body">Frank thinks ${esc(C(c).s)} want about ${money(ask)}. ${esc(view.y)} You have ${money(k.bud)}. ${keenWord(i)}</p><div class="chips">${[...new Set(op)].map(v => `<button class="chip num" data-a="fee:${v}" aria-pressed="${v === D.fee}">${money(v)}</button>`).join('')}</div>`
      }${o?.riv ? rivalLine(o) : ''}<div class="kv"><span>The price</span><span>${money(D.fee)}</span></div><div class="btns two"><button class="btn alt sm" data-a="step:-1">A bit less</button><button class="btn alt sm" data-a="step:1">A bit more</button></div>${
        D.more
          ? `${pick_('When you pay', 'late', [
              [0, 'All now'],
              [0.35, 'A third later'],
              [0.6, 'Most of it later']
            ])}${pick_(`If he plays ${DL.APPS} times`, 'bon', [
              [0, 'Nothing'],
              [0.1, `${money(roundM(D.fee * 0.1))} more`],
              [0.2, `${money(roundM(D.fee * 0.2))} more`]
            ])}${pick_('Their cut of any profit', 'so', [
              [0, 'None'],
              [10, '10%'],
              [20, '20%']
            ])}${pick_('Can they buy him back?', 'bb', [
              [0, 'No'],
              [1, `Yes, ${money(roundM(D.fee * 1.4 + D.fee * (D.bon || 0)))}`]
            ])}<p class="soft">Nish thinks they'd read that as worth ${money(roundM(DL.worth(i, T, c, G.me)))} to them.${T.inst ? ` You'd pay ${money(T.fee)} now and ${money(T.inst)} out of the next two summers.` : ''}</p>`
          : ''
      }<div class="btns"><button class="btn${want ? ' alt' : ''}" data-a="bid" ${bad ? 'disabled' : ''}>${bad || `Offer ${money(D.fee)}`}</button>${D.more ? '' : '<button class="btn alt" data-a="trm:more:1">Dress it up a bit</button>'}<button class="btn alt" data-a="loan:${i}">Ask to borrow him instead</button></div>`,
      { keep: $('.slip') && D.up }
    );
  }
  if (o?.loan) {
    const L = o.L || DL.LOAN(),
      f = DL.loanFee(i),
      w = P.wage[i] * L.sh,
      no = w > G_.wageRoom() * 1.02 ? 'Too much for the wage bill' : f > k.bud ? `You haven't got the ${money(f)}` : '';
    return slip(
      `<h2>${esc(Cap(last(i)))} on loan</h2><p class="body">Until the end of June. You have room for ${money(G_.wageRoom())} a week in wages.</p>${loanKv(i, L)}<div class="btns"><button class="btn" data-a="loanok:${i}" ${no ? 'disabled' : ''}>${no || 'Bring him in'}</button></div>`
    );
  }
  if (free && W.keen(i, G.me) < 0.24)
    return slip(
      `<h2>He says no</h2><p class="body">${esc(name(i))} would rather wait. ${esc(k.s)} aren't the club he sees when he closes his eyes.</p>`
    );
  const t = G_.terms(i);
  if (t.dead)
    return slip(
      `<h2>They've walked out</h2><p class="body">${esc(last(i))}'s agent has stopped answering. Try again in a few weeks, with flowers.</p>`
    );
  const r0 = (renew && DL.clause(i)?.rel) || 0,
    outs = [...new Set([...DL.outs(i), ...(r0 ? [r0] : [])])].sort((a, b) => a - b);
  if (D.i !== i || !D.wage || D.renew !== renew || D.t !== t.d)
    D = { i, wage: t.open, yrs: t.yrs, renew, t: t.d, up: D.up, rel: r0 };
  const ag = WD.agent(i),
    af = WD.agentFee(i, D.wage, D.yrs, renew),
    lk = WD.liking(i),
    room = G_.wageRoom() + (renew ? P.wage[i] : 0),
    bad = D.wage > room;
  slip(
    `<h2>${renew ? `A new contract for ${esc(last(i))}` : ag.k < 0 ? `${esc(Cap(last(i)))}, in person` : `${esc(ag.n)}, for ${esc(last(i))}`}</h2><p class="soft">${renew && ag.k >= 0 ? `${esc(ag.n)} is doing the talking. ` : ''}${esc(ag.t)}${lk >= 1 ? ' Likes doing business with you.' : lk <= -1 ? " Hasn't forgotten the last time." : ''}</p>${o?.riv ? rivalLine(o) : ''}<p class="body">He wants ${money(t.open)} a week for ${plural(t.yrs, 'year')}. ${renew ? `He's on ${money(P.wage[i])}. ` : ''}You have room for ${money(room)}.${t.said ? ` ${t.said}` : G_.grudge(i) ? ` ${G_.grudge(i)}` : ''}</p><div class="kv"><span>Wage</span><span>${money(D.wage)} a week</span></div><div class="btns two"><button class="btn alt sm" data-a="wg:-1">Less</button><button class="btn alt sm" data-a="wg:1">More</button></div><div class="kv" style="margin-top:8px"><span>Length</span><span>${plural(D.yrs, 'year')}</span></div><div class="btns two"><button class="btn alt sm" data-a="yr:-1">Shorter</button><button class="btn alt sm" data-a="yr:1">Longer</button></div>${af ? `<div class="kv" style="margin-top:8px"><span>${ag.k === 4 ? 'For his uncle' : 'For the agent'}</span><span>${money(af)}</span></div>` : ''}${value(i) > 2e5 ? `<div class="pk"><span>Release clause</span><div class="chips">${outs.map(v => `<button class="chip" data-a="trm:rel:${v}" aria-pressed="${(D.rel || 0) === v}">${v ? money(v) : 'None'}</button>`).join('')}</div></div><p class="soft">${D.rel ? `Anybody who pays ${money(D.rel)} can talk to him, whatever you think. He'll take a bit less for it.` : trait(i, 'amb') > 14 && G_.know(i) > 1 ? "He'd like a way out written in. He'll want paying to do without." : ''}</p>` : ''}<div class="btns"><button class="btn" data-a="sign" ${bad ? 'disabled' : ''}>${bad ? 'Too much for the wage bill' : 'Put it to them'}</button><p class="soft" style="text-align:center">${t.pat === 1 ? 'One more no and they leave.' : `They'll listen to ${plural(t.pat, 'more offer')}.`}</p></div>`,
    { keep: D.up }
  );
}
const rivalLine = o =>
  `<p class="body"><b>${esc(C(o.riv.c).s)} want him too.</b> They've offered ${money(o.riv.fee)}, and they want it done ${G_.deadlineDay() ? 'tonight' : `by ${LDAY[dow(o.riv.by)]}`}.</p>`;
/* the offer on the table, from the chips */
const shape = () => {
  const inst = D.late ? roundM(D.fee * D.late) : 0;
  return { fee: D.fee - inst, inst, bon: D.bon ? roundM(D.fee * D.bon) : 0, so: +D.so || 0, bb: +D.bb || 0 };
};
const loanKv = (i, L) => {
  const f = DL.loanFee(i),
    w = S.G.P.wage[i];
  return `<div class="kv"><span>His wages</span><span>${L.sh === 1 ? 'You pay all of them' : `You pay ${L.sh * 100}%`}: ${money(w * L.sh)} a week</span></div>${f ? `<div class="kv"><span>Loan fee</span><span>${money(f)}</span></div>` : ''}<div class="kv"><span>In June</span><span>${L.opt === 'obl' ? `You buy him for ${money(DL.price(i))}` : L.opt ? `You can buy him for ${money(DL.price(i))}` : 'He goes home'}</span></div>`;
};
act.trm = (k, v) => {
  D[k] = +v;
  redo();
};
act.tkit = i => {
  const o = G_.offerFor(+i);
  if (!o?.want) return;
  o.T = o.want;
  o.fee = DL.total(o.T);
  o.st = 2;
  delete o.want;
  Save.save();
  deal_(+i);
};
act.tkln = i => {
  const o = G_.offerFor(+i);
  if (!o?.want) return;
  o.L = o.want;
  o.st = 2;
  delete o.want;
  Save.save();
  deal_(+i);
};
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
  const e = G_.bid(D.i, shape().fee, false, shape());
  if (e) return toast(e);
  shut();
  toast(`Offer sent for ${last(D.i)}. ${G_.deadlineDay() ? "They'll ring within the hour." : "They'll ring tomorrow."}`);
  refresh();
  Save.save();
};
let LN = DL.LOAN();
act.loan = (i, k, v) => {
  i = +i;
  if (typeof k !== 'string') k = '';
  if (k) LN[k] = k === 'sh' ? +v : v || '';
  else LN = DL.LOAN();
  const o = G_.offerFor(i),
    cr = DL.credit(S.G.me),
    no =
      LN.opt === 'obl' && DL.price(i) > cr
        ? `The board won't promise ${money(DL.price(i))}`
        : o?.loan && o.n > 3
          ? "They've stopped answering"
          : '';
  const p = (h, key, l) =>
    `<div class="pk"><span>${h}</span><div class="chips">${l.map(([v, w]) => `<button class="chip" data-a="loan:${i}:${key}:${v}" aria-pressed="${LN[key] === v}">${w}</button>`).join('')}</div></div>`;
  slip(
    `<h2>Borrowing ${esc(last(i))}</h2><p class="body">Until the end of June. ${DL.QUEUE[DL.queue(i, S.G.me)].replace("He'd start.", "He'd start for you, and they'll like that.").replace("He'd carry the bibs.", "He'd carry the bibs here, and they'll have noticed.")} ${keenWord(i)}</p>${p(
      'Of his wages, you pay',
      'sh',
      [
        [1, 'All'],
        [0.75, 'Three quarters'],
        [0.5, 'Half']
      ]
    )}${p('In June', 'opt', [
      ['', 'He goes home'],
      ['opt', 'You can buy him'],
      ['obl', 'You must buy him']
    ])}${loanKv(i, LN)}<div class="btns"><button class="btn" data-a="loango:${i}" ${no ? 'disabled' : ''}>${no || 'Ask them'}</button><button class="btn alt sm" data-a="deal:${i}">Buy him instead</button></div>`,
    { keep: !!k }
  );
};
act.loango = i => {
  G_.bid(+i, 0, true, { ...LN });
  shut();
  toast(`You've asked to borrow ${last(+i)}.`);
  refresh();
  Save.save();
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
    r = G_.haggle(i, D.wage, D.yrs, D.rel || 0),
    t = S.G.talk['t' + i];
  if (r.ok && !D.renew && !D.seen) {
    const m = WD.medical(i);
    if (m.k) return knee(i, m);
  }
  if (r.ok) return done_(i);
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
/* Anneke has had a look at him */
const knee = (i, m) => {
  const o = G_.offerFor(i),
    f = o?.T ? DL.total(o.T) : 0;
  slip(
    `<div class="from"><b>Anneke</b></div><h2 style="margin-top:8px">${m.k > 1 ? "He's failed the medical" : 'Before you sign that'}</h2><p class="body">${esc(m.t)}</p><div class="btns"><button class="btn" data-a="knee:go">${m.k > 1 ? 'Sign him anyway' : 'Sign him'}</button>${f > 1e5 && !o.cut ? `<button class="btn alt" data-a="knee:less">Ask ${esc(C(S.G.P.club[i]).s)} for money off</button>` : ''}<button class="btn alt" data-a="knee:no">Call it off</button></div>${m.k > 1 ? '<p class="soft" style="text-align:center">The chair reads these. He\'ll want to know why.</p>' : ''}`
  );
};
act.knee = w => {
  const i = D.i,
    o = G_.offerFor(i),
    m = WD.medical(i);
  if (!o) return;
  if (w === 'no') {
    S.G.offers = S.G.offers.filter(x => x !== o);
    delete S.G.talk['t' + i];
    toast(`${last(i)} has gone home on the train.`);
    shut();
    refresh();
    return Save.save();
  }
  if (w === 'less') {
    if (o.cut || !WD.knock(i)) {
      toast(o.cut ? "They've already knocked some off." : `${C(S.G.P.club[i]).s} say his knee was fine when he left the house.`);
      return;
    }
    const k = m.k > 1 ? 0.75 : 0.88;
    for (const q of ['fee', 'inst', 'bon']) o.T[q] = roundM((o.T[q] || 0) * k);
    o.fee = o.T.fee;
    o.cut = 1;
    toast(`They've agreed. It's ${money(DL.total(o.T))} now.`);
    return knee(i, m);
  }
  if (m.k > 1) W.board(-4);
  done_(i);
};
function done_(i) {
  {
    D.renew ? G_.renew(i, D.wage, D.yrs, D.rel || 0) : G_.sign(i, D.wage, D.yrs, D.rel || 0);
    S.G.pat && G_.auto();
    const ren = D.renew;
    slip(
      `<div style="text-align:center">${cloth(i, 480, 1).replace('<canvas', '<canvas style="width:62%"')}<h2 style="padding:0;margin-top:6px">${ren ? `${esc(Cap(last(i)))} stays` : `Welcome, ${esc(last(i))}`}</h2><p class="body">${ren ? 'Signed, in the good pen.' : `Number ${S.G.P.no[i]}. Sheila has done the letters already. She had a feeling.${S.G.unreg?.includes(i) ? " The list's full, though, so he can't play until the next window." : ''}`}</p></div><div class="btns"><button class="btn" data-a="shut">Good</button></div>`,
      { done: refresh }
    );
    D = {};
    Save.save();
  }
}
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
  return l.length
    ? `${l.length > 1 ? `<button class="btn alt sm" data-a="cmp:${l.slice(0, 3).join('.')}">Put ${l.length > 2 ? 'the first three' : 'them'} side by side</button>` : ''}${rows(l.map(i => mrow(i)))}`
    : '<p class="empty">Your list is empty. Add players from their page.</p>';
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
  const ru = WD.heard().slice(0, 6);
  return `${o.length ? `<h3 class="sub" style="margin-top:0">You want</h3>${rows(o.map(x => mrow(x.i, `<b class="${x.st === 2 ? 'good' : x.st === 8 ? 'bad' : ''}">${['Waiting to hear', x.loan || !x.want ? 'They want more' : `They want ${money(DL.total(x.want))}${x.want.so || x.want.bon ? ' and a bit' : ''}`, 'Accepted. Talk to him', '', '', '', '', '', 'Turned down'][x.st] || ''}</b>`)))}` : ''}${bd.length ? `<h3 class="sub">They want</h3>${rows(bd.map(x => `<button class="row pl" style="grid-template-columns:30px 1fr auto" data-a="bidm:${x.id}">${mini(C(x.c).kit)}<span><b>${esc(name(x.i))}</b><small>${esc(C(x.c).s)}</small></span><b>${money(x.fee)}</b></button>`))}` : ''}${dn.length ? `<h3 class="sub">Done</h3>${rows(dn.map(d => `<div class="row" style="grid-template-columns:1fr auto"><span><b>${esc(name(d[1]))}</b><small>${isMe(d[3]) ? `from ${d[2] < 0 ? 'nowhere' : esc(C(d[2]).s)}` : `to ${d[3] < 0 ? 'nowhere' : esc(C(d[3]).s)}`}, ${fmt(d[0])}</small></span><b>${d[4] ? money(d[4]) : 'Free'}</b></div>`))}` : ''}${ru.length ? `<h3 class="sub">The Gazette says</h3>${rows(ru.map(r => `<button class="row pl" style="grid-template-columns:30px 1fr auto" data-a="man:${r.i}">${mini(C(r.c).kit)}<span><b>${esc(name(r.i))}</b><small>${esc(C(r.c).s)} want him</small></span><small class="r">${r.done ? (S.G.P.club[r.i] === r.c ? 'It was true' : 'It came to nothing') : fmt(r.d)}</small></button>`))}${WD.pikes() ? `<p class="soft">${WD.pikes().replace("She's", 'Deborah Pike has')}</p>` : ''}` : ''}${!o.length && !bd.length && !dn.length && !ru.length ? '<p class="empty">No deals on the go.</p>' : ''}<div class="btns"><button class="btn alt sm" data-a="contracts">Contracts running out</button></div>`;
};
/* what everybody else has been buying: biggest clubs and biggest money first, but recent */
const elsewhere = () => {
  const G = S.G,
    my = C(G.me).lg,
    l = G.deals
      .filter(([d, i, a, b]) => !isMe(a) && !isMe(b) && b >= 0 && G.day - d < 45)
      .map(d => [d, (C(d[3]).lg === my ? 2 : 0) + (d[4] || 0) / (2e7 * era('fee')) + C(d[3]).rep / 40 - (G.day - d[0]) / 12])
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
        .map(i => [i, jobLevel(i, j)])
        .filter(([i, v]) => suits(i, j) > 0.93)
        .sort((x, y) => y[1] - x[1])
        .slice(0, 3);
  return `<h2 class="sub" style="margin-top:0">What you've got</h2>${POS.map((p, j) => {
    const l = of(j),
      old = l.length && age(l[0][0]) > 31,
      thin = l.length < 2 || l[1][1] < l[0][1] - 6,
      note = !l.length
        ? ''
        : l.length < 2
          ? 'Nobody behind him'
          : old
            ? `He's ${Math.floor(age(l[0][0]))}`
            : thin
              ? 'Then it drops off'
              : '';
    return `<div class="row dep"><span class="pos">${p}</span><span>${
      l
        .slice(0, note ? 2 : 3)
        .map(
          ([i, v], k) =>
            `<button data-a="man:${i}" class="${k ? 'soft' : ''}">${k ? '' : '<b>'}${esc(last(i))}${k ? '' : '</b>'} <span class="num">${Math.round(v)}</span></button>`
        )
        .join('') || '<span class="bad">Nobody at all</span>'
    }</span><small>${note}</small></div>`;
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
    }<h3 class="sub">Send him after somebody in particular</h3><div class="chips">${POS.map((p, j) => `<button class="chip" data-a="want:${j}">${PNAME[p]}</button>`).join('')}</div>${whereabouts()}`;
  else if (s === 'wall') b = SH.wall();
  else if (s === 'list') b = shopping();
  else if (s === 'deals') b = dealing();
  else {
    const f = V.f;
    b = `<input class="inp" id="q" placeholder="Search by name" value="${esc(f.q)}" autocomplete="off" aria-label="Search by name"><div class="chips run" style="margin-top:9px"><button class="chip" data-a="fp:" aria-pressed="${f.pos == null}">Anybody</button>${POS.map((p, j) => `<button class="chip" data-a="fp:${j}" aria-pressed="${f.pos === j}">${PNAME[p]}</button>`).join('')}</div><div class="chips" style="margin-top:8px"><button class="chip" data-a="ft:can" aria-pressed="${f.can}">Would come</button><button class="chip" data-a="ft:max" aria-pressed="${!!f.max}">Under 23</button><button class="chip" data-a="ft:free" aria-pressed="${f.free}">No club</button><button class="chip" data-a="ft:end" aria-pressed="${f.end}">Contract nearly up</button></div><div id="res" style="margin-top:8px">${results()}</div>`;
  }
  const busy = G.offers.length || G.bids.some(b => b.st === 0);
  paint(
    `<div class="sheetpage duo ${wood()}"><div class="paper pane"><div class="head"><h1>Transfers</h1><p>${G.embargo ? '<b class="bad">Not allowed to buy</b>' : `${money(k.bud)} to spend`}<br>${G_.deadlineDay() ? `<b class="bad">Shuts at 11 tonight</b>` : open ? `Shuts ${dl < 1 ? 'today' : `in ${plural(dl, 'day')}`}` : `Shut until ${month(G.day) < 7 ? '1 July' : '1 January'}`}</p></div>${seg(
      'mk',
      [
        ['wall', 'Needs'],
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
      .map(
        (n, k) =>
          `<h3 class="sub"${k ? '' : ' style="margin-top:0"'}>${n}</h3>${standings(
            id,
            t.filter(x => q.halves[k].includes(x.c)),
            q
          )}`
      )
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
  return `<table class="${big ? 'big' : mid ? 'mid' : ''}"><thead><tr><th></th><th></th><th>P</th>${mid ? '<th>W</th><th>D</th><th>L</th>' : ''}${big ? '<th>F</th><th>A</th>' : ''}<th>GD</th><th>Pts</th>${big ? '<th>Last five</th>' : ''}</tr></thead><tbody>${t.map((x, k) => `<tr class="${isMe(x.c) ? 'me' : ''} ${cut.has(k) ? 'cut' : ''}"><td>${k + 1}</td><td><button data-a="cl:${x.c}">${club(x.c)}</button></td><td>${x.p}</td>${mid ? `<td>${x.w}</td><td>${x.d}</td><td>${x.l}</td>` : ''}${big ? `<td>${x.f}</td><td>${x.a}</td>` : ''}<td>${gd(x.f - x.a)}</td><td><b>${x.pts}</b></td>${big ? `<td>${x.p && !old ? five(x.c, id) : ''}</td>` : ''}</tr>`).join('')}</tbody></table><p class="soft" style="margin-top:10px;font-size:13.5px">${legend(X, n)}${Object.entries(
    q?.ded || {}
  )
    .filter(([c]) => t.some(x => x.c === +c))
    .map(([c, v]) => ` ${esc(C(+c).s)}: ${plural(v, 'point')} taken off.`)
    .join('')}</p>`;
};
/* last season's table, if anybody kept it */
const drawer = id => {
  const q = S.G.cp[id],
    o = q?.old;
  if (o)
    return (
      `<h3 class="sub" style="margin-top:0">${o.s ? o.y : seasonName(o.y)}</h3>` +
      standings(
        id,
        o.t.map(([c, p, w, d, l, f, a, pts]) => ({ c, p, w, d, l, f, a, pts })),
        { ded: o.ded, teams: [] },
        1
      )
    );
  if (q?.prev)
    return `<h3 class="sub" style="margin-top:0">How it finished</h3>${q.prev.map((c, k) => `<button class="row" style="grid-template-columns:28px 1fr" data-a="cl:${c}"><span class="soft">${k + 1}</span><b>${club(c)}</b></button>`).join('')}`;
  return '<p class="empty">Nobody kept last season\'s. Come back when this one\'s finished.</p>';
};
const roll = id => {
  const h = (S.G.hist[id] || []).filter(x => x[1] != null && C(x[1]));
  return [...h]
    .reverse()
    .map(
      ([y, c, r]) =>
        `<div class="row" style="grid-template-columns:78px 1fr;min-height:46px"><span class="soft num">${y}</span><span><b>${club(c)}</b>${r != null && r >= 0 && C(r) ? `<small>beat ${esc(C(r).s)}</small>` : ''}</span></div>`
    )
    .join('');
};
const winners = id => {
  const X = Z.LGX[id] || {},
    a = roll(id),
    b = X.ko ? roll(id + 'K') : '',
    c = X.po ? roll(id + 'P') : '',
    o = [b && [X.ko[1], b], a && [X.first || 'Champions', a], c && ['Up through the play-offs', c]].filter(Boolean);
  return o.length
    ? o.map(([t, r], k) => `<h3 class="sub"${k ? '' : ' style="margin-top:0"'}>${esc(t)}</h3>${r}`).join('')
    : '<p class="empty">Nobody has won it yet. Not since you started looking.</p>';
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
  if (s === 'table' || s === 'cups') {
    const it = (G.it || [])
      .map(
        (t, k) =>
          `<button class="row" style="grid-template-columns:1fr auto" data-a="itc:${k}"><b>${SU.TITLE[t.k]} ${t.y}</b><span class="${t.win ? 'soft' : 'good'}">${t.win ? `Won by ${esc(t.win)}` : t.ko.length ? Cap(SU.RN[t.ko.at(-1).n]) : 'On now'}</span></button>`
      )
      .join('');
    b =
      it +
      b +
      (s === 'cups' && G.itold?.length
        ? `<h3 class="sub">Past summers</h3>${[...G.itold]
            .reverse()
            .slice(0, 12)
            .map(
              x =>
                `<div class="row" style="grid-template-columns:1fr auto"><span><b>${esc(x.w)}</b><small>${SU.TITLE[x.k]} ${x.y}. Beat ${esc(x.r)} ${x.s[0]}–${x.s[1]}${x.p ? ' on penalties' : ''}</small></span><small class="r">${x.g ? `${esc(x.g[0])}, ${x.g[1]}` : ''}</small></div>`
            )
            .join('')}`
        : '');
  }
  const pickL =
    s === 'table' || s === 'sack' || s === 'stats'
      ? `<select class="inp" id="lg" aria-label="League" style="margin-bottom:10px">${Object.values(G.lg)
          .filter(l => l.id !== 'EUR' && l.id !== 'OUT')
          .map(
            l =>
              `<option value="${l.id}" ${l.id === id ? 'selected' : ''}>${esc(l.name)}${['gb', 'us'].includes(l.cc) ? '' : `, ${W.country(l.cc)}`}</option>`
          )
          .join(
            ''
          )}</select>${s === 'table' ? `<div class="chips" style="margin:-2px 0 12px">${['Now', 'Last season', 'Winners'].map((t, k) => `<button class="chip" data-a="sea:${k}" aria-pressed="${(V.sea || 0) === k}">${t}</button>`).join('')}</div>` : ''}`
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
  if (X.uel) o.push(`next ${X.uel}: ${Z.eun('UEL', seasonOf(S.G.day) + 1)}`);
  if (X.uecl) o.push(`next ${X.uecl}: ${Z.eun('UECL', seasonOf(S.G.day) + 1)}`);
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
    `<div class="card-top">${blank(k.kit, 330, c % 3)}<div><h2>${esc(k.n)}</h2><p>${esc(k.gr || '')}${k.gr ? '<br>' : ''}${k.cap.toLocaleString('en-GB')} seats${isMe(c) || k.lg === 'OUT' || k.lg === 'EUR' ? '' : `<br>${k.woe ? `<b class="bad">${k.woe.s > 1 ? 'In administration' : 'Short of money'}</b>` : OW.KIND[OW.kind(k)].n}`}</p></div></div><div class="three"><div><b>${t?.p ? G_.ord(Z.place(c)) : '–'}</b><small>${esc(L(k.lg)?.name || '')}</small></div><div><b>${t ? t.pts : '–'}</b><small>Points</small></div><div><b>${isMe(c) ? W.odds(G.bd + 8) : W.odds(k.sec ?? 60)}</b><small>Next to go</small></div></div><p>${isMe(c) ? 'Managed by you.' : k.mgr ? `Managed by ${esc(k.mgr.n)}, ${esc(k.mgr.tag)}. Likes a ${SHAPES[k.mgr.f].n}${RV.idea(k.mgr) ? ` and ${RV.idea(k.mgr).t}` : ''}.${RV.met(k.mgr.n) ? ` You've beaten him ${plural(RV.met(k.mgr.n).w, 'time')} in ${RV.met(k.mgr.n).p}.` : ''}` : ''}</p>${
      RV.foes(c).length
        ? `<p class="soft">Can't stand ${esc(
            RV.foes(c)
              .slice(0, 4)
              .map(x => C(x).s)
              .join(', ')
              .replace(/, ([^,]*)$/, ' or $1')
          )}.</p>`
        : ''
    }<p style="margin-top:8px">${dots(c)}</p>${lately(c)}<h3 class="sub">Squad</h3>${sq
      .slice(0, 26)
      .map(
        i =>
          `<button class="row pl" style="min-height:46px" data-a="man:${i}"><span class="pos">${posS(i)}</span><span><b>${esc(name(i))}</b><small>${Math.floor(age(i))}${P.apps[i] ? `, ${plural(P.apps[i], 'match', 'matches')}${P.gls[i] ? `, ${plural(P.gls[i], 'goal')}` : ''}` : ''}</small></span>${lev(i)}</button>`
      )
      .join('')}`
  );
};
/* somebody else's summer */
act.itc = k => {
  const t = S.G.it?.[+k],
    P = S.G.P;
  if (!t) return shut();
  const line = m =>
      `<div class="row" style="grid-template-columns:1fr auto 1fr;min-height:40px"><span class="r">${esc(m[1])}</span><b class="num">${m[3] < 0 ? fmt(m[0]) : `${m[3]}–${m[4]}${m[6] ? ' p' : ''}`}</b><span>${esc(m[2])}</span></div>`,
    us = Object.entries(t.sq).flatMap(([n, l]) => l.filter(i => P.club[i] === S.G.me && S.G.me >= 0).map(i => [i, n])),
    g = Object.entries(t.gl)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  slip(
    `<h2>${SU.TITLE[t.k]} ${t.y}</h2>${t.win ? `<p class="body">Won by ${esc(t.win)}.</p>` : ''}${us.length ? `<h3 class="sub">Ours</h3><p>${us.map(([i, n]) => `${esc(last(i))} (${esc(n)}${t.out[i] ? ', out' : ''})`).join(', ')}</p>` : ''}${[
      ...t.ko
    ]
      .reverse()
      .map(r => `<h3 class="sub">${Cap(SU.RN[r.n])}</h3>${r.m.map(line).join('')}`)
      .join(
        ''
      )}${g.length ? `<h3 class="sub">Goals</h3>${g.map(([i, n]) => `<div class="row" style="grid-template-columns:1fr auto;min-height:40px"><button data-a="man:${i}"><b>${esc(name(+i))}</b></button><b>${n}</b></div>`).join('')}` : ''}${t.gr
      .map(
        (_, z) =>
          `<h3 class="sub">Group ${String.fromCharCode(65 + z)}</h3><table><thead><tr><th></th><th></th><th>P</th><th>GD</th><th>Pts</th></tr></thead><tbody>${SU.table(
            t,
            z
          )
            .map(
              (x, q) =>
                `<tr class="${q === 2 ? 'cut' : ''}"><td>${q + 1}</td><td>${esc(x.n)}</td><td>${x.p}</td><td>${gd(x.f - x.a)}</td><td><b>${x.pts}</b></td></tr>`
            )
            .join('')}</tbody></table>`
      )
      .join('')}`
  );
};
/* everything that's written down */
let rl = 'games';
act.recs = k => {
  if (typeof k === 'string') rl = k;
  const G = S.G,
    r = RC.rec(),
    game = m =>
      `<div class="row" style="grid-template-columns:28px 1fr auto">${mini(C(m[2]).kit)}<span><b>${esc(C(m[2]).s)}, ${m[5] ? 'home' : 'away'}</b><small>${fmtY(m[0])}${m[1] === G.me ? '' : `, with ${esc(C(m[1]).s)}`}</small></span><b class="r num">${m[3]}–${m[4]}</b></div>`,
    sig = x =>
      `<div class="row" style="grid-template-columns:1fr"><span><b>${esc(x.n)}</b><small>${fmtY(x.d)}. ${esc(RC.did(x))}</small></span></div>`,
    sec = (h, l, e) => `<h3 class="sub">${h}</h3>${l.length ? l.join('') : `<p class="soft">${e}</p>`}`;
  let b = '';
  if (rl === 'games') {
    const f = RC.men();
    b =
      sec('Your best days', RC.best().map(game), "Nothing yet. You'll know it when it happens.") +
      sec('Your worst', RC.worst().map(game), 'Nothing yet. Enjoy it.') +
      sec(
        'Who you picked most',
        f.map(
          x =>
            `<div class="row" style="grid-template-columns:1fr auto;min-height:44px"><b>${esc(x.n)}</b><span>${plural(x.st, 'start')}</span></div>`
        ),
        'Nobody yet.'
      );
  } else if (rl === 'deals') {
    const s = RC.signings();
    b =
      sec('Your best signings', s.best.map(sig), 'It takes a few months to know.') +
      sec("The ones you don't bring up", s.worst.map(sig), 'None. So far.');
  } else if (rl === 'club') {
    b =
      G.my.clubs
        .map(c => c.c)
        .filter((c, k, a) => a.lastIndexOf(c) === k)
        .reverse()
        .map(c => {
          const x = r.club[c];
          if (!x) return '';
          const kv = [
            x.fin && ['Best finish', `${G_.ord(x.fin[0])} in ${esc(L(x.fin[1]).name)}, ${seasonName(x.fin[3])}`],
            x.win && ['Biggest win', `${x.win[1]}–${x.win[2]}, ${esc(C(x.win[3]).s)}`],
            x.los && ['Heaviest defeat', `${x.los[1]}–${x.los[2]}, ${esc(C(x.los[3]).s)}`],
            x.best > 2 && ['Longest without losing', plural(x.best, 'match', 'matches')],
            x.gls && ['Most goals in a season', `${esc(x.gls[1])}, ${x.gls[0]}`],
            x.app && ['Most matches in a season', `${esc(x.app[1])}, ${x.app[0]}`],
            x.inn && ['Most paid', `${money(x.inn[0])}, ${esc(x.inn[1])}`],
            x.out && ['Most received', `${money(x.out[0])}, ${esc(x.out[1])}`]
          ].filter(Boolean);
          return `<h3 class="sub">${esc(C(c).s)}, under you</h3><div class="kv">${kv.map(([a, z]) => `<span>${a}</span><span>${z}</span>`).join('')}</div>`;
        })
        .join('') || '<p class="empty">Play a match first.</p>';
    b += sec(
      'Old tables',
      [...r.tab]
        .map((t, k) => [t, k])
        .reverse()
        .map(
          ([t, k]) =>
            `<button class="row" style="grid-template-columns:1fr auto" data-a="oldt:${k}"><b>${seasonName(t.y)}, ${esc(t.n)}</b><span>${G_.ord(t.t.findIndex(x => x[0] === t.me) + 1)}</span></button>`
        ),
      'They print one at the end of every season.'
    );
  } else
    b = sec(
      'The best who have stopped',
      (G.hall || [])
        .slice(0, 20)
        .map(
          (x, k) =>
            `<div class="row" style="grid-template-columns:26px 1fr auto"><span>${k + 1}</span><span><b>${esc(x.n)}</b><small>${esc(S.nat[x.nat])}, ${PNAME[POS[x.p]].toLowerCase()}. Stopped in ${x.y}${x.my ? '. One of yours' : ''}</small></span><small class="r">${plural(x.caps, 'cap')}<br>${plural(x.g, 'goal')}</small></div>`
        ),
      'Nobody worth a plaque has retired yet. They go in June.'
    );
  slip(
    `<h2>The records</h2>${seg(
      'recs',
      [
        ['games', 'Matches'],
        ['deals', 'Signings'],
        ['club', 'Clubs'],
        ['hall', 'Hall of fame']
      ],
      rl
    )}${b}`,
    { keep: typeof k === 'string' }
  );
};
act.oldt = k => {
  const t = RC.rec().tab[+k];
  if (!t) return;
  slip(
    `<h2>${esc(t.n)}, ${seasonName(t.y)}</h2><table><thead><tr><th></th><th></th><th>P</th><th>GD</th><th>Pts</th></tr></thead><tbody>${t.t.map((x, q) => `<tr class="${x[0] === t.me ? 'me' : ''}"><td>${q + 1}</td><td>${club(x[0])}</td><td>${x[1]}</td><td>${gd(x[2])}</td><td><b>${x[3]}</b></td></tr>`).join('')}</tbody></table><div class="btns"><button class="btn alt sm" data-a="recs">Back to the records</button></div>`
  );
};
act.bye = () =>
  slip(
    `<h2>Retire?</h2><p class="body">For good. The Gazette will write it up, from everything you did, and then this career's over. You can start another one, but you can't come back to this.</p><div class="btns"><button class="btn" data-a="byeok">Hand in the coat</button><button class="btn alt" data-a="career">One more season</button></div>`
  );
act.byeok = () => {
  if (S.G.done) return;
  G_.retire();
  shut();
  Save.save();
  lastPage();
};
/* the only edition that's all about you */
export function lastPage() {
  const G = S.G,
    o = G.my.bye;
  $('#dock').hidden = true;
  colours(-1);
  paint(
    `<div class="newspage"><div class="mast">The Gazette</div><div class="rule"><span>${fmtL(G.done)} ${year(G.done)}</span><span>Final edition</span></div><h2>${esc(o.h)}</h2>${o.p.map(t => `<p class="txt" style="margin-bottom:12px">${esc(t)}</p>`).join('')}<div class="btns" style="margin-top:18px"><button class="btn" data-a="quit">Put the paper down</button></div></div>`
  );
}
act.jobs = () => {
  const G = S.G,
    j = G.jobs.filter(x => x.c !== G.me).sort((a, b) => C(b.c).rep - C(a.c).rep);
  slip(
    `<h2>Situations vacant</h2><p class="body">${G.me < 0 ? 'Known to be available: you.' : 'You have a job. If he hears you’ve been looking, he won’t like it.'}</p>${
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
/* the page underneath, again, without moving it */
act.tabre = () => {
  if (!S.G || S.live || !$('#dock') || $('#dock').hidden) return;
  V.tab === 'team' ? team(true) : V.tab === 'desk' ? desk() : 0;
  nav();
};
act.week = () => {
  act.toboard();
  act.ctab('week');
  /* the week's underneath the board on a small screen, so go down to it */
  setTimeout(() => $('[data-a="ctab:week"]')?.parentElement.scrollIntoView({ block: 'center' }), 60);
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
