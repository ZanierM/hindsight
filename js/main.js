// Opening the door, turning on the light.
import {
  S,
  START,
  C,
  L,
  F,
  name,
  last,
  fmt,
  fmtL,
  clamp,
  hash,
  sum,
  seasonOf,
  dow,
  dom,
  month,
  year,
  LDAY,
  LMON,
  money,
  inYear
} from './core.js';
import * as G_ from './game.js';
import * as W from './life.js';
import * as Z from './season.js';
import * as Save from './save.js';
import * as Home from './home.js';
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
  open_,
  toast,
  colours,
  grain,
  mini,
  clubMark,
  loadCrests,
  club,
  whistle,
  still,
  wait,
  plural,
  toTop
} from './ui.js';
import { fit, onFit } from './fit.js';
import * as Sc from './screens.js';
import * as PS from './past.js';
import * as HB from './hub.js';
import { load } from './shirt.js';
import * as GD from './guide.js';
import { matchday, prep, now, note, resumeJob } from './matchday.js';
const V = Sc.V;
let data = null,
  busy = false;
const files = () =>
  (data ||= Home.files().catch(e => {
    data = null;
    throw e;
  }));
// ---------- the front door
let list = [],
  check = null,
  gate = false,
  sky = '';
async function title() {
  $('#dock').hidden = true;
  colours(-1);
  page().innerHTML = `<div class="title"><div><h1>Hindsight</h1><p class="tag">Everyone\'s a great manager afterwards.</p></div><div><div class="btns" id="tb"><div class="spin"></div></div><p class="sky" id="sky"></p></div></div>`;
  list = await Save.careers();
  gate = await Home.locked();
  front();
  if (!gate) { loadCrests(); files().catch(() => {}); }
  /* whichever screen played last wins */
  check = Save.farCareers().then(far => {
    for (const f of far) {
      const l = list.find(x => x.cid === f.cid);
      if (!l) list.push(f);
      else if (f.at > l.at + 500) Object.assign(l, f);
    }
    list.sort((a, b) => b.at - a.at);
    if (far.length && !busy) front();
  });
}
const when = (c, y) => inYear(c.y0, () => fmtL(c.day) + (y || c.y0 ? ` ${year(c.day)}` : ''));
const at = c => (c.s === 'Between jobs' ? 'Carry on looking for work' : `Carry on at ${esc(c.s)}`);
function front() {
  const b = $('#tb');
  if (!b) return;
  const a = list[0],
    s = $('#sky');
  if (s) s.textContent = gate ? '' : sky;
  if (gate) return knock(b, a);
  b.innerHTML = `${a ? `<button class="btn" data-a="resume:${a.cid}">${at(a)}<small>${when(a)}${a.far ? ', from your other screen' : ''}</small></button>` : ''}${list.length > 1 ? '<button class="btn alt" data-a="others">Another career</button>' : ''}<button class="btn ${a ? 'alt' : ''}" data-a="new">${a ? 'Start again somewhere else' : 'Find a job'}</button><button class="lnk" data-a="openf">Open a saved copy</button>`;
}
Home.sign(t => {
  sky = t;
  const s = $('#sky');
  if (s && !gate) s.textContent = t;
});
/* a private ground: one password, once, and it's remembered */
function knock(b, a) {
  b.innerHTML = `${a ? `<button class="btn" data-a="resume:${a.cid}">${at(a)}<small>${when(a)}</small></button>` : ''}<form id="gate"><label for="pw">This ground is private. What's the password?</label><input class="inp" id="pw" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go"><button class="btn">Open the gate</button></form>`;
  const f = $('#gate'),
    i = $('#pw');
  f.onsubmit = async e => {
    e.preventDefault();
    const pw = i.value.trim();
    if (!pw || busy) return i.focus();
    busy = true;
    b.innerHTML = '<div class="spin"></div>';
    gate = !(await Home.open(pw));
    busy = false;
    front();
    if (gate) {
      $('#pw').value = pw;
      toast("That isn't it. The steward has folded his arms.");
    } else { loadCrests(); files().catch(() => {}); }
  };
}
act.resume = async cid => {
  if (busy) return;
  busy = true;
  const b = $('#tb');
  if (b) b.innerHTML = '<div class="spin"></div>';
  /* tapped before we'd heard whether another screen is further on: give it a moment */
  await Promise.race([check, wait(2500)]);
  const c = list.find(x => x.cid === cid);
  try {
    await Promise.all([Save.load(c), loadCrests()]);
    if (open_()) shut();
    const away = Date.now() - (S.G.at || Date.now());
    enter();
    if (c.far) Save.save();
    if (S.saved) {
      const { day, lost } = S.saved;
      S.saved = null;
      Save.save();
      slip(
        `<h2>That was close</h2><p class="body">Your career's file was damaged and wouldn't open. Pat keeps a copy in the biscuit tin, so this is from ${fmtL(day)}${lost > 0 ? `, ${plural(lost, 'day')} earlier than where you'd got to` : ''}.</p><p class="soft">Nothing else has changed.</p><div class="btns"><button class="btn" data-a="shut">Carry on from here</button></div>`
      );
    }
    /* you left in the middle of a match. It's still going */
    const m = G_.matchToday();
    if (m && (await Save.jotted())) matchday(m, after);
    else if (away > 3e7) HB.back(away);
    if (!S.live) resumeJob();
  } catch (e) {
    console.warn(e);
    toast(
      e.message === 'newer'
        ? 'That career was played in a newer copy of the game. Open the game once with a signal, then try again.'
        : "That career didn't open. Check your connection and try again."
    );
    front();
  }
  busy = false;
};
act.others = () =>
  slip(
    `<h2>Your careers</h2><p class="body">All of them think they were the real one.</p>${list.map(c => `<div class="row" style="grid-template-columns:30px 1fr auto">${mini(c)}<button data-a="resume:${c.cid}" style="text-align:left;min-height:44px"><b>${esc(c.s)}</b><small>${esc(c.n)}, ${when(c, 1)}${c.w ? `, ${plural(c.w, 'thing')} won` : ''}</small></button><button class="chip" data-a="binc:${c.cid}">Throw away</button></div>`).join('')}`
  );
act.binc = async (cid, t) => {
  if (t.dataset.sure == null) {
    t.dataset.sure = 1;
    t.textContent = 'Sure?';
    return;
  }
  const c = list.find(x => x.cid === cid);
  list = list.filter(x => x !== c);
  await Save.bin(c);
  if (list.length > 1) act.others();
  else shut();
  front();
};
act.new = () => {
  if (busy) return;
  const leaf = (d, t, x) =>
    `<button class="when" data-a="from:${d}"><span class="cal"><b>${LDAY[dow(d)]}</b><strong>${dom(d)}</strong><span>${LMON[month(d) - 1]}</span></span><span><b>${t}</b><small>${x}</small></span></button>`;
  slip(
    `<h2>When do you start?</h2>${leaf(0, 'Start of the season', "Real squads and fixtures, nothing played. Everybody's on nought, the transfer window is open and none of it is your fault yet.")}${leaf(START, 'Mid-season', 'The real results so far, and half a season left to save or ruin.')}<button class="when" data-a="olds"><span class="cal"><b>Once</b><strong>?</strong><span>A while ago</span></span><span><b>A different summer</b><small>One famous mess, as it really was. The club and its players are real, and so are the divisions. Everybody else is made up.</small></span></button>`
  );
};
async function open_world(t0) {
  busy = true;
  const b = $('#tb');
  if (b) b.innerHTML = '<div class="spin"></div>';
  try {
    const [[w, p, m]] = await Promise.all([files(), loadCrests()]);
    await wait(30);
    W.build(w, p, m, 1, t0);
    vacancies();
    return true;
  } catch (e) {
    if (b)
      b.innerHTML =
        '<p style="text-align:center">The clubs didn\'t load. Check your connection.</p><button class="btn" data-a="new">Try again</button>';
    console.error(e);
  } finally {
    busy = false;
  }
}
/* the box on this device was packed before there was anything like that in it, or it never got here at all */
const nowhere = why =>
  slip(
    `<h2>That summer hasn't arrived</h2><p class="body">${why ? 'The game couldn’t open its records just now.' : 'The records on this device are from before there was one in them.'} Fetch the game again and it should be there. You need a signal for it, and your careers stay where they are.</p><div class="btns"><button class="btn" data-a="refetch">Fetch it again</button><button class="btn alt" data-a="new">Start in 2026 instead</button></div>`
  );
act.refetch = async t => {
  if (busy) return;
  busy = true;
  t.disabled = true;
  t.textContent = 'Fetching…';
  let ok = false;
  try {
    ok = await Home.renew();
  } catch {}
  busy = false;
  if (ok) return;
  t.disabled = false;
  t.textContent = 'Fetch it again';
  toast('No signal. Nothing has been thrown away. Try it when you’re back on the ground.');
};
act.olds = async () => {
  if (busy) return;
  let w;
  try {
    [w] = await files();
  } catch {
    return nowhere(1);
  }
  if (!PS.list(w).length) return nowhere();
  slip(
    `<h2>A different summer</h2>${PS.list(w)
      .map(
        o =>
          `<button class="row" style="grid-template-columns:1fr" data-a="past:${o.id}"><span><b>${esc(o.t)}</b><small>${esc(o.sub)}</small></span></button>`
      )
      .join('')}<p class="soft">Italy's two divisions are right. Abroad, it's whoever was in.</p>`
  );
};
act.past = async id => {
  if (busy) return;
  const w = (await files().catch(() => []))[0],
    o = w && PS.list(w).find(x => x.id === id);
  if (!o) return nowhere(!w);
  let keep = '';
  try {
    keep = localStorage.getItem('hind.name') || '';
  } catch {}
  nm ||= keep;
  slip(
    `<h2>${esc(o.t)}</h2><p class="body">${esc(o.open).replace(/\n\n/g, '<br><br>')}</p>${o.note ? `<p class="soft">${esc(o.note)}</p>` : ''}<label for="nm" style="display:block;margin:14px 0 6px">Sign here</label><input class="inp" id="nm" maxlength="24" value="${esc(nm)}" autocomplete="off"><div class="btns"><button class="btn" data-a="pastgo:${id}">Take the job</button></div>`
  );
  $('#nm').oninput = e => {
    nm = e.target.value;
  };
};
act.pastgo = async id => {
  if (busy) return;
  const n = nm.trim();
  if (!n) {
    $('#nm').focus();
    return toast('You have to sign it. The chair is watching.');
  }
  busy = true;
  try {
    localStorage.setItem('hind.name', n);
  } catch {}
  try {
    const [[w, p, m]] = await Promise.all([files(), loadCrests()]),
      o = PS.list(w).find(x => x.id === id);
    await wait(20);
    G_.start(w, p, m, { club: PS.dress(Object.fromEntries(w), o).me, name: n, t0: 0, past: o });
    shut();
    enter();
    Save.save();
    GD.offer(!list.length);
  } catch (e) {
    console.error(e);
    toast("It didn't load. Try again.");
  } finally {
    busy = false;
  }
};
act.from = async d => {
  if (busy) return;
  shut();
  await open_world(+d);
};
/* clubs whose season runs from spring to autumn can't start in July: there's half a season missing */
act.late = async id => {
  if (busy) return;
  if (await open_world(START)) act.anyl(id);
};
function vacancies() {
  const G = S.G,
    fresh = G.day < START,
    T = G.clubs.filter(c => G.cp[c.lg] && G.cp[c.lg].m.some(m => m[3] >= 0)),
    row = c => Z.tab(c.lg).find(x => x.c === c.id),
    got = new Set(),
    out = [];
  const add = (c, t) => {
      if (c && !got.has(c.id)) {
        got.add(c.id);
        out.push([c, t]);
      }
    },
    s = n => T.find(c => c.s === n) || G.clubs.find(c => c.s === n),
    top = c => ['ENG1', 'ESP1', 'ITA1', 'GER1', 'FRA1'].includes(c.lg),
    big = l => l.filter(c => ['ENG3', 'ENG4'].includes(c.lg)).sort((a, b) => b.cap * 0.0006 + b.rep - a.cap * 0.0006 - a.rep)[0],
    small = () => G.lg.ENG5.teams.map(C).sort((a, b) => a.cap - b.cap)[0],
    tiny = c => `National League. ${c.cap.toLocaleString('en-GB')} seats and one very good burger van. Own whistle preferred.`;
  if (fresh) {
    const rep = G.clubs.filter(top).sort((a, b) => b.rep - a.rep);
    add(s('Man Utd'), () => 'A very big club with a very long memory. Must own a thick coat.');
    add(s('Juve'), () => 'The old lady would like her title back, please, and her slippers.');
    add(rep[0], () => 'Expected to win everything. The last man only won most of it.');
    add(
      rep.filter(c => c.lg === 'ENG1').sort((a, b) => b.exp - a.exp)[0],
      () => "Everybody says they'll finish bottom. Everybody has been wrong before. Not often, but before."
    );
    add(s('Celtic'), () => "Two big clubs in the city, and you can't be both. Win every week. Win twice on derby day.");
    add(big(G.clubs), c => `Big ground, big history, ${L(c.lg).name}. Sense of humour useful.`);
    add(s('Dortmund'), () => 'The loudest end in Europe, with a beer in each hand. Please wave.');
    add(small(), tiny);
  } else {
    const trouble = T.filter(top).sort(
      (a, b) => (Z.place(b.id) - b.exp) * (b.rep - 60) - (Z.place(a.id) - a.exp) * (a.rep - 60)
    )[0];
    add(
      trouble,
      c =>
        `${G_.ord(Z.place(c.id))} with ${row(c).pts} points. A very big club having a very small season. Must own a thick coat.`
    );
    add(
      s('Juve'),
      c =>
        `${G_.ord(Z.place(c.id))} in Serie A with ${row(c).pts} points. The old lady would like the title back, please, and soon.`
    );
    const adrift = T.filter(c => top(c) || c.lg === 'ENG2').sort((a, b) => row(a).pts - row(b).pts)[0];
    add(adrift, c => `${plural(row(c).pts, 'point')} from ${row(c).p} matches. The last man left a note saying “sorry”.`);
    const surprise = T.filter(top)
      .filter(c => Z.place(c.id) < 5)
      .sort((a, b) => b.exp - Z.place(b.id) - (a.exp - Z.place(a.id)))[0];
    add(surprise, c => `${G_.ord(Z.place(c.id))} and nobody knows why. Please don't touch anything.`);
    add(big(T), c => `Big ground, big history, ${L(c.lg).name}. ${G_.ord(Z.place(c.id))}. Sense of humour useful.`);
    const best = T.filter(top).sort((a, b) => row(b).pts / row(b).p - row(a).pts / row(a).p)[0];
    add(best, c => `${row(c).pts} points from ${row(c).p}. You can only make it worse.`);
    add(
      s('Toronto') || s('Vancouver'),
      c => 'A short season in the spring, then a proper one from July. Bring boots, and a shovel.'
    );
    add(small(), tiny);
  }
  $('#dock').hidden = true;
  paint(
    `<div class="newspage"><div class="mast">The Gazette</div><div class="rule"><span>${fmtL(G.day)} ${year(G.day)}</span><span>Situations vacant</span></div><h2>Managers wanted</h2><p class="txt" style="margin-bottom:12px">${fresh ? 'For the new season. Apply within. Bring your own cones.' : 'Apply within. No timewasters. The last one was a timewaster.'}</p><div class="ads">${out.map(([c, t]) => `<button class="ad" data-a="pick:${c.id}">${clubMark(c, 52)}<span><h3>${esc(c.s)}</h3><p>${esc(t(c))}</p></span></button>`).join('')}</div><div class="btns"><button class="btn dark" data-a="any">Any other club in the world</button><button class="btn alt" data-a="from:${fresh ? START : 0}">${fresh ? 'Start mid-season instead' : 'Start from the first day of the season instead'}</button></div></div>`
  );
  toTop();
}
act.any = () => {
  const G = S.G;
  const fresh = G.day < START,
    all = Object.values(G.lg).filter(l => l.id !== 'EUR' && l.id !== 'OUT'),
    late = fresh ? all.filter(l => l.cal === 'S') : [],
    rw = (l, a) =>
      `<button class="row" style="grid-template-columns:1fr auto" data-a="${a}:${l.id}"><b>${esc(l.name)}</b><span class="soft">${esc(W.country(l.cc))}</span></button>`;
  slip(
    `<h2>Pick a league</h2>${all
      .filter(l => !late.includes(l))
      .map(l => rw(l, 'anyl'))
      .join(
        ''
      )}${late.length ? `<h3 class="sub">These start in the new year</h3><p class="soft" style="margin-bottom:4px">Pick one and you'll begin on ${fmtL(START)}, before a ball has been kicked.</p>${late.map(l => rw(l, 'late')).join('')}` : ''}`
  );
};
act.anyl = id => {
  const G = S.G,
    t = Z.tab(id);
  slip(
    `<h2>${esc(L(id).name)}</h2><button class="chip" data-a="any" style="margin:10px 0">All leagues</button>${t.map((x, k) => `<button class="row" style="grid-template-columns:28px 28px 1fr auto" data-a="pick:${x.c}"><span class="soft">${k + 1}</span>${mini(C(x.c))}<b>${esc(C(x.c).s)}</b><span class="soft num">${x.p ? x.pts + ' pts' : ''}</span></button>`).join('')}`
  );
};
const THANKS =
  'Results, fixtures and match figures from open-matchday and pl-catalogue (github.com/oladeeayo). Squads from open-football-database (github.com/ZOXEXIVO) and football-datasets (github.com/salimt). Shirt numbers at the biggest clubs from Wikipedia. For personal use only, never for money. Figures by the MakeHuman community (CC0). Movement from the Carnegie Mellon motion capture database, mocap.cs.cmu.edu, made with funding from NSF EIA-0196217. Type: Archivo, Newsreader, Reenie Beanie and Saira, all under the open font licence.';
let nm = '';
act.pick = c => {
  c = +c;
  const k = C(c),
    G = S.G,
    lv = W.levelOf(c);
  colours(c);
  let keep = '';
  try {
    keep = localStorage.getItem('hind.name') || '';
  } catch {}
  nm ||= keep;
  const t = G.cp[k.lg] ? Z.tab(k.lg).find(x => x.c === c) : null;
  slip(
    `<div class="card-top">${clubMark(k, 104)}<div><h2>${esc(k.n)}</h2><p>${esc(L(k.lg).name)}, ${t?.p ? G_.ord(Z.place(c)) : 'season not started'}<br>${esc(k.gr)}${k.gr ? ', ' : ''}${k.cap.toLocaleString('en-GB')} seats</p></div></div><p class="body">This is a contract between ${esc(k.s)} and the undersigned. He will do his best. We will all pretend that's enough.</p><label for="nm" style="font-weight:650;font-size:15px">Your name</label><input class="inp hand" id="nm" maxlength="24" value="${esc(nm)}" autocomplete="name" style="font-size:32px;height:62px;margin-top:5px" placeholder="Sign here"><div class="btns"><button class="btn" data-a="sign1:${c}">Sign it</button></div>`
  );
  $('#nm').oninput = e => {
    nm = e.target.value;
  };
};
act.sign1 = async c => {
  if (busy) return;
  const n = nm.trim();
  if (!n) {
    $('#nm').focus();
    return toast('You have to sign it. The chair is watching.');
  }
  busy = true;
  try {
    localStorage.setItem('hind.name', n);
  } catch {}
  try {
    const [[w, p, m]] = await Promise.all([files(), loadCrests()]);
    await wait(20);
    G_.start(w, p, m, { club: +c, name: n, t0: S.G.t0 });
  } catch (e) {
    console.error(e);
    return toast('The pen ran out. Try signing it again.');
  } finally {
    busy = false;
  }
  shut();
  enter();
  Save.save();
  GD.offer(!list.length);
};
// ---------- in you come
function enter() {
  G_.mendOld();
  if (S.G.done) return Sc.lastPage();
  colours(S.G.me);
  $('#dock').hidden = false;
  V.tab = 'desk';
  V.lg = null;
  dock();
  Sc.desk();
}
const ICON = {
  desk: '<path d="M3 11h18M5 11v8M19 11v8M8 11V7l4-3 4 3v4"/>',
  team: '<path d="M8 4L3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 01-8 0z"/>',
  mkt: '<path d="M7 3h4l1 5-2 1a12 12 0 005 5l1-2 5 1v4a2 2 0 01-2 2A16 16 0 015 5a2 2 0 012-2z"/>',
  wld: '<path d="M7 4h10v5a5 5 0 01-10 0zM7 5H4v2a3 3 0 003 3M17 5h3v2a3 3 0 01-3 3M12 14v3M8 20h8M10 17h4"/>'
};
function dock() {
  const G = S.G;
  if (!G) return;
  const n = G_.unread().length,
    dd = G.me >= 0 && G_.deadlineDay() && (G_.hoursLeft() || !G_.matchToday()),
    md = !dd && G_.matchToday(),
    h = G_.HOURS[G.hour || 0];
  const t = (k, l, d) =>
    `<button class="t" data-a="tab:${k}" ${V.tab === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${l}${d ? `<span class="dot">${d}</span>` : ''}</button>`;
  $('#dock').innerHTML =
    `${t('desk', 'Desk', n)}${t('team', 'Team')}<button class="go ${md || dd ? 'hot' : ''}" data-a="go"><i><img src="img/blow.webp" alt=""></i><b>${md ? 'To the match' : dd ? `Deadline, ${h > 12 ? h - 12 + 'pm' : h === 12 ? 'noon' : h + 'am'}` : 'Next'}</b></button>${t('mkt', 'Transfers', G.offers?.filter(o => o.st === 1 || o.st === 2).length)}${t('wld', 'League')}`;
}
Sc.onNav(dock);
/* unfolded, nothing's in the way of the menu, so put away whatever's open before going anywhere */
const away = () => fit.two && $('.on > .slip') && shut();
act.tab = k => {
  away();
  V.tab = k;
  if (k === 'wld' && S.G.me >= 0) V.lg ||= C(S.G.me).lg;
  Sc.refresh();
  toTop();
};
/* you can still ignore them. You just can't say you didn't see them */
const nag = l => {
  slip(
    `<h2>Before you blow that</h2><p class="body">${l.length === 1 ? 'One thing on your desk wants an answer.' : `${l.length} things on your desk want an answer.`} Pat is standing in front of the whistle.</p>${l
      .slice(0, 6)
      .map(m => {
        const by = G_.dueBy(m);
        return `<button class="row" style="grid-template-columns:1fr auto;text-align:left" data-a="mail:${m.id}"><span><b>${esc(m.t)}</b><small>${esc(G_.who(m.from))}</small></span><small>${by == null ? '' : by <= S.G.day + 1 ? '<b class="bad">Runs out tomorrow</b>' : `by ${fmt(by)}`}</small></button>`;
      })
      .join(
        ''
      )}<div class="btns"><button class="btn alt" data-a="blow">Leave ${l.length === 1 ? 'it' : 'them'} and blow it anyway</button></div>`
  );
};
act.blow = () => {
  G_.putOff();
  shut();
  act.go();
};
act.go = async () => {
  /* the days don't move while there's a match on */
  if (busy || S.live || now()) return;
  away();
  const w = G_.waiting();
  if (w.length) return nag(w);
  busy = true;
  whistle();
  const G = S.G;
  await wait(20);
  let r;
  try {
    r = G_.next();
  } catch (e) {
    console.error(e);
    busy = false;
    return toast('Something fell off the desk. Try that again.');
  }
  busy = false;
  if (r.k === 'match') return matchday(r.fx, after);
  Save.save();
  if (r.k === 'over') return sackedPage();
  V.tab = 'desk';
  Sc.refresh();
  toTop();
  if (r.k === 'hour')
    toast(
      {
        12: 'Noon. The phone is warm.',
        15: "Three o'clock. Somebody has ordered pizza.",
        18: "Six o'clock. There's a helicopter. It isn't for you.",
        21: "Nine o'clock. Frank has sent a photo of a motorway.",
        23: 'Eleven. The window is shut. Everybody breathe out.'
      }[r.h] || ''
    );
  if (r.k === 'deadline') toast('Deadline day. The whistle moves three hours at a time today.');
};
function after() {
  const G = S.G;
  Save.save().then(() => Save.cloudSoon(true));
  if (G.over || G.me < 0) return sackedPage();
  colours(G.me);
  $('#dock').hidden = false;
  V.tab = 'desk';
  Sc.refresh();
  toTop();
  const h = G.fresh;
  if (h) {
    G.fresh = null;
    slip(
      `<div style="text-align:center"><img src="img/cup_${h.art}.webp" alt="" style="max-height:300px;max-width:70%"><h2 style="padding:0;margin-top:14px">${esc(h.n)}</h2><p class="body">${esc(h.t || "You won it. It's heavier than it looks, and it's yours to keep until somebody comes to polish it.")}</p></div><div class="btns"><button class="btn" data-a="shut">Put it on the shelf</button></div>`
    );
  }
}
function sackedPage() {
  $('#toast').innerHTML = '';
  const G = S.G,
    f = G.fired;
  G.over = 0;
  $('#dock').hidden = true;
  colours(-1);
  page().innerHTML = `<div class="title" style="background-position:50% 58%"><div><h1>${{ expired: 'Time’s up', resigned: 'Gone' }[f.how] || 'Sacked'}</h1><p class="tag">${esc(C(f.c).s)}. ${plural(f.p, 'match', 'matches')}, ${f.w} won, ${f.dr} drawn, ${f.p - f.w - f.dr} best not discussed.</p></div><div class="btns"><p style="font-size:18px;line-height:1.4;text-shadow:0 1px 6px #000;margin-bottom:10px">${f.how === 'resigned' ? `You left the letter on ${esc(f.by)}’s chair. The good chair. Pat is standing in the car park with your box and nothing to say.` : f.how === 'expired' ? `Your contract ended at midnight. ${esc(f.by)} has sent a card. Everybody’s signed it, one of them twice.` : `${esc(f.by)} thanked you for your hard work and asked for the car keys.${f.off > 1000 ? ` There’s ${money(f.off)} in your account, for not coming in.` : ''} Pat has put your things in a box.`}</p><button class="btn alt" data-a="home">Go home</button></div></div>`;
  Save.save();
}
act.home = () => enter();
Sc.onOut(() => sackedPage());
/* folded, unfolded or turned round in the middle of something: lay the same page out again */
page().addEventListener('scroll', () => page().classList.toggle('atop', page().scrollTop < 8), { passive: true });
page().classList.add('atop');
onFit(() => {
  if (S.G?.my && !$('#dock').hidden && !$('#md')) Sc.refresh();
});
act.prep = () => prep();
act.rem = () => {};
// ---------- odds and ends
let dl = null;
(async () => {
  try {
    dl = (await window.claude?.use?.('downloads')) || null;
  } catch {}
})();
act.opts = () => {
  slip(
    `<h2>Odds and ends</h2><p class="body">${S.kept === false && !S.far ? "This browser won't let the game save itself. Keep the page open, or save a copy." : S.far ? 'The game saves itself every time you blow the whistle. A private copy goes to your Claude account after every match, so you can carry on from another screen.' : 'The game saves itself on this device every time you blow the whistle.'}</p><div class="btns"><button class="btn alt sm" data-a="mute">${S.mute ? 'Turn the sound on' : 'Turn the sound off'}</button>${dl || Home.give ? '<button class="btn alt sm" data-a="copy">Save a copy to your files</button>' : ''}<button class="btn alt sm" data-a="openf">Open a saved copy</button>${S.G?.my ? '<button class="btn alt sm" data-a="tin">Go back to an earlier copy</button>' : ''}${S.G?.my && !S.G.done ? '<button class="btn alt sm" data-a="bells">What stops the whistle</button>' : ''}${S.G?.my && !S.G.done ? '<button class="btn alt sm" data-a="seek">Where’s the…?</button><button class="btn alt sm" data-a="words">What it all means</button>' : ''}<button class="btn alt sm" data-a="credits">Who made what</button><button class="btn alt sm" data-a="quit">Back to the front page</button></div>`
  );
};
/* the biscuit tin */
act.tin = async () => {
  const l = await Save.earlier(S.G.cid),
    d = at => new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  slip(
    `<h2>The biscuit tin</h2><p class="body">Pat puts a copy by each month, and one whenever the game changes. If you go back to one, it opens as a career of its own. This one stays where it is.</p>${
      l
        .map(
          x =>
            `<button class="row" style="grid-template-columns:1fr" data-a="tinopen:${x.k}"><span><b>${esc(x.s)}, ${fmtL(x.day)} ${year(x.day)}</b><small>Put by ${d(x.at)}${x.u ? ', before the game changed' : ''}</small></span></button>`
        )
        .join('') || '<p class="empty">Biscuits. The first copy goes in the next time you blow the whistle.</p>'
    }<div class="btns"><button class="btn alt sm" data-a="opts">Back</button></div>`
  );
};
act.tinopen = async k => {
  if (S.live) return toast('Not in the middle of a match.');
  try {
    await Save.save();
    await Save.goBack(S.G.cid, k);
    /* a new book, so the old one isn't written over */
    delete S.G.cid;
    S.G.ver = Save.VER;
    shut();
    enter();
    Save.save();
    toast('Back you go. The other one is still on the front page.');
  } catch (e) {
    console.warn(e);
    toast("That copy didn't open. This one's fine.");
  }
};
act.credits = () =>
  slip(
    `<h2>Who made what</h2><p class="body">Clubs and players are real, and so are this season's fixtures. Start mid-season and the results up to 27 December 2026 are real too. Everything after that is made up, and so is every manager, chair, agent, journalist and member of staff. Sheila insists she isn\'t.</p><p class="body">Turin in 2006 has the real squad and the real two divisions, looked up on Wikipedia. How good they all were is our opinion.</p><p class="body">Kits are plain colours, not the real designs. The men on the pitch are nobody in particular.</p><p class="body">What sort of men they are is made up as well: their tempers, their nerves and what they think of you. None of it is a view about the real person.</p><h3 class="sub">Thanks</h3><p>${THANKS}</p><div class="btns"><button class="btn alt sm" data-a="opts">Back</button></div>`
  );
act.mute = () => {
  S.mute = !S.mute;
  try {
    localStorage.setItem('hind.mute', S.mute ? '1' : '');
  } catch {}
  act.opts();
};
act.quit = async () => {
  await Save.save();
  Save.cloudSoon(true);
  shut();
  title();
};
act.copy = async () => {
  const n = `hindsight-${(S.G.me >= 0 ? C(S.G.me).s : 'between-jobs').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
  try {
    const t = await Save.text();
    if (dl) await dl.save({ filename: n, data: new Blob([t]) });
    else await Home.give(n, t);
    toast('Copied. Pat has one too, just in case.');
  } catch (e) {
    if (e?.code !== 'declined' && e?.name !== 'AbortError') toast("That copy didn't save.");
  }
};
act.openf = () => {
  const f = document.createElement('input');
  f.type = 'file';
  f.accept = '.json,application/json';
  f.hidden = true;
  document.body.append(f);
  setTimeout(() => f.remove(), 6e5);
  f.onchange = async () => {
    try {
      await Save.read(f.files[0]);
      shut();
      enter();
      Save.save();
    } catch (e) {
      console.warn(e);
      toast("That isn't one of ours.");
    }
  };
  f.click();
};
try {
  S.mute = localStorage.getItem('hind.mute') === '1';
} catch {}
grain();
window.HIND = { S, act, G_, Z, W, V, enter, files, now, Save };
/* when a new version of the page arrives, carry on from the same desk */
const boot = async d => {
    if (d?.on)
      try {
        const c = (await Save.careers()).find(x => x.cid === d.on);
        if (c) {
          await Promise.all([Save.load(c), loadCrests()]);
          return enter();
        }
      } catch {}
    title();
  },
  hot = window.claude?.hot;
hot?.snapshot?.(() => ({ on: (!$('#tb') && S.G?.my && S.G.cid) || '' }));
hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden || !S.G?.my) return;
  note();
  Save.save().then(() => Save.cloudSoon(true));
});
