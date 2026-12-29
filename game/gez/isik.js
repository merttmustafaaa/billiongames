// Kütüphane ışığı: bölümler doldukça aydınlanır. Aynı hesap hem gölgelendiricide hem (insanlar için) burada
export const lin = h => [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => (v / 255) ** 2.2);
export const yol = u => { const v = document.documentElement.dataset.v; return v ? u + '?v=' + v : u; };
export const GOZ = 6.9, YER = Array.from({ length: 16 }, (_, i) => { const s = i % 2 ? -1 : 1, r = i >> 1; return { s, x: s * 6.4, z: r < 3 ? -26 + 8 * r : -26 - GOZ * (r - 2) }; }); // kitaplıkların ortası; ilk altısı ilk salonda, sonrakiler salon uzadıkça
export const uz = { uL: { value: new Float32Array(16) }, uG: { value: 0 }, uE: { value: 0 } };
export const ZN = `uniform float uL[16];uniform float uG,uE;float zk(float a){return exp(-a*a);}
float zn(vec3 p){float l=.62*smoothstep(-6.5,1.,p.z)+.78*(1.-smoothstep(-40.,-32.,p.z+uE))*(1.-.35*smoothstep(5.,14.,p.y));float sa=zk((p.x-6.4)/9.),so=zk((p.x+6.4)/9.);for(int r=0;r<8;r++){float zc=r<3?-25.+8.*float(r):-25.-6.9*float(r-2);l+=(uL[r*2]*sa+uL[r*2+1]*so)*zk((p.z-zc)/5.4)*1.15;}return min(l+uG,1.);}
vec3 znc(vec3 c,vec3 p){float l=zn(p);return c*mix(vec3(.34,.36,.47),vec3(1.),l);}`;
const st = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function zon(x, z) { let l = .62 * st(-6.5, 1, z) + .78 * st(32, 40, -z - uz.uE.value); const u = uz.uL.value; for (let i = 0; i < 16; i++) { if (!u[i]) continue; const a = (x - YER[i].x) / 9, b = (z - YER[i].z - 1) / 5.4; l += u[i] * Math.exp(-a * a - b * b) * 1.15; } return Math.min(1, l + uz.uG.value); }
// insanların ışığı: tavandan sıcak, yandan serin
export const LIGHT = `uniform vec3 sun;uniform float kis;
vec3 shade(vec3 a,vec3 n,vec3 v,float sv,float kv,float ao,float metal,float em){float d=max(dot(n,sun),0.);vec3 amb=mix(vec3(.34,.23,.15),vec3(.98,.86,.66),n.y*.5+.5)*ao;vec3 c=a*(amb+vec3(1.5,1.2,.82)*d*.75+vec3(.3,.38,.55)*max(dot(n,normalize(vec3(-.5,.2,.7))),0.)*.5);return c*mix(vec3(.3,.33,.44),vec3(1.),kv);}
vec3 fogc(vec3 c,float d,vec3 v){return c;}`;
let no = 0;
// üç.js malzemesine bölge ışığını ekler; önceden yazılmış ekleri bozmaz
export function isikli(m) {
  if (!m || m.zn) return m; m.zn = ++no; const o = m.onBeforeCompile, k = 'zn' + no; m.customProgramCacheKey = () => k;
  m.onBeforeCompile = (q, r) => { o && o.call(m, q, r); Object.assign(q.uniforms, uz); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWz;').replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWz=(modelMatrix*wq).xyz;}'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWz;\n' + ZN).replace('#include <opaque_fragment>', 'outgoingLight=znc(outgoingLight,vWz);\n#include <opaque_fragment>'); }; m.needsUpdate = true; return m;
}
