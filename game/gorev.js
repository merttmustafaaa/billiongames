// Günün görevleri ve üst üste gelme hediyesi. Her gün herkese aynı üç görev çıkar, gece yarısı yenilenir.
import { L } from './lang.js';
export const gun = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
// [kimlik, kaç, yazı]: her gün her sıradan biri
const HAVUZ = [
  [['ov', 30, L('Elinle 30 tabak ovala', 'Scrub 30 plates by hand')], ['ma', 10, L('10 makine al', 'Buy 10 machines')], ['ov', 40, L('Elinle 40 tabak ovala', 'Scrub 40 plates by hand')]],
  [['al', 2, L('2 altın tabak yakala', 'Catch 2 golden plates')], ['seri', 10, L('Ara vermeden 10 tabak ovala', 'Scrub 10 plates in a row without stopping')], ['ked', 1, L('Kediyi sev', 'Pet the cat')], ['al', 3, L('3 altın tabak yakala', 'Catch 3 golden plates')]],
  [['tav', 1, L('Dev tavayı parlat', 'Shine the giant pan')], ['sip', 1, L('Bir siparişi yetiştir', 'Finish an order in time')]],
];
export const bugun = d => HAVUZ.map((h, i) => { const [k, n, t] = h[(d * (i + 1) + (d / 7 | 0) * i) % h.length]; return { k, n, t }; });
// Yeni gün geldiyse görevleri yeniler; bir gün atlanmışsa seri baştan başlar
export function yenile(s, d = gun()) { if (s.gd == d) return false; s.gd = d; s.gp = [0, 0, 0]; s.gc = 0; if (s.gl < d - 1) s.gs = 0; return true; }
// Bir iş yapıldı. enCok: sayı toplanmaz, en yükseği tutulur. Şu an biten görev varsa onu döndürür
export function yap(s, k, n = 1, enCok) { yenile(s); let r = null; bugun(s.gd).forEach((g, i) => { if (g.k != k || s.gp[i] >= g.n) return; s.gp[i] = Math.min(g.n, enCok ? Math.max(s.gp[i], n) : s.gp[i] + n); if (s.gp[i] >= g.n) r = g; }); return r; }
export const alinir = (s, i) => s.gd && s.gp[i] >= bugun(s.gd)[i].n && !(s.gc >> i & 1);
export const bekleyen = s => [0, 1, 2].filter(i => alinir(s, i)).length;
export const bitti = s => s.gc == 7;
// Görev ödülü 2 dakikalık, gün hediyesi 3-15 dakikalık üretim (saniye)
export const ODUL = 120, SERI = [180, 240, 300, 360, 420, 540, 900];
export const seriGun = s => s.gs ? (s.gs - 1) % 7 + 1 : 0; // haftanın kaçıncı günü tamam (0-7)
// Görevin hediyesini alır; üçü de alındıysa serinin yeni gününü (1-7) döndürür
export function al(s, i) { if (!alinir(s, i)) return -1; s.gc |= 1 << i; if (s.gc != 7) return 0; s.gs++; s.gl = s.gd; return seriGun(s); }
