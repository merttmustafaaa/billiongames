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
// Her makinenin kendi üç kitap işi: [ad, kaç makine olunca açılır, fiyat katsayısı]
const TIER = { req: [5, 20, 45], k: [20, 500, 2e4], cirak: ['Tekerlekli merdiven', 'Toz gözlüğü', 'Kütüphaneci diploması'], dw: ['Samur fırça', 'Sayfa havalandırma', 'Fısıltı motoru'], tunnel: ['Barkod okuyucu', 'Harf ayracı', 'Çift yönlü bant'], robot: ['Kadife parmaklar', 'Alfabe hafızası', 'Üçüncü eklem'], pool: ['Lavanta esintisi', 'Nem ayarı', 'Fırtına modu'], drone: ['Raf haritası', 'Baykuş gözü', 'Sürü aklı'], plant: ['Dev cilt presi', 'Buharlı raflar', 'Sonsuz katalog'] };
if (EN) for (const m of MACHINES) [m.name, m.one] = T.mach[m.id];
export const UPGRADES = [
  { id: 'puskul', name: 'Tavus püskülü', one: 'Tek geçişte daha geniş alanı alır', cost: 25, k: 'rad', v: 1.35 },
  { id: 'kurt', name: 'Kitap kurdu', one: 'Sen durunca bile kitabın tozunu kemirir', cost: 120, k: 'kurt', v: 1 },
  { id: 'eldiven', name: 'Kadife eldiven', one: 'Toz çok daha kolay kalkar', cost: 160, k: 'pow', v: 1.8 },
  { id: 'hediye', name: 'Ayraç hediyesi', one: 'Kitap başına kazanç ×1,5', cost: 260, k: 'val', v: 1.5 },
  { id: 'raf', name: 'Raf tamam!', one: 'Masadaki raf dolunca iki raf dolusu ikramiye gelir', cost: 500, k: 'raf', v: 2 },
  { id: 'sprey', name: 'Toz savar', one: 'Son toz kırıntıları kendiliğinden düşer', cost: 1400, k: 'bit', v: 1 },
  { id: 'puskul2', name: 'İki elli püskül', one: 'Püskül yarı yarıya genişler', cost: 3000, k: 'rad', v: 1.5 },
  { id: 'ayrac', name: 'Sihirli ayraç', one: 'Elinle dizdiğin her onuncu kitap 10 sayılır', cost: 5000, k: 'ayrac', v: 10 },
  { id: 'cilt', name: 'Ciltçi ustası', one: 'Bulduğun her kapak %3 yerine %5 kazandırır', cost: 1.4e4, k: 'cilt', v: .05 },
  { id: 'baski', name: 'İlk baskılar', one: 'Kitap başına kazanç ×1,35', cost: 2.5e4, k: 'val', v: 1.35 },
  { id: 'lamba', name: 'Okuma lambası', one: 'Sen kitap dizdikçe lamba yanar, makineler ×1,25 çalışır', cost: 4e4, k: 'lamba', v: 1.25 },
  { id: 'hizli', name: 'Hızlı okuma', one: 'Elle dizilen kitap yarım saniyelik üretim de kazandırır', cost: 6e4, k: 'pct', v: .5 },
  { id: 'imza', name: 'İmza günü', one: 'Altın kitap iki kat sık gelir, dev kitap iki kat öder', cost: 9e4, k: 'gold', v: 2 },
  { id: 'aile', name: 'Kurt ailesi', one: 'Aynı kitapta üç kurt birden çalışır', cost: 2.5e5, k: 'kurt', v: 2, on: 'kurt' },
  { id: 'dewey', name: 'Dewey düzeni', one: 'Her makine çeşidi bütün makineleri %4 hızlandırır', cost: 7e5, k: 'dewey', v: .04 },
  { id: 'liste', name: 'Çok satanlar listesi', one: 'Kitap başına kazanç ×1,35', cost: 1e6, k: 'val', v: 1.35 },
  { id: 'gece', name: 'Gece bekçisi', one: 'Oyun kapalıyken makineler 12 saat tam hızda çalışır', cost: 1.5e6, k: 'gece', v: 1 },
  { id: 'sus', name: 'Sessizlik levhası', one: '10 saniye kitaba dokunmazsan makineler ×1,25 çalışır', cost: 3e6, k: 'sus', v: 1.25 },
  { id: 'goz', name: 'Göz gezdirme', one: 'Elle dizilen kitap 1 saniyelik üretim daha kazandırır', cost: 7e6, k: 'pct', v: 1 },
  { id: 'uye', name: 'Üye kartı', one: 'Her 10 makineye bir üye gelir, her üye kazancı %1 artırır', cost: 1.6e7, k: 'uye', v: .01 },
  { id: 'okul', name: 'Okul anlaşması', one: 'Kitap başına kazanç ×1,35', cost: 5e7, k: 'val', v: 1.35 },
  { id: 'kubbe', name: 'Cam kubbe', one: 'İçeri gün ışığı dolar, bütün makineler ×1,35', cost: 1.3e8, k: 'all', v: 1.35 },
  { id: 'nobel', name: 'Nobel rafı', one: 'Kitap başına kazanç ×2', cost: 1.5e9, k: 'val', v: 2 },
  ...MACHINES.flatMap(m => TIER[m.id].map((n, i) => ({ id: m.id + i, name: EN ? T.tier[m.id][i] : n, one: L(`${m.name} üretimi ×2`, `${m.name} output ×2`), cost: m.cost * TIER.k[i], k: 'm:' + m.id, v: 2, req: [m.id, TIER.req[i]] }))),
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
  { name: 'Büyük Kütüphane', to: 'Büyük Kütüphane’ye', gift: 'Her şeyin başladığı yer', end: 'Dağ dümdüz oldu. Üst üste koysan 30.000 kilometre: Dünya çevresinin dörtte üçü.' },
  { name: 'Boğaz yalısı', to: 'Boğaz’a', gift: 'Altın kitap %50 daha sık gelir', end: 'Boğaz’da rafsız kitap kalmadı. Martılar bile kendi kitabını bitirdi.' },
  { name: 'Saray kütüphanesi', to: 'Saraya', gift: 'Kitap başına kazanç %25 fazla', end: 'Saray kütüphanesi tamam. Baş kütüphaneci sana kendi gözlüğünü verdi.' },
  { name: 'Uzay arşivi', to: 'Uzaya', gift: 'Makineler %25 daha hızlı', end: 'Galaksinin en düzenli kütüphanesi burası. Buradan öteye raf yok.' },
];
if (EN) PLACES.forEach((p, i) => [p.name, p.to, p.gift, p.end] = T.places[i]);
export const unlocked = s => Math.min(PLACES.length - 1, s.star + (s.done ? 1 : 0));
export const costK = s => s.star < 4 ? [1, 3, 8, 20][s.star] : 20 * 2.2 ** (s.star - 3); // her taşınmada makineler pahalanır, ustalık bunu dengeler
export const found = s => s.pl.reduce((a, n) => a + (n > 0), 0);
export const setDone = (s, v) => v < 5 && s.pl.slice(v * 6, v * 6 + (v == 4 ? 4 : 6)).every(n => n > 0);
export const colMul = s => (1 + (var_(s, 'cilt') || .03) * found(s)) * 1.25 ** [0, 1, 2, 3, 4].filter(v => setDone(s, v)).length;
// Yılbaşı: 20 Aralık - 7 Ocak. Dört özel tabak (24-27) yalnız bu günlerde çıkar.
export const season = (d = new Date()) => d.getMonth() == 11 && d.getDate() >= 20 || d.getMonth() == 0 && d.getDate() <= 7;
export const fresh = () => ({ n: 0, m: 0, own: {}, up: {}, fact: 0, t: 0, hand: 0, gold: 0, at: Date.now(), done: 0, era: 0, loc: 0, star: 0, pl: Array(30).fill(0), cs: 0, tv: 0, wb: 0, gd: 0, gp: [0, 0, 0], gc: 0, gs: 0, gl: 0 });
export const var_ = (s, k) => UPGRADES.reduce((a, u) => u.k == k && s.up[u.id] ? a + u.v : a, 0); // özel yükseltme alındıysa değeri, yoksa 0
export const anlik = { k: 1 }; // o anki hız: okuma lambası ya da sessizlik
export const cesit = s => MACHINES.reduce((a, m) => a + (s.own[m.id] > 0), 0), uyeler = s => Math.min(100, Math.floor(MACHINES.reduce((a, m) => a + (s.own[m.id] || 0), 0) / 10));
export const mul = (s, k) => UPGRADES.reduce((a, u) => u.k == k && s.up[u.id] ? a * u.v : a, 1);
export const pct = s => var_(s, 'pct');
export const stepMul = n => 2 ** STEPS.filter(x => n >= x).length;
export const mRate = (s, m) => { const n = s.own[m.id] || 0; return n ? n * m.base * stepMul(n) * mul(s, 'm:' + m.id) * mul(s, 'all') * (1 + var_(s, 'dewey') * cesit(s)) * anlik.k * (1 + s.star) * (s.loc == 3 ? 1.25 : 1) : 0; };
export const rate = s => MACHINES.reduce((a, m) => a + mRate(s, m), 0);
export const value = s => mul(s, 'val') * (1 + var_(s, 'uye') * uyeler(s)) * colMul(s) * (1 + .05 * Math.min(10, s.wb)) * (s.loc == 2 ? 1.25 : 1);
export const goldK = s => mul(s, 'gold') * (s.loc == 1 ? 1.5 : 1);
export const upCost = (s, u) => u.cost * costK(s);
export const handPlates = s => 1 + s.star + pct(s) * rate(s);
export const cost = (s, m, k = 1) => { const n = s.own[m.id] || 0; return costK(s) * m.cost * GROW ** n * (GROW ** k - 1) / (GROW - 1); };
export const maxBuy = (s, m) => Math.max(0, Math.floor(Math.log(s.m * (GROW - 1) / (costK(s) * m.cost * GROW ** (s.own[m.id] || 0)) + 1) / Math.log(GROW) + 1e-9));
export const upOpen = (s, u) => !s.up[u.id] && (!u.on || s.up[u.on]) && (!u.req || (s.own[u.req[0]] || 0) >= u.req[1]);
const nf = new Intl.NumberFormat(LOC, { maximumFractionDigits: 0 }), nd = new Intl.NumberFormat(LOC, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const UNIT = EN ? [[1e15, 'quadrillion'], [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million'], [1e3, 'k']] : [[1e15, 'katrilyon'], [1e12, 'trilyon'], [1e9, 'milyar'], [1e6, 'milyon'], [1e3, 'bin']];
export const full = n => nf.format(Math.floor(n));
export function fmt(n) { if (n < 100 && n % 1 > .04) return nd.format(n); if (n < 1e5) return nf.format(Math.floor(n)); for (const [v, s] of UNIT) if (n >= v) return (n / v < 100 ? nd : nf).format(Math.floor(n / v * 10) / 10) + (s == 'k' ? '' : ' ') + s; }
