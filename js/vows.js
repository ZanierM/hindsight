// Everything you've promised anybody: what you said, when you said it, how it's going, and the moment it's done. Kept or broken once each, never twice.
import { fresh } from './paper.js';
import { S, C, F, name, last, clamp, pick, money, Cap } from './core.js';
import * as Z from './season.js';
import * as W from './life.js';
import * as RM from './room.js';
import * as DL from './deal.js';
import * as BR from './board.js';
import * as DY from './diary.js';

const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
  num = n => WORD[n] || String(n);
/* when the next window that can still be used shuts */
export function shuts() {
  let d = S.G.day;
  for (let k = 0; k < 400 && !W.windowOpen(d); k++) d++;
  for (let k = 0; k < 200 && W.windowOpen(d + 1); k++) d++;
  return d;
}
const DAYS = { start: 28, run: 75, pos: 45, deal: 45, sell: 200, band: 30, plan: 21 };
/* what it was, in the words you used. After “You promised him” */
export const SAID = {
  start: () => 'a start',
  run: v => `${num(v.n || 5)} starts`,
  pos: () => 'his own position back',
  deal: () => 'a new contract',
  sell: () => "that he can go if there's a fair bid",
  loan: () => 'a loan, so he can play',
  band: () => 'the armband',
  sign: () => "you'd sign somebody good",
  plan: () => 'a plan of his own'
};
export const at = i => S.G.vow?.[i];
const all = i => {
  const l = [];
  for (let v = at(i); v; v = v.also) l.push(v);
  return l;
};
export const has = (i, k) => all(i).some(v => !k || (v.k || 'start') === k);
export function make(i, k = 'start', n) {
  const G = S.G;
  if (has(i, k)) return;
  const v = { d: G.day, by: k === 'loan' || k === 'sign' ? shuts() : G.day + DAYS[k], st: G.P.st[i], k, got: 0 };
  if (k === 'run') v.n = n || 5;
  const w = at(i);
  if (w) all(i).at(-1).also = v;
  else (G.vow ||= {})[i] = v;
  DY.log(i, 'vow', k);
}
/* the matches there are left to do it in */
const left = by => {
  const G = S.G;
  let n = 0;
  for (const id in G.cp)
    if (G.cp[id].t !== 'F')
      for (const m of G.cp[id].m) if (m[3] < 0 && (m[1] === G.me || m[2] === G.me) && m[0] >= G.day && m[0] <= by) n++;
  return n;
};
/* count the starts he's had since you said it */
function count(i, v) {
  for (const m of [...(S.G.room?.h || [])].reverse())
    if (m.d >= v.d && m.d > (v.seen ?? -1)) {
      v.seen = m.d;
      if (m.s.includes(i)) v.got = (v.got || 0) + 1;
    }
  return v.got || 0;
}
const spots = (i, v) => {
  const h = (S.G.room?.h || []).filter(m => m.d > v.d && m.s.includes(i));
  return { n: h.length, bad: h.filter(m => m.x.includes(i)).length };
};
/* true if it's done, false if it's too late, null if nobody's to blame, undefined if it's still open */
function test(i, v) {
  const G = S.G,
    P = G.P,
    late = G.day > v.by,
    k = v.k || 'start';
  if (k === 'loan') return P.par[i] === G.me && P.club[i] !== G.me ? true : late ? false : undefined;
  if ((P.club[i] !== G.me && !(k === 'deal' && P.par[i] === G.me)) || P.flag[i] & F.GONE) return null;
  if (k === 'start' || k === 'run')
    return count(i, v) >= (v.n || 1) || (k === 'start' && v.seen == null && (P.st[i] > v.st || (P.st[i] && P.st[i] < v.st)))
      ? true
      : late
        ? false
        : undefined;
  if (k === 'pos') {
    const s = spots(i, v);
    return s.bad > 1 ? false : s.n >= 3 ? true : late ? !!s.n || null : undefined;
  }
  if (k === 'deal') return (G.mem[i] || []).some(m => m[0] === 'renewed' && m[1] >= v.d) ? true : late ? false : undefined;
  if (k === 'band') return G.room?.cap === i ? true : late ? false : undefined;
  if (k === 'plan') return G.kid?.[i]?.d >= v.d ? true : late ? false : undefined;
  if (k === 'sign')
    return G.sq[G.me].some(j => j !== i && P.par[j] < 0 && (P.since[j] || 0) >= v.d && P.ab[j] / 10 >= W.levelOf(G.me) - 0.5)
      ? true
      : late
        ? false
        : undefined;
  /* he only wanted you not to stand in the way */
  return late ? null : undefined;
}
/* it's over, one way or the other. Take it off the list before anything else happens, so it can't happen again */
export function close(i, v, ok) {
  const G = S.G;
  if (!all(i).includes(v)) return false;
  if (G.vow[i] === v) {
    if (v.also) G.vow[i] = v.also;
    else delete G.vow[i];
  } else {
    let q = G.vow[i];
    while (q.also !== v) q = q.also;
    q.also = v.also;
    if (!q.also) delete q.also;
  }
  (G.vs ||= []).unshift({
    i,
    k: v.k || 'start',
    n: v.n,
    d: v.d,
    by: v.by,
    e: G.day,
    ok: ok === true ? 1 : ok === false ? -1 : 0,
    c: G.me
  });
  G.vs.length = Math.min(80, G.vs.length);
  if (ok !== null) DY.log(i, ok ? 'kept' : 'broke', v.k || 'start');
  return true;
}
const THANKS = {
  run: i => [
    `${last(i)} has stopped counting`,
    `That's all of them. He'd been keeping a tally on the inside of his locker, and this morning it was rubbed off.`
  ],
  pos: i => [
    `${last(i)} is back where he belongs`,
    `He's had three matches in his own position and he's told everybody it was your idea. It was your idea. He told you it first.`
  ],
  deal: i => [
    `Thank you, from ${last(i)}`,
    `You said there'd be a contract and there's a contract. I've been told things before. I just wanted you to know I noticed.`
  ],
  loan: i => [
    `${last(i)} has rung from the train`,
    `You said I could go and play, and I'm going to play. My mum says thank you as well. She says it's a long way.`
  ],
  band: i => [
    `${last(i)} came in early`,
    `He had the armband on already. He says he only wanted to see if it fitted. It does. It did yesterday as well.`
  ],
  sign: i => [
    `${last(i)} says hello to the new lad`,
    `You told me we'd get somebody in, and he's in there now, using my shower gel. That'll do for me.`
  ],
  plan: i => [
    `${last(i)} has a clipboard`,
    `You said there'd be a plan for him, and there's a plan. He's read it twice. He's asked what “periodisation” means and I've told him Thursday.`
  ]
};
const LET = {
  run: (i, v) => [
    `${last(i)} has done the sum`,
    `You told him ${num(v.n || 5)} starts. He's had ${num(v.got || 0)}. He's not shouting about it. He's written both numbers on a piece of paper and he's left it on your chair.`
  ],
  start: i => [
    `${last(i)} has brought the date with him`,
    fresh([
      `Four weeks ago you gave ${last(i)} your word. He's got it here, on a piece of paper, with the date on it. He hasn't started since. He'd like to leave, and the rest of the dressing room has gone a bit quiet.`,
      `You said ${last(i)} would start. That was four weeks ago, and he's still sitting next to me with his shin pads on. He wants to go. He told me before he told you, because he knew where I'd be.`,
      `${last(i)} told his dad he'd be playing. His dad's been to four matches. They've both had enough, and the lads have heard about it.`,
      `A month, and ${last(i)} has started nothing except this letter. He's asked to leave. The others have noticed what your word goes for.`,
      `${last(i)} doesn't want another chat. He had one four weeks ago, he says, and it was a good one, and here we are. He'd like to go somewhere they pick him.`
    ])
  ],
  pos: (i, v) => [
    `${last(i)} has stopped asking`,
    `You told ${last(i)} he'd have his own position back. He's played ${num(spots(i, v).bad)} more matches somewhere else. He came to tell you he won't be bringing it up again, and he shut the door very quietly.`
  ],
  deal: i => [
    `${last(i)} has the date written down`,
    fresh([
      `Six weeks ago you said there'd be a new contract. ${last(i)} hasn't heard from anybody. His agent has heard from two other clubs.`,
      `${last(i)} bought a pen for it. That was six weeks ago. He's started using it for the crossword.`,
      `You told ${last(i)} the contract was coming. He's stopped asking the post room, because they'd stopped looking up.`,
      `Six weeks, and no contract. ${last(i)} says he understands. He said it the way people do when they've rung their agent.`
    ])
  ],
  loan: i => [
    `${last(i)} is still here`,
    `You said he could go out and play. The window's shut, and he's still on the same peg. He'd already told his mates which town.`
  ],
  band: i => [
    `${last(i)} has looked at the armband`,
    `You told him it would be his. It's on somebody else. He helped him put it on, which was the worst part.`
  ],
  sign: i => [
    `${last(i)} has counted the pegs`,
    `You said you'd bring somebody in. The window's shut and he's looked round the room, and it's the same people. He says he likes them. That wasn't the point.`
  ],
  plan: i => [
    `${last(i)} asked Pat about the plan`,
    `Pat said, “What plan?” So now they've both heard about it, and neither of them has seen it.`
  ]
};
/* told, by the front office, how to post a letter and what a broken word costs */
export const post = { mail: null, broken: null, remember: null };
function kept(i, v) {
  const G = S.G,
    k = v.k || 'start',
    away = G.P.club[i] !== G.me;
  if (!close(i, v, true)) return;
  post.remember(i, 'kept');
  G.P.mor[i] = clamp(G.P.mor[i] + (k === 'run' ? 11 : 8), 5, 99);
  if (!away) RM.bump(i, k === 'run' ? 13 : 10, 'vow');
  if (k === 'start')
    return post.mail({
      from: 'pat',
      t: `${last(i)} got his start`,
      b: fresh([
        `${last(i)} started, like you said. He's asked me to thank you, because he doesn't trust himself to do it without being daft.`,
        `You said it and you did it. ${last(i)} keeps looking at the team sheet in case it changes back.`,
        `${last(i)}'s mum rang. She says thank you, and is he eating. I said yes to both.`,
        `That's ${last(i)} started, as promised. Three of the others have asked for “a quick word” since. You've made a rod there.`,
        `You said ${last(i)} would start, and he started. He's told the lads, he's told his mum and he's told the man at the petrol station. They all believe you now.`,
        `A promise, kept, at this club. ${last(i)} shook my hand by mistake. I've not washed it.`
      ]),
      i,
      vw: 1
    });
  const [t, b] = THANKS[k]?.(i) || [];
  if (t) post.mail({ from: ['deal', 'loan', 'sign'].includes(k) ? name(i) : 'pat', t, b, i, vw: 1 });
}
function broke(i, v) {
  const G = S.G,
    k = v.k || 'start',
    [t, b] = LET[k](i, v);
  if (!close(i, v, false)) return;
  post.broken(i);
  if (k === 'start' || k === 'run') G.P.flag[i] |= F.WANTS;
  post.mail({
    from: name(i),
    t,
    b,
    i,
    vw: 1,
    big: 1,
    ch: [
      [
        'Say sorry, and mean it',
        '',
        {
          roll: [
            0.5,
            ["He listens to all of it. He nods. It isn't fixed, but it's stopped getting worse.", { him: 11, tru: 8 }],
            ["“You said that last time,” he says, and he's right, because it was the same chair.", { him: -3 }]
          ]
        }
      ],
      ['“Things change.”', "“They do,” he says. He's already rung his agent.", { him: -9, tru: -6 }]
    ]
  });
}
/* look at them now, or at one of them. Called the moment something happens that might have settled it, and every morning */
export function check(one) {
  const G = S.G;
  if (!G || G.me < 0) return;
  for (const q of one != null ? [one] : Object.keys(G.vow || {})) {
    const i = +q;
    for (const v of all(i)) {
      const r = test(i, v);
      if (r === undefined) continue;
      if (r === null) close(i, v, null);
      else if (r) kept(i, v);
      else broke(i, v);
    }
  }
}
export function daily() {
  const G = S.G,
    P = G.P,
    sum_ = !Z.nextFor(G.me);
  for (const q in G.vow || {})
    for (const v of all(+q))
      /* nobody can start when he's hurt, or when there's no football */
      if (
        ['start', 'run', 'pos'].includes(v.k || 'start') &&
        P.club[q] === G.me &&
        (P.inj[q] > G.day || P.ban[q] || sum_ || summer())
      )
        v.by++;
  check();
}
const summer = () => {
  const n = Z.nextFor(S.G.me);
  return !n || n.id === 'FRI';
};
/* you let him go, which is what he asked for. Or you didn't */
export const sold = i => {
  for (const v of all(i)) close(i, v, v.k === 'sell' ? true : null);
};
export function refused(i) {
  const v = all(i).find(v => v.k === 'sell');
  if (!v || !close(i, v, false)) return false;
  post.broken(i);
  S.G.P.flag[i] |= F.WANTS;
  return true;
}
/* how it's going: what's been done, what's left, whether to worry, and where to go and do something about it */
export function how(i, v) {
  const G = S.G,
    k = v.k || 'start',
    P = G.P,
    d = v.by - G.day,
    o = { p: null, risk: d < 8, t: '', go: `man:${i}`, l: 'Go and see him' };
  if (k === 'start' || k === 'run') {
    const n = v.n || 1,
      g = count(i, v),
      m = left(v.by),
      hurt = P.inj[i] > G.day,
      ban = P.ban[i];
    o.p = g / n;
    o.t = `${g ? `${Cap(num(g))} of ${num(n)} done` : k === 'run' ? 'None yet' : 'Not yet'}. ${hurt ? "He's injured, so the clock's stopped." : ban ? "He's suspended, so the clock's stopped." : `${m === 0 ? 'No matches' : m === 1 ? 'One match' : `${Cap(num(m))} matches`} left to do it in.`}`;
    o.risk = !hurt && !ban && !summer() && m <= n - g + (k === 'run' ? 2 : 1);
    o.go = 'why';
    o.l = 'Look at the team';
  } else if (k === 'pos') {
    const s = spots(i, v);
    o.p = Math.min(1, (s.n - s.bad) / 3);
    o.t = `${s.n ? `Started ${num(s.n)} since, ${s.bad ? `${num(s.bad)} of them out of position` : 'all of them where he likes'}` : "Hasn't started since"}. Three in his own place will do it.`;
    o.risk = s.bad > 0;
    o.go = 'tab:team';
    o.l = 'Go to the team';
  } else if (k === 'deal') {
    const t = G.talk?.['t' + i];
    o.t = t?.dead
      ? "They've walked out. Give it a few weeks."
      : t
        ? "You've started talking. It isn't signed."
        : "Nobody's rung his agent.";
    o.risk = d < 15 || !!t?.dead;
    o.go = `talk:${i}`;
    o.l = 'Talk about it now';
  } else if (k === 'sell') {
    const b = G.bids.find(b => b.i === i && b.st === 0);
    o.t = b
      ? `${C(b.c).s} have offered ${money(b.fee)}. It's on your desk.`
      : "Nobody's asked. All he wants is for you not to say no.";
    o.risk = !!b;
    if (b) {
      const m = G.inbox.find(m => m.bid === b.id && !m.done);
      if (m) {
        o.go = `mail:${m.id}`;
        o.l = 'Read the offer';
      }
    }
  } else if (k === 'loan') {
    const w = W.windowOpen(),
      n = w ? DL.homes(i).length : 0;
    o.t = w
      ? n
        ? `${n === 1 ? 'One club' : `${Cap(num(n))} clubs`} would have him.`
        : 'Nobody at the right level has room this week.'
      : "The window isn't open yet.";
    o.risk = w && d < 12;
    o.go = w ? `lout:${i}` : `man:${i}`;
    if (w) o.l = 'Find him a club';
  } else if (k === 'band') {
    const c = RM.captain();
    o.t = c >= 0 ? `${last(c)} has it now.` : 'Nobody has it.';
    o.go = `word:${i}`;
    o.l = 'Give it to him';
  } else if (k === 'sign') {
    o.t = `Somebody at least as good as the rest of the team, and yours to keep. ${W.windowOpen() ? 'The window is open.' : "The window isn't open yet."}`;
    o.risk = W.windowOpen() && d < 14;
    o.go = 'tab:mkt';
    o.l = 'Go shopping';
  } else if (k === 'plan') {
    o.t = "He hasn't got one yet.";
    o.go = `kid:${i}`;
    o.l = 'Give him something to do';
  }
  return o;
}
/* the whole register, the most worrying first */
export function list() {
  const G = S.G,
    o = [];
  for (const q in G.vow || {}) for (const v of all(+q)) o.push({ i: +q, v, k: v.k || 'start', ...how(+q, v) });
  return o.sort((a, b) => b.risk - a.risk || a.v.by - b.v.by);
}
export const board = () => (S.G.me < 0 ? [] : BR.list());
export const past = () => (S.G.vs || []).filter(x => x.c === S.G.me);
export const score = () => {
  const l = S.G.vs || [];
  return [l.filter(x => x.ok > 0).length, l.filter(x => x.ok < 0).length];
};
