// Kayıt: cihaz (iki kopya), taşınabilir kod ve isteğe bağlı bulut
import { MACHINES, UPGRADES, fresh } from './eco.js';
import { FIREBASE } from './cloud-config.js'; import { PATCH } from './lang.js';
const KEY = 'bir-milyar-kitap-v1', BAK = KEY + '-yedek', PRE = 'KITAP1.';
const num = (x, d = 0) => typeof x == 'number' && isFinite(x) && x >= 0 ? x : d;
// dışarıdan gelen her kayıt buradan geçer: yalnız bilinen alanlar, yalnız sayılar
export function clean(o) { if (!o || typeof o != 'object') return null; const s = fresh(), own = o.own || {}, up = o.up || {}; for (const k of ['n', 'm', 't', 'hand', 'gold', 'fact', 'done', 'era']) s[k] = num(o[k]); s.at = Math.min(Date.now(), num(o.at, Date.now())); for (const m of MACHINES) { const n = Math.min(5000, Math.floor(num(own[m.id]))); if (n) s.own[m.id] = n; } for (const u of UPGRADES) if (up[u.id]) s.up[u.id] = 1; s.loc = Math.min(3, Math.floor(num(o.loc))); s.star = Math.min(99, Math.floor(num(o.star))); s.cs = num(o.cs); for (const k of ['tv', 'wb', 'gd', 'gs', 'gl']) s[k] = Math.floor(num(o[k])); s.gc = Math.floor(num(o.gc)) & 7; if (Array.isArray(o.gp)) s.gp = s.gp.map((_, i) => Math.floor(num(o.gp[i]))); if (Array.isArray(o.pl)) s.pl = s.pl.map((_, i) => Math.floor(num(o.pl[i]))); return s; }
export const ahead = (a, b) => a.era != b.era ? a.era > b.era : a.n > b.n; // era: son sıfırlama ya da kod yükleme anı
const sum = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
export function encode(s) { const r = x => +x.toPrecision(12), t = btoa(JSON.stringify([r(s.n), r(s.m), MACHINES.map(m => s.own[m.id] || 0), Object.keys(s.up).join(), s.fact, Math.round(s.t), s.hand, s.gold, s.at, s.done, s.era, s.loc, s.star, s.pl, s.cs, [s.tv, s.wb, s.gd, s.gp, s.gc, s.gs, s.gl]])).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return PRE + t + '.' + sum(t); }
export function decode(c) { try { c = c.replace(/\s+/g, ''); if (!c.startsWith(PRE)) return null; const [t, h] = c.slice(PRE.length).split('.'); if (sum(t) != h) return null; const [n, m, own, up, fact, tm, hand, gold, at, done, era, loc, star, pl, cs, x] = JSON.parse(atob(t.replace(/-/g, '+').replace(/_/g, '/'))); return clean({ n, m, own: Object.fromEntries(MACHINES.map((q, i) => [q.id, own[i] || 0])), up: Object.fromEntries(up.split(',').filter(Boolean).map(k => [k, 1])), fact, t: tm, hand, gold, at, done, era, loc, star, pl, cs, ...(Array.isArray(x) ? { tv: x[0], wb: x[1], gd: x[2], gp: x[3], gc: x[4], gs: x[5], gl: x[6] } : {}) }); } catch (e) { return null; } }
export function loadLocal() { for (const k of [KEY, BAK]) try { const s = clean(JSON.parse(localStorage.getItem(k))); if (s) return s; } catch (e) { } return fresh(); }
let n = 0; export function saveLocal(s, force) { s.at = Date.now(); try { const j = JSON.stringify(s); localStorage.setItem(KEY, j); if (force || n++ % 12 == 0) localStorage.setItem(BAK, j); return true; } catch (e) { return false; } }
export const persist = () => { try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { } };

// oyuncunun elle aldığı 3 kayıt: [{ d: kod, at }]. İki cihaz arasında her yerde yeni olan geçerli, silinen d: '' olarak kalır
const SLOT = KEY + '-yuva'; export const cleanSlots = l => [0, 1, 2].map(i => { const q = Array.isArray(l) && l[i]; return q && typeof q.d == 'string' && q.d.length < 4000 ? { d: q.d, at: Math.min(Date.now(), num(q.at)) } : { d: '', at: 0 }; });
export const joinSlots = (a, b) => { a = cleanSlots(a); b = cleanSlots(b); return a.map((q, i) => b[i].at > q.at ? b[i] : q); };
export function readSlots() { try { const o = JSON.parse(localStorage.getItem(SLOT)); return { l: cleanSlots(o && o.l), last: o && [0, 1, 2].includes(o.last) ? o.last : -1 }; } catch (e) { return { l: cleanSlots(), last: -1 }; } }
export function writeSlots(l, last) { try { localStorage.setItem(SLOT, JSON.stringify({ l, last })); return true; } catch (e) { return false; } }
export async function syncSlots(l) { if (!PATCH || !cloud.user) return l; let r; await patch.saves.update('yuvalar', q => { r = joinSlots(l, q?.l); return q && JSON.stringify(cleanSlots(q.l)) == JSON.stringify(r) ? undefined : { v: 1, l: r }; }); return r; }

// ---- bulut: sitede Google girişi (Firebase), patch.gg'de Patch hesabı. cloud-config.js boşsa hiç yüklenmez ----
export const cloud = { on: false, user: null, state: '', last: 0, err: '' }; let F, auth, db;
async function startPatch(onUser) { if (!window.patch) return; const take = p => { if (cloud.on && (p?.id || '') == (cloud.user?.uid || '')) return; cloud.on = true; cloud.user = p ? { uid: p.id, email: p.handle ? '@' + p.handle : p.name } : null; onUser(cloud.user); }; take(await patch.getPlayer()); patch.addEventListener('playerchange', () => take(patch.player)); }
export async function startCloud(onUser) { if (PATCH) return startPatch(onUser); if (!FIREBASE) return; F = await import('./firebase.min.js'); const { emu, ...cfg } = FIREBASE, app = F.initializeApp(cfg); auth = F.getAuth(app); db = F.getFirestore(app); if (emu) { F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8080); cloud.test = t => F.signInWithCredential(auth, F.GoogleAuthProvider.credential(t)); } cloud.on = true; F.onAuthStateChanged(auth, u => { cloud.user = u; onUser(u); }); }
export const login = () => PATCH ? patch.signIn({ reason: 'save_progress' }) : F.signInWithPopup(auth, new F.GoogleAuthProvider()); // tıklama içinden, beklemeden çağrılmalı
export const logout = () => F.signOut(auth);
// o: buluttaki, mine: eldeki. got: buluttaki ilerideyse o. put: yazılacak kayıt. Koleksiyon iki tarafın birleşimidir (cs: koleksiyonun sıfırlandığı an).
function meet(o, mine) { let more = false; if (o && o.cs == mine.cs) { const u = o.pl.map((n, i) => Math.max(n, mine.pl[i] || 0)); more = u.some((n, i) => n > o.pl[i]); o.pl = u; mine.pl = u; } return o && ahead(o, mine) ? { got: o, put: more ? o : null } : { got: null, put: mine }; }
// Buluttaki ileriyse onu döndürür, değilse eldekini yazar. Tek işlemde olduğu için iki cihaz birbirini ezmez.
export async function sync(s) {
  if (!cloud.user) return null; const mine = { ...s }; cloud.state = 'busy'; let r;
  try { if (PATCH) await patch.saves.update('kayit', q => { r = meet(decode(q?.d || ''), mine); return r.put ? { v: 1, d: encode(r.put) } : undefined; }); else { const ref = F.doc(db, 'saves', cloud.user.uid); r = await F.runTransaction(db, async t => { const q = await t.get(ref), r = meet(q.exists() ? decode(q.data().d) : null, mine); if (r.put) t.set(ref, { d: encode(r.put), at: F.serverTimestamp() }); return r; }); }
    if (!r.got) s.pl = s.pl.map((n, i) => Math.max(n, mine.pl[i])); cloud.state = 'ok'; cloud.err = ''; cloud.last = Date.now(); return r.got;
  } catch (e) { cloud.state = 'err'; cloud.err = String(e.code || e.message || '').replace('firestore/', '').slice(0, 60); console.warn('bulut kaydı', e.code || e.message); return null; }
}
