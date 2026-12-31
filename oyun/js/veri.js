// Sayılar, takımyıldızlar, yükseltmeler, kayıt
import { clamp } from './ortak.js';
export const ANAHTAR = 'byz1', HEDEF = 1e9;
// d: noktalar (modelin kendi yan görünüşünde), c: çizgiler, az/yk: gökteki yeri (derece)
export const TAKIM = [
  { k: 'tavsan', ad: ['Tavşan', 'The Hare'], gerek: 60, az: 0, yk: 27, el: 105, d: [[-.28, .42], [0, .56], [.46, .62], [.6, .76], [.33, 1.24], [.8, .66], [.5, .05], [.16, .05], [-.04, .28]], c: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [2, 6], [8, 7], [1, 8], [0, 8]], is: ['Zıplaya zıplaya yıldız bulup göğe atıyor.', 'Hops around finding stars and tosses them up.'] },
  { k: 'tilki', ad: ['Tilki', 'The Fox'], gerek: 450, az: 58, yk: 29, el: 135, d: [[-1.26, .74], [-.75, .5], [-.38, .6], [.3, .64], [.62, .88], [.55, 1.12], [.93, .76], [.4, .04], [-.34, .04]], c: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [3, 7], [2, 8]], is: ['Toprağı eşeleyip saklı renkli yıldızları çıkarıyor.', 'Digs up hidden coloured stars near you.'] },
  { k: 'kugu', ad: ['Kuğu', 'The Swan'], gerek: 4000, az: -60, yk: 31, el: 135, ust: 1, d: [[-.9, 0], [0, 0], [.62, 0], [1.12, 0], [-.02, .75], [-.25, 1.55], [-.02, -.75], [-.25, -1.55]], c: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [1, 6], [6, 7]], is: ['Alçaktan süzülüp bir kümeyi olduğu gibi kapıyor.', 'Swoops down and sweeps up a whole cluster.'] },
  { k: 'ayi', ad: ['Büyük Ayı', 'The Great Bear'], gerek: 40000, az: 118, yk: 30, el: 140, d: [[-.95, 1.05], [0, 1.34], [.6, 1.38], [1, 1.4], [1.5, .96], [.75, .7], [.7, .08], [0, .5], [-.6, .6], [-.5, .08]], c: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7], [7, 8], [8, 9], [8, 0]], is: ['Yere vurunca çevredeki bütün yıldızlar göğe zıplıyor.', 'Stomps, and every star nearby leaps into the sky.'] },
  { k: 'balina', ad: ['Balina', 'The Whale'], gerek: 400000, az: -122, yk: 31, el: 150, d: [[-3.05, .55], [-2.4, .32], [-1.1, .5], [0, .83], [1.5, .5], [2.25, -.1], [1.2, -.6], [0, -.72], [.1, -1.05], [-1.2, -.3]], c: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 9], [9, 1], [6, 8]], is: ['Gökte yüzerken üstüne nadir yıldız yağdırıyor.', 'Swims overhead, raining rare stars on you.'] },
];
export const GEL = [
  { k: 'kav', ad: ['Kavanoz', 'Jar'], v: [10, 16, 25, 40, 65, 100, 150], p: [25, 110, 600, 4e3, 3e4, 2e5], y: v => [v + ' yıldız alır', 'Holds ' + v + ' stars'], s: 'M8 3h8v2l-1 1v1a5 5 0 0 1 3 4.5V18a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-6.5A5 5 0 0 1 9 7V6L8 5z' },
  { k: 'par', ad: ['Parlatma', 'Polish'], v: [1, 2, 4, 8, 16, 32, 64, 128], p: [60, 350, 2200, 14e3, 9e4, 5e5, 3e6], y: v => ['Her yıldız ×' + v, 'Every star ×' + v], s: 'M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z' },
  { k: 'mik', ad: ['Mıknatıs', 'Magnet'], v: [1.7, 2.4, 3.3, 4.5, 6, 8], p: [40, 260, 2e3, 16e3, 14e4], y: v => [v.toLocaleString('tr') + ' m öteden çeker', 'Pulls from ' + v + ' m'], s: 'M5 3h5v9a2 2 0 0 0 4 0V3h5v9a7 7 0 0 1-14 0zM5 6h5M14 6h5' },
  { k: 'bot', ad: ['Bulut botlar', 'Cloud boots'], v: [4.2, 5, 5.9, 6.9, 8], p: [50, 500, 5e3, 6e4], y: v => ['Hız ' + v.toLocaleString('tr'), 'Speed ' + v], s: 'M7 3h6v8l6 3a3 3 0 0 1 2 3v3H4v-5l3-3z' },
  { k: 'nad', ad: ['Şans tozu', 'Luck dust'], v: [0, 1, 2, 3, 4, 5], p: [150, 1200, 1e4, 8e4, 6e5], y: v => ['Renkli yıldız şansı ' + (v + 1), 'Coloured star luck ' + (v + 1)], s: 'M12 3a4 4 0 0 1 3 6.5A4 4 0 1 1 12.5 15L13 21h-2l.5-6A4 4 0 1 1 9 9.5 4 4 0 0 1 12 3z' },
  { k: 'ates', ad: ['Ateş böcekleri', 'Fireflies'], v: [0, 1, 2, 3, 5, 7, 10, 14], p: [35, 180, 900, 6e3, 4e4, 25e4, 15e5], y: v => [v + ' böcek yıldız taşıyor', v + ' fireflies carry stars'], s: 'M12 9a3.5 3.5 0 0 1 3.5 3.5v3a3.5 3.5 0 0 1-7 0v-3A3.5 3.5 0 0 1 12 9zM9 9C5 8 3 5 4 4s4 1 6 5M15 9c4-1 6-4 5-5s-4 1-6 5' },
];
export const bos = () => ({ v: 1, m: 0, top: 0, n: 0, i: 0, t: 0, g: {}, sure: 0, ip: 0 });
export const sev = (s, k) => s.g[k] || 0, deger = (s, k) => { const g = GEL.find(g => g.k == k); return g.v[Math.min(sev(s, k), g.v.length - 1)]; }, fiyat = (s, k) => GEL.find(g => g.k == k).p[sev(s, k)];
export const sans = s => { const l = deger(s, 'nad') + s.i * .4; return [0, .05 + l * .035, .006 + l * .012, l < 1.5 ? 0 : (l - 1) * .0045]; };
export const kademe = s => { const o = sans(s); let r = Math.random(); for (const k of [3, 2, 1]) { if (r < o[k]) return k; r -= o[k]; } return 0; };
export function temiz(o) { if (!o || o.v !== 1) return null; const s = bos(); for (const k of ['m', 'top', 'n', 't', 'sure']) s[k] = Math.max(0, +o[k] || 0); s.i = clamp(o.i | 0, 0, TAKIM.length); s.ip = o.ip | 0; for (const g of GEL) s.g[g.k] = clamp(o.g?.[g.k] | 0, 0, g.p.length); return s; }
export const oku = () => { try { return temiz(JSON.parse(localStorage.getItem(ANAHTAR))); } catch (e) { return null; } }, yaz = s => { try { localStorage.setItem(ANAHTAR, JSON.stringify(s)); } catch (e) { } }, sil = () => { try { localStorage.removeItem(ANAHTAR); } catch (e) { } };
