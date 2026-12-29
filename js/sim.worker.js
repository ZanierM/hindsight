// The analyst's laptop: plays matches in the background so the page never stutters.
import { study, clone, apply } from './match.js';
onmessage = e => {
  const { id, M, n, seed, k, alt } = e.data;
  try {
    postMessage({ id, r: study(alt ? apply(clone(M), alt) : M, n, seed, k) });
  } catch (x) {
    postMessage({ id, err: String((x && x.stack) || x) });
  }
};
