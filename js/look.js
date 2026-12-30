// The match in pictures. Nish draws them; everything on them was counted.
import { S, C, name, last, clamp, sum, POS, Cap, fmt } from './core.js';
import { $, esc, act, slip, seg, plural, bar } from './ui.js';
import { EV, ST } from './match.js';
import { SHAPES } from './squad.js';
import { roleOf, ROLES, plain } from './roles.js';
import { Flat } from './flat.js';
import * as LV from './live.js';
import * as EY from './eye.js';

/* ours is blue and theirs is amber, whatever anybody's wearing, because half the clubs in the world play in red */
const US = '#7cc7ff',
  TH = '#ffb454',
  col = s => (s ? TH : US);
const st = { d: null, tab: 'shots', side: 0, who: '', half: '', ph: '0', one: null, live: null, man: '' };
const mins = q => LV.minute(q[0], q[1]);
/* a pitch, lying down */
const pitch = (inner, half) =>
  `<svg class="pit" viewBox="${half ? '50 -1 57 70' : '-1 -1 107 70'}" role="img" aria-label="The pitch"><g fill="none" stroke="#3d5a50" stroke-width=".45"><rect x="0" y="0" width="105" height="68"/><path d="M52.5 0v68M0 13.840h16.500v40.320H0M105 13.840H88.500v40.320H105M0 24.840h5.500v18.320H0M105 24.840h-5.500v18.320h5.500"/><circle cx="52.5" cy="34" r="9.150"/></g>${inner}</svg>`;
const nm = i => last(i);
const filt = d =>
  d.sh.filter(q => (st.side === 2 || q[2] === st.side) && (!st.who || q[3] === +st.who) && (!st.half || q[1] === +st.half));
const chips = (k, l, on) =>
  `<div class="chips">${l.map(([v, n]) => `<button class="chip" data-a="eyf:${k}:${v}" aria-pressed="${String(on) === String(v)}">${esc(n)}</button>`).join('')}</div>`;
const them = d => C(d.o).s;
const TAB = {
  /* ---- shots */
  shots: d => {
    const l = filt(d),
      men = [...new Set(d.sh.filter(q => st.side === 2 || q[2] === st.side).map(q => q[3]))],
      g = l.filter(q => q[7] === 'g').length,
      hs = [...new Set(d.sh.map(q => q[1]))];
    const dot = q => {
      const r = 0.9 + Math.sqrt(q[6]) * 0.32,
        n = d.sh.indexOf(q),
        c = col(q[2]),
        f = { g: c, s: c + '66', b: 'none', w: 'none', p: 'none' }[q[7]];
      return `<g data-a="eysh:${n}" class="sh${st.one === n ? ' on' : ''}" tabindex="0" role="button" aria-label="${mins(q)} minutes, ${esc(nm(q[3]))}, ${EY.HOW[q[7]]}"><circle cx="${q[4]}" cy="${q[5]}" r="3.200" fill="transparent"/><circle cx="${q[4]}" cy="${q[5]}" r="${r}" fill="${f}" stroke="${c}" stroke-width=".5" ${q[7] === 'b' ? 'stroke-dasharray=".9 .7"' : ''}/>${q[7] === 'g' ? `<circle cx="${q[4]}" cy="${q[5]}" r="${r + 1}" fill="none" stroke="#fff" stroke-width=".4"/>` : ''}</g>`;
    };
    const q = d.sh[st.one];
    return `${chips(
      'side',
      [
        [0, 'Us'],
        [1, them(d)],
        [2, 'Both']
      ],
      st.side
    )}${chips('half', [['', 'All of it'], ...hs.map(h => [h, ['', 'First half', 'Second half', 'Extra time', 'More of it'][h]])], st.half)}${men.length > 1 ? `<label class="who"><span>Who</span><select data-c="who" aria-label="Who">${[['', 'Everybody'], ...men.map(i => [i, name(i)])].map(([v, n]) => `<option value="${v}" ${String(st.who) === String(v) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>` : ''}${pitch(l.map(dot).join(''), 1)}<p class="key"><span><i style="background:${US};border-color:#fff"></i>Goal</span><span><i style="background:${US}66;border-color:${US}"></i>Saved</span><span><i style="border-color:${US}"></i>Missed</span><span><i style="border-color:${US};border-style:dashed"></i>Blocked</span><span>Bigger is a better chance</span></p>${
      q && l.includes(q)
        ? `<div class="call"><div><b>${mins(q)}' ${esc(name(q[3]))}</b><b>${EY.HOW[q[7]]}</b></div><p>${EY.KIND[q[8]]}, ${Math.round(Math.hypot(105 - q[4], 34 - q[5]) * 1.094)} yards out. Worth ${(q[6] / 100).toFixed(2)} of a goal: ${q[6] > 45 ? 'you’d expect him to score' : q[6] > 25 ? 'a very good chance' : q[6] > 11 ? 'a fair chance' : q[6] > 5 ? 'half a chance' : 'hopeful'}.${q[9] >= 0 ? ` ${esc(nm(q[9]))} made it.` : ''}</p>${st.live && film(q) ? `<button class="chip" data-a="eyrun:${st.one}">Watch it again</button>` : ''}</div>`
        : `<p class="soft">${plural(l.length, 'shot')}, worth ${EY.tenths(sum(l.map(q => q[6])))} goals. ${g ? `${Cap(plural(g, 'went in', 'went in'))}.` : 'None went in.'} Tap one.</p>`
    }`;
  },
  /* ---- the night, as it went */
  time: d => {
    const T = q => clamp(q[0], [0, 0, 2700, 5400, 6300][q[1]], 1e9),
      end = Math.max(5400, d.t),
      top = Math.max(1, Math.ceil(Math.max(...[0, 1].map(s => sum(d.sh.filter(q => q[2] === s).map(q => q[6])) / 100)) * 2) / 2),
      X = t => 7 + (t / end) * 96,
      Y = v => 50 - (v / top) * 44;
    const line = s => {
      let v = 0,
        p = `M${X(0)} ${Y(0)}`;
      for (const q of d.sh.filter(q => q[2] === s)) {
        p += `H${X(T(q)).toFixed(2)}`;
        v += q[6] / 100;
        p += `V${Y(v).toFixed(2)}`;
      }
      return `<path d="${p}H${X(end)}" fill="none" stroke="${col(s)}" stroke-width=".9" stroke-linejoin="round"/><text x="${X(end) - 0.5}" y="${Y(v) - 1.4}" text-anchor="end" fill="${col(s)}">${EY.tenths(v * 100)}</text>`;
    };
    const run = (s, q) => sum(d.sh.filter(z => z[2] === s && T(z) <= T(q)).map(z => z[6])) / 100;
    const ico = { sub: '⇄', plan: '✎', shout: '!', talk: '“', red: '■', inj: '+', osub: '⇄' },
      ev = d.ev,
      mineEv = ev.filter(e => ['sub', 'plan', 'shout', 'talk', 'red', 'inj'].includes(e[2]));
    return `<svg class="pit xg" viewBox="0 0 106 62" role="img" aria-label="Chances over time"><g stroke="#24394a" stroke-width=".3">${[0, 0.5, 1].map(f => `<path d="M7 ${Y(top * f)}H103"/>`).join('')}<path d="M${X(2700)} 6V50" stroke-dasharray="1 1"/></g><g fill="#7f95a5" font-size="3">${[0, 0.5, 1].map(f => `<text x="5.500" y="${Y(top * f) + 1}" text-anchor="end">${(top * f).toFixed(1)}</text>`).join('')}${[15, 30, 45, 60, 75, 90].map(m => `<text x="${X(m * 60)}" y="55" text-anchor="middle">${m}'</text>`).join('')}</g><g font-size="3.400" font-weight="700">${line(1)}${line(0)}</g>${d.sh
      .filter(q => q[7] === 'g')
      .map(q => `<circle cx="${X(T(q))}" cy="${Y(run(q[2], q))}" r="1.500" fill="${col(q[2])}" stroke="#fff" stroke-width=".5"/>`)
      .join(
        ''
      )}${ev.map(e => `<text x="${X(T(e))}" y="60.500" text-anchor="middle" font-size="3.800" fill="${e[2] === 'red' ? '#ff6b5e' : e[3] ? TH : US}">${ico[e[2]] || '•'}</text>`).join('')}</svg><p class="key"><span><b style="color:${US}">Us</b></span><span><b style="color:${TH}">${esc(them(d))}</b></span><span>● goal</span><span>⇄ change</span><span>✎ plan</span><span>! shout</span><span>■ red</span><span>+ hurt</span></p><h3 class="sub">Before and after</h3><p class="soft">Chances in the quarter of an hour each side of what you did. It’s what happened next. That isn’t the same as why.</p>${
      mineEv
        .map(e => {
          const a = EY.around(d, e);
          return `<div class="call"><div><b>${mins(e)}' ${esc(e[2] === 'red' ? `${e[4]} sent off` : e[2] === 'inj' ? `${e[4]} hurt` : e[4])}</b></div><p>Us ${EY.tenths(a.b[0] * 100)} before, ${EY.tenths(a.a[0] * 100)} after. ${esc(them(d))} ${EY.tenths(a.b[1] * 100)}, then ${EY.tenths(a.a[1] * 100)}.</p></div>`;
        })
        .join('') || '<p class="soft">You didn’t touch anything.</p>'
    }`;
  },
  /* ---- who stood where */
  heat: d => {
    const s = st.side === 1 ? 1 : 0,
      ph = +st.ph,
      men = Object.entries(d.men).filter(([, m]) => m.s === s && m.h),
      i = st.man && d.men[st.man]?.s === s ? st.man : '',
      m = i ? d.men[i] : null,
      two = (a, b) => EY.open(a).map((x, k) => x + EY.open(b)[k]);
    let g = m
      ? s
        ? EY.open(m.h)
        : EY.open(m.h[ph])
      : st.half
        ? EY.open(d.tm[s][ph][+st.half > 1 ? 1 : 0])
        : two(...d.tm[s][ph]);
    const mx = Math.max(...g, 0.01),
      cw = 105 / EY.GX,
      ch = 68 / EY.GY;
    const map = g
      .map((v, k) => {
        const x = Math.floor(k / EY.GY),
          y = k % EY.GY,
          o = Math.pow(v / mx, 1.25);
        return o > 0.03
          ? `<rect x="${x * cw}" y="${y * ch}" width="${cw + 0.1}" height="${ch + 0.1}" fill="${col(s)}" opacity="${(o * 0.62).toFixed(2)}"/>`
          : '';
      })
      .join('');
    const pos = men
      .filter(([k, q]) => (m ? k === i : q.m > 30))
      .map(([k, q]) => {
        const h1 = q.a[ph],
          h2 = q.a[ph + 2],
          a = st.half === '1' ? h1 : +st.half > 1 ? h2 : h1 && h2 ? [(h1[0] + h2[0]) / 2, (h1[1] + h2[1]) / 2] : h1 || h2;
        return a
          ? `<g data-a="eyman:${k}" class="sh"><circle cx="${a[0]}" cy="${a[1]}" r="2.600" fill="#0f1c26" stroke="${col(s)}" stroke-width=".6"/><text x="${a[0]}" y="${a[1] + 5.4}" text-anchor="middle" font-size="2.900" fill="#e9f1f6">${esc(nm(+k))}</text></g>`
          : '';
      })
      .join('');
    return `${chips(
      'side',
      [
        [0, 'Us'],
        [1, them(d)]
      ],
      s
    )}${
      m && s
        ? ''
        : chips(
            'ph',
            [
              [0, 'With the ball'],
              [1, 'Without it']
            ],
            ph
          )
    }${
      m
        ? ''
        : chips(
            'half',
            [
              ['', 'All of it'],
              [1, 'First half'],
              [2, 'After it']
            ],
            st.half
          )
    }${pitch(map + pos)}<p class="soft">${m ? `${esc(name(+i))}. ` : ''}Going this way →. ${m ? '' : 'Tap a man to see where he went.'}</p>${m ? `<button class="chip" data-a="eyman:">Everybody again</button>` : ''}`;
  },
  /* ---- who passed to whom */
  pass: d => {
    const s = st.side === 1 ? 1 : 0,
      men = Object.entries(d.men).filter(([, m]) => m.s === s),
      at = k => {
        const a = d.men[k]?.a;
        return a ? a[0] || a[2] : null;
      },
      l = d.pas.filter(p => d.men[p[0]]?.s === s && at(p[0]) && at(p[1])),
      pr = {};
    for (const [a, b, n] of l) {
      const k = a < b ? a + '-' + b : b + '-' + a;
      pr[k] = (pr[k] || 0) + n;
    }
    const e = Object.entries(pr)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 16),
      mx = e[0]?.[1] || 1,
      lines = e
        .map(([k, n]) => {
          const [a, b] = k.split('-').map(at);
          return `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${col(s)}" stroke-width="${(0.3 + (n / mx) * 1.7).toFixed(2)}" opacity="${(0.25 + (n / mx) * 0.6).toFixed(2)}"/>`;
        })
        .join(''),
      dots = men
        .filter(([, m]) => m.m > 30 && m.a)
        .map(([k, m]) => {
          const a = at(k);
          return a
            ? `<circle cx="${a[0]}" cy="${a[1]}" r="${(1.3 + Math.sqrt(m.n[3]) * 0.26).toFixed(1)}" fill="#0f1c26" stroke="${col(s)}" stroke-width=".6"/><text x="${a[0]}" y="${a[1] + 5.6}" text-anchor="middle" font-size="2.900" fill="#e9f1f6">${esc(nm(+k))}</text>`
            : '';
        })
        .join(''),
      t = d.st,
      dir = [t.left[s], t.mid[s], t.right[s]],
      dt = sum(dir) || 1;
    return `${chips(
      'side',
      [
        [0, 'Us'],
        [1, them(d)]
      ],
      s
    )}${pitch(lines + dots)}<p class="soft">Thicker means more often. ${e[0] ? `${esc(nm(+e[0][0].split('-')[0]))} and ${esc(nm(+e[0][0].split('-')[1]))} found each other ${e[0][1]} times.` : ''}</p><div class="tw"><table class="tb"><thead><tr><th></th><th>Passes</th><th>Forward</th><th>Got it</th><th>Made</th><th>Beat</th><th>Won</th></tr></thead><tbody>${men
      .filter(([, m]) => m.m > 0)
      .sort((a, b) => b[1].n[0] - a[1].n[0])
      .map(
        ([k, m]) =>
          `<tr><td>${esc(nm(+k))}</td><td>${m.n[1]}/${m.n[0]}</td><td>${m.n[2]}</td><td>${m.n[3]}</td><td>${m.n[5]}</td><td>${m.n[6]}</td><td>${m.n[8] + m.n[9]}</td></tr>`
      )
      .join(
        ''
      )}</tbody></table></div><p class="soft">Forward: passes that took it at least twelve metres on. Got it: passes that reached him. Made: chances. Beat: men he went past. Won: tackles and passes he cut out.</p><h3 class="sub">Which way it went</h3><div class="ways">${['Left', 'Middle', 'Right'].map((n, k) => `<div><b>${Math.round((dir[k] / dt) * 100)}%</b><span>${n}</span></div>`).join('')}</div><p class="soft">Crosses that found somebody: ${t.cross[s]}. Balls in behind: ${t.thru[s]}. Caught offside: ${t.off[s]}. Won back in their half: ${t.high[s]}.</p>`;
  },
  /* ---- did they do as you said, and did it do anything */
  said: d =>
    `${d.say.length ? d.say.map(([, ok, t]) => `<p class="call"><b style="color:${ok > 0 ? '#7fe0a6' : ok < 0 ? '#ff9f94' : '#dce8f1'}">${ok > 0 ? 'Yes. ' : ok < 0 ? 'No. ' : 'Hm. '}</b>${esc(t)}</p>`).join('') : '<p class="soft">You didn’t ask for anything in particular, and nothing in particular happened.</p>'}<p class="soft">Counted, all of it. Whether it won or lost you anything is what the other page is for.</p>`
};
const TABS = [
  ['shots', 'Shots'],
  ['time', 'The story'],
  ['heat', 'Where'],
  ['pass', 'Passing'],
  ['said', 'Did it work?']
];
export function show() {
  const d = st.d;
  if (!d) return;
  slip(
    `<div class="lap hsb eye"><h3 style="font-size:23px">${esc(EY.title(d))}</h3><div class="chips run tabs_" role="group">${TABS.map(([k, n]) => `<button class="chip" data-a="eyt:${k}" aria-pressed="${st.tab === k}">${n}</button>`).join('')}</div><div id="eyb">${TAB[st.tab](d)}</div>${st.back ? `<div class="btns"><button class="btn alt sm" data-a="${st.back}">Back</button></div>` : ''}</div>`,
    { cls: 'dark', done: st.done }
  );
  wire();
}
const wire = () => {
  const s = $('#eyb select');
  if (s)
    s.onchange = () => {
      st.who = s.value;
      st.one = null;
      again();
    };
};
const again = () => {
  const b = $('#eyb');
  if (!b) return show();
  b.innerHTML = TAB[st.tab](st.d);
  wire();
};
/* live: the film's still in the machine */
export function open(d, o = {}) {
  Object.assign(st, {
    d,
    side: 0,
    who: '',
    half: '',
    ph: '0',
    one: null,
    man: '',
    live: o.live || null,
    done: o.done || null,
    back: o.back || ''
  });
  if (o.tab) st.tab = o.tab;
  show();
}
act.eyt = k => {
  st.tab = k;
  st.one = null;
  for (const e of document.querySelectorAll('.tabs_ .chip')) e.setAttribute('aria-pressed', e.dataset.a === 'eyt:' + k);
  again();
  $('.slip .in').scrollTop = 0;
};
act.eyf = (k, v) => {
  st[k] = typeof v === 'string' ? (k === 'side' ? +v : v) : '';
  if (k === 'side') st.who = st.man = '';
  st.one = null;
  again();
};
act.eysh = n => {
  st.one = +n;
  again();
};
act.eyman = i => {
  st.man = typeof i === 'string' ? i : '';
  again();
};
act.eyes = n => {
  const l = EY.list();
  if (typeof n === 'string' && l[+n]) return open(l[+n], { back: 'eyes' });
  slip(
    `<div class="lap hsb eye"><h3 style="font-size:23px">Matches in pictures</h3><p class="soft">He keeps the last six. Then he needs the space.</p>${l.map((d, k) => `<button class="sumr" style="width:100%;text-align:left" data-a="eyes:${k}"><span>${esc(EY.title(d))}<br><small class="soft">${fmt(d.d)}. ${d.sh.filter(q => !q[2]).length} shots to ${d.sh.filter(q => q[2]).length}</small></span><b>${(sum(d.sh.filter(q => !q[2]).map(q => q[6])) / 100).toFixed(1)}–${(sum(d.sh.filter(q => q[2]).map(q => q[6])) / 100).toFixed(1)}</b></button>`).join('') || '<p class="empty">None yet. Play one.</p>'}<div class="btns"><button class="btn alt sm" data-a="hs">Back to the book</button></div></div>`,
    { cls: 'dark' }
  );
};
/* the bit of film that goes with a shot, if the match is still in the machine */
const film = q => {
  const F = st.live?.v?.M.fr;
  if (!F) return null;
  const want = { g: EV.GOAL, s: EV.SAVE, w: EV.WIDE, p: EV.POST, b: EV.BLOCK }[q[7]];
  let to = -1,
    h = 1,
    p = -1;
  F.forEach((f, k) => {
    if (f.t < p - 20) h++;
    p = f.t;
    if (h === q[1] && f.e === want && Math.abs(f.t - q[0]) < 4 && to < 0) to = k;
  });
  if (to < 1) return null;
  let a = to;
  while (a > 0 && to - a < 7 && F[a].t > F[to].t - 26 && F[a - 1].t <= F[a].t) a--;
  return [F, a, to];
};
let reel = null;
export async function roll(F, a, b, live, title, back) {
  reel?.dispose();
  slip(
    `<div class="lap hsb eye"><h3 style="font-size:22px">${esc(title)}</h3><p class="soft">This happened. It’s from the camera on the roof.</p><canvas id="reel" style="width:100%;aspect-ratio:105/70;display:block;margin:10px 0"></canvas><div class="btns two"><button class="btn alt sm" data-a="eyagain">Again</button><button class="btn alt sm" data-a="${back}">Back</button></div></div>`,
    { cls: 'dark', done: live.done || null }
  );
  const c = $('#reel'),
    f = (reel = new Flat(c, { kits: live.kits, me: live.me }));
  roll.again = () => f.play(F, a, b, { speed: 1.25 });
  f.drift(F[a]);
  await roll.again();
}
act.eyagain = () => {
  reel?.skip();
  setTimeout(() => roll.again?.(), 60);
};
act.eyback = () => show();
act.eyrun = n => {
  const q = st.d.sh[+n],
    f = film(q);
  if (f) roll(f[0], f[1], f[2], st.live, `${mins(q)}' ${name(q[3])}`, 'eyback');
};

// ---------- while it's going on
let nt = 'st';
/* lv: what the match page knows. Nothing here's worked out again: it's read off the engine */
export function numbers(lv, rows, done) {
  const { v, me } = lv,
    M = v.M,
    sl = SHAPES[v.T[me].sh].s,
    foe = SHAPES[v.T[1 - me].sh].n,
    was = SHAPES[v.foe?.t?.sh ?? v.T[1 - me].sh].n;
  const P = {
    st: () => rows(),
    men: () =>
      `<p class="soft">Marks so far, and what’s left in their legs.</p>${v.xi[me]
        .map((i, j) => {
          const p = me * 11 + j;
          if (i < 0 || !M.on[p])
            return i >= 0
              ? `<div class="row" style="grid-template-columns:34px 1fr auto"><span class="pos">${POS[sl[j].p]}</span><b>${esc(last(i))}</b><span class="bad">Off</span></div>`
              : '';
          const [r, a] = LV.rate(i);
          return `<div class="row" style="grid-template-columns:34px 1fr 70px 38px"><span class="pos">${POS[sl[j].p]}</span><span><b>${esc(name(i))}</b><small>${[v.cards[i] === 'y' ? 'Booked' : '', M.fitk[p] < 1 ? 'Hurt' : '', a[ST.goal] ? plural(a[ST.goal], 'goal') : '', a[ST.shot] ? plural(a[ST.shot], 'shot') : '', a[ST.key] >= 1 ? plural(Math.round(a[ST.key]), 'chance') + ' made' : ''].filter(Boolean).join(', ') || `${a[ST.ok]} of ${a[ST.pass]} passes`}</small></span><span>${bar(M.fit[p], 60, 74)}<small style="margin-top:2px">legs ${Math.round(M.fit[p])}</small></span><b class="r num">${r.toFixed(1)}</b></div>`;
        })
        .join('')}`,
    plan: () => {
      const t = v.T[me],
        l = [...LV.differs({ sh: t.sh, out: t.out, sp: t.sp, dr: t.dr }, t), ...LV.told({ ...t, ins: {} }, t, v.xi[me], t.sh)],
        sh = M.ex && v.shout,
        left = sh ? Math.max(0, Math.ceil((M.ex.t - M.t) / 60)) : 0,
        jobs = sl.map((s, k) => [k, roleOf(t, k, s.p)]).filter(([k, r]) => k && r !== plain(sl[k].p) && v.xi[me][k] >= 0);
      return `<h3 class="sub">Us</h3><p>${SHAPES[t.sh].n}.</p>${l.length ? `<ul class="why">${[...new Set(l)].map(x => `<li>${esc(Cap(x))}</li>`).join('')}</ul>` : '<p class="soft">Nothing out of the ordinary.</p>'}${jobs.length ? `<p>${jobs.map(([k, r]) => `${esc(last(v.xi[me][k]))}: ${esc(ROLES[r].n.toLowerCase())}`).join('. ')}.</p>` : ''}${sh ? `<p><b>${esc(LV.SHOUTS.find(s => s.k === sh.k)?.l || 'What you shouted')}</b> has about ${plural(left, 'minute')} left in it.</p>` : '<p class="soft">You’re not shouting anything.</p>'}<h3 class="sub">${esc(C(v.m[me ? 1 : 2]).s)}</h3><p>${foe}.${was !== foe ? ` They started in a ${was}.` : ''}</p>${v.foe?.did?.length ? `<ul class="why">${v.foe.did.map(x => `<li>${esc(Cap(x.t))}</li>`).join('')}</ul>` : ''}`;
    }
  };
  slip(
    `<h2>The numbers</h2>${seg(
      'nums',
      [
        ['st', 'The match'],
        ['men', 'The men'],
        ['plan', 'The plan']
      ],
      nt
    )}<div style="margin-top:10px">${P[nt]()}</div><div class="btns"><button class="btn alt" data-a="livepics">The pictures</button><button class="btn" data-a="shut">Back to the match</button></div>`,
    { done }
  );
}
export const tabTo = k => (nt = k);
