// yürüyüş kareleri: yandan ve arkadan, bir adım döngüsü
module.exports = async (p, cek) => {
  await p.evaluate(() => { DUR = 1; document.getElementById('yuk')?.classList.add('g'); document.getElementById('hud').style.display = 'none'; BY.basla(); });
  await p.waitForTimeout(500); const AD = process.env.KIM || 'bekci', M = +(process.env.MESAFE || 2.6);
  for (let k = 0; k < 6; k++) {
    await p.evaluate(([k, AD, M]) => {
      const ad = AD != 'bekci'; if (!k) { if (ad) { BY.S.i = 5; const h = BY.hay.ekle(AD, BY.b.x + 1, BY.b.z - 3); window.H = h; h.yas = 5; h.s = 99; } else BY.tus.KeyW = 1; for (let i = 0; i < 40; i++) BY.adim(.02); if (ad) { H.y0 = BY.hay.yuru; BY.hay.yuru = function (h, x, z, hz, dt) { return H.y0.call(this, h, 0, -60, hz, dt); }; for (let i = 0; i < 40; i++) BY.adim(.02); } }
      for (let i = 0; i < (ad ? 4 : 4); i++) BY.adim(ad ? .017 : .0165); const o = ad ? H : BY.b, a = ad ? H.a : BY.bek.a, y = BY.yer.bas(o.x, o.z), K = BY.kam, yn = +(k > 9); K.position.set(o.x + Math.cos(a) * M, y + M * .28, o.z - Math.sin(a) * M); K.lookAt(o.x, y + M * .19, o.z); K.rotation.order = 'YXZ'; K.rotation.setFromQuaternion(K.quaternion, 'YXZ'); K.updateMatrixWorld(); BY.ciz();
    }, [k, AD, M]); await cek('y-' + AD + k);
  }
};
