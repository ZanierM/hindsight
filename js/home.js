// Where this copy of the game lives. This is the one on the open web: the clubs and players come in a locked box that one
// password opens, and the whole game is kept on the device so that it runs in airplane mode (sw.js does that part).
import { get, put, del } from './save.js';
let key = null;
const tidy = s =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, ''),
  box = async () => {
    const r = await fetch('data/locked.bin');
    if (!r.ok) throw new Error('no box');
    return new Uint8Array(await r.arrayBuffer());
  };
/* the box is 16 bytes of salt, 12 for the lock, then the contents. tools/lock.mjs makes it */
const turn = async (pw, salt) =>
    new Uint8Array(
      await crypto.subtle.deriveBits(
        { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 },
        await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']),
        256
      )
    ),
  look = async (b, k) =>
    crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: b.slice(16, 28) },
      await crypto.subtle.importKey('raw', k, 'AES-GCM', false, ['decrypt']),
      b.slice(28)
    ),
  kept = async () => (key ||= (await get('gate')) || null);
// The crest pack uses the same gate as the world, but is optional for play.
export async function crestPack() {
  const k = await kept();
  if (!k) throw new Error('locked');
  const r = await fetch('js/crests.bin');
  if (!r.ok) throw new Error('no crest pack');
  const raw = await look(new Uint8Array(await r.arrayBuffer()), k);
  return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
}
export async function files() {
  const k = await kept();
  if (!k) throw new Error('locked');
  const b = await box();
  let z;
  try {
    z = await look(b, k);
  } catch (e) {
    /* the lock's been changed since */
    key = null;
    await del('gate');
    throw e;
  }
  const o = await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
  return [JSON.parse(o.world), o.players, o.matches];
}
const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  alone = !!navigator.standalone || matchMedia('(display-mode: standalone)').matches;
export async function open(pw) {
  try {
    const p = tidy(pw),
      b = await box(),
      k = await turn(p, b.slice(0, 16));
    await look(b, k);
    key = k;
    await put('gate', k);
    /* an iPhone gives the Home Screen icon its own memory but the same address, so the address is how the key gets there */
    history.replaceState(null, '', ios && !alone ? '#' + p : location.pathname);
    navigator.storage?.persist?.().catch(() => {});
    return true;
  } catch {
    return false;
  }
}
/* the link you were given has the password on the end of it */
export async function locked() {
  if (await kept()) return false;
  const h = decodeURIComponent(location.hash.slice(1));
  return !(h && (await open(h)));
}
/* throw away this device's copy of the game and fetch a new one. Never the careers, and never without somewhere to fetch it from */
export async function renew() {
  const r = await fetch('sw.js?' + Date.now(), { cache: 'no-store' }).catch(() => null);
  if (!r?.ok) return false;
  const g = await navigator.serviceWorker?.getRegistration();
  await g?.unregister();
  for (const n of await caches.keys()) if (n.startsWith('hindsight-')) await caches.delete(n);
  location.reload();
  return true;
}
// ---------- without a signal
let touched = false;
addEventListener('pointerdown', () => (touched = true), { once: true, capture: true });
const S = navigator.serviceWorker,
  had = !!S?.controller;
export function sign(say) {
  if (ios && !alone)
    return say('To play without a signal, tap Share, then Add to Home Screen, and start your career from the icon.');
  if (!S) return;
  if (!had) say('Putting a copy on this device…');
  ready.then(
    () => say('Kept on this device. Works in airplane mode.'),
    () => say('')
  );
}
const ready = !S
  ? Promise.reject(new Error('no'))
  : S.register('sw.js', { updateViaCache: 'none' }).then(r => {
      /* a newer version swaps in only on the front page, before anybody's touched anything */
      const go = w => w?.state === 'installed' && had && !touched && w.postMessage('go');
      go(r.waiting);
      r.addEventListener('updatefound', () => {
        const w = r.installing;
        w?.addEventListener('statechange', () => go(w));
      });
      return S.ready;
    });
ready.catch(() => {});
S?.addEventListener('controllerchange', () => had && location.reload());
/* hands you a file: through the share sheet where there is one, or as a download */
export async function give(name, text) {
  const f = new File([text], name, { type: 'application/json' });
  if (ios && navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(f);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
