# Dört kütüphane: kutuphane.py buyuk|yali|saray|uzay [prev dosya.png] -> game/v0..v3 (floor, station, room, env)
import sys, os, random; sys.path.insert(0, os.path.dirname(__file__))
from lib import *
import tiles
V = sys.argv[1]; PREV = len(sys.argv) > 2 and sys.argv[2] == 'prev'; Q = float(os.environ.get('Q', 1)); NO = {'buyuk': 0, 'yali': 1, 'saray': 2, 'uzay': 3}[V]; OUT = os.path.join(os.path.dirname(__file__), '..', 'game', f'v{NO}'); os.makedirs(OUT, exist_ok=True)
S = reset(40); W = S.world.node_tree; HW, Y0, Y1, WH = 13, -7, 62, 9.5; L = Y1 - Y0; RN = random.Random(5); pi = math.pi
wy = [-1.5 + i * 6.9 for i in range(9)]; py = [1.95 + i * 6.9 for i in range(9)] + [-5]  # pencere ve ayak hizaları dört mekânda ortak
def sky(stops, k):
    n, l = W.nodes, W.links; g = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB'); l.new(g.outputs['Generated'], s.inputs[0]); m = n.new('ShaderNodeMath'); m.operation = 'MULTIPLY_ADD'; m.inputs[1].default_value = m.inputs[2].default_value = .5; l.new(s.outputs['Z'], m.inputs[0]); l.new(m.outputs[0], r.inputs[0]); e = r.color_ramp.elements; e[0].position, e[0].color = stops[0][0], lin(stops[0][1]); e[1].position, e[1].color = stops[-1][0], lin(stops[-1][1])
    for p, c in stops[1:-1]: x = e.new(p); x.color = lin(c)
    l.new(r.outputs[0], n['Background'].inputs[0]); n['Background'].inputs[1].default_value = k
def nodemat(name, fn, rough=.6, kind='p'):
    m = D.materials.new(name); m.use_nodes = True; m['kind'] = kind; m['col'] = (1, 1, 1); t = m.node_tree; b = t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough; g = t.nodes.new('ShaderNodeNewGeometry'); s = t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Position'], s.inputs[0]); fn(b, s.outputs, lambda k: t.nodes.new(k), t.links.new); return m
def uvw(n, l, u, v, su=1, sv=1, ou=0, ov=0):
    c = n('ShaderNodeCombineXYZ')
    for i, (q, k, o) in enumerate(((u, su, ou), (v, sv, ov))): m = n('ShaderNodeMath'); m.operation = 'MULTIPLY_ADD'; l(q, m.inputs[0]); m.inputs[1].default_value = k; m.inputs[2].default_value = o; l(m.outputs[0], c.inputs[i])
    return c.outputs[0]
def pic(n, l, path, vec): i = n('ShaderNodeTexImage'); i.image = D.images.load(path, check_existing=True); l(vec, i.inputs[0]); return i.outputs[0]
def less(n, l, a, v): m = n('ShaderNodeMath'); m.operation = 'LESS_THAN'; l(a, m.inputs[0]); m.inputs[1].default_value = v; return m.outputs[0]
def mix(n, l, f, a, b, mode='MIX'):
    m = n('ShaderNodeMixRGB'); m.blend_type = mode
    for i, q in ((0, f), (1, a), (2, b)):
        if hasattr(q, 'node'): l(q, m.inputs[i])
        else: m.inputs[i].default_value = q if i == 0 else lin(q)
    return m.outputs[0]
def noise(n, l, vec, sc, det=6): k = n('ShaderNodeTexNoise'); k.inputs['Scale'].default_value = sc; k.inputs['Detail'].default_value = det; l(vec, k.inputs['Vector']); return k.outputs['Fac']
def ramp(n, l, f, *st):
    r = n('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[0].color = st[0][0], lin(st[0][1]); e[1].position, e[1].color = st[-1][0], lin(st[-1][1])
    for p, c in st[1:-1]: x = e.new(p); x.color = lin(c)
    l(f, r.inputs[0]); return r.outputs[0]
def brick(n, l, vec, w, h, m, a, b, c, off=.5):
    k = n('ShaderNodeTexBrick'); k.offset = off; l(vec, k.inputs['Vector']); k.inputs['Scale'].default_value = 1; k.inputs['Brick Width'].default_value = w; k.inputs['Row Height'].default_value = h; k.inputs['Mortar Size'].default_value = m
    for q, v in (('Color1', a), ('Color2', b), ('Mortar', c)): k.inputs[q].default_value = lin(v)
    return k.outputs['Color']
def planks(u, v, a, b, gap, w=.34, ln=4.2, rough=.6):
    def f(bs, p, n, l): c = brick(n, l, uvw(n, l, p[u], p[v]), ln, w, .012, a, b, gap, .37); g = noise(n, l, uvw(n, l, p[u], p[v], .5, 7), 2.2); l(mix(n, l, .45, c, ramp(n, l, g, (.3, 0x777777), (.7, 0xffffff)), 'MULTIPLY'), bs.inputs['Base Color'])
    return nodemat('pl' + u + v + str(a), f, rough)
def hexc(*a): return a
# --- profil: açıklık listeli düz duvar (XZ), dışa kalınlık ---
def holewall(length, height, holes, m, thick=.7):
    c = D.curves.new('w', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = thick / 2
    def sp(p): s = c.splines.new('POLY'); s.points.add(len(p) - 1); s.use_cyclic_u = True; [setattr(s.points[i], 'co', (x, y, 0, 1)) for i, (x, y) in enumerate(p)]
    sp([(0, 0), (length, 0), (length, height), (0, height)]); [sp(h) for h in holes]; o = D.objects.new('w', c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def arch(x, y, w, h, pt=0):  # pt>0 sivri kemer
    k = [(x - w / 2, y), (x + w / 2, y)]; r = w / 2 * (1 + pt); top = y + h - math.sqrt(max(r * r - (r - w / 2) ** 2, 0))
    a1 = math.acos((r - w / 2) / r); k += [(x + w / 2 - r + r * math.cos(a1 * i / 10), top + r * math.sin(a1 * i / 10)) for i in range(11)]; k += [(x - w / 2 + r - r * math.cos(a1 * i / 10), top + r * math.sin(a1 * i / 10)) for i in range(9 if pt else 9, -1, -1)]; return k
def rrect(x, y, w, h, r): return [(x + s * (w / 2 - r) + r * math.cos(a), y + h / 2 + t * (h / 2 - r) + r * math.sin(a)) for s, t, a0 in ((1, 1, 0), (-1, 1, pi / 2), (-1, -1, pi), (1, -1, 1.5 * pi)) for a in [a0 + i * pi / 12 for i in range(7)]]
def circ(x, y, r, n=48): return [(x + r * math.cos(i / n * 2 * pi), y + r * math.sin(i / n * 2 * pi)) for i in range(n)]
def side(o, sx, off=.35): o.matrix_world = Matrix(((0, 0, 1, sx * (HW + off)), (1, 0, 0, Y0), (0, 1, 0, 0), (0, 0, 0, 1))); return o
def back(o): o.matrix_world = Matrix(((1, 0, 0, -HW), (0, 0, 1, Y1), (0, 1, 0, 0), (0, 0, 0, 1))); return o
def strip(prof, m, y0=Y0, y1=Y1, seg=1):  # XZ profilini Y boyunca uzatır
    me = D.meshes.new('s'); v = [(x, y0 + (y1 - y0) * j / seg, z) for j in range(seg + 1) for x, z in prof]; n = len(prof); f = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(seg) for i in range(n - 1)]; me.from_pydata(v, [], f); me.update(); o = D.objects.new('s', me); bpy.context.collection.objects.link(o); me.materials.append(m); me.shade_smooth(); return o
def torus(x, y, z, R, r, m, axis='z', seg=28, mats=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=seg, minor_segments=8); o = bpy.context.object; o.location = (x, y, z); o.rotation_euler = {'z': (0, 0, 0), 'x': (0, pi / 2, 0), 'y': (pi / 2, 0, 0)}[axis]; o.data.materials.append(m); o.data.shade_smooth()
    if mats:
        o.data.materials.append(mats)
        for p in o.data.polygons: a = math.atan2(p.center.y, p.center.x) % (pi / 2); p.material_index = int(a < .5)
    return o
def conveyors(belt, rail, leg, roll):
    r = []
    for x, a, b in ((-10.6, 3, 37), (10.6, 3, 63)): r += [box(x, (a + b) / 2, .8, 1.5, b - a, .1, belt, 0)] + [box(x + s * .8, (a + b) / 2, .74, .1, b - a, .3, rail, .02) for s in (-1, 1)] + [box(x + s * .66, y, 0, .12, .12, .8, leg, 0) for s in (-1, 1) for y in np.arange(a + .5, b, 3.4)] + [cyl(x, a, .85, .13, 1.4, roll, .02, 16, 'x')]
    return r
def light(kind, e, col, loc, rot, size=1, sy=None):
    l = D.lights.new('l', kind); l.energy = e; l.color = col
    if kind == 'AREA':
        l.size = size
        if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    elif kind == 'SUN': l.angle = .02
    else: l.shadow_soft_size = size
    o = D.objects.new('l', l); o.location = loc; o.rotation_euler = rot; bpy.context.collection.objects.link(o); return o
def sun(e, col, v=(-.62, .34, -.52)): light('SUN', e, col, (0, 0, 20), Vector(v).to_track_quat('-Z', 'Y').to_euler())
room, pane = [], []; IRON = mat(0x2f3d42, 'p', .6)

# --- ortak kütüphane parçaları ---
def kol(x, y, r, h, govde, baslik, z=0, n=20):  # yuvarlak sütun
    return [box(x, y, z, r * 2.7, r * 2.7, .28, baslik, .03), lathe(x, y, z + .28, [(r * 1.3, 0), (r * 1.34, .08), (r * 1.05, .2), (r, .3), (r * .97, h * .5), (r * .86, h - .95), (r * .95, h - .9), (r * .95, h - .84), (r * .84, h - .8), (r * 1.0, h - .6), (r * 1.34, h - .42), (0, h - .42)], govde, n), box(x, y, z + h - .16, r * 2.9, r * 2.9, .16, baslik, .02), lathe(x, y, z + h - .58, [(r * .84, 0), (r * 1.12, .12), (r * 1.02, .2), (r * 1.42, .36), (r * 1.42, .42)], baslik, n)]
def korkuluk(sx, x, y0, y1, z, direk, ust, adim=.46, h=.95):
    n = int((y1 - y0) / adim); return [box(sx * x, (y0 + y1) / 2, z + h, .13, y1 - y0, .09, ust, .02), box(sx * x, (y0 + y1) / 2, z + .1, .06, y1 - y0, .05, direk, 0)] + [lathe(sx * x, y0 + (i + .5) * (y1 - y0) / n, z, [(.045, 0), (.02, .12), (.055, .34), (.02, .55), (.02, h)], direk, 6) for i in range(n)]
def merdiven(sx, y, x0, x1, h, m, R=.05):  # raylı raf merdiveni
    r = [tube([(sx * x0, y + s * .27, .06), (sx * x1, y + s * .27, h)], R, m, 5, False) for s in (-1, 1)]; n = int(h / .36)
    return r + [tube([(sx * (x0 + (x1 - x0) * (i + .7) / n), y - .27, h * (i + .7) / n), (sx * (x0 + (x1 - x0) * (i + .7) / n), y + .27, h * (i + .7) / n)], .03, m, 4, False) for i in range(n)]
def doner(x, y, h, basamak, demir, ust, tur=1.35, r=1.25):  # döner merdiven
    n = int(h / .2); o = [cyl(x, y, 0, .09, h + 1, demir, .01, 12), ball(x, y, h + 1.08, .13, .13, .13, ust, 12, 8)]; q = []
    for i in range(n): a = i / n * tur * 2 * pi; z = (i + 1) * h / n; o.append(box(x + math.cos(a) * r / 2, y + math.sin(a) * r / 2, z - .05, r, .34, .05, basamak, .01, (0, 0, a))); o.append(tube([(x + math.cos(a) * r, y + math.sin(a) * r, z), (x + math.cos(a) * r, y + math.sin(a) * r, z + .9)], .016, demir, 3, False)); q.append((x + math.cos(a) * r, y + math.sin(a) * r, z + .92))
    return o + [tube(q, .04, ust, 5)]
def kure(x, y, m, p, z=0, s=1):  # ayaklı dünya küresi
    return [lathe(x, y, z, [(0, 0), (.42 * s, 0), (.4 * s, .07 * s), (.1 * s, .14 * s), (.07 * s, .5 * s), (.12 * s, .56 * s), (0, .58 * s)], m, 22), torus(x, y, z + 1.22 * s, .72 * s, .035 * s, p, 'x', 34), torus(x, y, z + 1.22 * s, .73 * s, .05 * s, m, 'z', 34), ball(x, y, z + 1.22 * s, .63 * s, .63 * s, .63 * s, mat(0x2f7fa8, 'p', .35), 26, 16)] + [ball(x + math.cos(t) * math.cos(h) * .5 * s, y + math.sin(t) * math.cos(h) * .5 * s, z + (1.22 + math.sin(h) * .5) * s, .2 * s, .2 * s, .17 * s, mat(c, 'p', .5), 10, 8) for t, h, c in ((-1.2, .3, 0x7fb064), (-.4, -.2, 0xd8b45a), (.4, .5, 0x7fb064), (1.3, .1, 0xc98a4a), (2.2, .4, 0x7fb064), (3, -.3, 0xd8b45a), (-2.2, -.1, 0x7fb064), (4.1, .55, 0xe8e2c8))]
def bust(x, y, z, m, k):  # mermer büst, kaide üstünde
    return [box(x, y, z, .56, .56, .1, k, .02), box(x, y, z + .1, .44, .44, .95, k, .02), box(x, y, z + 1.05, .56, .56, .08, k, .02), lathe(x, y, z + 1.13, [(0, 0), (.15, 0), (.1, .1), (.07, .16), (.25, .3), (.27, .4), (.16, .5), (.08, .56), (.08, .66), (0, .66)], m, 16), ball(x, y, z + 1.95, .15, .17, .2, m, 16, 12), ball(x, y, z + 2.02, .165, .18, .16, m, 12, 8)]
def avize(x, y, z, R, n, metal, cam, asili, kat=1):  # halka avize, küre ampuller
    o = []
    for k in range(kat):
        r = R * (1 - .45 * k); zz = z + k * .75; m = max(4, n - 3 * k); o += [torus(x, y, zz, r, .05, metal, 'z', 30)] + [q for i in range(m) for a in [i / m * 2 * pi] for q in (ball(x + math.cos(a) * r, y + math.sin(a) * r, zz + .22, .13, .13, .15, cam, 10, 8), cyl(x + math.cos(a) * r, y + math.sin(a) * r, zz, .07, .1, metal, .01, 10))] + [tube([(x + math.cos(i * pi / 2) * r, y + math.sin(i * pi / 2) * r, zz), (x, y, zz + 1.5)], .02, metal, 3, False) for i in range(4)]
    return o + [tube([(x, y, z), (x, y, asili)], .035, metal, 4, False), ball(x, y, z + .75 * kat + .7, .16, .16, .2, metal, 12, 8), ball(x, y, z - .02, .12, .12, .2, metal, 12, 8)]
def camkemer(x, y, z, w, h, eksen, cerceve, renkler, cam_g=3.4, sx=1, bol=(4, 6)):
    """Kemerli vitray: eksen 'x' yan duvar, 'y' dip duvar. Camı pane'e, çıtaları room'a koyar"""
    top = z + h - w / 2; nx, nz = bol; B = lambda u, v, a, b, d, m, b_=0: box(x, y + u, v, d, a, b, m, b_) if eksen == 'x' else box(x + u, y, v, a, d, b, m, b_)
    for i in range(nx):
        for j in range(nz): pane.append(B(-w / 2 + (i + .5) * w / nx, z + j * (top - z) / nz, w / nx, (top - z) / nz, .04, renkler(i, j)))
    N = 14
    for i in range(N):  # yarım daire dilimler
        a0, a1 = i / N * pi, (i + 1) / N * pi
        for k, (r0, r1) in enumerate(((0, .5), (.5, 1))):
            p = [(math.cos(a0) * r0, math.sin(a0) * r0), (math.cos(a0) * r1, math.sin(a0) * r1), (math.cos(a1) * r1, math.sin(a1) * r1), (math.cos(a1) * r0, math.sin(a1) * r0)]; V3 = [((x, y + u * w / 2, top + v * w / 2) if eksen == 'x' else (x + u * w / 2, y, top + v * w / 2)) for u, v in p]; me = D.meshes.new('d'); me.from_pydata(V3, [], [(0, 1, 2, 3), (3, 2, 1, 0)] if False else [(0, 1, 2, 3)]); me.update(); o = D.objects.new('d', me); bpy.context.collection.objects.link(o); me.materials.append(renkler(i // 2, 20 + k)); pane.append(o)
    r = [B(-w / 2 + i * w / nx, z, .07, top - z, .1, cerceve) for i in range(nx + 1)] + [B(0, z + j * (top - z) / nz, w, .06, .1, cerceve) for j in range(nz + 1)]; P = lambda a, q: (x, y + math.cos(a) * q, top + math.sin(a) * q) if eksen == 'x' else (x + math.cos(a) * q, y, top + math.sin(a) * q)
    return r + [tube([P(i / 16 * pi, w / 2 * q) for i in range(17)], .07 if q > .9 else .035, cerceve, 4, False) for q in (1, .5)] + [tube([P(i / 7 * pi, 0), P(i / 7 * pi, w / 2)], .03, cerceve, 3, False) for i in range(1, 7)]
def hali(n, l, p, x0, x1, y0, y1, zemin, renk, kenar, desen):
    """zemin rengine boylamasına halı bindirir"""
    ax = n('ShaderNodeMath'); ax.operation = 'ABSOLUTE'; l(p['X'], ax.inputs[0]); u = ax.outputs[0]
    def and_(a, b): m = n('ShaderNodeMath'); m.operation = 'MULTIPLY'; l(a, m.inputs[0]); l(b, m.inputs[1]); return m.outputs[0]
    def gt(a, v): m = n('ShaderNodeMath'); m.operation = 'GREATER_THAN'; l(a, m.inputs[0]); m.inputs[1].default_value = v; return m.outputs[0]
    ic = and_(less(n, l, u, x1), and_(gt(p['Y'], y0), less(n, l, p['Y'], y1))); c = mix(n, l, less(n, l, u, x1 - .16), kenar, renk); c = mix(n, l, less(n, l, u, x1 - .42), c, kenar); return mix(n, l, ic, zemin, mix(n, l, less(n, l, u, x1 - .5), c, desen))

if V == 'buyuk':
    OAK, DARK, GRN, GOLD, IV, WARM = planks('Z', 'Y', 0x9a5f34, 0x86502b, 0x4a2a16, .5, 5), mat(0x5a3219, 'p', .5), mat(0x1c4a38, 'p', .5), mat(0xd9a441, 'p', .35), mat(0xf0e6d0, 'p', .6), mat(0xffd9a0, 'e', 1, 13); OAKF = mat(0x8a5430, 'p', .55); ARKA = mat(0x2c170c, 'p', .85)
    sky([(0, 0xbfd4e6), (.5, 0xe8eef2), (1, 0x86b6e6)], 1.0); GZ, UZ = 4.7, 9.0  # galeri tabanı, tonoz başlangıcı
    cols = [0xffe9b8, 0xfff3d6, 0xe8b24a, 0x3f8f6a, 0xb23a3a, 0x3f6fb0]; cam_ = lambda i, j: mat(cols[[1, 0, 1, 0][(i + j) % 4] if j < 20 and (i + 2 * j) % 5 else [3, 4, 2, 5][(i + j) % 4]], 'e', 1, 3.6)
    for sx in (-1, 1):
        room.append(box(sx * (HW + .15), (Y0 + Y1) / 2, 0, .3, L, UZ + .4, OAKF, 0))
        room += kitaplik(sx, Y0 + .1, Y1 - .3, .32, [.98, .92, .86, .8], OAKF, ARKA, bos=[(y - .42, y + .42) for y in py], x=13, d=.62, renk=LEA); room.append(box(sx * 12.66, (Y0 + Y1) / 2, 0, .78, L, .34, DARK, .03))
        room += [box(sx * 12.1, (Y0 + Y1) / 2, GZ - .3, 1.9, L, .3, DARK, .03), box(sx * 11.13, (Y0 + Y1) / 2, GZ - .36, .1, L, .34, GOLD, .02), box(sx * 12.1, (Y0 + Y1) / 2, GZ, 1.9, L, .04, mat(0x7a1f2b, 'p', .8), 0)] + korkuluk(sx, 11.22, Y0 + .1, Y1 - .2, GZ, GOLD, DARK)
        for i, y in enumerate(wy):  # üst kat: bir pencere, bir kitaplık
            if i % 2 == 0: room += camkemer(sx * 12.9, y, GZ + .7, 2.6, 3.7, 'x', GOLD, cam_, bol=(4, 5)) + [box(sx * 12.8, y, GZ + .5, .5, 3.1, .16, DARK, .03)] + kitaplik(sx, y - 3.0, y - 1.62, GZ + .1, [1.05, 1.0, .95], OAKF, ARKA, x=13, d=.5) + kitaplik(sx, y + 1.62, y + 3.0, GZ + .1, [1.05, 1.0, .95], OAKF, ARKA, x=13, d=.5)
            else: room += kitaplik(sx, y - 3.0, y + 3.0, GZ + .1, [1.05, 1.0, .95], OAKF, ARKA, x=13, d=.5)
            if i % 2 == 1: room += merdiven(sx, y + (1.2 if sx > 0 else -1.1), 11.75, 12.32, 3.9, GOLD)
        room.append(tube([(sx * 12.3, Y0 + .4, 3.72), (sx * 12.3, Y1 - .4, 3.72)], .035, GOLD, 4, False))
        for y in py + [61.5]: room += [box(sx * 12.62, y, 0, .8, .8, GZ - .3, GRN, .03), box(sx * 12.2, y, .5, .04, .5, GZ - 1.3, GOLD, .01), box(sx * 12.17, y, .56, .03, .38, GZ - 1.42, GRN, .01), box(sx * 12.5, y, GZ - .62, 1.05, 1.0, .3, GOLD, .05)] + kol(sx * 12.35, y, .3, UZ - GZ + .05, IV, GOLD, GZ, 16)
        room += [box(sx * 12.5, (Y0 + Y1) / 2, UZ, 1.0, L, .36, DARK, .04), box(sx * 11.98, (Y0 + Y1) / 2, UZ + .06, .08, L, .14, GOLD, .02)]
    # beşik tonoz: yeşil kasetler, altın çıtalar, tepede camlı yarık
    R = 12.1; vz = lambda a: (math.cos(a) * R, UZ + .3 + math.sin(a) * 5.6); A = [i / 12 * pi for i in range(13)]; room.append(strip([vz(a) for a in A[:6]], GRN)); room.append(strip([vz(a) for a in A[7:]], GRN)); a5 = vz(A[5]); a7 = vz(A[7])
    pane.append(box(0, (Y0 + Y1) / 2, vz(pi / 2)[1] - .02, a5[0] * 2, L, .04, mat(0xeaf3fb, 'e', 1, 2.6), 0)); room += [box(0, Y0 + i * 1.725, vz(pi / 2)[1] - .16, a5[0] * 2, .08, .14, GOLD, 0) for i in range(41)] + [box(x, (Y0 + Y1) / 2, vz(pi / 2)[1] - .16, .08, L, .14, GOLD, 0) for x in (-1.5, 0, 1.5)]
    for a in A[1:-1]:
        x, z = vz(a); room.append(box(x * .992, (Y0 + Y1) / 2, z - .12, .24, L, .16, OAKF, .02, (0, -math.atan2(math.cos(a) * 5.6, -math.sin(a) * R), 0)))
    for y in sorted(py + wy + [61.6]):
        t = .3 if y in wy else .62; room.append(tube([(math.cos(i / 24 * pi) * (R - .1), y, UZ + .3 + math.sin(i / 24 * pi) * 5.45) for i in range(25)], .1 if y in wy else .26, OAKF if y in wy else GOLD, 4, False))
    for a0, a1 in zip(A[:-1], A[1:]):  # kaset gülleri
        if a0 in (A[5], A[6]): continue
        x, z = vz((a0 + a1) / 2); an = -math.atan2(math.cos((a0 + a1) / 2) * 5.6, -math.sin((a0 + a1) / 2) * R)
        for y in [q + s * 1.72 for q in wy for s in (-1, 1)]: o = lathe(x * .985, y, z - .08, [(0, .1), (.2, .07), (.36, .1), (.42, 0)], GOLD, 10); o.rotation_euler = (0, an + pi, 0); room.append(o)
    # dip duvar: dev vitray, saat, iki yanda kitaplar
    room.append(back(holewall(2 * HW, 15.6, [arch(HW, 5.2, 9.2, 9)], OAKF, .7))); room += camkemer(0, Y1 + .1, 5.2, 9.2, 9, 'y', DARK, cam_, bol=(10, 7)); room += [box(0, Y1 - .3, 4.7, 26, 1.2, .34, DARK, .04), box(0, Y1 - .92, 4.66, 26, .08, .4, GOLD, .02)]
    for s in (-1, 1):
        g = kitaplik(1, -6.2, 6.2, 5.1, [1.0, 1.0, .95], OAKF, ARKA, x=0, d=.5); bpy.context.view_layer.update(); M = Matrix.Translation((s * 9.2, Y1 - .36, 0)) @ Matrix.Rotation(pi / 2, 4, 'Z') @ Matrix.Diagonal((1, .56, 1, 1))
        for o in g: o.matrix_world = M @ o.matrix_world
        room += g
    room += [torus(0, Y1 - .5, 14.0, .95, .16, GOLD, 'y', 40), cyl(0, Y1 - .5, 14.0, .92, .1, IV, .01, 36, 'y')] + [box(math.sin(a) * .7, Y1 - .58, 14 + math.cos(a) * .7 - .08, .06, .04, .16, DARK, 0, (0, a, 0)) for a in [i * pi / 6 for i in range(12)]] + [box(.18, Y1 - .6, 14.1, .07, .04, .5, DARK, 0, (0, .8, 0)), box(-.24, Y1 - .6, 14.08, .05, .04, .7, DARK, 0, (0, -.9, 0))]
    for i, y in enumerate(wy): 
        if i % 2 == 1: room += avize(0, y, 9.4, 1.7, 10, GOLD, WARM, 14.9, 2); light('POINT', 420, (1, .78, .5), (0, y, 9.2), (0, 0, 0), .8)
        for sx in (-1, 1): room += [tube([(sx * 11.15, y, GZ - .2), (sx * 10.95, y, GZ - .3), (sx * 10.9, y, GZ - .55)], .025, GOLD, 4), lathe(sx * 10.9, y, GZ - .95, [(0, .4), (.06, .4), (.24, .12), (.26, 0), (.22, .03), (0, .3)], GRN, 14), ball(sx * 10.9, y, GZ - .86, .1, .1, .1, WARM, 10, 8)]; light('POINT', 60, (1, .75, .45), (sx * 10.8, y, GZ - 1.1), (0, 0, 0), .25)
    room += doner(-10.4, 41.5, GZ, OAKF, GOLD, DARK) + kure(-11.2, -3.6, DARK, GOLD, 0, 1.15) + bust(11.35, -3.4, 0, IV, GRN) + bust(-11.3, .6, 0, IV, GRN)
    for x, y in ((11.5, -5.4), (-11.5, -5.6), (-11.4, 47), (-11.6, 54)): room += deste(x, y, 0, 6 + RN.randrange(5), RN)
    def fl(b, p, n, l):
        # balıksırtı parke: iki yönlü ince lamalar, 45° çevrilmiş
        c = n('ShaderNodeCombineXYZ'); a = n('ShaderNodeMath'); a.operation = 'ADD'; l(p['X'], a.inputs[0]); l(p['Y'], a.inputs[1]); s = n('ShaderNodeMath'); s.operation = 'SUBTRACT'; l(p['X'], s.inputs[0]); l(p['Y'], s.inputs[1]); v = uvw(n, l, a.outputs[0], s.outputs[0], .7, .7); v2 = uvw(n, l, s.outputs[0], a.outputs[0], .7, .7)
        k1 = brick(n, l, v, .9, .225, .008, 0xb4763f, 0x95592c, 0x4a2a14); k2 = brick(n, l, v2, .9, .225, .008, 0xc08349, 0xa06535, 0x4a2a14); fx = n('ShaderNodeMath'); fx.operation = 'PINGPONG'; l(p['X'], fx.inputs[0]); fx.inputs[1].default_value = .64; w = mix(n, l, less(n, l, fx.outputs[0], .32), k1, k2)
        ck = n('ShaderNodeTexChecker'); ck.inputs['Scale'].default_value = 1; ck.inputs['Color1'].default_value = lin(0xf0e6d2); ck.inputs['Color2'].default_value = lin(0x1f5a44); l(uvw(n, l, p['X'], p['Y']), ck.inputs['Vector']); ax = n('ShaderNodeMath'); ax.operation = 'ABSOLUTE'; l(p['X'], ax.inputs[0]); w = mix(n, l, less(n, l, ax.outputs[0], 9.4), ck.outputs[0], mix(n, l, less(n, l, ax.outputs[0], 9.2), 0xd9a441, w))
        ds = n('ShaderNodeTexChecker'); ds.inputs['Scale'].default_value = 1; ds.inputs['Color1'].default_value = lin(0x8a2432); ds.inputs['Color2'].default_value = lin(0x75202c); l(uvw(n, l, a.outputs[0], s.outputs[0], 1.4, 1.4), ds.inputs['Vector']); l(hali(n, l, p, 0, 2.9, -7, 40, w, 0x1c4a38, 0xd9a441, ds.outputs[0]), b.inputs['Base Color'])
    FLOOR = nodemat('fl', fl, .4); room += conveyors(mat(0x1f2a25, 'p', .8), GOLD, DARK, GOLD); st = masa(planks('X', 'Y', 0xa86a3a, 0x8c5229, 0x4a2a14, .3, 3, .35), DARK, mat(0xd9a441, 'm', .28), mat(0x1c5a43, 'p', .8), mat(0x1f7a55, 'p', .25), RED if 0 else mat(0xa82c3a, 'p', .5))
    sun(11, (1, .86, .66), (-.5, .3, -.72)); light('AREA', 330, (1, .93, .82), (-4, -6, 8), (.9, 0, -.5), 5); light('AREA', 900, (.9, .95, 1), (0, 27, 14.4), (0, 0, 0), 5, 64); [light('AREA', 150, (1, .92, .78), (s * 12.6, y, 7), (0, s * pi / 2, 0), 2.6, 3) for y in wy[::2] for s in (-1, 1)]; light('AREA', 500, (1, .9, .75), (0, 60.8, 9.5), (-pi / 2, 0, 0), 8, 8)

if V == 'yali':
    sky([(0, 0x2f7f9c), (.47, 0x6fb7cc), (.5, 0xf2f6f2), (.62, 0xbfe2f5), (1, 0x4f9fe0)], 1.5); WHT, TQ, ROSE, GOLD, WARM = mat(0xf6f3ea, 'p', .5), mat(0x5fb8b4, 'p', .5), mat(0xc9566a, 'p', .7), mat(0xe0b25a, 'p', .35), mat(0xffe2b0, 'e', 1, 9); PALE, ARKA, PINK = mat(0xe9dcc4, 'p', .6), mat(0x8fc9c4, 'p', .8), mat(0xf3c9c4, 'p', .6); CH = 9.1
    # yan duvarlar: bir göz denize açılan cumba, bir göz tavana kadar beyaz kitaplık
    for sx in (-1, 1):
        room.append(side(holewall(L, CH, [q for i, y in enumerate(wy) if i % 2 == 0 for q in (rrect(y - Y0 - 1.95, 1.35, 1.7, 5.9, .12), arch(y - Y0, 1.35, 1.9, 6.6), rrect(y - Y0 + 1.95, 1.35, 1.7, 5.9, .12))], PINK, .4), sx, .2))
        for i, y in enumerate(wy):
            if i % 2 == 0:
                room += [box(sx * (HW + .2), y + a, 1.35, .09, .08, 5.9, WHT, 0) for a in (-1.95, 0, 1.95)] + [box(sx * (HW + .2), y, z, .09, 5.6, .08, WHT, 0) for z in (3.0, 4.7, 6.3)] + [box(sx * (HW - .02), y + a, 1.2, .16, .2, 6.6, WHT, .03) for a in (-2.95, -1.02, 1.02, 2.95)]
                room += [box(sx * 12.55, y, 0, 1.0, 6.0, .62, WHT, .03), box(sx * 12.5, y, .62, .95, 5.9, .2, ROSE, .08)] + [box(sx * 12.72, y + a, .86, .26, .8, .62, m, .12, (0, sx * .25, .0), 4) for a, m in ((-2.4, TQ), (-1.45, WHT), (1.5, WHT), (2.4, TQ))] + [box(sx * (HW - .1), y, 7.95, .3, 6.1, .28, WHT, .05), box(sx * (HW - .14), y, 7.9, .3, 6.1, .07, GOLD, .01)]
                for s in (-1, 1): room.append(strip([(sx * (HW - .22 + .07 * math.sin(k * 1.9)), 0) for k in range(9)], ROSE)) if 0 else None
                for s in (-1, 1):  # bağlanmış perdeler
                    me = D.meshes.new('pd'); vs, fs = [], []; NK, NZ = 14, 10
                    for a in range(NZ + 1):
                        z = 7.9 - a / NZ * 6.6; w = 1.05 - .72 * math.sin(min(1, a / NZ * 1.45) * pi / 2) ** 2 + (.35 * max(0, a / NZ - .7) / .3)
                        for k in range(NK + 1): vs.append((sx * (HW - .32 + .06 * math.sin(k * 2.0)), y + s * (3.02 - w * k / NK), z))
                    for a in range(NZ):
                        for k in range(NK): q = a * (NK + 1) + k; fs.append((q, q + 1, q + NK + 2, q + NK + 1)[::sx * s])
                    me.from_pydata(vs, [], fs); me.materials.append(ROSE); me.shade_smooth(); o = D.objects.new('pd', me); bpy.context.collection.objects.link(o); room += [o, tube([(sx * (HW - .24), y + s * 3.05, 3.0), (sx * (HW - .46), y + s * 2.8, 2.9), (sx * (HW - .24), y + s * 2.55, 3.0)], .05, GOLD, 4)]
            else:
                room += kitaplik(sx, y - 2.95, y + 2.95, .5, [1.02, .98, .92, .88, .84, .8], WHT, ARKA, x=13, d=.6, adim=1.95) + [box(sx * 12.68, y, 0, .7, 5.95, .5, WHT, .02), box(sx * 12.66, y, 6.66, .78, 6.05, .2, WHT, .04), box(sx * 12.3, y, 6.8, .05, 5.9, .08, GOLD, .01)] + merdiven(sx, y + sx * 1.6, 11.8, 12.36, 4.9, TQ) + [tube([(sx * 12.34, y - 2.9, 4.7), (sx * 12.34, y + 2.9, 4.7)], .03, GOLD, 4, False), box(sx * 12.75, y, 6.95, .12, 2.1, 1.35, GOLD, .03), box(sx * 12.7, y, 7.05, .08, 1.9, 1.15, mat([0x3f86a8, 0x5f9a78, 0xd98a72, 0x3f86a8][i // 2], 'p', .6), 0), box(sx * 12.65, y, 7.05, .02, 1.9, .45, mat([0xe8d9a8, 0x2f6b4a, 0x8a3a3a, 0xf0e2c0][i // 2], 'p', .6), 0), ball(sx * 12.65, y + .45, 7.85, .02, .16, .16, mat(0xfff0c0), 12, 8)]
        for y in py + [61.4]: room += [box(sx * 12.72, y, 0, .6, .7, CH, WHT, .03), box(sx * 12.38, y, .7, .06, .4, 6.2, TQ, .02), box(sx * 12.6, y, 7.5, .85, .95, .2, GOLD, .04), box(sx * 12.7, y, 0, .7, .85, .5, PALE, .03)]
        room += [box(sx * 12.7, (Y0 + Y1) / 2, CH - .5, .6, L, .5, WHT, .08), box(sx * 12.3, (Y0 + Y1) / 2, CH - .22, .5, L, .22, WHT, .05), box(sx * 12.42, (Y0 + Y1) / 2, CH - .5, .06, L, .08, GOLD, .01)]
    # tavan: turkuaz zeminli ahşap göbekler ve ortada camlı fener
    va = tiles.tavan(); CEIL = nodemat('cl', lambda b, p, n, l: l(pic(n, l, va, uvw(n, l, p['X'], p['Y'], 1 / 6.9, 1 / 6.9, .5, 1.5 / 6.9 + .5)), b.inputs['Base Color']), .6)
    for sx in (-1, 1): room += [box(sx * 8.3, (Y0 + Y1) / 2, CH, 9.8, L, .15, CEIL, 0), box(sx * 3.45, (Y0 + Y1) / 2, CH - .12, .3, L, .5, WHT, .04), box(sx * 3.28, (Y0 + Y1) / 2, CH - .02, .05, L, .12, GOLD, .01), box(sx * 3.45, (Y0 + Y1) / 2, CH + 2.1, .3, L, .25, WHT, .03), strip([(sx * 3.45, CH + 2.3), (0, CH + 4.2)][::-sx], nodemat('fn' + str(sx), lambda b, p, n, l: l(brick(n, l, uvw(n, l, p['X'], p['Y']), .5, 6.9, .03, 0xf6f3ea, 0xeee8da, 0xc9bfa6, 0), b.inputs['Base Color']), .6))]
    cols = [0xbfe8f0, 0xf7e3a8, 0xf2a7a0, 0xa9dcb8]; TI = [mat(c, 'e', 1, 3.2) for c in cols]
    for k in range(40):
        y = Y0 + .86 + k * 1.725
        for sx in (-1, 1): pane.append(box(sx * 3.5, y, CH + .3, .04, 1.6, 1.8, TI[[0, 1, 0, 2, 0, 3][k % 6]], 0)); room += [box(sx * 3.45, y + .86, CH + .3, .16, .13, 1.85, WHT, 0), box(sx * 3.45, y, CH + 1.2, .1, 1.7, .06, WHT, 0)]
    for y in py: room += [box(sx * 8.1, y, CH - .2, 9.0, .34, .28, WHT, .04) for sx in (-1, 1)]
    # dip duvar: üçlü cam cephe, üstte üçgen alınlık ve yelken camı
    room.append(back(holewall(2 * HW, 13.6, [arch(HW, .9, 8.4, 8.6)] + [arch(HW + s * 8.6, .9, 5.4, 7.2) for s in (-1, 1)], PINK, .4))); room += [torus(0, Y1 - .05, 5.3, 4.25, .16, WHT, 'y', 48)] + [box(k * 1.4, Y1, .9, .1, .12, 8.4 if abs(k) < 2 else 7.2, WHT, 0) for k in range(-2, 3)] + [box(0, Y1, z, 8.3, .12, .1, WHT, 0) for z in (2.8, 5.3)] + [box(s * 8.6 + k * 1.35, Y1, .9, .1, .12, 7.1 if k == 0 else 6.4, WHT, 0) for s in (-1, 1) for k in (-1, 0, 1)] + [box(s * 8.6, Y1, z, 5.4, .12, .1, WHT, 0) for s in (-1, 1) for z in (2.8, 5.3)] + [box(s * 5.1, Y1 - .25, 0, .8, .5, 9.6, WHT, .04) for s in (-1, 1)] + [box(0, Y1 - .25, 9.65, 26, .5, .3, WHT, .05), box(0, Y1 - .52, 9.6, 26, .06, .1, GOLD, .01)]
    for i, y in enumerate(wy):
        if i % 2 == 0 and i: room += avize(0, y, 8.7, 1.5, 9, GOLD, WARM, CH + 3.6, 2) + [q for k in range(14) for a in [k / 14 * 2 * pi] for q in (ball(math.cos(a) * 1.5, y + math.sin(a) * 1.5, 8.5, .05, .05, .12, mat(0xe8f6fa, 'p', .1), 6, 5),)]; light('POINT', 160, (1, .9, .72), (0, y, 8.4), (0, 0, 0), .8)
    # sandıkta çiçekler, yer küresi, model yelkenli
    for x, y in ((-11.5, -3.9), (11.5, -.2), (-11.7, 40.5), (-11.7, 53)): room += [lathe(x, y, 0, [(0, 0), (.36, 0), (.5, .3), (.46, .62), (.52, .68), (.4, .68), (0, .6)], [TQ, ROSE][x > 0], 20)] + [ball(x + math.cos(a) * r, y + math.sin(a) * r, z, .24, .24, .2, m, 8, 6) for a, r, z, m in [(RN.random() * 6.3, RN.uniform(.1, .42), RN.uniform(.8, 1.7), RN.choice([mat(0x4f8f56, 'p', .7), mat(0x67a765, 'p', .7), mat(0x4f8f56, 'p', .7), ROSE, mat(0xf2a7b8, 'p', .7)])) for _ in range(34)]]
    room += kure(11.4, -3.7, WHT, GOLD, 0, 1.1) + [q for x, y in ((-11.6, -5.8), (11.6, -5.6), (-11.7, 46)) for q in deste(x, y, 0, 6 + RN.randrange(4), RN)]
    def fl(b, p, n, l):
        v = uvw(n, l, p['Y'], p['X']); w = brick(n, l, v, 4.6, .36, .01, 0xd9b98c, 0xcaa676, 0x86683f, .37); w = mix(n, l, .4, w, ramp(n, l, noise(n, l, uvw(n, l, p['Y'], p['X'], .5, 7), 2), (.25, 0x909090), (.7, 0xffffff)), 'MULTIPLY'); ds = pic(n, l, tiles.kilim(), uvw(n, l, p['X'], p['Y'], 1 / 5.6, 1 / 5.6, .5, 0)); l(hali(n, l, p, 0, 2.8, -7, 40, w, 0xf3ead6, 0x2f8f94, ds), b.inputs['Base Color'])
    FLOOR = nodemat('fl', fl, .45); room += conveyors(mat(0x2a4a4e, 'p', .8), WHT, TQ, GOLD); st = masa(mat(0xf3eee0, 'p', .4), TQ, mat(0xe0b25a, 'm', .25), mat(0xc05468, 'p', .8), ROSE, RED if 0 else mat(0xdc4130, 'p', .45))
    sun(15, (1, .92, .78)); [light('AREA', 420, (.8, .92, 1), (s * (HW + .1), y, 4.6), (0, s * pi / 2, 0), 6, 5) for y in wy[::2] for s in (-1, 1)]; light('AREA', 330, (1, .96, .9), (-4, -6, 8), (.9, 0, -.5), 5); light('AREA', 420, (.95, .97, 1), (0, 27, CH + 2), (0, 0, 0), 5, 60)

if V == 'saray':
    sky([(0, 0x3a2a3a), (.5, 0xd98a5a), (.6, 0x8a5a78), (1, 0x2a2f5a)], .3); IV, GOLD, RED, BLU, CEV, SED = mat(0xeadfc8, 'p', .6), mat(0xe0ac4a, 'p', .3), mat(0x9c2a2a, 'p', .55), mat(0x1c3a78, 'p', .45), mat(0x5a2c16, 'p', .45), mat(0xe9e4da, 'p', .25); ARKA = mat(0x2a120a, 'p', .85); WARM = mat(0xffc169, 'e', 1, 16); iz, va, us = tiles.iznik(), tiles.kubbe(), tiles.usak(); SP = 7.6
    def wl(ax):
        def f(b, p, n, l): tt = pic(n, l, iz, uvw(n, l, p[ax], p['Z'], .62, .62)); l(mix(n, l, less(n, l, p['Z'], 9.2), 0xe8d8b8, tt), b.inputs['Base Color'])
        return nodemat('w' + ax, f, .4)
    WX, WY = wl('Y'), wl('X'); cols = [0xd8362c, 0xf2b52c, 0x1fa0b8, 0x2f5fd0, 0x2f9f58, 0xf07a2a]; cam_ = lambda i, j: mat(0xffe2a8 if (i * 3 + j) % 3 else cols[(i * 2 + j) % 6], 'e', 1, 3.4)
    for sx in (-1, 1):
        room.append(box(sx * (HW + .25), (Y0 + Y1) / 2, 0, .3, L, 13, WX, 0))
        for i, y in enumerate(wy):
            # sivri kemerli niş: ceviz kitaplık, üstünde küçük vitray
            k = arch(0, 0, 5.4, 7.3, .35); me = holewall(5.9, 7.5, [[(u + 2.95, max(.02, w)) for u, w in k]], CEV, .5); me.matrix_world = Matrix(((0, 0, 1, sx * 12.72), (1, 0, 0, y - 2.95), (0, 1, 0, 0), (0, 0, 0, 1))); room += [me, tube([(sx * 12.44, y + u, w) for u, w in arch(0, .05, 5.5, 7.3, .35)[1:]], .07, GOLD, 5, False)]
            room += kitaplik(sx, y - 2.7, y + 2.7, .3, [1.0, .95, .9, .84], CEV, ARKA, x=13.08, d=.46, adim=1.8) + [box(sx * 12.8, y, 0, .8, 5.5, .32, CEV, .03), box(sx * 12.62, y, 4.38, .56, 5.4, .14, SED, .03)] + [box(sx * 12.395, y + a * .56, .1, .02, .24, .12, SED, 0, (0, 0, 0)) for a in range(-4, 5)]
            room += camkemer(sx * 13.02, y, 4.75, 2.1, 2.1, 'x', GOLD, cam_, bol=(4, 2)) + [q for s in (-1, 1) for q in (lathe(sx * 12.8, y + s * 1.75, 4.52, [(0, 0), (.16, 0), (.26, .2), (.2, .45), (.09, .62), (.12, .75), (0, .75)], [BLU, IV][(i + (s > 0)) % 2], 14),)]
        for y in py + [61.5]: room += kol(sx * 11.98, y, .36, SP, mat(0xf1ece2, 'p', .25) if y % 2 < 3 else IV, GOLD, 0, 20) + [box(sx * 12.6, y, 0, .7, .95, SP, IV, .03), box(sx * 12.24, y, .9, .03, .6, 5.6, BLU, .01)]
        room += [box(sx * 12.35, (Y0 + Y1) / 2, SP, 1.4, L, .32, IV, .05), box(sx * 11.68, (Y0 + Y1) / 2, SP + .05, .08, L, .2, GOLD, .02)]
    # iki göz genişliğinde sığ kubbeler; kubbeler arasında kırmızı beyaz kemer
    P = 2 * 6.9; yk = [y + 3.45 for y in py[:-1:2]]; NK = 32; HZ = SP + .3
    KM = nodemat('kb', lambda b, p, n, l: l(pic(n, l, va, uvw(n, l, p['X'], p['Y'], 1 / P, 1 / P, .5, .5 + 3.1 / P)), b.inputs['Base Color']), .6)
    cy = [-5 + 6.95 * 0 + 1.9 + P * k for k in range(5)]  # kubbe merkezleri: -3.1, 10.7, 24.5, 38.3, 52.1
    for c in cy:
        me = D.meshes.new('kb'); vs, fs = [], []; NG = 24  # yelken tonoz: kenarları kemer, ortası kubbe
        for a in range(NG + 1):
            for k in range(NG + 1): u, w = k / NG * 2 - 1, a / NG * 2 - 1; vs.append((u * 13.05, c + w * P / 2, HZ + 5 * math.sqrt(max(0, 2 - u * u - w * w))))
        for a in range(NG):
            for k in range(NG): q = a * (NG + 1) + k; fs.append((q, q + NG + 1, q + NG + 2, q + 1))
        me.from_pydata(vs, [], fs); me.materials.append(KM); me.shade_smooth(); o = D.objects.new('kb', me); bpy.context.collection.objects.link(o); room.append(o)
        room += [tube([(math.cos(k / 48 * 2 * pi) * 6.75, c + math.sin(k / 48 * 2 * pi) * 6.75, HZ + 5 * math.sqrt(2 - (math.cos(k / 48 * 2 * pi) * 6.75 / 13.05) ** 2 - (math.sin(k / 48 * 2 * pi) * 6.75 / 6.9) ** 2) - .05) for k in range(49)], .09, GOLD, 4, False)]
        for sx in (-1, 1):
            for d_, w_, h_ in ((-3.1, 1.7, 2.4), (0, 2.2, 3.7), (3.1, 1.7, 2.4)): room += camkemer(sx * 13.04, c + d_, HZ + .35, w_, h_, 'x', GOLD, cam_, bol=(3, 4))
        room += avize(0, c, 8.3, 2.2, 12, GOLD, WARM, 14.6, 2) if c > 0 else []; light('POINT', 900, (1, .8, .55), (0, c, 8.4), (0, 0, 0), .9)
    for c in [cy[0] - P / 2] + [q + P / 2 for q in cy]:
        for i in range(26):
            a0, a1 = i / 26 * pi, (i + 1) / 26 * pi; x0, z0, x1, z1 = math.cos(a0) * 12.9, math.sin(a0) * 5.0, math.cos(a1) * 12.9, math.sin(a1) * 5.0; d = math.hypot(x1 - x0, z1 - z0); room.append(box((x0 + x1) / 2, c, HZ + (z0 + z1) / 2 - .32, d + .06, 1.1, .64, [RED, IV][i % 2], 0, (0, -math.atan2(z1 - z0, x1 - x0), 0)))
    room.append(back(holewall(2 * HW, 15.4, [arch(HW + s * 6.9, 3.4, 4.6, 6.6, .4) for s in (-1, 1)] + [circ(HW, 9.6, 1.9, 32)], WY, .7)))
    for s in (-1, 1): pane += [box(s * 6.9 - 2.02 + a * .58, Y1 + .4, 3.4 + b * .55, .56, .04, .53, cam_(a, b), 0) for a in range(8) for b in range(12)]; room += [box(s * 6.9 - 2.3 + a * .58, Y1 + .34, 3.4, .06, .08, 6.6, GOLD, 0) for a in range(9)] + [box(s * 6.9, Y1 + .34, 3.4 + b * .55, 4.6, .08, .05, GOLD, 0) for b in range(12)] + [tube([(u - HW, Y1 - .05, w) for u, w in arch(HW + s * 6.9, 3.3, 4.9, 6.9, .4)[1:]], .12, GOLD, 5, False)]
    pane.append(cyl(0, Y1 + .3, 9.6, 1.95, .05, mat(0xffc65a, 'e', 1, 3.4), 0, 32, 'y')); room += [torus(0, Y1 - .05, 9.6, 2.0, .14, GOLD, 'y', 36)] + [tube([(0, Y1 - .02, 9.6), (1.9 * math.cos(k * pi / 6), Y1 - .02, 9.6 + 1.9 * math.sin(k * pi / 6))], .05, GOLD, 4, False) for k in range(12)]
    for x, y in ((-11.2, -4.2), (11.2, -4.4)): room += [lathe(x, y, 0, [(0, 0), (.5, 0), (.44, .1), (.14, .2), (.1, .9), (.36, 1.1), (.46, 1.24), (.3, 1.26), (0, 1.2)], GOLD, 20), ball(x, y, 1.62, .4, .4, .4, BLU, 20, 14), torus(x, y, 1.62, .42, .03, GOLD), torus(x, y, 1.62, .42, .03, GOLD, 'x')]
    for x, y in ((-11.3, 40.4), (-11.4, 47), (-11.5, 54), (11.5, -5.9), (-11.5, -5.9)): room += deste(x, y, 0, 6 + RN.randrange(5), RN)
    def fl(b, p, n, l):
        v = uvw(n, l, p['X'], p['Y']); m = mix(n, l, .6, brick(n, l, v, 1.6, 1.6, .012, 0xe9dfca, 0xddd0b4, 0xa98a55, 0), ramp(n, l, noise(n, l, v, .9, 9), (.3, 0xb0a48e), (.7, 0xffffff)), 'MULTIPLY'); l(hali(n, l, p, 0, 7.4, -7, 60, m, 0x1c3468, 0xdeac54, pic(n, l, us, uvw(n, l, p['X'], p['Y'], 1 / 6.9, 1 / 6.9, .5, 0))), b.inputs['Base Color'])
    FLOOR = nodemat('fl', fl, .4); room += conveyors(mat(0x4a1c24, 'p', .8), GOLD, CEV, GOLD); st = masa(planks('X', 'Y', 0x7a3d1e, 0x642f16, 0x32150a, .3, 3, .35), CEV, mat(0xe6b04a, 'm', .25), mat(0x8a2430, 'p', .8), BLU, mat(0xc8362c, 'p', .45)); st += [box(a * .5, -.962, 1.43, .18, .02, .08, SED, 0) for a in range(-5, 6)]
    sun(6, (1, .66, .4)); light('AREA', 300, (1, .82, .6), (-4, -6, 7), (.9, 0, -.5), 5); [light('AREA', 60, (1, .72, .45), (s * 12.2, y, 5.6), (0, s * pi / 2, 0), 2.6, 3) for y in wy for s in (-1, 1)]; light('AREA', 420, (1, .74, .5), (0, 40, 11), (0, 0, 0), 14); [light('AREA', 240, (1, .9, .75), (0, c, 9.2), (pi, 0, 0), 8) for c in cy]

if V == 'uzay':
    sky([(0, 0x0a1430), (.5, 0x101830), (1, 0x05060f)], .3); WH_, GR, VIO, DK, GOLD = mat(0xeceaf4, 'p', .35), mat(0xa9a6bf, 'p', .45), mat(0x6a4fd0, 'p', .4), mat(0x2a2748, 'p', .5), mat(0xe6b45a, 'p', .3); CY, LW, MG, AMB = mat(0x7fe8ff, 'e', 1, 8), mat(0xf4f0ff, 'e', 1, 10), mat(0xb98aff, 'e', 1, 7), mat(0xffc070, 'e', 1, 8); LR = LEA + (0xe8ecef, 0x49a6e0, 0x8a5fe0, 0xe6b45a, 0xe86a9a); dk = tiles.panel(True); CZ, CR = 4.4, 12.9  # boru kesit: merkez yüksekliği, yarıçap
    PV = nodemat('pv', lambda b, p, n, l: l(mix(n, l, .8, 0xeceaf4, brick(n, l, uvw(n, l, p['Y'], p['Z']), 3.45, 1.6, .03, 0xffffff, 0xdcd9ea, 0x6a6690, .5), 'MULTIPLY'), b.inputs['Base Color']), .4)
    def egik(objs, sx, x, z, a):  # düz kitaplığı (x=0 duvarı, z=0 taban) borunun eğimine yatırır
        bpy.context.view_layer.update(); M = Matrix.Translation((sx * x, 0, z)) @ Matrix.Rotation(-sx * a, 4, 'Y')
        for o in objs: o.matrix_world = M @ o.matrix_world
        return objs
    for sx in (-1, 1):
        room += [box(sx * 13.1, (Y0 + Y1) / 2, 0, .2, L, 3.0, PV, 0), box(sx * 12.95, (Y0 + Y1) / 2, 0, .75, L, .3, DK, .03)]
        for i, y in enumerate(wy):
            room += kitaplik(sx, y - 2.9, y + 2.9, .3, [1.0, .92], WH_, DK, x=13, d=.56, renk=LR, adim=1.95) + [box(sx * 12.4, y, 2.42, .03, 5.7, .05, AMB, 0)]
            # göz hizasında uzaya bakan şerit pencere; üstünde kitaplar tavana doğru kıvrılır
            room += [box(sx * 13.0, y + s * 2.88, 2.45, .3, .3, 3.1, WH_, .08) for s in (-1, 1)] + [box(sx * 13.0, y, 2.45, .3, .07, 3.0, GR, 0)]
            z0, x0 = 5.5, 13.05; a1 = .42; room += egik(kitaplik(sx, y - 2.9, y + 2.9, 0, [.98, .94], WH_, DK, x=0, d=.5, renk=LR, adim=1.95), sx, x0, z0, a1); h1 = 2.14; x1, z1 = x0 - math.sin(a1) * h1, z0 + math.cos(a1) * h1
            a2 = .86; room += egik(kitaplik(sx, y - 2.9, y + 2.9, 0, [.98, .94], WH_, DK, x=0, d=.5, renk=LR, adim=1.95), sx, x1, z1, a2); x2, z2 = x1 - math.sin(a2) * h1, z1 + math.cos(a2) * h1
            a3 = 1.16; room += egik(kitaplik(sx, y - 2.9, y + 2.9, 0, [.96], WH_, DK, x=0, d=.46, renk=LR, adim=1.95), sx, x2, z2, a3); x3, z3 = x2 - math.sin(a3) * 1.1, z2 + math.cos(a3) * 1.1
        room += [strip([(sx * (x0 + .1), z0 - .1), (sx * (x1 + .1), z1 + .1), (sx * (x2 + .1), z2 + .1), (sx * (x3 + .05), z3 + .1), (sx * 5.2, z3 + .5)][::sx], PV), box(sx * 13.0, (Y0 + Y1) / 2, 5.32, .5, L, .22, WH_, .06), box(sx * 12.76, (Y0 + Y1) / 2, 5.36, .04, L, .1, MG, 0), box(sx * 5.3, (Y0 + Y1) / 2, z3 + .1, .6, L, .45, WH_, .08), box(sx * 5.0, (Y0 + Y1) / 2, z3 + .2, .05, L, .12, CY, 0), box(sx * 9.35, 28, 0, .1, 68, .03, MG, 0)]
        for y in py + [61.6]:  # yuvarlak kaburgalar
            pr = [(12.75, 0), (12.75, 2.6), (12.75, 5.4), (x1 - .35, z1 - .1), (x2 - .3, z2 - .3), (x3 - .1, z3 - .42), (4.9, z3 + .05)]
            for (xa, za), (xb, zb) in zip(pr[:-1], pr[1:]): d = math.hypot(xb - xa, zb - za); o = box(sx * (xa + xb) / 2, y, 0, .5, .95, d + .1, WH_, .1, (0, sx * -math.atan2(xa - xb, zb - za), 0)); o.location.z = (za + zb) / 2; room.append(o); q = box(sx * ((xa + xb) / 2), y, 0, .54, .12, d, GOLD, 0, (0, sx * -math.atan2(xa - xb, zb - za), 0)); q.location.z = (za + zb) / 2; room.append(q)
    room += [box(0, y, z3 + .05, 10.2, .7, .4, WH_, .06) for y in py] + [box(0, y, z3 + .12, 10.2, .14, .2, GR, 0) for y in wy] + [box(0, (Y0 + Y1) / 2, z3 + .12, .16, L, .2, GR, 0)] + [box(s * 3, y, z3 - .06, .3, .3, .12, LW, .04) for y in py for s in (-1, 1)]
    ZT = z3; room.append(back(holewall(2 * HW + .4, 13.6, [circ(HW, 6.6, 5.4)], PV, .7))); room += [torus(0, Y1 - .1, 6.6, 5.6, .34, WH_, 'y', 56), torus(0, Y1 - .45, 6.6, 5.75, .08, MG, 'y', 56), torus(0, Y1 - .3, 6.6, 6.4, .06, AMB, 'y', 56)] + [tube([(0, Y1, 6.6), (5.4 * math.cos(k * pi / 3 + pi / 6), Y1, 6.6 + 5.4 * math.sin(k * pi / 3 + pi / 6))], .09, GR, 4, False) for k in range(6)] + [torus(0, Y1, 6.6, 1.7, .1, GR, 'y', 36)]
    for i, y in enumerate(wy):  # gezegen lambaları
        for s in (-1, 1):
            m = [mat(0xffc070, 'e', 1, 5), mat(0x9ad0ff, 'e', 1, 5), mat(0xd9a0ff, 'e', 1, 5)][(i + (s > 0)) % 3]; X = s * 6.9; room += [tube([(X, y, ZT + .2), (X, y, 8.3)], .025, GR, 4, False), ball(X, y, 7.9, .4, .4, .4, m, 18, 12)] + ([torus(X, y, 7.9, .68, .05, GOLD, 'z', 26)] if (i + (s > 0)) % 2 else [])
    for x, y, c in ((-11.4, -4, VIO), (11.4, -.4, WH_), (-11.5, 40.4, WH_), (-11.5, 47, VIO)): room += [cyl(x, y, 0, .75, .9, c, .1, 26), torus(x, y, .45, .76, .05, CY), cyl(x, y, .9, .6, .08, DK, .02, 26)] + deste(x, y, .98, 3 + RN.randrange(3), RN, LR)
    room += kure(11.3, -3.8, WH_, GOLD, 0, 1.1)
    def fl(b, p, n, l):
        ax = n('ShaderNodeMath'); ax.operation = 'ABSOLUTE'; l(p['X'], ax.inputs[0]); v = uvw(n, l, p['X'], p['Y']); h = brick(n, l, v, 1.725, 1.725, .02, 0xd9d6ea, 0xcac6e0, 0x7a769c, .5); c = pic(n, l, dk, uvw(n, l, p['X'], p['Y'], 1 / 8, 1 / 8)); w = mix(n, l, less(n, l, ax.outputs[0], 9.2), c, h); st_ = n('ShaderNodeTexVoronoi'); st_.inputs['Scale'].default_value = 2.6; l(v, st_.inputs['Vector']); ds = mix(n, l, less(n, l, st_.outputs['Distance'], .07), 0x2c2460, 0xffe6a8); l(hali(n, l, p, 0, 2.9, -7, 40, w, 0x6a4fd0, 0xe6b45a, ds), b.inputs['Base Color'])
    FLOOR = nodemat('fl', fl, .3); room += conveyors(mat(0x1c1a34, 'p', .7), VIO, GR, GR); st = masa(mat(0xe6e3f0, 'p', .3), DK, mat(0xe0b058, 'm', .25), mat(0x4a3a9a, 'p', .7), VIO, mat(0xe86a9a, 'p', .35)); st += [box(0, -.968, 1.40, 5.4, .02, .04, MG, 0)]
    sun(8, (1, .95, .9)); [light('AREA', 170, (.6, .66, 1), (s * 12.7, y, 4), (0, s * pi / 2, 0), 3, 5) for y in wy for s in (-1, 1)]; light('AREA', 300, (.95, .94, 1), (-4, -6, 8), (.9, 0, -.5), 5); [light('AREA', 260, (.95, .93, 1), (0, y, ZT - .3), (0, 0, 0), 5, 4) for y in wy]

#--YENI--
fl_ = box(0, (Y0 + Y1) / 2, -.1, 2 * HW + .2, L, .1, FLOOR, 0); bpy.context.view_layer.update(); ST = join(st, 'station'); ROOM, FL = join(room, 'room'), join([fl_], 'floor'); PN = join(pane, 'pane') if pane else None
def clip(o):  # ağ dışı yüz sayısı
    o.data.calc_loop_triangles(); return len(o.data.loop_triangles)
print(V, 'üçgen', clip(ROOM), clip(ST), flush=True)
if PREV:
    lathe(0, 48, 0, [(12, 0), (7, 5), (2, 10), (0, 11)], mat(0xd8cfc0), 30); S.cycles.samples = 12
    def cam(loc, rot, lens, w, h, f): c = D.cameras.new('c'); c.lens = lens; o = D.objects.new('c', c); o.location = loc; o.rotation_euler = rot; bpy.context.collection.objects.link(o); S.camera = o; S.render.resolution_x = w; S.render.resolution_y = h; S.render.filepath = f; bpy.ops.render.render(write_still=True)
    cam((0, -5.6, 8.6), (1.33, 0, 0), 24, 600, 440, sys.argv[3]); cam((0, -5.2, 3.6), (1.52, 0, 0), 26, 600, 440, sys.argv[3].replace('.png', '2.png')); sys.exit()
def bake(o, size, name, flat=False):
    S.cycles.samples = {'floor': 40, 'station': 48, 'room': 32}[name]; S.cycles.max_bounces = 4; me = o.data; uv = me.uv_layers.new(name='bk'); me.uv_layers.active = uv; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    if flat:
        for q in me.loops: c = me.vertices[q.vertex_index].co; uv.data[q.index].uv = ((c.x + HW + .1) / (2 * HW + .2), (c.y - Y0) / L)
    else: bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.0015 if size[0] > 2000 else .003, area_weight=.0, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    im = D.images.new(name, *size, float_buffer=True)
    for m in me.materials: n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; m.node_tree.nodes.active = n
    bpy.ops.object.bake(type='COMBINED', pass_filter={'EMIT', 'DIRECT', 'INDIRECT', 'DIFFUSE'}, margin=6); a = np.zeros(size[0] * size[1] * 4, 'f'); im.pixels.foreach_get(a); a = a.reshape(size[1], size[0], 4)[::-1, :, :3]
    from PIL import Image, ImageFilter; e = (np.clip(a / 3, 0, 1) ** (1 / 2.2) * 255 + .5).astype('u1'); Image.fromarray(e).filter(ImageFilter.MedianFilter(3)).save(os.path.join(OUT, name + '.jpg'), quality=86, subsampling=0); print(V, name, 'tamam', a.mean(), flush=True); return export(o, uv='bk')
k = Q ** .5; sz = lambda w, h: (int(w * k) // 4 * 4, int(h * k) // 4 * 4); what = os.environ.get('ONLY', 'floor,station,room,env').split(','); part = {}
if 'floor' in what: part['floor'] = bake(FL, sz(1024, 2560), 'floor', True)
if 'station' in what: part['station'] = bake(ST, sz(1536, 1536), 'station')
if 'room' in what: part['room'] = bake(ROOM, sz(2560, 2560), 'room'); part['pane'] = export(PN) if PN else {}
for k_, v_ in part.items(): open(os.path.join(OUT, f'geo_{k_}.js'), 'w').write('// Blender ile üretildi: blender/kutuphane.py\nexport default ' + json.dumps(v_, separators=(',', ':')) + ';\n')
if 'env' in what:
    c = D.cameras.new('c'); c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'; o = D.objects.new('c', c); o.location = (0, 6, 4.2); o.rotation_euler = (pi / 2, 0, 0); bpy.context.collection.objects.link(o); S.camera = o; S.render.resolution_x = 512; S.render.resolution_y = 256; S.cycles.samples = 120; S.render.image_settings.file_format = 'OPEN_EXR'; f = f'/tmp/env{NO}.exr'; S.render.filepath = f; bpy.ops.render.render(write_still=True); im = D.images.load(f); a = np.zeros(512 * 256 * 4, 'f'); im.pixels.foreach_get(a); a = a.reshape(256, 512, 4)[::-1, :, :3]
    from PIL import Image; Image.fromarray((np.clip(a / 16, 0, 1) ** (1 / 3) * 255 + .5).astype('u1')).save(os.path.join(OUT, 'env.png')); print(V, 'env', a.max(), a.mean(), flush=True)

