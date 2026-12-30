// The page in the diary for today. Sheila writes it. It's short, because she's got other things to do, and everything on it opens.
import { S, C, F, name, last, dow, isMe, money, yrsLeft, sum, LDAY, Cap } from './core.js';
import { HURT } from './squad.js';
import * as Z from './season.js';
import * as W from './life.js';
import * as RM from './room.js';
import * as RV from './rivals.js';
import * as VW from './vows.js';
import * as TR from './trays.js';
import * as DL from './deal.js';
import * as BR from './board.js';
import * as CA from './career.js';
import * as PA from './pat.js';
import * as DR from './drill.js';
import * as RC from './records.js';
import * as G_ from './game.js';
import * as OF from './office.js';
import * as H from './hind.js';

const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
  num = n => NUM[n] || String(n),
  and = l => (l.length < 2 ? l[0] || '' : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`),
  in_ = n =>
    n <= 0 ? 'today' : n === 1 ? 'tomorrow' : n < 7 ? `on ${LDAY[dow(S.G.day + n)]}` : `in ${n < 12 ? num(n) : n} days`;
let memo = { k: '', l: [] };
/* w is how much it matters today. t is what it is, s is the rest of it, go is where it takes you */
export function items() {
  const G = S.G,
    P = G.P,
    key = [
      G.cid,
      G.day,
      G.hour,
      G.mid,
      G.inbox.filter(TR.wants).length,
      G.xi?.join(),
      G.offers?.length,
      JSON.stringify(G.vow || {}).length,
      G.pat,
      G.reh?.w,
      G.sq[G.me]?.reduce((a, i) => a + P.mor[i], 0)
    ].join('|');
  if (memo.k === key) return memo.l;
  const l = [],
    add = (w, t, s, go, k) => l.push({ w, t, s, go, k });
  if (G.me < 0) return l;
  const me = G.sq[G.me],
    lv = W.levelOf(G.me),
    big = i => P.ab[i] / 10 > lv - 3,
    f = Z.nextFor(G.me);
  /* on the desk */
  for (const m of G.inbox.filter(m => TR.wants(m) && !m.arc)) {
    const by = G_.dueBy(m),
      n = by == null ? null : by - G.day;
    if (n != null && n <= 2) add(9.5 - n, Cap(m.t), `Wants an answer ${in_(n)}.`, `mail:${m.id}`, 'mail');
    else if (m.big || m.bid != null) add(6.4, Cap(m.t), `${Cap(G_.who(m.from))} is waiting.`, `mail:${m.id}`, 'mail');
  }
  const small = G.inbox.filter(m => TR.wants(m) && !m.arc && !m.big && m.bid == null && (G_.dueBy(m) ?? 99) - G.day > 2).length;
  if (small)
    add(
      2.4,
      `${Cap(num(small))} ${small > 1 ? 'letters want' : 'letter wants'} an answer`,
      'None of it’s urgent.',
      'trays:ask',
      'mail'
    );
  /* the next match */
  if (f) {
    const n = f.m[0] - G.day,
      o = isMe(f.m[1]) ? f.m[2] : f.m[1],
      fr = f.id === 'FRI';
    const who = `${C(o).s} ${isMe(f.m[1]) ? 'at home' : 'away'} ${in_(n)}`;
    if (n <= 7)
      add(
        n <= 1 ? 8 : fr ? 2.2 : 4.2,
        Cap(who),
        fr
          ? 'A friendly. Nobody get hurt.'
          : `${RV.derby(G.me, o) ? 'The derby. ' : ''}${G.reh?.id === f.id && G.reh.k === f.k && G.reh.w != null ? `Nish ${G.reh.key && G.reh.key !== H.sheet() ? 'said' : 'says'} ${Math.round(G.reh.w * 100)}% we win${G.reh.key && G.reh.key !== H.sheet() ? ', before you changed the team' : ''}.` : 'Nish hasn’t played it yet.'}`,
        'prep',
        'match'
      );
    const xi = G.xi.filter(i => i >= 0),
      dead = xi.filter(i => P.fit[i] < 74),
      gone = xi.filter(i => P.inj[i] > f.m[0] || P.ban[i]);
    if (gone.length)
      add(
        8.6,
        `${and(gone.slice(0, 3).map(last))} can't play`,
        'And you’ve picked him.'.replace('him', gone.length > 1 ? 'them' : 'him'),
        'tab:team',
        'team'
      );
    if (n <= 4 && dead.length > 1 && !fr)
      add(
        n <= 1 ? 6.8 : 5.2,
        `${Cap(num(dead.length))} of the team are tired`,
        `${and(dead.slice(0, 3).map(last))}${dead.length > 3 ? ' and others' : ''}.`,
        'why',
        'team'
      );
    const y = xi.filter(i => P.yel[i] % 5 === 4 && big(i));
    if (y.length && n <= 4 && G.cp[f.id].t === 'L')
      add(
        3.6,
        `${and(y.slice(0, 3).map(last))} ${y.length > 1 ? 'are' : 'is'} one booking from a ban`,
        'Five and he sits one out.',
        `man:${y[0]}`,
        'team'
      );
    if (n <= 3 && !fr) {
      const w = PA.before(f)[0];
      if (w) add(4.4, 'Pat’s worried', w.t, 'toboard', 'team');
    }
  }
  /* what you've said you'd do */
  for (const v of VW.list())
    if (v.risk)
      add(
        v.v.by - G.day < 5 ? 8.2 : 6.6,
        `You promised ${last(v.i)} ${VW.SAID[v.k](v.v).replace(/^that he/, 'he')}`,
        `${v.t} Runs out ${in_(v.v.by - G.day)}.`,
        'vows',
        'vow'
      );
  /* the window */
  if (W.windowOpen()) {
    let n = 0;
    while (n < 60 && W.windowOpen(G.day + n + 1)) n++;
    if (n < 11)
      add(
        n < 3 ? 7.6 : 4.8,
        `The window shuts ${in_(n)}`,
        `You've got ${money(Math.max(0, C(G.me).bud))} left.`,
        'tab:mkt',
        'deal'
      );
  }
  for (const o of G.offers || [])
    if (o.st === 1 || o.st === 2)
      add(
        7.2,
        `${C(P.club[o.i])?.s || last(o.i)} have answered about ${last(o.i)}`,
        o.st === 2 ? 'They’ve said yes. Talk to him before somebody else does.' : 'They want a bit more.',
        `deal:${o.i}`,
        'deal'
      );
  /* the men */
  const sad = me.filter(i => P.par[i] < 0 && big(i) && (P.mor[i] < 30 || P.flag[i] & F.WANTS)).sort((a, b) => P.ab[b] - P.ab[a]);
  for (const i of sad.slice(0, 2))
    add(5.6, `${last(i)} isn’t happy`, `${RM.why(i).find(w => w.v < 0)?.t || 'He won’t say why'}.`, `man:${i}`, 'men');
  if (sad.length > 2) add(5, `${Cap(num(sad.length))} of them aren’t happy`, 'I’ve made a list.', 'moods', 'men');
  const up = G_.own()
    .filter(i => yrsLeft(i) < 0.6 && big(i))
    .sort((a, b) => P.ab[b] - P.ab[a]);
  if (up.length)
    add(
      yrsLeft(up[0]) < 0.25 ? 6.2 : 4,
      `${up.length > 1 ? `${Cap(num(up.length))} contracts run` : `${last(up[0])}'s contract runs`} out in June`,
      up.length > 1
        ? `${and(up.slice(0, 3).map(last))}${up.length > 3 ? ' and others' : ''}.`
        : 'Anybody can talk to him from January.',
      'contracts',
      'men'
    );
  const back = me.filter(i => P.inj[i] > G.day && P.inj[i] - G.day < 6 && big(i));
  if (back.length)
    add(
      3,
      `${and(back.slice(0, 2).map(last))} ${back.length > 1 ? 'are' : 'is'} back ${in_(P.inj[back[0]] - G.day)}`,
      'Anneke says to go easy.',
      `man:${back[0]}`,
      'med'
    );
  const chat = OF.meets().filter(k => k !== 'row' || RM.support() < 44);
  if (chat.length && OF.canMeet())
    add(
      { new: 5.8, final: 6, run: 5.4, drop: 5 }[chat[0]] ?? 3.2,
      'You could get everybody together',
      `${OF.MEET[chat[0]].t}.`,
      'meet',
      'men'
    );
  /* away from home */
  if (W.windowOpen())
    for (const i of G_.lent()) {
      const h = DL.how(i);
      if (h?.k === 'recall' || h?.k === 'worry')
        add(4.6, `${last(i)} might be better off here`, `${C(P.club[i]).s}. ${h.l}.`, `man:${i}`, 'men');
    }
  /* upstairs */
  if (G.bd < 34) add(6.9, 'The board aren’t happy', `${G_.mood(G.bd)}. ${G.aim.s}.`, 'club', 'board');
  const miss = BR.early() ? [] : BR.list().filter(x => !x.ok);
  if (miss.length) add(3.4, miss[0].say, `${miss[0].t}. It isn’t enough yet.`, 'club', 'board');
  const c = CA.con();
  if (c && c.end - G.day < 130)
    add(3.8, `Your own contract runs out in ${CA.whenOf()}`, 'I’ve put it somewhere you’ll see it.', 'career', 'board');
  /* the grass */
  const legs = sum(me.map(i => P.fit[i])) / (me.length || 1);
  if (legs < 78 && !G_.summer()) add(3.3, 'They’re heavy-legged', 'An easier week would do them good.', 'week', 'train');
  else if (G_.coh() < 42 && !G_.summer()) add(2.8, 'They don’t know this shape yet', `${DR.inWords(G_.coh())}`, 'week', 'train');
  const tr = DR.dr().rp;
  if (tr && G.day - tr.d < 2 && (tr.hurt.length || tr.up.length || tr.b.g - tr.a.g > 3))
    add(
      2.9,
      'How they trained last week',
      tr.hurt.length
        ? `${and(tr.hurt.map(last))} got hurt.`
        : tr.up.length
          ? `${and(tr.up.slice(0, 2).map(last))} came on.`
          : 'They know the plan better.',
      'trrep',
      'train'
    );
  if (!f) add(4, 'Nothing to prepare for', 'The season’s over. Go home. I’ve got my coat on.', '', 'match');
  l.sort((a, b) => b.w - a.w);
  memo = { k: key, l };
  return l;
}
/* who can't play */
export const missing = () => {
  const G = S.G,
    P = G.P;
  return G.me < 0
    ? []
    : G.sq[G.me]
        .filter(i => P.inj[i] > G.day || P.ban[i])
        .sort((a, b) => P.ab[b] - P.ab[a])
        .map(i => ({
          i,
          t:
            P.inj[i] > G.day
              ? `${Cap(HURT[P.why[i]]?.[0] || 'hurt')}, back ${in_(P.inj[i] - G.day)}`
              : `Suspended for ${P.ban[i] > 1 ? num(P.ban[i]) + ' matches' : 'a match'}`
        }));
};
/* the last few days, from what was actually written down */
export function news(from) {
  const G = S.G,
    o = [];
  if (G.me < 0) return o;
  for (const [m, id] of Z.runOf(G.me, 6)) {
    if (m[0] < from) break;
    const h = isMe(m[1]);
    o.push({
      d: m[0],
      t: `${C(h ? m[2] : m[1]).s} ${h ? 'at home' : 'away'}: ${{ W: 'won', D: 'drew', L: 'lost' }[Z.resOf(m, G.me)]} ${h ? `${m[3]}–${m[4]}` : `${m[4]}–${m[3]}`}`,
      id
    });
  }
  const say = {
    in: i => `${name(i)} signed`,
    bad: i => `${name(i)} got hurt`,
    new: i => `${last(i)} signed a new contract`,
    kept: i => `You kept your word to ${last(i)}`,
    broke: i => `You broke your word to ${last(i)}`,
    out: i => `${name(i)} was sold`,
    debut: i => `${name(i)} made his first appearance`,
    home: i => `${last(i)} came back from his loan`,
    cap: i => `${last(i)} was made captain`
  };
  for (const k in G.dy || {})
    for (const e of G.dy[k].slice(-8)) if (e[0] >= from && say[e[1]]) o.push({ d: e[0], t: say[e[1]](+k), i: +k });
  return o.sort((a, b) => b.d - a.d).slice(0, 7);
}
/* what's going on, for somebody who's forgotten */
export function plots() {
  const G = S.G,
    P = G.P,
    o = [];
  if (G.me < 0) return o;
  const v = VW.list()[0];
  if (v) o.push({ t: `You've promised ${last(v.i)} ${VW.SAID[v.k](v.v)}. ${v.t}`, go: 'vows' });
  const r = RM.room(),
    foe = r.ties.find(t => t[2] <= -7);
  if (foe) o.push({ t: `${last(foe[0])} and ${last(foe[1])} aren't speaking.`, go: 'room' });
  const u = G.sq[G.me].filter(i => P.par[i] < 0 && P.mor[i] < 34).sort((a, b) => P.ab[b] - P.ab[a])[0];
  if (u != null)
    o.push({ t: `${last(u)} is unhappy. ${RM.why(u).find(w => w.v < 0)?.t || 'He won’t say why'}.`, go: `man:${u}` });
  const m = r.men[0];
  if (m) o.push({ t: `${last(m[0])} is looking after ${last(m[1])}.`, go: `man:${m[1]}` });
  const c = RC.rec().clip[0];
  if (c && G.day - c.d < 60) o.push({ t: `In the paper: ${c.h}.`, go: 'album' });
  if (r.cap >= 0) o.push({ t: `${last(RM.captain())} has the armband.`, go: `man:${RM.captain()}` });
  return o.slice(0, 4);
}
