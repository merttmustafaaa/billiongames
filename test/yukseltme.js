// Kitaba özel yükseltmeler: LOW=1 node shot.js 1280 720 test/yukseltme.js
module.exports = async p => { let ok = true; const T = (n, k, x = '') => { if (!k) ok = false; console.log(k ? 'tamam' : 'HATA ', n, x); };
  const r = await p.evaluate(async () => { const E = await import('./eco.js'), B = BT, s = B.s, S = B.S, q = {}, bek = ms => new Promise(r => setTimeout(r, ms)); document.getElementById('mnGo').click(); while (!document.getElementById('modal').hidden) B.close(); s.fact = 99;
    q.dil = E.UPGRADES.filter(u => !u.name || !u.one).length; q.ayni = new Set(E.UPGRADES.map(u => u.id)).size == E.UPGRADES.length;
    // kurt kendi başına kitap bitirir
    s.up = { kurt: 1, aile: 1, sprey: 1 }; q.once = s.hand; const t = performance.now(); while (s.hand == q.once && performance.now() - t < 40000) await bek(200); q.kurt = s.hand - q.once; q.sn = Math.round((performance.now() - t) / 1000);
    // raf dolunca ikramiye, sihirli ayraç
    const dolu = up => { s.up = up; s.hand = 0; const a = s.n; for (let i = 0; i < 8; i++) { S.hs = 'wash'; S.scrubAt(.5, .5, 3, 9, 1); B.washed(); S.hs = 'out'; S.ht = 9; B.draw(.01); } return s.n - a; }; q.sade = dolu({}); for (let i = 0; i < 60; i++) B.draw(.05); q.raf = dolu({ raf: 1 });
    // oran yükseltmeleri
    s.own = { cirak: 20, dw: 10, tunnel: 1 }; s.up = {}; E.anlik.k = 1; const r0 = E.rate(s), v0 = E.value(s); s.up = { dewey: 1 }; q.dewey = E.rate(s) / r0; s.up = { uye: 1 }; q.uye = E.value(s) / v0; s.pl = Array(30).fill(0); s.pl[0] = s.pl[1] = 1; s.up = { cilt: 1 }; q.cilt = E.value(s);
    // sessizlik ve lamba
    s.up = { sus: 1, lamba: 1 }; await bek(300); q.sus = E.anlik.k; S.press = 1; S.hs = 'wash'; B.washed(); S.press = 0; await bek(300); q.lamba = [E.anlik.k, S.lmp.visible];
    // gece bekçisi
    const uz = up => { s.up = up; const a = s.n; s.at = Date.now() - 20 * 3600e3; B.away(); return s.n - a; }; q.gece = uz({ gece: 1 }) / uz({}); return q; });
  T('her yükseltmenin adı ve açıklaması var', !r.dil && r.ayni); T('kurt kitabı kendi bitirir', r.kurt > 0, r.sn + ' sn'); T('sekiz kitap', Math.round(r.sade) == 8, r.sade); T('raf ikramiyesi iki raf', Math.round(r.raf) == 24, r.raf); T('Dewey', Math.abs(r.dewey - 1.12) < .001, r.dewey); T('üye kartı', Math.abs(r.uye - 1.03) < .001, r.uye); T('ciltçi', Math.abs(r.cilt - 1.1) < .001, r.cilt); T('sessizlik', r.sus == 1.25, r.sus); T('lamba yandı', r.lamba[0] == 1.25 && r.lamba[1]); T('gece bekçisi 3 kat', Math.abs(r.gece - 3) < .1, r.gece.toFixed(2)); console.log(ok ? 'HEPSİ GEÇTİ' : 'KALAN VAR'); };
