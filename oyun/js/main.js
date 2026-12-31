// Bir Milyar Yıldız: yürü, topla, göğe fırlat
import { T, U, KAT, clamp, lerp, aci, yum, rnd, TAU } from './ortak.js';
import { TAKIM, GEL, HEDEF, bos, oku, yaz, sil, sev, deger, fiyat, kademe } from './veri.js';
import { yerKur, BAS, SINIR, GOL } from './yer.js';
import { Gok, yon } from './gok.js';
import { Yildizlar } from './yildiz.js';
import { Bekci } from './bekci.js';
import { Hayvanlar } from './hayvan.js';
import { Ses } from './ses.js';
const $ = i => document.getElementById(i), der = Math.PI / 180, AK = 'byz-ayar', sorgu = new URLSearchParams(location.search), TEST = sorgu.has('test');
let ay = { ses: .8, muz: .6, has: 1, dil: null }; try { Object.assign(ay, JSON.parse(localStorage.getItem(AK))); } catch (e) { }
const EN = (sorgu.get('lang') || ay.dil || (/^tr/i.test(navigator.language) ? 'tr' : 'en')) == 'en', L = (t, e) => EN ? e : t, Li = a => a[EN ? 1 : 0]; document.documentElement.lang = EN ? 'en' : 'tr'; document.title = L('Bir Milyar Yıldız', 'One Billion Stars');
const ayarYaz = () => { try { localStorage.setItem(AK, JSON.stringify(ay)); } catch (e) { } };
const say = n => { n = Math.floor(n); if (n < 1e5) return n.toLocaleString(EN ? 'en' : 'tr'); const b = n < 1e6 ? [1e3, L(' bin', 'K')] : n < 1e9 ? [1e6, L(' mn', 'M')] : [1e9, L(' mr', 'B')]; const q = n / b[0]; return (Math.floor(q * (q < 100 ? 10 : 1)) / (q < 100 ? 10 : 1)).toLocaleString(EN ? 'en' : 'tr') + b[1]; };
const TEL = matchMedia('(pointer:coarse)').matches || /Mobi|Android/i.test(navigator.userAgent); if (TEL) document.body.classList.add('tel');

// ---- sahne ----
const cz = new T.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' }); cz.autoClear = false; cz.outputColorSpace = T.LinearSRGBColorSpace;
const sahne = new T.Scene(), kam = new T.PerspectiveCamera(60, 1, .1, 1200), kam0 = new T.PerspectiveCamera(60, 1, .1, 1200), kamA = new T.PerspectiveCamera(60, 1, .1, 1200);
let S = oku() || bos(); const yeni = !S.top, ses = new Ses(); ses.sv = ay.ses; ses.mv = ay.muz;
const yer = yerKur(sahne, TEL), gok = new Gok(TEL), yil = new Yildizlar(sahne, yer, TEL, () => kademe(S)), bek = new Bekci(sahne); sahne.add(gok.un.m); bek.bas_ = i => { ses.ayak(i); gok.kivilcim({ x: b.x, y: b.y + .06, z: b.z }, 1, 0, .7, .35); };
const b = { x: BAS[0], z: BAS[1], y: 0, v: 0 }, kav = [], agiz = new T.Vector3(); b.y = yer.bas(b.x, b.z);
const hay = new Hayvanlar(sahne, { yer, yil, gok, ses, oyuncu: () => b, at: (p, k, h, v) => gonder(p, k, h, v), olay: (o, h) => { ses.gum(); sars = .5; for (let i = 0; i < 5; i++) gok.kivilcim({ x: h.x + rnd(1, -1), y: h.y + .2, z: h.z + rnd(1, -1) }, 8, 3, 5, .9); } });
for (let i = 0; i < S.i; i++) hay.ekle(TAKIM[i].k, b.x + rnd(6, -6), b.z - rnd(8, 4));
yil.kumeKur(1.2, 11.5, 9, false); yil.kumeKur(-1.4, 6, 10, false); yil.kumeKur(3.2, 2, 9, false); yil.doldur(b.x, b.z);
let ky = 0, kp = .1, son = -9, atiyor = false, atS = 0, seri = 0, seriS = 0, dur = true, sars = 0, sine = null, kuyruk = [], ip = S.ip, ipS = 0, kayS = 0, hx = 0, hz = 0, gkH = 0, akH = 0, oturum = 0, dp = 1, menuA = 0;
const kap = () => deger(S, 'kav');

// ---- göğe gönder ----
function gonder(p, kat, hiz = 1, v = .3) {
  const d = KAT[kat] * deger(S, 'par'); S.m += d; S.top += d; S.n++; const k = TAKIM[S.i]; let yr = 0; if (k) { S.t += d; yr = gok.sira(S.i, Math.min(.999, S.t / k.gerek)); }
  gok.at(p, kat, S.i, yr, () => ses.var_(v), hiz); gok.kivilcim(p, 3, kat, 1.4, .45); if (v < .5) ses.at(Math.random() * 10 | 0, kat, v);
  if (k && S.t >= k.gerek) { S.t = Math.min(S.t - k.gerek, (TAKIM[S.i + 1]?.gerek || 0) * .1); kuyruk.push({ i: S.i, z: 1.2 }); S.i++; kaydet(); }
}
function firlat(dt) {
  seriS -= dt; if (seriS < 0) seri = 0; if (!atiyor) return; if (!kav.length) { atiyor = basili; return; }
  atS -= dt; const ara = clamp(1.15 / kav.length, .035, .11); while (atS < 0 && kav.length) { atS += ara; const k = kav.pop(); bek.agiz(agiz); agiz.x += rnd(.06, -.06); gonder(agiz, k, 1, 1); ses.at(seri++, k); seriS = 1.6; bek.zp = 1; if (ip < 2) ip = 2; }
}
const kaydet = () => { S.ip = ip; yaz(S); };

// ---- takımyıldız tamamlanınca ----
const afis = (h, p, s = 3) => { $('afis').children[0].textContent = h; $('afis').children[1].textContent = p; $('afis').classList.add('a'); clearTimeout(afis.z); afis.z = setTimeout(() => $('afis').classList.remove('a'), s * 1000); };
function sineAdim(dt) {
  if (!sine) { const q = kuyruk[0]; if (q && (q.z -= dt) < 0) { kuyruk.shift(); let a = 0, r = 3.6, x, z; const k = gok.tk[q.i]; for (let i = 0; i < 24; i++) { a = k.a + (i % 2 ? -1 : 1) * (.42 + (i >> 1) * .3); x = b.x - Math.sin(a) * r; z = b.z - Math.cos(a) * r; if (yer.gidilir(x, z) && !yer.engel.some(e => Math.hypot(e[0] - x, e[1] - z) < e[2] + 1)) break; } sine = { i: q.i, t: 0, x, z, k, p: new T.Vector3() }; atiyor = false; document.body.classList.add('sine'); } return; }
  const s = sine, k = s.k, T0 = TAKIM[s.i], t = s.t, y = s.t += dt, gec = a => t < a && y >= a; k.yan = Math.max(k.yan, k.P.length);
  if (gec(.8)) { ses.tamam(); afis(L(Li(T0.ad) + ' tamam!', T0.ad[1] + ' is complete!'), '', 2.6); k.vur.fill(1.4); }
  if (y > .8) { k.par = Math.min(1, k.par + dt * 1.6); k.fig = y < 3.4 ? Math.min(1, (k.fig || 0) + dt * .9) : lerp(k.fig, .42, dt * 1.5); }
  const A = 3.3, B = 4.7, by = yer.bas(s.x, s.z) + (s.i == 4 ? 14 : .6);
  if (y > A && y < B) { const q = (y - A) / (B - A), w = q * q * (3 - 2 * q), o = kam.position; s.p.set(lerp(o.x + k.n.x * 400, s.x, w), lerp(o.y + k.n.y * 400, by, w), lerp(o.z + k.n.z * 400, s.z, w)); const m = s.p.distanceTo(o); gok.kuy.unshift(s.p.clone()); if (gok.kuy.length > 16) gok.kuy.pop(); for (let i = 0; i < 5; i++) gok.kivilcim(s.p, 1, i & 1, m * .035 + .3, .7); s.ky = Math.atan2(-(s.p.x - o.x), -(s.p.z - o.z)) + .3; s.kp = Math.atan2(s.p.y - o.y, Math.hypot(s.p.x - o.x, s.p.z - o.z)); }
  if (gec(B)) { gok.kuy.length = 0; const h = hay.ekle(T0.k, s.x, s.z); h.sel = 2.9; h.a = Math.atan2(b.x - s.x, b.z - s.z); h.s = 2.5; if (s.i == 4) h.y = by; ses.pat(); ses.gum(); for (let i = 0; i < 4; i++) gok.kivilcim(s.p.set(s.x, by, s.z), 14, i, 5, 1.1); afis(L(Li(T0.ad) + ' seninle!', T0.ad[1] + ' joins you!'), Li(T0.is), 3.6); }
  if (gec(7.6)) { if (s.i == TAKIM.length - 1) { afis(L('Çayırın göğü tamam!', 'The meadow sky is whole!'), L('Ay da uyandı. Dilediğin kadar yıldız atmaya devam et.', 'Even the moon came back. Keep tossing stars as long as you like.'), 6); ses.tamam(); } }
  if (y > (s.i == TAKIM.length - 1 ? 9 : 7.2)) { sine = null; document.body.classList.remove('sine'); hudT = ''; if (s.i == 0 && ip < 4) ip = 3; }
}

// ---- girdi ----
const tus = {}, cub = { id: null, x: 0, y: 0, dx: 0, dy: 0 }, bak = { id: null, x: 0, y: 0, m: 0 }; let basili = false, kilit = false, kilitYok = false;
const atBas = () => { if (dur || sine) return; ses.ac(); basili = true; if (!kav.length) { if (!atiyor) ipucuGoster(L('Kavanoz boş. Yıldızların yanından geç!', 'Jar is empty. Walk past some stars!'), 2); } atiyor = true; }, atBirak = () => { basili = false; };
const kilitle = () => { if (TEL || kilitYok || document.pointerLockElement) return; try { const p = $('c').requestPointerLock(); p?.catch?.(() => { kilitYok = true; }); } catch (e) { kilitYok = true; } };
document.addEventListener('pointerlockerror', () => kilitYok = true);
document.addEventListener('pointerlockchange', () => { const k = !!document.pointerLockElement; if (kilit && !k && !dur && $('panel').hidden) menuAc(); kilit = k; });
const dondur = (x, y, k) => { if (sine) return; ky -= x * k * ay.has; kp = clamp(kp - y * k * ay.has, -.75, 1.15); son = U.t.value; };
document.addEventListener('mousemove', e => { if (kilit && !dur) dondur(clamp(e.movementX, -180, 180), clamp(e.movementY, -180, 180), .0023); });
$('c').addEventListener('pointerdown', e => {
  if (dur) return; ses.ac(); if (e.pointerType == 'mouse') { if (kilit) return void (e.button == 0 && atBas()); if (!kilitYok) { kilitle(); } bak.id = e.pointerId; bak.x = e.clientX; bak.y = e.clientY; bak.m = 0; $('c').setPointerCapture?.(e.pointerId); return; }
cubBas(e);
});
// Dokunmatik: ortadaki yuvarlak hem yürütür (sürükle) hem fırlatır (dokun). Parmak ekranın neresinde olursa olsun çalışır.
const KOL = 44, tasi = (x, y) => { $('at').style.setProperty('--x', x + 'px'); $('at').style.setProperty('--y', y + 'px'); };
function cubBas(e) { if (dur) return; ses.ac(); if (cub.id !== null) { atBas(); atBirak(); return; } Object.assign(cub, { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, m: 0, t: performance.now() }); document.body.classList.add('surer'); }
function cubBirak(e) { if (cub.id === null) return; const kisa = cub.m < 12 && performance.now() - cub.t < 450; cub.id = null; cub.dx = cub.dy = 0; tasi(0, 0); document.body.classList.remove('surer'); if (kisa && e?.type == 'pointerup') { atBas(); atBirak(); } }
addEventListener('pointermove', e => { if (e.pointerId === cub.id) { let x = e.clientX - cub.x, y = e.clientY - cub.y; const d = Math.hypot(x, y); cub.m = Math.max(cub.m, d); if (d > KOL) { x *= KOL / d; y *= KOL / d; if (d > KOL * 1.6) { cub.x += (e.clientX - cub.x) * (1 - KOL * 1.6 / d); cub.y += (e.clientY - cub.y) * (1 - KOL * 1.6 / d); } } tasi(x, y); const g = Math.min(1, d / KOL), s = cub.m < 12 ? 0 : clamp((g - .14) / .7, 0, 1); cub.dx = d ? x / Math.hypot(x, y) * s : 0; cub.dy = d ? y / Math.hypot(x, y) * s : 0; } else if (e.pointerId === bak.id && !kilit) { const x = e.clientX - bak.x, y = e.clientY - bak.y; bak.m += Math.abs(x) + Math.abs(y); bak.x = e.clientX; bak.y = e.clientY; dondur(x, y, .005); } });
const kalk = e => { if (e.pointerId === cub.id) cubBirak(e); if (e.pointerId === bak.id) { bak.id = null; if (e.type == 'pointerup' && !kilit && kilitYok && bak.m < 6) { atBas(); atBirak(); } } if (e.pointerType == 'mouse') atBirak(); }; addEventListener('pointerup', kalk); addEventListener('pointercancel', kalk);
$('at').addEventListener('pointerdown', e => { e.preventDefault(); if (e.pointerType == 'mouse') atBas(); else cubBas(e); }); $('at').addEventListener('contextmenu', e => e.preventDefault()); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (e.target.tagName == 'INPUT') return; if (/^(Arrow|Space)/.test(e.code) && !dur) e.preventDefault(); if (!e.repeat) { if (!dur) { if (e.code == 'Space') atBas(); if (e.code == 'KeyE' || e.code == 'KeyU') return panelAc(); if (e.code == 'Escape' || e.code == 'KeyP') return menuAc(); } else if (['Escape', 'KeyE', 'KeyU'].includes(e.code) && !$('panel').hidden) return panelKapa(); } tus[e.code] = 1; });
addEventListener('keyup', e => { tus[e.code] = 0; if (e.code == 'Space') atBirak(); }); addEventListener('blur', () => { for (const k in tus) tus[k] = 0; basili = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { kaydet(); ses.sus(true); if (!dur) menuAc(); } else ses.sus(false); }); addEventListener('pagehide', kaydet);

// ---- arayüz ----
$('ad').textContent = L('Bir Milyar Yıldız', 'One Billion Stars'); $('alt').textContent = L('Bu gece bütün yıldızlar yere döküldü. Topla, göğe geri fırlat, karanlık geceyi yeniden aydınlat.', 'Tonight every star fell to the ground. Gather them, toss them back up and light the dark sky again.');
$('gelY').textContent = L('Yükselt', 'Upgrade') + (TEL ? '' : ' (E)'); $('atY').textContent = L('fırlat', 'toss'); $('dur').setAttribute('aria-label', L('Menü', 'Menu'));
const dug = (y, f, c = '') => { const q = document.createElement('button'); q.className = 'tus ' + c; q.textContent = y; q.onclick = () => { ses.ac(); f(); }; return q; };
function menuCiz() { $('mdg').replaceChildren(dug(oturum || !yeni ? L('Devam et', 'Continue') : L('Başla', 'Start'), basla, 'ana'), dug(L('Nasıl oynanır', 'How to play'), nasil), dug(L('Ayarlar', 'Settings'), ayarlar)); $('dil').replaceChildren(...[['tr', 'Türkçe'], ['en', 'English']].map(([k, y]) => { const q = document.createElement('button'); q.textContent = y; if ((k == 'en') == EN) q.className = 'a'; q.onclick = () => { ay.dil = k; ayarYaz(); kaydet(); const u = new URL(location.href); u.searchParams.delete('lang'); if (u.href == location.href) location.reload(); else location.href = u.href; }; return q; })); }
function basla() { ses.ac(); dur = false; oturum = 1; document.body.classList.remove('menu'); $('panel').hidden = true; kilitle(); hudT = ''; }
function menuAc() { cubBirak(); dur = true; atiyor = basili = false; kaydet(); menuCiz(); document.body.classList.add('menu'); $('panel').hidden = true; if (document.pointerLockElement) document.exitPointerLock(); menuA = 0; }
const pan = (b0, ...ic) => { const k = document.createElement('button'), h = document.createElement('header'), t = document.createElement('h2'); t.textContent = b0; k.className = 'kp'; k.setAttribute('aria-label', L('Kapat', 'Close')); k.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'; k.onclick = panelKapa; h.append(t, k); $('panel').firstElementChild.replaceChildren(h, ...ic); $('panel').hidden = false; };
const kod = h => { const t = document.createElement('div'); t.innerHTML = h; return t.firstElementChild; };
function panelAc() { if (sine) return; cubBirak(); dur = true; atiyor = basili = false; for (const k in tus) tus[k] = 0; gelCiz(); if (document.pointerLockElement) document.exitPointerLock(); if (ip == 3) { ip = 4; } }
function gelCiz() { const y = $('panel').firstElementChild.scrollTop; pan(L('Yükseltmeler', 'Upgrades'), ...GEL.map(g => { const n = sev(S, g.k), f = fiyat(S, g.k), sn = n >= g.p.length, o = kod(`<div class="g"><svg viewBox="0 0 24 24"><path d="${g.s}"/></svg><div><b>${Li(g.ad)}</b><small>${Li(g.y(g.v[n]))}${sn ? '' : ' → ' + Li(g.y(g.v[n + 1])).match(/×?[\d.,]+( m\b)?/)?.[0]}</small></div><button class="f ${sn ? 'son' : S.m >= f ? 'v' : ''}">${sn ? L('Tam', 'Max') : '★ ' + say(f)}</button></div>`); o.lastElementChild.onclick = () => al(g.k); return o; })); $('panel').firstElementChild.scrollTop = y; }
function al(k) { const g = GEL.find(g => g.k == k), f = fiyat(S, k); if (f === undefined || S.m < f) { ses.dolu(); return false; } S.m -= f; S.g[k] = sev(S, k) + 1; ses.satin(); kaydet(); if (!$('panel').hidden) gelCiz(); hudT = ''; if (k == 'kav') bek.kc = 1 + S.g.kav * .045; return true; }
function panelKapa() { $('panel').hidden = true; if (!document.body.classList.contains('menu')) { dur = false; kilitle(); } else menuCiz(); }
function nasil() { const M = TEL ? [[L('Yürü', 'Walk'), L('Ortadaki yuvarlağı gitmek istediğin yöne sürükle. Kamera kendi döner.', 'Drag the round button the way you want to go. The camera turns by itself.')], [L('Topla', 'Gather'), L('Yıldızların yanından geç, kavanoza kendileri atlar.', 'Walk past the stars and they hop into your jar.')], [L('Fırlat', 'Toss'), L('Yuvarlak düğmeye dokun, hepsi göğe uçar.', 'Tap the round button and they all fly up.')]] : [[L('Yürü', 'Walk'), L('W A S D ya da ok tuşları.', 'W A S D or the arrow keys.')], [L('Bak', 'Look'), L('Fareyi oynat.', 'Move the mouse.')], [L('Topla', 'Gather'), L('Yıldızların yanından geç, kavanoza kendileri atlar.', 'Walk past the stars and they hop into your jar.')], [L('Fırlat', 'Toss'), L('Tıkla ya da boşluğa bas, hepsi göğe uçar.', 'Click or press Space and they all fly up.')], [L('Yükselt', 'Upgrade'), L('E tuşu.', 'Press E.')]]; const u = document.createElement('ul'); u.className = 'nas'; [...M, [L('Takımyıldızlar', 'Constellations'), L('Şekil tamamlanınca o hayvan yanına iner ve sana yardım eder.', 'Finish a shape and that animal comes down to help you.')]].forEach(([a, c]) => { const l = document.createElement('li'), q = document.createElement('b'); q.textContent = a; l.append(q, c); u.append(l); }); pan(L('Nasıl oynanır', 'How to play'), u); }
function ayarlar() { const s = (ad, k, a, z) => { const d = kod(`<div class="ay"><label for="a-${k}">${ad}</label><input id="a-${k}" type="range" min="${a}" max="${z}" step=".05"></div>`), i = d.lastElementChild; i.value = ay[k]; i.oninput = () => { ay[k] = +i.value; ses.sv = ay.ses; ses.mv = ay.muz; ses.ac(); ses.ayar(); ayarYaz(); }; return d; }, q = document.createElement('div'); q.className = 'dg'; const r = dug(L('Oyunu sıfırla', 'Reset the game'), () => { if (!r.e) { r.e = 1; r.textContent = L('Emin misin? Her şey silinir. Tekrar bas.', 'Sure? Everything is erased. Press again.'); return; } sil(); S = bos(); ip = 0; removeEventListener('pagehide', kaydet); location.reload(); }, 'sil'); q.append(r); pan(L('Ayarlar', 'Settings'), s(L('Ses', 'Sounds'), 'ses', 0, 1), s(L('Müzik', 'Music'), 'muz', 0, 1), s(TEL ? L('Dönüş hızı', 'Turn speed') : L('Bakış hızı', 'Look speed'), 'has', .3, 2.5), q); }
$('dur').onclick = menuAc; $('gel').onclick = panelAc;
let hudT = '', hudI = -1, mG = S.m; const ipucuGoster = (y, s) => { ipG = y; ipS = s; }; let ipG = '';
function hud(dt) {
  mG = Math.abs(S.m - mG) < 1 ? S.m : lerp(mG, S.m, 1 - Math.exp(-dt * 10)); const kn = kav.length, kp_ = kap(), n = GEL.filter(g => S.m >= fiyat(S, g.k)).length, k = TAKIM[S.i], y = [say(mG), kn, kp_, n, S.i, Math.floor(S.t), atiyor].join('|'); if (y != hudT) {
    hudT = y; $('m').textContent = say(mG); $('top').textContent = L('Gökte ', 'In the sky ') + Math.floor(S.top).toLocaleString(EN ? 'en' : 'tr') + ' / ' + HEDEF.toLocaleString(EN ? 'en' : 'tr'); $('kv').textContent = kn + '/' + kp_; $('hlk').style.strokeDasharray = `${100 * kn / kp_} 100`; $('at').className = (kn >= kp_ ? 'dolu ' : '') + (atiyor ? 'atar' : ''); $('gelI').hidden = !n; $('gelI').textContent = n; $('gel').className = n ? 'var' : '';
    if (hudI != S.i) { hudI = S.i; if (k) { const X = k.d.map(d => d[0]), Y = k.d.map(d => -d[1]), a = Math.min(...X), c = Math.min(...Y), s = Math.min(92 / (Math.max(...X) - a), 50 / (Math.max(...Y) - c)), ox = 50 - (Math.max(...X) - a) * s / 2, oy = 30 - (Math.max(...Y) - c) * s / 2, P = k.d.map((d, i) => [((d[0] - a) * s + ox).toFixed(1), ((-d[1] - c) * s + oy).toFixed(1)]); $('tks').innerHTML = k.c.map(([p, q]) => `<line x1="${P[p][0]}" y1="${P[p][1]}" x2="${P[q][0]}" y2="${P[q][1]}" data-n="${Math.max(p, q)}"/>`).join('') + P.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.4"/>`).join(''); $('tka').textContent = Li(k.ad); } else { $('tks').innerHTML = ''; $('tka').textContent = L('Gök tamam', 'The sky is whole'); $('tkn').textContent = ''; } }
    if (k) { $('tkn').textContent = say(S.t) + ' / ' + say(k.gerek); const j = S.t / k.gerek * k.d.length; $('tks').querySelectorAll('circle').forEach((c, i) => c.setAttribute('class', i < Math.floor(j) ? 'a' : i == Math.floor(j) ? 's' : '')); $('tks').querySelectorAll('line').forEach(l => l.setAttribute('class', +l.dataset.n < Math.floor(j) ? 'a' : '')); }
  }
  const T0 = gok.tk[S.i], f = T0 ? aci(ky, T0.a) : 0; $('ok').style.opacity = Math.abs(f) > .6 ? 1 : 0; $('ok').style.transform = `rotate(${-f}rad)`;
  ipS -= dt; let g = ipS > 0 ? ipG : ''; if (!g) { if (ip == 0) g = TEL ? L('Yuvarlağı sürükle, yıldızlara doğru yürü', 'Drag the round button to walk to the stars') : L('W A S D ile yıldızlara doğru yürü', 'Walk to the stars with W A S D'); else if (ip == 1 && kn >= Math.min(6, kp_)) g = TEL ? L('Yuvarlağa dokun, hepsini göğe fırlat!', 'Tap the round button and toss them all up!') : L('Tıkla ya da boşluğa bas, göğe fırlat!', 'Click or press Space to toss them up!'); else if (ip == 3 && n) g = TEL ? L('Yıldızların birikti. Sağ üstten yükseltme al!', 'You have stars to spend. Tap Upgrade!') : L('Yıldızların birikti. E ile yükseltme al!', 'You have stars to spend. Press E!'); else if (kn >= kp_ && !atiyor) g = L('Kavanoz doldu!', 'The jar is full!'); }
  if (g) $('ipucu').textContent = g; $('ipucu').style.opacity = g ? 1 : 0;
}

// ---- adım ----
function oyuncu(dt) {
  let x = (tus.KeyD || tus.ArrowRight ? 1 : 0) - (tus.KeyA || tus.ArrowLeft ? 1 : 0) + cub.dx, y = (tus.KeyS || tus.ArrowDown ? 1 : 0) - (tus.KeyW || tus.ArrowUp ? 1 : 0) + cub.dy; if (dur || sine) x = y = 0; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; }
  if (cub.id !== null && !dur && !sine) { const m = Math.min(1, d); ky -= x * m * 1.75 * ay.has * dt; if (m > .2) kp = lerp(kp, .1, 1 - Math.exp(-dt * 2)); } const h = deger(S, 'bot'), s = Math.sin(ky), c = Math.cos(ky), vx = (x * c + y * s) * h, vz = (-x * s + y * c) * h, q = 1 - Math.exp(-dt * 11); hx = lerp(hx, vx, q); hz = lerp(hz, vz, q); b.v = Math.hypot(hx, hz);
  const git = (nx, nz) => yer.gidilir(nx, nz) && Math.hypot(nx, nz) < SINIR; let nx = b.x + hx * dt, nz = b.z + hz * dt; if (!git(nx, nz)) { if (git(nx, b.z)) nz = b.z; else if (git(b.x, nz)) nx = b.x; else { nx = b.x; nz = b.z; } }
  for (const e of yer.engel) { const ex = nx - e[0], ez = nz - e[1], m = Math.hypot(ex, ez), r = e[2] + .3; if (m < r && m > .001) { nx = e[0] + ex / m * r; nz = e[1] + ez / m * r; } } if (git(nx, nz)) { b.x = nx; b.z = nz; } b.y = lerp(b.y, yer.bas(b.x, b.z), 1 - Math.exp(-dt * 16));
  if (b.v > .25) { const a = aci(bek.a, Math.atan2(hx, hz)); bek.a += a * (1 - Math.exp(-dt * 11)); bek.don = a * 3; } else bek.don = 0; if (atiyor && kav.length && b.v < .4) { const k = gok.tk[S.i]; if (k) { bek.a += aci(bek.a, k.a + Math.PI) * (1 - Math.exp(-dt * 6)); if (U.t.value - son > .7) { ky += aci(ky, k.a) * (1 - Math.exp(-dt * 2.6)); kp = lerp(kp, k.e - .24, 1 - Math.exp(-dt * 2.6)); } } }
  // yıldızlar kavanoza
  if (!sine && !dur) { const r = deger(S, 'mik'); let yol = 0; for (const s of yil.l) if (s.d == 2) yol++; if (kav.length + yol < kap()) for (const s of yil.l) { if (s.d == 1 && Math.hypot(s.x - b.x, s.z - b.z) < r) { s.d = 2; s.t = -Math.random() * .12; yil.birak(s); if (++yol + kav.length >= kap()) break; } } }
}
const F = new T.Vector3(), D = new T.Vector3();
function kamera(dt) {
  if (sine) { const s = sine; const a = s.t < 3.3 ? s.k.a : s.ky, e = s.t < 3.3 ? s.k.e - .1 : s.t < 4.7 ? s.kp : (s.i == 4 ? .5 : .02); if (s.t > 4.7) s.ky = Math.atan2(-(s.x - b.x), -(s.z - b.z)) + .3; const q = 1 - Math.exp(-dt * (s.t < 3.3 ? 3 : 9)); ky += aci(ky, a) * q; kp = lerp(kp, e, q); }
  let y = ky, p = kp, m = 4.7; if (document.body.classList.contains('menu')) { menuA += dt; const k = gok.tk[Math.min(S.i, 4)]; y = (oturum || !yeni ? ky : 0) + Math.sin(menuA * .12) * .22 + 2.6 * (oturum || !yeni ? 0 : 0); p = innerWidth < innerHeight ? -.3 : .13; m = innerWidth < innerHeight ? 5 : 4.2; }
  D.set(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)); F.set(b.x, b.y + 1.35, b.z); if (document.body.classList.contains('menu') && innerWidth < innerHeight) F.y -= 1.3; else if (!document.body.classList.contains('menu')) { if (TEL && innerWidth > innerHeight) { F.y -= .75; m = 5.3; } } else { F.x -= Math.cos(y) * 1.5; F.z += Math.sin(y) * 1.5; } kam.position.copy(F).addScaledVector(D, -m); const g = yer.bas(kam.position.x, kam.position.z) + .42; if (kam.position.y < g) kam.position.y = g; sars = Math.max(0, sars - dt); if (sars) kam.position.y += Math.sin(U.t.value * 60) * sars * .12; kam.rotation.set(p, y, 0, 'YXZ'); kam.updateMatrixWorld();
}
function adim(dt) {
  U.t.value += dt; oyuncu(dt); if (!dur) { S.sure += dt; firlat(dt); sineAdim(dt); if ((kayS += dt) > 5) { kayS = 0; kaydet(); } }
  bek.g.position.set(b.x, b.y, b.z); bek.adim(dt, b, atiyor && kav.length > 0, kav.length / kap()); U.by.value.set(b.x, b.y, b.z); bek.agiz(agiz); U.jp.value.set(b.x - Math.sin(bek.a) * .5, b.y + .7, b.z - Math.cos(bek.a) * .5, .25 + 2.2 * Math.min(1, kav.length / 18));
  const en = cz.domElement.height; yil.adim(dt, b, agiz, s => { kav.push(s.kat); if (kav.length > kap()) kav.length = kap(); ses.al(s.kat); bek.zp = 1; if (!ip && kav.length > 4) ip = 1; if (kav.length == kap()) ses.dolu(); }, s => { if (Math.hypot(s.x - b.x, s.z - b.z) < 20) { gok.kivilcim({ x: s.x, y: yer.bas(s.x, s.z) + .2, z: s.z }, 4, s.kat, 2, .5); if (Math.random() < .4) ses.dus(); } }, en, kam.position);
  if (!dur || oturum) hay.adim(dur ? dt * .25 : dt, deger(S, 'ates'), en); else hay.adim(dt * .5, deger(S, 'ates'), en);
  // takımyıldız çizgileri, göğün aydınlığı
  gok.tk.forEach((k, i) => { const bek_ = kuyruk.some(q => q.i == i) || sine?.i == i; k.acik = i <= S.i; if (i < S.i) { k.yan = Math.min(k.P.length + .99, k.yan + dt * (bek_ ? 6 : 30)); if (!bek_) { k.par = 1; k.fig = k.fig ?? .42; } } else if (i == S.i) k.yan = lerp(k.yan, S.t / TAKIM[i].gerek * k.P.length, 1 - Math.exp(-dt * 1.1)); });
  const h = Math.min(1, (S.i + (S.t / (TAKIM[S.i]?.gerek || 1)) * .9) / TAKIM.length), hd = Math.pow(h, .95); gkH = U.t.value < .1 ? hd : lerp(gkH, hd, 1 - Math.exp(-dt * .7)); U.gk.value = gkH; const bit = S.i >= TAKIM.length && !kuyruk.length && (!sine || sine.t > 6.5); akH = lerp(akH, bit ? 1 : 0, 1 - Math.exp(-dt * .5)); gok.kubbe.material.uniforms.ak.value = akH; gok.ay.material.opacity = akH; gok.ay.position.copy(yon(.02, .30 + .32 * akH)).multiplyScalar(420).add(F.set(170, 60, 0));
  kamera(dt); gok.adim(dt, kam.position, en); ses.adim(); if (!dur) hud(dt);
}
function ciz() {
  cz.clear(); kam0.copy(kam, false); kam0.position.set(0, 0, 0); kam0.updateMatrixWorld();
  D.set(GOL[0] - kam.position.x, 0, GOL[1] - kam.position.z); if (D.length() < 24 || D.dot(F.set(-Math.sin(kam.rotation.y), 0, -Math.cos(kam.rotation.y))) > -5) { kamA.copy(kam0, false); kamA.rotation.set(-kam.rotation.x, kam.rotation.y, 0, 'YXZ'); kamA.updateMatrixWorld(); cz.setRenderTarget(yer.ay); cz.clear(); cz.render(gok.sahne, kamA); cz.setRenderTarget(null); }
  cz.render(gok.sahne, kam0); cz.clearDepth(); cz.render(sahne, kam);
}
function boyut() { const w = innerWidth, h = innerHeight; cz.setPixelRatio(Math.min(devicePixelRatio || 1, TEL ? 1.6 : 1.75) * dp); cz.setSize(w, h, false); kam.aspect = w / h; kam.fov = w < h ? 74 : 60; kam.updateProjectionMatrix(); yer.su.material.uniforms.ek.value.set(cz.domElement.width, cz.domElement.height); }
addEventListener('resize', boyut); boyut(); menuCiz(); bek.kc = 1 + sev(S, 'kav') * .045;
let onc = 0, kaS = 0, kaN = 0; function dongu(z) { requestAnimationFrame(dongu); const dt = Math.min(.05, (z - onc) / 1000 || .016); onc = z; if (window.DUR) return; kaS += dt; if (++kaN == 90) { if (!TEST && document.visibilityState == 'visible') { const f = 90 / kaS; if (f < 40 && dp > .55) { dp -= .15; boyut(); } } kaS = kaN = 0; } adim(dt); ciz(); }
Object.assign(window, { BY: { bek, cub, get S() { return S; }, set S(v) { S = v; }, b, kav, yil, gok, hay, yer, ses, kam, tus, U, al, adim, ciz, basla, atBas, atBirak, panelAc, panelKapa, menuAc, gonder, bak: (y, p) => { ky = y; kp = p; son = 1e9; }, get ky() { return ky; }, get kp() { return kp; }, get sine() { return sine; }, get dur() { return dur; } } });
adim(.016); ciz(); requestAnimationFrame(dongu); setTimeout(() => { $('yuk')?.classList.add('g'); setTimeout(() => $('yuk')?.remove(), 900); window.HAZIR = 1; }, 60);
