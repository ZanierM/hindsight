// Sheila's trays, the diary, and everything there is to know about the people in the room. The thinking's done elsewhere: this is the paper it's on.
import {
  S,
  C,
  F,
  POS,
  PNAME,
  name,
  last,
  age,
  clamp,
  yrsLeft,
  money,
  value,
  fmt,
  fmtL,
  fmtY,
  dow,
  isMe,
  suits,
  fitNow,
  jobLevel,
  LDAY,
  Cap,
  sum
} from './core.js';
import { $, esc, act, slip, shut, toast, bar, seg, moodWord, posS, posN, plural, mini, toTop, at } from './ui.js';
import { SHAPES, avgRat, frail, HURT } from './squad.js';
import { fit } from './fit.js';
import { rolesFor, suitsRole, ROLES } from './roles.js';
import { trait, about } from './mind.js';
import * as G_ from './game.js';
import * as Z from './season.js';
import * as RM from './room.js';
import * as VW from './vows.js';
import * as DY from './diary.js';
import * as SD from './side.js';
import * as TR from './trays.js';
import * as BF from './brief.js';
import * as OF from './office.js';
import * as DL from './deal.js';
import * as Save from './save.js';

const man = (i, small, x = '', cls = '') =>
  `<button class="row ${cls}" style="grid-template-columns:1fr auto" data-a="man:${i}"><span><b>${esc(name(i))}</b>${small ? `<small>${small}</small>` : ''}</span>${x}</button>`;
const again = (f, ...a) => {
  const y = $('.slip .in')?.scrollTop || 0;
  f(...a);
  const n = $('.slip .in');
  if (n) n.scrollTop = y;
};

// ---------- the trays
const T = { k: 'all', q: '', old: 0, sel: 0 };
/* did you get to this letter from the trays? Then that's where you go back to */
export const from = { trays: 0 };
const mark = m => {
  const by = G_.dueBy(m),
    n = by == null ? null : by - S.G.day;
  return TR.wants(m)
    ? n != null && n <= 1
      ? `<span class="tg hot">${n < 1 ? 'Today' : 'By tomorrow'}</span>`
      : n != null
        ? `<span class="tg">By ${fmt(by)}</span>`
        : `<span class="tg${m.big ? ' hot' : ''}">Wants an answer</span>`
    : m.said
      ? '<span class="tg ok">Dealt with</span>'
      : m.big
        ? '<span class="tg off">Important</span>'
        : '';
};
const row = p => {
  const m = p[0],
    un = !m.read || TR.wants(m);
  return `<button class="row post_${un ? ' un' : ''}" data-a="mailt:${m.id}"><span class="sndr"><b>${esc(G_.who(m.from))}</b><small>${fmt(m.d)}</small></span><span class="sj">${m.pin ? '<i class="pn" title="Pinned"></i>' : ''}${esc(m.t)}${p.length > 1 ? ` <em>${p.length} letters</em>` : ''}</span>${mark(m) || (T.k === 'all' && !T.q ? `<span class="tg off">${TR.TN[TR.tray(m)]}</span>` : '')}</button>`;
};
const found = () => {
  const l = TR.find(T),
    p = TR.piles(l);
  return l.length
    ? p.slice(0, 60).map(row).join('') + (p.length > 60 ? `<p class="soft">And ${p.length - 60} more. Try the search.</p>` : '')
    : `<p class="empty">${T.q ? 'Nothing with that in it. Sheila has looked twice.' : { ask: 'Nobody wants anything. Enjoy it.', old: 'Nothing put away yet.' }[T.k] || 'Empty. It won’t last.'}</p>`;
};
act.trays = k => {
  /* back from a letter: the pile's where he left it */
  const y = typeof k === 'string' && TR.TN[k] ? 0 : T.y || 0;
  T.y = 0;
  if (typeof k === 'string' && TR.TN[k]) {
    T.k = k;
    T.q = '';
  }
  from.trays = 1;
  const l = TR.find(T),
    can = l.filter(m => !TR.wants(m) && !m.pin && !m.arc).length,
    un = l.filter(m => !m.read && !m.ch).length;
  slip(
    `<h2>${esc(TR.TN[T.k])}</h2><div class="chips run folders" role="group" aria-label="Trays">${TR.TRAYS.map(([k, n]) => {
      const c = k === 'old' ? 0 : TR.count(k);
      return `<button class="chip" data-a="trays:${k}" aria-pressed="${k === T.k}">${n}${c ? ` <b>${c}</b>` : ''}</button>`;
    }).join(
      ''
    )}</div><div class="find"><input class="inp" id="tq" type="search" placeholder="Look for a name or a word" aria-label="Search the letters" autocomplete="off" value="${esc(T.q)}"><button class="chip" data-a="tsort">${T.old ? 'Oldest first' : 'Newest first'}</button></div><div id="tl" class="rows">${found()}</div><div class="btns">${un ? `<button class="btn alt sm" data-a="tread">Mark ${un === 1 ? 'it' : `all ${un}`} as read</button>` : ''}${can && T.k !== 'old' ? `<button class="btn alt sm" data-a="tidy">Put away the ${can === 1 ? 'one' : can} that ${can === 1 ? "doesn't" : "don't"} need you</button>` : ''}<button class="btn alt sm" data-a="bells">What stops the whistle</button></div>`,
    {
      done: () => {
        from.trays = 0;
        T.y = 0;
        const y = $('#page').scrollTop;
        if (S.G && $('#page .desk')) act.tab('desk');
        $('#page').scrollTop = y;
      }
    }
  );
  $('.folders [aria-pressed="true"]')?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
  if (y) $('.slip .in').scrollTop = y;
  $('#tq').oninput = e => {
    T.q = e.target.value;
    $('#tl').innerHTML = found();
  };
};
act.tsort = () => {
  T.old = T.old ? 0 : 1;
  again(act.trays);
};
act.tread = () => {
  for (const m of TR.find(T)) if (!m.ch) m.read = 1;
  Save.save();
  again(act.trays);
};
act.tidy = () => {
  const n = TR.tidy(TR.find(T));
  toast(`${n === 1 ? 'One' : n} put away. Sheila knows where ${n === 1 ? 'it is' : 'they are'}.`);
  Save.save();
  again(act.trays);
};
act.mailt = id => {
  T.y = $('.slip .in')?.scrollTop || 0;
  from.trays = 1;
  act.mail(id);
};
act.mpin = id => {
  const m = G_.item(+id);
  if (!m) return;
  m.pin = m.pin ? 0 : 1;
  m.arc = 0;
  Save.save();
  again(act.mail, id);
};
act.marc = id => {
  const m = G_.item(+id);
  if (!m || TR.wants(m)) return;
  if (m.arc) m.arc = 0;
  else TR.put(m);
  Save.save();
  if (from.trays) return act.trays();
  shut();
};
/* the foot of a letter: where it lives, what came before it, and what to do with the paper */
export const foot = m => {
  const s = TR.story(m);
  return `${
    s.length > 1
      ? `<h3 class="sub">${m.i != null ? `Lately, about ${esc(last(m.i))}` : 'The rest of it'}</h3><div class="conv">${s
          .map(x =>
            x.m
              ? x.m === m
                ? `<p class="here"><small>${fmt(x.d)}</small><span>${esc(x.m.t)}</span></p>`
                : `<button data-a="mail:${x.m.id}"><small>${fmt(x.d)}</small><span>${esc(x.m.t)}${x.m.said?.[0] ? `<em>You said: ${esc(x.m.said[0].replace(/^“|”$/g, ''))}</em>` : ''}</span></button>`
              : `<p><small>${fmt(x.d)}</small><span>${esc(DY.tell(x.e))}</span></p>`
          )
          .join('')}</div>`
      : ''
  }<div class="paperwork"><span class="soft">${m.arc ? 'Put away' : TR.TN[TR.tray(m)]}</span><button class="chip" data-a="mpin:${m.id}" aria-pressed="${!!m.pin}">${m.pin ? 'Pinned' : 'Pin it'}</button>${TR.wants(m) ? '' : `<button class="chip" data-a="marc:${m.id}">${m.arc ? 'Get it back out' : 'Put it away'}</button>`}<button class="chip" data-a="trays:${m.arc ? 'old' : ''}">${from.trays ? 'Back to the trays' : 'The trays'}</button></div>`;
};
act.bells = () =>
  slip(
    `<h2>What stops the whistle</h2><p class="body">When one of these wants an answer, the days stop. The rest wait on your desk, and if you leave them they sort themselves out, more or less. Anything big stops you whatever you say here.</p>${TR.BELLS.map(([k, n]) => `<button class="pick" role="switch" aria-checked="${!!TR.bell(k)}" aria-pressed="${!!TR.bell(k)}" data-a="bell:${k}">${n}</button>`).join('')}<div class="btns"><button class="btn alt sm" data-a="trays">The trays</button></div>`
  );
act.bell = k => {
  TR.ring(k, !TR.bell(k));
  Save.save();
  again(act.bells);
};

// ---------- the diary
const it = x =>
  `<${x.go ? `button data-a="${x.go}"` : 'div'} class="row ent k_${x.k || ''}"><span><b>${esc(x.t)}</b>${x.s ? `<small>${esc(x.s)}</small>` : ''}</span></${x.go ? 'button' : 'div'}>`;
act.diary = () => {
  const G = S.G,
    l = BF.items(),
    a = l.slice(0, 5),
    b = l.slice(5),
    out = BF.missing(),
    nw = BF.news(G.day - 7);
  slip(
    `<div class="from"><b>Sheila keeps this</b></div><h2 style="margin-top:6px">${LDAY[dow(G.day)]}</h2><p class="soft" style="margin:2px 0 8px">${fmtL(G.day).replace(/^\S+ /, '')}</p>${
      G.me < 0
        ? '<p class="body">Nothing in it. There’s a dentist in March.</p>'
        : a.length
          ? a.map(it).join('')
          : '<p class="body">Nothing today. I’ve underlined it.</p>'
    }${b.length ? `<details><summary>${b.length === 1 ? 'And one more thing' : `And ${b.length} more`}</summary>${b.map(it).join('')}</details>` : ''}${out.length ? `<details><summary>Who can’t play: ${out.length}</summary>${out.map(x => man(x.i, esc(x.t))).join('')}</details>` : ''}${nw.length ? `<details><summary>This week</summary>${nw.map(x => `<p class="line"><small>${fmt(x.d)}</small><span>${esc(x.t)}</span></p>`).join('')}</details>` : ''}${VW.list().length || VW.board().length ? `<div class="btns"><button class="btn alt sm" data-a="vows">What you’ve promised</button></div>` : ''}`,
    { cls: 'diary' }
  );
};
/* you've been away. Pat brings you up to date, whether you want it or not */
export function back(ms) {
  const G = S.G;
  if (!G || G.me < 0 || G.done) return false;
  const d = ms / 864e5,
    k = C(G.me),
    f = Z.nextFor(G.me),
    n = Z.runOf(G.me, 5),
    l = BF.items().filter(x => x.w >= 5 && x.k !== 'match'),
    p = BF.plots(),
    pl = Z.place(G.me),
    of = (G.offers || []).filter(o => [0, 1, 2].includes(o.st));
  slip(
    `<div class="from"><b>Pat Dunmore</b></div><h2 style="margin-top:8px">Since you were away</h2><p class="body">${d < 1.5 ? 'You’ve not been gone long, but nobody writes anything down here except me.' : d < 10 ? `It’s been ${Math.round(d)} days. I’ve kept everything warm. Some of it shouldn’t have been.` : 'We thought you’d gone to America. I’ve been telling people you were in a meeting.'}</p><h3 class="sub">Where we are</h3><p>${fmtL(G.day)}. ${esc(k.s)}${pl && Z.runOf(G.me, 1, k.lg).length ? `, ${G_.ord(pl)} in ${esc(G.cp[k.lg]?.name || '')}` : ''}. ${esc(G.aim.s)} is what they asked for, and the board are ${esc(G_.mood(G.bd).toLowerCase())}.</p>${
      n.length
        ? `<p class="soft">Last ${n.length}: ${n
            .map(([m]) => {
              const h = isMe(m[1]);
              return `${{ W: 'beat', D: 'drew with', L: 'lost to' }[Z.resOf(m, G.me)]} ${esc(C(h ? m[2] : m[1]).s)} ${h ? `${m[3]}–${m[4]}` : `${m[4]}–${m[3]}`}`;
            })
            .join(', ')}.</p>`
        : ''
    }${f ? `<h3 class="sub">Next</h3><button class="row ent" data-a="prep"><span><b>${esc(C(isMe(f.m[1]) ? f.m[2] : f.m[1]).s)}, ${isMe(f.m[1]) ? 'at home' : 'away'}</b><small>${fmtL(f.m[0])}</small></span></button>` : ''}${l.length ? `<h3 class="sub">What wants you</h3>${l.slice(0, 4).map(it).join('')}` : ''}${
      of.length
        ? `<h3 class="sub">On the phone</h3>${of
            .slice(0, 3)
            .map(o =>
              it({ t: last(o.i), s: ['Waiting to hear back', 'They want more', 'They’ve said yes'][o.st], go: `deal:${o.i}` })
            )
            .join('')}`
        : ''
    }${p.length ? `<h3 class="sub">What’s been going on</h3>${p.map(x => `<button class="row ent" data-a="${x.go}"><span>${esc(x.t)}</span></button>`).join('')}` : ''}<div class="btns"><button class="btn" data-a="shut">Right. Where’s the whistle?</button></div>`,
    { cls: 'k-pat' }
  );
  return true;
}

// ---------- why this team?
act.why = () => {
  const G = S.G,
    e = SD.explain(),
    sl = SHAPES[G.tac.sh].s,
    one = r =>
      `<div class="whyr"><p><span class="pos">${POS[r.sp]}</span> <b>${esc(last(r.i))}</b></p><p>${esc(r.t)}</p>${
        G.pat
          ? `<div class="chips">${r.alt != null ? `<button class="chip" data-a="insist:${r.k}:${r.alt}">Play ${esc(last(r.alt))}</button>` : ''}${r.you ? `<button class="chip" data-a="unsay:${r.k}">Let Pat decide</button>` : `<button class="chip" data-a="leave:${r.i}">Leave him out</button>`}<button class="chip" data-a="man:${r.i}">Look at him</button></div>`
          : ''
      }</div>`,
    top = e.top.slice(0, 4),
    rest = e.l.filter(r => !top.includes(r)),
    out = (G.say?.out || []).filter(i => fitNow(i));
  slip(
    `<div class="from"><b>Pat Dunmore</b></div><h2 style="margin-top:8px">Why this team?</h2><p class="body">${G.pat ? `${e.x ? `${esc(C(e.x.o).s)} next. ${e.x.fr ? 'It’s a friendly, so everybody gets a go.' : e.x.big ? 'It’s a big one. The best lads who can stand up.' : e.x.gap < 5 ? 'There’s another one straight after, so I’ve had to be clever. I didn’t enjoy it.' : 'Nothing straight after it, so I’ve not had to be clever.'}` : 'No match coming, so it’s just the ones I like.'} Tell me if I’ve got one wrong. I’ll do as I’m told for one match, and pick the rest myself.` : 'You picked this one. I’ve got views. Nobody’s asked for them.'}</p>${
      G.pat
        ? `${top.map(one).join('')}${out.length ? `<h3 class="sub">You said to leave out</h3><div class="chips">${out.map(i => `<button class="chip" data-a="unleave:${i}">${esc(last(i))} ×</button>`).join('')}</div>` : ''}<details${top.length ? '' : ' open'}><summary>${top.length ? 'The rest of them' : 'All of them'}</summary>${rest.map(one).join('')}</details>`
        : `<div class="btns"><button class="btn" data-a="patback">Let Pat pick it</button></div>`
    }<div class="btns"><button class="btn alt sm" data-a="toboard">The chalkboard</button></div>`,
    { cls: 'k-pat', done: () => act.tabre?.() }
  );
};
const redo = say => {
  G_.auto();
  Save.save();
  if (say) toast(say);
  again(act.why);
};
act.insist = (k, i) => {
  SD.insist(+k, +i);
  redo(`${last(+i)} plays. Pat has written it down in pen.`);
};
act.leave = i => {
  SD.drop(+i);
  redo(`${last(+i)} is out of this one.`);
};
act.unleave = i => {
  S.G.say.out = S.G.say.out.filter(j => j !== +i);
  redo();
};
act.unsay = k => {
  delete S.G.say.pin[k];
  redo();
};
act.patback = () => redo('Pat has picked it. Pat has also apologised for it.');

// ---------- the room: who's who, how they feel, what you've promised
const tabs = k =>
  seg(
    'rm',
    [
      ['who', "Who's who"],
      ['moods', 'Moods'],
      ['vows', `Promises${VW.list().length ? ` (${VW.list().length})` : ''}`],
      ['meet', 'Meeting']
    ],
    k
  );
act.rm = k => ({ who: act.room, moods: act.moods, vows: act.vows, meet: act.meet })[k]?.();
const names = l => l.map(i => `<button class="nm" data-a="man:${i}">${esc(last(i))}</button>`);
const and = l => (l.length < 2 ? l[0] || '' : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
/* who eats lunch with whom: everybody within one good friendship of the middle of it */
function tables() {
  const G = S.G,
    left = new Set(G.sq[G.me]),
    o = [];
  const best = i => [...left].filter(j => j !== i && RM.bond(i, j) > 6.5);
  while (left.size) {
    const [i, l] = [...left]
      .map(i => [i, best(i)])
      .sort((a, b) => b[1].length - a[1].length || RM.weight(b[0]) - RM.weight(a[0]))[0];
    if (l.length < 2) break;
    const g = [i, ...l.sort((a, b) => RM.bond(i, b) - RM.bond(i, a)).slice(0, 4)];
    g.forEach(j => left.delete(j));
    const nat = S.nat[G.P.nat[i]],
      same = g.filter(j => G.P.nat[j] === G.P.nat[i]).length === g.length;
    o.push({
      g,
      t: same ? `All ${nat}` : g.every(j => age(j) < 24) ? 'The young ones' : g.every(j => age(j) > 28) ? 'The old ones' : ''
    });
    if (o.length > 4) break;
  }
  return o;
}
act.room = () => {
  const G = S.G,
    P = G.P,
    r = RM.room(),
    s = RM.support(),
    cap = RM.captain(),
    vc = RM.vice(),
    me = G.sq[G.me],
    all = sum(me.map(RM.weight)) || 1,
    ld = RM.leaders(4),
    inf = RM.leaders(9).filter(i => !ld.includes(i)),
    nu = me.filter(i => r.s[i] != null),
    young = me.filter(i => age(i) < 21.5).sort((a, b) => P.pot[b] - P.pot[a]),
    alone = me.filter(i => P.par[i] < 0 && age(i) > 19 && !RM.friends(i).length && (r.s[i] != null || P.mor[i] < 52)),
    foes = r.ties.filter(t => t[2] <= -7),
    tb = tables(),
    who = (i, t) => {
      const f = RM.friends(i, 3);
      return man(
        i,
        `${esc(t)}${t ? '. ' : ''}${esc(RM.trustWord(RM.trust(i)))}.${f.length ? ` ${esc(and(f.map(last)))} listen${f.length === 1 ? 's' : ''} to him` : ''}`,
        `<small class="r">${Math.round((RM.weight(i) / all) * 100)}%<br>of the room</small>`
      );
    };
  slip(
    `${tabs('who')}<h2>The room</h2><p style="font-size:18px;margin:6px 0">${RM.supWord(s)}.</p>${bar(s, 38, 55)}<p class="soft" style="margin-top:8px">The louder a man is in here, the more his opinion of you counts. When you fall out with one of them, his friends hear his side first.</p>
    <h3 class="sub">Who they listen to</h3>${ld.map(i => who(i, i === cap ? 'Captain' : i === vc ? 'Vice-captain' : 'Leader')).join('')}${!ld.includes(vc) && vc >= 0 ? who(vc, 'Vice-captain') : ''}${!ld.includes(cap) && cap >= 0 ? who(cap, 'Captain') : ''}
    ${inf.length ? `<h3 class="sub">Who else counts</h3><p class="nms">${names(inf.filter(i => i !== cap && i !== vc)).join('')}</p>` : ''}
    ${tb.length ? `<h3 class="sub">Who sits with whom</h3>${tb.map(t => `<p class="nms">${names(t.g).join('')}${t.t ? `<small>${esc(t.t)}</small>` : ''}</p>`).join('')}` : ''}
    ${r.men.length ? `<h3 class="sub">Looking after</h3>${r.men.map(m => `<p class="nms">${names([m[0]]).join('')}<span>has</span>${names([m[1]]).join('')}<span>under his wing</span></p>`).join('')}` : ''}
    ${foes.length ? `<h3 class="sub">Not speaking</h3>${foes.map(t => `<p class="nms">${names([t[0]]).join('')}<span>and</span>${names([t[1]]).join('')}</p>`).join('')}` : ''}
    ${nu.length ? `<h3 class="sub">Still settling in</h3>${nu.map(i => man(i, r.s[i] < 40 ? 'Early days' : r.s[i] < 70 ? 'Getting there' : 'Nearly', bar(r.s[i], 40, 70))).join('')}` : ''}
    ${
      alone.length
        ? `<h3 class="sub">On their own</h3>${alone
            .slice(0, 5)
            .map(i => man(i, 'Eats lunch in his car'))
            .join('')}`
        : ''
    }
    ${young.length ? `<h3 class="sub">The young ones</h3><p class="nms">${names(young.slice(0, 10)).join('')}</p>` : ''}`
  );
};
/* what he's happy and unhappy about, sorted into the things you can do something about */
const FACE = [
  ['Playing', ['play', 'cameo', 'hook'], 'He’s got no complaints about playing'],
  ['Contract', ['deal', 'pay', 'block', 'list'], 'Happy enough with his contract'],
  ['His job', ['place'], 'Happy with where you play him'],
  ['You', ['trust', 'broke', 'kept', 'said'], 'He hasn’t made his mind up about you'],
  ['The others', ['row', 'mate', 'settle', 'rival', 'band'], 'Gets on with people'],
  ['Results', ['form'], 'Results are all right']
];
export const facets = i => {
  const w = RM.why(i);
  return FACE.map(([l, ks, ok]) => {
    const x = w.filter(q => ks.includes(q.k)).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)),
      v = sum(x.map(q => q.v));
    return { l, v, t: x[0]?.t || ok };
  });
};
const drift = i => {
  const w = RM.room()?.mw?.[i],
    d = w == null ? 0 : S.G.P.mor[i] - w;
  return Math.abs(d) < 3
    ? ''
    : `<span class="${d > 0 ? 'good' : 'bad'}">${d > 0 ? 'Up' : 'Down'} ${Math.abs(d)} this week</span>`;
};
let mf = 'low';
act.moods = k => {
  if (['low', 'all', 'high'].includes(k)) mf = k;
  const G = S.G,
    P = G.P,
    l = G.sq[G.me].filter(i => P.par[i] < 0).sort((a, b) => (mf === 'high' ? P.mor[b] - P.mor[a] : P.mor[a] - P.mor[b])),
    q = mf === 'low' ? l.filter(i => P.mor[i] < 53) : mf === 'high' ? l.filter(i => P.mor[i] > 68) : l,
    av = Math.round(sum(l.map(i => P.mor[i])) / (l.length || 1));
  slip(
    `${tabs('moods')}<h2>How they feel</h2><p style="margin:6px 0 8px">${moodWord(av)}, on the whole. ${plural(l.filter(i => P.mor[i] < 37).length, 'player')} unhappy, ${l.filter(i => P.mor[i] > 68).length} happy.</p><div class="chips">${[
      ['low', 'Not happy'],
      ['high', 'Happy'],
      ['all', 'Everybody']
    ]
      .map(([k, n]) => `<button class="chip" data-a="moods:${k}" aria-pressed="${k === mf}">${n}</button>`)
      .join('')}</div>${
      q
        .map(i => {
          const w = RM.why(i),
            a = w.find(x => (mf === 'high' || P.mor[i] > 60 ? x.v > 0 : x.v < 0)) || w[0];
          return `<div class="row mood" style="grid-template-columns:1fr 78px"><button data-a="man:${i}"><b>${esc(name(i))}</b><small>${moodWord(P.mor[i])}. ${esc(a?.t || 'Nothing he’s mentioned')}. ${drift(i)}</small></button><span>${bar(P.mor[i], 36, 60)}<button class="chip" data-a="word:${i}" ${OF.canTalk(i) ? '' : 'disabled'}>${OF.canTalk(i) ? 'Talk' : 'Spoken to'}</button></span></div>`;
        })
        .join('') || `<p class="empty">${mf === 'low' ? 'Nobody. Don’t say it out loud.' : 'Nobody this week.'}</p>`
    }`
  );
};
act.vows = () => {
  const l = VW.list(),
    b = VW.board(),
    p = VW.past(),
    [k, x] = VW.score();
  slip(
    `${tabs('vows')}<h2>What you've promised</h2><p style="margin:6px 0 4px">${k || x ? `${k} kept, ${x} broken${x > k ? '. They’ve noticed' : x ? '' : '. Pat has told people'}.` : 'Nothing kept or broken yet. A clean sheet of paper.'}</p>${
      l
        .map(
          v =>
            `<div class="vow${v.risk ? ' risk' : ''}"><p><b>${esc(name(v.i))}: ${esc(VW.SAID[v.k](v.v))}</b></p><p class="soft">Said on ${fmt(v.v.d)}. ${v.k === 'sell' ? 'Stands' : 'Runs out'} ${v.k === 'sell' ? 'until' : 'on'} ${fmt(v.v.by)}.</p>${v.p != null ? bar(Math.max(3, v.p * 100), v.risk ? 101 : 0, v.risk ? 102 : 0) : ''}<p>${esc(v.t)}</p><div class="chips"><span class="tg ${v.risk ? 'hot' : 'ok'}">${v.risk ? 'At risk' : 'On course'}</span><button class="chip" data-a="${v.go}">${esc(v.l)}</button></div></div>`
        )
        .join('') || '<p class="empty">You don’t owe anybody anything. Say nothing and it’ll stay that way.</p>'
    }${b.length ? `<h3 class="sub">What the chair wants</h3>${b.map(q => `<div class="vow${q.ok ? '' : ' risk'}"><p><b>${esc(q.say)}</b></p><p>${esc(q.t)}.</p><div class="chips"><span class="tg ${q.ok ? 'ok' : 'hot'}">${q.ok ? 'On course' : 'Behind'}</span></div></div>`).join('')}` : ''}${
      p.length
        ? `<h3 class="sub">Settled</h3>${p
            .slice(0, 14)
            .map(
              v =>
                `<button class="row" style="grid-template-columns:1fr auto" data-a="man:${v.i}"><span><b>${esc(last(v.i))}</b><small>${esc(Cap(VW.SAID[v.k](v)))}, ${fmtY(v.d)}</small></span><span class="tg ${v.ok > 0 ? 'ok' : v.ok < 0 ? 'hot' : 'off'}">${v.ok > 0 ? 'Kept' : v.ok < 0 ? 'Broken' : 'Lapsed'}</span></button>`
            )
            .join('')}`
        : ''
    }`
  );
};

// ---------- come in, sit down
act.word = i => {
  i = +i;
  const l = OF.topics(i),
    ok = OF.canTalk(i);
  slip(
    `<h2>A word with ${esc(last(i))}</h2><p class="body">${RM.trustWord(RM.trust(i))}. ${ok ? 'What’s it about?' : 'You’ve only just spoken. Leave it a week.'}</p>${ok ? l.map(x => `<button class="pick" data-a="tell:${i}:${x.k}">${esc(x.l)}</button>`).join('') || '<p class="empty">There’s nothing you haven’t said lately.</p>' : ''}${RM.captain() !== i && age(i) > 20 ? `<button class="pick" data-a="band:${i}">Give him the armband<br><small class="soft" style="font-weight:450">${RM.captain() >= 0 ? `${esc(last(RM.captain()))} has it now` : 'Nobody has it'}</small></button>` : ''}${age(i) < 21.5 && !RM.room().men.some(m => m[1] === i) ? `<button class="pick" data-a="wing:${i}">Put him with an old head</button>` : ''}<div class="btns"><button class="btn alt sm" data-a="man:${i}">Not now</button></div>`
  );
};
const answer = (i, t) =>
  slip(
    `<h2>${esc(last(i))}</h2><div class="said" style="margin-top:14px">${esc(t)}</div><div class="btns two"><button class="btn alt sm" data-a="man:${i}">Back to him</button><button class="btn alt sm" data-a="shut">Done</button></div>`,
    { done: () => act.tabre?.() }
  );
const said = (i, k, n) => {
  const o = OF.say(i, k, n);
  if (!o) return act.man(i);
  Save.save();
  if (o.go) {
    const [a, ...b] = o.go.split(':');
    return act[a](...b);
  }
  if (o.band != null) return act.band(i);
  answer(i, o);
};
act.tell = (i, k) => {
  i = +i;
  if (!OF.canTalk(i)) return act.word(i);
  const o = OF.open(i, k);
  if (!o) return said(i, k);
  slip(
    `<h2>${esc(OF.TOPIC[k].l)}</h2><p class="body">${esc(o.q)}</p>${o.ch.map(c => `<button class="pick" data-a="saidto:${i}:${k}:${c.n}">${esc(c.l)}</button>`).join('')}<div class="btns"><button class="btn alt sm" data-a="word:${i}">Talk about something else</button></div>`
  );
};
act.saidto = (i, k, n) => said(+i, k, +n);
act.meet = () => {
  const l = OF.meets(),
    ok = OF.canMeet();
  slip(
    `${tabs('meet')}<h2>Everybody in</h2><p class="body">${!ok ? 'You’ve had a meeting. Give it a month, or they stop hearing you.' : l.length ? 'What’s it about?' : 'There’s nothing much to say, so think about not saying it. You can always clear the air.'}</p>${ok ? `${l.map(k => `<button class="pick" data-a="meeton:${k}">${esc(OF.MEET[k].t)}</button>`).join('')}<button class="pick" data-a="air">Clear the air. Anybody can say anything</button>` : ''}`
  );
};
act.meeton = k => {
  if (!OF.canMeet() || !OF.meets().includes(k)) return act.meet();
  const M = OF.MEET[k];
  slip(
    `<h2>${esc(M.t)}</h2><p class="body">${esc(M.q())}</p>${M.ch.map((c, n) => `<button class="pick" data-a="meetsay:${k}:${n}">${esc(c[0])}</button>`).join('')}<div class="btns"><button class="btn alt sm" data-a="meet">Not today</button></div>`
  );
};
const over = t => {
  slip(
    `<h2>Everybody out</h2><div class="said" style="margin-top:14px">${esc(t)}</div><div class="btns"><button class="btn alt sm" data-a="room">Look round the room</button></div>`,
    { done: () => act.tabre?.() }
  );
  Save.save();
};
act.meetsay = (k, n) => {
  const t = OF.gather(k, +n);
  t ? over(t) : act.meet();
};
act.air = () => {
  if (!OF.canMeet()) return act.meet();
  over(RM.meet());
};

// ---------- his story
export const tale = (i, n = 5) => {
  const l = (S.G.dy?.[i] || []).filter(e => DY.tell(e));
  if (!l.length) return '';
  const t = DY.tally(i);
  return `<h3 class="sub">The story so far</h3>${t[0] ? `<p style="margin-bottom:4px">${plural(t[0], 'match', 'matches')} for you, ${plural(t[1], 'goal')}, ${plural(t[2], 'assist')}.</p>` : ''}<div class="conv">${l
    .slice(-n)
    .reverse()
    .map(e => `<p><small>${fmtY(e[0])}</small><span>${esc(DY.tell(e))}</span></p>`)
    .join('')}</div>${l.length > n ? `<button class="lnk" data-a="tale:${i}">All of it</button>` : ''}`;
};
act.tale = i => {
  i = +i;
  slip(
    `<h2>${esc(name(i))}</h2>${tale(i, 99)}<div class="btns"><button class="btn alt sm" data-a="man:${i}">Back to him</button></div>`
  );
};

// ---------- the list, with as much on it as you can stand
const mood = i => S.G.P.mor[i],
  P_ = () => S.G.P;
const busy = i => (S.G.room?.h || []).filter(m => m.d > S.G.day - 15 && (m.s.includes(i) || m.b[i])).length;
const risk = i => (P_().inj[i] > S.G.day ? 9 : frail(i) * (P_().fit[i] < 75 ? 1.5 : 1));
const natural = i => {
  const l = rolesFor(P_().p1[i]).map(r => [r, suitsRole(i, r)]);
  return ROLES[l.sort((a, b) => b[1] - a[1])[0]?.[0]]?.n || PNAME[POS[P_().p1[i]]];
};
/* h: heading, v: what it sorts by, t: what it says */
export const COL = {
  lv: { h: 'Level', v: i => P_().ab[i], t: i => Math.round(P_().ab[i] / 10) },
  age: { h: 'Age', v: i => -age(i), t: i => Math.floor(age(i)) },
  pot: {
    h: 'To come',
    v: i => ['Close to his best', 'Some more to come', 'A lot more to come', 'Could be anything'].indexOf(G_.pots(i)),
    t: i =>
      ({
        'Could be anything': 'Anything',
        'A lot more to come': 'A lot',
        'Some more to come': 'Some',
        'Close to his best': 'Little'
      })[G_.pots(i)] || '–'
  },
  form: { h: 'Form', v: i => P_().form[i], t: i => P_().form[i] },
  avg: { h: 'Rating', v: i => (P_().apps[i] ? avgRat(i) : 0), t: i => (P_().apps[i] ? avgRat(i).toFixed(1) : '–') },
  fit: { h: 'Fitness', v: i => P_().fit[i], t: i => bar(P_().fit[i], 65, 82) + `<small>${P_().fit[i]}</small>`, r: 1 },
  tired: { h: 'Last 2 wks', v: busy, t: busy },
  risk: {
    h: 'Injury',
    v: i => -risk(i),
    t: i => (P_().inj[i] > S.G.day ? 'Hurt' : risk(i) > 1.6 ? 'High' : risk(i) > 0.95 ? 'Some' : 'Low')
  },
  mor: { h: 'Mood', v: mood, t: i => bar(mood(i), 36, 60) + `<small>${moodWord(mood(i))}</small>`, r: 1 },
  play: {
    h: 'Playing',
    v: i => RM.share(i, 10)?.v ?? -1,
    t: i => (RM.share(i, 10) ? Math.round(RM.share(i, 10).v * 100) + '%' : '–')
  },
  want: {
    h: 'Expects',
    v: i => ['fringe', 'kid', 'squad', 'first', 'star'].indexOf(RM.standing(i)),
    t: i => ({ star: 'Always', first: 'To start', squad: 'A share', kid: 'To learn', fringe: 'Little' })[RM.standing(i)]
  },
  end: {
    h: 'Until',
    v: i => -P_().end[i],
    t: i => (yrsLeft(i) < 0.6 ? `<b class="bad">${2000 + P_().end[i]}</b>` : 2000 + P_().end[i]),
    r: 1
  },
  wage: { h: 'A week', v: i => P_().wage[i], t: i => money(P_().wage[i]) },
  val: { h: 'Worth', v: value, t: i => money(value(i)) },
  apps: { h: 'Played', v: i => P_().apps[i], t: i => P_().apps[i] },
  gls: { h: 'Goals', v: i => P_().gls[i], t: i => P_().gls[i] },
  ast: { h: 'Assists', v: i => P_().ast[i], t: i => P_().ast[i] },
  tr: { h: 'Training', v: i => OF.drill(i) ?? 0, t: i => OF.drill(i)?.toFixed(1) ?? '–' }
};
const SETS = {
  now: ['This week', ['fit', 'form', 'lv', 'tired', 'risk', 'avg']],
  men: ['Moods', ['mor', 'play', 'want', 'tr', 'lv', 'age']],
  cash: ['Money', ['end', 'wage', 'val', 'lv', 'age', 'apps']],
  grow: ['Coming on', ['age', 'pot', 'lv', 'play', 'tr', 'val']],
  goal: ['Season', ['apps', 'gls', 'ast', 'avg', 'lv', 'form']],
  own: ['Your own', null]
};
const LI = { set: 'now', sort: '', dir: 1, f: 'all', edit: 0 };
const OWN = () => (S.G.cols?.length ? S.G.cols : ['lv', 'mor', 'end', 'fit', 'age', 'val']);
const KINDS = [
  ['all', 'All'],
  ['0', 'GK', [0]],
  ['d', 'Defence', [1, 2, 3]],
  ['m', 'Midfield', [4, 5, 6]],
  ['f', 'Attack', [7, 8, 9]],
  ['y', 'Under 22'],
  ['x', 'Hurt or banned']
];
const sift = i => {
  const k = KINDS.find(k => k[0] === LI.f);
  return LI.f === 'all' ? true : LI.f === 'y' ? age(i) < 22 : LI.f === 'x' ? !fitNow(i) : k[2].includes(P_().p1[i]);
};
export function roster(groups, status) {
  const n = fit.wide ? 5 : 3,
    cs = (SETS[LI.set][1] || OWN()).slice(0, n),
    grid = `grid-template-columns:30px minmax(0,1fr) repeat(${cs.length},${fit.wide ? 60 : 56}px)`,
    cell = (c, i) => `<span class="c">${COL[c].r ? COL[c].t(i) : esc(COL[c].t(i))}</span>`,
    line = i =>
      `<button class="row pl li" style="${grid}" data-a="man:${i}"><span class="pos">${posS(i)}</span><span><b>${esc(name(i))}</b><small>${LI.set === 'now' || LI.set === 'own' ? `${Math.floor(age(i))}, ${status(i)}` : esc(natural(i))}</small></span>${cs.map(c => cell(c, i)).join('')}</button>`,
    head = `<div class="row li hd" style="${grid}"><span></span><button data-a="lsort:">${LI.sort ? 'By line-up' : 'Player'}</button>${cs.map(c => `<button data-a="lsort:${c}" aria-pressed="${LI.sort === c}">${COL[c].h}${LI.sort === c ? (LI.dir > 0 ? ' ▾' : ' ▴') : ''}</button>`).join('')}</div>`;
  const all = groups.flatMap(g => g[1]);
  const body = LI.sort
    ? all
        .filter(sift)
        .sort((a, b) => (COL[LI.sort].v(b) - COL[LI.sort].v(a)) * LI.dir)
        .map(line)
        .join('')
    : groups
        .map(([t, l]) => {
          const q = l.filter(sift);
          return q.length ? `<h2 class="sub">${t}</h2>${q.map(line).join('')}` : '';
        })
        .join('');
  return `<div class="chips run" role="group" aria-label="What to show">${Object.entries(SETS)
    .map(([k, s]) => `<button class="chip" data-a="lset:${k}" aria-pressed="${LI.set === k}">${s[0]}</button>`)
    .join(
      ''
    )}</div><div class="chips run" role="group" aria-label="Who to show">${KINDS.map(([k, l]) => `<button class="chip" data-a="lf:${k}" aria-pressed="${LI.f === k}">${l}</button>`).join('')}</div>${LI.set === 'own' ? `<button class="lnk" data-a="lown">Choose what's on it</button>` : ''}${head}${body || '<p class="empty">Nobody like that.</p>'}`;
}
act.lset = k => {
  LI.set = k;
  if (LI.sort && !(SETS[k][1] || OWN()).slice(0, fit.wide ? 5 : 3).includes(LI.sort)) LI.sort = '';
  act.tabre(1);
  if (k === 'own' && !S.G.cols) act.lown();
};
act.lf = k => {
  LI.f = k;
  act.tabre(1);
};
act.lsort = k => {
  if (!COL[k]) LI.sort = '';
  else if (LI.sort === k) LI.dir = -LI.dir;
  else {
    LI.sort = k;
    LI.dir = 1;
  }
  act.tabre(1);
};
act.lown = () => {
  const o = OWN();
  slip(
    `<h2>What's on your list?</h2><p class="body">${fit.wide ? 'The first five fit.' : 'The first three you choose are the ones that fit. On a wider screen there’s room for five.'}</p>${Object.entries(
      COL
    )
      .map(
        ([k, c]) =>
          `<button class="pick" data-a="lcol:${k}" role="checkbox" aria-checked="${o.includes(k)}" aria-pressed="${o.includes(k)}"><span>${o.includes(k) ? `${o.indexOf(k) + 1}. ` : ''}${c.h}</span></button>`
      )
      .join('')}`,
    { done: () => act.tabre?.(1) }
  );
};
act.lcol = k => {
  const o = [...OWN()];
  if (o.includes(k)) {
    if (o.length > 1) o.splice(o.indexOf(k), 1);
  } else {
    if (o.length > 5) o.pop();
    o.push(k);
  }
  S.G.cols = o;
  Save.save();
  again(act.lown);
};
