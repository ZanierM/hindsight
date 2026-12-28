// If the phone can't do 3D: the pitch from above, still worth watching.
import { hex, rgb, kitOf, lum } from './shirt.js';
export class Flat {
  constructor(cv, o) {
    this.c = cv;
    this.o = o;
    this.x = cv.getContext('2d');
    this.k = [kitOf(o.kits[0]), kitOf(o.kits[1])];
    this.f = null;
    this.sz();
    this.ro = new ResizeObserver(() => {
      this.sz();
      if (this.f) this.draw(this.f.px, this.f.py, this.f.on, this.f.bx, this.f.by);
    });
    this.ro.observe(cv);
  }
  sz() {
    const r = this.c.getBoundingClientRect(),
      d = Math.min(2.5, devicePixelRatio || 1);
    this.W = this.c.width = Math.max(10, r.width * d);
    this.H = this.c.height = Math.max(10, r.height * d);
  }
  P(x, y) {
    if (this.o.me) {
      x = 105 - x;
      y = 68 - y;
    }
    /* on its side, left to right like the telly */
    if (this.W > this.H * 1.1) {
      const s = Math.min(this.W / 113, this.H / 74);
      return [this.W / 2 + (x - 52.5) * s, this.H / 2 + (y - 34) * s, s];
    }
    const s = Math.min(this.W / 74, this.H / 113);
    return [this.W / 2 + (y - 34) * s, this.H / 2 - (x - 52.5) * s, s];
  }
  draw(px, py, on, bx, by, z = 0) {
    const c = this.x;
    c.fillStyle = '#1f5e34';
    c.fillRect(0, 0, this.W, this.H);
    for (let i = 0; i < 10; i++) {
      const [a, b, s] = this.P(i * 10.5, 0),
        [d, e] = this.P(i * 10.5 + 10.5, 68);
      if (i & 1) {
        c.fillStyle = '#246a3b';
        c.fillRect(Math.min(a, d), Math.min(b, e), Math.abs(d - a), Math.abs(e - b));
      }
    }
    const s = this.P(0, 0)[2];
    c.strokeStyle = 'rgba(255,255,255,.75)';
    c.lineWidth = Math.max(1, s * 0.16);
    const R = (a, b, d, e) => {
      const [x, y] = this.P(a, b),
        [u, v] = this.P(d, e);
      c.strokeRect(Math.min(x, u), Math.min(y, v), Math.abs(u - x), Math.abs(v - y));
    };
    R(0, 0, 105, 68);
    R(0, 0, 52.5, 68);
    R(0, 13.84, 16.5, 54.16);
    R(88.5, 13.84, 105, 54.16);
    R(0, 24.84, 5.5, 43.16);
    R(99.5, 24.84, 105, 43.16);
    const [mx, my] = this.P(52.5, 34);
    c.beginPath();
    c.arc(mx, my, 9.15 * s, 0, 7);
    c.stroke();
    for (let i = 0; i < 22; i++)
      if (on[i]) {
        const [x, y] = this.P(px[i], py[i]),
          k = this.k[i < 11 ? 0 : 1];
        c.fillStyle = 'rgba(0,0,0,.3)';
        c.beginPath();
        c.arc(x + s * 0.3, y + s * 0.5, s * 1.15, 0, 7);
        c.fill();
        c.fillStyle = i % 11 ? hex(k.a) : '#e8b400';
        c.beginPath();
        c.arc(x, y, s * 1.15, 0, 7);
        c.fill();
        c.strokeStyle = hex(k.b);
        c.lineWidth = s * 0.28;
        c.stroke();
      }
    const [x, y] = this.P(bx, by);
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x, y - z * s, s * 0.6, 0, 7);
    c.fill();
  }
  drift(f) {
    this.f = f;
    if (f) this.draw(f.px, f.py, f.on, f.bx, f.by);
  }
  async play(F, a, b, o = {}) {
    this.go = 1;
    for (let i = a; i < b && this.go; i++) {
      const p = F[i],
        q = F[i + 1],
        T = (Math.min(2.2, Math.max(0.25, q.dt || 0.4)) * 1000) / (o.speed || 1.5),
        t0 = performance.now();
      await new Promise(res => {
        const st = n => {
          const u = Math.min(1, (n - t0) / T),
            e = u * u * (3 - 2 * u),
            px = p.px.map((v, k) => v + (q.px[k] - v) * e),
            py = p.py.map((v, k) => v + (q.py[k] - v) * e);
          const bu = Math.min(1, u * 1.35);
          this.draw(px, py, q.on, p.bx + (q.bx - p.bx) * bu, p.by + (q.by - p.by) * bu);
          u < 1 && this.go ? requestAnimationFrame(st) : res();
        };
        requestAnimationFrame(st);
      });
    }
    const z = (this.f = F[b]);
    this.draw(z.px, z.py, z.on, z.bx, z.by);
  }
  skip() {
    this.go = 0;
  }
  async replay() {}
  shot() {
    return new Promise(r => this.c.toBlob(r, 'image/jpeg', 0.82));
  }
  async celebrate() {}
  dispose() {
    this.ro.disconnect();
  }
  weather() {}
}
