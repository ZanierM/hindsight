// The training ground, on paper: the quick way, the long way, and what it did to them.
import { S, C, name, last, dow, LDAY, isMe, fmt } from './core.js';
import { esc, act, slip, seg, bar, toast, plural, $ } from './ui.js';
import { easing } from './squad.js';
import * as DR from './drill.js';
import * as LG from './ledger.js';
import * as OF from './office.js';
import * as Save from './save.js';

let show = '';
const DAY = [1, 2, 3, 4, 5, 6, 0];
const chip = (a, l, on) => `<button class="chip" data-a="${a}" aria-pressed="${!!on}">${esc(l)}</button>`;
/* the match that's on that day this week, if there is one */
const matchOn = d => {
  const G = S.G,
    d0 = G.day - ((dow(G.day) + 6) % 7),
    t = d0 + ((d + 6) % 7);
  for (const id in G.cp) for (const m of G.cp[id].m) if (m[0] === t && (m[1] === G.me || m[2] === G.me)) return m;
  return null;
};
const heavy = l =>
  l > 6.5
    ? ['Too much', 'bad']
    : l > 4
      ? ['Heavy', 'warn']
      : l > 0
        ? ['About right', 'good']
        : l > -4
          ? ['Light', '']
          : ['A holiday', ''];
const push = () =>
  `<div class="paper grp"><h3 class="sub">How hard</h3><div class="chips">${DR.PUSH.map((p, k) => chip('trpush:' + k, p.n, (DR.dr().int ?? 1) === k)).join('')}</div><p class="soft" style="margin-top:8px;font-size:14px">${['They learn a bit less and more of them turn up on Saturday.', 'What everybody does.', 'They learn more. More of them get hurt, too.'][DR.dr().int ?? 1]}</p></div>`;
const who = () => {
  const G = S.G,
    D = DR.dr(),
    off = G.sq[G.me].filter(i => D.skip?.[i]),
    back = G.sq[G.me].filter(i => easing(i) > 0);
  return `<div class="paper grp"><h3 class="sub">Who's not doing it</h3><p style="font-size:15px">${off.length ? `${off.map(last).join(', ')} ${off.length > 1 ? 'are' : 'is'} on the bikes.` : 'Everybody trains.'}</p><button class="chip" data-a="troff" style="margin-top:8px">Leave somebody out</button><p style="font-size:15px;margin-top:12px">${back.length ? `Just back: ${back.map(last).join(', ')}.` : 'Nobody’s just come back from an injury.'}</p><div class="chips" style="margin-top:8px">${chip('trcare:1', 'Go easy on them', D.care !== 0)}${chip('trcare:0', 'Straight back in', D.care === 0)}</div><p class="soft" style="margin-top:8px;font-size:14px">${D.care === 0 ? 'They’re ready sooner, and some of them will break again.' : 'They’re kept out of the hard bits until they’re right.'}</p></div>`;
};
const report = () => {
  const D = DR.dr(),
    r = D.rp;
  if (!r) return '<p class="empty">Nothing yet. Pat writes it up on a Sunday.</p>';
  const lv = (l, k, w) => {
    const a = Math.round(r.a[k]),
      b = Math.round(r.b[k]),
      d = b - a;
    return `<p class="know"><span>${l}</span>${bar(b, w?.[0] ?? 38, w?.[1] ?? 58)}<b>${b}${d ? ` <small class="${d > 0 ? 'good' : 'bad'}">${d > 0 ? '+' : '−'}${Math.abs(d)}</small>` : ''}</b></p>`;
  };
  const men = l => l.map(i => `<button class="nm" data-a="man:${i}">${esc(last(i))}</button>`).join('');
  const k = LG.page().k?.train,
    t = k && LG.net(k);
  return `<div class="paper grp"><h3 class="sub">The week to ${fmt(r.d)}</h3>${r.a.sh === r.b.sh ? lv('The shape', 'coh', [45, 70]) : ''}${lv('The whole plan', 'g', [45, 70])}${lv('Set pieces, going forward', 'sa')}${lv('Set pieces, at the back', 'sd')}${lv('Finishing', 'fin')}${lv('Defending', 'dfn')}${lv('Lungs', 'leg')}${lv('Legs, on average', 'fit', [65, 82])}</div>
  <div class="paper grp">${r.best.length ? `<h3 class="sub">Trained best</h3><p class="nms">${men(r.best)}</p>` : ''}${r.bad.length ? `<h3 class="sub">Didn't</h3><p class="nms">${men(r.bad)}</p>` : ''}${r.up.length ? `<h3 class="sub">Coming on</h3><p class="nms">${men(r.up)}</p>` : ''}${r.dn.length ? `<h3 class="sub">Going off</h3><p class="nms">${men(r.dn)}</p>` : ''}${r.hurt.length ? `<h3 class="sub">Got hurt this week</h3><p class="nms">${men(r.hurt)}</p>` : ''}${r.risk.length ? `<h3 class="sub">Anneke's worried about</h3><p class="nms">${men(r.risk)}</p><p class="soft" style="font-size:14px">Tired, and they break easily.</p>` : ''}</div>
  <div class="lap"><p><b style="color:#fff">Nish:</b> ${say(r, t, k)}</p></div>`;
};
/* what the week had to do with Saturday, in his words */
const say = (r, t, k) => {
  const o = [];
  if (r.b.fit < r.a.fit - 4)
    o.push(
      `Their legs went down by ${r.a.fit - r.b.fit}. A man on seventy per cent legs does about ninety-six per cent of his job.`
    );
  else if (r.b.fit > r.a.fit + 4) o.push(`Their legs came up by ${r.b.fit - r.a.fit}. You’ll notice it after the hour.`);
  if (r.b.g > r.a.g + 2)
    o.push('They know the plan better than they did, and that’s worth a little in every match you play this way.');
  if (r.b.sd < 34 || r.b.sa < 34) o.push('Set pieces are going rusty. It’s slow, and then it’s two goals.');
  if (k?.n >= 3)
    o.push(
      t.sure
        ? `Over the season your training has been worth ${LG.sg(t.d)} points, against doing a bit of everything. I’m sure of that one.`
        : `Over the season your training comes to ${LG.sg(t.d)} points, give or take ${(1.96 * t.se).toFixed(2)}. So I can’t say yet.`
    );
  return o.length ? o.join(' ') : 'Nothing much moved. Most weeks are like that. It’s the forty of them together that do it.';
};
const calendar = () => {
  const c = DR.cal(),
    l = DR.week(),
    [w, cls] = heavy(l),
    td = dow(S.G.day);
  return `<div class="paper grp"><div class="chips">${chip('trauto:fit', 'Pick the week for me', c.auto === 'fit')}${chip('trauto:pat', 'Let Pat run it', c.auto === 'pat')}${chip('trauto:no', 'I’ll do it', c.auto === 'no')}</div><p class="soft" style="margin:9px 0 0;font-size:14px">${{ fit: 'Every Monday the week that suits the number of matches goes up. You can still change it.', pat: `Pat looks at them on a Monday and decides. ${c.why || ''}`, no: 'It stays as you left it until you change it.' }[c.auto]}</p></div>
  <div class="paper grp days">${DAY.map(d => {
    const m = matchOn(d),
      after = matchOn((d + 6) % 7) && d !== 1;
    return `<div class="dayr${d === td ? ' now' : ''}"><b>${LDAY[d].slice(0, 3)}</b>${
      m
        ? `<span class="mtch">${esc(C(isMe(m[1]) ? m[2] : m[1]).s)}, ${isMe(m[1]) ? 'home' : 'away'}</span>`
        : [0, 1]
            .map(h => {
              const k = c.s[d * 2 + h];
              return `<button class="ses g${{ Easy: 0, 'The team': 1, 'The men': 2, 'The body': 3 }[DR.SESS[k].g]}" data-a="trses:${d}:${h}">${esc(DR.SESS[k].n)}</button>`;
            })
            .join('')
    }${after && !m ? '<small>Half of it. They played yesterday</small>' : ''}</div>`;
  }).join(
    ''
  )}<p style="margin-top:10px">${plural(DR.busy(), 'match', 'matches')} this week. It’s <b class="${cls}">${w.toLowerCase()}</b>.</p><div class="btns two"><button class="btn alt sm" data-a="trtpl">Weeks you can use</button><button class="btn alt sm" data-a="trkeep">Keep this one</button></div></div>`;
};
export function week(quick) {
  const c = DR.cal()?.on;
  show ||= c ? 'cal' : 'quick';
  if (show !== 'rep') show = c ? 'cal' : 'quick';
  return `<div class="chips" style="margin-bottom:12px">${chip('trshow:quick', 'Keep it simple', show === 'quick')}${chip('trshow:cal', 'Day by day', show === 'cal')}${chip('trshow:rep', 'How they got on', show === 'rep')}</div>${show === 'rep' ? report() : (show === 'cal' ? calendar() : quick) + push() + who()}`;
}
const again = () => {
  act.ctab('week');
  Save.save();
};
act.trshow = k => {
  show = k;
  if (k !== 'rep') DR.plan(k === 'cal' ? 1 : 0);
  again();
};
act.trpush = k => {
  DR.dr().int = +k;
  DR.tell();
  again();
};
act.trcare = k => {
  DR.dr().care = +k;
  DR.tell();
  again();
};
act.trauto = k => {
  DR.cal().auto = k;
  if (k !== 'no') DR.monday();
  DR.tell();
  again();
};
act.trses = (d, h) => {
  const g = {};
  for (const k in DR.SESS) (g[DR.SESS[k].g] ||= []).push(k);
  const on = DR.cal().s[+d * 2 + +h];
  slip(
    `<h2>${LDAY[+d]}, ${+h ? 'after lunch' : 'in the morning'}</h2>${Object.entries(g)
      .map(
        ([n, l]) =>
          `<h3 class="sub">${n}</h3>${l.map(k => `<button class="pick" data-a="trset:${d}:${h}:${k}" aria-pressed="${k === on}"><span>${esc(DR.SESS[k].n)}<br><small class="soft" style="font-weight:450">${esc(DR.SESS[k].d)}</small></span></button>`).join('')}`
      )
      .join('')}`
  );
};
act.trset = (d, h, k) => {
  const c = DR.cal();
  c.s[+d * 2 + +h] = k;
  /* you've changed it, so it's yours for this week */
  if (c.auto === 'pat') c.auto = 'fit';
  act.shut();
  again();
};
act.trtpl = () => {
  const c = DR.cal();
  slip(
    `<h2>Weeks you can use</h2><p class="body">Tap one to put it up now. The ones marked go up by themselves on a Monday, if that’s how you’ve got it.</p>${DR.temps()
      .map(
        t =>
          `<div class="row" style="grid-template-columns:1fr auto"><button data-a="truse:${t.k}" style="text-align:left;min-height:48px"><b>${esc(t.n)}</b><small>${
            ['one', 'two', 'pre']
              .filter(q => (c.by?.[q] || q) === t.k)
              .map(
                q =>
                  ({ one: 'Goes up when there’s one match', two: 'Goes up when there are two', pre: 'Goes up in the summer' })[q]
              )
              .join('. ') || (t.own ? 'Yours' : 'Pat’s')
          }</small></button>${t.own ? `<button class="chip" data-a="trby:${t.k}">Use it for…</button>` : ''}</div>`
      )
      .join('')}`
  );
};
act.truse = k => {
  DR.use(k);
  act.shut();
  again();
};
act.trby = k => {
  slip(
    `<h2>When should it go up?</h2>${[
      ['one', 'When there’s one match'],
      ['two', 'When there are two'],
      ['pre', 'In the summer']
    ]
      .map(([q, l]) => `<button class="pick" data-a="trbyok:${k}:${q}" aria-pressed="${DR.cal().by?.[q] === k}">${l}</button>`)
      .join('')}<div class="btns"><button class="btn alt sm" data-a="trbin:${k}">Throw this one away</button></div>`
  );
};
act.trbyok = (k, q) => {
  const c = DR.cal();
  c.by = { ...c.by, [q]: c.by?.[q] === k ? undefined : k };
  Save.save();
  act.trtpl();
};
act.trbin = k => {
  const D = DR.dr(),
    c = DR.cal();
  D.tp.splice(+k.slice(1), 1);
  /* the ones after it have moved up */
  c.by = {};
  Save.save();
  act.trtpl();
};
act.trkeep = () => {
  const D = DR.dr(),
    l = (D.tp ||= []);
  if (l.length > 5) return toast('That’s enough weeks. Throw one away first.');
  l.push({ n: `Yours, number ${l.length + 1}`, s: [...DR.cal().s] });
  Save.save();
  toast('Kept. Pat has laminated it.');
  act.trtpl();
};
act.troff = i => {
  const D = DR.dr();
  if (typeof i === 'string') {
    D.skip = { ...D.skip };
    if (D.skip[i]) delete D.skip[i];
    else D.skip[i] = 1;
    DR.tell();
    Save.save();
  }
  const y = $('.slip .in')?.scrollTop || 0;
  slip(
    `<h2>Who's left out?</h2><p class="body">On the bikes instead. His legs come back quicker, he learns nothing, and he goes a bit rusty.</p>${S.G.sq[
      S.G.me
    ]
      .filter(i => S.G.P.par[i] < 0 || S.G.P.club[i] === S.G.me)
      .sort((a, b) => S.G.P.fit[a] - S.G.P.fit[b])
      .map(
        i =>
          `<button class="pick" data-a="troff:${i}" role="checkbox" aria-checked="${!!D.skip?.[i]}" aria-pressed="${!!D.skip?.[i]}"><span>${esc(name(i))}<br><small class="soft" style="font-weight:450">${S.G.P.inj[i] > S.G.day ? 'Injured anyway' : `Legs ${S.G.P.fit[i]}. ${esc(OF.drillWord(OF.drill(i)))}`}</small></span></button>`
      )
      .join('')}`,
    { done: () => act.ctab?.('week') }
  );
  $('.slip .in').scrollTop = y;
};
act.trrep = () => {
  show = 'rep';
  act.week();
};
