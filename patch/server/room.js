// Dünya dağı (patch.gg oda sunucusu). Oyuncular yıkadıkları tabak sayısını yollar, burası toplayıp herkesin ortak sayacına ve haftanın sıralamasına yazar.
// Hilelere karşı sınır: saniyede en çok HIZ tabak, birikmiş pay en çok DOLU. Gerçek oyuncu günlerce oynasa 1e9'u zor geçer; sınır altında kalan her tabak sayılır.
const HIZ = 5e9, DOLU = 1e11, ARA = 12000, UZAK = 2e13; // UZAK: oyuncu yokken yıkananlardan (en çok 8 saatlik) bir girişte sayılan en çok tabak
const kisi = (room, id) => (room.memory.p ??= {})[id] ??= { n: 0, h: 0, pay: DOLU, uz: UZAK, at: room.now() }; // n: dağdan düşecek, h: haftanın listesine yazılacak
const al = (P, k) => Object.entries(P).filter(([, q]) => q[k] >= 1).map(([id, q]) => { const n = Math.floor(q[k]); q[k] -= n; return [id, n]; });
const geri = (room, l, k) => { for (const [id, n] of l) kisi(room, id)[k] += n; };
async function yaz(room) {
  const P = room.memory.p ??= {}, l = al(P, 'n'), h = al(P, 'h'), top = l.reduce((a, [, n]) => a + n, 0);
  try { const t = top ? await room.shared.increment('dunya', top, { public: true }) : await room.shared.get('dunya') || 0; room.memory.t = t; room.send({ t }); } catch (e) { geri(room, l, 'n'); console.log('sayaç yazılamadı', e.code || e.message); }
  if (h.length) try { await room.record({ stats: { hafta: Object.fromEntries(h) } }); } catch (e) { geri(room, h, 'h'); console.log('sıralama yazılamadı', e.code || e.message); }
  const var1 = new Set(room.players.map(p => p.id)); for (const id in P) if (!var1.has(id) && P[id].n < 1 && P[id].h < 1) delete P[id];
}
export default {
  async join(room, player) {
    kisi(room, player.id); if (room.memory.t === undefined) room.memory.t = await room.shared.get('dunya') || 0; room.send({ t: room.memory.t }, { to: player.id });
    if (!room.memory.saat) { room.memory.saat = 1; await room.timer('yaz', ARA); }
  },
  message(room, player, m) {
    const say = x => { x = Math.floor(x); return x > 0 && Number.isFinite(x) ? x : 0; }, n = say(m?.n), u = say(m?.u); if (!n && !u) return; const q = kisi(room, player.id), now = room.now();
    q.pay = Math.min(DOLU, q.pay + Math.max(0, now - q.at) / 1000 * HIZ); q.at = now; const a = Math.min(n, Math.floor(q.pay)), b = Math.min(u, q.uz); q.pay -= a; q.uz -= b; q.n += a; q.h += a + b;
  },
  async timer(room, name) { if (name != 'yaz') return; await yaz(room); const dur = !room.players.length && !Object.values(room.memory.p || {}).some(q => q.n >= 1 || q.h >= 1); if (dur) room.memory.saat = 0; else await room.timer('yaz', ARA); },
};
