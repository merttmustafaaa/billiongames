// Yürüyerek oynanan sürümün ekonomisi ve kaydı
import { L } from '../lang.js';
// Salonlar: her salonun altı rengi var, raf doldukça o renklerin yenisi gelir. Dört mekân sırayla döner, sonra başa sarar.
const TAKIM = [[
  { ad: L('Masal', 'Fairy tales'), c: 0xc23a38, d: 'M15 3a9.500 9.500 0 1 0 6 13.500A8.500 8.500 0 0 1 15 3zM18.500 4l1 2.100 2.200.3-1.600 1.600.4 2.200-2-1.100-2 1.100.4-2.200-1.600-1.600 2.200-.3z' },
  { ad: L('Deniz', 'Sea'), c: 0x2f74c4, d: 'M11 2v13H4zM13 4.500V15h7zM2.500 17h19l-3.500 5H6z' },
  { ad: L('Yemek', 'Cooking'), c: 0xe39a1f, d: 'M4 10.500h16V17a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM.800 11.500h2.400v3H.800zM20.800 11.500h2.400v3h-2.400zM3 7h18v2.400H3zM10 4h4v2.300h-4z' },
  { ad: L('Doğa', 'Nature'), c: 0x3d9a50, d: 'M21 2.500C9.500 2.500 3 8 4.200 16.500L2 21l2 1 2.300-4.300C16 19 21.500 13 21 2.500zM8 15c2-4 5-6.500 9-8.500-3 3-6 5.500-7.700 9z' },
  { ad: L('Uzay', 'Space'), c: 0x7650c0, d: 'M12 5.500a6.500 6.500 0 0 1 6.300 4.900c-2.600 2.300-7.500 4.500-12.200 4.500A6.500 6.500 0 0 1 12 5.500zM7 16.900c4.300-.1 8.700-1.900 11.500-4.300A6.500 6.500 0 0 1 7 16.900zM4.300 13.600c-3.700 3.700-2.600 5.300 3 3.900 6.700-1.600 14.300-6.700 14.200-9.600-.1-1-1.600-1.100-3.700-.6 6.700-1.700 6.300 2.400-.8 6.900C9.500 19 1 20.500 1 17.300c0-1 1.200-2.400 3.300-3.700z' },
  { ad: L('Aşk', 'Romance'), c: 0xdd6a96, d: 'M12 21.500C4.300 15.500 1.800 11.500 1.800 8a5.400 5.400 0 0 1 10.200-2.500A5.400 5.400 0 0 1 22.200 8c0 3.500-2.500 7.500-10.200 13.500z' }], [
  { ad: L('Korsan', 'Pirates'), c: 0x3d4766, d: 'M4 2h2v20H4zM7 3h14l-3 5 3 5H7z' },
  { ad: L('Balık', 'Fishing'), c: 0x1fa3b4, d: 'M2 12c4-7 11-7 15-1l5-4v10l-5-4c-4 6-11 6-15-1zM7 10.500a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600z' },
  { ad: L('Yaz', 'Summer'), c: 0xf2bd2e, d: 'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM3.500 5L5 3.500l2.800 2.800-1.500 1.500zM16.200 17.700l1.500-1.500 2.800 2.800-1.500 1.500zM19 3.500L20.500 5l-2.800 2.800-1.500-1.500zM6.300 16.200l1.500 1.500L5 20.500 3.500 19z' },
  { ad: L('Bahçe', 'Gardens'), c: 0x7cab35, d: 'M12 2a3.500 3.500 0 0 1 3.300 4.700 3.500 3.500 0 1 1 1 6.300 3.500 3.500 0 1 1-4.300 4 3.500 3.500 0 1 1-4.300-4 3.500 3.500 0 1 1 1-6.300A3.500 3.500 0 0 1 12 2z' },
  { ad: L('Kahve', 'Coffee'), c: 0x8a5230, d: 'M4 8h13v2h1.500a3.500 3.500 0 0 1 0 7H16a5 5 0 0 1-4 2H9a5 5 0 0 1-5-5zM17 12v3h1.500a1.500 1.500 0 0 0 0-3zM3 21h15v1.500H3zM8 2h1.500v4H8zM12 2h1.500v4H12z' },
  { ad: L('Şiir', 'Poetry'), c: 0xd8577a, d: 'M21 2C12 3 6 8 5 16l-2 6h2l1.500-4C14 17.500 19 12 21 2zM8 15c2-4 5-7 9-9-3 3-6 6-7.500 9z' }], [
  { ad: L('Halı', 'Carpets'), c: 0xb42a2c, d: 'M4 5h16v14H4zM5 2h1.500v2H5zM9 2h1.500v2H9zM13.500 2H15v2h-1.500zM17.500 2H19v2h-1.500zM5 20h1.500v2H5zM9 20h1.500v2H9zM13.500 20H15v2h-1.500zM17.500 20H19v2h-1.500z' },
  { ad: L('Şövalye', 'Knights'), c: 0x93a0b2, d: 'M13 2.400l7 2.600v7c0 5-3 8-7 9.700zM11 2.400v19.300C7 20 4 17 4 12V5z' },
  { ad: L('Mücevher', 'Jewels'), c: 0x1b9c70, d: 'M6 3h5L8 9H2zM13 3h5l4 6h-6zM12 4l2.500 5h-5zM2 10.500h6L11 21zM16 10.500h6L13 21zM9.500 10.500h5L12 20z' },
  { ad: L('Tarih', 'History'), c: 0xc08a34, d: 'M5 2h14v2h-1.500c0 4-2 6-4.500 8 2.500 2 4.500 4 4.500 8H19v2H5v-2h1.500c0-4 2-6 4.500-8-2.500-2-4.500-4-4.500-8H5z' },
  { ad: L('Müzik', 'Music'), c: 0xa444b0, d: 'M9 3l11-2v15a3.500 3 0 1 1-2-2.700V6.500l-7 1.300V19a3.500 3 0 1 1-2-2.700z' },
  { ad: L('Yıldızname', 'Stargazing'), c: 0x2c50b8, d: 'M12 1.500l3 7 7.500.600-5.700 5 1.700 7.400-6.500-4-6.500 4 1.700-7.400-5.700-5 7.500-.600z' }], [
  { ad: L('Roket', 'Rockets'), c: 0xd93b36, d: 'M12 1c4 3 5.500 7 5 12l3 4v4l-5-2H9l-5 2v-4l3-4C6.500 8 8 4 12 1zM12 7a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM10 20h4l-2 3z' },
  { ad: L('Robot', 'Robots'), c: 0xa9b3c6, d: 'M11 1h2v3h6v10H5V4h6zM8 7v3h3V7zM13 7v3h3V7zM3 16h18v6H3z' },
  { ad: L('Uzaylı', 'Aliens'), c: 0x58c94f, d: 'M12 2c5.500 0 8 4 8 8 0 6-5 12-8 12S4 16 4 10c0-4 2.500-8 8-8zM6.500 10c0 3 2 4.500 4.500 4.500C11 11.500 9 10 6.500 10zM17.500 10c-2.500 0-4.500 1.500-4.500 4.500 2.500 0 4.500-1.500 4.500-4.500z' },
  { ad: L('Kuyruklu yıldız', 'Comets'), c: 0x2fb4e6, d: 'M16 3a5.500 5.500 0 1 1 0 11 5.500 5.500 0 0 1 0-11zM2 21L11 11l1.500 2zM1 14l8.500-5.500.5 2zM9 22.500l5-7 2 .5z' },
  { ad: L('Gezegen', 'Planets'), c: 0xe8812f, d: 'M12 5.500a6.500 6.500 0 0 1 6.300 4.900c-2.600 2.300-7.500 4.500-12.200 4.500A6.500 6.500 0 0 1 12 5.500zM7 16.900c4.300-.1 8.700-1.900 11.500-4.300A6.500 6.500 0 0 1 7 16.900zM4.300 13.600c-3.700 3.700-2.600 5.300 3 3.900 6.700-1.600 14.300-6.700 14.200-9.600-.1-1-1.600-1.100-3.700-.6 6.700-1.700 6.300 2.400-.8 6.900C9.500 19 1 20.500 1 17.300c0-1 1.200-2.400 3.300-3.700z' },
  { ad: L('Kara delik', 'Black holes'), c: 0x5a34a6, d: 'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM1 12c3-5 6-7 11-7.500C6 6 4 9 4.500 12c.5 3 3 6 7.500 7.500C7 19 4 17 1 12zM23 12c-3 5-6 7-11 7.500 6-1.500 8-4.500 7.500-7.500-.5-3-3-6-7.500-7.500 5 .5 8 2.500 11 7.500z' }]];
export const BOL = [...TAKIM[0]]; // bu salonun altı rengi
export const SUT = 24, COK = 16; // bir rafta 24 kitap, bir salonda en çok 16 kitaplık
const AD = [L('Büyük Kütüphane', 'Grand Library'), L('Yalı Kütüphanesi', 'Seaside Library'), L('Saray Kütüphanesi', 'Palace Library'), L('Uzay Arşivi', 'Space Archive')], ROM = ['', ' II', ' III', ' IV', ' V'];
// n: kitaplık sayısı, D: bir kitaplığın aldığı kitap (yüksek dolap 384), K: kitap başı kazanç katı, F: yardımcı fiyatı katı, bas: baştan gelen kitaplık
export const salon = h => ({ h, v: h % 4, ad: AD[h % 4] + (ROM[h >> 2] ?? ' ' + ((h >> 2) + 1)), n: [10, 12, 14, 16][Math.min(h, 3)], D: SUT * (h < 1 ? 8 : 16), K: 2 ** h, F: 7 ** h, bas: Math.min(4, 1 + h) });
export const bolKur = h => { BOL.splice(0, 6, ...TAKIM[h % 4]); };
export const kac = (s, i, D = salon(s.sal).D) => Math.min(D, Math.max(0, s.n[i % 6] - D * (i / 6 | 0))); // i. kitaplıktaki kitap sayısı
export const kapasite = (s, c) => salon(s.sal).D * ((s.b - c + 5) / 6 | 0); // c renginin açık rafları kaç kitap alır
export const toplam = s => { const D = salon(s.sal).D; let t = 0; for (let i = 0; i < s.b; i++) t += kac(s, i, D); return t; };
export const esik = (h, i) => { const q = salon(h); return i < q.bas ? 0 : Math.round(q.D * i * i / (i + 2 + Math.min(4, h) * .8)); }; // i. kitaplık bu kadar kitap dizilince kendiliğinden gelir
export const tamam = s => { const q = salon(s.sal); return s.b >= q.n && toplam(s) >= q.n * q.D; };
// Yükseltmeler: v değerler, p paralar
export const GEL = [
  { k: 'kucak', ad: L('Kucak', 'Armful'), s: v => L(`Bir seferde ${v} kitap taşırsın`, `Carry ${v} books at once`), v: [5, 8, 12, 18, 28, 40, 55, 75], p: [45, 160, 600, 2400, 16000, 150000, 1.6e6], n: L('El arabası gelir', 'You get a cart'), ni: 4, i: 'M4 5.500h16v3.600H4zM4 10.200h16v3.600H4zM4 14.900h16v3.600H4z' },
  { k: 'ayak', ad: L('Rahat ayakkabı', 'Comfy shoes'), s: v => L(`Hızın %${Math.round(v * 100)}`, `Speed ${Math.round(v * 100)}%`), v: [1, 1.14, 1.28, 1.42, 1.58, 1.74, 1.9], p: [80, 380, 1900, 14000, 160000, 2.4e6], i: 'M3 6h5l2 4c3 2.500 7 3 10 4.200 1.200.6 1.500 2 1.500 3.800H3z' },
  { k: 'el', ad: L('Çabuk el', 'Quick hands'), s: v => L(`Saniyede ${v} kitap alır, dizersin`, `Take and shelve ${v} books a second`), v: [9, 14, 20, 28, 40], p: [70, 480, 5000, 90000], i: 'M7 11V5.500a1.500 1.500 0 0 1 3 0V10V3.500a1.500 1.500 0 0 1 3 0V10V4.500a1.500 1.500 0 0 1 3 0V11V7a1.500 1.500 0 0 1 3 0v8c0 4-2.500 7-6.500 7-3.500 0-5-2-6.500-5l-2.500-4.500c-.8-1.500 1.200-2.800 2.300-1.500z' },
  { k: 'cilt', ad: L('Altın yaldız', 'Gold leaf'), s: v => L(`Dizilen her kitap ${v} para`, `Every shelved book pays ${v}`), v: [3, 5, 8, 12, 18, 26, 38, 55, 80, 115], p: [120, 900, 7000, 45000, 260000, 1.4e6, 7e6, 3.6e7, 2e8], i: 'M5 3h13a1.500 1.500 0 0 1 1.500 1.500v15A1.500 1.500 0 0 1 18 21H5zM12 7l1.300 2.700 2.900.4-2.100 2 .5 2.900-2.600-1.400L9.400 15l.5-2.900-2.100-2 2.900-.4z' },
  { k: 'okur', ad: L('Çay ikramı', 'Free tea'), s: v => L(`Okurlar ${v} kat bahşiş bırakır`, `Readers tip ${v}×`), v: [1, 1.5, 2.2, 3, 4, 5.5, 7.5], p: [220, 1500, 14000, 120000, 1e6, 9e6], i: 'M4 9h13v2h1.500a3.500 3.500 0 0 1 0 7H16a5 5 0 0 1-4 2H9a5 5 0 0 1-5-5zM17 13v3h1.500a1.500 1.500 0 0 0 0-3zM8 2c2 2-1 3 1 5H7.500c-2-2 1-3 .5-5zM13 2c2 2-1 3 1 5h-1.500c-2-2 1-3 .5-5z' },
  { k: 'cirK', ad: L('Çırak eğitimi', 'Apprentice training'), s: v => L(`Çıraklar ${v} kitap taşır`, `Apprentices carry ${v} books`), v: [5, 8, 12, 17, 24, 32], p: [500, 3500, 40000, 400000, 4e6], on: 'cirak', i: 'M12 3L1 8.500l11 5.500 9-4.500V16h2V8.500zM5 12.500V17c3 3.300 11 3.300 14 0v-4.500l-7 3.500z' },
  { k: 'cirH', ad: L('Tekerlekli paten', 'Roller skates'), s: v => L(`Çırakların hızı %${Math.round(v * 100)}`, `Apprentice speed ${Math.round(v * 100)}%`), v: [1, 1.25, 1.5, 1.8], p: [900, 16000, 300000], on: 'cirak', i: 'M6 3h6v6c3 1.500 7 1.500 8 4v2.500H6zM6.800 17a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600zM17.500 17a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600z' },
  { k: 'dronK', ad: L('Güçlü pervane', 'Stronger rotors'), s: v => L(`Dronlar ${v} kitap taşır`, `Drones carry ${v} books`), v: [8, 11, 15, 20], p: [9000, 180000, 2.4e6], on: 'dron', i: 'M2 5h8v2H7v3h10V7h-3V5h8v2h-3v4l-3 3v5H8v-5l-3-3V7H2z' }];
export const sev = (s, k) => s.g[k] || 0, deger = (s, k) => { const g = GEL.find(g => g.k == k); return g.v[sev(s, k)]; };
// Halkalar: üstünde durunca paranı alır. gor: ne zaman görünür. Fiyat salonun F katıyla çarpılır; z dağla birlikte geriler (kedi dışında)
export const HALKA = [
  { k: 'cirak', ad: L('Çırak tut', 'Hire an apprentice'), p: [180, 1100, 4200, 13000], x: -4.4, z: -31, gor: s => s.b >= 2, i: 'M12 3a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zM3 21c0-10 18-10 18 0z' },
  { k: 'kedi', ad: L('Kedi bahşişleri toplar', 'The cat collects tips'), p: [420], x: 0, z: -6.4, gor: s => s.okur >= 6, i: 'M4 3l4 3.500h8L20 3v11a8 7.500 0 0 1-16 0zM8.500 11v2.500h2V11zM13.500 11v2.500h2V11zM10.500 16h3L12 17.500z' },
  { k: 'tasnif', ad: L('Renk sandıkları', 'Colour crates'), p: [1500], x: 0, z: -31.4, gor: s => s.b >= 3, i: 'M3 4h8v7H3zM13 4h8v7h-8zM3 13h8v7H3zM13 13h8v7h-8z' },
  { k: 'dron', ad: L('Kitap dronu', 'Book drone'), p: [3800, 11000, 26000], x: 4.4, z: -31, gor: s => s.b >= 4, i: 'M2 5h8v2H7v3h10V7h-3V5h8v2h-3v4l-3 3v5H8v-5l-3-3V7H2z' }];
export const fiyat = (s, h, n) => { const f = h.p[n] * salon(s.sal).F, k = 10 ** Math.max(0, Math.floor(Math.log10(f)) - 1); return Math.round(f / k) * k; };
// sal: salon sırası, st: salona girilen an (s.t), zin: üst üste yetişen okur isteği
export const bos = () => ({ v: 1, sal: 0, st: 0, zin: 0, m: 0, top: 0, n: [0, 0, 0, 0, 0, 0], b: 1, g: {}, h: {}, okur: 0, diz: 0, t: 0, od: {}, pl: Array(30).fill(0), son: 0, ip: 0, era: 0, sur: '' });
const KEY = 'bir-milyar-kitap-gez-1', say = (v, m = 1e15) => Math.min(m, Math.max(0, +v || 0));
// dışarıdan gelen her kayıt buradan geçer: yalnız bilinen alanlar, sınırları içinde. era: son sıfırlama ya da elle kayıt yükleme anı
export function temiz(o) { if (!o || typeof o != 'object' || o.v != 1) return null; const s = bos(); for (const k of ['m', 'top', 'okur', 'diz', 't', 'son', 'ip', 'era', 'st']) s[k] = say(o[k]); s.sal = Math.floor(say(o.sal, 200)); s.zin = Math.floor(say(o.zin, 1e6)); s.sur = String(o.sur || '').slice(0, 8); s.b = Math.min(salon(s.sal).n, Math.max(1, o.b | 0)); s.n = s.n.map((_, i) => Math.min(kapasite(s, i), Math.floor(say(o.n?.[i])))); for (const g of GEL) s.g[g.k] = Math.min(g.p.length, say(o.g?.[g.k]) | 0); for (const h of HALKA) s.h[h.k] = Math.min(h.p.length, say(o.h?.[h.k]) | 0); for (const k in o.od || {}) if (/^[a-z]{1,8}\d$/.test(k)) s.od[k] = say(o.od[k]); s.pl = s.pl.map((_, i) => say(o.pl?.[i], 999) | 0); return s; }
export const ileri = (a, b) => a.era != b.era ? a.era > b.era : a.diz != b.diz ? a.diz > b.diz : a.top > b.top;
export function oku() { try { return temiz(JSON.parse(localStorage.getItem(KEY))) || bos(); } catch (e) { return bos(); } }
export function yaz(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
