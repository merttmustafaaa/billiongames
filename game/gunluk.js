// Görevler ve Dünya dağı pencerelerinin içeriği
import { L, PR } from './lang.js';
import * as G from './gorev.js';
import { dag, DB, DM } from './dunya.js';
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), TIK = '<svg class="i" viewBox="0 0 24 24"><path d="M5 13l5 5L20 7"/></svg>';
export function gorevler(s, para, resim) { // para(sn): şu anki üretimle sn saniyelik ödül
  const d = G.seriGun(s), dolu = G.bitti(s), yarin = d % 7 + 1, goster = dolu ? d : d == 7 ? 0 : d;
  return `<p>${dolu ? L('Bugünün işi bitti, eline sağlık. Yarın yenileri gelir.', 'All done for today, nice work. New tasks arrive tomorrow.') : L('Üçünü de bitir, günün büyük hediyesini al. Gece yarısı yenilenir.', 'Finish all three for today’s big gift. New tasks arrive at midnight.')}</p>` +
    G.bugun(s.gd).map((g, i) => { const ok = s.gc >> i & 1, al = G.alinir(s, i); return `<div class="gv${ok ? ' ok' : ''}"><div><h4>${g.t}</h4><div class="st"><i style="width:${s.gp[i] / g.n * 100}%"></i></div></div>${ok ? `<span class="tk">${TIK}</span>` : al ? `<button class="yl" data-al="${i}">${L('Hediyeyi al', 'Claim')}<small>${PR}${para(G.ODUL)}</small></button>` : `<b>${s.gp[i]}/${g.n}</b>`}</div>`; }).join('') +
    `<h3>${L('Üst üste gelme hediyesi', 'Daily streak')}</h3><div class="sr7">${G.SERI.map((_, i) => `<div class="${i < goster ? 'ok' : i == (dolu ? -1 : goster) ? 'sim' : ''}">${i == 6 ? `<img src="${resim}" alt="">` : i < goster ? TIK : `<b>${i + 1}</b>`}</div>`).join('')}</div><p class="n">${dolu ? L(`Yarın gelirsen ${yarin}. günün hediyesi seni bekliyor.`, `Come back tomorrow for the day ${yarin} gift.`) : L(`Bugünün hediyesi: ${PR}${para(G.SERI[goster])}. Yedinci gün özel bir kitap var.`, `Today’s gift: ${PR}${para(G.SERI[goster])}. Day seven brings a special book.`)}</p>`;
}
// Dağın çizimi: temiz kısım boş, kirli kısım dolu
const TEPE = 'M4 118 L52 62 L66 74 L104 14 L126 44 L138 32 L196 118 Z';
export function dunya(w, wb, F) {
  if (!w.var) return `<p>${L('Dağa bağlanılıyor…', 'Reaching the mountain…')}</p>`;
  const t = w.simdi, g = dag(t), y = 14 + 104 * g.f;
  return `<div class="dn"><svg viewBox="0 0 200 122" aria-hidden="true"><defs><clipPath id="dnC"><rect id="dnR" x="0" y="${y}" width="200" height="122"/></clipPath><linearGradient id="dnG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".32" stop-color="#fbf3df"/><stop offset=".33" stop-color="#a9854f"/><stop offset="1" stop-color="#5d3a1c"/></linearGradient></defs><path d="${TEPE}" fill="none" stroke="#c9c3b2" stroke-width="2" stroke-dasharray="5 4"/><path d="${TEPE}" fill="url(#dnG)" clip-path="url(#dnC)"/></svg><div><small>${L(`${g.k + 1}. dünya dağı`, `World mountain ${g.k + 1}`)}</small><h3>${g.ad}</h3><b id="dnK">${F.full(g.kalan)}</b><span>${L('dizilecek kitap kaldı', 'books left to shelve')}</span></div></div><div class="st dnb"><i id="dnP" style="width:${g.f * 100}%"></i></div>` +
    `<p>${L('Bu oyunu oynayan herkesin dizdiği kitap aynı dağdan düşer. Dağ bitince <strong>herkes</strong> hediyesini alır: Dünya Ansiklopedisi ve kalıcı %5 fazla kazanç.', 'Every book shelved by every player comes off the same mountain. When it’s gone, <strong>everyone</strong> gets the gift: the World Encyclopedia and 5% more earnings for good.')}</p>` +
    `<dl class="df">${w.kisi > 1 ? `<dt>${L('Şu an dizen', 'Shelving right now')}</dt><dd>${F.full(w.kisi)} ${L('kişi', 'players')}</dd>` : ''}<dt>${L('Bu oturumda senden', 'From you, this session')}</dt><dd id="dnB">${F.fmt(w.ben)}</dd>${wb ? `<dt>${L('Biten dağlardan kazancın', 'Bonus from finished mountains')}</dt><dd>+%${Math.round(Math.min(DM, wb) * DB * 100)}</dd>`.replace(/\+%(\d+)/, L('+%$1', '+$1%')) : ''}</dl>` +
    `<h3>${L('Haftanın en çok dizenleri', 'Top shelvers this week')}</h3><div id="dnS"><p class="n">${L('Liste geliyor…', 'Loading…')}</p></div>`;
}
export function dunyaAkar(w, F) { const a = document.getElementById('dnK'); if (!a) return false; const g = dag(w.simdi); a.textContent = F.full(g.kalan); document.getElementById('dnP').style.width = g.f * 100 + '%'; document.getElementById('dnR').setAttribute('y', 14 + 104 * g.f); document.getElementById('dnB').textContent = F.fmt(w.ben); return true; }
const satir = p => p?.entries || p?.data || p?.rows || (Array.isArray(p) ? p : []);
export function sira(r, ben, F) {
  const ust = satir(r?.ust).slice(0, 10), bana = ben && satir(r?.ben).find(q => q.player?.id == ben.id), var1 = bana && ust.some(q => q.player?.id == ben.id), sat = q => `<li class="${ben && q.player?.id == ben.id ? 'ben' : ''}"><i>${q.rank}</i><span>${esc(q.player?.name || q.player?.handle || '?')}</span><b>${F.fmt(q.value)}</b></li>`;
  if (r?.hata && !ust.length) return `<p class="n">${L('Liste şu an açılamadı, birazdan yeniden dene.', 'The list didn’t load. Try again in a moment.')}</p>`;
  return (ust.length ? `<ol class="sl10">${ust.map(sat).join('')}${bana && !var1 ? sat(bana) : ''}</ol>` : `<p class="n">${L('Bu hafta henüz kimse yok. İlk sen ol!', 'Nobody yet this week. Be the first!')}</p>`) + (ben ? '' : `<button class="tam" data-gir>${L('Listeye girmek için giriş yap', 'Sign in to join the list')}</button>`);
}
