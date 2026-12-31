// Her yerde kullanılan küçük işler ve ortak ışık (bütün nesneler aynı geceyi paylaşır)
import * as T from './three.min.js';
export { T };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
export const yum = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const aci = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)); // a'dan b'ye en kısa dönüş
export const rnd = (a = 1, b = 0) => b + Math.random() * (a - b), sec = a => a[Math.random() * a.length | 0];
export const lin = h => [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => (v / 255) ** 2.2);
export const tohum = a => () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
const v3 = h => `vec3(${lin(h).map(v => v.toFixed(5))})`;
export const SZ = 160, SU = .35; // zemin karesi (m), göl yüzeyi
export const U = { t: { value: 0 }, gk: { value: 0 }, isi: { value: null }, yuk: { value: null }, ort: { value: null }, jp: { value: new T.Vector4() }, by: { value: new T.Vector3() } };
export const RENK = [0xffcf45, 0x74d4ff, 0xff8ccf, 0xc6a2ff], KAT = [1, 5, 25, 100];

export const GOK = `uniform float t,gk;
vec3 gokR(vec3 d){float y=max(d.y,0.);
vec3 a=mix(${v3(0x2b4470)},${v3(0x111c40)},smoothstep(0.,.28,y));a=mix(a,${v3(0x070a1d)},smoothstep(.2,.9,y));
vec3 b=mix(${v3(0xf3a3b8)},${v3(0x9a6fd6)},smoothstep(0.,.13,y));b=mix(b,${v3(0x4a3fae)},smoothstep(.08,.42,y));b=mix(b,${v3(0x1d1f63)},smoothstep(.35,.95,y));
return mix(a,b*.8,gk);}
vec3 son(vec3 c){c=1.-exp(-c*1.55);return pow(c,vec3(1./2.2));}`;
// ortak aydınlatma: gök rengi + yumuşak ay ışığı + yerdeki yıldızların ısısı + sırttaki kavanoz
export const ISIK = GOK + `uniform vec4 jp;
vec3 aydin(vec3 a,vec3 n,vec3 w,vec3 v,float ao,vec3 g){
vec3 u=mix(${v3(0x4a68a8)},${v3(0xa79cf0)},gk),al=mix(${v3(0x1c2850)},${v3(0x6a568c)},gk);
vec3 l=mix(al,u,n.y*.5+.5)*mix(.8,1.05,gk);
l+=max(dot(n,normalize(vec3(.35,.75,.45)))*.7+.3,0.)*mix(${v3(0x5a7ab8)}*.45,${v3(0xffd9e8)}*.62,gk);
l*=ao;l+=g*(.75+.25*n.y)*mix(1.,ao,.6);
vec3 q=jp.xyz-w;float d=dot(q,q);l+=${v3(0xffc65a)}*jp.w/(1.+d*.9)*max(dot(n,q/sqrt(d+.01))*.6+.4,0.);
float r=pow(1.-max(dot(n,v),0.),3.);
return a*l+r*u*.22*ao;}
vec3 sis(vec3 c,vec3 v,float d){vec3 k=gokR(normalize(vec3(-v.x,.035,-v.z)));return mix(c,k,min(1.-exp(-max(d-8.,0.)*.0105),.9));}`;
export const YER = `uniform sampler2D isi,yuk,ort;
float yk(vec2 p){vec2 q=(p/${SZ}.+.5)*255.;ivec2 i=ivec2(clamp(q,0.,254.));vec2 f=clamp(q-vec2(i),0.,1.);
return mix(mix(texelFetch(yuk,i,0).r,texelFetch(yuk,i+ivec2(1,0),0).r,f.x),mix(texelFetch(yuk,i+ivec2(0,1),0).r,texelFetch(yuk,i+ivec2(1,1),0).r,f.x),f.y);}
vec3 isiAl(vec3 w){vec3 g=texture(isi,w.xz/${SZ}.+.5).rgb;return g*g*3.2*exp(-max(w.y-yk(w.xz),0.)*.55);}`;
// Işıklı düz malzeme. ek.v: köşe kaydırma kodu, ek.f: renk kodu
export const malzeme = (ek = {}, uni = {}, o = {}) => new T.ShaderMaterial({
  uniforms: { ...U, ...uni }, glslVersion: T.GLSL3, ...o,
  vertexShader: `in vec4 renk;out vec4 vC;out vec3 vN,vW,vG;${YER}uniform float t;${ek.vh || ''}
void main(){vC=renk;vec3 p=position,n=normal;mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=m*instanceMatrix;
#endif
${ek.v || ''}
vec4 w=m*vec4(p,1.);${ek.w || ''}vW=w.xyz;vN=mat3(m)*n;vG=isiAl(vW);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `precision highp float;in vec4 vC;in vec3 vN,vW,vG;out vec4 o;${ISIK}${ek.fh || ''}
void main(){vec3 v=cameraPosition-vW;float d=length(v);v/=d;vec3 n=normalize(vN),a=vC.rgb,e=vec3(0.);${ek.f || ''}
o=vec4(son(sis(aydin(a,n,vW,v,vC.a,vG)+e,v,d)),1.);}`
});
