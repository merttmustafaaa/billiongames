// Gök: kubbe, serpilen yıldızlar, samanyolu, takımyıldızlar, ay ve göğe uçan yıldızlar
import { T, U, GOK, RENK, TAU, clamp, lerp, yum, lin, tohum, rnd } from './ortak.js';
import { geo } from './model.js';
import { TAKIM } from './veri.js';
const UZ = 400, der = Math.PI / 180;
export const yon = (a, e) => new T.Vector3(-Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
// hayvanların yıldızdan bedeni: kenarları parlar, içinde minik yıldızlar kırpışır
export const ruh = (o = {}) => new T.ShaderMaterial({
  uniforms: { t: U.t, al: { value: 1 }, fz: { value: 0 }, gz: { value: 0 }, hz: { value: 0 }, dn: { value: 0 }, fa: { value: o.fa ?? 2.6 }, pr: { value: new T.Vector4(...(o.pr || [.3, -.3, .4, 1])) }, km: { value: new T.Color(...lin(o.renk || 0x8fd0ff)) }, bk: { value: o.bk || 20 }, dol: { value: o.dol ?? .3 } }, transparent: true, depthWrite: !!o.yaz, blending: o.yaz ? T.NormalBlending : T.AdditiveBlending, glslVersion: T.GLSL3,
  // pr: x bacak üst sınırı, y kuyruk başı, z kanat başı, w genlik
  vertexShader: `out vec3 vN,vW,vL;uniform float t,fz,gz,hz,dn,fa;uniform vec4 pr;void main(){vec3 p=position;
float b=max(pr.x-p.y,0.);float ph=fz+(p.z>0.?0.:3.14159)+(p.x>0.?0.:fa);p.x+=sin(ph)*b*.6*gz+sign(p.x)*hz*b*1.25;p.y+=max(cos(ph),0.)*b*.34*gz+sin(fz*2.-.6)*.035*gz*smoothstep(.35,1.,position.x)*step(0.,pr.x);p.x-=max(position.y-.78,0.)*hz*.55*step(pr.x,.31)*step(0.,pr.x);
float k=max(pr.y-p.x,0.);p.z+=sin(t*2.2+k*1.6)*k*.28*pr.w;
float w=max(abs(p.z)-pr.z,0.);p.y+=sin(fz-w*1.1)*w*.55*gz*pr.w;
p.z-=dn*position.x*position.x*.3;vL=position;vec4 q=modelMatrix*vec4(p,1.);vW=q.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader: `precision highp float;in vec3 vN,vW,vL;out vec4 o;uniform float t,al,bk,dol;uniform vec3 km;float hs(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.54);}
void main(){vec3 v=normalize(cameraPosition-vW);float f=pow(1.-abs(dot(normalize(vN),v)),1.8);vec3 q=vL*bk,c=floor(q);float h=hs(c);vec3 j=fract(q)-.5-(vec3(hs(c+1.),hs(c+2.),hs(c+3.))-.5)*.5;
float s=step(.8,h)*smoothstep(.28,.02,length(j))*(.55+.45*sin(t*3.+h*90.));vec3 k=km*(dol*${o.yaz ? '(.75+.55*normalize(vN).y)' : '1.'}+f*1.35)+vec3(1.,.93,.75)*s*${o.yaz ? '2.6' : '1.5'};k=1.-exp(-k*1.5);${o.yaz ? 'o=vec4(pow(k,vec3(.4545)),al*clamp(dol*1.5+.35+f+s,0.,1.));' : 'o=vec4(pow(k,vec3(.4545))*al,1.);'}}`
});
export const nokta = (n, uni = {}) => { // parlak noktalar: px konum, pr renk, pb boy (m) ; ekranda en az birkaç piksel
  const g = new T.BufferGeometry(), a = (k, s) => { const b = new T.BufferAttribute(new Float32Array(n * s), s); b.setUsage(T.DynamicDrawUsage); g.setAttribute(k, b); return b.array; }, p = a('position', 3), r = a('pr', 4), b = a('pb', 2);
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: { ek: { value: 800 }, ...uni }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, glslVersion: T.GLSL3, vertexShader: `in vec4 pr;in vec2 pb;out vec4 vR;out float vK;uniform float ek;void main(){vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=max(pb.x*ek*projectionMatrix[1][1]*.5/max(-q.z,.1),pb.y*ek/800.);vR=pr;vK=0.;if(pr.a<=0.)gl_Position=vec4(2.,2.,2.,1.);}`, fragmentShader: `precision highp float;in vec4 vR;in float vK;out vec4 o;void main(){vec2 c=gl_PointCoord*2.-1.;float d=length(c);if(d>1.)discard;float s=pow(1.-d,2.6)+smoothstep(.22,.0,d)*.9+max(0.,1.-abs(c.x*c.y)*70.)*pow(1.-d,3.)*.5;o=vec4(pow(vR.rgb,vec3(.4545))*s*vR.a,1.);}` })); m.frustumCulled = false;
  return { m, g, p, r, b, n, kaydet(k) { g.setDrawRange(0, k ?? n); for (const x in g.attributes) g.attributes[x].needsUpdate = true; } };
};
export class Gok {
  constructor(dusuk) {
    const S = this.sahne = new T.Scene(), R = tohum(11);
    // samanyolu dokusu
    const W = 512, H = 256, D = new Uint8Array(W * H * 4), G = new Float32Array(64 * 64).map(() => R()), gr = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, h = y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h), q = (a, b) => G[(b & 63) * 64 + (a & 63)]; return lerp(lerp(q(i, j), q(i + 1, j), u), lerp(q(i, j + 1), q(i + 1, j + 1), u), v); };
    const fbm = (x, y) => { let s = 0, a = .5; for (let k = 0; k < 5; k++) { s += a * gr(x * 2 ** k, y * 2 ** k); a *= .5; } return s; };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = i / W, kx = Math.abs(x - .5) * 2, n = fbm(kx * 26 + 3, j / 17), m = fbm(kx * 44 + 9, j / 9 + 20), y = (j / H - .5) * 2, b = Math.exp(-((y * 2.1) ** 2)), k = (j * W + i) * 4; D[k] = 255 * clamp(b * (n * 1.7 - .28) - Math.exp(-((y * 7 + (n - .5) * 5) ** 2)) * .42 * m, 0, 1); D[k + 1] = 255 * clamp(n, 0, 1); D[k + 2] = 255 * m; D[k + 3] = 255; }
    const tx = new T.DataTexture(D, W, H); tx.magFilter = tx.minFilter = T.LinearFilter; tx.wrapS = T.RepeatWrapping; tx.needsUpdate = true;
    this.kubbe = new T.Mesh(new T.SphereGeometry(500, 48, 32), new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { ...U, tx: { value: tx }, ak: { value: 0 } }, glslVersion: T.GLSL3, vertexShader: 'out vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `precision highp float;in vec3 vD;out vec4 o;uniform sampler2D tx;uniform float ak;${GOK}
float dag(float a,float s,float h){return h*(.5+.28*sin(a*3.+s)+.2*sin(a*7.+s*2.3)+.1*sin(a*17.+s)+.05*sin(a*39.));}
void main(){vec3 d=normalize(vD);vec3 c=gokR(d);
vec3 e=normalize(vec3(.62,.56,.55)),f=normalize(cross(e,vec3(0.,0.,1.))),g=cross(e,f);float la=asin(clamp(dot(d,e),-1.,1.)),lo=atan(dot(d,g),dot(d,f));vec4 q=texture(tx,vec2(lo/6.28318+.5,la/2.2+.5));
float s=smoothstep(.12,1.,gk),m=q.r*step(abs(la),1.1);c+=m*s*mix(vec3(.3,.25,.75),vec3(.95,.5,.75),q.g)*.55;c+=pow(m,4.)*s*vec3(1.,.85,.8)*.45;
float a=atan(d.x,d.z);if(ak>0.){float w=sin(a*2.+t*.05)*.5+sin(a*5.-t*.08)*.22,yy=(d.y-.30-w*.1)*4.2;c+=ak*exp(-yy*yy*mix(1.,6.,step(yy,0.)))*(.6+.4*sin(a*42.+sin(a*9.+t*.3)*3.))*mix(vec3(.1,.9,.6),vec3(.6,.25,.95),clamp(yy*.7+.3,0.,1.))*.55*smoothstep(-.9,.4,sin(a+2.2));}
vec3 uf=mix(gokR(vec3(d.x,.01,d.z)),gokR(vec3(d.x,.2,d.z)),.55);float y=d.y;c=mix(c,uf*.62,smoothstep(.004,-.004,y-.02-dag(a,1.,.17)));c=mix(c,uf*.4,smoothstep(.004,-.004,y-.005-dag(a,4.2,.1)));
o=vec4(son(c)+(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.)-.5)*.006,1.);}` })); this.kubbe.renderOrder = -9; S.add(this.kubbe);
    // serpme yıldızlar: gk arttıkça sırayla yanar
    const N = this.N = dusuk ? 2600 : 5200, p = new Float32Array(N * 3), q = new Float32Array(N * 4), z = new Float32Array(N * 2), e = new T.Vector3(.62, .56, .55).normalize(), v = new T.Vector3();
    for (let i = 0; i < N; i++) { do { v.set(R() * 2 - 1, R() * 1.08 - .08, R() * 2 - 1); } while (v.length() > 1 || v.length() < .1 || (i > N * .4 && Math.abs(v.clone().normalize().dot(e)) > .12 + R() * .3)); v.normalize(); p.set([v.x * 490, v.y * 490, v.z * 490], i * 3); const b = R() ** 5, c = R() < .7 ? [1, .95, .85] : R() < .5 ? [.6, .8, 1] : [1, .65, .75]; q.set([...c, R() * TAU], i * 4); z.set([1.1 + b * 4.6, i / N], i * 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('pr', new T.BufferAttribute(q, 4)); g.setAttribute('pb', new T.BufferAttribute(z, 2));
    this.serp = new T.Points(g, new T.ShaderMaterial({ uniforms: { ...U, ek: { value: 1 } }, transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, glslVersion: T.GLSL3, vertexShader: `in vec4 pr;in vec2 pb;out vec4 vR;uniform float t,gk,ek;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);float n=pow(gk,.8)*1.02+.006,a=smoothstep(n,n-.012,pb.y);gl_PointSize=(pb.x+2.)*ek*(1.+.12*sin(t*2.+pr.a*9.));vR=vec4(pr.rgb,a*(.75+.25*sin(t*(1.+pr.a*.4)+pr.a*20.))*min(1.,.35+pb.x*.3)*smoothstep(.03,.12,normalize(position).y));if(a<=0.)gl_Position=vec4(2.,2.,2.,1.);}`, fragmentShader: 'precision highp float;in vec4 vR;out vec4 o;void main(){float d=length(gl_PointCoord*2.-1.);o=vec4(vR.rgb*(pow(max(1.-d,0.),2.)*.9+smoothstep(.45,.1,d))*vR.a,1.);}' })); this.serp.frustumCulled = false; S.add(this.serp);
    // takımyıldızlar
    this.tk = TAKIM.map((k, i) => {
      const a = k.az * der, e = k.yk * der, n = yon(a, e), o = new T.Group(), xs = k.d.map(d => d[0]), ys = k.d.map(d => d[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, b = k.el / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
      const sag = new T.Vector3(Math.cos(a), 0, -Math.sin(a)), don = n.clone().negate(), ust = new T.Vector3().crossVectors(don, sag); o.matrixAutoUpdate = false; o.matrix.makeBasis(sag, ust, don).setPosition(n.clone().multiplyScalar(UZ)); o.matrixWorldNeedsUpdate = true; S.add(o);
      const P = k.d.map(d => new T.Vector3((d[0] - cx) * b, (d[1] - cy) * b, 0)), sek = new T.Mesh(geo(k.k), ruh({ renk: 0x6fa8ff, bk: 0.01, dol: .16, pr: [-99, -99, 99, 0] })); sek.material.depthTest = false; sek.scale.setScalar(b); if (k.ust) { sek.rotation.x = Math.PI / 2; } sek.position.set(-cx * b, -cy * b, 0); sek.renderOrder = 1; sek.visible = false; o.add(sek);
      const cg = new T.BufferGeometry(), cp = []; // çizgi: iki noktayı birleştiren ince şerit
      k.c.forEach(([x, y], j) => { const A = P[x], B = P[y], d = B.clone().sub(A), l = d.length(); d.normalize(); const q = [-d.y * .42, d.x * .42], s = d.clone().multiplyScalar(4), a1 = A.clone().add(s), b1 = B.clone().sub(s); if (l < 9) return; for (const [w, r] of [[a1, 1], [a1, -1], [b1, 1], [b1, 1], [a1, -1], [b1, -1]]) cp.push(w.x + q[0] * r, w.y + q[1] * r, Math.max(x, y)); });
      cg.setAttribute('position', new T.Float32BufferAttribute(cp, 3)); const ciz = new T.Mesh(cg, new T.ShaderMaterial({ uniforms: { yan: { value: 0 }, par: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'uniform float yan;varying float a;void main(){a=clamp(yan-position.z-.0,0.,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy,0.,1.);}', fragmentShader: 'uniform float par;varying float a;void main(){gl_FragColor=vec4(mix(vec3(.45,.6,.95),vec3(1.,.9,.65),par)*a*(.5+par*.5),1.);}' })); ciz.renderOrder = 2; ciz.frustumCulled = false; o.add(ciz);
      const nk = nokta(P.length); nk.m.material.depthTest = false; nk.m.renderOrder = 3; o.add(nk.m); P.forEach((v, j) => nk.p.set([v.x, v.y, 0], j * 3));
      return { k, o, P, sek, ciz, nk, n, a, e, yan: 0, par: 0, vur: P.map(() => 0), dun: P.map(v => v.clone().applyMatrix4(o.matrix)) };
    });
    // ay: uyuyan hilal, son takımyıldızdan sonra doğar
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), gr2 = x.createRadialGradient(128, 128, 40, 128, 128, 128); gr2.addColorStop(0, 'rgba(255,226,160,.42)'); gr2.addColorStop(1, 'rgba(255,226,160,0)'); x.fillStyle = gr2; x.fillRect(0, 0, 256, 256); x.save(); x.beginPath(); x.arc(128, 128, 78, 0, TAU); x.clip(); x.fillStyle = '#ffedbd'; x.fillRect(0, 0, 256, 256); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(168, 104, 70, 0, TAU); x.fill(); x.restore(); x.strokeStyle = '#8a5a3a'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.arc(78, 140, 9, .2, 2.7); x.stroke(); x.beginPath(); x.arc(94, 164, 8, .4, 2.2); x.stroke(); x.fillStyle = 'rgba(240,140,120,.45)'; x.beginPath(); x.arc(76, 160, 8, 0, TAU); x.fill();
    this.ay = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false, depthWrite: false })); this.ay.scale.setScalar(120); this.ay.material.opacity = 0; this.ay.renderOrder = 4; S.add(this.ay);
    // göğe uçanlar: baş + iz
    this.uc = []; this.IZ = dusuk ? 7 : 11; this.EN = dusuk ? 90 : 170; this.un = nokta(this.EN * this.IZ + 260); this.kiv = []; this.kuy = [];
  }
  hedef(i, yer) { const k = this.tk[i]; if (!k) { const v = yon(rnd(TAU), rnd(.3, 1.2)); return v.multiplyScalar(UZ); } return k.dun[yer]; }
  sira(i, oran) { const k = this.tk[i]; return k ? Math.min(k.P.length - 1, Math.floor(oran * k.P.length)) : 0; }
  at(p0, kat, i, yer, var_, hiz = 1) { if (this.uc.length >= this.EN) { var_?.(); return; } const h = this.hedef(i, yer); this.uc.push({ a: p0.clone(), h, kat, t: 0, s: rnd(1.35, 1.1) / hiz, i, yer, var_, y: rnd(9, 5), sa: rnd(3, -3), sb: rnd(3, -3) }); }
  kivilcim(p, n, kat, g = 3, omur = .7) { const c = lin(RENK[kat]); for (let i = 0; i < n && this.kiv.length < 240; i++) this.kiv.push({ x: p.x, y: p.y, z: p.z, u: rnd(g, -g), v: rnd(g * 1.3, g * .2), w: rnd(g, -g), t: 0, s: omur * rnd(1.2, .6), c }); }
  konum(u, t, kam, o) { // el -> yukarı kavis -> gökteki yer; sonda hızla küçülür
    const q = clamp(t, 0, 1), k = q * q * q, b = q * (1 - q); return o.set(u.a.x + u.sa * b * 2 + (kam.x + u.h.x - u.a.x) * k * k, u.a.y + (1 - (1 - q) ** 2) * u.y + (u.h.y - u.a.y) * k * k, u.a.z + u.sb * b * 2 + (kam.z + u.h.z - u.a.z) * k * k);
  }
  adim(dt, kam, en) {
    const t = U.t.value, v = new T.Vector3(), { p, r, b } = this.un; let n = 0; this.serp.material.uniforms.ek.value = en / 900; this.un.m.material.uniforms.ek.value = en;
    for (let j = this.uc.length; j--;) { const u = this.uc[j]; u.t += dt / u.s; if (u.t >= 1) { const k = this.tk[u.i]; if (k) k.vur[u.yer] = 1; u.var_?.(); this.uc[j] = this.uc.at(-1); this.uc.pop(); } }
    for (const u of this.uc) { const c = lin(RENK[u.kat]); for (let i = 0; i < this.IZ; i++) { const q = u.t - i * .016; if (q < 0) break; this.konum(u, q, kam, v); const f = 1 - i / this.IZ; p.set([v.x, v.y, v.z], n * 3); r.set([c[0], c[1], c[2], f * f * (i ? .5 : 1.1)], n * 4); b.set([(i ? .5 : 1) * f + u.kat * .12, (i ? 5 : 17) * f + 1], n * 2); n++; } }
    for (let j = this.kiv.length; j--;) { const k = this.kiv[j]; k.t += dt; if (k.t > k.s) { this.kiv[j] = this.kiv.at(-1); this.kiv.pop(); continue; } k.v -= 5 * dt; k.x += k.u * dt; k.y += k.v * dt; k.z += k.w * dt; p.set([k.x, k.y, k.z], n * 3); r.set([...k.c, 1 - k.t / k.s], n * 4); b.set([.16, 2], n * 2); n++; }
    this.kuy.forEach((q, i) => { const f = 1 - i / 16; p.set([q.x, q.y, q.z], n * 3); r.set([1, .85, .45, f * f * (i ? .6 : 1.4)], n * 4); b.set([1.1 * f, (i ? 20 : 46) * f], n * 2); n++; });
    this.un.kaydet(n);
    this.tk.forEach((k, i) => {
      const { nk, P } = k; nk.m.material.uniforms.ek.value = en; for (let j = 0; j < P.length; j++) { k.vur[j] = Math.max(0, k.vur[j] - dt * 2.6); const y = clamp(k.yan - j, 0, 1), s = k.acik ? 1 : 0, l = j == Math.floor(k.yan); nk.r.set(y >= 1 ? [1, .9, .62, 1] : [.5, .7, 1, s * (l ? .5 + .3 * Math.sin(t * 4) : .2) + y * .4], j * 4); nk.b.set([(y >= 1 ? 11 + Math.sin(t * 2 + j) * 1.2 + k.par * 4 : 6) + k.vur[j] * 9, 4], j * 2); } nk.kaydet();
      k.ciz.material.uniforms.yan.value = k.yan; k.ciz.material.uniforms.par.value = k.par; const f = k.fig || 0; k.sek.visible = f > .01; k.sek.material.uniforms.al.value = f * (.62 + .06 * Math.sin(t * .9 + i));
    });
  }
}
