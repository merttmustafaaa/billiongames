// Yıldız bekçisi: başlık, pelerin, sırtta cam kavanoz
import { T, U, RENK, lin, malzeme, clamp, lerp, TAU, tohum } from './ortak.js';
import { geo } from './model.js';
export class Bekci {
  constructor(sahne) {
    const g = this.g = new T.Group(), mt = malzeme(), me = (a, m = mt) => new T.Mesh(geo(a), m); sahne.add(g); g.scale.setScalar(1.12);
    this.gv = new T.Group(); g.add(this.gv); this.sal = { value: new T.Vector2() }; this.ayk = { value: new T.Vector2() };
    this.gv.add(me('govde', malzeme({ vh: 'uniform vec2 sal,ayk;', v: 'float hm=pow(clamp((.6-p.y)/.45,0.,1.),2.),ya=mix(ayk.x,ayk.y,smoothstep(-.14,.14,p.x));p.z+=ya*hm*(ya*p.z>0.?.62:.3);p.x+=(sin(t*2.+p.z*8.)*.012+sal.x*.1)*hm;p.z-=sal.y*.07*hm;' }, { sal: this.sal, ayk: this.ayk })), me('aski'));
    this.bas = new T.Group(); this.bas.position.y = .66; this.gv.add(this.bas); const b = me('bas'); b.position.y = -.66; this.bas.add(b);
    this.sap = me('sapka', malzeme({ vh: 'uniform vec2 sal;', v: 'float hm=clamp(-p.z*2.6-.1,0.,1.)*step(.9,p.y);p.y+=(sal.y*.16+sin(t*3.)*.012)*hm;p.x+=sal.x*.22*hm;' }, { sal: this.sal })); this.sap.position.y = -.66; this.bas.add(this.sap);
    this.kol = [-1, 1].map(s => { const k = me('kol'); k.position.set(.165 * s, .55, .01); this.gv.add(k); return k; }); this.bot = [-1, 1].map(s => { const k = me('bot'); k.position.x = .1 * s; g.add(k); return k; });
    const kv = this.kv = new T.Group(); kv.position.set(0, .26, -.36); this.gv.add(kv);
    const pr = [[0, 0], [.13, 0], [.165, .03], [.175, .1], [.175, .3], [.155, .37], [.115, .41], [.115, .45]].map(q => new T.Vector2(...q));
    this.cam = new T.Mesh(new T.LatheGeometry(pr, 24), new T.ShaderMaterial({ uniforms: { ...U, dl: { value: 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec3 n,v;varying float y;void main(){vec4 w=modelMatrix*vec4(position,1.);v=cameraPosition-w.xyz;n=mat3(modelMatrix)*normal;y=position.y;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying vec3 n,v;varying float y;uniform float dl,gk;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.);vec3 c=mix(vec3(.55,.75,1.),vec3(1.,.8,.4),dl);float d=smoothstep(dl*.4+.02,dl*.4-.06,y);gl_FragColor=vec4(c*(f*.9+.08)+vec3(1.,.72,.25)*d*dl*.55,clamp(f*.75+.1+d*dl*.4,0.,1.));}' })); this.cam.renderOrder = 5; kv.add(this.cam);
    this.kap = me('kavkap'); this.kap.position.y = .44; kv.add(this.kap); // içindeki yıldızcıklar
    const R = tohum(3); this.ic = Array.from({ length: 16 }, (_, i) => [(R() - .5) * .2, .04 + i / 16 * .32, (R() - .5) * .2, R() * TAU]); this.a = Math.PI; this.v = 0; this.f = 0; this.at = 0; this.don = 0; this.zp = 0; this.kc = 1; this.kapA = 0;
  }
  agiz(o) { return this.kv.localToWorld(o.set(0, .5, 0)); }
  adim(dt, h, atiyor, dol) {
    const v = h.v, k = clamp(v / 4.6, 0, 1.25), hr = Math.min(1, v / 1.1), t = U.t.value, yk = h => 1 - Math.exp(-dt * h); this.at = lerp(this.at, atiyor ? 1 : 0, yk(9)); const at = this.at;
    // Ayak yerdeyken yer hızıyla geriye gider, yani kaymaz: AC adım açıklığı, YD yerde kalma payı
    const AC = lerp(.1, .235, Math.min(1, k)), YD = lerp(.62, .37, Math.min(1, k)), on = this.f; this.f += dt * v * YD / (2 * AC * 1.12); const f = this.f, S = [];
    this.bot.forEach((q, i) => {
      const p = (f + i * .5) % 1; let z, y = 0, r; if (p < YD) { const u = p / YD; z = AC * (1 - 2 * u); r = u < .22 ? lerp(-.42, 0, u / .22) : u > .6 ? lerp(0, .62, (u - .6) / .4) : 0; } else { const u = (p - YD) / (1 - YD), e = u * u * (3 - 2 * u); z = AC * (2 * e - 1) - Math.sin(u * Math.PI) * .03; y = Math.sin(u * Math.PI) * lerp(.07, .15, k); r = lerp(.62, -.42, e) + Math.sin(u * Math.PI) * .35; }
      S[i] = z * hr; q.position.set((i * 2 - 1) * lerp(.1, .075, hr), (y + Math.max(0, r) * .07) * hr, z * hr + .01); q.rotation.set(r * hr, (i * 2 - 1) * .16 * (1 - hr * .7), 0);
      if (v > .6 && Math.floor(on + i * .5) != Math.floor(f + i * .5)) this.bas_?.(i);
    });
    const g0 = (f - YD / 2) * TAU, yan = Math.cos(g0) * hr, ziplar = (1 - Math.cos(g0 * 2)) / 2 * hr, H = lerp(.03, .085, Math.min(1, k)), in_ = Math.max(0, Math.cos(g0 * 2)) * hr, nef = Math.sin(t * 2); // yan: basan ayağa ağırlık, in_: yere çöküş
    this.don_ = lerp(this.don_ || 0, clamp(this.don, -2.4, 2.4), yk(7)); this.iv = lerp(this.iv || 0, clamp((v - (this.ov ?? v)) / Math.max(dt, .004) * .02, -.28, .28), yk(6)); this.ov = v;
    this.gv.position.set(-.022 * yan, .045 + ziplar * H + nef * .006, 0); this.gv.rotation.set(.07 * hr + .1 * k + this.iv + .03 * in_ - .1 * at, Math.sin(g0) * .15 * hr * (1 - at), .05 * yan - this.don_ * .1 * Math.min(1, k)); this.gv.scale.set(1 + in_ * .022, 1 - in_ * .038 + nef * .006, 1 + in_ * .022);
    this.bas.rotation.set(-.06 * hr - .06 * k - this.iv * .7 + Math.sin(g0 * 2 - .7) * .035 * hr - .3 * at + Math.sin(t * 1.3) * .015, -Math.sin(g0) * .1 * hr + this.don_ * .16 + Math.sin(t * .6) * .16 * (1 - hr) * (1 - at), -.04 * yan + this.don_ * .05); this.bas.position.y = .66 + Math.sin(g0 * 2 - 1) * .008 * hr;
    this.kol.forEach((q, i) => { const y = i * 2 - 1, a = at * (.75 + .25 * Math.sin(t * 13 + i * 2)), sal = Math.cos(f * TAU - .35) * y; q.rotation.set(lerp(-sal * (.5 + .45 * k) * hr - .1 * hr, -2.75, a), y * .3 * hr * (1 - a), lerp(y * (.36 - .1 * hr + .05 * nef * (1 - hr) + Math.max(0, sal) * .12 * hr), y * .5, a)); });
    this.ayk.value.set(S[0], S[1]); const sv = this.sal.value; sv.x = lerp(sv.x, clamp(-this.don_ * .55 + yan * .22, -1, 1), yk(7)); sv.y = lerp(sv.y, k * .9 + Math.sin(g0 * 2 - 1.3) * .32 * hr + at * .3, yk(12));
    // kavanoz ve kapağı gövdenin biraz arkasından sallanır
    this.kv.rotation.set(Math.sin(g0 * 2 - 1.1) * .05 * hr, 0, -Math.cos(g0 - .8) * .06 * hr); this.kv.position.y = .26 + Math.sin(g0 * 2 - 1.5) * .014 * hr;
    this.kapA = lerp(this.kapA, atiyor ? 1 : 0, yk(10)); this.kap.position.set(0, .44 + this.kapA * .05 + Math.max(0, Math.sin(g0 * 2 - 2)) * .012 * hr, -this.kapA * .15); this.kap.rotation.x = -this.kapA * 1.7; this.cam.material.uniforms.dl.value = lerp(this.cam.material.uniforms.dl.value, dol, yk(6)); this.zp = Math.max(0, this.zp - dt * 5); this.kv.scale.setScalar(this.kc * (1 + this.zp * .12)); this.g.rotation.y = this.a;
  }
}
