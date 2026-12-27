// Kapde ki physics: har point apni jagah ki taraf khinchta hai, padosi points usse baandhte hain,
// aur ungli, hawa aur chaal use hilate hain (Verlet integration).
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

export class Cloth {
  constructor({ U, V, wrap, rest, uv, soft, depth }) {
    Object.assign(this, { U, V, wrap, rest, soft, depth });
    const N = U * V; this.N = N;
    this.p = new Float32Array(N * 3); this.q = new Float32Array(N * 3); this.nor = new Float32Array(N * 3);
    const g = this.geo = new THREE.BufferGeometry(), idx = [];
    for (let v = 0; v < V - 1; v++) for (let u = 0; u < U - 1; u++) { const a = v * U + u, b = a + 1, c = a + U, d = c + 1; idx.push(a, c, b, b, c, d); }
    g.setIndex(idx);
    g.setAttribute('position', this.ap = new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', this.an = new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    this.lv = new Float32Array(N); this.lu = new Float32Array(N);
    const dist = (a, b) => Math.hypot(rest[a * 3] - rest[b * 3], rest[a * 3 + 1] - rest[b * 3 + 1], rest[a * 3 + 2] - rest[b * 3 + 2]);
    for (let i = 0; i < N; i++) { if (i + U < N) this.lv[i] = dist(i, i + U); if ((i + 1) % U) this.lu[i] = dist(i, i + 1); }
  }
  goal(i, m, bx, bz, out) {
    const r = this.rest, d = this.depth[i], x = r[i * 3] + bx * d * d, y = r[i * 3 + 1], z = r[i * 3 + 2] + bz * d * d;
    out[0] = m[0] * x + m[4] * y + m[8] * z + m[12]; out[1] = m[1] * x + m[5] * y + m[9] * z + m[13]; out[2] = m[2] * x + m[6] * y + m[10] * z + m[14];
  }
  reset(m) { const o = [0, 0, 0]; for (let i = 0; i < this.N; i++) { this.goal(i, m, 0, 0, o); this.p.set(o, i * 3); this.q.set(o, i * 3); } this.finish(); }
  shift(dx) { for (let i = 0; i < this.N * 3; i += 3) { this.p[i] += dx; this.q[i] += dx; } }
  step(m, bx, bz, time, wind, hand, box, cx = 0, cy = 0, cz = 0) {
    const { p, q, N, U, V, soft, depth } = this, o = [0, 0, 0], damp = .955;
    for (let i = 0; i < N; i++) {
      const a = i * 3, s = soft[i]; this.goal(i, m, bx, bz, o);
      if (s >= 1) { for (let k = 0; k < 3; k++) { q[a + k] = p[a + k]; p[a + k] = o[k]; } continue; }
      q[a] += cx; q[a + 1] += cy; q[a + 2] += cz; // hanger ke saath chalo, thoda peeche reh kar
      const x = p[a] + cx, y = p[a + 1] + cy, z = p[a + 2] + cz, d = depth[i];
      let nx = x + (x - q[a]) * damp, ny = y + (y - q[a + 1]) * damp, nz = z + (z - q[a + 2]) * damp;
      q[a] = x; q[a + 1] = y; q[a + 2] = z;
      const w = wind * d * .0009;
      nx += Math.sin(time * 1.3 + y * 1.9 + x * .7) * w; nz += Math.sin(time * 1.9 + x * 3.1 + y * 1.2) * w * 1.3;
      if (hand) { const hx = x - hand.x, hy = y - hand.y, r2 = hx * hx + hy * hy; if (r2 < 1.1) { const f = (1 - r2 / 1.1) ** 2 * (.15 + .85 * d) * .5; nx += hand.vx * f; ny += hand.vy * f * .35; nz -= hand.push * f; } }
      nx += (o[0] - nx) * s; ny += (o[1] - ny) * s; nz += (o[2] - nz) * s;
      p[a] = nx; p[a + 1] = ny; p[a + 2] = nz;
    }
    const { lv, lu } = this;
    for (let i = 0; i < N; i++) {
      if (lv[i]) this.link(i, i + U, lv[i], .5);
      if (lu[i]) this.link(i, i + 1, lu[i], .3);
    }
    if (this.wrap) for (let v = 0; v < V; v++) { const a = v * U * 3, b = a + (U - 1) * 3; for (let k = 0; k < 3; k++) p[a + k] = p[b + k] = (p[a + k] + p[b + k]) / 2; }
    if (box) this.collide(box);
  }
  link(i, j, len, k) {
    const { p, soft } = this, a = i * 3, b = j * 3, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], d = Math.hypot(dx, dy, dz) || 1e-6;
    const f = (d - len) / d * k, wa = soft[i] >= 1 ? 0 : .5, wb = soft[j] >= 1 ? 0 : 1 - wa;
    p[a] += dx * f * wa; p[a + 1] += dy * f * wa; p[a + 2] += dz * f * wa; p[b] -= dx * f * wb; p[b + 1] -= dy * f * wb; p[b + 2] -= dz * f * wb;
  }
  // Shopping bag ke andar ki deewarein
  collide(b) {
    const { p } = this;
    for (let i = 0; i < this.N; i++) {
      const a = i * 3, y = p[a + 1], k = Math.min(1, Math.max(0, (b.top + .45 * b.s - y) / (.45 * b.s))); if (!k) continue;
      const cx = Math.max(b.x - b.w, Math.min(b.x + b.w, p[a])), cz = Math.max(b.z - b.d, Math.min(b.z + b.d, p[a + 2]));
      p[a] += (cx - p[a]) * k; p[a + 2] += (cz - p[a + 2]) * k; if (y < b.floor) p[a + 1] = b.floor + (i % 7) * .012;
    }
  }
  finish() {
    const { p, nor, U, V, wrap } = this;
    for (let v = 0; v < V; v++) for (let u = 0; u < U; u++) {
      const i = (v * U + u) * 3, l = (v * U + (u ? u - 1 : wrap ? U - 2 : 0)) * 3, r = (v * U + (u < U - 1 ? u + 1 : wrap ? 1 : u)) * 3, t = ((v ? v - 1 : 0) * U + u) * 3, b = ((v < V - 1 ? v + 1 : v) * U + u) * 3;
      const ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[t] - p[b], by = p[t + 1] - p[b + 1], bz = p[t + 2] - p[b + 2];
      const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, d = Math.hypot(x, y, z) || 1; nor[i] = x / d; nor[i + 1] = y / d; nor[i + 2] = z / d;
    }
    this.ap.needsUpdate = this.an.needsUpdate = true;
  }
}

// Photo ka kapda: hanger wala hissa pakka, uske neeche har point azaad.
export function photoCloth(w, h, hook, pin, rigid) {
  const U = 30, V = 46, n = U * V, rest = new Float32Array(n * 3), uv = new Float32Array(n * 2), soft = new Float32Array(n), depth = new Float32Array(n);
  for (let v = 0; v < V; v++) for (let u = 0; u < U; u++) {
    const i = v * U + u, a = u / (U - 1), t = v / (V - 1), d = Math.max(0, (t - pin) / (1 - pin));
    rest.set([(a - hook) * w, rigid ? (1 - t) * h : -t * h, rigid ? 0 : .14 * Math.min(1, d * 3) * Math.cos((a - .5) * Math.PI) - .05], i * 3); uv.set([a, 1 - t], i * 2);
    depth[i] = d; soft[i] = rigid || d <= 0 ? 1 : Math.max(.013, .5 * Math.pow(1 - d, 4.2) + .013);
  }
  const c = new Cloth({ U, V, wrap: false, rest, uv, soft, depth }); c.reset([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  c.geo.setAttribute('n0', new THREE.BufferAttribute(c.nor.slice(), 3)); return c;
}
