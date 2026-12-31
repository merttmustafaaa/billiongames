// Yere dökülmüş yıldızlar: kümeler, düşüş, kavanoza atlama, çimendeki ışıkları
import { T, U, RENK, SZ, ISIK, YER, lin, rnd, sec, clamp, lerp, aci, TAU, yum } from './ortak.js';
import { nokta } from './gok.js';
import { SINIR } from './yer.js';
function govde(dusuk) { // tombul beş köşeli yıldız
  const n = dusuk ? 30 : 40, m = dusuk ? 8 : 12, p = [], ix = []; for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const a = i / n * TAU, f = j / m * Math.PI, s = .6 + .4 * Math.pow(.5 + .5 * Math.cos(5 * a), 1.25), r = Math.sin(f) ** .85; p.push(Math.sin(a) * r * s, Math.cos(a) * r * s, Math.cos(f) * .36 * (1 - .15 * r)); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; ix.push(a, a + n, b, b, a + n, b + n); } const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export class Yildizlar {
  constructor(sahne, yer, dusuk, kademe) {
    this.yer = yer; this.kademe = kademe; this.N = dusuk ? 380 : 620; this.l = []; this.kume = []; const g = govde(dusuk), N = this.N, ek = (k, s) => { const a = new T.InstancedBufferAttribute(new Float32Array(N * s), s); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.A = ek('ia', 4); this.B = ek('ib', 4); this.g = g;
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...U, kr: { value: RENK.map(h => new T.Color(...lin(h))) } }, glslVersion: T.GLSL3,
      vertexShader: `in vec4 ia,ib;out vec3 vL,vN,vW;flat out float vK,vF;void main(){vec3 p=position,n=normal;float c=cos(ib.y),s=sin(ib.y);p.yz=mat2(c,s,-s,c)*p.yz;n.yz=mat2(c,s,-s,c)*n.yz;c=cos(ib.x);s=sin(ib.x);p.xz=mat2(c,-s,s,c)*p.xz;n.xz=mat2(c,-s,s,c)*n.xz;vL=position;vN=n;vW=p*ia.w+ia.xyz;vK=ib.z;vF=ib.w;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
      fragmentShader: `precision highp float;in vec3 vL,vN,vW;flat in float vK,vF;out vec4 o;uniform vec3 kr[4];${ISIK}
void main(){vec3 v=cameraPosition-vW;float d=length(v);v/=d;vec3 n=normalize(vN),k=kr[int(vK+.5)];float f=max(dot(n,v),0.);vec3 c=k*(.62+.5*f)+vec3(1.,.95,.8)*pow(f,5.)*.22+k*pow(1.-f,2.)*.55;c*=.86+.2*n.y;
if(vL.z>0.){vec2 p=vL.xy;float g=step(.06,fract(t*.23+vF)),e=length((vec2(abs(p.x)-.17,p.y-.03))/vec2(.052,g>.5?.088:.014)),h=length((vec2(abs(p.x)-.155,p.y-.065))/vec2(.02,.028));c=mix(c,vec3(.09,.035,.05),smoothstep(1.12,.88,e));c+=vec3(.9)*smoothstep(1.2,.8,h)*g;
float y=length((vec2(abs(p.x)-.3,p.y+.08))/vec2(.07,.045));c=mix(c,vec3(.95,.3,.25),.45*smoothstep(1.2,.6,y));float a=p.y+.115-p.x*p.x*6.;c=mix(c,vec3(.25,.05,.06),smoothstep(.022,.01,abs(a))*step(abs(p.x),.085));}
o=vec4(son(sis(c*1.15,v,d*.55)),1.);}` })); m.frustumCulled = false; sahne.add(m); this.hal = nokta(N); this.hal.m.renderOrder = 4; sahne.add(this.hal.m);
    this.iw = 128; this.id = new Uint8Array(128 * 128 * 4); this.f = new Float32Array(128 * 128 * 3); const tx = this.tx = new T.DataTexture(this.id, 128, 128); tx.magFilter = tx.minFilter = T.LinearFilter; tx.needsUpdate = true; U.isi.value = tx; this.sy = 0; this.rk = RENK.map(lin); this.halka = [];
  }
  bosYer(ox, oz, a = 7, b = SINIR - 5) { for (let i = 0; i < 60; i++) { const u = rnd(TAU), r = Math.sqrt(Math.random()) * b, x = Math.sin(u) * r, z = Math.cos(u) * r; if (Math.hypot(x - ox, z - oz) < a || !this.yer.gidilir(x, z) || this.yer.engel.some(e => Math.hypot(e[0] - x, e[1] - z) < e[2] + 1.2) || this.kume.some(k => Math.hypot(k.x - x, k.z - z) < 6.5)) continue; return [x, z]; } return null; }
  ekle(x, z, kat, y0, gec = 0, km = null) { if (this.l.length >= this.N) return null; const s = { x, z, y: 0, kat, d: y0 ? 0 : 1, t: -gec, y0: y0 || 0, a: rnd(TAU), e: rnd(.25, -.55), s: rnd(.36, .27) * (1 + kat * .12), f: rnd(1), km, gx: rnd(7, -7), gz: rnd(7, -7) }; if (km) km.n++; this.l.push(s); return s; }
  kumeKur(x, z, n, dus) { const k = { x, z, n: 0 }; this.kume.push(k); for (let i = 0; i < n; i++) { let q, w, d = 0; do { const a = rnd(TAU), r = Math.sqrt(Math.random()) * (1 + n * .13); q = x + Math.sin(a) * r; w = z + Math.cos(a) * r; } while (++d < 9 && (!this.yer.gidilir(q, w) || this.l.some(s => s.km == k && Math.hypot(s.x - q, s.z - w) < .5))); if (this.yer.gidilir(q, w) && !this.yer.engel.some(e => Math.hypot(e[0] - q, e[1] - w) < e[2] + .3)) this.ekle(q, w, this.kademe(), dus ? rnd(42, 26) : 0, dus ? i * .09 + rnd(.2) : 0, k); } if (!k.n) this.kume.pop(); }
  doldur(ox, oz) { let i = 0; while (this.l.length < this.N * .8 && i++ < 90) { const q = this.bosYer(ox, oz, 6); if (!q) break; this.kumeKur(...q, rnd(14, 7) | 0, false); } }
  birak(s) { const k = s.km; s.km = null; if (k && --k.n <= 0) this.kume.splice(this.kume.indexOf(k), 1); } // yerden kalktı
  sil(s) { this.birak(s); const i = this.l.indexOf(s); if (i >= 0) { this.l[i] = this.l.at(-1); this.l.pop(); } }
  yakin(x, z, r) { let b = null, d = r; for (const s of this.l) if (s.d == 1 && !s.sah) { const q = Math.hypot(s.x - x, s.z - z); if (q < d) { d = q; b = s; } } return b; }
  icinde(x, z, r) { return this.l.filter(s => s.d == 1 && !s.sah && Math.hypot(s.x - x, s.z - z) < r); }
  // d: 0 düşüyor, 1 yerde, 2 kavanoza uçuyor
  adim(dt, b, agiz, onAl, onDus, en, k_) {
    const t = U.t.value; this.dg = (this.dg || 0) - dt; if (this.dg < 0) { this.dg = rnd(1.5, .6); if (this.l.length < this.N * .8) { const yak = Math.random() < .55; let q = null; if (yak) for (let i = 0; i < 12 && !q; i++) { const a = rnd(TAU), r = rnd(20, 9), x = b.x + Math.sin(a) * r, z = b.z + Math.cos(a) * r; if (Math.hypot(x, z) < SINIR - 5 && this.yer.gidilir(x, z) && !this.yer.engel.some(e => Math.hypot(e[0] - x, e[1] - z) < e[2] + 1) && !this.kume.some(k => Math.hypot(k.x - x, k.z - z) < 5)) q = [x, z]; } q ||= this.bosYer(b.x, b.z, 8); if (q) this.kumeKur(...q, rnd(13, 7) | 0, true); } }
    const { p, r, b: bb } = this.hal, A = this.A.array, B = this.B.array; let n = 0;
    for (let i = this.l.length; i--;) {
      const s = this.l[i]; s.t += dt; let y, x = s.x, z = s.z, ol = s.s, h = 1, ez = 0;
      if (s.d == 0) { if (s.t < 0) continue; const q = s.t / 1.15, k = Math.min(q, 1), zem = this.yer.bas(x, z) + s.s * .55; if (q >= 1) { const w = q - 1; y = zem + Math.max(0, Math.sin(w * 7)) * Math.exp(-w * 5) * .9; ez = Math.exp(-w * 9); if (!s.k) { s.k = 1; onDus?.(s); } if (w > .9) s.d = 1; } else { y = zem + s.y0 * (1 - k); x += s.gx * (1 - k); z += s.gz * (1 - k); h = 2.4; } s.ey = y; s.a += dt * (q < 1 ? 9 : 2 * Math.exp(-(q - 1) * 4)); }
      else if (s.d == 1) { y = this.yer.bas(x, z) + s.s * .55 + Math.max(0, Math.sin(t * 1.6 + s.f * 20)) * .05; const u = Math.hypot(b.x - x, b.z - z); if (u < 14) s.a += aci(s.a, Math.atan2(k_.x - x, k_.z - z) + (s.f - .5) * 1.1) * Math.min(1, dt * 3); if (u < 5) { y += Math.abs(Math.sin(t * 6 + s.f * 9)) * .16 * (1 - u / 5); } s.ey = y; }
      else { const q = clamp(s.t / .42, 0, 1); if (q >= 1) { onAl(s); this.sil(s); continue; } const k = q * q; x = lerp(s.x, agiz.x, k); z = lerp(s.z, agiz.z, k); y = lerp(s.ey, agiz.y + .1, k) + Math.sin(q * 3.14) * .9; ol *= (1 - k * .65) * clamp((Math.hypot(x - k_.x, y - k_.y, z - k_.z) - .35) / 2.4, .12, 1); s.a += dt * 12; }
      A.set([x, y, z, ol], n * 4); B.set([s.a, s.e * (s.d == 1 ? 1 : .4), s.kat, s.f], n * 4); p.set([x, y, z], n * 3); const c = this.rk[s.kat]; r.set([c[0], c[1], c[2], (.32 + .05 * Math.sin(t * 2 + s.f * 30)) * h], n * 4); bb.set([ol * (4.4 + s.kat * .7) * (h > 1 ? 1.4 : 1), 5], n * 2); n++;
    }
    this.g.instanceCount = n; this.A.needsUpdate = this.B.needsUpdate = true; this.hal.m.material.uniforms.ek.value = en; this.hal.kaydet(n);
    this.sy += dt; if (this.sy > .1) { this.sy = 0; this.isit(); }
  }
  isit() { // yıldızların çimene vuran ışığı: küçük bir ışık haritası
    const W = 128, f = this.f; f.fill(0); for (const s of this.l) { if (s.d == 0 && s.t < 1.15) continue; const c = this.rk[s.kat], x = (s.x / SZ + .5) * W - .5, z = (s.z / SZ + .5) * W - .5, i0 = Math.round(x), j0 = Math.round(z), g = s.d == 2 ? .12 : .3 + s.kat * .06; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const a = i0 + i, b = j0 + j; if (a < 0 || b < 0 || a >= W || b >= W) continue; const d = (a - x) ** 2 + (b - z) ** 2, k = g * Math.exp(-d * .55), o = (b * W + a) * 3; f[o] += c[0] * k; f[o + 1] += c[1] * k; f[o + 2] += c[2] * k; } }
    const D = this.id; for (let i = 0, j = 0; i < f.length; i += 3, j += 4) { D[j] = 255 * Math.min(1, Math.sqrt(1 - Math.exp(-f[i]))); D[j + 1] = 255 * Math.min(1, Math.sqrt(1 - Math.exp(-f[i + 1]))); D[j + 2] = 255 * Math.min(1, Math.sqrt(1 - Math.exp(-f[i + 2]))); } this.tx.needsUpdate = true;
  }
}
