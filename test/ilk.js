module.exports = async (p, cek) => {
  await p.evaluate(() => { DUR = 1; document.getElementById('yuk')?.classList.add('g'); }); await p.waitForTimeout(400); const g = (n, dt = .033) => p.evaluate(([n, dt]) => { for (let i = 0; i < n; i++) BY.adim(dt); BY.ciz(); }, [n, dt]);
  await g(20); await cek('1-menu'); await p.evaluate(() => { BY.basla(); BY.tus.KeyW = 1; }); await g(50); await cek('2-yuru'); await p.evaluate(() => { BY.tus.KeyW = 0; BY.atBas(); }); await g(22); await cek('3-at'); await p.evaluate(() => { BY.atBirak(); }); await g(40); await cek('4-gok'); console.log(await p.evaluate(() => JSON.stringify(BY.S)));
};
