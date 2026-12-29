// Where everything is, what it all means, and Pat's list for the first week. All of it can be ignored.
import { S, C, F, name } from './core.js';
import { $, act, esc, mini, posS, slip } from './ui.js';
import * as Save from './save.js';
import { plain } from './game.js';
import { V } from './screens.js';

// ---------- where's the...?
const job = () => S.G.me >= 0;
/* what it's called, what else people call it, where it is, and whether you need a club for it */
const PLACES = [
  ['All the letters', 'mail inbox messages post trays email', 'trays:all'],
  ['The diary', 'calendar today tasks jobs to do briefing', 'diary'],
  ['The dressing room', 'squad team players shirts', 'go:team:room', 1],
  ['The squad, as a list', 'table sort filter ages wages', 'go:team:list', 1],
  ['The chalkboard', 'tactics formation shape line-up lineup eleven pick team selection', 'toboard', 1],
  ['The training week', 'training sessions fitness calendar intensity rest', 'week', 1],
  ['Why Pat picked this team', 'selection reasons explain assistant', 'why', 1],
  ['Who’s happy and who isn’t', 'morale mood happiness unhappy trust relationships', 'moods:all', 1],
  ['Who matters in the room', 'hierarchy captain vice leaders influence friends', 'room', 1],
  ['What you’ve promised', 'promises vows broken', 'vows', 1],
  ['Talk to the squad', 'meeting team talk conversation', 'meet', 1],
  ['Contracts', 'renew extend wages expiring agent deal', 'contracts', 1],
  ['What the squad needs', 'recruitment planning weak depth succession', 'go:mkt:wall', 1],
  ['Frank and his cousins', 'scout scouting recommendations regions network', 'go:mkt:frank', 1],
  ['Search for a player', 'transfer market find buy sign position age', 'go:mkt:find', 1],
  ['Your list', 'shortlist targets', 'go:mkt:list', 1],
  ['Deals on the go', 'offers bids negotiations transfers', 'go:mkt:deals', 1],
  ['How your signings turned out', 'review transfers bought hit flop', 'revs', 1],
  ['The young ones', 'academy youth kids prospects mentor development', 'kids', 1],
  ['The next match', 'prepare rehearsal dress rehearsal opponent preview percent', 'prep', 1],
  ['Hindsight', 'nish analysis decisions reports laptop points', 'hs'],
  ['Matches in pictures', 'shot map heatmap xg passing statistics', 'eyes'],
  ['The club', 'board money budget stadium bank finances', 'club', 1],
  ['Go upstairs', 'board chair ask owner money patience', 'upstairs', 1],
  ['League tables', 'standings position points form', 'go:wld:table'],
  ['Records', 'history best worst goalscorers hall of fame', 'recs'],
  ['The trophy cabinet', 'cups honours medals', 'cab'],
  ['The album', 'photos photographs', 'album'],
  ['The Gazette', 'newspaper news headlines press', 'gaz'],
  ['Your career', 'cv standing reputation contract resign', 'career'],
  ['Jobs going', 'vacancies work apply unemployed', 'jobs'],
  ['What stops the whistle', 'interruptions notifications bells alerts', 'bells'],
  ['The biscuit tin', 'backup save restore earlier copy', 'tin'],
  ['Odds and ends', 'settings options sound mute save copy credits', 'opts'],
  ['What it all means', 'glossary help explain words statistics xg', 'words'],
  ['Pat’s list', 'tutorial help first week guide onboarding how to play', 'pats', 1]
];
act.go2 = (t, k) => {
  act.shut();
  if (typeof k === 'string') V[t === 'team' ? 'team' : t] = k;
  act.tab(t);
};
act.toplan = () => {
  act.shut();
  act.toboard();
  act.ctab('plan');
  setTimeout(() => $('[data-a="ctab:plan"]')?.parentElement.scrollIntoView({ block: 'center' }), 60);
};
const run = a => {
  const [k, ...x] = a.split(':');
  if (k === 'go') return `go2:${x.join(':')}`;
  return a;
};
const hits = q => {
  const G = S.G,
    w = plain(q).split(' ').filter(Boolean);
  if (!w.length) return '';
  const all = t => w.every(x => t.includes(x)),
    P = G.P;
  const pl = PLACES.filter(([n, k, a, need]) => (!need || job()) && all(plain(n + ' ' + k)))
    .sort((a, b) => plain(b[0]).startsWith(w[0]) - plain(a[0]).startsWith(w[0]))
    .slice(0, 5);
  const cl =
    q.length < 2
      ? []
      : G.clubs
          .filter(c => c.lg !== 'OUT' && all(plain(c.n + ' ' + c.s)))
          .sort((a, b) => b.rep - a.rep)
          .slice(0, 4);
  const men = [];
  if (q.length > 2)
    for (let i = 0; i < G.np; i++) if (P.club[i] >= -1 && !(P.flag[i] & F.GONE) && all(plain(name(i)))) men.push(i);
  men.sort((a, b) => (P.club[b] === G.me) - (P.club[a] === G.me) || P.ab[b] - P.ab[a]);
  const h = (t, l) => (l.length ? `<h3 class="sub">${t}</h3>${l.join('')}` : '');
  return (
    h(
      'In the building',
      pl.map(([n, , a]) => `<button class="row" style="grid-template-columns:1fr" data-a="${run(a)}"><b>${esc(n)}</b></button>`)
    ) +
      h(
        'Clubs',
        cl.map(
          c =>
            `<button class="row" style="grid-template-columns:30px 1fr" data-a="cl:${c.id}">${mini(c.kit)}<b>${esc(c.n)}</b></button>`
        )
      ) +
      h(
        'People',
        men
          .slice(0, 8)
          .map(
            i =>
              `<button class="row" style="grid-template-columns:1fr" data-a="man:${i}"><span><b>${esc(name(i))}</b><small>${posS(i)}, ${P.club[i] < 0 ? 'no club' : esc(C(P.club[i]).s)}</small></span></button>`
          )
      ) +
      (men.length > 8
        ? `<p class="soft" style="font-size:14px;margin-top:8px">And ${men.length - 8} more. Try both his names.</p>`
        : '') || `<p class="empty">Sheila's never heard of it, and she's been here longer than the roof.</p>`
  );
};
act.seek = () => {
  const first = PLACES.filter(
    x => ['toboard', 'week', 'contracts', 'go:mkt:wall', 'hs', 'words'].includes(x[2]) && (!x[3] || job())
  );
  const idle = `<h3 class="sub">People usually want</h3><div class="chips">${first.map(([n, , a]) => `<button class="chip" data-a="${run(a)}">${esc(n)}</button>`).join('')}</div>`;
  slip(
    `<h2>Ask Sheila</h2><label for="sk" class="body" style="display:block;margin-bottom:6px">She knows where everything is. A page, a player or a club.</label><input class="inp" id="sk" type="search" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"><div id="skr" aria-live="polite">${idle}</div>`
  );
  const i = $('#sk');
  let t = 0;
  i.oninput = () => {
    clearTimeout(t);
    t = setTimeout(() => {
      const r = $('#skr');
      if (r) r.innerHTML = i.value.trim() ? hits(i.value.trim()) : idle;
    }, 120);
  };
  i.onkeydown = e => {
    if (e.key === 'Enter') i.blur();
  };
  setTimeout(() => i.focus({ preventScroll: true }), 60);
};

// ---------- what it all means
const WORDS = [
  [
    'xG',
    'How good a chance was. 0.3 means somebody like him scores it about three times in ten. Add them up and you know roughly how many a team deserved.'
  ],
  [
    'Level',
    'How good a player is at his job, out of a hundred. For your own men it’s right. For everybody else it’s what Frank thinks, which is why it’s sometimes two numbers.'
  ],
  ['Form', 'How he’s been playing lately. It goes up and down. Level doesn’t, much.'],
  [
    'Legs',
    'How fresh he is, out of a hundred. Under about 75 he’s tired and more likely to get hurt. They come back at about six a day.'
  ],
  ['Lungs', 'How well the whole team lasts. Running puts it up, and costs you legs that week.'],
  [
    'The plan',
    'How well they know what you’re asking them to do. New shapes and new jobs start low. A team that knows a simple plan beats one that’s guessing at a clever one.'
  ],
  ['Trust', 'Whether a player believes what you tell him. Kept promises put it up. Broken ones take it down for a long time.'],
  [
    'Hindsight points',
    'What your decisions were worth. Nish plays the match again hundreds of times with your decision and without it, and the difference is yours.'
  ],
  [
    'Give or take',
    'How far out he could be. If it’s +0.10, give or take 0.15, the true answer could be nothing at all, and he’ll say he can’t tell.'
  ],
  [
    'How sure',
    '“It helped” means it would be very hard for luck to look like that. “Probably” means it leaned that way. “Can’t tell” means what it says.'
  ],
  ['Standing', 'What the rest of football thinks of you. It decides who’ll give you a job, and which players pick up the phone.'],
  ['The board', 'How patient they are. It goes with results against what they asked for, not against what you’d like.'],
  ['The budget', 'What you can spend on fees. Wages come out of a different drawer, and there’s a limit to that one as well.'],
  ['Won it back', 'Tackles and interceptions together: times you got the ball off them.'],
  ['Forward', 'Passes that moved the ball at least a dozen yards nearer their goal.'],
  [
    'Shape with and without the ball',
    'Where they stand when you’ve got it, and where they stand when you haven’t. They don’t have to be the same.'
  ]
];
act.words = () =>
  slip(
    `<div class="from"><b>Nish</b></div><h2 style="margin-top:8px">What it all means</h2><p class="body">I've kept it short. Pat says he understood most of it, and then he asked who xG plays for.</p>${WORDS.map(([w, d]) => `<details class="rev"><summary><span><b>${w}</b></span></summary><p>${d}</p></details>`).join('')}<div class="btns"><button class="btn alt sm" data-a="seek">Ask Sheila something else</button></div>`,
    { cls: 'k-nish' }
  );

// ---------- Pat's list
/* k, who's asking, what, why, where the button goes, what it says, and what counts as having done it */
const LIST = [
  [
    'post',
    'pat',
    'Open the post',
    'It piles up. Anything with writing in blue wants an answer, and most of them have a date on. If you don’t reply, that’s a reply.',
    'trays:all',
    'All the letters',
    ['ans', 'mailt']
  ],
  [
    'side',
    'pat',
    'Look at the team',
    'I’ve picked one. Press a shirt, then press another one, and they swap. If you want to know what I was thinking, there’s a page for it.',
    'toboard',
    'The chalkboard',
    ['put', 'why', 'insist', 'marc', 'fp']
  ],
  [
    'plan',
    'nish',
    'Change one thing in the plan',
    'Just one, so we can see what it did. They play a plan better once they’ve practised it, so don’t change it every week.',
    'toplan',
    'The plan',
    ['dial', 'shape', 'role', 'ask']
  ],
  [
    'week',
    'pat',
    'Say what they’re doing this week',
    'One button if you like it simple. There’s a calendar if you don’t. Running’s good for them and they’ll hate you till Thursday.',
    'week',
    'The week',
    ['wk', 'truse', 'trset', 'trauto', 'trpush']
  ],
  [
    'frank',
    'nish',
    'Send Frank to look at somebody',
    'Until he’s been, all you’ve got is a guess, and it’s his guess.',
    'go2:mkt:frank',
    'Frank',
    ['scout', 'want', 'star']
  ],
  [
    'men',
    'pat',
    'Find out who’s unhappy',
    'There’s always one. Press him and it says why. You can have him in for a chat, but don’t promise him anything you can’t do.',
    'moods:all',
    'Moods',
    ['moods', 'word', 'tell', 'vows']
  ],
  [
    'deals',
    'pat',
    'See whose contract’s running out',
    'They walk off for nothing in the summer and then everybody looks at me.',
    'contracts',
    'Contracts',
    ['contracts', 'rem', 'sign']
  ],
  [
    'reh',
    'nish',
    'Play the match before it happens',
    'The dress rehearsal. I run it a few hundred times and give you a percentage. It isn’t a promise. If it says seventy, we lose or draw three times in ten.',
    'prep',
    'The next match',
    ['reh']
  ],
  [
    'match',
    'pat',
    'Do something during the match',
    'Shout, change somebody, change the plan. Or sit still. Sitting still’s a decision as well, and it’s my favourite.',
    'prep',
    'The next match',
    ['yell', 'onn', 'talkt', 'ldial', 'lsh', 'hpdo']
  ],
  [
    'hind',
    'nish',
    'Ask me if you were right',
    'After the match. I play it again without your bright ideas in it, and we find out if you helped. That’s really why I’m here.',
    'hs',
    'Hindsight',
    ['hindp', 'rep']
  ]
];
const fw = () => S.G?.fw;
const left = () => LIST.filter(x => !fw().done[x[0]]);
/* the note on the desk. One thing at a time, and it takes itself down */
export function note() {
  const f = fw();
  if (!f || f.off || !job()) return '';
  const l = left();
  if (!l.length || S.G.day - f.d > 60) {
    f.off = 1;
    return '';
  }
  return `<button class="patlist paper" data-a="pats"><small>Pat’s list, ${LIST.length - l.length} of ${LIST.length} done</small><b>${esc(l[0][2])}</b></button>`;
}
export const begin = () => {
  S.G.fw = { d: S.G.day, done: {} };
};
act.pats = () => {
  if (!fw() || fw().off) begin();
  const l = left()[0]?.[0];
  slip(
    `<div class="from"><b>Pat Dunmore</b></div><h2 style="margin-top:8px">Things to do before you’re found out</h2><p class="body">${left().length ? 'Any order. Nish has written some of them, you can tell which.' : 'That’s all of it. That’s the whole job. I don’t know why they pay you.'}</p>${LIST.map(
      ([k, w, t, d, a, b]) => {
        const ok = fw().done[k];
        return `<details class="rev ${ok ? 'dun' : ''}"${k === l ? ' open' : ''}><summary><span><b>${ok ? '✓ ' : ''}${esc(t)}</b></span></summary><p><b>${w === 'pat' ? 'Pat' : 'Nish'}:</b> ${d}</p><button class="chip" data-a="${a}">${b}</button></details>`;
      }
    ).join(
      ''
    )}<div class="btns"><button class="btn alt sm" data-a="words">What all the words mean</button><button class="btn alt sm" data-a="seek">Ask Sheila where something is</button><button class="btn alt sm" data-a="patsoff">I’ve done this before. Take it down</button></div>`,
    { cls: 'k-pat' }
  );
};
act.patsoff = () => {
  if (fw()) fw().off = 1;
  act.shut();
  if (!S.live) act.tab('desk');
  Save.save();
};
/* he notices when you've done one, wherever you did it from */
document.addEventListener(
  'click',
  e => {
    const f = fw();
    if (!f || f.off) return;
    const k = e.target.closest?.('[data-a]')?.dataset.a.split(':')[0];
    if (k) for (const x of LIST) if (!f.done[x[0]] && x[6].includes(k)) f.done[x[0]] = 1;
  },
  true
);
/* asked once, on the first morning */
export const offer = first =>
  slip(
    `<div class="from"><b>Pat Dunmore</b></div><h2 style="margin-top:8px">Do you want showing round?</h2><div class="body">${first ? 'I’ve written you a list. Ten things, one at a time, on a bit of paper on your desk. None of them are hard.' : 'You’ve done this before. I’ve written the list anyway. It keeps me out of the corridor.'}\n\nOr you can just start. People do.</div><div class="btns"><button class="btn ${first ? '' : 'alt'}" data-a="patson">Put the list on my desk</button><button class="btn ${first ? 'alt' : ''}" data-a="shut">I know what I’m doing</button></div>`,
    { cls: 'k-pat' }
  );
act.patson = () => {
  begin();
  act.shut();
  act.tab('desk');
  Save.save();
};
