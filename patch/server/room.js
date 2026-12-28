// Dünya dağı (patch.gg oda sunucusu). Oyuncular yıkadıkları tabak sayısını yollar, burası toplayıp herkesin ortak sayacına ve haftanın sıralamasına yazar.
const HIZ = 1e7, DOLU = 5e8, ILK = 1e8, ARA = 12000; // hilelere karşı: saniyede en çok HIZ tabak, birikmiş pay en çok DOLU
const kisi = (room, id) => (room.memory.p ??= {})[id] ??= { n: 0, pay: ILK, at: room.now() };
async function yaz(room) {
  const P = room.memory.p ??= {}, l = Object.entries(P).filter(([, q]) => q.n >= 1).map(([id, q]) => [id, Math.floor(q.n)]), top = l.reduce((a, [, n]) => a + n, 0);
  for (const [id, n] of l) P[id].n -= n;
  let t; try { t = top ? await room.shared.increment('dunya', top, { public: true }) : await room.shared.get('dunya') || 0; } catch (e) { for (const [id, n] of l) kisi(room, id).n += n; console.log('sayaç yazılamadı', e.code || e.message); return; }
  const var1 = new Set(room.players.map(p => p.id)); for (const id in P) if (!var1.has(id) && P[id].n < 1) delete P[id];
  room.memory.t = t; room.send({ t });
  if (l.length) try { await room.record({ stats: { hafta: Object.fromEntries(l) } }); } catch (e) { console.log('sıralama yazılamadı', e.code || e.message); }
}
export default {
  async join(room, player) {
    kisi(room, player.id); if (room.memory.t === undefined) room.memory.t = await room.shared.get('dunya') || 0; room.send({ t: room.memory.t }, { to: player.id });
    if (!room.memory.saat) { room.memory.saat = 1; await room.timer('yaz', ARA); }
  },
  message(room, player, m) {
    const n = Math.floor(m?.n); if (!(n > 0) || !Number.isFinite(n)) return; const q = kisi(room, player.id), now = room.now();
    q.pay = Math.min(DOLU, q.pay + Math.max(0, now - q.at) / 1000 * HIZ); q.at = now; const al = Math.min(n, Math.floor(q.pay)); q.pay -= al; q.n += al;
  },
  async timer(room, name) { if (name != 'yaz') return; await yaz(room); const dur = !room.players.length && !Object.values(room.memory.p || {}).some(q => q.n >= 1); if (dur) room.memory.saat = 0; else await room.timer('yaz', ARA); },
};
