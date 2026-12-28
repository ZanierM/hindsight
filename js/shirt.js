// Real cloth, any club. Three shirts were hung up and photographed (well, rendered) in plain white;
// this paints a kit flat, then prints it into the folds.
export const INK = {
  r: '#d2121b',
  R: '#8f1224',
  m: '#6d1a36',
  b: '#1746a2',
  B: '#131f42',
  u: '#0b3ba8',
  y: '#7dc0ea',
  A: '#1794d8',
  g: '#0f8240',
  G: '#0a4a2c',
  w: '#f7f7f5',
  k: '#17181b',
  o: '#ee6a1c',
  a: '#f3a712',
  Y: '#f8dc1d',
  p: '#4a2683',
  P: '#f2a9c6',
  n: '#5a3826',
  e: '#9aa0a6'
};
const VW = 0.66,
  VH = 0.82,
  MW = 232,
  MH = 288;
let maps = null,
  pics = [],
  ready = null;
export const hex = c => INK[c] || c || '#888';
export const rgb = c => {
  c = hex(c);
  return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
};
export const lum = c => {
  const [r, g, b] = rgb(c).map(v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const kitOf = s => {
  const [p, a, b, c, d] = (s || 'p e w k k').split(' ');
  return { p, a, b, c, d };
};
export const contrast = (a, b) => {
  a = lum(a);
  b = lum(b);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};
// the colour that reads best for a name and number on this kit
export const numberInk = k => {
  const on = 'shvqdlz'.includes(k.p) ? [k.a, k.b] : [k.a];
  let best = 'w',
    bs = 0;
  for (const c of [k.b, 'w', 'k', 'Y', 'r']) {
    const s = Math.min(...on.map(o => contrast(c, o))) * (c === k.b ? 1.5 : c === 'w' || c === 'k' ? 1.1 : 0.7);
    if (s > bs) {
      bs = s;
      best = c;
    }
  }
  return best;
};
// a kit laid flat: x across from the spine, y down from the collar, in metres
export function flat(ctx, S, k, name, num) {
  const X = x => (x + 0.45) * S,
    Y = y => (y + 0.05) * S,
    W = 0.9 * S,
    H = 0.86 * S,
    a = hex(k.a),
    b = hex(k.b),
    box = (x, y, w, h, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(X(x), Y(y), w * S, h * S);
    };
  ctx.fillStyle = a;
  ctx.fillRect(0, 0, W, H);
  const sleeve = c => {
    for (const s of [-1, 1]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(X(s * 0.246), Y(0.02));
      ctx.quadraticCurveTo(X(s * 0.222), Y(0.13), X(s * 0.262), Y(0.245));
      ctx.lineTo(X(s * 0.3), Y(0.45));
      ctx.lineTo(X(s * 0.45), Y(0.4));
      ctx.lineTo(X(s * 0.45), Y(-0.05));
      ctx.closePath();
      ctx.fill();
    }
  };
  if (k.p === 's') {
    for (let i = -4; i <= 4; i++) if (i & 1) box(i * 0.074 - 0.037, -0.05, 0.074, 0.9, b);
  } else if (k.p === 'h') {
    for (let i = 0; i < 9; i += 2) box(-0.45, 0.02 + i * 0.088, 0.9, 0.088, b);
  } else if (k.p === 'v') {
    box(0, -0.05, 0.45, 0.9, b);
  } else if (k.p === 'q') {
    box(0, -0.05, 0.45, 0.36, b);
    box(-0.45, 0.31, 0.45, 0.6, b);
  } else if (k.p === 'b') {
    box(-0.45, 0.2, 0.9, 0.125, b);
  } else if (k.p === 'l') {
    ctx.fillStyle = b;
    ctx.beginPath();
    ctx.moveTo(X(-0.27), Y(-0.02));
    ctx.lineTo(X(-0.13), Y(-0.02));
    ctx.lineTo(X(0.32), Y(0.6));
    ctx.lineTo(X(0.32), Y(0.79));
    ctx.closePath();
    ctx.fill();
  } else if (k.p === 'z') {
    box(-0.095, -0.05, 0.19, 0.9, b);
  } else if (k.p === 'd') {
    ctx.fillStyle = b;
    ctx.beginPath();
    ctx.moveTo(X(-0.45), Y(-0.05));
    ctx.lineTo(X(0.33), Y(-0.05));
    ctx.lineTo(X(-0.33), Y(0.81));
    ctx.lineTo(X(-0.45), Y(0.81));
    ctx.closePath();
    ctx.fill();
  }
  if (k.p === 'c') sleeve(b);
  if (k.p === 'z' || k.p === 'b') sleeve(a);
  if (k.p === 's' || k.p === 'h') {
    /* sleeves carry the pattern across */
  }
  // collar, cuffs and stitching
  const trim = k.p === 'c' ? hex(k.a) : b;
  ctx.lineWidth = 0.017 * S;
  ctx.strokeStyle = trim;
  ctx.beginPath();
  ctx.moveTo(X(-0.094), Y(-0.012));
  ctx.quadraticCurveTo(X(0), Y(0.034), X(0.094), Y(-0.012));
  ctx.stroke();
  ctx.lineWidth = 0.016 * S;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(X(s * 0.415), Y(0.252));
    ctx.lineTo(X(s * 0.316), Y(0.318));
    ctx.stroke();
  }
  ctx.lineWidth = Math.max(1, 0.0018 * S);
  ctx.strokeStyle = 'rgba(0,0,0,.28)';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(X(s * 0.246), Y(0.044));
    ctx.quadraticCurveTo(X(s * 0.222), Y(0.13), X(s * 0.262), Y(0.235));
    ctx.stroke();
  }
  ctx.setLineDash([0.004 * S, 0.003 * S]);
  ctx.strokeStyle = 'rgba(0,0,0,.2)';
  ctx.beginPath();
  ctx.moveTo(X(-0.27), Y(0.722));
  ctx.quadraticCurveTo(X(0), Y(0.739), X(0.27), Y(0.722));
  ctx.stroke();
  ctx.setLineDash([]);
  if (num != null && num !== '') {
    const ink = numberInk(k),
      c = hex(ink),
      busy = 'shvqdlz'.includes(k.p);
    let pc = lum(ink) > 0.4 ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.55)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round';
    if ((busy && contrast(ink, k.a) < 2.6) || (busy && contrast(ink, k.b) < 2.6)) {
      const pan = lum(ink) > 0.4 ? (lum(k.a) < lum(k.b) ? a : b) : lum(k.a) > lum(k.b) ? a : b;
      ctx.fillStyle = pan;
      ctx.fillRect(X(-0.15), Y(0.062), 0.3 * S, 0.4 * S);
      pc = 'rgba(0,0,0,0)';
    }
    if (name) {
      let fs = 0.058 * S;
      ctx.font = `700 ${fs}px "Hind Shirt","Barlow Condensed","Arial Narrow",sans-serif`;
      const nm = name.toUpperCase(),
        sp = 0.004 * S;
      let w = ctx.measureText(nm).width + sp * nm.length;
      const mx = 0.3 * S;
      ctx.save();
      ctx.translate(X(0), Y(0.136));
      if (w > mx) ctx.scale(mx / w, 1);
      if ('letterSpacing' in ctx) ctx.letterSpacing = sp + 'px';
      ctx.fillStyle = c;
      ctx.fillText(nm, 0, 0);
      ctx.restore();
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    }
    ctx.font = `700 ${0.305 * S}px "Hind Shirt","Barlow Condensed","Arial Narrow",sans-serif`;
    ctx.lineWidth = 0.008 * S;
    ctx.strokeStyle = pc;
    ctx.strokeText(String(num), X(0), Y(0.395));
    ctx.fillStyle = c;
    ctx.fillText(String(num), X(0), Y(0.395));
  }
}
/* numbers travel as lines of text, because that is what gets served everywhere */
export async function raw(u) {
  const r = await fetch(u);
  if (!r.ok) throw new Error(u);
  const L = (await r.json()).map(atob),
    n = L.reduce((a, x) => a + x.length, 0),
    o = new Uint8Array(n);
  let k = 0;
  for (const s of L) for (let i = 0; i < s.length; i++) o[k++] = s.charCodeAt(i);
  return o.buffer;
}
export function load(base = 'img/') {
  return (
    ready ||
    (ready = (async () => {
      const b = await raw(base + 'shirts.json');
      maps = new Int16Array(b);
      pics = await Promise.all(
        [1, 2, 3].map(
          i =>
            new Promise((y, n) => {
              const m = new Image();
              m.onload = () => y(m);
              m.onerror = n;
              m.src = `${base}shirt${i}.webp`;
            })
        )
      );
      if (document.fonts)
        await Promise.race([document.fonts.load('700 40px "Hind Shirt"'), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
    })())
  );
}
const cache = new Map(),
  shade = {};
let fl = null;
function light(v, w, h) {
  const key = v + ':' + w;
  if (shade[key]) return shade[key];
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingQuality = 'high';
  x.drawImage(pics[v], 0, 0, w, h);
  return (shade[key] = x.getImageData(0, 0, w, h).data);
}
/* w: pixels across. Returns a canvas; ask for the same shirt twice and you get the same one. */
export function shirt(kit, name, num, w = 240, v = 0) {
  const id = [kit, name, num, w, v].join('|');
  if (cache.has(id)) return cache.get(id);
  const k = typeof kit === 'string' ? kitOf(kit) : kit,
    h = Math.round((w * VH) / VW),
    L = light(v, w, h),
    S = Math.max(420, Math.min(900, w * 1.75)),
    tw = Math.ceil(0.9 * S),
    th = Math.ceil(0.86 * S);
  fl = fl || document.createElement('canvas');
  if (fl.width < tw || fl.height < th) {
    fl.width = tw;
    fl.height = th;
  }
  const f = fl.getContext('2d', { willReadFrequently: true });
  f.clearRect(0, 0, fl.width, fl.height);
  flat(f, S, k, name, num);
  const T = f.getImageData(0, 0, tw, th).data;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const o = c.getContext('2d'),
    im = o.createImageData(w, h),
    D = im.data,
    off = v * MW * MH * 2,
    Q = 0.25 / 32000,
    inner = rgb(k.a).map(q => q * 0.42);
  const sx = MW / w,
    sy = MH / h;
  for (let y = 0; y < h; y++) {
    const my = Math.max(0, Math.min(MH - 1.001, (y + 0.5) * sy - 0.5)),
      y0 = my | 0,
      fy = my - y0,
      Yp = ((y + 0.5) / h) * VH - 0.035;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4,
        al = L[i + 3];
      if (!al) continue;
      const mx = Math.max(0, Math.min(MW - 1.001, (x + 0.5) * sx - 0.5)),
        x0 = mx | 0,
        fx = mx - x0,
        p = off + (y0 * MW + x0) * 2,
        p1 = p + 2,
        p2 = p + MW * 2,
        p3 = p2 + 2,
        a = (1 - fx) * (1 - fy),
        b = fx * (1 - fy),
        cc = (1 - fx) * fy,
        d = fx * fy;
      const du = (maps[p] * a + maps[p1] * b + maps[p2] * cc + maps[p3] * d) * Q,
        dv = (maps[p + 1] * a + maps[p1 + 1] * b + maps[p2 + 1] * cc + maps[p3 + 1] * d) * Q;
      let r, g, bl;
      if (maps[p] & 1) {
        [r, g, bl] = inner;
      } else {
        const u = Math.max(0, Math.min(tw - 1.01, (((x + 0.5) / w - 0.5) * VW + du + 0.45) * S - 0.5)),
          q = Math.max(0, Math.min(th - 1.01, (Yp + dv + 0.05) * S - 0.5)),
          u0 = u | 0,
          q0 = q | 0,
          fu = u - u0,
          fq = q - q0,
          t = (q0 * tw + u0) * 4,
          t2 = t + tw * 4,
          A = (1 - fu) * (1 - fq),
          B = fu * (1 - fq),
          C = (1 - fu) * fq,
          E = fu * fq;
        r = T[t] * A + T[t + 4] * B + T[t2] * C + T[t2 + 4] * E;
        g = T[t + 1] * A + T[t + 5] * B + T[t2 + 1] * C + T[t2 + 5] * E;
        bl = T[t + 2] * A + T[t + 6] * B + T[t2 + 2] * C + T[t2 + 6] * E;
      }
      const s = L[i] / 205,
        sp = L[i + 1] * 0.62;
      D[i] = r * s + sp;
      D[i + 1] = g * s + sp;
      D[i + 2] = bl * s + sp;
      D[i + 3] = al;
    }
  }
  o.putImageData(im, 0, 0);
  if (cache.size > 160) cache.delete(cache.keys().next().value);
  cache.set(id, c);
  return c;
}
