// The match, seen from the crane behind your goal. No library: one skinned body drawn twenty-three times, a ball, a ground and some weather.
import { program, persp, look, mul } from './gl.js';
import { build, boards } from './ground.js';
import { kitOf, hex, rgb, lum, contrast, numberInk, raw } from './shirt.js';
import { hash, clamp } from './core.js';
import { EV } from './match.js';
import { thump } from './sound.js';
const NB = 19,
  TW = 64,
  MEN = 23,
  PI = Math.PI,
  lerp = (a, b, t) => a + (b - a) * t,
  ss = t => t * t * (3 - 2 * t),
  Lc = c => rgb(c).map(v => (v / 255) ** 2.2),
  SH = new Set([EV.GOAL, EV.SAVE, EV.WIDE, EV.POST, EV.BLOCK]);
const PALE = [
    ['#e3b394', 3],
    ['#d29c7a', 3],
    ['#b87f5c', 2],
    ['#8f5d3f', 2],
    ['#6a412b', 2],
    ['#4a2c1d', 2]
  ],
  HAIR = ['#16110e', '#241812', '#1c1512', '#0e0c0b', '#3a2618', '#6b4a2a', '#a98350'], // the first four suit anybody
  BOOT = ['#e6e6e0', '#15161a', '#c8f018', '#ff5a1f', '#ff5fa8', '#2f8fff', '#1a1b20', '#e2362c'];
let lib = null;
const img = u =>
  new Promise((y, n) => {
    const m = new Image();
    m.onload = () => y(m);
    m.onerror = () => n(new Error(u));
    m.src = u;
  });
const assets = () =>
  (lib ||= (async () => {
    const [pb, mb, crowd] = await Promise.all([raw('img/player.json'), raw('img/mini.json'), img('img/crowd.webp')]);
    const dv = new DataView(pb),
      hl = dv.getUint32(0, true),
      hd = JSON.parse(new TextDecoder().decode(new Uint8Array(pb, 4, hl))),
      n = hd.nv;
    let o = 4 + hl;
    const ps = new Int16Array(pb, o, n * 3);
    o += n * 6;
    const nr = new Int8Array(pb, o, n * 3);
    o += n * 3 + n * 2;
    const pt = new Uint8Array(pb, o, n * 3);
    o += n * 3;
    const wt = new Uint8Array(pb, o, n);
    o += n;
    if ((o - 4 - hl) & 1) o++;
    const ix = new Uint16Array(pb, o, hd.nt * 3);
    o += hd.nt * 6;
    const v = new Float32Array(n * 10);
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) {
        v[i * 10 + k] = ps[i * 3 + k] / 8192;
        v[i * 10 + 3 + k] = nr[i * 3 + k] / 127;
        v[i * 10 + 6 + k] = pt[i * 3 + k];
      }
      v[i * 10 + 9] = wt[i] / 255;
    }
    const clips = {};
    for (const c of hd.clips) {
      const q = new Int16Array(pb, o, c.f * NB * 4);
      o += c.f * NB * 8;
      const y = new Int16Array(pb, o, c.f);
      o += c.f * 2;
      clips[c.n] = { ...c, q: Float32Array.from(q, x => x / 32767), y: Float32Array.from(y, x => x / 8192) };
    }
    const md = new DataView(mb),
      mv = md.getUint32(0, true),
      mt = md.getUint32(4, true),
      mp = new Int16Array(mb, 8, mv * 3),
      mn = new Int8Array(mb, 8 + mv * 6, mv * 3),
      mc = new Uint8Array(mb, 8 + mv * 9, mv);
    let q = 8 + mv * 10;
    if ((mv * 10) & 1) q++;
    const mi = new Uint16Array(mb, q, mt * 3),
      CO = [
        [0.012, 0.014, 0.022],
        [0.01, 0.009, 0.008],
        [0.03, 0.033, 0.044],
        [0.01, 0.011, 0.014],
        [0.008, 0.008, 0.008],
        [0.42, 0.25, 0.17]
      ],
      m9 = new Float32Array(mv * 9);
    for (let i = 0; i < mv; i++) {
      /* he was modelled z-up, facing away */ m9[i * 9] = mp[i * 3] / 8192;
      m9[i * 9 + 1] = mp[i * 3 + 2] / 8192;
      m9[i * 9 + 2] = -mp[i * 3 + 1] / 8192;
      m9[i * 9 + 3] = mn[i * 3] / 127;
      m9[i * 9 + 4] = mn[i * 3 + 2] / 127;
      m9[i * 9 + 5] = -mn[i * 3 + 1] / 127;
      for (let k = 0; k < 3; k++) m9[i * 9 + 6 + k] = CO[mc[i]][k];
    }
    if (document.fonts)
      await Promise.race([document.fonts.load('700 40px "Hind Shirt"'), new Promise(r => setTimeout(r, 1200))]).catch(() => {});
    return { hd, v, ix, clips, crowd, m9, mi };
  })());
const gkKit = k => {
  const a = kitOf(k).a,
    o = ['Y', 'g', 'o', 'k', 'A', 'P'].map(c => [c, contrast(a, c)]).sort((x, y) => y[1] - x[1])[0][0];
  return `p ${o} k ${o === 'k' ? 'k' : o} ${o}`;
};
export class View {
  isGL = true;
  static async make(cv, o) {
    const gl = cv.getContext('webgl2', { antialias: true, alpha: false, stencil: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('no webgl2');
    const a = await assets(),
      v = new View();
    v.init(cv, gl, a, o);
    return v;
  }
  init(cv, gl, a, o) {
    Object.assign(this, {
      cv,
      gl,
      a,
      o,
      t: 0,
      dead: 0,
      scale: 1,
      mode: 'drift',
      up: 0,
      upT: 0,
      away: 0,
      awayT: 0,
      bulge: [0, 0, 0, 0],
      end: -1,
      bt: [0, 0]
    });
    const g = this;
    g.pr = {};
    for (const k of ['ground', 'stad', 'man', 'shade', 'solid', 'net', 'glow', 'sky', 'rain']) g.pr[k] = program(gl, k);
    g.buffers();
    g.kits();
    g.lights();
    g.size();
    g.ro = new ResizeObserver(() => g.size());
    g.ro.observe(cv);
    g.men = Array.from({ length: MEN }, (_, i) => ({
      x: 0,
      z: 0,
      ox: 0,
      oz: 0,
      s: 0,
      h: i < 11 ? PI : 0,
      c: 'idle',
      p: 'idle',
      mix: 1,
      ph: Math.random(),
      pp: 0,
      act: null,
      on: 1,
      tx: 0,
      tz: 0,
      face: null,
      jump: 0,
      sx: 0,
      sz: 0
    }));
    g.ball = { x: 0, y: 0.11, z: 0, r: [1, 0, 0, 0, 1, 0, 0, 0, 1], vis: 1 };
    g.cam = { e: [0, 26, 62], c: [0, 0, 0], f: 0.75 };
    g.wantCam = null;
    g.bones = new Float32Array(TW * 4 * MEN);
    g.qa = new Float32Array(NB * 4);
    g.qb = new Float32Array(NB * 4);
    g.colours();
    const f = n => {
      if (g.dead) return;
      g.raf = requestAnimationFrame(f);
      if (g.manual) return;
      const dt = Math.min(0.05, (n - (g.last || n)) / 1000);
      g.last = n;
      g.pace(n);
      if (window.HINDFAST) for (let i = 0; i < window.HINDFAST; i++) g.tick(1 / 30);
      else g.tick(dt);
      g.draw();
    };
    g.raf = requestAnimationFrame(f);
    cv.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      if (g.dead) return;
      g.dead = 1;
      cancelAnimationFrame(g.raf);
      const r = g.res;
      g.res = null;
      o.lost?.();
      r?.('skip');
    });
  }
  pace(n) {
    if (window.HINDFAST) return;
    const d = n - (this.ln || n);
    this.ln = n;
    if (d > 0 && d < 400) {
      this.av = lerp(this.av || 16, d, 0.05);
      this.cnt = (this.cnt || 0) + 1;
      if (this.cnt > 50 && this.av > 30 && this.scale > 0.55) {
        this.scale *= 0.82;
        this.cnt = 0;
        this.size();
      }
    }
  }
  size() {
    const r = this.cv.getBoundingClientRect(),
      d = Math.min(2.25, devicePixelRatio || 1, Math.sqrt(2.6e6 / Math.max(1, r.width * r.height))) * this.scale;
    const w = Math.max(16, Math.round(r.width * d)),
      h = Math.max(16, Math.round(r.height * d));
    if (w !== this.cv.width || h !== this.cv.height) {
      this.cv.width = w;
      this.cv.height = h;
    }
    this.asp = w / h;
  }
  V(x, y) {
    return this.o.me ? [34 - y, x - 52.5] : [y - 34, 52.5 - x];
  } // engine metres to ours
  buffers() {
    const gl = this.gl,
      { a } = this,
      mk = (d, t = gl.ARRAY_BUFFER) => {
        const b = gl.createBuffer();
        gl.bindBuffer(t, b);
        gl.bufferData(t, d, gl.STATIC_DRAW);
        return b;
      },
      vao = f => {
        const v = gl.createVertexArray();
        gl.bindVertexArray(v);
        f();
        gl.bindVertexArray(null);
        return v;
      },
      at = (l, n, s, o) => {
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, n, gl.FLOAT, false, s * 4, o * 4);
      };
    this.vMan = vao(() => {
      mk(a.v);
      at(0, 3, 10, 0);
      at(1, 3, 10, 3);
      at(2, 3, 10, 6);
      at(3, 1, 10, 9);
      mk(a.ix, gl.ELEMENT_ARRAY_BUFFER);
    });
    this.nMan = a.ix.length;
    this.vMini = vao(() => {
      mk(a.m9);
      at(0, 3, 9, 0);
      at(1, 3, 9, 3);
      at(2, 3, 9, 6);
      mk(a.mi, gl.ELEMENT_ARRAY_BUFFER);
    });
    this.nMini = a.mi.length;
    const G = 150,
      gr = new Float32Array([-G, 0, -G, G, 0, -G, G, 0, G, -G, 0, -G, G, 0, G, -G, 0, G]);
    this.vGround = vao(() => {
      mk(gr);
      at(0, 3, 3, 0);
    });
    const st = (this.st = build(this.o.cap, this.o.seed | 0));
    this.vStad = vao(() => {
      mk(st.P);
      at(0, 3, 3, 0);
      mk(st.N);
      at(1, 3, 3, 0);
      mk(st.T);
      at(2, 3, 3, 0);
      mk(st.M);
      at(3, 1, 1, 0);
    });
    this.vQuad = vao(() => {
      mk(new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]));
      at(0, 2, 2, 0);
    });
    this.vNone = gl.createVertexArray();
    // ball, posts and flags
    const S = [],
      tri = (p, n, c) => S.push(...p, ...n, ...c),
      sph = (R, c, U = 20, W = 12) => {
        const f = (i, j) => {
          const u = (i / U) * 2 * PI,
            v = (j / W) * PI,
            n = [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)];
          tri(
            n.map(q => q * R),
            n,
            c
          );
        };
        for (let i = 0; i < U; i++)
          for (let j = 0; j < W; j++) {
            f(i, j);
            f(i + 1, j);
            f(i + 1, j + 1);
            f(i, j);
            f(i + 1, j + 1);
            f(i, j + 1);
          }
      };
    sph(0.115, [1, 1, 1]);
    this.nBall = S.length / 9;
    const cyl = (p, q, r, c, K = 10) => {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
        l = Math.hypot(...d),
        z = d.map(v => v / l),
        x = Math.abs(z[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
        y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]],
        yl = Math.hypot(...y).valueOf(),
        Y = y.map(v => v / yl),
        X = [Y[1] * z[2] - Y[2] * z[1], Y[2] * z[0] - Y[0] * z[2], Y[0] * z[1] - Y[1] * z[0]];
      const f = (i, e) => {
        const a_ = (i / K) * 2 * PI,
          n = X.map((v, k) => v * Math.cos(a_) + Y[k] * Math.sin(a_));
        tri(
          n.map((v, k) => v * r + (e ? q[k] : p[k])),
          n,
          c
        );
      };
      for (let i = 0; i < K; i++) {
        f(i, 0);
        f(i + 1, 0);
        f(i + 1, 1);
        f(i, 0);
        f(i + 1, 1);
        f(i, 1);
      }
    };
    const W = [0.86, 0.88, 0.9],
      D = [0.3, 0.31, 0.33];
    for (const e of [-1, 1]) {
      const Z = e * 52.5;
      cyl([-3.72, 0, Z], [-3.72, 2.5, Z], 0.06, W);
      cyl([3.72, 0, Z], [3.72, 2.5, Z], 0.06, W);
      cyl([-3.78, 2.5, Z], [3.78, 2.5, Z], 0.06, W);
      for (const s of [-1, 1]) {
        cyl([s * 3.72, 2.5, Z], [s * 3.72, 2.35, Z + e * 1.3], 0.022, D);
        cyl([s * 3.72, 2.35, Z + e * 1.3], [s * 3.72, 0, Z + e * 2.1], 0.022, D);
        cyl([s * 34, 0, Z], [s * 34, 1.5, Z], 0.018, [0.85, 0.85, 0.3]);
      }
      cyl([-3.72, 0.02, Z + e * 2.1], [3.72, 0.02, Z + e * 2.1], 0.022, D);
    }
    const nb = S.length / 9;
    for (const e of [-1, 1])
      for (const s of [-1, 1]) {
        const Z = e * 52.5,
          x = s * 34,
          c = [0.75, 0.06, 0.05];
        tri([x, 1.5, Z], [0, 0, 1], c);
        tri([x + s * 0.45, 1.36, Z + 0.05], [0, 0, 1], c);
        tri([x, 1.18, Z], [0, 0, 1], c);
      }
    this.nFix = S.length / 9 - this.nBall;
    this.vSolid = vao(() => {
      mk(new Float32Array(S));
      at(0, 3, 9, 0);
      at(1, 3, 9, 3);
      at(2, 3, 9, 6);
    });
    // one goal net, drawn at both ends: z is depth behind the line
    const N = [],
      face = (f, U, W, su, sv) => {
        for (let i = 0; i < U; i++)
          for (let j = 0; j < W; j++) {
            const v = (a_, b) => {
              const u = (i + a_) / U,
                w = (j + b) / W;
              N.push(...f(u, w), u * su, w * sv);
            };
            v(0, 0);
            v(1, 0);
            v(1, 1);
            v(0, 0);
            v(1, 1);
            v(0, 1);
          }
      };
    const dep = y => 2.1 - 0.8 * clamp(y / 2.35, 0, 1);
    face((u, w) => [-3.72 + 7.44 * u, 2.35 * w, dep(2.35 * w)], 16, 8, 7.44, 2.5);
    face((u, w) => [-3.72 + 7.44 * u, 2.5 - 0.15 * w, 1.3 * w], 8, 2, 7.44, 1.3);
    for (const s of [-1, 1])
      face(
        (u, w) => {
          const y = lerp(2.5, 2.35, u) * w;
          return [s * 3.72, y, dep(y) * u];
        },
        4,
        5,
        2,
        2.5
      );
    this.nNet = N.length / 5;
    this.vNet = [-1, 1].map(e =>
      vao(() => {
        const M = N.slice();
        for (let i = 0; i < M.length; i += 5) M[i + 2] *= e;
        mk(new Float32Array(M));
        at(0, 3, 5, 0);
        at(1, 2, 5, 3);
      })
    );
    // textures
    const tex = (f, rep) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      f();
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      const x = gl.getExtension('EXT_texture_filter_anisotropic');
      if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      return t;
    };
    const Q = 256,
      nd = new Uint8Array(Q * Q * 4);
    for (let ch = 0; ch < 3; ch++) {
      const L = [8, 16, 32, 64, 128].slice(ch),
        W2 = L.map((_, k) => 1 / (1 + k * 0.55)),
        g = L.map((l, k) => Float32Array.from({ length: l * l }, () => Math.random()));
      let tw = 0;
      for (const w of W2) tw += w;
      for (let y = 0; y < Q; y++)
        for (let x = 0; x < Q; x++) {
          let s = 0;
          L.forEach((l, k) => {
            const u = (x / Q) * l,
              v = (y / Q) * l,
              i = u | 0,
              j = v | 0,
              a_ = ss(u - i),
              b = ss(v - j),
              i1 = (i + 1) % l,
              j1 = (j + 1) % l,
              h = g[k];
            s += W2[k] * lerp(lerp(h[j * l + i], h[j * l + i1], a_), lerp(h[j1 * l + i], h[j1 * l + i1], a_), b);
          });
          nd[(y * Q + x) * 4 + ch] = clamp(((s / tw - 0.5) * 2.1 + 0.5) * 255, 0, 255);
        }
    }
    this.tNoise = tex(() => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, Q, Q, 0, gl.RGBA, gl.UNSIGNED_BYTE, nd), 1);
    this.tCrowd = tex(() => {
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, a.crowd);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    });
    this.tBoard = tex(() =>
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, boards(this.o.club, this.o.night, this.o.seed % 7))
    );
    this.tBone = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.tBone);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, TW, MEN);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  }
  kits() {
    const gl = this.gl,
      o = this.o,
      Z = 256;
    this.kk = [kitOf(o.kits[0]), kitOf(o.kits[1])];
    this.gk = [kitOf(gkKit(o.kits[0])), kitOf(gkKit(o.kits[1]))];
    if (this.gk[0].a === this.gk[1].a) this.gk[1] = kitOf(this.gk[0].a === 'g' ? 'p o k o o' : 'p g k g g');
    this.ref = kitOf(lum(this.kk[0].a) < 0.06 || lum(this.kk[1].a) < 0.06 ? 'p Y k k k' : 'p k k k k');
    if (!this.tKit) {
      this.tKit = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tKit);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 7, gl.RGBA8, Z, Z, MEN);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    const c = document.createElement('canvas');
    c.width = c.height = Z;
    const x = c.getContext('2d', { willReadFrequently: true });
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tKit);
    for (let i = 0; i < MEN; i++) {
      const s = i < 11 ? 0 : 1,
        k = i === 22 ? this.ref : i % 11 ? this.kk[s] : this.gk[s],
        p = i === 22 ? -1 : o.xi[s][i % 11];
      this.paint(x, Z, k, i === 22 || p < 0 ? '' : o.num(p), i === 22 || p < 0 ? '' : o.nm(p));
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, Z, Z, 1, gl.RGBA, gl.UNSIGNED_BYTE, c);
    }
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  }
  paint(x, Z, k, no, nm) {
    const a = hex(k.a),
      b = hex(k.b),
      mx = Z / 2 / 0.62,
      my = Z / 0.66;
    x.fillStyle = a;
    x.fillRect(0, 0, Z, Z);
    for (const h of [0, 1]) {
      x.save();
      x.beginPath();
      x.rect((h * Z) / 2, 0, Z / 2, Z);
      x.clip();
      x.translate((h * Z) / 2 + Z / 4, 0);
      const R = (u, v, w, q) => x.fillRect(u * mx, v * my, w * mx, q * my),
        f = h ? 1 : -1;
      x.fillStyle = b;
      if (k.p === 's')
        for (let i = -4; i < 5; i++) {
          if (i & 1) R(i * 0.075 - 0.0375, 0, 0.075, 0.7);
        }
      else if (k.p === 'h') for (let i = 0; i < 4; i++) R(-0.32, 0.08 + i * 0.17, 0.64, 0.085);
      else if (k.p === 'v') R(f > 0 ? 0 : -0.32, 0, 0.32, 0.7);
      else if (k.p === 'q') {
        R(f > 0 ? 0 : -0.32, 0, 0.32, 0.33);
        R(f > 0 ? -0.32 : 0, 0.33, 0.32, 0.4);
      } else if (k.p === 'b') R(-0.32, 0.2, 0.64, 0.12);
      else if (k.p === 'z') R(-0.095, 0, 0.19, 0.7);
      else if (k.p === 'c') {
        R(-0.32, 0, 0.115, 0.42);
        R(0.205, 0, 0.12, 0.42);
      } else if (k.p === 'l' || k.p === 'd') {
        x.beginPath();
        x.moveTo(-0.32 * f * mx, 0);
        x.lineTo((k.p === 'd' ? 0.3 : -0.12) * f * mx, 0);
        x.lineTo((k.p === 'd' ? -0.32 : 0.32) * f * mx, 0.66 * my);
        x.lineTo((k.p === 'd' ? -0.32 : 0.2) * f * mx, 0.66 * my);
        x.fill();
      }
      if (h && no !== '') {
        const ink = numberInk(k),
          busy = 'shvqdlz'.includes(k.p) && Math.min(contrast(ink, k.a), contrast(ink, k.b)) < 2.6;
        if (busy) {
          x.fillStyle = lum(ink) > 0.4 ? (lum(k.a) < lum(k.b) ? a : b) : lum(k.a) > lum(k.b) ? a : b;
          R(-0.125, 0.1, 0.25, 0.33);
        }
        x.fillStyle = hex(ink);
        x.textAlign = 'center';
        x.textBaseline = 'alphabetic';
        x.scale(mx / my, 1);
        x.font = `700 ${0.27 * my}px "Hind Shirt", "Arial Narrow", sans-serif`;
        x.fillText(String(no), 0, 0.405 * my);
        x.font = `700 ${0.062 * my}px "Hind Shirt", "Arial Narrow", sans-serif`;
        x.fillText(String(nm).toUpperCase().slice(0, 13), 0, 0.155 * my);
      }
      x.restore();
    }
  }
  names(xi) {
    this.o.xi = xi;
    this.kits();
    this.colours();
  }
  colours() {
    const o = this.o,
      B = this.bones,
      put = (i, c, v, w = 0) => {
        const q = (i * TW + c) * 4;
        B[q] = v[0];
        B[q + 1] = v[1];
        B[q + 2] = v[2];
        B[q + 3] = w;
      };
    let bag = [];
    PALE.forEach(([c, n]) => {
      for (let i = 0; i < n; i++) bag.push(c);
    });
    for (let i = 0; i < MEN; i++) {
      const s = i < 11 ? 0 : 1,
        p = i === 22 ? 777 : o.xi[s][i % 11],
        k = i === 22 ? this.ref : i % 11 ? this.kk[s] : this.gk[s],
        hr = hash(p, 63),
        tone = Math.floor(hash(p, 61) * bag.length);
      put(i, 58, Lc(k.c));
      put(i, 59, Lc(k.d));
      put(i, 60, Lc(BOOT[Math.floor(hash(p, 64) * BOOT.length)]));
      put(i, 61, Lc(bag[tone]), hr < 0.22 ? -0.003 : hr > 0.86 ? 0.016 : 0.003 + (hr - 0.22) * 0.01);
      put(i, 62, hr < 0.22 ? Lc(bag[tone]).map(v => v * 0.62) : Lc(HAIR[Math.floor(hash(p, 62) * (tone < 6 ? HAIR.length : 4))]));
      put(i, 63, [i, 0, i % 11 === 0 && i < 22 ? 1 : 0]);
    }
  }
  lights() {
    const n = this.o.night,
      g = this,
      d = [
        [0.52, 0.66, -0.54],
        [-0.52, 0.66, -0.54],
        [0.52, 0.66, 0.54],
        [-0.52, 0.66, 0.54]
      ].map(v => {
        const l = Math.hypot(...v);
        return v.map(x => x / l);
      });
    if (n) {
      g.L = d;
      g.Lc = d.map((_, i) => (i < 2 ? [0.5, 0.52, 0.55, 0] : [0.4, 0.41, 0.43, 0]));
      g.sky = [0.13, 0.15, 0.19];
      g.gnd = [0.035, 0.055, 0.035];
      g.fog = [0.018, 0.023, 0.034];
      g.fogD = this.o.rain ? 3.2e-5 : 1.1e-5;
      g.expo = 1.06;
      g.skT = [0.0035, 0.0055, 0.012];
      g.skL = [0.016, 0.021, 0.034];
      g.sha = 0.3;
    } else {
      const w = [-0.62, 0.5, 0.35],
        l = Math.hypot(...w);
      g.L = [w.map(x => x / l), d[1], d[2], d[3]];
      const rn = this.o.rain;
      g.Lc = [
        rn ? [0.34, 0.35, 0.37, 0] : [1.15, 1.02, 0.84, 0],
        [0.06, 0.06, 0.07, 0],
        [0.05, 0.05, 0.06, 0],
        [0.05, 0.05, 0.06, 0]
      ];
      g.sky = rn ? [0.52, 0.56, 0.62] : [0.42, 0.52, 0.68];
      g.gnd = [0.13, 0.15, 0.11];
      g.fog = rn ? [0.42, 0.45, 0.49] : [0.55, 0.64, 0.76];
      g.fogD = rn ? 2.4e-5 : 6e-6;
      g.expo = 0.92;
      g.skT = rn ? [0.36, 0.4, 0.45] : [0.2, 0.38, 0.72];
      g.skL = rn ? [0.52, 0.55, 0.58] : [0.66, 0.76, 0.86];
      g.sha = rn ? 0.2 : 0.52;
    }
  }
  dispose() {
    this.dead = 1;
    cancelAnimationFrame(this.raf);
    this.ro?.disconnect();
    this.res?.('skip');
    const x = this.gl.getExtension('WEBGL_lose_context');
    setTimeout(() => x?.loseContext(), 60);
  }
  // ---------- the play, laid out on a clock
  plan(F, a, b) {
    const T = [0],
      X = [],
      Z = [],
      seg = [];
    for (let i = a; i <= b; i++) {
      const f = F[i],
        x = new Float32Array(22),
        z = new Float32Array(22);
      for (let j = 0; j < 22; j++) {
        const v = this.V(f.px[j], f.py[j]);
        x[j] = v[0];
        z[j] = v[1];
      }
      X.push(x);
      Z.push(z);
    }
    for (let i = 1; i < X.length; i++) {
      const p = F[a + i - 1],
        q = F[a + i],
        e = q.e,
        from = p.h,
        to = q.h,
        B0 = this.V(p.bx, p.by),
        B1 = this.V(q.bx, q.by),
        d = Math.hypot(B1[0] - B0[0], B1[1] - B0[1]),
        r1 = hash((q.t * 10) | 0, 7),
        r2 = hash((q.t * 10) | 0, 8),
        s = { e, from, to, b0: B0, b1: B1, d, loft: 0, z0: 0.11, z1: 0.11, hold: 0, after: 0 };
      let D = q.dt || 0.5;
      if (SH.has(e)) {
        s.k = 'shot';
        const en = Math.sign(B1[1]) || 1,
          hd = q.x?.head;
        s.end = en;
        s.head = hd;
        s.z0 = hd ? 2.15 : 0.11;
        s.hold = q.x?.pen ? 0.9 : 0.16;
        let zz = 0.25 + r1 * 1.85;
        if (e === EV.GOAL) {
          s.b1 = [clamp(B1[0], -3.45, 3.45), en * 52.5];
          s.after = 1.75;
        } else if (e === EV.SAVE) {
          s.b1 = [clamp(B1[0], -3.3, 3.3), en * 51.7];
          zz = 0.3 + r1 * 1.6;
        } else if (e === EV.WIDE) {
          const over = r1 < 0.42;
          s.b1 = [over ? B1[0] * 0.42 : B1[0] * 1.02, en * 53.2];
          zz = over ? 2.95 + r2 * 2.2 : 0.3 + r2 * 2.4;
          s.after = 7;
        } else if (e === EV.POST) {
          s.b1 = [Math.sign(B1[0] || 1) * 3.72, en * 52.4];
          zz = 0.4 + r1 * 1.9;
          s.after = -5;
        } else {
          zz = 0.7;
        }
        const dd = Math.hypot(s.b1[0] - B0[0], s.b1[1] - B0[1]);
        s.z1 = zz;
        s.loft = dd > 20 && !hd ? 0.35 : 0.08;
        s.tb = Math.max(0.3, dd / (hd ? 15 : 24.5));
        D = s.hold + s.tb;
      } else if (e === EV.CROSS) {
        s.k = 'pass';
        s.long = 1;
        const nx = F[a + i + 1];
        s.loft = 1.5 + d * 0.055;
        s.z1 = nx?.x?.head ? 2.15 : 0.3;
        s.tb = d / 17 + 0.12;
        s.hold = 0.22;
        D = s.hold + s.tb;
      } else if (e === EV.CLEAR) {
        s.k = 'pass';
        s.long = 1;
        s.loft = 2.5 + d * 0.06;
        s.tb = d / 17 + 0.25;
        s.hold = 0.06;
        D = s.hold + s.tb;
      } else if (from !== to && d > 3.2 && [EV.PASS, EV.THRU, EV.LOST, EV.WON, EV.THROW].includes(e)) {
        s.k = 'pass';
        const lg = d > 27;
        s.long = lg;
        s.loft = lg ? Math.min(5, (d - 16) * 0.17) : 0;
        s.tb = d / (lg ? 17.5 : 14.5) + 0.06;
        s.hold = clamp(D - s.tb, 0.04, 1.15);
        D = s.hold + s.tb;
      } else {
        s.k = 'run';
        D = clamp(D, 0.35, 2.2);
        if (e === EV.LOST && from !== to) s.tackle = to;
      }
      s.t0 = T.at(-1);
      s.t1 = s.t0 + D;
      s.tk = s.t0 + s.hold;
      T.push(s.t1);
      seg.push(s);
    }
    const n = X.length,
      VX = X.map(() => new Float32Array(22)),
      VZ = X.map(() => new Float32Array(22));
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 22; j++) {
        const a_ = Math.max(0, i - 1),
          b_ = Math.min(n - 1, i + 1),
          dt = T[b_] - T[a_] || 1;
        let vx = (X[b_][j] - X[a_][j]) / dt,
          vz = (Z[b_][j] - Z[a_][j]) / dt;
        const v = Math.hypot(vx, vz),
          m = v > 8 ? 8 / v : 1;
        VX[i][j] = vx * m;
        VZ[i][j] = vz * m;
      }
    return { F, a, b, T, X, Z, VX, VZ, seg, on: F[b].on, dur: T.at(-1), n };
  }
  at(P, j, t) {
    const { T, X, Z, VX, VZ, n } = P;
    if (t <= 0) return [X[0][j] + VX[0][j] * t, Z[0][j] + VZ[0][j] * t];
    if (t >= P.dur) {
      const u = 1 - Math.exp(-(t - P.dur) * 1.4);
      return [X[n - 1][j] + (VX[n - 1][j] * u) / 1.4, Z[n - 1][j] + (VZ[n - 1][j] * u) / 1.4];
    }
    let i = 0;
    while (i < n - 2 && T[i + 1] < t) i++;
    const D = T[i + 1] - T[i],
      u = (t - T[i]) / D,
      u2 = u * u,
      u3 = u2 * u,
      a = 2 * u3 - 3 * u2 + 1,
      b = u3 - 2 * u2 + u,
      c = -2 * u3 + 3 * u2,
      d = u3 - u2;
    return [
      a * X[i][j] + b * D * VX[i][j] + c * X[i + 1][j] + d * D * VX[i + 1][j],
      a * Z[i][j] + b * D * VZ[i][j] + c * Z[i + 1][j] + d * D * VZ[i + 1][j]
    ];
  }
  ballAt(P, t, out) {
    const S = P.seg;
    if (!S.length) {
      const v = this.V(P.F[P.a].bx, P.F[P.a].by);
      out.x = v[0];
      out.y = 0.11;
      out.z = v[1];
      return null;
    }
    let s = S[S.length - 1];
    for (const q of S)
      if (t < q.t1) {
        s = q;
        break;
      }
    const glue = (j, tt) => {
      const m = this.men[j],
        p = this.at(P, j, tt),
        f = 0.42 + Math.min(0.35, (m?.s || 0) * 0.05) + 0.12 * Math.sin((m?.ph || 0) * 12.566);
      return [p[0] + Math.sin(m.h) * f, p[1] + Math.cos(m.h) * f];
    };
    if (s.k === 'run') {
      const h = s.tackle != null && t > s.t1 - 0.12 ? s.to : s.from,
        g = glue(h, t),
        e = Math.min(1, Math.max(0, (s.t1 - t) / 0.2)),
        w = s.from !== s.to ? 1 - e : 0;
      out.x = lerp(g[0], s.b1[0], w);
      out.z = lerp(g[1], s.b1[1], w);
      out.y = 0.11;
      return s;
    }
    if (t < s.tk) {
      if (s.head || s.z0 > 1) {
        const p = this.at(P, s.from, t);
        out.x = p[0];
        out.z = p[1];
        out.y = s.z0;
      } else if (P.seg[0] === s && P.F[P.a].e !== EV.PASS && P.F[P.a].e !== EV.CARRY) {
        out.x = s.b0[0];
        out.z = s.b0[1];
        out.y = 0.11;
      } else {
        const g = glue(s.from, t);
        const e = clamp((s.tk - t) / 0.12, 0, 1);
        out.x = g[0];
        out.z = g[1];
        out.y = 0.11;
      }
      s.k0 = [out.x, out.z];
      return s;
    }
    const k0 = s.k0 || s.b0;
    let u = (t - s.tk) / s.tb;
    if (u <= 1) {
      const e = s.k === 'pass' && !s.long ? 1 - (1 - u) ** 1.35 : u;
      out.x = lerp(k0[0], s.b1[0], e);
      out.z = lerp(k0[1], s.b1[1], e);
      out.y = Math.max(0.11, lerp(s.z0, s.z1, s.k === 'shot' ? u ** 0.8 : u) + s.loft * 4 * u * (1 - u));
    } else {
      const o = t - s.tk - s.tb;
      if (s.k === 'shot') {
        const dx = s.b1[0] - k0[0],
          dz = s.b1[1] - k0[1],
          l = Math.hypot(dx, dz) || 1;
        if (s.e === EV.GOAL) {
          const w = Math.min(1.45, 1.45 * (1 - Math.exp(-o * 9)));
          out.x = clamp(s.b1[0] + (dx / l) * w * 0.5, -3.55, 3.55);
          out.z = s.b1[1] + s.end * w;
          out.y = Math.max(0.11, s.z1 - 4.9 * Math.max(0, o - 0.12) ** 2);
        } else if (s.e === EV.WIDE) {
          const w = Math.min(s.after, 21 * o);
          out.x = s.b1[0] + (dx / l) * w;
          out.z = s.b1[1] + (dz / l) * w;
          out.y = Math.max(0.11, s.z1 + 0.6 * o - 4.9 * o * o);
        } else if (s.e === EV.POST) {
          const w = Math.min(9, 11 * o);
          out.x = s.b1[0] - Math.sign(s.b1[0]) * w * 0.5;
          out.z = s.b1[1] - s.end * w;
          out.y = Math.max(0.11, s.z1 + 1.2 * o - 4.9 * o * o);
        } else if (s.e === EV.SAVE) {
          const ko = s.end < 0 ? this.keeperOf(-1) : this.keeperOf(1),
            m = this.men[ko];
          const w = Math.min(1, o * 5);
          out.x = lerp(s.b1[0], s.b1[0] * 0.98, w);
          out.y = Math.max(0.35, s.z1 - 0.9 * Math.min(1, o * 1.6));
          out.z = s.b1[1];
        } else {
          out.x = s.b1[0] + Math.sin(o * 3) * 1.2;
          out.z = s.b1[1] - s.end * Math.min(3, o * 6);
          out.y = Math.max(0.11, 0.7 + 2 * o - 4.9 * o * o);
        }
      } else {
        out.x = s.b1[0];
        out.z = s.b1[1];
        out.y = 0.11;
      }
    }
    return s;
  }
  keeperOf(e) {
    return e > 0 === !this.o.me ? 0 : 11;
  } // who guards the goal at z = e * 52.5
  play(F, a, b, o = {}) {
    this.P = this.plan(F, a, b);
    this.opt = o;
    this.mode = 'play';
    this.pt = 0;
    this.kicked = -1;
    this.bulge[3] = 0;
    this.rate = 1.18;
    this.cut(this.P, 0);
    this.tail = o.goal ? 0.62 : 0.85;
    this.camKind = 'crane';
    this.snapCam();
    this.last_ = { P: this.P, o };
    return new Promise(r => {
      this.res = r;
    });
  }
  cut(P, t) {
    for (let j = 0; j < 22; j++) {
      const m = this.men[j],
        p = this.at(P, j, t),
        q = this.at(P, j, t + 0.1);
      m.x = m.ox = p[0];
      m.z = m.oz = p[1];
      m.on = P.F[P.a].on[j];
      m.act = null;
      m.jump = m.sx = m.sz = 0;
      const v = Math.hypot(q[0] - p[0], q[1] - p[1]) * 10;
      m.s = v;
      if (v > 0.8) m.h = Math.atan2(q[0] - p[0], q[1] - p[1]);
    }
    for (const s of P.seg) {
      s.k0 = null;
      s.done = 0;
    }
    this.ballAt(P, t, this.ball);
    const r = this.men[22];
    r.x = r.ox = clamp(this.ball.x + 7, -30, 30);
    r.z = r.oz = this.ball.z + 11;
  }
  finish(v) {
    const r = this.res;
    this.res = null;
    r?.(v);
  }
  skip() {
    if (this.mode === 'play') {
      this.pt = Math.max(this.pt, this.P.dur + 9);
      this.rush = 1;
    } else if (this.mode === 'replay' || this.mode === 'cele') {
      this.finish('skip');
      if (this.mode === 'replay') this.mode = 'hold';
    }
  }
  drift(f, ms, cut) {
    if (!f) return;
    this.mode = 'drift';
    this.camKind = 'wide';
    this.bulge[3] = 0;
    this.upT = this.up > 0.3 ? 0.05 : 0.03;
    this.awayT = 0.03;
    const b = this.V(f.bx, f.by);
    this.bt = [b[0], b[1]];
    for (let j = 0; j < 22; j++) {
      const m = this.men[j],
        p = this.V(f.px[j], f.py[j]);
      m.tx = p[0];
      m.tz = p[1];
      m.on = f.on[j];
      m.act = null;
      m.sx = m.sz = m.jump = 0;
      const d = Math.hypot(m.x - m.tx, m.z - m.tz);
      if (cut || d > 26) {
        m.x = m.ox = lerp(m.tx, m.x, cut ? 0 : 0.5);
        m.z = m.oz = lerp(m.tz, m.z, cut ? 0 : 0.5);
      }
    }
    if (cut) {
      this.ball.x = b[0];
      this.ball.z = b[1];
      this.snapCam();
    }
  }
  celebrate(r, ms) {
    const s = r.p,
      sd = s < 11 ? 0 : 1,
      mine = sd === this.o.me,
      en = mine ? -1 : 1;
    this.mode = 'cele';
    this.cs = { s, sd, mine, en, t: 0, ms: ms / 1000, cx: (this.men[s].x > 0 ? 1 : -1) * 29, cz: en * 46 };
    if (sd === 0) this.upT = 0.92;
    else {
      this.awayT = 0.95;
      this.upT = 0.02;
    }
    this.camKind = 'cele';
    for (let j = 0; j < 22; j++) this.men[j].act = null;
    return new Promise(q => {
      this.res = q;
    });
  }
  replay(F, a, b, o = {}) {
    if (this.o.quiet) return Promise.resolve('end');
    const P = this.last_?.P || this.plan(F, a, b),
      s = P.seg.at(-1);
    if (!s || s.k !== 'shot') return Promise.resolve('end');
    this.P = P;
    this.opt = o;
    this.mode = 'replay';
    this.bulge[3] = 0;
    this.seek(P, Math.max(0, s.tk - 0.75));
    this.camKind = 'net';
    this.rate = 0.4;
    this.stop = s.t1 + 0.55;
    this.snapCam();
    return new Promise(q => {
      this.res = q;
    });
  }
  seek(P, t) {
    const t0 = Math.max(0, t - 0.9);
    this.cut(P, t0);
    this.pt = t0;
    for (let x = t0; x < t; x += 1 / 30) {
      this.pt = x;
      this.step(1 / 30, P, 1);
    }
    this.pt = t;
  }
  // ---------- one moment
  tick(dt) {
    this.t += dt;
    const M = this.mode;
    this.up += clamp(this.upT - this.up, -dt * 0.25, dt * 2.4);
    this.away += clamp(this.awayT - this.away, -dt * 0.25, dt * 2.4);
    if (this.bulge[3] > 0) this.bulge[3] = Math.max(0, this.bulge[3] - dt * 0.55);
    if (M === 'play' || M === 'replay') {
      const P = this.P,
        near = this.pt > P.dur - 2.4;
      this.pt += dt * (M === 'replay' ? this.rate : near ? 1 : this.rate * (this.rush ? 6 : 1));
      this.step(dt * (M === 'replay' ? this.rate : 1), P);
      if (M === 'play' && this.opt.clock) this.opt.clock(P.F[P.a].t + (P.F[P.b].t - P.F[P.a].t) * clamp(this.pt / P.dur, 0, 1));
      if (M === 'play' && this.pt > P.dur + this.tail) {
        const r = this.rush;
        this.rush = 0;
        this.mode = 'hold';
        this.finish(r ? 'skip' : 'end');
      }
      if (M === 'replay' && this.pt > this.stop) {
        this.mode = 'hold';
        this.finish('end');
      }
    } else if (M === 'drift') this.roam(dt);
    else if (M === 'cele') this.cele(dt);
    else if (M === 'hold' && this.P) {
      this.pt += dt;
      this.step(dt, this.P);
    }
    this.camera(dt);
  }
  step(dt, P, quiet) {
    const b = this.ball,
      bx = b.x,
      by = b.y,
      bz = b.z,
      t = this.pt,
      s = this.ballAt(P, t, b);
    this.roll(b.x - bx, b.z - bz, b.y > 0.2 ? 0.5 : 1);
    for (const q of P.seg) {
      if (q.done || (t < q.tk - 0.34 && q.k !== 'run')) continue;
      if (q.k === 'run') {
        if (q.tackle != null && t > q.t1 - 0.3) {
          q.done = 1;
          if (q.d > 0 && hash((q.t0 * 1e3) | 0, 3) < 0.38) this.act(q.to, 'slide', 26);
        }
        continue;
      }
      q.done = 1;
      const m = this.men[q.from];
      if (q.head) this.act(q.from, 'head', 20, 0.35);
      else if (q.b0[1] && q.d < 22 && q.k === 'pass' && !q.long) this.act(q.from, 'pass', 27, 0.34);
      else this.act(q.from, 'kick', 28, 0.34);
      m.face = [q.b1[0], q.b1[1], q.tk + 0.22];
      if (!quiet) q.snd = 1;
    }
    for (const q of P.seg) {
      if (q.snd === 1 && t >= q.tk) {
        q.snd = 2;
        if (this.mode === 'play') thump(q.k === 'shot' ? 1 : 0.35);
      }
      if (q.k === 'shot' && !q.dv && t > q.tk + q.tb - 0.42 && q.e !== EV.BLOCK) {
        q.dv = 1;
        const k = this.keeperOf(q.end),
          m = this.men[k],
          dx = q.b1[0] - m.x;
        m.dive = {
          x: q.b1[0],
          t0: q.tk + q.tb - 0.42,
          t1: q.tk + q.tb,
          w: q.e === EV.SAVE ? 1 : q.e === EV.WIDE ? 0.5 : 0.72,
          x0: m.x,
          z: q.end * 51.9
        };
        if (Math.abs(dx) > 0.9) this.act(k, 'dive', 24, 0, dx > 0 === q.end < 0 ? 1 : 0, 1);
        else this.act(k, 'ready', 20);
      }
      if (q.k === 'shot' && q.e === EV.GOAL && !q.bg && t >= q.tk + q.tb + 0.04) {
        q.bg = 1;
        this.bulge = [b.x, b.y, 0.62, 1];
        this.end = q.end;
      }
    }
    if (t < 0.02)
      for (const q of P.seg) {
        q.dv = q.bg = 0;
      }
    for (let j = 0; j < 22; j++) {
      const m = this.men[j],
        p = this.at(P, j, t);
      let x = p[0],
        z = p[1];
      const d = m.dive;
      if (d && t >= d.t0 - 0.5 && t < d.t1 + 3) {
        const u = clamp((t - d.t0) / (d.t1 - d.t0), 0, 1),
          pre = clamp((t - d.t0 + 0.5) / 0.5, 0, 1);
        z = lerp(z, d.z - Math.sign(d.z) * 0.5, pre);
        x = lerp(lerp(x, d.x * 0.35, pre * 0.6), d.x - Math.sign(d.x - m.x || 1) * 1.05, ss(u) * d.w);
        m.jump = Math.sin(u * PI) * 0.18;
      } else if (d && t >= d.t1 + 3) m.dive = null;
      else if (j % 11 === 0) {
        m.jump = 0;
      }
      this.move(m, x, z, dt);
    }
    this.referee(dt);
    if (s?.head && t > s.tk - 0.3 && t < s.tk + 0.35)
      this.men[s.from].jump = Math.sin(clamp((t - s.tk + 0.3) / 0.65, 0, 1) * PI) * 0.42;
    else if (s?.k === 'shot') this.men[s.from].jump = 0;
  }
  move(m, x, z, dt) {
    if (dt <= 0) return;
    const vx = (x - m.x) / dt,
      vz = (z - m.z) / dt;
    let v = Math.hypot(vx, vz);
    m.x = x;
    m.z = z;
    m.s = lerp(m.s, Math.min(v, 9), 1 - Math.exp(-dt * 12));
    let want;
    if (m.face && this.pt < m.face[2] && (this.mode === 'play' || this.mode === 'replay'))
      want = Math.atan2(m.face[0] - x, m.face[1] - z);
    else if (m.s > 1.1) want = Math.atan2(vx, vz);
    else want = Math.atan2(this.ball.x - x, this.ball.z - z);
    let d = want - m.h;
    d -= Math.round(d / (2 * PI)) * 2 * PI;
    m.h += d * (1 - Math.exp(-dt * (m.s > 1.1 || m.face ? 10 : 5)));
    this.gait(m, dt);
  }
  gait(m, dt) {
    const s = m.s,
      want =
        s < 0.55
          ? m.gk && Math.hypot(this.ball.x - m.x, this.ball.z - m.z) < 40
            ? 'ready'
            : 'idle'
          : s < 2.1
            ? 'walk'
            : s < 4.4
              ? 'jog'
              : m.plane
                ? 'plane'
                : 'run';
    if (want !== m.c && m.mix > 0.7) {
      m.p = m.c;
      m.pp = m.ph;
      m.c = want;
      m.mix = 0;
      m.ph = m.ph % 1;
    }
    m.mix = Math.min(1, m.mix + dt / 0.2);
    const C = this.a.clips[m.c],
      st = C.d ? C.d * (1 + Math.max(0, s - C.d / (C.f / 30)) * 0.11) : 0;
    m.ph += st ? (Math.max(s, 0.4) * dt) / st : dt / ((C.f / 30) * 1.9);
    if (m.act) {
      m.act.w = Math.min(1, (m.act.w || 0) + dt / 0.1);
      m.act.f += dt * m.act.r;
      const n = this.a.clips[m.act.c].f;
      if (m.act.f >= n - 1) {
        if (m.act.stay) m.act.f = n - 1;
        else m.act = null;
      }
    }
  }
  act(j, c, r, lead = 0, mir = 0, stay = 0) {
    const m = this.men[j],
      C = this.a.clips[c];
    if (!C) return;
    m.act = { c, f: C.hit ? Math.max(0, C.hit - lead * r) : 0, r, mir, stay, w: 0 };
  }
  roll(dx, dz, k) {
    const d = Math.hypot(dx, dz);
    if (d < 1e-4 || d > 6) return;
    const a = (d / 0.115) * k,
      x = dz / d,
      z = -dx / d,
      c = Math.cos(a),
      s = Math.sin(a),
      t = 1 - c,
      r = [t * x * x + c, -s * z, t * x * z, s * z, c, -s * x, t * x * z, s * x, t * z * z + c],
      q = this.ball.r,
      o = [];
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) o.push(r[i * 3] * q[j] + r[i * 3 + 1] * q[3 + j] + r[i * 3 + 2] * q[6 + j]);
    this.ball.r = o;
  }
  referee(dt) {
    const r = this.men[22],
      b = this.ball,
      tx = clamp(b.x + (b.x > 0 ? -8 : 8), -27, 27),
      tz = clamp(b.z + 10 * Math.sign(-b.z || 1), -40, 40),
      d = Math.hypot(tx - r.x, tz - r.z),
      v = Math.min(d * 0.8, 5.6);
    if (d > 0.1) this.move(r, r.x + ((tx - r.x) / d) * v * dt, r.z + ((tz - r.z) / d) * v * dt, dt);
    else this.move(r, r.x, r.z, dt);
  }
  roam(dt) {
    const b = this.ball,
      bx = b.x,
      bz = b.z,
      d = Math.hypot(this.bt[0] - bx, this.bt[1] - bz);
    if (d > 0.3) {
      const v = Math.min(d, Math.max(4, Math.min(17, d * 1.6)) * dt);
      b.x += ((this.bt[0] - bx) / d) * v;
      b.z += ((this.bt[1] - bz) / d) * v;
    }
    b.y = 0.11;
    this.roll(b.x - bx, b.z - bz, 1);
    for (let j = 0; j < 22; j++) {
      const m = this.men[j],
        dx = m.tx - m.x,
        dz = m.tz - m.z,
        D = Math.hypot(dx, dz),
        v = Math.min(D, clamp(D * 0.8, 0, 5.8) * dt);
      this.move(m, D > 0.05 ? m.x + (dx / D) * v : m.x, D > 0.05 ? m.z + (dz / D) * v : m.z, dt);
      m.gk = j % 11 === 0;
    }
    this.referee(dt);
  }
  cele(dt) {
    const c = this.cs;
    c.t += dt;
    for (let j = 0; j < 22; j++) {
      const m = this.men[j],
        sd = j < 11 ? 0 : 1;
      if (!m.on) continue;
      m.plane = 0;
      m.jump = 0;
      let tx = m.x,
        tz = m.z,
        v = 1.2;
      if (sd === c.sd) {
        if (j === c.s) {
          tx = c.cx;
          tz = c.cz;
          v = c.t < 0.25 ? 2.5 : 6;
          m.plane = 1;
        } else if (j % 11 === 0) {
          if (!m.act) this.act(j, 'arms', 18, 0, 0, 0);
        } else {
          const s = this.men[c.s],
            a = j * 2.4;
          tx = s.x + Math.cos(a) * 2;
          tz = s.z + Math.sin(a) * 2;
          v = clamp(7.2 - Math.hypot(s.x - m.x, s.z - m.z) * 0.05, 4.5, 7);
        }
      } else {
        tx = m.x * 0.92;
        tz = m.z + (m.z > 0 ? -1 : 1) * 2;
        v = 1;
      }
      const dx = tx - m.x,
        dz = tz - m.z,
        D = Math.hypot(dx, dz);
      if (D > 0.6) this.move(m, m.x + (dx / D) * v * dt, m.z + (dz / D) * v * dt, dt);
      else {
        this.move(m, m.x, m.z, dt);
        if (sd === c.sd && !m.act) this.act(j, 'arms', 18);
      }
    }
    const o = this.P;
    if (o) {
      this.pt += dt;
      this.ballAt(o, this.pt, this.ball);
    }
    if (c.t > c.ms && !c.done) {
      c.done = 1;
      this.finish('end');
    }
  }
  // ---------- where we're watching from
  snapCam() {
    this.camera(0, 1);
  }
  camera(dt, snap) {
    const b = this.ball,
      a = this.asp,
      k = clamp(0.7 / a, 0.6, 1.25),
      C = this.cam;
    let e,
      c,
      f = 0.74,
      q = 2.6;
    const up = b.z < 0 ? 1 : -1,
      /* held sideways, it's on the telly: a gantry over the halfway line, with us always going left to right */
      tv = a > 1.12;
    /* turned the phone round: that's a cut, not a swoop through the main stand */
    if (tv !== this.tv) {
      this.tv = tv;
      snap = 1;
    }
    if (tv && this.camKind === 'crane') {
      const s = this.P?.seg.at(-1),
        g = s?.k === 'shot' ? s.end : -up,
        near = ss(clamp(1 - Math.abs(g * 52.5 - b.z) / 46, 0, 1)),
        w = clamp(1.4 / a, 0.8, 1.12),
        /* out by the near touchline: lean over and look down */
        rim = clamp((b.x - 14) / 20, 0, 1);
      e = [lerp(56, 46, near), lerp(20, 12.5, near), clamp(lerp(b.z * 0.62, g * 40, near * 0.6), -42, 42)];
      c = [lerp(b.x * 0.42 + 2, b.x * 0.42, near) + rim * 6, lerp(0.3, 1, near), lerp(b.z + g * 4, g * 46, near * 0.6)];
      f = lerp(0.54, 0.41, near) * w + rim * 0.09;
      q = 2.4;
    } else if (this.camKind === 'crane') {
      const s = this.P?.seg.at(-1),
        g = s?.k === 'shot' ? s.end : up > 0 ? -1 : 1,
        near = clamp(1 - Math.abs(g * 52.5 - b.z) / 46, 0, 1);
      if (g < 0) {
        e = [b.x * 0.45, lerp(24, 12.5, near) * k, b.z + lerp(41, 25, near) * k];
        c = [b.x * lerp(0.75, 0.45, near), 0.6, lerp(b.z - 7, -49, near * 0.62)];
      } else {
        e = [b.x * 0.4, lerp(23, 13.5, near) * k, Math.min(b.z + lerp(40, 30, near) * k, 52.5 + 20 * k)];
        c = [b.x * 0.7, 0.4, lerp(b.z - 8, 30, near * 0.8)];
      }
      f = lerp(0.76, 0.7, near);
      q = 2.2;
    } else if (this.camKind === 'net') {
      const s = this.P.seg.at(-1),
        g = s.end,
        sd = s.b0[0] > s.b1[0] ? -1 : 1;
      e = [sd * 5.6 + s.b1[0] * 0.15, 1.75, g * 55.6];
      c = [lerp(s.b0[0], s.b1[0], 0.55), 1.15, g * lerp(52.5, Math.abs(s.b0[1]), 0.55)];
      const u = clamp((this.pt - s.tk) / s.tb, 0, 1.4);
      c = [lerp(c[0], b.x, 0.3 + 0.15 * u), lerp(1.2, b.y, 0.3), lerp(c[2], b.z, 0.22)];
      f = clamp(1.02 / Math.max(0.75, a * 1.1), 0.72, 1.18);
      q = 7;
    } else if (this.camKind === 'cele') {
      const m = this.men[this.cs.s],
        t = this.cs.t;
      if (this.cs.mine) {
        const h = m.h;
        e = [m.x + Math.sin(h + 0.55) * (6.2 - t * 0.4), 1.5, m.z + Math.cos(h + 0.55) * (6.2 - t * 0.4)];
        c = [m.x, 1.12, m.z];
        f = 0.8;
        q = 5;
      } else {
        e = [b.x * 0.2, 12 * k, 52.5 + 20 * k];
        c = [m.x * 0.8, 0.6, m.z - 6];
        f = 0.66;
        q = 1.6;
      }
    } else if (tv) {
      e = [62, 25, clamp(b.z * 0.36, -17, 17) + Math.sin(this.t * 0.1) * 2];
      c = [4 + b.x * 0.16, 0, clamp(b.z * 0.62, -31, 31)];
      f = 0.6 * clamp(1.4 / a, 0.8, 1.12);
      q = 1.5;
    } else {
      const z = clamp(b.z * 0.42, -20, 22);
      e = [Math.sin(this.t * 0.1) * 6, 33 * k, z + 60 * k];
      c = [b.x * 0.22, 0, z - 6];
      f = 0.74;
      q = 1.5;
    }
    if (this.camKind === 'cele' && !this.cs.sn) {
      snap = 1;
      this.cs.sn = 1;
    }
    const w = snap ? 1 : 1 - Math.exp(-dt * q);
    for (let i = 0; i < 3; i++) {
      C.e[i] = lerp(C.e[i], e[i], w);
      C.c[i] = lerp(C.c[i], c[i], snap ? 1 : 1 - Math.exp(-dt * q * 1.5));
    }
    C.f = lerp(C.f, f, w);
  }
  // ---------- bodies
  sample(C, f, loop, mir, o) {
    const n = C.f;
    let a = Math.floor(f),
      t = f - a;
    let b;
    if (loop) {
      a = ((a % n) + n) % n;
      b = (a + 1) % n;
    } else {
      a = clamp(a, 0, n - 1);
      b = Math.min(n - 1, a + 1);
    }
    const q = C.q,
      A = a * NB * 4,
      B = b * NB * 4;
    for (let k = 0; k < NB; k++) {
      const K = mir ? MIR[k] : k,
        i = A + K * 4,
        j = B + K * 4;
      let x0 = q[i],
        y0 = q[i + 1],
        z0 = q[i + 2],
        w0 = q[i + 3],
        x1 = q[j],
        y1 = q[j + 1],
        z1 = q[j + 2],
        w1 = q[j + 3];
      if (x0 * x1 + y0 * y1 + z0 * z1 + w0 * w1 < 0) {
        x1 = -x1;
        y1 = -y1;
        z1 = -z1;
        w1 = -w1;
      }
      let x = x0 + (x1 - x0) * t,
        y = y0 + (y1 - y0) * t,
        z = z0 + (z1 - z0) * t,
        w = w0 + (w1 - w0) * t;
      if (mir) {
        y = -y;
        z = -z;
      }
      const l = 1 / Math.sqrt(x * x + y * y + z * z + w * w);
      o[k * 4] = x * l;
      o[k * 4 + 1] = y * l;
      o[k * 4 + 2] = z * l;
      o[k * 4 + 3] = w * l;
    }
    return C.y[a] + (C.y[b] - C.y[a]) * t;
  }
  blend(a, b, w) {
    for (let k = 0; k < NB * 4; k += 4) {
      const s = a[k] * b[k] + a[k + 1] * b[k + 1] + a[k + 2] * b[k + 2] + a[k + 3] * b[k + 3] < 0 ? -1 : 1;
      let l = 0;
      for (let i = 0; i < 4; i++) {
        a[k + i] += (b[k + i] * s - a[k + i]) * w;
        l += a[k + i] ** 2;
      }
      l = 1 / Math.sqrt(l);
      for (let i = 0; i < 4; i++) a[k + i] *= l;
    }
  }
  pose() {
    const { rest, par } = this.a.hd,
      cl = this.a.clips,
      B = this.bones,
      qa = this.qa,
      qb = this.qb,
      R = (this.RR ||= new Float32Array(NB * 9)),
      P = (this.PP ||= new Float32Array(NB * 3));
    for (let i = 0; i < MEN; i++) {
      const m = this.men[i],
        row = i * TW * 4;
      if (!m.on) {
        for (let k = 0; k < NB * 3 * 4; k++) B[row + k] = 0;
        continue;
      }
      m.gk = i === 0 || i === 11;
      const C = cl[m.c];
      let y = this.sample(C, m.ph * C.f, 1, 0, qa);
      if (m.mix < 1) {
        const D = cl[m.p],
          y2 = this.sample(D, (m.pp + m.ph) * D.f, 1, 0, qb),
          w = 1 - ss(m.mix);
        this.blend(qa, qb, w);
        y = lerp(y, y2, w);
      }
      if (m.act) {
        const A = cl[m.act.c],
          f = m.act.f,
          n = A.f;
        const out = m.act.stay ? 1 : clamp((n - 1 - f) / 4, 0, 1),
          w = Math.min(m.act.w, out),
          y2 = this.sample(A, f, 0, m.act.mir, qb);
        this.blend(qa, qb, w);
        y = lerp(y, y2, w);
      }
      y += m.jump;
      const ca = Math.cos(m.h),
        sa = Math.sin(m.h);
      for (let k = 0; k < NB; k++) {
        const x = qa[k * 4],
          Y = qa[k * 4 + 1],
          z = qa[k * 4 + 2],
          w = qa[k * 4 + 3],
          r = k * 9;
        const a0 = 1 - 2 * (Y * Y + z * z),
          a1 = 2 * (x * Y - z * w),
          a2 = 2 * (x * z + Y * w),
          b0 = 2 * (x * Y + z * w),
          b1 = 1 - 2 * (x * x + z * z),
          b2 = 2 * (Y * z - x * w),
          c0 = 2 * (x * z - Y * w),
          c1 = 2 * (Y * z + x * w),
          c2 = 1 - 2 * (x * x + Y * Y);
        R[r] = ca * a0 + sa * c0;
        R[r + 1] = ca * a1 + sa * c1;
        R[r + 2] = ca * a2 + sa * c2;
        R[r + 3] = b0;
        R[r + 4] = b1;
        R[r + 5] = b2;
        R[r + 6] = -sa * a0 + ca * c0;
        R[r + 7] = -sa * a1 + ca * c1;
        R[r + 8] = -sa * a2 + ca * c2;
        const p = par[k],
          h = rest[k];
        if (p < 0) {
          P[0] = m.x + ca * h[0] + sa * h[2];
          P[1] = y;
          P[2] = m.z - sa * h[0] + ca * h[2];
        } else {
          const g = rest[p],
            dx = h[0] - g[0],
            dy = h[1] - g[1],
            dz = h[2] - g[2],
            q = p * 9;
          for (let u = 0; u < 3; u++)
            P[k * 3 + u] = P[p * 3 + u] + R[q + u * 3] * dx + R[q + u * 3 + 1] * dy + R[q + u * 3 + 2] * dz;
        }
        for (let u = 0; u < 3; u++) {
          const o = row + (k * 3 + u) * 4,
            e = r + u * 3;
          B[o] = R[e];
          B[o + 1] = R[e + 1];
          B[o + 2] = R[e + 2];
          B[o + 3] = P[k * 3 + u] - (R[e] * h[0] + R[e + 1] * h[1] + R[e + 2] * h[2]);
        }
      }
      B[row + 63 * 4 + 1] = clamp(m.s / 7, 0, 1);
    }
  }
  // ---------- ink
  use(k, vp, e) {
    const gl = this.gl,
      { p, u } = this.pr[k];
    gl.useProgram(p);
    if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, vp);
    if (u.uEye) gl.uniform3fv(u.uEye, e);
    if (u.uFog) gl.uniform3fv(u.uFog, this.fog);
    if (u.uFogD) gl.uniform1f(u.uFogD, this.fogD);
    if (u.uExpo) gl.uniform1f(u.uExpo, this.expo);
    if (u.uL) gl.uniform3fv(u.uL, this.L.flat());
    if (u.uLc) gl.uniform4fv(u.uLc, this.Lc.flat());
    if (u.uSky) gl.uniform3fv(u.uSky, this.sky);
    if (u.uGnd) gl.uniform3fv(u.uGnd, this.gnd);
    if (u.uT) gl.uniform1f(u.uT, this.t % 1e3);
    return u;
  }
  tex(n, t, type) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + n);
    gl.bindTexture(type || gl.TEXTURE_2D, t);
  }
  draw(cam = this.cam) {
    const gl = this.gl,
      o = this.o,
      W = this.cv.width,
      H = this.cv.height,
      asp = W / H,
      night = o.night;
    if (gl.isContextLost()) return;
    const pm = persp(cam.f, asp, 0.3, 420),
      vm = look(cam.e, cam.c),
      vp = mul(pm, vm),
      e = cam.e;
    this.pose();
    gl.viewport(0, 0, W, H);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    let u;
    u = this.use('sky', vp, e);
    gl.uniform3fv(u.uTop, this.skT);
    gl.uniform3fv(u.uLow, this.skL);
    const dy = (cam.c[1] - e[1]) / Math.hypot(cam.c[0] - e[0], cam.c[2] - e[2]);
    gl.uniform1f(u.uHor, -dy / Math.tan(cam.f / 2));
    gl.depthMask(false);
    gl.bindVertexArray(this.vQuad);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.depthMask(true);
    u = this.use('ground', vp, e);
    this.tex(0, this.tNoise);
    gl.uniform1i(u.uNoise, 0);
    gl.uniform1f(u.uWet, o.rain ? 1 : night ? 0.16 : 0);
    gl.uniform3fv(u.uG1, [0.036, 0.092, 0.021]);
    gl.uniform3fv(u.uG2, [0.06, 0.136, 0.032]);
    gl.uniform1f(u.uStripe, 5.25);
    gl.bindVertexArray(this.vGround);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    u = this.use('stad', vp, e);
    this.tex(1, this.tCrowd);
    this.tex(2, this.tBoard);
    gl.uniform1i(u.uCrowd, 1);
    gl.uniform1i(u.uBoard, 2);
    const kc = k => {
      const c = Lc(lum(k.a) < 0.02 && lum(k.b) > 0.1 ? k.b : k.a);
      return c.map(v => Math.max(v, 0.012));
    };
    gl.uniform3fv(u.uC1, kc(this.kk[0]));
    gl.uniform3fv(u.uC2, kc(this.kk[1]));
    gl.uniform3fv(
      u.uSeat,
      kc(this.kk[0]).map(v => v * 0.55 + 0.01)
    );
    gl.uniform1f(u.uUp, this.up);
    gl.uniform1f(u.uAway, this.away);
    gl.uniform1f(u.uFill, o.fill ?? 0.965);
    gl.uniform1f(u.uDim, night ? 0.4 : 0.78);
    gl.uniform1f(u.uNight, night ? 1 : 0);
    gl.bindVertexArray(this.vStad);
    this.st.G.forEach(([a, n], k) => {
      if (!n) return;
      if ((k === 2 && e[2] > 58) || (k === 0 && e[2] < -58) || (k === 1 && e[0] > 41) || (k === 3 && e[0] < -41)) return;
      gl.drawArrays(gl.TRIANGLES, a, n);
    });
    // one shadow for every light, each man once
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.enable(gl.STENCIL_TEST);
    this.tex(3, this.tBone);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TW, MEN, gl.RGBA, gl.FLOAT, this.bones);
    const R = this.ball.r,
      bm = new Float32Array([
        R[0],
        R[3],
        R[6],
        0,
        R[1],
        R[4],
        R[7],
        0,
        R[2],
        R[5],
        R[8],
        0,
        this.ball.x,
        this.ball.y,
        this.ball.z,
        1
      ]),
      id = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
      sw = Math.sin(this.t * 0.9) * 0.025,
      mh = PI / 2,
      mm = new Float32Array([
        Math.cos(-mh + sw),
        0,
        -Math.sin(-mh + sw),
        0,
        0,
        1,
        0,
        0,
        Math.sin(-mh + sw),
        0,
        Math.cos(-mh + sw),
        0,
        -37.2,
        0,
        4 - 3 * Math.sin(this.t * 0.11),
        1
      ]);
    const nl = night ? 4 : 1;
    for (let l = 0; l < nl; l++) {
      gl.clear(gl.STENCIL_BUFFER_BIT);
      gl.stencilFunc(gl.EQUAL, 0, 255);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
      u = this.use('shade', vp, e);
      gl.uniform1i(u.uB, 3);
      gl.uniform3fv(u.uS, this.L[l]);
      gl.uniform1f(u.uA, this.sha);
      gl.bindVertexArray(this.vMan);
      gl.drawElementsInstanced(gl.TRIANGLES, this.nMan, gl.UNSIGNED_SHORT, 0, MEN);
      u = this.use('solid', vp, e);
      gl.uniform1i(u.uShade, 1);
      gl.uniform1i(u.uBall, 0);
      gl.uniform3fv(u.uS, this.L[l]);
      gl.uniform1f(u.uA, this.sha * 0.9);
      gl.uniformMatrix4fv(u.uM, false, bm);
      gl.bindVertexArray(this.vSolid);
      gl.drawArrays(gl.TRIANGLES, 0, this.nBall);
      gl.uniformMatrix4fv(u.uM, false, id);
      gl.drawArrays(gl.TRIANGLES, this.nBall, this.nFix);
      gl.uniformMatrix4fv(u.uM, false, mm);
      gl.bindVertexArray(this.vMini);
      gl.drawElements(gl.TRIANGLES, this.nMini, gl.UNSIGNED_SHORT, 0);
    }
    gl.disable(gl.STENCIL_TEST);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    u = this.use('solid', vp, e);
    gl.uniform1i(u.uShade, 0);
    gl.uniformMatrix4fv(u.uM, false, bm);
    gl.uniform1i(u.uBall, 1);
    gl.bindVertexArray(this.vSolid);
    gl.drawArrays(gl.TRIANGLES, 0, this.nBall);
    gl.uniform1i(u.uBall, 0);
    gl.uniformMatrix4fv(u.uM, false, id);
    gl.drawArrays(gl.TRIANGLES, this.nBall, this.nFix);
    gl.uniformMatrix4fv(u.uM, false, mm);
    gl.bindVertexArray(this.vMini);
    gl.drawElements(gl.TRIANGLES, this.nMini, gl.UNSIGNED_SHORT, 0);
    u = this.use('man', vp, e);
    gl.uniform1i(u.uB, 3);
    this.tex(4, this.tKit, gl.TEXTURE_2D_ARRAY);
    gl.uniform1i(u.uKit, 4);
    gl.bindVertexArray(this.vMan);
    gl.drawElementsInstanced(gl.TRIANGLES, this.nMan, gl.UNSIGNED_SHORT, 0, MEN);
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    u = this.use('net', vp, e);
    gl.uniform1f(u.uNight, night ? 1 : 0);
    for (const k of [0, 1]) {
      const en = k ? 1 : -1;
      gl.uniform1f(u.uEnd, en);
      gl.uniform4fv(u.uBulge, en === this.end ? this.bulge : [0, 0, 0, 0]);
      gl.bindVertexArray(this.vNet[k]);
      gl.drawArrays(gl.TRIANGLES, 0, this.nNet);
    }
    if (night) {
      gl.blendFunc(gl.ONE, gl.ONE);
      u = this.use('glow', vp, e);
      gl.uniform3fv(u.uCol, [0.8, 0.9, 1]);
      gl.bindVertexArray(this.vQuad);
      for (const g of this.st.glow) {
        const d = Math.hypot(g[0] - e[0], g[1] - e[1], g[2] - e[2]),
          s = clamp(13 / d, 0.06, 0.42);
        if ((g[2] - e[2]) * (cam.c[2] - e[2]) + (g[0] - e[0]) * (cam.c[0] - e[0]) < 0) continue;
        gl.uniform3fv(u.uP, g);
        gl.uniform2f(u.uS, s / asp, s);
        gl.uniform1f(u.uK, this.st.bowl ? 0.55 : 0.9);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    }
    if (o.rain) {
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      this.use('rain', vp, e);
      gl.bindVertexArray(this.vNone);
      gl.drawArrays(gl.LINES, 0, 1300);
    }
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.bindVertexArray(null);
  }
  /* only the men and the ball, on pure green: an exact outline for the photographer */
  outline(cam) {
    const gl = this.gl,
      W = this.cv.width,
      H = this.cv.height,
      vp = mul(persp(cam.f, W / H, 0.3, 420), look(cam.e, cam.c)),
      R = this.ball.r;
    this.pose();
    gl.viewport(0, 0, W, H);
    gl.disable(gl.BLEND);
    gl.disable(gl.STENCIL_TEST);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.clearColor(0, 1, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.tex(3, this.tBone);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TW, MEN, gl.RGBA, gl.FLOAT, this.bones);
    let u = this.use('solid', vp, cam.e);
    gl.uniform1i(u.uShade, 0);
    gl.uniformMatrix4fv(
      u.uM,
      false,
      new Float32Array([R[0], R[3], R[6], 0, R[1], R[4], R[7], 0, R[2], R[5], R[8], 0, this.ball.x, this.ball.y, this.ball.z, 1])
    );
    gl.uniform1i(u.uBall, 1);
    gl.bindVertexArray(this.vSolid);
    gl.drawArrays(gl.TRIANGLES, 0, this.nBall);
    u = this.use('man', vp, cam.e);
    gl.uniform1i(u.uB, 3);
    this.tex(4, this.tKit, gl.TEXTURE_2D_ARRAY);
    gl.uniform1i(u.uKit, 4);
    gl.bindVertexArray(this.vMan);
    gl.drawElementsInstanced(gl.TRIANGLES, this.nMan, gl.UNSIGNED_SHORT, 0, MEN);
    gl.bindVertexArray(null);
  }
  /* a photograph for the album: the ball on its way in, from beside the net */
  shot() {
    const P = this.last_?.P,
      s = P?.seg.at(-1);
    if (!s || s.k !== 'shot' || this.dead) return Promise.resolve(null);
    const keep = { pt: this.pt, mode: this.mode, bulge: [...this.bulge], up: this.up };
    this.mode = 'play';
    const goal = s.e === EV.GOAL;
    this.seek(P, s.tk + (s.head ? 0.07 : 0.115));
    this.P = P;
    const g = s.end,
      sd = s.b0[0] > s.b1[0] ? -1 : 1,
      m = this.men[s.from];
    const hy = s.head ? 1.75 : 1.02,
      bp = [this.ball.x, this.ball.y, this.ball.z],
      sp = [m.x, hy, m.z],
      inWay = (e, p, r) => {
        const l = Math.hypot(p[0] - e[0], p[2] - e[2]),
          ux = (p[0] - e[0]) / l,
          uz = (p[2] - e[2]) / l,
          o = [];
        for (let j = 0; j < 22; j++) {
          const q = this.men[j];
          if (!q.on || j === s.from) continue;
          const dx = q.x - e[0],
            dz = q.z - e[2],
            t = dx * ux + dz * uz,
            d = Math.abs(dx * uz - dz * ux);
          if (t > -0.2 && t < l + (r > 0.6 && r < 0.7 ? 0.25 : -0.35) && d < r) o.push([j, 1 - d / r, t]);
        }
        return o;
      },
      spots = [];
    for (const [k, dx, z] of [
      [sd, 4.6, 51],
      [sd, 6.6, 50.6],
      [-sd, 5.2, 51],
      [sd, 9, 49.5],
      [-sd, 7.5, 50.4],
      [sd, 3.9, 53.4],
      [-sd, 3.9, 53.4]
    ]) {
      const c = [clamp(s.b1[0], -3, 3) * (z > 52 ? 0 : 1) + k * dx, 1.15, g * z];
      let q = spots.length * 0.1;
      for (const [, w] of inWay(c, sp, 0.85)) q += w * 1.4;
      for (const [, w] of inWay(c, bp, 0.5)) q += w * 0.5;
      spots.push([q, c]);
    }
    spots.sort((a, b) => a[0] - b[0]);
    const e = spots[0][1],
      gone = inWay(e, sp, 0.62).map(v => v[0]);
    /* anyone still in the way was never there */ const to = p => {
        const v = [p[0] - e[0], p[1] - e[1], p[2] - e[2]],
          l = Math.hypot(...v);
        return [v[0] / l, v[1] / l, v[2] / l, l];
      },
      u1 = to(bp),
      u2 = to(sp),
      an = Math.acos(clamp(u1[0] * u2[0] + u1[1] * u2[1] + u1[2] * u2[2], -1, 1)),
      fp = clamp(Math.max(2 * Math.atan(1.45 / u2[3]), an * 1.15), 0.17, 0.85),
      mid = [0, 1, 2].map(i => u1[i] * 0.42 + u2[i] * 0.58),
      cam = { e, c: mid.map((v, i) => e[i] + v * 10), f: 2 * Math.atan(Math.tan(fp / 2) / Math.min(1, 0.75 * this.asp)) };
    const W = this.cv.width,
      H = this.cv.height,
      off = [22, ...gone].filter(j => this.men[j].on),
      /* four by three, cut from the middle of whatever shape the screen is */
      sw = Math.min(W, Math.round(H / 0.75)),
      sh = Math.min(H, Math.round(W * 0.75)),
      w = Math.min(960, sw),
      h = Math.round(w * 0.75),
      snap = () => {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(this.cv, (W - sw) * 0.5, (H - sh) * 0.5, sw, sh, 0, 0, w, h);
        return [c, x];
      };
    for (const j of off) this.men[j].on = 0;
    this.draw(cam);
    const [c, x] = snap();
    this.outline(cam);
    const g_ = snap()[1].getImageData(0, 0, w, h).data;
    /* a long lens: the same view with nobody in it, thrown out of focus, and everybody put back sharp */
    const all = this.men.map(q => q.on),
      by = this.ball.y;
    for (const q of this.men) q.on = 0;
    this.ball.y = -40;
    this.draw(cam);
    this.men.forEach((q, j) => {
      q.on = all[j];
    });
    this.ball.y = by;
    const [c2, x2] = snap(),
      sm = document.createElement('canvas'),
      y2 = sm.getContext('2d');
    sm.width = Math.round(w / 7);
    sm.height = Math.round(h / 7);
    y2.imageSmoothingQuality = 'high';
    y2.drawImage(c2, 0, 0, sm.width, sm.height);
    const A = x.getImageData(0, 0, w, h),
      B = x2.getImageData(0, 0, w, h);
    x2.imageSmoothingQuality = 'high';
    x2.drawImage(sm, 0, 0, w, h);
    x2.globalAlpha = 0.5;
    for (const [dx, dy] of [
      [-3, 0],
      [3, 0],
      [0, -3],
      [0, 3]
    ]) {
      x2.drawImage(sm, dx, dy, w, h);
    }
    x2.globalAlpha = 1;
    const Z = x2.getImageData(0, 0, w, h),
      a_ = A.data,
      b_ = B.data,
      z_ = Z.data,
      dl = Math.hypot(cam.c[0] - e[0], cam.c[1] - e[1], cam.c[2] - e[2]),
      down = Math.asin(clamp((e[1] - cam.c[1]) / dl, -1, 1)),
      tf = Math.tan(cam.f / 2) * (sh / H);
    for (let r = 0; r < h; r++) {
      const an = down + Math.atan(((r / h) * 2 - 1) * tf),
        dist = an > 0.004 ? e[1] / Math.tan(an) : 999,
        k = ss(clamp((dist - u2[3] * 1.25) / (u2[3] * 1.3), 0, 1));
      if (k <= 0) break;
      for (let q = r * w * 4, n = q + w * 4; q < n; q += 4) {
        const d = Math.abs(a_[q] - b_[q]) + Math.abs(a_[q + 1] - b_[q + 1]) + Math.abs(a_[q + 2] - b_[q + 2]),
          man = g_[q] + 255 - g_[q + 1] + g_[q + 2],
          m = k * (1 - Math.max(clamp((d - 14) / 30, 0, 1), clamp((man - 8) / 60, 0, 1)));
        a_[q] += (z_[q] - a_[q]) * m;
        a_[q + 1] += (z_[q + 1] - a_[q + 1]) * m;
        a_[q + 2] += (z_[q + 2] - a_[q + 2]) * m;
      }
    }
    x.putImageData(A, 0, 0);
    for (const j of off) this.men[j].on = 1;
    const v = x.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.72);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,.40)');
    x.fillStyle = v;
    x.fillRect(0, 0, w, h);
    this.mode = keep.mode;
    this.seek(P, Math.min(keep.pt, P.dur + 0.6));
    this.bulge = keep.bulge;
    this.up = keep.up;
    for (const q of P.seg) q.bg = q.done = q.dv = 1;
    this.draw();
    return new Promise(r => c.toBlob(r, 'image/jpeg', 0.84));
  }
}
const MIR = [0, 1, 2, 3, 4, 9, 10, 11, 12, 5, 6, 7, 8, 16, 17, 18, 13, 14, 15];
