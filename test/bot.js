// kendi kendine oynayan bot: ilerleme süresi. HIZ<1: acemi (arada durur)
module.exports = async (p) => {
  const r = await p.evaluate(async ([acemi, sure]) => {
    DUR = 1; const g = document.createElement('style'); BY.basla(); const B = BY.b, L = [], dt = 1 / 20; let t = 0, si = 0, hd = null, bek = 0, tk = 0, px = 0, pz = 0, en = 0, z0 = performance.now(), al = [];
    const G = (await import('./js/veri.js')); let ara = 0;
    while (t < sure) {
      if (performance.now() - z0 > 75e3) { L.push('ZAMAN'); break; }
      const S = BY.S; t += dt; if (S.i > si) { si = S.i; L.push([si, +(t / 60).toFixed(1), 'm=' + Math.round(S.m), JSON.stringify(S.g)]); if (si >= 5) ara = ara || t + 60; } if (ara && t > ara) break;
      bek -= dt; if (!BY.sine) {
        if (!hd || !BY.yil.l.includes(hd) || hd.d != 1 || tk > 4) { hd = BY.yil.yakin(B.x, B.z, 99); tk = 0; }
        if (hd) { const a = Math.atan2(-(hd.x - B.x), -(hd.z - B.z)); BY.bak(a + (tk > 2 ? 1 : 0), .1); BY.tus.KeyW = bek < 0 ? 1 : 0; tk += dt; }
        if (BY.kav.length >= G.deger(S, 'kav') * .9 && bek < 0) { BY.atBas(); BY.atBirak(); bek = acemi; }
        if (Math.floor(t / 4) != Math.floor((t - dt) / 4)) { const u = G.GEL.map(g => [G.fiyat(S, g.k), g.k]).filter(x => x[0] <= S.m).sort((a, b) => a[0] - b[0])[0]; if (u) { BY.al(u[1]); al.push(u[1] + '@' + (t / 60).toFixed(1)); } }
      }
      BY.adim(dt); en = Math.max(en, BY.yil.l.length); if (isNaN(B.x)) { L.push('NaN'); break; }
    }
    return { L, t: t / 60, top: BY.S.top, m: BY.S.m, en, ms: (performance.now() - z0) / (t / dt), al: al.join(' ') };
  }, [+(process.env.ACEMI || 1.5), 60 * 30]); console.log(JSON.stringify(r, null, 0));
};
