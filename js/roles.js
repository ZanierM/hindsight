// Who does what. A role is a set of habits: where he goes with the ball, where he goes without it, and what he tries when it comes to him.
// The engine only ever sees the habits. Nothing in here makes anybody better at football.
import { S, POS, quals, clamp, T0 } from './core.js';
/* the habits, in the order the engine keeps them */
export const BE = [
  'prs',
  'mrk',
  'tck',
  'rsk',
  'sht',
  'crs',
  'drb',
  'ovl',
  'hld',
  'fwd',
  'cut',
  'def',
  'mag',
  'tgt',
  'swp',
  'cvr'
];
export const NB = BE.length;
const B = Object.fromEntries(BE.map((k, i) => [k, i]));
/* n name, d what Pat says about it, be habits, mv [further on with the ball, further inside with the ball, further on without it],
   need what a man has to be good at */
export const ROLES = {
  gk: {
    p: ['GK'],
    n: 'Goalkeeper',
    d: 'Stands in the goal. Stops things. Kicks it a long way.',
    be: {},
    need: { sav: 5, cla: 2, pos: 2 }
  },
  sk: {
    p: ['GK'],
    n: 'Sweeper keeper',
    d: "Comes out for things behind the back line. Some of them are his. Don't look.",
    be: { swp: 1, rsk: 0.4 },
    need: { sav: 3, pac: 3, pos: 3, pas: 2, tch: 1 }
  },
  cd: {
    p: ['CB'],
    n: 'Central defender',
    d: 'Heads it, kicks it, marks somebody. Lovely.',
    be: {},
    need: { tkl: 3, pos: 3, air: 2, str: 2 }
  },
  bpd: {
    p: ['CB'],
    n: 'Ball-playing defender',
    d: "Looks up before he passes. I've never got used to it.",
    be: { rsk: 0.9, drb: 0.3, mag: 0.25 },
    mv: [0.04, 0, 0],
    need: { pas: 4, vis: 2, tch: 2, pos: 2 }
  },
  cov: {
    p: ['CB'],
    n: 'Cover',
    d: 'Drops off and tidies up. Every back line needs one adult.',
    be: { cvr: 1.15, mrk: -0.1, tck: -0.2, prs: -0.25 },
    mv: [0, 0, -0.018],
    need: { pos: 4, pac: 3, tkl: 2 }
  },
  stp: {
    p: ['CB'],
    n: 'Stopper',
    d: "Goes and meets it. If he gets there, wonderful. If he doesn't, there's a hole where he was.",
    be: { prs: 0.4, tck: 0.35, mrk: 0.2, cvr: -0.85 },
    mv: [0, 0, 0.026],
    need: { tkl: 4, str: 3, wrk: 2, air: 1 }
  },
  fb: {
    p: ['LB', 'RB'],
    n: 'Full-back',
    d: 'Defends first. Crosses the halfway line with a note from home.',
    be: {},
    need: { tkl: 3, pos: 3, pac: 2, sta: 1 }
  },
  wb: {
    p: ['LB', 'RB'],
    n: 'Wing-back',
    d: "Up and down all day like a lift. He'll be on his knees by seventy.",
    be: { ovl: 0.9, fwd: 0.15, crs: 0.35, def: 0.1 },
    mv: [0.07, 0, 0.02],
    need: { sta: 4, pac: 3, cro: 3, wrk: 2 }
  },
  ifb: {
    p: ['LB', 'RB'],
    n: 'Inverted full-back',
    d: "Comes inside and plays in midfield when we've got it. I had to have it drawn for me.",
    be: { rsk: 0.4, crs: -1, hld: 0.2, mag: 0.45 },
    mv: [0.02, 0.5, 0],
    need: { pas: 4, tch: 3, pos: 2, vis: 2 }
  },
  hm: {
    p: ['DM', 'CM'],
    n: 'Holding midfielder',
    d: 'Sits. Breaks it up. Gives it to somebody better.',
    be: { hld: 0.5, fwd: -0.3 },
    mv: [-0.03, 0, -0.01],
    need: { tkl: 3, pos: 4, str: 1, pas: 2 }
  },
  dlp: {
    p: ['DM', 'CM'],
    n: 'Deep-lying playmaker',
    d: 'Everything goes through him. Including, on a bad day, their midfield.',
    be: { mag: 1, rsk: 0.6, tck: -0.4, hld: 0.4, prs: -0.4 },
    mv: [-0.04, 0, -0.02],
    need: { pas: 5, vis: 4, tch: 2 }
  },
  bwm: {
    p: ['DM', 'CM'],
    n: 'Ball-winner',
    d: "Chases it until it's his. Then he looks a bit lost with it.",
    be: { prs: 0.8, tck: 0.8, rsk: -0.6, mag: -0.5, hld: -0.2 },
    need: { tkl: 4, wrk: 3, sta: 2, str: 2 }
  },
  cm: {
    p: ['CM'],
    n: 'Central midfielder',
    d: 'A bit of everything, and nobody notices.',
    be: {},
    need: { pas: 3, wrk: 2, tch: 2, pos: 1, tkl: 1 }
  },
  b2b: {
    p: ['CM', 'DM'],
    n: 'Box-to-box',
    d: 'Is in their box and then in ours. I get tired writing about him.',
    be: { fwd: 0.9, def: 0.7, sht: 0.2, prs: 0.2 },
    mv: [0.05, 0, 0],
    need: { sta: 5, wrk: 4, mov: 2, tkl: 1 }
  },
  ap: {
    p: ['CM', 'AM'],
    n: 'Advanced playmaker',
    d: 'Finds the pass. Loses his man. You take the two together.',
    be: { mag: 0.9, rsk: 0.7, drb: 0.3, def: -0.5, tck: -0.3 },
    mv: [0.06, 0, 0.02],
    need: { vis: 5, pas: 4, tch: 3 }
  },
  am: {
    p: ['AM'],
    n: 'Attacking midfielder',
    d: 'Plays behind the striker and in front of everybody else.',
    be: {},
    need: { tch: 3, vis: 3, pas: 2, fin: 1 }
  },
  ss: {
    p: ['AM'],
    n: 'Shadow striker',
    d: 'A midfielder on the team sheet. Nowhere else.',
    be: { fwd: 1, sht: 0.6, mag: -0.4, def: -0.3 },
    mv: [0.12, 0, 0.03],
    need: { mov: 4, fin: 4, pac: 2 }
  },
  wm: {
    p: ['LW', 'RW'],
    n: 'Winger',
    d: 'Goes outside or inside, whichever they leave open.',
    be: {},
    need: { pac: 3, tch: 3, cro: 1, fin: 1 }
  },
  tw: {
    p: ['LW', 'RW'],
    n: 'Traditional winger',
    d: 'Chalk on his boots. Beats his man, gets it over. My whole childhood.',
    be: { crs: 0.35, drb: 0.6, cut: -0.35, def: 0.2 },
    mv: [0.04, -0.04, 0],
    need: { cro: 5, pac: 3, tch: 2 }
  },
  iw: {
    p: ['LW', 'RW'],
    n: 'Inverted winger',
    d: "Comes inside and looks for somebody's feet. Leaves a nice big space outside him for a full-back who can run.",
    be: { cut: 0.6, mag: 0.4, rsk: 0.5, crs: -0.5 },
    mv: [-0.02, 0.2, 0],
    need: { pas: 4, vis: 3, tch: 3 }
  },
  if: {
    p: ['LW', 'RW'],
    n: 'Inside forward',
    d: 'Starts wide and finishes in the middle, with a shot. Tracks back on Sundays.',
    be: { cut: 1, sht: 0.7, fwd: 0.7, crs: -0.7, def: -0.4 },
    mv: [0.08, 0.24, 0.02],
    need: { fin: 4, pac: 3, mov: 3 }
  },
  cf: {
    p: ['ST'],
    n: 'Centre-forward',
    d: 'Up front. Scores, holds it, moans at the referee.',
    be: {},
    need: { fin: 3, mov: 2, str: 1, air: 1, tch: 1 }
  },
  af: {
    p: ['ST'],
    n: 'Advanced forward',
    d: 'On the shoulder, all afternoon. Offside nine times, and then not.',
    be: { fwd: 0.6, drb: 0.1, def: -0.5, mag: -0.45 },
    mv: [0.02, 0, 0.02],
    need: { pac: 4, mov: 4, fin: 3 }
  },
  tf: {
    p: ['ST'],
    n: 'Target forward',
    d: "Hit it at him. He's bigger than the problem.",
    be: { tgt: 1, fwd: -0.5, drb: -0.5, hld: 0.3 },
    mv: [-0.03, 0, 0],
    need: { str: 4, air: 4, tch: 2 }
  },
  f9: {
    p: ['ST'],
    n: 'False nine',
    d: "A striker who isn't there. Their centre-half has nobody to kick, and nor, sometimes, do we.",
    be: { mag: 1, rsk: 0.6, fwd: -0.4, drb: 0.4, sht: -0.1 },
    mv: [-0.15, 0, -0.04],
    need: { vis: 4, pas: 3, tch: 4 }
  },
  pf: {
    p: ['ST'],
    n: 'Pressing forward',
    d: 'Runs at goalkeepers. Hardly ever scores from it. Hardly ever stops.',
    be: { prs: 1.2, tck: 0.4, def: 0.4 },
    need: { wrk: 5, sta: 4, pac: 2 }
  },
  po: {
    p: ['ST'],
    n: 'Poacher',
    d: 'Does nothing for eighty-nine minutes. Best player I ever saw.',
    be: { sht: 0.9, fwd: 0.6, mag: -0.8, def: -0.8, drb: -0.6 },
    mv: [0.03, 0, 0.03],
    need: { fin: 5, mov: 4, ner: 2 }
  }
};
/* the ordinary one for each place on the board */
export const PLAIN = { GK: 'gk', CB: 'cd', LB: 'fb', RB: 'fb', DM: 'hm', CM: 'cm', AM: 'am', LW: 'wm', RW: 'wm', ST: 'cf' };
export const plain = sp => PLAIN[POS[sp]];
export const roleOf = (t, k, sp) => {
  const r = t.ro?.[k];
  return r && ROLES[r]?.p.includes(POS[sp]) ? r : plain(sp);
};
export const rolesFor = sp => Object.keys(ROLES).filter(r => ROLES[r].p.includes(POS[sp]));
/* what you can ask one man to do more of, or less of. In his words, not ours */
export const ASKS = [
  ['prs', 'Closing down', 'Stand off', 'Hunt it'],
  ['mrk', 'Marking', 'Give him room', 'Stick to him'],
  ['tck', 'Tackling', 'Stay on your feet', 'Get stuck in'],
  ['rsk', 'Passing', 'Keep it simple', 'Try things'],
  ['sht', 'Shooting', 'Only if you must', 'On sight'],
  ['crs', 'Crossing', 'Keep it', 'Get it in early'],
  ['drb', 'Dribbling', 'Give it', 'Run at them'],
  ['ovl', 'Overlapping', 'Stay behind him', 'Go round him'],
  ['hld', 'Position', 'Roam', 'Stay put'],
  ['fwd', 'Runs forward', 'Hold your run', 'Get in the box'],
  ['cut', 'Coming inside', 'Hug the line', 'Come inside'],
  ['def', 'Tracking back', 'Stay up', 'Get back']
];
/* which of them make sense for him. Nobody needs a centre-half told about crossing */
const FITS = {
  GK: ['rsk'],
  CB: ['prs', 'mrk', 'tck', 'rsk', 'hld', 'fwd'],
  LB: ['prs', 'mrk', 'tck', 'rsk', 'crs', 'drb', 'ovl', 'hld', 'fwd'],
  DM: ['prs', 'mrk', 'tck', 'rsk', 'sht', 'hld', 'fwd'],
  CM: ['prs', 'mrk', 'tck', 'rsk', 'sht', 'drb', 'hld', 'fwd', 'def'],
  AM: ['prs', 'mrk', 'tck', 'rsk', 'sht', 'drb', 'hld', 'fwd', 'def'],
  LW: ['prs', 'mrk', 'tck', 'rsk', 'sht', 'crs', 'drb', 'fwd', 'cut', 'def'],
  ST: ['prs', 'tck', 'rsk', 'sht', 'drb', 'hld', 'fwd', 'def']
};
FITS.RB = FITS.LB;
FITS.RW = FITS.LW;
export const asksFor = sp => ASKS.filter(a => FITS[POS[sp]].includes(a[0]));
/* role and requests added up, for the whole side: eleven lots of habits, and where each of them goes */
export function habits(t, slots) {
  const be = new Float32Array(11 * NB),
    mv = [];
  slots.forEach((s, k) => {
    const r = ROLES[roleOf(t, k, s.p)],
      q = t.ins?.[k] || {};
    for (const b in r.be) be[k * NB + B[b]] += r.be[b];
    for (const b in q) if (b in B) be[k * NB + B[b]] += q[b] * 0.8;
    for (let n = 0; n < NB; n++) be[k * NB + n] = clamp(be[k * NB + n], -1.6, 1.6);
    mv.push(r.mv || [0, 0, 0]);
  });
  return { be, mv };
}
/* would he be any good at it? Nought is what he is anyway; the numbers are in levels */
export function suitsRole(i, r) {
  const n = ROLES[r].need,
    q = quals(i),
    a = S.G.P.ab[i] / 10;
  let v = 0,
    t = 0;
  for (const k in n) {
    /* against an ordinary man in his position, so a left-back's compared with left-backs and not with strikers */
    v += n[k] * (q[AT_[k]] - a - T0[POS[S.G.P.p1[i]]][AT_[k]]);
    t += n[k];
  }
  return v / t;
}
const AT_ = {
  pac: 0,
  sta: 1,
  str: 2,
  air: 3,
  tkl: 4,
  pos: 5,
  pas: 6,
  vis: 7,
  tch: 8,
  cro: 9,
  fin: 10,
  lng: 11,
  ner: 12,
  wrk: 13,
  mov: 14,
  ldr: 15,
  sav: 16,
  cla: 17
};
export const howGood = v =>
  v > 4.5
    ? 'Made for it'
    : v > 1.5
      ? 'He can do that'
      : v > -2
        ? 'He could learn it'
        : v > -5
          ? "It isn't his game"
          : 'Please, no';
/* the job he's best at, of the ones going in that place */
export const natural = (i, sp) =>
  rolesFor(sp)
    .map(r => [r, suitsRole(i, r) + (r === plain(sp) ? 1.5 : 0)])
    .sort((a, b) => b[1] - a[1])[0][0];
