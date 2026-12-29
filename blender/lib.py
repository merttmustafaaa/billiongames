# Blender yardımcıları: parça kurma, malzeme, dışa aktarma
import bpy, bmesh, math, json, base64, struct, os
from mathutils import Vector, Matrix
import numpy as np
D = bpy.data
OUT = os.path.join(os.path.dirname(__file__), '..', 'game')

def reset(samples=64):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.max_bounces = 8
    s.world = D.worlds.new('w'); s.world.use_nodes = True; s.view_settings.view_transform = 'AgX'
    return s

def lin(h):
    c = [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c) + (1,)

MATS = {}
def mat(color, kind='p', rough=.5, emit=0):  # kind: p boya, m metal, g cam, e ışıklı
    key = (color, kind, rough, emit)
    if key in MATS: return MATS[key]
    m = D.materials.new(f'{kind}_{color:06x}'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(color); b.inputs['Roughness'].default_value = rough
    if kind == 'm': b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = min(rough, .3)
    if kind == 'g': b.inputs['Transmission Weight'].default_value = 1; b.inputs['Roughness'].default_value = .02
    if kind == 'e': b.inputs['Emission Color'].default_value = lin(color); b.inputs['Emission Strength'].default_value = emit or 3
    m['kind'] = kind; m['col'] = lin(color)[:3]; MATS[key] = m; return m

def _obj(me, m, name='o'):
    o = D.objects.new(name, me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    return o
def finish(o, bevel=0, seg=2, smooth=True, sub=0):
    if smooth: o.data.shade_smooth()
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(35); b.harden_normals = True
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return o
def box(x, y, z, sx, sy, sz, m, bevel=.03, rot=(0, 0, 0), seg=2):  # z: taban
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts); me = D.meshes.new('b'); bm.to_mesh(me); bm.free()
    o = _obj(me, m); o.location = (x, y, z + sz / 2); o.rotation_euler = rot; return finish(o, bevel, seg)
def cyl(x, y, z, r, h, m, bevel=.02, seg=24, axis='z', r2=None):  # z: taban (eksen z ise), yoksa merkez
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h); me = D.meshes.new('c'); bm.to_mesh(me); bm.free()
    o = _obj(me, m); o.location = (x, y, z + (h / 2 if axis == 'z' else 0)); o.rotation_euler = {'z': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'y': (math.pi / 2, 0, 0)}[axis]; return finish(o, bevel, 2)
def ball(x, y, z, rx, ry, rz, m, seg=20, rings=12):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1); me = D.meshes.new('s'); bm.to_mesh(me); bm.free()
    o = _obj(me, m); o.location = (x, y, z); o.scale = (rx, ry, rz); return finish(o)
def lathe(x, y, z, prof, m, seg=32, axis='z'):
    bm = bmesh.new(); vs = []
    for i in range(seg):
        a = i / seg * 2 * math.pi; vs.append([bm.verts.new((r * math.cos(a), r * math.sin(a), h)) for r, h in prof])
    for i in range(seg):
        A, B = vs[i], vs[(i + 1) % seg]
        for k in range(len(prof) - 1):
            try: bm.faces.new((A[k], B[k], B[k + 1], A[k + 1]))
            except ValueError: pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = D.meshes.new('l'); bm.to_mesh(me); bm.free()
    o = _obj(me, m); o.location = (x, y, z); o.rotation_euler = {'z': (0, 0, 0), 'x': (0, math.pi / 2, 0), 'y': (math.pi / 2, 0, 0)}[axis]; me.shade_smooth()
    e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(50); return o
def tube(pts, r, m, res=5, smooth=True):
    c = D.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = res // 2; c.use_fill_caps = True
    if smooth: s = c.splines.new('NURBS'); s.points.add(len(pts) - 1); s.use_endpoint_u = True; s.order_u = 3; s.resolution_u = 6; [setattr(s.points[i], 'co', (*p, 1)) for i, p in enumerate(pts)]
    else: s = c.splines.new('POLY'); s.points.add(len(pts) - 1); [setattr(s.points[i], 'co', (*p, 1)) for i, p in enumerate(pts)]
    o = D.objects.new('t', c); bpy.context.collection.objects.link(o); c.materials.append(m); return o

def join(objs, name):  # değiştiricileri uygulayıp dünya uzayında tek ağ yapar
    dg = bpy.context.evaluated_depsgraph_get(); bm = bmesh.new(); mats = []
    for o in objs:
        ev = o.evaluated_get(dg); me = D.meshes.new_from_object(ev, preserve_all_data_layers=True, depsgraph=dg); me.transform(o.matrix_world)
        if o.matrix_world.determinant() < 0: me.flip_normals()
        idx = [mats.index(m) if m in mats else (mats.append(m), len(mats) - 1)[1] for m in me.materials]
        cn = np.zeros(len(me.loops) * 3, 'f'); me.corner_normals.foreach_get('vector', cn); a = me.attributes.new('cn', 'FLOAT_VECTOR', 'CORNER'); a.data.foreach_set('vector', cn)
        for p in me.polygons: p.material_index = idx[p.material_index] if idx else 0
        bm.from_mesh(me); D.meshes.remove(me)
    me = D.meshes.new(name); bm.to_mesh(me); bm.free(); o = D.objects.new(name, me); bpy.context.collection.objects.link(o)
    for m in mats: me.materials.append(m)
    n = np.zeros(len(me.loops) * 3, 'f'); me.attributes['cn'].data.foreach_get('vector', n); me.shade_smooth(); me.normals_split_custom_set(n.reshape(-1, 3).tolist()); me.attributes.remove(me.attributes['cn'])
    for q in objs: D.objects.remove(q)
    return o

b64 = lambda a: base64.b64encode(a.tobytes()).decode()
def export(o, pivot=(0, 0, 0), ao=None, uv=None):
    """Malzeme türüne göre ayrılmış, tekilleştirilmiş üçgen verisi. Eksen: (x,y,z)->(x,z,-y)"""
    me = o.data; me.calc_loop_triangles(); T = len(me.loop_triangles); nl = len(me.loops)
    co = np.zeros(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3) - np.array(pivot, 'f'); lv = np.zeros(nl, 'i'); me.loops.foreach_get('vertex_index', lv)
    nr = np.zeros(nl * 3, 'f'); me.corner_normals.foreach_get('vector', nr); nr = nr.reshape(-1, 3); tl = np.zeros(T * 3, 'i'); me.loop_triangles.foreach_get('loops', tl); tm = np.zeros(T, 'i'); me.loop_triangles.foreach_get('material_index', tm)
    U = None
    if uv: U = np.zeros(nl * 2, 'f'); me.uv_layers[uv].data.foreach_get('uv', U); U = U.reshape(-1, 2)
    A = np.ones(nl, 'f') if ao is None else ao; out = {}
    kinds = {}
    for i, m in enumerate(me.materials): kinds.setdefault(m['kind'] if 'kind' in m else 'p', []).append(i)
    for k, ids in kinds.items():
        sel = np.isin(tm, ids); L = tl.reshape(-1, 3)[sel].reshape(-1)
        if not len(L): continue
        cm = np.array([list(m.get('col', (1, 1, 1))) for m in me.materials], 'f')[np.repeat(tm[sel], 3)]
        P = co[lv[L]][:, [0, 2, 1]] * [1, 1, -1]; N = nr[L][:, [0, 2, 1]] * [1, 1, -1]; a = A[L][:, None]; C = np.clip((cm * a) ** (1 / 2.2), 0, 1)
        cols = [np.round(P * 2000), np.round(N * 127), np.round(C * 255)] + ([np.round(U[L] * 65535)] if uv else []); key = np.concatenate(cols, 1).astype('i4'); q, inv = np.unique(key, axis=0, return_inverse=True)
        lo = P.min(0); hi = P.max(0); sc = np.maximum(hi - lo, 1e-5); pq = np.round((q[:, :3] / 2000 - lo) / sc * 65535).clip(0, 65535).astype('<u2')
        d = {'n': len(q), 'lo': lo.round(4).tolist(), 'sc': sc.round(5).tolist(), 'p': b64(pq), 'no': b64(q[:, 3:6].astype('i1')), 'c': b64(q[:, 6:9].astype('u1')), 'i': b64(inv.reshape(-1).astype('<u4' if len(q) > 65535 else '<u2')), 'w': len(q) > 65535}
        if uv: d['uv'] = b64(q[:, 9:11].astype('<u2'))
        out[k] = d
    return out


# --- kütüphane parçaları ---
LEA = (0x9c2f2a, 0xc98a2a, 0x1f4fa8, 0x1f6b4f, 0x8a4a24, 0x5a3478, 0xd9c9a0, 0x1d8a92, 0x2c3440, 0xb5532e, 0x7a1f3a, 0x3f7a4a)
def kitaplik(sx, y0, y1, z0, katlar, ahsap, arka, adim=2.3, d=.52, x=12.98, renk=LEA, R=None, bos=()):
    """Duvar boyu kitaplık. katlar: raf yükseklikleri. Kitaplar tek ağdır; yalnız ön ve üst yüzleri vardır. bos: (y0, y1) atlanacak aralıklar"""
    R = R or __import__('random').Random(int(abs(y0) * 7) + (sx > 0)); o, z = [], z0; V, F, MI = [], [], []; ms = [mat(c, 'p', .6) for c in renk]; xi = sx * (x - d)
    par = []; a = y0
    for b0, b1 in sorted(bos):
        if b0 > a + .3: par.append((a, b0))
        a = max(a, b1)
    if y1 > a + .3: par.append((a, y1))
    top = z0 + sum(katlar) + .07 * (len(katlar) + 1)
    for a, b in par:
        o.append(box(sx * (x - .02), (a + b) / 2, z0, .04, b - a, top - z0, arka, 0)); n = max(1, round((b - a) / adim)); w = (b - a) / n; z = z0
        for k in range(len(katlar) + 1): o.append(box(sx * (x - d / 2), (a + b) / 2, z, d, b - a, .07, ahsap, .01)); z += .07 + (katlar[k] if k < len(katlar) else 0)
        o.append(box(sx * (x - d / 2 - .02), (a + b) / 2, top, d + .1, b - a + .06, .08, ahsap, .02))
        for i in range(n + 1): o.append(box(sx * (x - d / 2 - .01), a + i * w, z0, d + .02, .08, top - z0, ahsap, .01))
        for i in range(n):
            z = z0 + .07
            for h in katlar:
                q, e = a + i * w + .05, a + (i + 1) * w - .05
                if R.random() < .3: e -= R.uniform(.15, .6)  # raf sonunda boşluk
                while q < e - .06:
                    t = min(R.uniform(.09, .2), e - q); hh = h * R.uniform(.68, .93); xf = xi + sx * R.uniform(.05, .13); v = len(V)
                    V += [(xf, q, z), (xf, q + t * .95, z), (xf, q + t * .95, z + hh), (xf, q, z + hh), (sx * (x - .06), q + t * .95, z + hh), (sx * (x - .06), q, z + hh)]; F += [(v, v + 1, v + 2, v + 3)[::-sx], (v + 3, v + 2, v + 4, v + 5)[::-sx]]; c = R.randrange(len(ms)); MI += [c, c]; q += t
                z += h + .07
    me = D.meshes.new('kt'); me.from_pydata(V, [], F); me.update(); [me.materials.append(m) for m in ms]; me.polygons.foreach_set('material_index', MI); k = D.objects.new('kt', me); bpy.context.collection.objects.link(k); o.append(k); return o
def deste(x, y, z, n, R, renk=LEA, s=1):  # üst üste kitap yığını
    r = []
    for i in range(n): h = R.uniform(.1, .17) * s; r.append(box(x + R.uniform(-.05, .05), y + R.uniform(-.05, .05), z, R.uniform(.5, .66) * s, R.uniform(.74, .9) * s, h * .96, mat(renk[R.randrange(len(renk))], 'p', .6), .012, (0, 0, R.uniform(-.3, .3)), 1)); z += h
    return r
def masa(ahsap, koyu, pirinc, kumas, a, b):
    """Okuma masası: ortada kürsü, solda tozlu yığının ve sağda kitaplığın yeri. Masa üstü 1.54"""
    WH, KR = mat(0xf4f1ea), mat(0xf3e6c8, 'p', .8)
    st = [box(0, 0, 1.4, 5.6, 1.9, .14, ahsap, .035, seg=3), box(0, 0, 1.545, 5.1, 1.5, .012, kumas, .004), box(0, .1, .22, 5.2, 1.5, .08, koyu, .02), box(0, .93, 1.54, 5.6, .06, .26, ahsap, .02), box(0, .93, 1.8, 5.66, .1, .05, pirinc, .015), box(0, -.955, 1.445, 5.62, .02, .05, pirinc, .006)]
    for s in (-1, 1):
        st += [box(s * 2.05, 0, .1, 1.35, 1.75, 1.3, ahsap, .03), box(s * 2.05, 0, 0, 1.4, 1.8, .12, koyu, .02)] + [box(s * 2.05, -.88, .2 + i * .4, 1.16, .04, .34, koyu, .02) for i in range(3)] + [q for i in range(3) for q in (ball(s * 2.05, -.93, .37 + i * .4, .05, .04, .05, pirinc, 12, 8),)]
    st += [box(0, .5, .1, 2.8, .06, 1.3, koyu, .01)]
    # kürsü
    K = (1.2, 0, 0); n = Vector((0, -math.sin(1.2), math.cos(1.2))); u = Vector((0, math.cos(1.2), math.sin(1.2))); c = Vector((0, -.6, 2.56)); P = lambda q, r: c + u * q + n * r
    def eg(q, r, sx, sy, sz, m, bv=.02, x=0): p = P(q, r); o = box(0, 0, 0, sx, sy, sz, m, bv, K); o.location = (x, p.y, p.z); return o
    st += [eg(0, 0, 1.02, 1.62, .06, ahsap, .03), eg(0, .034, .86, 1.44, .012, kumas, .004), eg(-.9, .13, 1.24, .07, .34, ahsap, .02), eg(-.865, .3, 1.24, .1, .03, pirinc, .008), eg(.83, .0, .5, .1, .07, ahsap, .03)] + [ball(0, P(.86, .05).y, P(.86, .05).z, .06, .04, .06, pirinc, 14, 8)]
    st += [cyl(0, -.42, 1.54, .3, .06, pirinc, .02, 28), cyl(0, -.42, 1.58, .07, .75, ahsap, .02, 18), box(0, -.5, 2.2, .3, .26, .2, ahsap, .03)]
    # bankacı lambası, mürekkep, küre, çan
    L = mat(0xffd48a, 'e', 1, 10); lx, ly = -2.2, .45; st += [cyl(lx, ly, 1.54, .24, .06, pirinc, .02, 28), cyl(lx, ly, 1.6, .03, .85, pirinc, .005, 12), tube([(lx, ly, 2.4), (lx, ly - .1, 2.56), (lx, ly - .25, 2.55)], .025, pirinc, 6), box(lx, ly - .28, 2.28, .66, .3, .24, a, .1, seg=5), box(lx, ly - .28, 2.265, .5, .16, .03, L, .01)]
    st += [lathe(-2.35, -.45, 1.545, [(0, 0), (.13, 0), (.15, .03), (.15, .12), (.07, .17), (.07, .22), (.05, .22), (.05, .1), (0, .1)], mat(0x1a2c5c, 'p', .15), 22), tube([(-2.33, -.45, 1.7), (-2.24, -.42, 2.0), (-2.08, -.38, 2.22)], .014, WH, 4)] + [ball(-2.2 + i * .035, -.41 + i * .01, 1.98 + i * .07, .035, .012, .07, WH, 8, 6) for i in range(5)]
    gx, gy = 2.25, .3; st += [cyl(gx, gy, 1.54, .22, .05, ahsap, .02, 26), cyl(gx, gy, 1.58, .03, .2, pirinc, .005, 12), ball(gx, gy, 2.12, .34, .34, .34, mat(0x2a7fb8, 'p', .3), 26, 16)] + [ball(gx + math.cos(t) * .3, gy + math.sin(t) * .3, 2.12 + h, .1, .1, .09, mat(0x6fae5a, 'p', .5), 10, 8) for t, h in ((3.9, .08), (4.6, -.06), (5.4, .1), (4.3, .2), (5.1, -.16))]
    for i in range(25): pass
    st += [tube([(gx + math.sin(i / 14 * math.pi) * .4, gy, 2.12 - math.cos(i / 14 * math.pi) * .4) for i in range(15)], .018, pirinc, 5, False)]
    st += [cyl(2.3, -.55, 1.545, .13, .025, koyu, .008, 22), ball(2.3, -.55, 1.57, .11, .11, .09, pirinc, 18, 10), cyl(2.3, -.55, 1.65, .02, .05, pirinc, .005, 10), box(-1.62, -.62, 1.552, .5, .36, .012, KR, .002, (0, 0, .12)), box(-1.62, -.62, 1.562, .02, .3, .01, b, 0, (0, 0, .9))]
    return st
