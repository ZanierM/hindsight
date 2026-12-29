// The planning wall in the transfer office: what's missing, side by side, and what became of the last lot.
import { S, C, POS, PNAME, name, last, money, age, fmtY } from './core.js';
import { esc, act, slip, plural, posS, toast } from './ui.js';
import * as ND from './needs.js';

const WHO = { pat: 'Pat', frank: 'Frank', nish: 'Nish' };
const sev = w => (w > 4 ? ['Now', 'hot'] : w > 2.2 ? ['Soon', ''] : w > 1 ? ['Watch it', 'off'] : ['Fine', 'ok']);
export function wall() {
  const l = ND.look(),
    w = ND.wages(),
    rv = ND.reviews();
  return `<p style="margin-bottom:8px">${l.filter(x => x.w > 2.2).length ? `${plural(l.filter(x => x.w > 2.2).length, 'position')} to think about.` : 'Nothing’s on fire.'} Tap one and they’ll each tell you what they’d do.</p>${l
    .map(x => {
      const [t, c] = sev(x.w);
      return `<button class="row need" data-a="need:${x.p}"><span class="pos">${POS[x.p]}</span><span><b>${esc(x.is[0]?.t || PNAME[POS[x.p]])}</b><small>${
        x.is.length > 1
          ? esc(
              x.is
                .slice(1, 3)
                .map(i => i.t)
                .join('. ')
            ) + '. '
          : ''
      }${
        x.l.length
          ? esc(
              x.l
                .slice(0, 3)
                .map(q => `${last(q[0])} ${Math.round(q[1])}`)
                .join(', ')
            )
          : ''
      }</small></span><span class="tg ${c}">${t}</span></button>`;
    })
    .join(
      ''
    )}<h3 class="sub">The wage bill</h3><p>${money(w.all)} a week, and the board stop at ${money(w.cap)}.${w.tight ? ' <b class="bad">There isn’t room for anybody who’s any good.</b>' : ''}</p>${
    w.over.length
      ? `<p class="soft">Paid more than they’re worth: ${w.over
          .slice(0, 3)
          .map(([i, r]) => `${esc(last(i))} (${money(S.G.P.wage[i])})`)
          .join(', ')}.</p>`
      : ''
  }${rv.length ? `<h3 class="sub">The ones you bought</h3><button class="btn alt sm" data-a="revs">How they turned out</button>` : ''}`;
}
act.need = p => {
  const x = ND.look().find(x => x.p === +p);
  if (!x) return;
  const a = ND.answers(x);
  const ids = [...new Set([x.l[0]?.[0], ...a.map(q => q.i)].filter(i => i != null))].slice(0, 3);
  slip(
    `<h2>${PNAME[POS[x.p]]}</h2>${x.is.length ? `<ul class="why">${x.is.map(i => `<li class="${i.w > 2.2 ? 'dn' : ''}">${esc(i.t)}</li>`).join('')}</ul>` : '<p class="body">Nothing wrong here.</p>'}${x.kid != null ? `<p style="margin-top:8px">Coming through: <button class="nm" data-a="man:${x.kid}">${esc(name(x.kid))}, ${Math.floor(age(x.kid))}</button></p>` : ''}<h3 class="sub">What they'd do</h3>${a.map(q => `<div class="whyr"><p><b>${WHO[q.who]}</b></p><p>${esc(q.t)}</p>${q.go ? `<div class="chips"><button class="chip" data-a="${q.go}">${esc(q.l)}</button></div>` : ''}</div>`).join('')}<div class="btns">${ids.length > 1 ? `<button class="btn" data-a="cmp:${ids.join('.')}">Put them side by side</button>` : ''}<button class="btn alt sm" data-a="want:${x.p}">Send Frank after a ${PNAME[POS[x.p]].toLowerCase()}</button></div>`
  );
};
/* up to three of them. Whoever you add last pushes out the first */
let pile = [];
act.cmp = l => {
  pile = l.split('.').map(Number);
  show();
};
act.cmpadd = i => {
  i = +i;
  pile = [...pile.filter(j => j !== i && !(S.G.P.flag[j] & 1)), i].slice(-3);
  if (pile.length < 2) return toast(`${last(i)} is on the table. Pick somebody to put next to him.`);
  show();
};
act.cmpoff = i => {
  pile = pile.filter(j => j !== +i);
  pile.length ? show() : act.shut();
};
const show = () => {
  const best = f => {
    const v = pile.map(f),
      m = Math.max(...v);
    return v.filter(x => x === m).length === 1 ? v.indexOf(m) : -1;
  };
  slip(
    `<h2>Side by side</h2><div class="cmp" style="--n:${pile.length}"><div class="cmh">${pile.map(i => `<div><button data-a="man:${i}"><b>${esc(name(i))}</b><small>${posS(i)}, ${S.G.P.club[i] < 0 ? 'no club' : esc(C(S.G.P.club[i]).s)}</small></button></div>`).join('')}</div>${ND.ROWS.map(
      ([l, f, v]) => {
        const b = v && pile.length > 1 ? best(v) : -1;
        return `<p class="cml">${l}</p><div class="cmr">${pile.map((i, k) => `<span class="${k === b ? 'best' : ''}">${esc(f(i))}</span>`).join('')}</div>`;
      }
    ).join(
      ''
    )}</div><p class="soft" style="margin-top:10px;font-size:14px">Bold is the best of them on that line. Levels for people who aren’t yours are Frank’s guess. What you’d get back is a guess too, and it assumes he stays as good as he is.</p><div class="chips" style="margin-top:8px">${pile.length > 1 ? pile.map(i => `<button class="chip" data-a="cmpoff:${i}">Take ${esc(last(i))} away</button>`).join('') : ''}</div>`
  );
};
act.revs = () => {
  const l = ND.reviews();
  slip(
    `<div class="from"><b>Nish</b></div><h2 style="margin-top:8px">How they turned out</h2><p class="body">I wrote down what each of them was for on the day you signed him. This is against that, and not against what we’ve all decided since.</p>${l.map(r => `<details class="rev"><summary><span><b>${esc(r.x.n)}</b><small>${fmtY(r.x.d)}, ${r.x.f ? money(r.x.f) : 'free'}</small></span><span class="tg ${r.ok > 0 ? 'ok' : r.ok < 0 ? 'hot' : 'off'}">${ND.verdict(r)}</span></summary><p>${ND.words(r).map(esc).join(' ')}</p><button class="chip" data-a="man:${r.x.i}">Look at him</button></details>`).join('') || '<p class="empty">You haven’t bought anybody long enough ago to be embarrassed about.</p>'}`,
    { cls: 'k-nish' }
  );
};
