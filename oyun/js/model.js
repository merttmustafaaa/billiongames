import * as T from './three.min.js';
import { M, B } from './modeller.js';
let ham;
// Modelleri açar: konum, normal, renk (rgb doğrusal) ve a = gömülü gölge
export function geo(ad) {
  ham ||= Uint8Array.from(atob(B), c => c.charCodeAt(0)).buffer;
  const m = M[ad], v = m.v, P = new Uint16Array(ham, m.o, v * 3), nO = m.o + v * 6, N = new Int8Array(ham, nO, v * 3);
  let cO = nO + v * 3; cO += (4 - (cO - m.o) % 4) % 4;
  const C = new Uint8Array(ham, cO, v * 4), I = new Uint16Array(ham, cO + v * 4, m.i), p = new Float32Array(v * 3), n = new Float32Array(v * 3), c = new Float32Array(v * 4);
  for (let i = 0; i < v * 3; i++) { p[i] = P[i] / 65535 * m.s + m.lo[i % 3]; n[i] = N[i] / 127; }
  for (let i = 0; i < v; i++) { for (let k = 0; k < 3; k++) c[i * 4 + k] = (C[i * 4 + k] / 255) ** 2.2; c[i * 4 + 3] = C[i * 4 + 3] / 255; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('renk', new T.BufferAttribute(c, 4)); g.setIndex(new T.BufferAttribute(new Uint16Array(I), 1)); return g;
}
