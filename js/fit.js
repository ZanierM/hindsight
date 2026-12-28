// The shape of the screen in your hands: a phone, the same phone unfolded, either of them on its side.
// Everything that cares about it asks here, and hears when it changes in the middle of something.
const app = document.querySelector('#app'),
  box = document.createElement('i'),
  subs = [];
/* a sheet of nothing the size of the whole screen, with the safe edges as its padding */
box.className = 'box';
box.setAttribute('aria-hidden', 'true');
document.body.append(box);
export const fit = { W: 0, H: 0, side: false, col: false, left: false, two: false, wide: false, short: false, key: '-' };
export const onFit = f => subs.push(f);
export function measure() {
  const c = getComputedStyle(box),
    px = k => parseFloat(c[k]) || 0,
    w0 = box.offsetWidth,
    H = box.offsetHeight;
  if (w0 < 60 || H < 60) return;
  const land = w0 > H,
    W = Math.min(w0, land ? 1240 : 860);
  let r = px('paddingRight'),
    l = px('paddingLeft');
  if (W < w0) r = l = 0;
  /* an iPhone Duo keeps its clock in a strip down one side, and apps put their buttons underneath it. So do we */
  const col = Math.abs(r - l) > 40,
    left = col && l > r,
    side = col || (land && (W >= 760 || H < 520)),
    rail = !side ? 0 : col ? Math.max(r, l) : 84 + r,
    page = W - rail - (left ? r : l),
    two = side && page >= 700 && H >= 480,
    n = { W, H, side, col, left, two, wide: !two && page >= 600, short: H < 520 };
  app.style.maxWidth = W + 'px';
  for (const [k, v] of [
    ['--W', W],
    ['--H', H],
    ['--rail', rail],
    ['--page', page],
    /* where the fold is, from the near edge of the page */
    ['--half', W / 2 - (left ? rail : 0)]
  ])
    app.style.setProperty(k, v + 'px');
  const key = ['side', 'col', 'left', 'two', 'wide', 'short'].filter(k => n[k]).join(' ');
  Object.assign(fit, n);
  if (key === fit.key) return;
  const first = fit.key === '-';
  fit.key = key;
  app.dataset.fit = key;
  if (!first) for (const f of subs) f();
}
measure();
/* the size arrives a moment after the fold does, so listen to the sheet itself as well as the window */
new ResizeObserver(measure).observe(box);
addEventListener('resize', measure);
addEventListener('orientationchange', () => setTimeout(measure, 350));
