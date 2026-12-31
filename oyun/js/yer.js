// Çayır: yükseklik, zemin, çimen, ağaçlar, göl, gözlemevi
import { T, U, SZ, SU, YER, ISIK, GOK, malzeme, tohum, clamp, lerp, yum, lin, TAU } from './ortak.js';
import { geo } from './model.js';
export const GOL = [-25, -19], TEPE = [19, -37], BAS = [0, 17], SINIR = 57;
const GOZ = [14.5, -39], ISK = { x: -13.2, z: -11.6, a: Math.atan2(GOL[0] + 13.2, GOL[1] + 11.6) };
const YOL = [[[0, 24], [.5, 12], [-1, 2], [4, -8], [11, -17], [18.5, -25], [20.2, -33]], [[-1, 2], [-6, -4], [-12, -10.6]]];
const parcaU = (x, z, a, b) => { const ex = b[0] - a[0], ez = b[1] - a[1], t = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez), 0, 1); return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t); };
const yolU = (x, z) => { let d = 99; for (const y of YOL) for (let i = 1; i < y.length; i++) d = Math.min(d, parcaU(x, z, y[i - 1], y[i])); return d; };
const golU = (x, z) => { const dx = x - GOL[0], dz = z - GOL[1], a = Math.atan2(dz, dx); return Math.hypot(dx, dz) / (15 + 1.6 * Math.sin(a * 2 + 1) + 1.1 * Math.sin(a * 3)); };
export function yuk(x, z) {
  let h = 2.1 + .85 * Math.sin(x * .058 + 1) * Math.cos(z * .05 + .4) + .4 * Math.sin(x * .11 + z * .083) + .14 * Math.sin(x * .27) * Math.sin(z * .31);
  const t = Math.hypot(x - TEPE[0], z - TEPE[1]); h = lerp(6.6, h, yum(8.5, 25, t));
  h = lerp(-1.5, h, yum(.62, 1.3, golU(x, z))); const r = Math.hypot(x, z); const a = Math.atan2(z, x); return h + yum(53, 79, r) * (6.5 + 2 * Math.sin(a * 3 + 1) + 1.3 * Math.sin(a * 7) + .6 * Math.sin(a * 13));
}
export function yerKur(sahne, dusuk) {
  const R = tohum(7), N = 256, H = new Float32Array(N * N), M = 512, O = new Uint8Array(M * M * 4), engel = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = yuk((i / 255 - .5) * SZ, (j / 255 - .5) * SZ);
  const ht = new T.DataTexture(H, N, N, T.RedFormat, T.FloatType); ht.needsUpdate = true; U.yuk.value = ht;
  // ---- yerleşim ----
  const bos = (x, z, r) => yolU(x, z) > r + 1.1 && golU(x, z) > 1.28 + r * .05 && Math.hypot(x - 17, z + 38) > 12 && Math.hypot(x - BAS[0], z - BAS[1]) > 7 && engel.every(e => Math.hypot(e[0] - x, e[1] - z) > e[2] + r);
  const agac = [[], [], [], []];
  for (let i = 0, d = 0; i < 1400 && d < 74; i++) { const a = R() * TAU, r = d < 40 ? 40 + R() * 24 : 9 + R() * 40, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!bos(x, z, r > 40 ? 2.1 : 3.4)) continue; const k = r > 46 ? (R() < .6 ? 3 : R() < .5 ? 0 : 1) : (R() < .22 ? 2 : R() < .5 ? 0 : R() < .6 ? 1 : 3); agac[k].push([x, z, .85 + R() * .5 + (r > 46 ? .35 : 0), R() * TAU]); engel.push([x, z, .55]); d++; }
  const tas = [], mantar = [], cit = [];
  for (let i = 0; i < 900 && tas.length < 30; i++) { const a = R() * TAU, r = 5 + R() * 50, x = Math.cos(a) * r, z = Math.sin(a) * r; if (bos(x, z, 1.2)) { const s = .5 + R() * .9; tas.push([x, z, s, R() * TAU]); engel.push([x, z, s * .62]); } }
  for (const k of agac) for (const [x, z] of k) if (Math.hypot(x, z) < 50 && R() < .55) { const a = R() * TAU; mantar.push([x + Math.cos(a) * 1.15, z + Math.sin(a) * 1.15, .9 + R() * .9, R() * TAU]); }
  for (const [x, z, a] of [[3.4, 9, 1.62], [3.1, 6.3, 1.7], [-3.6, 10.6, 1.5], [-3.7, 7.9, 1.58], [16.6, -20.2, -.86], [18.9, -22.3, -.6], [24.4, -31, 1.5]]) cit.push([x, z, 1, a]);
  // ---- örtü dokusu: r çimen, g gölge, b yol ----
  const golge = new Float32Array(M * M).fill(1), leke = (x, z, r, k) => { const c = (x / SZ + .5) * M, q = (z / SZ + .5) * M, w = Math.ceil(r / SZ * M); for (let j = -w; j <= w; j++) for (let i = -w; i <= w; i++) { const X = Math.round(c + i), Y = Math.round(q + j); if (X < 0 || Y < 0 || X >= M || Y >= M) continue; golge[Y * M + X] *= 1 - k * (1 - yum(.25, 1, Math.hypot(i, j) / w)); } };
  agac.forEach((l, k) => l.forEach(([x, z, s]) => leke(x, z, [2.5, 2.3, 2.1, 1.9][k] * s, .62))); tas.forEach(([x, z, s]) => leke(x, z, s * 1.2, .5)); for (const [x, z, r] of [[14.5, -39, 4.4], [18, -39, 3.8], [21.5, -39, 3.8], [19.8, -36.6, 2]]) leke(x, z, r, .5); cit.forEach(c => leke(c[0], c[1], 1.2, .25));
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const x = ((i + .5) / M - .5) * SZ, z = ((j + .5) / M - .5) * SZ, g = golU(x, z), y = yolU(x, z) + .35 * Math.sin(x * 1.7 + z) * Math.sin(z * 1.9), e = Math.hypot(x - 14.5, z + 39) < 3.1 || (Math.abs(x - 19.7) < 2.8 && Math.abs(z + 39) < 2.2), k = (j * M + i) * 4;
    const yo = 1 - yum(.75, 1.5, y); O[k] = 255 * (e ? 0 : (1 - yo) * yum(.98, 1.1, g)); O[k + 1] = 255 * golge[j * M + i]; O[k + 2] = 255 * yo; O[k + 3] = 255;
  }
  const ot = new T.DataTexture(O, M, M, T.RGBAFormat); ot.magFilter = ot.minFilter = T.LinearFilter; ot.needsUpdate = true; U.ort.value = ot;
  // ---- zemin ----
  const n = 168, g = new T.PlaneGeometry(SZ, SZ, n, n).rotateX(-Math.PI / 2), P = g.attributes.position, Nn = g.attributes.normal;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), e = .35; P.setY(i, yuk(x, z)); const a = yuk(x - e, z) - yuk(x + e, z), b = yuk(x, z - e) - yuk(x, z + e), l = Math.hypot(a, 2 * e, b); Nn.setXYZ(i, a / l, 2 * e / l, b / l); }
  g.setAttribute('renk', new T.BufferAttribute(new Float32Array(P.count * 4).fill(1), 4));
  const CIM = `vec3 cimR(vec2 p){float a=sin(p.x*.21+sin(p.y*.17)*1.6)*sin(p.y*.23+1.)*.5+.5,b=sin(p.x*.9+p.y*.7)*sin(p.y*1.1-p.x*.4)*.5+.5;return mix(mix(vec3(.018,.105,.1),vec3(.05,.2,.12),a),vec3(.085,.21,.2),b*.35);}`;
  sahne.add(new T.Mesh(g, malzeme({ fh: `uniform sampler2D ort;uniform vec3 by;${CIM}`, f: `vec4 q=texture(ort,vW.xz/${SZ}.+.5);float b=sin(vW.x*5.)*sin(vW.z*5.7)*.5+.5;a=cimR(vW.xz)*mix(.72,.88,b);a=mix(a,mix(vec3(.2,.15,.16),vec3(.34,.26,.24),b),q.b*.85);a=mix(a,vec3(.16,.14,.17),smoothstep(${(SU + .45).toFixed(2)},${(SU - .05).toFixed(2)},vW.y)*(1.-q.b));vC.a;a*=mix(1.,q.g,.8);{vec2 z=vW.xz-by.xz;a*=1.-.55*exp(-dot(z,z)*7.);}`.replace('vC.a;', '') })));
  // ---- çimen: karoyla oyuncunun çevresinde döner ----
  const KARO = dusuk ? 34 : 50, AD = dusuk ? 9000 : 24000, bl = [], br = [], bn = []; for (let i = 0; i < 6; i++) { const a = i * 2.4, x = Math.cos(a) * .12, z = Math.sin(a) * .12, w = .021, h = .27 + R() * .2, c = Math.cos(a + 1.2) * w, s = Math.sin(a + 1.2) * w, ex = Math.cos(a) * .11, ez = Math.sin(a) * .11; bl.push(x - c, 0, z - s, x + c, 0, z + s, x + ex, h, z + ez); br.push(0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1); bn.push(0, 1, 0, 0, 1, 0, 0, 1, 0); }
  const cg = new T.InstancedBufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(bl, 3)); cg.setAttribute('normal', new T.Float32BufferAttribute(bn, 3)); cg.setAttribute('renk', new T.Float32BufferAttribute(br, 4));
  const yerl = k => { const a = new Float32Array(k * 4); for (let i = 0; i < k; i++) a.set([R() * KARO, R() * KARO, R() * TAU, .7 + R() * .7], i * 4); return new T.InstancedBufferAttribute(a, 4); }; cg.setAttribute('ip', yerl(AD)); cg.instanceCount = AD;
  const KAY = `vec2 c=ip.xy;c=mod(c-by.xz+${KARO / 2}.,${KARO}.)+by.xz-${KARO / 2}.;vec4 q=texture(ort,c/${SZ}.+.5);float u=length(c-by.xz),kk=q.r*ip.w*(1.-smoothstep(${(KARO * .36).toFixed(2)},${(KARO * .49).toFixed(2)},u))*step(length(c),66.);`;
  const cm = new T.Mesh(cg, malzeme({ vh: `in vec4 ip;uniform vec3 by;out vec2 vP;out float vS;`, v: `${KAY}float s=sin(ip.z),k=cos(ip.z);p.xz=mat2(k,-s,s,k)*p.xz;p*=vec3(1.15,1.,1.15)*step(.12,kk)*kk;float ru=sin(t*1.3+c.x*.35+c.y*.22)*.5+sin(t*2.9+c.x*1.1)*.2;p.xz+=vec2(.13,.07)*ru*p.y*2.;vec2 z=c-by.xz;float e=exp(-dot(z,z)*2.2);p.xz+=z*e*p.y*1.5;p.y*=1.-e*.55;p+=vec3(c.x,yk(c)-.05,c.y);vC=vec4(1.,1.,1.,1.);vP=c;vS=renk.r;`, fh: `in vec2 vP;in float vS;uniform sampler2D ort;${CIM}`, f: `n=vec3(0.,1.,0.);a=cimR(vP)*mix(.72,1.75,vS)*mix(1.,texture(ort,vP/${SZ}.+.5).g,.8);a+=vG*.05*vS;` }, {}, { side: T.DoubleSide })); cm.frustumCulled = false; sahne.add(cm);
  // çiçekler: yaprakları gece hafif parlar
  const fl = []; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, b = a - .5, c = a + .5; fl.push(0, .02, 0, Math.cos(b) * .1, .045, Math.sin(b) * .1, Math.cos(a) * .15, .05, Math.sin(a) * .15, 0, .02, 0, Math.cos(a) * .15, .05, Math.sin(a) * .15, Math.cos(c) * .1, .045, Math.sin(c) * .1); }
  const cf = new T.InstancedBufferGeometry(), FA = dusuk ? 260 : 620; cf.setAttribute('position', new T.Float32BufferAttribute(fl, 3)); cf.setAttribute('normal', new T.Float32BufferAttribute(fl.map((_, i) => i % 3 == 1 ? 1 : 0), 3)); cf.setAttribute('renk', new T.Float32BufferAttribute(new Float32Array(fl.length / 3 * 4).fill(1), 4)); cf.setAttribute('ip', yerl(FA)); cf.instanceCount = FA;
  const cc = new T.Mesh(cf, malzeme({ vh: `in vec4 ip;uniform vec3 by;out vec3 vL;`, v: `${KAY}float s=sin(ip.z),k=cos(ip.z);vL=vec3(p.x,ip.z,p.z);p.xz=mat2(k,-s,s,k)*p.xz;p.y+=p.x*.35;p*=step(.45,kk)*ip.w;p+=vec3(c.x+sin(t*1.3+c.x*.35+c.y*.22)*.05,yk(c)+.3*ip.w,c.y);vC=vec4(1.);`, fh: 'in vec3 vL;', f: `float r=length(vL.xz),h=fract(vL.y*1.7);vec3 k=h<.34?vec3(.75,.8,1.):h<.67?vec3(.95,.45,.7):vec3(.45,.55,1.);n=vec3(0.,1.,0.);a=mix(vec3(1.,.75,.25),k,smoothstep(.035,.05,r));e=a*mix(.1,.16,gk);` }, {}, { side: T.DoubleSide })); cc.frustumCulled = false; sahne.add(cc);
  // ---- modeller ----
  const D = new T.Object3D(), dizi = (ad, l, mt, dy = 0) => { const m = new T.InstancedMesh(geo(ad), mt, l.length); l.forEach(([x, z, s, a], i) => { D.position.set(x, yuk(x, z) + dy, z); D.rotation.set(0, a, 0); D.scale.setScalar(s); D.updateMatrix(); m.setMatrixAt(i, D.matrix); }); m.frustumCulled = false; sahne.add(m); return m; };
  const duz = malzeme(), yap = malzeme({ w: `float ks=smoothstep(1.2,4.,p.y);w.xz+=vec2(sin(t*.9+w.x*.3+p.y*.5),cos(t*.8+w.z*.3))*.07*ks;` });
  agac.forEach((l, i) => dizi(['agac0', 'agac1', 'agac2', 'cam'][i], l, yap, -.08)); dizi('tas', tas, duz, -.05); dizi('cit', cit, duz); dizi('mantarsap', mantar, duz);
  dizi('mantar', mantar, malzeme({ f: `a=vec3(.12,.55,.6);e=vec3(.05,.55,.6)*(.55+.2*sin(t*1.1+vW.x))*vC.a;` }));
  const ko = (ad, mt, x, y, z, a) => { const m = new T.Mesh(geo(ad), mt); m.position.set(x, y, z); m.rotation.y = a; sahne.add(m); return m; };
  ko('gozlem', duz, GOZ[0], 6.75, GOZ[1], 0); ko('pencere', malzeme({ f: `a=vec3(.1,.12,.2);e=vec3(1.,.62,.22)*mix(.06,1.5,smoothstep(.02,.25,gk));` }), GOZ[0], 6.75, GOZ[1], 0); ko('iskele', duz, ISK.x, SU - .1, ISK.z, ISK.a);
  dizi('nilufer', [[-20, -26, 1.3, 1], [-31, -14, 1.5, 3], [-29, -26.5, 1.1, 5], [-18.5, -21, 1, 2.2]], malzeme({ w: 'w.y+=sin(t*.8+w.x)*.015;' })).children; sahne.children.at(-1).position.y = 0; { const m = sahne.children.at(-1); for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, D.matrix); D.matrix.elements[13] = SU + .03; m.setMatrixAt(i, D.matrix); } }
  engel.push([14.5, -39, 3.1], [17.8, -39, 2.3], [20.2, -39, 2.3], [21.2, -39, 2.3]);
  // ---- göl: göğün aynası ----
  const ay = new T.WebGLRenderTarget(512, 512), su = new T.Mesh(new T.CircleGeometry(21, 48).rotateX(-Math.PI / 2), new T.ShaderMaterial({
    uniforms: { ...U, ay: { value: ay.texture }, ek: { value: new T.Vector2(1, 1) } }, transparent: true, glslVersion: T.GLSL3,
    vertexShader: `out vec3 vW;${YER}out float vH;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`.replace('out float vH;', ''),
    fragmentShader: `precision highp float;in vec3 vW;out vec4 o;uniform sampler2D ay;uniform vec2 ek;${GOK}${YER}
void main(){vec3 v=cameraPosition-vW;float d=length(v);v/=d;float h=${SU}-yk(vW.xz);vec2 r=vec2(sin(vW.x*2.3+t*.8+sin(vW.z*1.7+t*.5)),sin(vW.z*2.9-t*.7+sin(vW.x*1.3)))*.006*min(1.,8./d);
vec2 uv=gl_FragCoord.xy/ek;uv=vec2(uv.x,1.-uv.y)+r;vec3 c=texture(ay,uv).rgb;c=-log(max(1.-pow(c,vec3(2.2)),.002))/1.55;float f=mix(.55,.95,pow(1.-max(v.y,0.),2.));
c=mix(vec3(.008,.03,.06),c,f);c+=isiAl(vW)*.35;float k=smoothstep(.0,.35,h),p=smoothstep(.1,.02,abs(h-.1-.05*sin(t*.9+vW.x)));c+=p*.05*mix(vec3(.3,.5,.8),vec3(1.,.8,.9),gk);
o=vec4(son(c),smoothstep(-.02,.12,h)*mix(.75,1.,k));}` }));
  su.position.set(GOL[0], SU, GOL[1]); sahne.add(su);
  const iskelede = (x, z) => { const s = Math.sin(ISK.a), c = Math.cos(ISK.a), dx = x - ISK.x, dz = z - ISK.z, lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < .8 && lz > -2.9 && lz < 2.45; };
  return { engel, su, ay, bas: (x, z) => iskelede(x, z) ? Math.max(yuk(x, z), SU + .37) : yuk(x, z), iskelede, gidilir: (x, z) => iskelede(x, z) || (yuk(x, z) > SU + .12) };
}
