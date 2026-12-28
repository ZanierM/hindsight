// The analyst's laptop: plays matches in the background so the page never stutters.
import { many, study, clone, setSide, putOn, tire } from './match.js';
const apply = (M, a) => {
  for (const x of a || []) {
    if (x.side) setSide(M, x.k, x.side, x.only);
    if (x.on) putOn(M, x.on.p, x.on.at, x.on.fit);
    if (x.boost) {
      M.boost[x.k] += x.boost;
      tire(M);
    }
  }
  return M;
};
onmessage = e => {
  const { id, job, M, n, seed, k, alts } = e.data;
  try {
    let r;
    if (job === 'study') r = study(M, n, seed, k);
    else if (job === 'alts') r = alts.map(a => many(apply(clone(M), a), n, seed));
    else if (job === 'pairs') r = e.data.pairs.map(([a, b]) => [many(a, n, seed), many(b, n, seed)]);
    postMessage({ id, r });
  } catch (x) {
    postMessage({ id, err: String((x && x.stack) || x) });
  }
};
