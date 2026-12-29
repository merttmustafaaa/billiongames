// Birlikte oynama (patch.gg odası). Kütüphane ortaktır: raflar, para, yükseltmeler, okurlar, çıraklar herkeste aynı.
// Oyunu odadaki bir kişi (Patch'in seçtiği "host") yürütür ve ortak hâli oda verisine yazar; o çıkarsa sıradaki kaldığı yerden devam ettirir.
// Ötekiler yalnız kendi yerini, taşıdığı kitapları ve rafa dizdiklerinin sayacını gönderir. Gelen hiçbir değere güvenilmez.
import { L } from '../lang.js'; import { look, adimFaz } from './insan.js';
export const RENK = [0xffc94d, 0x6fe0d2, 0xff9dba, 0xb7e27a], EN_COK = 4, LAF = [L('Buraya gel!', 'Come here!'), L('Bu bende!', 'I’ve got this!'), L('Kitap lazım!', 'Need more books!'), L('Eline sağlık!', 'Nice work!')];
export const kodTemiz = s => { const k = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return k.length == 6 ? k : ''; }, adTemiz = s => String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, 12);
export const sayi = (v, a, b, y = a) => typeof v == 'number' && isFinite(v) ? Math.min(b, Math.max(a, v)) : y; const ang = a => Math.atan2(Math.sin(a), Math.cos(a)), alti = l => Array.from({ length: 6 }, (_, i) => Math.floor(sayi(Array.isArray(l) ? l[i] : 0, 0, 1e9)));
export const tohumlu = (t, f) => { const R = Math.random; let a = t * 2654435761 >>> 0; Math.random = () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; try { return f(); } finally { Math.random = R; } }; // aynı sayıdan herkeste aynı insan
const YUZ = [{ top: 'gur', hair: 0x4a2f1c, skin: 0xe2a877, gozluk: true }, { top: 'kisa', hair: 0x1f1512, skin: 0xc98a5c, gozluk: false, sakal: true }, { top: 'kisa', hair: 0xa85a28, skin: 0xf0c19a, gozluk: false }, { top: 'gur', hair: 0x2a1a12, skin: 0xd9a06e, gozluk: true }];
export class Oda {
  // g: { P, hal() ortak hâl, isle(hal, ilk), istek(f, m), npc: { yaz(dv, i), oku(dv, i) }, sayac(f, delta), degisti(), geldi(f), gitti(f), laf(f, i), koptu(kod), devral() }
  constructor(g) { this.g = g; this.var = !!window.patch; this.on = false; this.l = []; this.my = alti(); this.ack = {}; }
  get bas() { return !this.on || !!this.r?.isHost; } // oyunu ben mi yürütüyorum
  get mis() { return this.on && !this.bas; }
  async gir(kod, ad) {
    if (this.on || this.mesgul) return; this.mesgul = true; let r;
    try {
      const name = ad || undefined; try { r = kod ? await patch.rooms.join(kod, { name }) : await patch.rooms.create({ max: EN_COK, keep: 10, name }); } catch (e) { throw e.code == 'room_full' ? new Error('dolu') : e; }
      for (let t = 0; !r.isHost && !(r.data && r.data.v); t += 100) { if (t > 12000) throw new Error('sure'); await new Promise(s => setTimeout(s, 100)); }
      this.r = r; this.kod = r.code; this.id = r.me.id; this.l = []; const D = r.data && r.data.v ? r.data : null; this.ack = D && typeof D.ack == 'object' && D.ack || {}; this.my = alti(this.ack[this.id]); this.ad = ad;
      const dolu = new Set(r.players.filter(p => p.id != this.id).map(p => p.data?.s)); let s = 0; while (dolu.has(s)) s++; this.s = s % EN_COK; this.lf = null; this.on = true; this.kopuk = false; this.sonD = ''; this.xT = this.dT = 0; this.basti = r.isHost; this.g.isle(D, true); this.dinle(); this.koltuk(); this.esle(); return { yeni: !D };
    } catch (e) { r?.leave(); this.on = false; this.r = null; throw e; } finally { this.mesgul = false; }
  }
  dinle() {
    const r = this.r, var_ = () => this.on && this.r == r, l = [['player', () => var_() && this.esle()], ['join', () => { if (var_()) { this.esle(); this.sonD = ''; } }], ['leave', () => var_() && this.esle()],
      ['stream', (b, kim) => { if (var_() && kim) try { this.akis(b, kim); } catch (e) { } }], ['data', () => var_() && this.veri()], ['host', () => var_() && this.basBak()],
      ['message', (m, kim) => { if (!var_() || !r.isHost || !m || typeof m != 'object') return; const f = this.l.find(f => f.oid == (kim?.id || kim)); if (f) this.g.istek(f, m); }],
      ['status', () => { if (!var_()) return; const k = r.status != 'connected'; if (k == this.kopuk) return; this.kopuk = k; if (!k) { this.sonD = ''; this.koltuk(); this.esle(); this.basBak(); this.veri(); } this.g.degisti(); }],
      ['close', e => { if (!var_()) return; this.r = null; const k = e?.code; this.cik(); this.g.koptu(k); }], ['error', e => console.warn('oda', e?.code)]];
    for (const [t, f] of l) r.on(t, f); this.sus = () => l.forEach(([t, f]) => r.off(t, f));
  }
  cik() { if (!this.on) return; if (this.bas && this.r) this.yolla(true); const r = this.r; this.sus?.(); this.on = false; this.r = null; clearTimeout(this.kT); this.kT = 0; for (const f of this.l) f.el.remove(); this.l = []; this.kod = ''; r?.leave(); }
  // yürütücü değişti
  basBak() { const b = this.r.isHost; if (b == this.basti) return; this.basti = b; if (b) { this.ack[this.id] = [...this.my]; this.g.devral(); this.sonD = ''; } else { const D = this.r.data; this.my = alti(D?.ack?.[this.id]); this.koltuk(); this.veri(); } this.g.degisti(); }
  veri() { const D = this.r.data; if (!this.mis || !D || !D.v) return; if (D.ack && typeof D.ack == 'object') this.ack = D.ack; this.g.isle(D, false); }
  // kendi koltuğum: ad, renk, dizdiklerimin toplamı (hep artar, kaybolmaz)
  koltuk() { if (!this.on || this.kT) return; this.kT = setTimeout(() => { this.kT = 0; if (this.on && this.r) try { this.r.setMyData({ a: this.ad, s: this.s, u: document.hidden ? 1 : 0, d: this.my, t: this.top || 0, l: this.lf }); } catch (e) { console.warn('oda', e.code || e.message); } }, 90); }
  dizdi(b) { this.top = (this.top || 0) + 1; if (this.mis) this.my[b]++; this.koltuk(); }
  iste(m) { try { this.r.send(m, { to: this.r.host }); } catch (e) { console.warn('oda', e.code || e.message); } }
  laf(i) { if (!this.on || Date.now() - (this.lafT || 0) < 700) return; this.lafT = Date.now(); this.lf = { i, n: (this.lf?.n || 0) % 1e6 + 1 }; this.koltuk(); return LAF[i]; }
  esle() {
    const var_ = new Set(); let yeni = false;
    for (const p of this.r.players) { const d = p.data; if (p.id == this.id || !d || typeof d != 'object' || var_.size >= EN_COK - 1) continue; var_.add(p.id); let f = this.l.find(f => f.oid == p.id); const ilk = !f; if (ilk) { f = this.yeni(p.id); this.l.push(f); }
      const ad = adTemiz(d.a) || L('Kütüphaneci', 'Librarian'), s = Math.round(sayi(d.s, 0, EN_COK - 1)), u = p.connected === false || !!d.u; if (ad != f.ad || s != f.s || u != f.u) { yeni = true; f.ad = ad; f.u = u; if (s != f.s) { f.s = s; Object.assign(f.l, YUZ[s]); f.l.vest = RENK[s]; f.el.style.setProperty('--c', '#' + RENK[s].toString(16)); } f.el.firstElementChild.textContent = ad + (u ? ' …' : ''); }
      f.d = alti(d.d); f.top = Math.floor(sayi(d.t, 0, 1e9)); if (this.bas) this.say(f); const n = sayi(d.l?.n, 0, 1e7, 0); if (!ilk && n && n != f.ln && LAF[d.l.i]) this.g.laf(f, d.l.i); f.ln = n; if (ilk) { yeni = true; this.g.geldi(f); } }
    for (const f of [...this.l]) if (!var_.has(f.oid)) { this.l.splice(this.l.indexOf(f), 1); f.el.remove(); this.g.gitti(f); yeni = true; }
    const cak = this.l.find(f => f.s == this.s && f.oid < this.id); if (cak) { let s = 0; while (this.l.some(f => f.s == s)) s++; if (s < EN_COK) { this.s = s; this.koltuk(); yeni = true; } } if (yeni) this.g.degisti();
  }
  say(f) { const a = this.ack[f.oid] = alti(this.ack[f.oid]), l = []; for (let b = 0; b < 6; b++) { const k = f.d[b] - a[b]; a[b] = f.d[b]; if (k > 0) l.push([b, Math.min(k, 200)]); } for (const [b, k] of l) this.g.sayac(f, b, k); }
  yeni(oid) { const el = document.createElement('div'); el.className = 'dost'; el.innerHTML = '<b></b><span></span>'; document.getElementById('fx').append(el); return { oid, el, id: 900 + (oid.length + oid.charCodeAt(oid.length - 1)), s: -1, x: 0, z: 0, h: 0, ph: 0, v: 0, yuk: [], sw: [0, 0], l: look({ w: false, top: 'gur', must: false, sakal: false, kisaKol: false, shirt: 0xf6efdc, sleeve: 0xf6efdc, pant: 0x2b3444, skirt: false, shoe: 0x5a3218, item: '', yur: 0, des: 0, fat: .006, k: 1.04 }) }; }
  // ---- hızlı yol: yer, taşınan kitaplar; yürütenden bir de çırak, okur ve dronlar
  paket() { const { P } = this.g, dv = new DataView(new ArrayBuffer(1000)), n = Math.min(80, P.yuk.length); dv.setUint8(0, (this.bas ? 1 : 0) | (P.nadir ? 2 : 0) | (P.masada ? 4 : 0)); dv.setInt16(1, P.x * 100); dv.setInt16(3, P.z * 100); dv.setInt16(5, ang(P.h) * 1e4); dv.setUint8(7, Math.min(255, P.v * 20)); dv.setUint8(8, n); let i = 9; for (let k = 0; k < n; k += 2) dv.setUint8(i++, P.yuk[k][0] | (P.yuk[k + 1]?.[0] ?? 0) << 4); if (this.bas) i = this.g.npc.yaz(dv, i); return new Uint8Array(dv.buffer, 0, i); }
  akis(b, kim) { const f = this.l.find(f => f.oid == (kim?.id || kim)), u = b instanceof Uint8Array ? b : new Uint8Array(b), dv = new DataView(u.buffer, u.byteOffset, u.byteLength); if (!f || u.length < 9 || u.length > 1000) return; const x = dv.getInt16(1) / 100, z = dv.getInt16(3) / 100, n = Math.min(80, dv.getUint8(8)); if (Math.abs(x) > 14 || Math.abs(z) > 110) return; const by = dv.getUint8(0); hedefle(f, x, z, dv.getInt16(5) / 1e4, dv.getUint8(7) / 20, 4); f.nadir = !!(by & 2); f.masada = !!(by & 4); let i = 9; for (let k = 0; k < n; k++) { const q = dv.getUint8(i + (k >> 1)), c = Math.min(5, k & 1 ? q >> 4 : q & 15); if (f.yuk[k]?.[0] !== c) f.yuk[k] = [c, (k * .37 + c * .21) % 1, 0]; } f.yuk.length = n; i += n + 1 >> 1; if (by & 1 && this.mis && this.r.host == f.oid) this.g.npc.oku(dv, i); }
  yolla(son) { const D = this.g.hal(); D.ack = {}; for (const id of [this.id, ...this.l.map(f => f.oid)]) if (this.ack[id]) D.ack[id] = this.ack[id]; const j = JSON.stringify(D); if (j == this.sonD && !son) return; this.sonD = j; try { this.r.setData(D); } catch (e) { console.warn('oda', e.code || e.message); } }
  adim(dt) {
    if (!this.on || !this.r) return; const { P } = this.g; if ((this.xT -= dt) < 0) { this.xT = .08; if (!this.kopuk && this.l.length) this.r.stream(this.paket()); } if (this.bas && (this.dT -= dt) < 0) { this.dT = .22; if (!this.kopuk) this.yolla(); }
    for (const f of this.l) { yaklas(f, dt); const w = f.sw; w[1] += (-(f.v - (f.v0 ?? f.v)) * .8 - w[1] * .12) * Math.min(1, dt * 20); f.v0 = f.v; w[1] = Math.max(-.4, Math.min(.4, w[1])); f.look = Math.hypot(P.x - f.x, P.z - f.z) < 5 ? Math.max(-1, Math.min(1, ang(Math.atan2(P.x - f.x, P.z - f.z) - f.h))) : 0; if (f.lafT > 0 && (f.lafT -= dt) <= 0) f.el.classList.remove('der'); }
  }
}
// uzaktan gelen yer: hedefe yumuşak yaklaş, çok uzaksa ışınla
export function hedefle(o, x, z, h, v, isin = 3) { const ilk = o.tx === undefined; o.tx = x; o.tz = z; o.th = h; o.tv = v; o.yas = 0; if (ilk || Math.hypot(x - o.x, z - o.z) > isin) { o.x = x; o.z = z; o.h = h; } }
export function yaklas(o, dt) { if (o.tx === undefined || !dt) return; o.yas += dt; const e = o.yas < .5 ? Math.min(o.yas, .2) : 0, x0 = o.x, z0 = o.z, k = 1 - Math.exp(-dt * 10); o.x += (o.tx + Math.sin(o.th) * o.tv * e - o.x) * k; o.z += (o.tz + Math.cos(o.th) * o.tv * e - o.z) * k; const v = Math.min(9, Math.hypot(o.x - x0, o.z - z0) / dt); o.v += ((v < .12 ? 0 : v) - o.v) * Math.min(1, dt * 9); o.h += ang(o.th - o.h) * Math.min(1, dt * 11); o.ph += adimFaz(o.v, o.l.k) * dt; }
export const yuzum = s => ({ ...YUZ[s], vest: RENK[s] });
