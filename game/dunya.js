// Dünya dağı: patch.gg'de oynayan herkesin tabağı aynı dağdan düşer (sayacı patch/server/room.js tutar). Sitede kapalıdır.
import { L, PATCH } from './lang.js';
const DAG = [[L('Uludağ', 'Mount Uludağ'), 1e11], [L('Erciyes', 'Mount Erciyes'), 2.5e11], [L('Ağrı Dağı', 'Mount Ararat'), 5e11], ['Everest', 1e12], [L('Olimpos, Mars', 'Olympus Mons, Mars'), 3e12]];
// Toplam tabaktan hangi dağda olduğumuz: k biten dağ sayısı
export function dag(t) { let k = 0; for (; ;) { const [ad, n] = DAG[k] || [L(`Uzay dağı ${k - 4}`, `Space mountain ${k - 4}`), 5e12 * 4 ** Math.min(4, Math.max(0, k - 5))]; if (t < n) return { k, ad, n, t, kalan: n - t, f: t / n }; t -= n; k++; } }
export const DB = .05, DM = 10; // her biten dağ herkese kalıcı +%5 kazanç, en çok 10 dağ
const UZ = 'bir-milyar-tabak-uzak';
export class Dunya {
  constructor(o) { this.o = o; this.q = 0; this.son = 0; this.at = 0; this.hiz = 0; this.goster = 0; this.ben = 0; this.kisi = 0; this.var = false; this.room = null; this.bek = 5000; this.u = 0; try { this.u = +localStorage.getItem(UZ) || 0; } catch (e) { } }
  get on() { return PATCH && !!window.patch?.rooms; }
  ekle(n) { if (this.on && n > 0) { this.q += n; this.ben += n; } }
  // sen yokken yıkananlar: dağdan düşmez ama haftanın listesine yazılır. Oyuna girilene kadar cihazda bekler
  uzak(n) { if (PATCH && n !== 0) { this.u = n > 0 ? this.u + n : 0; try { n > 0 ? localStorage.setItem(UZ, this.u) : localStorage.removeItem(UZ); } catch (e) { } } }
  say(t) { if (!(t >= 0)) return; const now = Date.now(); if (this.var && t > this.son && this.at) { const h = (t - this.son) / Math.max(1, (now - this.at) / 1000); this.hiz = this.hiz ? this.hiz * .6 + h * .4 : h; } if (!this.var || t >= this.son) { this.son = t; this.at = now; } this.var = true; this.o.degisti(dag(this.son)); }
  // sayaç iki haber arasında da akar, geri gitmez
  get simdi() { const t = this.son + this.hiz * Math.min(20, (Date.now() - this.at) / 1000) * .9; return this.goster = Math.max(this.goster, t); }
  async bak() { if (!this.on) return; try { this.say(await patch.shared.get('dunya') || 0); } catch (e) { } try { this.kisi = await patch.playingNow() || 0; } catch (e) { } }
  async gir() {
    if (!this.on || this.room || this.giris) return; this.giris = true;
    try { const r = await patch.rooms.quickMatch({ max: 100, keep: 0 }); this.room = r; this.bek = 5000; r.on('message', (m, from) => { if (!from && m) this.say(m.t); }); r.on('status', () => { }); r.on('error', () => { }); r.on('close', e => { this.room = null; if (e?.code != 'left' && e?.code != 'joined_again') setTimeout(() => this.gir(), 20000); }); }
    catch (e) { this.bek = Math.min(3e5, this.bek * 3); setTimeout(() => this.gir(), this.bek); } this.giris = false;
  }
  yolla() { const r = this.room, n = Math.floor(this.q), u = Math.floor(this.u); if (!r || n + u < 1 || r.status == 'reconnecting') return; try { r.send(u ? { n, u } : { n }); this.q -= n; if (u) this.uzak(-1); } catch (e) { } }
  basla() { if (!this.on) return; this.bak(); setInterval(() => this.yolla(), 8000); setInterval(() => document.hidden || this.bak(), 45000); addEventListener('pagehide', () => this.yolla()); }
  async sira() { if (!this.on) return null; const [a, b] = await Promise.allSettled([patch.leaderboard('hafta'), patch.player ? patch.leaderboard('hafta', { around: 'me' }) : null]); return { ust: a.value, ben: b.value, hata: a.reason }; }
}
