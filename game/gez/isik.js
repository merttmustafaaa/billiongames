// Kütüphane ışığı: bölümler doldukça aydınlanır. Aynı hesap hem gölgelendiricide hem (insanlar için) burada
export const lin = h => [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => (v / 255) ** 2.2);
export const yol = u => { const v = document.documentElement.dataset.v; return v ? u + '?v=' + v : u; };
export const YER = [[1, -26], [-1, -26], [1, -18], [-1, -18], [1, -10], [-1, -10]].map(([s, z]) => ({ s, x: s * 6.4, z })); // bölüm kitaplıklarının ortası
export const uz = { uL: { value: new Float32Array(6) }, uG: { value: 0 } };
export const ZN = `uniform float uL[6];uniform float uG;
float zn(vec3 p){float l=.62*smoothstep(-6.5,1.,p.z)+.78*smoothstep(-32.,-40.,p.z)*(1.-.35*smoothstep(5.,14.,p.y));for(int i=0;i<6;i++){vec2 d=(p.xz-vec2(i%2==0?6.4:-6.4,-25.+8.*float(i/2)))/vec2(9.,5.4);l+=uL[i]*exp(-dot(d,d))*1.15;}return min(l+uG,1.);}
vec3 znc(vec3 c,vec3 p){float l=zn(p);return c*mix(vec3(.34,.36,.47),vec3(1.),l);}`;
const st = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function zon(x, z) { let l = .62 * st(-6.5, 1, z) + .78 * st(32, 40, -z); const u = uz.uL.value; for (let i = 0; i < 6; i++) { const a = (x - (i % 2 ? -6.4 : 6.4)) / 9, b = (z + 25 - 8 * (i >> 1)) / 5.4; l += u[i] * Math.exp(-a * a - b * b) * 1.15; } return Math.min(1, l + uz.uG.value); }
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
