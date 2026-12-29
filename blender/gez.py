# Yürüyerek oynanan sürümün eşyaları: python gez.py [önizleme.png]  -> game/gez/modeller.js
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *
from lib import _obj
S = reset(32); bg = S.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1)
nodes = {}
def node(name, objs, pivot=(0, 0, 0)): nodes[name] = (join(objs, name), pivot)
OAK, OAK2, WALN, GREEN, BRASS, CREAM, FELT = mat(0x8a5a30, 'p', .5), mat(0x6e4524, 'p', .55), mat(0x55331b, 'p', .55), mat(0x1f5a42, 'p', .7), mat(0xd9a441, 'm', .25), mat(0xffecc4, 'p', .85), mat(0x1f6b4f, 'p', .9)
IRON, WHITE, LAMP = mat(0x2a2420, 'p', .5), mat(0xf4f1ea, 'p', .4), mat(0xffd48a, 'e', 1, 4)
def flat(o): o.data.shade_flat(); return o
def sik(o, n):  # köşe rengi pişirmesi için yüzeyi böl
    m = o.modifiers.new('sb', 'SUBSURF'); m.subdivision_type = 'SIMPLE'; m.levels = m.render_levels = n; return o
# --- iki yüzlü kitaplık: boyu 6 (x), derinliği .96, iki yanda dörder boş raf. Raf tabanları .24 + k * .6 ---
L, DP, H = 6.0, .96, 2.72; d = []
d += [box(0, 0, 0, L + .16, DP + .14, .12, WALN, .03), box(0, 0, .12, L + .06, DP + .04, .1, OAK2, .02)]
for k in range(8): d.append(sik(box(-L / 2 + (k + .5) * L / 8, 0, .2, L / 8, .05, 2.44, GREEN, 0), 2))
for k in range(5):
    for t in range(4): d.append(sik(box(-L / 2 + (t + .5) * L / 4, 0, .2 + k * .6, L / 4, DP - .04, .045, OAK, 0), 2))
    for s in (-1, 1): d.append(box(0, s * (DP / 2 - .015), .185 + k * .6, L, .035, .07, OAK2, .008))
for x in (-L / 2, -L / 6, L / 6, L / 2):
    uc = abs(x) > L / 2 - .1; w = .12 if uc else .06
    d.append(sik(box(x, 0, .2, w, DP - (0 if uc else .02), 2.46, OAK, .0), 2))
    for s in (-1, 1): d += [box(x, s * (DP / 2 + .01), .2, w + .03, .05, 2.46, OAK2, .012), box(x, s * (DP / 2 + .03), 2.5, w + .06, .06, .09, BRASS, .012), box(x, s * (DP / 2 + .03), .22, w + .06, .06, .06, BRASS, .012)]
for s in (-1, 1):  # yan yüz panelleri
    d += [box(s * (L / 2 + .065), y, .4, .03, .34, 1.95, OAK2, .012) for y in (-.21, .21)] + [ball(s * (L / 2 + .09), 0, 1.4, .03, .05, .05, BRASS, 12, 8)]
d += [box(0, 0, 2.64, L + .2, DP + .16, .07, OAK2, .02), box(0, 0, 2.71, L + .34, DP + .28, .09, WALN, .035, seg=3), box(0, 0, 2.8, L + .2, DP + .14, .03, BRASS, .01)]
d += [box(0, 0, 2.83, 2.5, .16, .16, WALN, .03), box(0, 0, 2.95, 2.36, .12, .66, WALN, .05, seg=3), box(0, 0, 2.99, 2.44, .07, .58, BRASS, .04, seg=3)] + [ball(s * 1.32, 0, 2.98, .1, .1, .12, BRASS, 16, 10) for s in (-1, 1)] + [ball(s * (L / 2), 0, 2.94, .11, .11, .13, BRASS, 16, 10) for s in (-1, 1)]
node('dolap', d)
# --- okuma masası: 2.3 x 1.1, yüksekliği .76, ortada yeşil lamba ---
m = [box(0, 0, .69, 2.3, 1.1, .07, OAK, .025, seg=3), box(0, 0, .762, 2.0, .82, .008, FELT, .002), box(0, 0, .58, 2.06, .86, .11, OAK2, .015)]
for sx in (-1, 1):
    for sy in (-1, 1): m += [lathe(sx * .98, sy * .4, 0, [(0, 0), (.05, 0), (.06, .04), (.035, .1), (.055, .3), (.065, .42), (.04, .52), (.06, .56), (.06, .69), (0, .69)], WALN, 14)]
m += [box(sx * .98, 0, .12, .05, .74, .05, WALN, .012) for sx in (-1, 1)] + [box(0, 0, .12, 1.9, .05, .05, WALN, .012)]
m += [cyl(0, 0, .77, .13, .035, BRASS, .012, 24), cyl(0, 0, .8, .016, .42, BRASS, .003, 10), box(0, 0, 1.16, .62, .2, .14, FELT, .065, seg=4), box(0, 0, 1.15, .5, .12, .02, LAMP, .006), ball(0, 0, 1.31, .022, .022, .03, BRASS, 10, 6)]
m += [box(-.8, -.28, .772, .22, .3, .035, mat(0x9c2f2a), .008, (0, 0, .3), 1), box(-.8, -.28, .807, .2, .28, .03, mat(0x1f4fa8), .008, (0, 0, -.15), 1), lathe(.84, .3, .77, [(0, 0), (.045, 0), (.06, .02), (.055, .08), (.05, .08), (.045, .02), (0, .02)], WHITE, 18)]
node('masa', m)
# --- sandalye: oturak .45, yüzü -y yönünde (oyunda +z) ---
c = [box(0, 0, .4, .46, .44, .045, OAK, .02), box(0, 0, .445, .4, .38, .03, mat(0x8c2434, 'p', .8), .02, seg=3)] + [cyl(sx * .19, sy * .18, 0, .022, .4, WALN, .004, 10) for sx in (-1, 1) for sy in (-1, 1)] + [cyl(sx * .2, .2, .42, .02, .54, WALN, .004, 10) for sx in (-1, 1)] + [box(0, .2, z, .4, .025, .07, OAK, .012) for z in (.6, .74)] + [box(0, .2, .88, .46, .035, .1, OAK, .02, seg=3)] + [ball(sx * .2, .2, .985, .026, .026, .03, BRASS, 10, 6) for sx in (-1, 1)]
node('sandalye', c)
# --- el arabası: iki katlı, dört tekerli. Boyu y, tutamak +y (oyunda -z) ucunda ---
a = [box(0, 0, .2, .78, 1.24, .05, OAK, .015), box(0, 0, .62, .78, 1.24, .05, OAK, .015)] + [q for sx in (-1, 1) for z in (.25, .67) for q in (box(sx * .39, 0, z, .03, 1.24, .1, GREEN, .008), box(sx * .39, 0, z + .1, .036, 1.24, .02, BRASS, .006))] + [box(0, s * .61, .67, .78, .03, .1, GREEN, .008) for s in (-1, 1)] + [box(sx * .37, sy * .59, .12, .05, .05, .68, WALN, .01) for sx in (-1, 1) for sy in (-1, 1)]
a += [tube([(sx * .33, .6, .72), (sx * .33, .78, .92), (sx * .33, .84, .99)], .018, BRASS, 6) for sx in (-1, 1)] + [cyl(0, .84, 1.0, .026, .74, WALN, .006, 14, 'x')]
for sx in (-1, 1):
    for sy in (-1, 1): a += [cyl(sx * .33, sy * .46, .11, .11, .05, IRON, .015, 22, 'x'), cyl(sx * .33, sy * .46, .11, .05, .062, BRASS, .008, 14, 'x')]
node('araba', a)
# --- renk sandığı: kapağı beyaz, oyunda bölümün rengini alır ---
s_ = [box(0, 0, .02, 1.0, .74, .04, OAK2, .01)] + [box(0, s * .35, .04 + k * .15, 1.0, .04, .135, OAK, .012) for s in (-1, 1) for k in range(3)] + [box(s * .48, 0, .04 + k * .15, .04, .7, .135, OAK, .012) for s in (-1, 1) for k in range(3)] + [box(sx * .48, sy * .35, 0, .075, .075, .52, WALN, .012) for sx in (-1, 1) for sy in (-1, 1)] + [box(sx * .48, sy * .35, .52, .09, .09, .03, BRASS, .01) for sx in (-1, 1) for sy in (-1, 1)]
node('sandik', s_)
node('para', [cyl(0, 0, -.03, .17, .06, BRASS, .015, 26), cyl(0, 0, -.042, .125, .084, BRASS, .008, 26)])
# --- raf kitabı: ayakta, sırtı -y (oyunda +z). Sırt ve kapak beyaz: rengini oyunda alır. x kalınlık .2, boy .5 ---
GOLD = mat(0xe0ab3c, 'p', .4)
k = [box(0, .0, 0, .196, .34, .5, WHITE, .02, seg=1), flat(box(0, .012, .496, .15, .3, .008, CREAM, 0)), flat(box(0, .167, .012, .15, .008, .476, CREAM, 0))] + [flat(box(0, -.168, z, .198, .01, h, GOLD, 0)) for z, h in ((.05, .02), (.42, .028))]
node('kitap', k)
# --- giriş kapısı: 2.9 x 4, kemerli, iki kanat. Önü -y (oyunda +z) ---
kp = [box(0, .02, 0, 2.5, .1, 2.9, OAK2, .01)]
for sx in (-1, 1):
    kp += [box(sx * .61, -.04, .02, 1.16, .08, 2.82, OAK, .02)] + [box(sx * .61, -.09, z, .86, .05, h, OAK2, .03, seg=2) for z, h in ((.2, .9), (1.25, .5), (1.9, .78))] + [ball(sx * .12, -.13, 1.36, .05, .05, .05, BRASS, 14, 8), box(sx * .12, -.09, 1.2, .07, .02, .34, BRASS, .008), box(sx * 1.36, -.06, 0, .24, .26, 3.0, WALN, .03), box(sx * 1.36, -.08, 0, .32, .32, .22, OAK2, .03), box(sx * 1.36, -.08, 2.92, .34, .32, .14, BRASS, .03)]
CAM = [mat(c, 'e', 1, 3) for c in (0xffd88a, 0xe8674a, 0x6fb7d8, 0x7fc49a, 0xffe9b8)]
for i in range(8):
    a0, a1 = [math.pi * (i + e) / 8 for e in (.05, .95)]; me = D.meshes.new('v'); me.from_pydata([(math.cos(a) * r, -.03, 3.02 + math.sin(a) * r) for r in (.32, 1.18) for a in (a0, (a0 + a1) / 2, a1)], [], [(0, 3, 4, 1), (1, 4, 5, 2)]); kp.append(flat(_obj(me, CAM[i % 4])))
me = D.meshes.new('g'); me.from_pydata([(0, -.03, 3.02)] + [(math.cos(math.pi * i / 10) * .29, -.03, 3.02 + math.sin(math.pi * i / 10) * .29) for i in range(11)], [], [(0, i + 1, i + 2) for i in range(10)]); kp.append(flat(_obj(me, CAM[4])))
kp += [tube([(math.cos(math.pi * i / 18) * 1.32, -.06, 3.02 + math.sin(math.pi * i / 18) * 1.32) for i in range(19)], .13, WALN, 6, False), tube([(math.cos(math.pi * i / 18) * 1.19, -.1, 3.02 + math.sin(math.pi * i / 18) * 1.19) for i in range(19)], .03, BRASS, 5, False), box(0, -.05, 2.92, 2.5, .16, .1, WALN, .02), box(0, -.14, 4.24, .3, .2, .34, BRASS, .05, seg=3)]
node('kapi', kp)
sa = [cyl(0, 0, 0, .92, .16, WALN, .05, 48, 'y'), cyl(0, -.05, 0, .84, .12, BRASS, .02, 48, 'y'), cyl(0, -.07, 0, .76, .12, CREAM, .004, 48, 'y')] + [box(math.sin(i * math.pi / 6) * .64, -.135, math.cos(i * math.pi / 6) * .64 - .06, .035, .012, .12 if i % 3 == 0 else .07, IRON, 0, (0, i * math.pi / 6, 0)) for i in range(12)] + [box(.14, -.14, -.02, .05, .012, .4, IRON, .004, (0, .9, 0)), box(-.17, -.15, .02, .035, .012, .56, IRON, .004, (0, -.62, 0)), ball(0, -.15, 0, .06, .03, .06, BRASS, 14, 8)] + [box(0, .02, .86, .5, .16, .22, WALN, .06, seg=3), ball(0, 0, 1.14, .1, .1, .12, BRASS, 14, 8), box(0, .02, -1.12, .6, .14, .26, WALN, .06, seg=3)]
node('saat', sa)

# --- AO'yu köşe rengine pişir ---
S.cycles.samples = 48; S.world.light_settings.distance = 1.2
res = {}; groups = {}
for n in nodes: groups.setdefault(n.split('.')[0], []).append(n)
for n in nodes: nodes[n][0].hide_render = True
gm = D.meshes.new('gnd'); gm.from_pydata([(-9, -9, -.005), (9, -9, -.005), (9, 9, -.005), (-9, 9, -.005)], [], [(0, 1, 2, 3)]); gnd = D.objects.new('gnd', gm); bpy.context.collection.objects.link(gnd)
for g, ns in groups.items():
    gnd.hide_render = g in ('para', 'kitap', 'saat')
    for n in ns:
        if 'glass' not in n: nodes[n][0].hide_render = False
    for n in ns:
        o, pv = nodes[n]; ao = None
        if 'glass' not in n:
            ca = o.data.color_attributes.new('ao', 'FLOAT_COLOR', 'CORNER'); o.data.color_attributes.active_color = ca
            bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
            bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); v = np.zeros(len(o.data.loops) * 4, 'f'); ca.data.foreach_get('color', v); ao = .22 + .78 * v.reshape(-1, 4)[:, 0]
        res[n] = {'pivot': [pv[0], pv[2], -pv[1]], 'parts': export(o, pv, ao)}
    for n in ns: nodes[n][0].hide_render = True
    print(g, sum(p['n'] for n in ns for p in res[n]['parts'].values()), 'köşe', flush=True)
open(os.path.join(OUT, 'gez', 'modeller.js'), 'w').write('// Blender ile üretildi: blender/gez.py\nexport default ' + json.dumps(res, separators=(',', ':')) + ';\n')
# önizleme
if len(sys.argv) > 1:
    pos = {'dolap': (0, 1.5), 'masa': (-3, -2), 'sandalye': (-1.2, -2.4), 'araba': (1, -2.4), 'sandik': (2.8, -2.4), 'para': (4, -2.8), 'kapi': (-6, 3), 'saat': (6, 3), 'kitap': (4.6, -2.6)}; gnd.hide_render = False; gnd.scale = (3, 3, 1); gnd.location.y = 5; gm.materials.append(mat(0x8a8378, 'p', .5))
    for g, ns in groups.items():
        for n in ns: o = nodes[n][0]; o.hide_render = False; o.location = (*pos[g], 0)
    bg.inputs[1].default_value = .55; bg.inputs[0].default_value = (.55, .7, 1, 1); L = D.lights.new('k', 'AREA'); L.size = 6; L.energy = 2200; L.color = (1, .85, .65); lo = D.objects.new('k', L); lo.location = (-8, -7, 10); lo.rotation_euler = (.75, 0, -.8); bpy.context.collection.objects.link(lo)
    c = D.cameras.new('c'); c.lens = 32; co = D.objects.new('c', c); co.location = (0, -9, 4.6); co.rotation_euler = (1.2, 0, 0); bpy.context.collection.objects.link(co); S.camera = co; S.render.resolution_x = 1200; S.render.resolution_y = 640; S.render.filepath = sys.argv[1]; bpy.ops.render.render(write_still=True)
