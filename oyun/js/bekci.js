// Yıldız bekçisi: başlık, pelerin, sırtta cam kavanoz
import { T, U, RENK, lin, malzeme, clamp, lerp, TAU, tohum } from './ortak.js';
import { geo } from './model.js';
export class Bekci {
  constructor(sahne) {
    const g = this.g = new T.Group(), mt = malzeme(), me = (a, m = mt) => new T.Mesh(geo(a), m); sahne.add(g); g.scale.setScalar(1.12);
    this.gv = new T.Group(); g.add(this.gv); this.sal = { value: new T.Vector2() };
    this.gv.add(me('govde', malzeme({ vh: 'uniform vec2 sal;', v: 'float hm=pow(clamp((.6-p.y)/.45,0.,1.),2.);p.x+=(sin(t*2.+p.z*8.)*.012+sal.x*.1)*hm;p.z-=sal.y*.11*hm;' }, { sal: this.sal })), me('aski'));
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
    const v = this.v, k = clamp(v / 4, 0, 1.3); this.f += dt * (v * 2.35); const f = this.f, s = Math.sin(f), t = U.t.value; this.at = lerp(this.at, atiyor ? 1 : 0, 1 - Math.exp(-dt * 9)); const yv = Math.abs(s) * .055 * Math.min(1, k);
    this.gv.position.y = yv + Math.sin(t * 2) * .006; this.gv.rotation.set(.13 * Math.min(1, k) - .1 * this.at, 0, s * .045 * k); this.bas.rotation.set(-.05 * k - .3 * this.at + Math.sin(t * 1.3) * .015, Math.sin(t * .6) * .1 * (1 - Math.min(1, k)) * (1 - this.at), -s * .035 * k);
    this.kol.forEach((q, i) => { const y = i * 2 - 1, a = this.at * (.75 + .25 * Math.sin(t * 13 + i * 2)); q.rotation.set(lerp(s * y * .75 * k, -2.75, a), 0, lerp(y * (.38 + .04 * Math.sin(t * 2)), y * .5, a)); }); this.bot.forEach((q, i) => { const y = i * 2 - 1, p = Math.sin(f) * -y; q.position.z = p * .17 * Math.min(1, k); q.position.y = Math.max(0, Math.cos(f) * -y) * .1 * Math.min(1, k); q.rotation.x = p * .3 * k; });
    this.sal.value.x = lerp(this.sal.value.x, clamp(-this.don * .25, -1, 1), 1 - Math.exp(-dt * 6)); this.sal.value.y = lerp(this.sal.value.y, k + this.at * .3, 1 - Math.exp(-dt * 5));
    this.kapA = lerp(this.kapA, atiyor ? 1 : 0, 1 - Math.exp(-dt * 10)); this.kap.position.set(0, .44 + this.kapA * .05, -this.kapA * .15); this.kap.rotation.x = -this.kapA * 1.7; this.cam.material.uniforms.dl.value = lerp(this.cam.material.uniforms.dl.value, dol, 1 - Math.exp(-dt * 6)); this.zp = Math.max(0, this.zp - dt * 5); this.kv.scale.setScalar(this.kc * (1 + this.zp * .12)); this.g.rotation.y = this.a;
  }
}
