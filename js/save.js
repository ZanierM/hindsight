// Your careers. Kept on this device after every whistle and, where the page is allowed, copied privately to your Claude account,
// so a cleared browser or a different screen doesn't end one.
import { S, C, resetPool, PF, setEpoch } from './core.js';
import * as Z from './season.js';
let db = null,
  mem = {};
const NAME = 'hindsight';
const open = () =>
  db ||
  (db = new Promise((y, n) => {
    let r;
    try {
      r = indexedDB.open(NAME, 1);
    } catch (e) {
      return n(e);
    }
    r.onupgradeneeded = () => {
      r.result.createObjectStore('k');
    };
    r.onsuccess = () => y(r.result);
    r.onerror = () => n(r.error);
    setTimeout(() => n(new Error('slow')), 4000);
  }));
const tx = async (mode, f) => {
  const d = await open();
  return new Promise((y, n) => {
    const t = d.transaction('k', mode),
      q = f(t.objectStore('k'));
    t.oncomplete = () => y(q?.result);
    t.onerror = t.onabort = () => n(t.error);
  });
};
export async function put(k, v) {
  mem[k] = v;
  try {
    await tx('readwrite', s => s.put(v, k));
    return true;
  } catch {
    return false;
  }
}
export async function get(k) {
  try {
    const v = await tx('readonly', s => s.get(k));
    if (v !== undefined) return v;
  } catch {}
  return mem[k];
}
export async function del(k) {
  delete mem[k];
  try {
    await tx('readwrite', s => s.delete(k));
  } catch {}
}
/* photographs stay on the device that took them */
const pk = id => `pic:${S.G.cid}:${id}`;
export const putPic = (id, b) => put(pk(id), b),
  getPic = id => get(pk(id)),
  delPic = id => del(pk(id));
/* only the people who exist are written: the arrays are cut to length on the way in and stretched on the way out */
export function pack() {
  const G = S.G,
    P = {};
  for (const k in G.P) P[k] = G.P[k].slice(0, G.np);
  const { byDay, P: _, ...r } = G;
  return { ...r, P, nat: S.nat };
}
/* the shape a career is written down in. When that changes, the number goes up and a line goes in here that turns the old sort into
   the new sort. Nobody's career is ever thrown away for being old */
export const FORM = 2;
const MOVES = [
  /* 1 to 2: nothing moves. From here on every career says what shape it's in and when it was last checked */
  o => o
];
/* is this a career, or half of one? What's wrong with it, or nothing */
export function wrong(o) {
  try {
    if (!o || typeof o !== 'object') return 'empty';
    if (!(o.day >= 0) || !(o.np > 0) || !o.my || !Array.isArray(o.clubs) || !o.clubs.length || !o.cp || !o.lg)
      return 'pages missing';
    if (o.form > FORM) return 'newer';
    for (const k of ['club', 'ab', 'born', 'fit', 'end']) if (!(o.P?.[k]?.length >= o.np)) return 'players missing';
    if (o.me >= 0 && !o.clubs[o.me]) return 'no club';
    if (!Array.isArray(o.names) || o.names.length < o.np) return 'names missing';
    for (let i = 0; i < o.np; i++) if (o.P.club[i] >= o.clubs.length) return 'players lost';
  } catch (e) {
    return String(e);
  }
  return '';
}
export function unpack(o) {
  const bad = wrong(o);
  if (bad) throw new Error(bad);
  for (let v = o.form || 1; v < FORM; v++) o = MOVES[v - 1](o);
  o.form = FORM;
  setEpoch(o.y0);
  const P = {};
  for (const k in o.P) {
    const a = o.P[k],
      b = new a.constructor(34000);
    b.set(a);
    P[k] = b;
  }
  /* anything people have learnt to remember since this was saved */
  for (const k in PF) P[k] ||= new PF[k](34000);
  const G = { ...o, P };
  S.nat = o.nat;
  delete G.nat;
  S.G = G;
  resetPool();
  Z.index();
  return G;
}
const card = () => {
  const G = S.G,
    k = G.me >= 0 ? C(G.me) : null,
    l = G.my.clubs.at(-1);
  return {
    cid: G.cid,
    at: G.at,
    day: G.day,
    y0: G.y0 ?? null,
    n: G.my.n,
    s: k ? k.s : 'Between jobs',
    kit: k ? k.kit : l ? C(l.c).kit : 'p e k k k',
    w: G.my.hon.length
  };
};
let busy = null,
  again = false;
export async function save() {
  /* half a match isn't a save. It has its own little notebook, below */
  if (!S.G?.my || S.live) return;
  if (busy) {
    again = true;
    return busy;
  }
  busy = (async () => {
    do {
      again = false;
      S.G.cid ||= 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
      S.G.at = Date.now();
      S.G.form = FORM;
      const c = card(),
        o = pack(),
        bad = wrong(o);
      /* never write rubbish over something that works */
      if (bad) {
        S.kept = false;
        console.error('not saved:', bad);
        break;
      }
      const ok = await put(c.cid, o);
      if (ok) await keepOne(c, o);
      S.kept = ok;
      const l = ((await get('list')) || []).filter(x => x.cid !== c.cid);
      l.unshift(c);
      await put('list', l);
    } while (again);
  })();
  const job = busy;
  job.finally(() => {
    if (busy === job) busy = null;
  });
  cloudSoon();
  return busy;
}
/* a match in progress: how it was set up and what you did, which is all it takes to get back to the same minute */
const LIVE = 'live';
export const jot = o => put(LIVE, { ...o, cid: S.G.cid, day: S.G.day, me: S.G.me, at: Date.now() });
export const rip = () => del(LIVE);
export async function jotted() {
  const o = await get(LIVE),
    G = S.G;
  if (!o || !G || o.cid !== G.cid || o.day !== G.day || o.me !== G.me) return null;
  const m = G.cp[o.id]?.m[o.k];
  return m && m[3] < 0 && m[0] === G.day ? o : null;
}
/* copies from earlier on, squeezed: the start of this month and of the one before, and one from before the game last changed */
const shelf = cid => 'old:' + cid;
const asked = globalThis.window ? new Set() : null;
async function keepOne(c, o) {
  try {
    const l = (await get(shelf(c.cid))) || [],
      m = Math.floor(o.day / 30);
    if (l.some(x => x.m === m && x.k !== 'u')) return;
    const b = await bytes(o),
      row = {
        m,
        day: o.day,
        at: o.at,
        s: c.s,
        k: 'ab'.split('').find(k => !l.some(x => x.k === k)) || l.filter(x => x.k !== 'u').sort((x, y) => x.at - y.at)[0].k
      };
    if (await put(shelf(c.cid) + row.k, b)) await put(shelf(c.cid), [...l.filter(x => x.k !== row.k), row]);
  } catch (e) {
    console.warn(e);
  }
}
/* the game's been changed since this was last open: put a copy by first, exactly as it was */
async function before(cid, o) {
  if (o.ver === VER || !asked || asked.has(cid)) return;
  asked.add(cid);
  try {
    const l = (await get(shelf(cid))) || [],
      s = o.me >= 0 ? o.clubs[o.me].s : 'Between jobs';
    if (await put(shelf(cid) + 'u', await bytes(o)))
      await put(shelf(cid), [...l.filter(x => x.k !== 'u'), { m: -1, k: 'u', day: o.day, at: o.at, s, u: 1 }]);
  } catch (e) {
    console.warn(e);
  }
}
/* goes up with every release that changes anything a career depends on */
export const VER = 16;
export const earlier = async cid => ((await get(shelf(cid))) || []).slice().sort((a, b) => b.day - a.day || b.at - a.at);
export async function goBack(cid, k) {
  const b = await get(shelf(cid) + k);
  if (!b) throw new Error('gone');
  return unpack(await unbytes(b));
}
export async function careers() {
  let l = ((await get('list')) || []).slice();
  /* the list went missing and the careers didn't: read their covers again */
  try {
    for (const k of await tx('readonly', s => s.getAllKeys())) {
      const m = /^(c[a-z0-9]{8,})$/.exec(k);
      if (!m || l.some(x => x.cid === k)) continue;
      const o = await get(k);
      if (wrong(o)) continue;
      const c = o.me >= 0 ? o.clubs[o.me] : null;
      l.push({
        cid: k,
        at: o.at || 0,
        day: o.day,
        y0: o.y0,
        n: o.my.n,
        s: c ? c.s : 'Between jobs',
        kit: c ? c.kit : 'p e k k k',
        w: o.my.hon?.length || 0
      });
    }
  } catch {}
  /* older covers didn't say which summer the story started in, so look inside. Once */
  let fixed = 0;
  for (const c of l)
    if (!('y0' in c) && !c.far)
      try {
        c.y0 = (await get(c.cid))?.y0 ?? null;
        fixed = 1;
      } catch {}
  if (fixed)
    await put(
      'list',
      l.filter(c => !c.far)
    );
  return l.sort((a, b) => b.at - a.at);
}
export async function load(c) {
  if (c.far) return cloudRead(c);
  const g = await get(c.cid);
  try {
    if (!g) throw new Error('gone');
    if (!wrong(g)) await before(c.cid, g);
    const G = unpack(g);
    G.ver = VER;
    return G;
  } catch (e) {
    /* it won't open. The newest copy that will is better than nothing, and you get told which one it was */
    if (e.message === 'newer') throw e;
    for (const x of await earlier(c.cid))
      try {
        const G = await goBack(c.cid, x.k);
        G.ver = VER;
        S.saved = { day: x.day, lost: c.day - x.day };
        return G;
      } catch {}
    throw e;
  }
}
export async function bin(c) {
  await del(c.cid);
  for (const k of ['', 'a', 'b', 'u']) await del(shelf(c.cid) + k);
  await put(
    'list',
    ((await get('list')) || []).filter(x => x.cid !== c.cid)
  );
  if (await cloud)
    try {
      for (const s of ['a', 'b']) for (let i = 0; i < 12; i++) await part(c.cid, s + i).delete();
      await meta(c.cid).delete();
    } catch {}
}
// ---------- one squeezed file: the bookkeeping as text, the people as raw numbers
const squeeze = b =>
    'CompressionStream' in window ? new Response(b.stream().pipeThrough(new CompressionStream('gzip'))).blob() : b,
  MAGIC = 0x32475348,
  KINDS = { Int32Array, Uint8Array, Uint16Array, Int16Array, Uint32Array, Int8Array, Float32Array };
export async function bytes(o = pack()) {
  const { P, ...r } = o,
    L = [],
    A = [];
  for (const k in P) {
    const a = P[k];
    L.push([k, a.constructor.name, a.length]);
    A.push(new Uint8Array(a.buffer, a.byteOffset, a.byteLength));
  }
  const js = new TextEncoder().encode(
    JSON.stringify({ L, r }, (k, v) => (ArrayBuffer.isView(v) ? { $: v.constructor.name, d: Array.from(v) } : v))
  );
  return squeeze(new Blob([new Uint32Array([MAGIC, js.length]), js, ...A]));
}
async function unbytes(blob) {
  const h = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  if (h[0] === 31 && h[1] === 139) blob = await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).blob();
  const b = await blob.arrayBuffer(),
    d = new DataView(b);
  if (d.getUint32(0, true) !== MAGIC) throw new Error('not ours');
  const n = d.getUint32(4, true),
    { L, r } = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n)), (k, v) =>
      v && v.$ && KINDS[v.$] ? KINDS[v.$].from(v.d) : v
    );
  let at = 8 + n;
  const P = {};
  for (const [k, t, l] of L) {
    const T = KINDS[t],
      z = l * T.BYTES_PER_ELEMENT;
    P[k] = new T(b.slice(at, at + z));
    at += z;
  }
  return { ...r, P };
}
const b64 = async blob => {
    const u = new Uint8Array(await blob.arrayBuffer());
    let s = '';
    for (let i = 0; i < u.length; i += 24573) s += btoa(String.fromCharCode.apply(null, u.subarray(i, i + 24573)));
    return s;
  },
  un64 = s => {
    const t = atob(s),
      u = new Uint8Array(t.length);
    for (let i = 0; i < u.length; i++) u[i] = t.charCodeAt(i);
    return new Blob([u]);
  };
/* a copy to keep in your own files */
export const text = async () =>
  JSON.stringify({ game: 'Hindsight', club: card().s, manager: S.G.my.n, data: await b64(await bytes()) });
export async function read(file) {
  const o = JSON.parse(await file.text());
  if (o.game !== 'Hindsight') throw new Error('not ours');
  return unpack(await unbytes(un64(o.data)));
}
// ---------- the copy in your account. Two slots, so a half-finished copy never replaces a good one
let cl = null,
  lastAt = 0,
  lastT = 0,
  timer = 0,
  pushing = false;
const PART = 23e4;
export const cloud = (async () => {
  try {
    if (!window.claude?.use) return false;
    const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]),
      id = u && (await u.id());
    if (!d || !id) return false;
    cl = { d, id };
    S.far = true;
    return true;
  } catch {
    return false;
  }
})();
const meta = c => cl.d.doc(`data/users/${cl.id}/${c}`),
  part = (c, k) => meta(c).collection('parts').doc(k);
export async function farCareers() {
  if (!(await cloud)) return [];
  try {
    const s = await cl.d.collection(`data/users/${cl.id}`).get();
    return s.docs.filter(d => d.exists && d.data()?.v === 1).map(d => ({ ...d.data(), cid: d.id, far: 1 }));
  } catch {
    return [];
  }
}
async function cloudRead(c) {
  const t = await Promise.all(Array.from({ length: c.parts }, (_, i) => part(c.cid, c.slot + i).get())),
    s = t.map(x => (x.exists ? x.data().t : '')).join('');
  if (s.length !== c.len) throw new Error('short');
  return unpack(await unbytes(un64(s)));
}
export function cloudSoon(now) {
  if (!cl || (timer && !now)) return;
  clearTimeout(timer);
  timer = setTimeout(
    () => {
      timer = 0;
      push();
    },
    now ? 0 : Math.max(2500, 9e4 - (Date.now() - lastT))
  );
}
async function push() {
  const G = S.G;
  if (!cl || !G?.my || pushing || G.at === lastAt) return;
  /* nor is it one in the cloud */
  if (S.live) return void cloudSoon();
  pushing = true;
  try {
    const at = G.at,
      c = card(),
      s = await b64(await bytes()),
      n = Math.ceil(s.length / PART);
    if (n > 12) return;
    const was = await meta(c.cid).get(),
      slot = was.exists && was.data().slot === 'a' ? 'b' : 'a';
    for (let i = 0; i < n; i++) await part(c.cid, slot + i).set({ t: s.slice(i * PART, (i + 1) * PART) });
    const { cid, ...m } = c;
    await meta(cid).set({ v: 1, ...m, at, slot, parts: n, len: s.length });
    lastAt = at;
    S.farAt = Date.now();
  } catch (e) {
    S.farErr = e?.code || String(e);
  } finally {
    lastT = Date.now();
    pushing = false;
  }
}
