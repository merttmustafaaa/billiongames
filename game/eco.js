// Ekonomi: makineler, yükseltmeler, sayılar. Üç boyutlu sahneden bağımsızdır.
import { EN, L, T, LOC, low } from './lang.js';
export const GOAL = 1e9;
export const MACHINES = [
  { id: 'cirak', name: 'Çırak', one: 'Tozu hızlı alır, fısıltıyla konuşur', base: .5, cost: 10, slots: 6 },
  { id: 'dw', name: 'Toz alma dolabı', one: 'Döndür, fırçala, bitir', base: 4, cost: 220, slots: 6 },
  { id: 'tunnel', name: 'Tasnif bandı', one: 'Karışık girer, sıralı çıkar', base: 22, cost: 4200, slots: 4 },
  { id: 'robot', name: 'Robot kol', one: 'Alfabeyi kendi öğrendi', base: 110, cost: 7.5e4, slots: 6 },
  { id: 'pool', name: 'Rüzgâr odası', one: 'Yüzyılların tozunu üfler', base: 480, cost: 1.6e6, slots: 4 },
  { id: 'drone', name: 'Drone filosu', one: 'Dağdan kapar, rafa bırakır', base: 2100, cost: 3e7, slots: 8 },
  { id: 'plant', name: 'Kitap santrali', one: 'Bir tur döner, bir mahalle okur', base: 9e3, cost: 1.8e8, slots: 2 },
];
export const GROW = 1.15, STEPS = [25, 50, 100, 150, 200];
const TIER = [['Fazla mesai', 5, 20], ['Yeni nesil parça', 20, 500], ['Vardiya düzeni', 45, 2e4]];
if (EN) for (const m of MACHINES) [m.name, m.one] = T.mach[m.id];
export const UPGRADES = [
  { id: 'h1', name: 'Kabarık püskül', one: 'Tek geçişte daha geniş alan', cost: 25, k: 'rad', v: 1.35 },
  { id: 'h2', name: 'Devekuşu tüyü', one: 'Toz çok daha kolay kalkar', cost: 90, k: 'pow', v: 1.8 },
  { id: 'h3', name: 'Üçlü istif', one: 'Elinle dizdiğin her kitap 3 sayılır', cost: 400, k: 'hand', v: 3 },
  { id: 'h4', name: 'Çift el', one: 'Püskül yarı yarıya genişler', cost: 2500, k: 'rad', v: 1.5 },
  { id: 'h5', name: 'Usta bileği', one: 'Elle dizilen kitap, yarım saniyelik üretim de kazandırır', cost: 3e4, k: 'pct', v: .5 },
  { id: 'h6', name: 'Hava üfleyici', one: 'Elle dizilen kitap, 1 saniyelik üretim daha kazandırır', cost: 5e6, k: 'pct', v: 1 },
  { id: 'v1', name: 'Ayraç hediyesi', one: 'Kitap başına kazanç ×1,5', cost: 220, k: 'val', v: 1.5 },
  { id: 'v2', name: 'Deri cilası', one: 'Kitap başına kazanç ×1,5', cost: 2e4, k: 'val', v: 1.5 },
  { id: 'v3', name: 'Sahaflar birliği', one: 'Kitap başına kazanç ×1,5', cost: 9e5, k: 'val', v: 1.5 },
  { id: 'v4', name: 'Okul anlaşması', one: 'Kitap başına kazanç ×1,5', cost: 4e7, k: 'val', v: 1.5 },
  { id: 'v5', name: 'Saray cildi', one: 'Kitap başına kazanç ×2', cost: 1.5e9, k: 'val', v: 2 },
  { id: 'g1', name: 'Nazar boncuğu', one: 'Altın kitap iki kat sık gelir', cost: 5e4, k: 'gold', v: 2 },
  { id: 's1', name: 'Kuvvetli çay', one: 'Bütün makineler ×1,5', cost: 6e5, k: 'all', v: 1.5 },
  { id: 's2', name: 'Güneş paneli', one: 'Bütün makineler ×1,5', cost: 1.2e8, k: 'all', v: 1.5 },
  ...MACHINES.flatMap(m => TIER.map(([n, req, c], i) => ({ id: m.id + i, name: `${m.name}: ${EN ? T.tier[i] : low(n)}`, one: L(`${m.name} üretimi ×2`, `${m.name} output ×2`), cost: m.cost * c, k: 'm:' + m.id, v: 2, req: [m.id, req] }))),
];
if (EN) for (const u of UPGRADES) if (T.up[u.id]) [u.name, u.one] = T.up[u.id];
const FACTS = [
  [[10, 'İlk on kitap tamam. Kaldı 999.999.990.'], [67, 'Üst üste koysan 2 metre: bir basketçi boyu.'], [840, 'Dizdiklerin İzmir Saat Kulesi kadar yükseldi.'], [6200, 'Kule artık Kadifekale’nin tepesinde.'], [27600, 'Burj Halife’yi geçtin.'], [171500, 'Ağrı Dağı’nın zirvesindesin.'], [295000, 'Everest de geride kaldı.'], [334e4, 'Uzay sınırına ulaştın, 100 kilometre.'], [136e5, 'Uluslararası Uzay İstasyonu’na el salla.'], [1e8, 'Yüzde on bitti! Dağ gözle görülür küçülüyor.'], [425e6, 'Kule Dünya’nın çapı kadar oldu.'], [5e8, 'Yarısı bitti! Kim derdi ki…'], [9e8, 'Son yüz milyon. Kolları sıva!']],
  [[10, 'Boğaz’da ilk on kitap. Martılar omzundan okuyor.'], [2100, 'Üst üste koysan Galata Kulesi’ni geçti.'], [6500, 'Yan yana dizsen köprüden karşıya geçersin.'], [13e4, 'Boğaz’ı baştan sona kitapla döşedin.'], [14e5, 'Yan yana dizsen İstanbul’dan İzmir’e vardın.'], [347e5, 'Türkiye’nin bütün kıyılarını kitapla döşedin.'], [167e6, 'Kitaplar Dünya’nın çevresini dolandı.'], [5e8, 'Yarısı bitti! Dünya’yı üç kez turladın.'], [9e8, 'Son yüz milyon. Vapur düdük çalıyor!']],
  [[10, 'Baş kütüphaneci ilk on kitabın sırtını tek tek okudu: olmuş.'], [4000, 'Haftada bir kitapla 77 yıl sürer: bir ömürlük raf doldu.'], [28000, 'Yedi ömürlük kitap rafta.'], [4e5, 'Yüz ömürlük kitap rafta. Padişah hâlâ ilk ciltte.'], [4e6, 'Bin ömürlük kitap rafta.'], [4e7, 'On bin ömürlük kitap rafta.'], [5e8, 'Yarısı bitti! Okuma gözlükleri bile parlıyor.'], [9e8, 'Son yüz milyon. Mehter hazırlanıyor!']],
  [[10, 'Yerçekimsiz ilk on kitap. Sayfalar kendi kendine çevriliyor.'], [17e5, 'Yan yana dizsen istasyondan Dünya’ya iner.'], [456e5, 'Kitaplar Ay’ın çevresini dolandı.'], [167e6, 'Dünya’nın çevresini de dolandı.'], [5e8, 'Yarısı bitti! Ay yolunun üçte birindesin.'], [9e8, 'Son yüz milyon. Uzaylılar bile üye kartı istiyor!']],
];
if (EN) FACTS.forEach((f, v) => f.forEach((q, i) => q[1] = T.facts[v][i]));
export const facts = s => FACTS[s.loc];
// Mekânlar: dağ bitince taşınılır. Makineler kalır, ustalık ve koleksiyon seninle gelir.
export const PLACES = [
  { name: 'Eski depo', to: 'Depoya', gift: 'Her şeyin başladığı yer', end: 'Dağ dümdüz oldu. Üst üste koysan 30.000 kilometre: Dünya çevresinin dörtte üçü.' },
  { name: 'Boğaz sahafı', to: 'Boğaz’a', gift: 'Altın kitap %50 daha sık gelir', end: 'Boğaz’da rafsız kitap kalmadı. Martılar bile kendi kitabını bitirdi.' },
  { name: 'Saray kütüphanesi', to: 'Saraya', gift: 'Kitap başına kazanç %25 fazla', end: 'Saray kütüphanesi tamam. Baş kütüphaneci sana kendi gözlüğünü verdi.' },
  { name: 'Uzay arşivi', to: 'Uzaya', gift: 'Makineler %25 daha hızlı', end: 'Galaksinin en düzenli kütüphanesi burası. Buradan öteye raf yok.' },
];
if (EN) PLACES.forEach((p, i) => [p.name, p.to, p.gift, p.end] = T.places[i]);
export const unlocked = s => Math.min(PLACES.length - 1, s.star + (s.done ? 1 : 0));
export const costK = s => s.star < 4 ? [1, 3, 8, 20][s.star] : 20 * 2.2 ** (s.star - 3); // her taşınmada makineler pahalanır, ustalık bunu dengeler
export const found = s => s.pl.reduce((a, n) => a + (n > 0), 0);
export const setDone = (s, v) => v < 5 && s.pl.slice(v * 6, v * 6 + (v == 4 ? 4 : 6)).every(n => n > 0);
export const colMul = s => (1 + .03 * found(s)) * 1.25 ** [0, 1, 2, 3, 4].filter(v => setDone(s, v)).length;
// Yılbaşı: 20 Aralık - 7 Ocak. Dört özel tabak (24-27) yalnız bu günlerde çıkar.
export const season = (d = new Date()) => d.getMonth() == 11 && d.getDate() >= 20 || d.getMonth() == 0 && d.getDate() <= 7;
export const fresh = () => ({ n: 0, m: 0, own: {}, up: {}, fact: 0, t: 0, hand: 0, gold: 0, at: Date.now(), done: 0, era: 0, loc: 0, star: 0, pl: Array(30).fill(0), cs: 0, tv: 0, wb: 0, gd: 0, gp: [0, 0, 0], gc: 0, gs: 0, gl: 0 });
export const mul = (s, k) => UPGRADES.reduce((a, u) => u.k == k && s.up[u.id] ? a * u.v : a, 1);
export const pct = s => UPGRADES.reduce((a, u) => u.k == 'pct' && s.up[u.id] ? a + u.v : a, 0);
export const stepMul = n => 2 ** STEPS.filter(x => n >= x).length;
export const mRate = (s, m) => { const n = s.own[m.id] || 0; return n ? n * m.base * stepMul(n) * mul(s, 'm:' + m.id) * mul(s, 'all') * (1 + s.star) * (s.loc == 3 ? 1.25 : 1) : 0; };
export const rate = s => MACHINES.reduce((a, m) => a + mRate(s, m), 0);
export const value = s => mul(s, 'val') * colMul(s) * (1 + .05 * Math.min(10, s.wb)) * (s.loc == 2 ? 1.25 : 1);
export const goldK = s => mul(s, 'gold') * (s.loc == 1 ? 1.5 : 1);
export const upCost = (s, u) => u.cost * costK(s);
export const handPlates = s => mul(s, 'hand') * (1 + s.star) + pct(s) * rate(s);
export const cost = (s, m, k = 1) => { const n = s.own[m.id] || 0; return costK(s) * m.cost * GROW ** n * (GROW ** k - 1) / (GROW - 1); };
export const maxBuy = (s, m) => Math.max(0, Math.floor(Math.log(s.m * (GROW - 1) / (costK(s) * m.cost * GROW ** (s.own[m.id] || 0)) + 1) / Math.log(GROW) + 1e-9));
export const upOpen = (s, u) => !s.up[u.id] && (!u.req || (s.own[u.req[0]] || 0) >= u.req[1]);
const nf = new Intl.NumberFormat(LOC, { maximumFractionDigits: 0 }), nd = new Intl.NumberFormat(LOC, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const UNIT = EN ? [[1e15, 'quadrillion'], [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million'], [1e3, 'k']] : [[1e15, 'katrilyon'], [1e12, 'trilyon'], [1e9, 'milyar'], [1e6, 'milyon'], [1e3, 'bin']];
export const full = n => nf.format(Math.floor(n));
export function fmt(n) { if (n < 100 && n % 1 > .04) return nd.format(n); if (n < 1e5) return nf.format(Math.floor(n)); for (const [v, s] of UNIT) if (n >= v) return (n / v < 100 ? nd : nf).format(Math.floor(n / v * 10) / 10) + (s == 'k' ? '' : ' ') + s; }
