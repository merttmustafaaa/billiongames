// Yürüyerek oynanan sürümün ekonomisi ve kaydı
import { L } from '../lang.js';
export const BOL = [ // bölümler: ad, renk, simge (24'lük kare), açılış parası
  { ad: L('Masal', 'Fairy tales'), c: 0xc23a38, p: 0, d: 'M15 3a9.500 9.500 0 1 0 6 13.500A8.500 8.500 0 0 1 15 3zM18.500 4l1 2.100 2.200.3-1.600 1.600.4 2.200-2-1.100-2 1.100.4-2.200-1.600-1.600 2.200-.3z' },
  { ad: L('Deniz', 'Sea'), c: 0x2f74c4, p: 90, d: 'M11 2v13H4zM13 4.500V15h7zM2.500 17h19l-3.500 5H6z' },
  { ad: L('Yemek', 'Cooking'), c: 0xe39a1f, p: 500, d: 'M4 10.500h16V17a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM.800 11.500h2.400v3H.800zM20.800 11.500h2.400v3h-2.400zM3 7h18v2.400H3zM10 4h4v2.300h-4z' },
  { ad: L('Doğa', 'Nature'), c: 0x3d9a50, p: 1700, d: 'M21 2.500C9.500 2.500 3 8 4.200 16.500L2 21l2 1 2.300-4.300C16 19 21.500 13 21 2.500zM8 15c2-4 5-6.500 9-8.500-3 3-6 5.500-7.700 9z' },
  { ad: L('Uzay', 'Space'), c: 0x7650c0, p: 6500, d: 'M12 5.500a6.500 6.500 0 0 1 6.300 4.900c-2.600 2.300-7.500 4.500-12.200 4.500A6.500 6.500 0 0 1 12 5.500zM7 16.900c4.300-.1 8.700-1.900 11.500-4.300A6.500 6.500 0 0 1 7 16.900zM4.300 13.600c-3.700 3.700-2.600 5.300 3 3.900 6.700-1.600 14.300-6.700 14.200-9.600-.1-1-1.600-1.100-3.700-.6 6.700-1.700 6.300 2.400-.8 6.900C9.500 19 1 20.500 1 17.300c0-1 1.200-2.400 3.300-3.700z' },
  { ad: L('Aşk', 'Romance'), c: 0xdd6a96, p: 17000, d: 'M12 21.500C4.300 15.500 1.800 11.500 1.800 8a5.400 5.400 0 0 1 10.200-2.500A5.400 5.400 0 0 1 22.200 8c0 3.500-2.500 7.500-10.200 13.500z' }];
export const SUT = 24, KAT = 4, RAF = SUT, DOLU = SUT * KAT * 2; // bir rafta 24 kitap, bir bölümde 8 raf
// Yükseltmeler: v değerler, p paralar
export const GEL = [
  { k: 'kucak', ad: L('Kucak', 'Armful'), s: v => L(`Bir seferde ${v} kitap taşırsın`, `Carry ${v} books at once`), v: [5, 8, 12, 18, 32, 50, 80], p: [45, 160, 600, 2200, 8000, 24000], n: L('El arabası gelir', 'You get a cart'), ni: 4, i: 'M4 5.500h16v3.600H4zM4 10.200h16v3.600H4zM4 14.900h16v3.600H4z' },
  { k: 'ayak', ad: L('Rahat ayakkabı', 'Comfy shoes'), s: v => L(`Hızın %${Math.round(v * 100)}`, `Speed ${Math.round(v * 100)}%`), v: [1, 1.14, 1.28, 1.42, 1.58], p: [80, 380, 1700, 8000], i: 'M3 6h5l2 4c3 2.500 7 3 10 4.200 1.200.6 1.500 2 1.500 3.800H3z' },
  { k: 'el', ad: L('Çabuk el', 'Quick hands'), s: v => L(`Saniyede ${v} kitap alır, dizersin`, `Take and shelve ${v} books a second`), v: [9, 14, 22, 36], p: [70, 480, 3600], i: 'M7 11V5.500a1.500 1.500 0 0 1 3 0V10V3.500a1.500 1.500 0 0 1 3 0V10V4.500a1.500 1.500 0 0 1 3 0V11V7a1.500 1.500 0 0 1 3 0v8c0 4-2.500 7-6.500 7-3.500 0-5-2-6.500-5l-2.500-4.500c-.8-1.500 1.200-2.800 2.300-1.500z' },
  { k: 'cilt', ad: L('Altın yaldız', 'Gold leaf'), s: v => L(`Dizilen her kitap ${v} para`, `Every shelved book pays ${v}`), v: [3, 5, 9, 16, 30], p: [120, 900, 5500, 20000], i: 'M5 3h13a1.500 1.500 0 0 1 1.500 1.500v15A1.500 1.500 0 0 1 18 21H5zM12 7l1.300 2.700 2.900.4-2.100 2 .5 2.900-2.600-1.400L9.400 15l.5-2.900-2.100-2 2.900-.4z' },
  { k: 'okur', ad: L('Çay ikramı', 'Free tea'), s: v => L(`Okurlar ${v} kat bahşiş bırakır`, `Readers tip ${v}×`), v: [1, 1.6, 2.5, 4], p: [220, 1500, 9000], i: 'M4 9h13v2h1.500a3.500 3.500 0 0 1 0 7H16a5 5 0 0 1-4 2H9a5 5 0 0 1-5-5zM17 13v3h1.500a1.500 1.500 0 0 0 0-3zM8 2c2 2-1 3 1 5H7.500c-2-2 1-3 .5-5zM13 2c2 2-1 3 1 5h-1.500c-2-2 1-3 .5-5z' },
  { k: 'cirK', ad: L('Çırak eğitimi', 'Apprentice training'), s: v => L(`Çıraklar ${v} kitap taşır`, `Apprentices carry ${v} books`), v: [5, 9, 15, 26], p: [500, 3000, 14000], on: 'cirak', i: 'M12 3L1 8.500l11 5.500 9-4.500V16h2V8.500zM5 12.500V17c3 3.300 11 3.300 14 0v-4.500l-7 3.500z' },
  { k: 'cirH', ad: L('Tekerlekli paten', 'Roller skates'), s: v => L(`Çırakların hızı %${Math.round(v * 100)}`, `Apprentice speed ${Math.round(v * 100)}%`), v: [1, 1.3, 1.65], p: [900, 6000], on: 'cirak', i: 'M6 3h6v6c3 1.500 7 1.500 8 4v2.500H6zM6.800 17a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600zM17.500 17a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600z' }];
export const sev = (s, k) => s.g[k] || 0, deger = (s, k) => { const g = GEL.find(g => g.k == k); return g.v[sev(s, k)]; };
// Halkalar: üstünde durunca paranı alır. gor: ne zaman görünür
export const HALKA = [
  { k: 'cirak', ad: L('Çırak tut', 'Hire an apprentice'), p: [180, 1100, 4200, 13000], x: -4.4, z: -31, gor: s => s.b >= 2, i: 'M12 3a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zM3 21c0-10 18-10 18 0z' },
  { k: 'kedi', ad: L('Kedi bahşişleri toplar', 'The cat collects tips'), p: [420], x: 0, z: -6.4, gor: s => s.okur >= 6, i: 'M4 3l4 3.500h8L20 3v11a8 7.500 0 0 1-16 0zM8.500 11v2.500h2V11zM13.500 11v2.500h2V11zM10.500 16h3L12 17.500z' },
  { k: 'tasnif', ad: L('Renk sandıkları', 'Colour crates'), p: [1500], x: 0, z: -31.4, gor: s => s.b >= 3, i: 'M3 4h8v7H3zM13 4h8v7h-8zM3 13h8v7H3zM13 13h8v7h-8z' },
  { k: 'dron', ad: L('Kitap dronu', 'Book drone'), p: [3800, 11000, 26000], x: 4.4, z: -31, gor: s => s.b >= 4, i: 'M2 5h8v2H7v3h10V7h-3V5h8v2h-3v4l-3 3v5H8v-5l-3-3V7H2z' }];
export const bos = () => ({ v: 1, m: 0, top: 0, n: [0, 0, 0, 0, 0, 0], b: 1, g: {}, h: {}, okur: 0, diz: 0, t: 0, od: {}, pl: Array(30).fill(0), son: 0, ip: 0, era: 0, sur: '' });
const KEY = 'bir-milyar-kitap-gez-1', say = (v, m = 1e15) => Math.min(m, Math.max(0, +v || 0));
// dışarıdan gelen her kayıt buradan geçer: yalnız bilinen alanlar, sınırları içinde. era: son sıfırlama ya da elle kayıt yükleme anı
export function temiz(o) { if (!o || typeof o != 'object' || o.v != 1) return null; const s = bos(); for (const k of ['m', 'top', 'okur', 'diz', 't', 'son', 'ip', 'era']) s[k] = say(o[k]); s.sur = String(o.sur || '').slice(0, 8); s.n = s.n.map((_, i) => Math.floor(say(o.n?.[i]))); s.b = Math.min(6, Math.max(1, o.b | 0)); for (const g of GEL) s.g[g.k] = Math.min(g.p.length, say(o.g?.[g.k]) | 0); for (const h of HALKA) s.h[h.k] = Math.min(h.p.length, say(o.h?.[h.k]) | 0); for (const k in o.od || {}) if (/^[a-z]{1,8}\d$/.test(k)) s.od[k] = say(o.od[k]); s.pl = s.pl.map((_, i) => say(o.pl?.[i], 999) | 0); return s; }
export const ileri = (a, b) => a.era != b.era ? a.era > b.era : a.diz != b.diz ? a.diz > b.diz : a.top > b.top;
export function oku() { try { return temiz(JSON.parse(localStorage.getItem(KEY))) || bos(); } catch (e) { return bos(); } }
export function yaz(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
