// Kayıtlar sayfası: şu anki oyun, oyuncunun kendi aldığı 3 kayıt, hesap, kodla taşıma, baştan başlama
import { L, PR, LOC, PATCH } from './lang.js'; import * as K from './save.js'; import * as E from './eco.js';
const $ = i => document.getElementById(i), nm = i => L('Kayıt ', 'Save ') + (i + 1), hm = t => new Date(t).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' }), day = t => new Date(t).toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + hm(t);
const WHY = { 'permission-denied': L('Veritabanı kuralı izin vermiyor.', 'The database rules don’t allow it.'), 'not-found': L('Veritabanı bulunamadı.', 'Database not found.'), unavailable: L('İnternet bağlantısı yok gibi görünüyor.', 'You seem to be offline.'), 'resource-exhausted': L('Bugünkü ücretsiz kota doldu, yarın kendiliğinden düzelir.', 'Today’s free quota is used up. It fixes itself tomorrow.') };
const NONE = L('Henüz kaydedilecek bir ilerleme yok.', 'There’s no progress to save yet.');
const GO = PATCH ? '' : '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.2-3.100-.4-4.600H24v9h12.900c-.6 3-2.300 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>';
export const SIGN = GO + (PATCH ? L('Patch ile giriş yap', 'Sign in with Patch') : L('Google ile giriş yap', 'Sign in with Google'));
export const line = o => L(`${E.fmt(o.n)} kitap, ${PR}${E.fmt(o.m)}`, `${E.fmt(o.n)} books, ${PR}${E.fmt(o.m)}`), where = o => E.PLACES[o.loc].name + (o.star ? L(`, ustalık ×${o.star + 1}`, `, mastery ×${o.star + 1}`) : '');
export const html = '<div id="svP"></div><div id="acP"></div><div id="rsP"></div>';
export class Saves {
  // g: { s(), adopt(kayıt), push(), play(), playing(), open(), reset(), toast(yazı) }
  constructor(g) { this.g = g; this.ask = null; Object.assign(this, K.readSlots()); }
  get empty() { const s = this.g.s(); return !(s.n || s.m || s.hand); }
  slot(i) { return this.l[i]?.d ? K.decode(this.l[i].d) : null; }
  write() { return K.writeSlots(this.l, this.last); }
  pick(i) { this.last = i; this.write(); }
  say(t) { const e = $('svN'); if (e) e.textContent = t; }
  // Menüdeki Kaydet: son kullanılana, yoksa ilk boşa yazar; hepsi doluysa oyuncu seçer
  quick() { if (this.empty) return this.say(NONE); const i = this.slot(this.last) ? this.last : [0, 1, 2].findIndex(i => !this.slot(i)); if (i < 0) { this.g.open(); return this.say(L('Bütün kayıtlar dolu. Hangisinin üzerine yazılacağını seç.', 'All saves are full. Choose one to overwrite.')); } return this.put(i); }
  async put(i) {
    const at = Date.now(); this.l[i] = { d: K.encode(this.g.s()), at }; this.last = i; const ok = this.write(); this.ask = null; this.draw();
    if (!ok) return this.say(L('Kaydedilemedi. Tarayıcın bu sitenin kayıt tutmasına izin vermiyor olabilir.', 'Couldn’t save. Your browser may be blocking storage for this site.')); const t = L(`${nm(i)} kaydedildi, saat ${hm(at)}.`, `Saved to ${nm(i)} at ${hm(at)}.`); this.say(t);
    if (K.cloud.user) { await Promise.all([this.g.push(), this.sync()]); if (K.cloud.state == 'err' || this.bad) this.say(t + L(' Hesabına şu an ulaşılamadı, kaydın bu cihazda güvende.', ' Your account can’t be reached right now, but the save is safe on this device.')); }
  }
  sure(i, y) { return this.ask && this.ask.i == i && this.ask.y == y; }
  query(i, y) { this.ask = { i, y }; this.draw(); this.say(''); $('svP')?.querySelector(`[data-y=${y}][data-n="${i}"]`)?.focus(); }
  save(i) { if (this.empty) return this.say(NONE); if (this.slot(i) && i != this.last && !this.sure(i, 'save')) return this.query(i, 'save'); this.put(i); }
  load(i) { const o = this.slot(i); if (!o) return; if (!this.empty && !this.sure(i, 'load')) return this.query(i, 'load'); this.ask = null; o.era = o.cs = o.at = Date.now(); this.pick(i); this.g.adopt(o); this.g.push(); this.draw(); this.say(L(`${nm(i)} yüklendi.`, `${nm(i)} loaded.`)); }
  del(i) { if (!this.sure(i, 'del')) return this.query(i, 'del'); this.ask = null; this.l[i] = { d: '', at: Date.now() }; if (this.last == i) this.last = -1; this.write(); this.draw(); this.say(L(`${nm(i)} silindi.`, `${nm(i)} deleted.`)); this.sync(); }
  no() { this.ask = null; this.draw(); }
  go() { this.g.play(); }
  wipe() { this.l = K.cleanSlots(); this.last = -1; this.write(); this.draw(); } // başka hesap girince eskisinin kayıtları görünmesin
  async sync() { if (!K.cloud.user) return; try { const r = await K.syncSlots(this.l); this.l = K.joinSlots(this.l, r); this.bad = 0; this.write(); if (!this.ask) this.draw(true); } catch (e) { this.bad = 1; console.warn('kayıtlar', e.code || e.message); } }
  // sayfanın bütün düğmeleri buradan geçer
  click(e) { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.y) this[d.y](+d.n); else if (d.h) this[d.h](b); }
  draw(quiet) {
    const e = $('svP'); if (!e) return; const s = this.g.s(), old = $('svN')?.textContent, none = this.empty;
    const one = i => { const o = this.slot(i), y = this.ask?.i == i && this.ask.y; return `<article class="sl"><h4>${nm(i)}${o && i == this.last ? `<span>${L('son kullanılan', 'last used')}</span>` : ''}</h4>` + (o ? `<p>${line(o)}</p><small>${where(o)}<br>${day(this.l[i].at)}</small>` : `<p class="n">${L('Boş', 'Empty')}</p>`) +
      (y ? `<p class="ask">${y == 'load' ? L(`Şu anki oyunun (${line(s)}) yerine bu kayıt açılacak.`, `This will replace your current game (${line(s)}).`) : y == 'del' ? L('Bu kayıt silinecek. Geri alınamaz.', 'This save will be deleted. This can’t be undone.') : L('Bu kaydın üzerine şu anki oyunun yazılacak.', 'Your current game will overwrite this save.')}</p><div class="sb"><button data-y="${y}" data-n="${i}" class="on">${y == 'load' ? L('Evet, yükle', 'Yes, load it') : y == 'del' ? L('Evet, sil', 'Yes, delete') : L('Evet, kaydet', 'Yes, save')}</button><button data-y="no">${L('Vazgeç', 'Cancel')}</button></div>`
        : `<div class="sb">${o ? `<button data-y="load" data-n="${i}" class="yl">${L('Yükle', 'Load')}</button>` : ''}<button data-y="save" data-n="${i}"${none ? ' disabled' : ''}>${o ? L('Üzerine kaydet', 'Overwrite') : L('Buraya kaydet', 'Save here')}</button>${o ? `<button data-y="del" data-n="${i}">${L('Sil', 'Delete')}</button>` : ''}</div>`) + '</article>'; };
    e.innerHTML = `<h3>${L('Şu anki oyun', 'Current game')}</h3><article class="sl"><p>${none ? L('Yeni oyun', 'New game') : line(s)}</p><small>${none ? L('Oynamaya başlayınca ilerlemen kendiliğinden kaydedilir.', 'Your progress saves automatically once you start.') : `${where(s)}<br>${L('Kendiliğinden kaydediliyor', 'Saves automatically')}`}</small><div class="sb"><button data-y="go" class="on">${this.g.playing() ? L('Oyuna dön', 'Back to game') : none ? L('Oyuna başla', 'Start playing') : L('Oyuna devam et', 'Continue game')}</button></div></article><h3>${L('Kayıtların', 'Your saves')}</h3><p id="svN" role="status"></p>${[0, 1, 2].map(one).join('')}`; if (quiet && old) this.say(old);
  }
  // ---- hesap ve kod ----
  account() {
    const c = K.cloud, u = c.user, e = $('acP'); if (!e) return;
    e.innerHTML = `<h3>${c.on ? L('Hesap', 'Account') : L('Başka cihaza taşı', 'Move to another device')}</h3>${u ? '<p id="kU"></p>' : ''}<p id="kS" aria-live="polite"></p>${!c.on ? '' : !u ? `<button data-h="login" class="goo">${SIGN}</button>` : PATCH ? '' : `<button data-h="logout">${L('Hesaptan çık', 'Sign out')}</button>`}<details><summary>${L('Kaydı kodla taşı', 'Move your save with a code')}</summary><label for="kC">${L('Bu kaydın kodu', 'Code for this save')}</label><div class="kr"><input id="kC" readonly><button data-h="copy">${L('Kopyala', 'Copy')}</button></div><label for="kI">${L('Başka cihazdan kod yükle', 'Load a code from another device')}</label><div class="kr"><input id="kI" placeholder="${L('Kodu buraya yapıştır', 'Paste the code here')}" autocomplete="off" autocapitalize="off" spellcheck="false"><button data-h="code">${L('Yükle', 'Load')}</button></div></details><p id="kM" aria-live="polite"></p>`;
    if (u) $('kU').textContent = u.email || L('Google hesabın bağlı', 'Google account connected'); const i = $('kC'); i.value = K.encode(this.g.s()); i.onclick = () => i.select(); this.status();
  }
  status() {
    const e = $('kS'); if (!e) return; const c = K.cloud, u = c.user, t = c.last ? hm(c.last) : ''; e.className = u ? (c.state == 'err' ? 'bad' : c.state == 'ok' ? 'good' : '') : 'n';
    e.textContent = !u ? c.on ? PATCH ? L('Patch ile gir, kaydın her cihazda kendiliğinden devam etsin.', 'Sign in with Patch to continue on any device.') : L('Google ile gir, kaydın her cihazda kendiliğinden devam etsin.', 'Sign in with Google and your save follows you to every device.') : L('Kaydın bu cihazda kendiliğinden tutuluyor.', 'Your save is kept on this device automatically.')
      : c.state == 'err' ? `${L('Bulut kaydı şu an çalışmıyor.', 'Cloud save isn’t working right now.')} ${WHY[c.err] || L('Birazdan yeniden denenecek.', 'It will try again soon.')} ${L('Kaydın bu cihazda güvende.', 'Your save is safe on this device.')}` : c.state == 'ok' ? L(`Her şey hesabına kendiliğinden kaydediliyor. Son kayıt ${t}.`, `Everything saves to your account automatically. Last save ${t}.`) : L('Kaydediliyor…', 'Saving…');
  }
  tell(t) { const e = $('kM'); if (e) e.textContent = t; else this.g.toast(t); }
  login() { K.login().then(u => { if (u) this.tell(L('Giriş yapıldı, kaydın artık hesabında.', 'Signed in. Your save is now in your account.')); }).catch(e => { if (/popup-closed|cancelled/.test(e.code)) return; console.warn(e.code); this.tell(e.code == 'auth/popup-blocked' ? L('Tarayıcı giriş penceresini engelledi. İzin verip tekrar dene.', 'Your browser blocked the sign-in window. Allow it and try again.') : L('Giriş yapılamadı, tekrar dene.', 'Couldn’t sign in, try again.')); }); }
  logout() { K.logout().then(() => this.tell(L('Çıkış yapıldı. Kaydın bu cihazda duruyor.', 'Signed out. Your save is still on this device.'))); }
  async copy() { const i = $('kC'); i.value = K.encode(this.g.s()); i.select(); let k = false; try { await navigator.clipboard.writeText(i.value); k = true; } catch (e) { try { k = document.execCommand('copy'); } catch (x) { } } this.tell(k ? L('Kod kopyalandı.', 'Code copied.') : L('Kopyalanamadı. Kodu seçip elle kopyala.', 'Couldn’t copy. Select the code and copy it yourself.')); }
  code(b) {
    const o = K.decode($('kI').value); if (!o) return this.tell($('kI').value.trim() ? L('Bu kod eksik ya da hatalı.', 'This code is incomplete or wrong.') : L('Önce kodu yapıştır.', 'Paste the code first.'));
    if (b.dataset.ok != $('kI').value) { b.dataset.ok = $('kI').value; b.textContent = L('Evet, yükle', 'Yes, load it'); return this.tell(L(`Koddaki kayıt: ${line(o)}. Şu anki oyunun (${line(this.g.s())}) yerine geçecek.`, `This code holds ${line(o)}. It will replace your current game (${line(this.g.s())}).`)); }
    o.era = o.cs = Date.now(); this.g.adopt(o); this.g.push(); this.draw(); this.account(); this.tell(L('Kayıt yüklendi.', 'Save loaded.'));
  }
  restart() { const e = $('rsP'); if (e) e.innerHTML = `<h3>${L('Baştan başla', 'Start over')}</h3><button data-h="reset">${L('Her şeyi sıfırla', 'Reset everything')}</button>`; }
  reset() { $('rsP').innerHTML = `<h3>${L('Emin misin?', 'Are you sure?')}</h3><p>${L('Bütün kitaplar yeniden dağa dönecek. Mekânlar ve kitap koleksiyonu da silinir. Kendi aldığın kayıtlar durur.', 'Every book goes back on the mountain. Your places and book collection are erased too. Your own saves are kept.')}</p><div class="sb"><button data-h="restart">${L('Vazgeç', 'Cancel')}</button><button data-h="zero" class="red">${L('Evet, sıfırla', 'Yes, reset')}</button></div>`; $('rsP').querySelector('button').focus(); $('rsP').scrollIntoView({ block: 'nearest' }); }
  zero() { this.pick(-1); this.g.reset(); }
  show() { this.ask = null; this.draw(); this.account(); this.restart(); }
}
