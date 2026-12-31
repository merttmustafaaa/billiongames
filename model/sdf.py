# Küçük SDF modelleyici: şekilleri formülle tarif et, yumuşak yüzey çıkar (surface nets), bpy ile sadeleştir.
import numpy as np, bpy
V = lambda *a: np.array(a, float)
def hexc(h): return np.array([(h >> 16 & 255), (h >> 8 & 255), h & 255]) / 255
def kure(c, r):
    c = V(*c); r = np.broadcast_to(np.array(r, float), 3)
    m = r.min()
    if np.allclose(r, r[0]): return lambda p: np.linalg.norm(p - c, axis=-1) - r[0]
    def f(p):
        q = p - c; k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / r**2, axis=-1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
    return f
def kapsul(a, b, ra, rb=None):  # iki ucu farklı kalınlıkta çubuk
    a, b = V(*a), V(*b); rb = ra if rb is None else rb; d = b - a; L = d @ d
    def f(p):
        t = np.clip(((p - a) @ d) / L, 0, 1); return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
    return f
def yol(ps, rs):
    fs = [kapsul(ps[i], ps[i + 1], rs[i], rs[i + 1]) for i in range(len(ps) - 1)]; return lambda p: np.min([f(p) for f in fs], 0)
def kutu(c, s, r=.03, ry=0):  # yuvarlak köşeli kutu, s yarı boy
    c, s = V(*c), V(*s) - r; cs, sn = np.cos(ry), np.sin(ry)
    def f(p):
        q = p - c; q = np.stack([q[..., 0] * cs - q[..., 2] * sn, q[..., 1], q[..., 0] * sn + q[..., 2] * cs], -1); q = np.abs(q) - s
        return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
    return f
def donel(pr, c=(0, 0, 0)):  # profil (r,y) noktaları: dönel gövde, çokgen mesafesi
    P = np.array(pr, float); c = V(*c)
    def f(p):
        q = p - c; x = np.hypot(q[..., 0], q[..., 2]); y = q[..., 1]; d = np.full(x.shape, 1e9); s = np.ones(x.shape)
        n = len(P)
        for i in range(n):
            a, b = P[i], P[i - 1]; ex, ey = b - a; wx, wy = x - a[0], y - a[1]; t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1); d = np.minimum(d, (wx - ex * t)**2 + (wy - ey * t)**2)
            c1, c2, c3 = y >= a[1], y < b[1], ex * wy > ey * wx; fl = (c1 & c2 & c3) | (~c1 & ~c2 & ~c3); s = np.where(fl, -s, s)
        return s * np.sqrt(d)
    return f
def halka(c, R, r, ek='y'):
    c = V(*c); i = 'xyz'.index(ek); o = [k for k in range(3) if k != i]
    return lambda p: np.hypot(np.hypot((p - c)[..., o[0]], (p - c)[..., o[1]]) - R, (p - c)[..., i]) - r
def yb(k, *fs):  # yumuşak birleşim
    def f(p):
        d = fs[0](p)
        for g in fs[1:]:
            e = g(p)
            if k <= 0: d = np.minimum(d, e); continue
            h = np.maximum(k - np.abs(d - e), 0) / k; d = np.minimum(d, e) - h * h * k / 4
        return d
    return f
def cikar(f, g, k=.02):
    def q(p):
        d, e = f(p), -g(p); h = np.maximum(k - np.abs(d - e), 0) / k; return np.maximum(d, e) + h * h * k / 4
    return q
def kes(f, g): return lambda p: np.maximum(f(p), g(p))
def sis(f, r): return lambda p: f(p) - r
def gur(f, a, s, tohum=0):  # yaprak/taş pürüzü
    R = np.random.RandomState(tohum); D = [(R.randn(3) * s * (1 + .7 * i / 6), R.rand() * 6) for i in range(7)]
    return lambda p: f(p) + a * sum(np.sin(p @ d + o) for d, o in D) / 3
def don(f, c, eks, a):
    c = V(*c); cs, sn = np.cos(a), np.sin(a); i, j = {'x': (1, 2), 'y': (2, 0), 'z': (0, 1)}[eks]
    def g(p):
        q = (p - c).copy(); u, v = q[..., i].copy(), q[..., j].copy(); q[..., i] = u * cs + v * sn; q[..., j] = -u * sn + v * cs; return f(q + c)
    return g
def grad(f, p, e=2e-3):
    g = np.stack([f(p + d) - f(p - d) for d in np.eye(3) * e], -1); return g / np.maximum(np.linalg.norm(g, axis=-1, keepdims=True), 1e-9)
def ag(f, lo, hi, h):
    lo, hi = V(*lo), V(*hi); n = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[i] + h * np.arange(n[i]) for i in range(3)]
    F = np.stack([f(np.stack(np.meshgrid([x], ax[1], ax[2], indexing='ij'), -1))[0] for x in ax[0]]); S = F < 0
    ce = tuple(n - 1); pos = np.zeros((*ce, 3)); cnt = np.zeros(ce)
    cor = lambda A, o: A[o[0]:n[0] - 1 + o[0], o[1]:n[1] - 1 + o[1], o[2]:n[2] - 1 + o[2]]
    for a in range(3):
        for u in (0, 1):
            for v in (0, 1):
                o = [0, 0, 0]; k = [i for i in range(3) if i != a]; o[k[0]], o[k[1]] = u, v; q = list(o); q[a] = 1
                A, B = cor(F, o), cor(F, q); x = cor(S, o) != cor(S, q); t = np.where(x, A / np.where(x, A - B, 1), 0); w = np.zeros((*ce, 3)); w[...] = o; w[..., a] = t; pos += w * x[..., None]; cnt += x
    act = cnt > 0; idx = np.full(ce, -1); idx[act] = np.arange(act.sum()); P = (np.argwhere(act) + pos[act] / cnt[act][:, None]) * h + lo; Q = []
    for a in range(3):
        b, c = (a + 1) % 3, (a + 2) % 3; sl = [slice(None)] * 3; s0, s1 = list(sl), list(sl); s0[a] = slice(0, -1); s1[a] = slice(1, None); A, B = S[tuple(s0)], S[tuple(s1)]
        e = np.argwhere(A != B); e = e[(e[:, b] > 0) & (e[:, c] > 0) & (e[:, b] < n[b] - 1) & (e[:, c] < n[c] - 1)]
        def g(db, dc): q = e.copy(); q[:, b] -= db; q[:, c] -= dc; return idx[tuple(q.T)]
        q = np.stack([g(1, 1), g(0, 1), g(0, 0), g(1, 0)], -1); f2 = ~A[tuple(e.T)]; q[f2] = q[f2][:, ::-1]; Q.append(q)
    Q = np.concatenate(Q)
    for _ in range(2): P = P - grad(f, P) * f(P)[:, None]
    return P, Q
def sade(P, Q, ucgen):
    me = bpy.data.meshes.new('m'); me.from_pydata(P.tolist(), [], Q.tolist()); ob = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(ob)
    n = len(Q) * 2
    if n > ucgen: m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = ucgen / n
    t = ob.modifiers.new('t', 'TRIANGULATE'); dg = bpy.context.evaluated_depsgraph_get(); e = ob.evaluated_get(dg).to_mesh()
    p = np.array([v.co[:] for v in e.vertices]); f = np.array([list(x.vertices) for x in e.polygons]); bpy.data.objects.remove(ob); return p, f
def parca(gr, hepsi=None):
    """gr: [(sdf, renk|fonk, lo, hi, h, üçgen)], döner: pos, normal, renk, ao, yüz"""
    U = hepsi or yb(0, *[g[0] for g in gr]); O = [[], [], [], [], []]; k = 0
    for f, c, lo, hi, h, tr in gr:
        P, Q = ag(f, lo, hi, h); p, t = sade(P, Q, tr); p = p - (grad(f, p) * f(p)[:, None]) * .8; n = grad(f, p); s = np.min(np.ptp(p, axis=0)) if len(p) else 1
        ao = np.ones(len(p)); L = float(np.max(V(*hi) - V(*lo)))
        for r, w in ((.03, 1.1), (.07, .8), (.14, .5)): r *= L; ao -= w * np.clip(1 - U(p + n * r) / r, 0, 1) * .4
        col = c(p, n) if callable(c) else np.tile(hexc(c), (len(p), 1))
        for o, x in zip(O, (p, n, col, np.clip(ao, .25, 1), t + k)): o.append(x)
        k += len(p)
    return [np.concatenate(o) for o in O]
