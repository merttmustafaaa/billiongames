// Ekonomi denge testi: hep en hızlı geri dönen şeyi alan bir oyuncu
import * as E from './game/eco.js';
// Elle dizim: hız (kitap/sn) × raf ikramiyesi × ayraç; kurt boşta da yavaşça çalışır. Lamba elle dizerken, sessizlik boştayken makineleri hızlandırır
const el = (s, on) => { const h = Math.min(1.1, .4 * Math.sqrt(E.mul(s, 'rad') * E.mul(s, 'pow')) * (E.var_(s, 'bit') ? 1.2 : 1)), w = .07 * E.var_(s, 'kurt'), n = Math.min(1.2, h * on + w); return n * ((1 + s.star) * (E.var_(s, 'raf') ? 3 : 1) * (E.var_(s, 'ayrac') ? 1.9 : 1) + E.pct(s) * E.rate(s)); };
const hal = (s, on) => { const l = E.var_(s, 'lamba') || 1, q = E.var_(s, 'sus') || 1; E.anlik.k = l * on + q * (1 - on); };
for (const [lab, scrubOn] of [['aktif', 1], ['az aktif', .25]]) { const s = E.fresh(); let t = 0, log = [], first = {}; const dt = .5;
 while (s.n < E.GOAL && t < 3600 * 40) { hal(s, scrubOn); const inc = (E.rate(s) + el(s, scrubOn)) * dt; s.n += inc; s.m += inc * E.value(s); t += dt;
  if (t % 2 == 0) { let best = null; const base = (E.rate(s) + el(s, scrubOn)) * E.value(s); const cand = [...E.MACHINES.map(m => [E.cost(s, m), () => { s.own[m.id] = (s.own[m.id] || 0) + 1; }, () => s.own[m.id]--, m.id]), ...E.UPGRADES.filter(u => E.upOpen(s, u)).map(u => [u.cost, () => s.up[u.id] = 1, () => delete s.up[u.id], u.id])];
   for (const [c, f, g, id] of cand) { f(); hal(s, scrubOn); let gain = (E.rate(s) + el(s, scrubOn)) * E.value(s) - base; g(); hal(s, scrubOn); if (id == 'imza' || id == 'gece') gain = E.rate(s) * E.value(s) * .1; if (gain <= 0) continue; const pay = c / gain + Math.max(0, c - s.m) / base; if (!best || pay < best[0]) best = [pay, c, f, id]; }
   if (best && s.m >= best[1]) { s.m -= best[1]; best[2](); if (!first[best[3]]) first[best[3]] = Math.round(t / 60 * 10) / 10; } } }
 console.log(lab, 'bitiş dk', Math.round(t / 60), 'hız', E.fmt(E.rate(s)), JSON.stringify(s.own)); console.log(E.MACHINES.map(m => m.id + ':' + first[m.id]).join(' '), '|', E.UPGRADES.slice(0, 23).map(m => m.id + ':' + first[m.id]).join(' ')); }
