# Makineler ve kitap: python models.py  -> game/models.js
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *
S = reset(32); bg = S.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1)
W, STEEL, DARK, BLACK = 0xf4f1ea, mat(0xc9ced2, 'm', .24), mat(0x4a5258, 'm', .3), mat(0x1d2226, 'p', .55)
COBALT, RED, YEL, ORG, WHITE, WOOD, COP = mat(0x1f4fa8, 'p', .35), mat(0xd8392b, 'p', .4), mat(0xf5b81c, 'p', .4), mat(0xf07a1a, 'p', .32), mat(W, 'p', .4), mat(0xb5793f, 'p', .6), mat(0xd9824a, 'm', .22)
GLASS, LED, WARM = mat(0xbfe6f2, 'g'), mat(0x3fe0ff, 'e', 1, 4), mat(0xffc46a, 'e', 1, 4)
nodes = {}
def node(name, objs, pivot=(0, 0, 0)): nodes[name] = (join(objs, name), pivot)

GREEN, BRASS, WALN, CREAM, LEATH = mat(0x1f6b4f, 'p', .4), mat(0xd9a441, 'm', .25), mat(0x7a4a28, 'p', .5), mat(0xffecc4, 'p', .85), [mat(c, 'p', .55) for c in (0x9c2f2a, 0x1f4fa8, 0x1f6b4f, 0xc98a2a, 0x5a3478, 0x8a4a24, 0x1d8a92, 0x2c3440)]
def flat(o): o.data.shade_flat(); return o
def qbox(x, y, z, sx, sy, sz, m): return flat(box(x, y, z, sx, sy, sz, m, 0))
R = __import__('random').Random(4)
def minik(x, y, z, sx, sy, sz, i, rot=(0, 0, 0)):  # küçük kitap: kapak ve sayfa bloğu. sx: kalınlık yönü
    a, b = box(x, y, z, sx, sy, sz, LEATH[i % 8], min(sx, sy, sz) * .12, rot, 1), None; return [a]
def dizi(x0, x1, y, z, d, h, i0=0, eksen='x', bosluk=0):  # raftaki kitap sırası
    r, x, i = [], x0, i0
    while x < x1 - .05:
        w = R.uniform(.09, .17); w = min(w, x1 - x); k = h * R.uniform(.78, 1); r += [box(x + w / 2, y, z, w * .94, d, k, LEATH[(i * 3 + i // 4) % 8], .012, seg=1)] if eksen == 'x' else [box(y, x + w / 2, z, d, w * .94, k, LEATH[(i * 3 + i // 4) % 8], .012, seg=1)]; x += w; i += 1
    return r
# --- kitap: eni .66, boyu .9 (blender y yukarı), kalınlığı .16. Kapak beyaz (deseni oyunda gelir), sayfa krem ---
BW, BH, BT = .66, .9, .16
def kitap(T, e, zust, hi):  # zust: ön kapağın üst yüzü
    z0 = zust - T; f = (lambda *a: box(*a, .006, seg=2)) if hi else qbox
    o = [f(0, 0, zust - e, BW, BH, e, WHITE), f(0, 0, z0, BW, BH, e, WHITE), f(.012, 0, z0 + e, BW - .055, BH - .05, T - 2 * e, CREAM)]
    if hi: s = cyl(-BW / 2 + .02, 0, z0 + T / 2, T / 2, BH, WHITE, .004, 28, 'y'); s.scale = (.32, 1, 1); o += [s] + [cyl(-BW / 2 + .017, y, z0 + T / 2, T / 2 + .006, .022, WHITE, .006, 28, 'y') for y in (-.3, -.1, .1, .3)]; [setattr(q, 'scale', (.36, 1, 1)) for q in o[4:]]
    else: o.append(qbox(-BW / 2 + .012, 0, z0 + e, .024, BH, T - 2 * e, WHITE))
    return o
node('bookHi', kitap(BT, .016, .02, True)); node('book', kitap(BT, .018, BT, False))
# --- dev kitap: kalın, köşeleri pirinç, tokalı ---
to = kitap(.34, .024, .02, True)
for sx in (-1, 1):
    for sy in (-1, 1): to += [box(sx * (BW / 2 - .055), sy * (BH / 2 - .055), .004, .125, .125, .024, BRASS, .008), ball(sx * (BW / 2 - .06), sy * (BH / 2 - .06), .03, .024, .024, .012, BRASS, 14, 8), box(sx * (BW / 2 - .055), sy * (BH / 2 - .055), -.33, .125, .125, .02, BRASS, .008)]
to += [q for y in (-.2, .2) for q in (box(BW / 2 - .02, y, -.33, .07, .07, .36, LEATH[5], .008), box(BW / 2 + .002, y, -.2, .03, .1, .1, BRASS, .008))]
node('tome', to)
# --- toz püskülü: baş kökende, sap sağa aşağı (+x, -y) ---
FT = [mat(c, 'p', .95) for c in (0xffc83a, 0xff9d2e, 0xffe28a)]; du = []
ax = Vector((.62, -.68, .4)).normalized(); up = Vector((0, 0, 1)); sd = ax.cross(up).normalized(); up = sd.cross(ax)
for k, (n, r, l, t0) in enumerate(((13, .1, .2, .12), (11, .07, .19, .02), (8, .04, .16, -.07), (4, .015, .13, -.12))):
    for i in range(n):
        a = i / n * 6.283 + k * .4; d = (sd * math.cos(a) + up * math.sin(a)); p = ax * t0 + d * r; dr = (d * (.85 - k * .16) - ax * (.5 + k * .3)).normalized(); o = ball(0, 0, 0, .034, .013, l * .62, FT[(i + k) % 3], 8, 6); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = dr.to_track_quat('Z', 'Y'); o.location = p + dr * l * .3; du.append(o)
P_ = lambda t: tuple(ax * t); du += [tube([P_(.08), P_(.2), P_(.3)], .032, mat(0x1f4fa8, 'p', .35), 8), tube([P_(.28), P_(.5), P_(.78)], .02, WALN, 8), ball(*P_(.8), .03, .03, .03, BRASS, 12, 8)]
node('sponge', du)
# --- masadaki kitaplık: iki kat, dörder kitap ---
rk = [box(s * .365, 0, 0, .05, .72, 2.16, WALN, .012) for s in (-1, 1)] + [box(0, 0, z, .7, .7, .05, WALN, .01) for z in (.02, 1.06, 2.1)] + [box(0, .33, .04, .7, .03, 2.1, mat(0x4a2c18, 'p', .7), 0), box(0, 0, 2.15, .84, .78, .05, WALN, .02), box(0, -.36, 2.02, .72, .02, .09, WALN, .01), ball(0, -.375, 2.065, .03, .012, .03, BRASS, 12, 8)]
node('rack', rk)

# --- 1 çırak: gözlüklü kütüphaneci ---
SK, HAIR, PANT, SHIRT = mat(0xe8b18a, 'p', .55), mat(0x3a2216, 'p', .7), mat(0x2f3e63, 'p', .8), mat(0xffffff, 'p', .8)
body = [cyl(s * .19, 0, .1, .14, .62, PANT, .04, 14) for s in (-1, 1)] + [ball(s * .19, -.07, .1, .15, .24, .11, BLACK) for s in (-1, 1)] + [lathe(0, 0, .62, [(0, 0), (.3, 0), (.37, .1), (.36, .4), (.3, .66), (.16, .78), (0, .8)], SHIRT, 22), lathe(0, 0, .55, [(.33, 0), (.395, .1), (.385, .42), (.33, .6)], GREEN, 22), cyl(0, 0, 1.36, .1, .14, SK, 0, 12), box(.13, -.375, 1.0, .13, .02, .09, BRASS, .01)] + [box(s * .06, -.325, 1.3, .1, .05, .07, RED, .02) for s in (-1, 1)]
body += [box(0, -.95, .82, 1.6, .9, .1, WALN, .035), box(0, -.95, .3, 1.4, .7, .06, WALN, .02), box(-.62, -.95, .92, .3, .55, .14, LEATH[1], .015), box(-.6, -.97, 1.06, .28, .5, .12, LEATH[3], .015), box(-.63, -.94, 1.18, .27, .5, .1, LEATH[0], .015)] + [box(sx * .7, -.95 + sy * .34, 0, .1, .1, .84, WALN, .01) for sx in (-1, 1) for sy in (-1, 1)] + dizi(-.6, .5, -.95, .36, .5, .4, 3)
node('cirak.body', body)
head = [ball(0, 0, 1.78, .33, .31, .34, SK, 24, 16), ball(0, .06, 1.88, .35, .325, .31, HAIR, 24, 16), ball(0, .24, 2.16, .15, .14, .14, HAIR, 16, 10), ball(0, -.31, 1.74, .05, .06, .045, SK)] + [ball(s * .12, -.285, 1.81, .036, .025, .05, BLACK, 10, 8) for s in (-1, 1)] + [ball(s * .33, .0, 1.76, .05, .06, .08, SK, 10, 8) for s in (-1, 1)] + [ball(s * .2, -.255, 1.69, .055, .02, .035, mat(0xe88f78, 'p', .6), 10, 8) for s in (-1, 1)] + [tube([(-.09, -.3, 1.655), (0, -.325, 1.625), (.09, -.3, 1.655)], .012, mat(0x8a3b2e, 'p'))]
head += [tube([(s * .125 + math.cos(i / 16 * 6.283) * .095, -.325 + abs(math.cos(i / 16 * 6.283)) * .01, 1.81 + math.sin(i / 16 * 6.283) * .09) for i in range(17)], .013, BRASS, 5, False) for s in (-1, 1)] + [tube([(-.035, -.33, 1.82), (0, -.34, 1.83), (.035, -.33, 1.82)], .012, BRASS, 4)] + [tube([(s * .22, -.31, 1.82), (s * .33, -.1, 1.83)], .011, BRASS, 4, False) for s in (-1, 1)]
node('cirak.head', head, (0, 0, 1.45))
for s, n in ((-1, 'L'), (1, 'R')):
    arm = [tube([(s * .33, 0, 1.28), (s * .5, -.15, 1.06), (s * .36, -.55, 1.12)], .085, SHIRT, 8), tube([(s * .36, -.5, 1.115), (s * .27, -.78, 1.16)], .07, SK, 8), ball(s * .25, -.86, 1.17, .09, .11, .08, SK, 12, 8)]
    if s > 0: arm += [tube([(.3, -.8, 1.3), (.16, -.95, 1.1)], .018, WALN, 5, False)] + [ball(.1 + .06 * math.cos(i * 1.05), -1.0 + .05 * math.sin(i * 1.05), 1.06, .055, .055, .09, FT[i % 3], 8, 6) for i in range(6)]
    node('cirak.arm' + n, arm, (s * .33, 0, 1.28))

# --- 2 toz alma dolabı ---
dw = [box(0, 0, .1, 2, 1.7, 2.35, WALN, .1, seg=4), box(0, 0, 0, 1.85, 1.5, .12, BLACK, .02), box(0, 0, 2.42, 2.14, 1.84, .12, WALN, .04), box(0, -.84, 2.05, 1.7, .06, .26, GREEN, .03), box(-.5, -.875, 2.12, .55, .02, .12, WARM, .01), lathe(0, -.86, 1.08, [(.62, 0), (.8, 0), (.82, .05), (.8, .12), (.66, .14), (.62, .1)], BRASS, 40, 'y'), lathe(0, -.8, 1.08, [(0, -.02), (.63, -.02)], BLACK, 30, 'y')]
dw += [cyl(.2 + i * .22, -.88, 2.18, .07, .05, [RED, YEL, BRASS][i], .015, 16, 'y') for i in range(3)] + [tube([(.78, .5, 2.4), (.78, .5, 2.85), (.78, .9, 2.85)], .07, COP)] + dizi(-.8, .45, .1, 2.54, .6, .5, 1) + [box(s * .93, -.86, .22, .08, .05, 1.75, BRASS, .01) for s in (-1, 1)]
node('dw.body', dw); node('dw.glass', [lathe(0, -.93, 1.08, [(0, .1), (.25, .085), (.45, .05), (.64, 0)], GLASS, 30, 'y')])
dk = []
for k in range(3):
    a = k * 2.094 + .5; o = box(0, 0, 0, .3, .08, .4, LEATH[[0, 3, 6][k]], .012); o.location = (math.cos(a) * .34, -.85, 1.08 + math.sin(a) * .34); o.rotation_euler = (0, -a + 1.57, 0); p = box(0, 0, 0, .26, .05, .41, CREAM, 0); p.location = (math.cos(a) * .35, -.85, 1.08 + math.sin(a) * .35); p.rotation_euler = o.rotation_euler; dk += [o, p]
    for j in range(7): b = a + 1.047 + (j - 3) * .11; dk.append(tube([(math.cos(b) * .1, -.83, 1.08 + math.sin(b) * .1), (math.cos(b) * .54, -.83, 1.08 + math.sin(b) * .54)], .022, FT[j % 3], 4, False))
node('dw.drum', dk + [cyl(0, -.86, 1.08, .12, .1, BRASS, .02, 20, 'y')], (0, -.84, 1.08))

# --- 3 tasnif bandı ---
tn = [box(0, 0, .95, 5, 2, 1.35, GREEN, .16, seg=4), box(0, 0, 0, 4.8, 1.5, .5, DARK, .05), box(0, 0, .72, 7.2, 1.3, .12, DARK, .03), box(0, 0, 2.28, 4.7, 1.8, .08, BRASS, .03)] + [box(x, y, 0, .14, .14, .74, DARK, .02) for x in (-3.4, 3.4) for y in (-.5, .5)] + [box(0, y, .8, 7.2, .08, .2, BRASS, .02) for y in (-.66, .66)] + [box(x, -1.02, 1.12, 1.3, .06, .92, WALN, .04) for x in (-1.6, 0, 1.6)] + [box(x, -1.03, 1.17, 1.16, .05, .78, BLACK, .02) for x in (-1.6, 0, 1.6)] + [box(x, -1.06, 2.1, .5, .04, .07, WARM, .01) for x in (-1.6, 0, 1.6)]
for x in (-1.6, 0, 1.6): tn += dizi(x - .54, x + .54, -1.04, 1.2, .1, .72, int(x * 3 + 9))
tn += [lathe(x, .3, 2.3, [(.26, 0), (.26, .5), (.42, .62), (.42, .7), (.2, .85), (0, .86)], COP, 20) for x in (-1.5, 1.5)] + [tube([(-1.5, -.4, 2.3), (-1.5, -.4, 2.65), (0, -.4, 2.65), (1.5, -.4, 2.65), (1.5, -.4, 2.3)], .08, BRASS, 6)]
for s in (-1, 1): tn += [tube([(s * 2.52, -.55 + i * .1, 1.78), (s * 2.56, -.55 + i * .1, .95)], .045, FT[i % 3], 4, False) for i in range(12)]
node('tunnel.body', tn)

# --- 4 robot kol ---
cart = [box(1.25, 0, z, .8, 1.36, .06, WALN, .015) for z in (.12, .9)] + [box(1.25 + sx * .37, sy * .64, 0, .06, .06, .95, BRASS, .01) for sx in (-1, 1) for sy in (-1, 1)] + dizi(.92, 1.58, 0, .18, 1.2, .62, 2)
node('robot.base', [cyl(0, 0, 0, .85, .16, DARK, .04, 32), cyl(0, 0, .15, .62, .4, BLACK, .05, 28)] + cart)
node('robot.yaw', [cyl(0, 0, .55, .55, .3, ORG, .08, 28), box(0, -.33, .75, .5, .16, .85, ORG, .07), box(0, .33, .75, .5, .16, .85, ORG, .07), cyl(0, 0, 1.35, .27, 1, BLACK, .04, 22, 'y')])
node('robot.arm1', [box(0, 0, 1.25, .4, .42, 1.75, ORG, .14, seg=4), box(0, -.23, 1.6, .2, .04, 1, BLACK, .015), cyl(0, 0, 3, .3, .72, ORG, .06, 22, 'y'), cyl(0, 0, 3, .16, .8, STEEL, .03, 18, 'y'), tube([(-.24, .1, 1.5), (-.46, .1, 2.2), (-.3, .1, 2.9)], .045, BLACK)], (0, 0, 1.35))
node('robot.arm2', [box(.75, 0, 2.84, 1.5, .32, .32, ORG, .11, seg=4), cyl(1.6, 0, 3, .19, .5, BLACK, .04, 18, 'y')], (0, 0, 3))
node('robot.hand', [cyl(1.6, 0, 2.62, .13, .3, STEEL, .03, 16), cyl(1.6, 0, 2.5, .24, .13, BLACK, .03, 18)] + [ball(1.6 + math.cos(i * .7) * .13, math.sin(i * .7) * .13, 2.42, .075, .075, .12, FT[i % 3], 8, 6) for i in range(9)] + [ball(1.6, 0, 2.4, .08, .08, .1, FT[0], 8, 6)], (1.6, 0, 3))

# --- 5 rüzgâr odası ---
pl = [box(0, 0, 0, 3.9, 2.5, .35, GREEN, .05)] + [box(sx * 1.88, sy * 1.18, .3, .16, .16, 1.75, BRASS, .03) for sx in (-1, 1) for sy in (-1, 1)] + [box(0, sy * 1.18, 2, 3.9, .18, .12, BRASS, .03) for sy in (-1, 1)] + [box(sx * 1.88, 0, 2, .18, 2.4, .12, BRASS, .03) for sx in (-1, 1)] + [box(sx * 1.88, 0, 2.05, .14, .14, 1.7, WALN, .03) for sx in (-1, 1)] + [box(0, 0, 3.7, 4, .22, .2, WALN, .04), box(-1.6, -1.26, .9, .5, .1, .7, BLACK, .03), box(-1.6, -1.32, 1.2, .34, .02, .26, WARM, .01)]
for x in (-1.1, 0, 1.1): pl += [lathe(x, 0, .35, [(.5, 0), (.5, .1), (.42, .1), (.42, .02)], BRASS, 28), cyl(x, 0, .36, .1, .1, BRASS, .02, 14)] + [box(x + math.cos(a) * .22, math.sin(a) * .22, .39, .4, .13, .02, STEEL, .004, (.35, 0, a)) for a in (0, 1.257, 2.513, 3.77, 5.027)]
node('pool.body', pl); node('pool.glass', [box(0, sy * 1.17, .35, 3.6, .03, 1.65, GLASS, 0) for sy in (-1, 1)] + [box(sx * 1.87, 0, .35, .03, 2.2, 1.65, GLASS, 0) for sx in (-1, 1)])
bk = [box(0, 0, 3.55, .5, .4, .2, BLACK, .04)] + [tube([(sx * .1, 0, 3.6), (sx * .6, 0, 2.1)], .02, STEEL, 4, False) for sx in (-1, 1)] + [box(0, sy * .62, z, 1.7, .04, .05, BRASS, .01) for sy in (-1, 1) for z in (1.5, 2.05)] + [box(sx * .85, 0, 1.5, .04, 1.28, .6, BRASS, .01) for sx in (-1, 1)] + [box(0, 0, 1.48, 1.7, 1.25, .03, STEEL, .005)] + dizi(-.8, .8, 0, 1.52, .66, .92, 5)
node('pool.basket', bk, (0, 0, 3.6))

# --- 6 drone ---
node('drone.body', [ball(0, 0, 0, .36, .42, .17, WHITE, 24, 14), ball(0, -.3, .02, .17, .16, .1, BLACK, 16, 10), box(0, -.4, -.02, .16, .1, .04, LED, .01)] + [tube([(0, 0, .02), (sx * .62, sy * .62, .1)], .045, GREEN, 6, False) for sx in (-1, 1) for sy in (-1, 1)] + [cyl(sx * .62, sy * .62, .04, .085, .16, BLACK, .02, 14) for sx in (-1, 1) for sy in (-1, 1)] + [tube([(sx * .12, 0, -.1), (sx * .34, 0, -.3), (sx * .36, 0, -.42)], .025, BRASS, 5) for sx in (-1, 1)])
node('drone.rotor', [box(sx * .62, sy * .62, .215, .78, .07, .018, DARK, .006, (0, 0, .7 * sx)) for sx in (-1, 1) for sy in (-1, 1)] + [cyl(sx * .62, sy * .62, .22, .4, .012, GLASS, 0, 22) for sx in (-1, 1) for sy in (-1, 1)], (0, 0, 0))

# --- 7 kitap santrali: dönen dev kitaplık ---
st = [box(0, 0, 0, 6.4, 4, .4, DARK, .06)] + [box(sx * 2.95, 0, .35, .5, 3.2, 2.9, GREEN, .16, seg=4) for sx in (-1, 1)] + [cyl(sx * 3.0, 0, 3, 1.55, .62, GREEN, .08, 40, 'x') for sx in (-1, 1)] + [cyl(sx * 3.33, 0, 3, .55, .16, YEL, .05, 28, 'x') for sx in (-1, 1)] + [tube([(sx * 2.6, 1.7, .4), (sx * 2.6, 2, 2), (sx * 2.6, 1.9, 5.4), (sx * 1.2, 1.6, 6)], .17, COP, 8) for sx in (-1, 1)] + [lathe(sx * 1.2, 1.6, 5.7, [(.4, 0), (.4, 1), (.62, 1.2), (.62, 1.35), (.3, 1.6), (0, 1.62)], COP, 22) for sx in (-1, 1)]
st += [box(-3 + i * .28, -1.63, 1.1, .16, .03, .16, [RED, LED, WARM][i % 3], .01) for i in range(2)] + [box(2.95, -1.63, 1.6, .34, .04, .5, LED, .02)]; node('plant.body', st)
dr = [cyl(0, 0, 3, 1.5, 5.2, mat(0x4a2c18, 'p', .7), .03, 24, 'x')] + [cyl(x, 0, 3, 2.3, .09, WALN if abs(x) < 2 else BRASS, .02, 48, 'x') for x in (-2.6, -.87, .87, 2.6)]
for k in range(10):
    a = k * math.pi / 5; M = Matrix.Translation((0, 0, 3)) @ Matrix.Rotation(a, 4, 'X')
    def dn(o, x, y, z): o.matrix_world = M @ Matrix.Translation((x, y, z)); return o
    dr.append(dn(box(0, 0, 0, 5.1, .06, .72, WALN, .01), 0, 0, 1.86)); x, i = -2.5, k * 3
    while x < 2.5:
        w = R.uniform(.2, .34); s = abs(x + w / 2)
        if not (.8 < s < .94): dr.append(dn(box(0, 0, 0, w * .94, .8, .62 * R.uniform(.8, 1), LEATH[(i * 3 + i // 4) % 8], .02, seg=1), x + w / 2, .47, 1.8))
        x += w; i += 1
node('plant.drum', dr, (0, 0, 3))

# --- AO'yu köşe rengine pişir ---
S.cycles.samples = 48; S.world.light_settings.distance = 1.2
res = {}; groups = {}
for n in nodes: groups.setdefault(n.split('.')[0], []).append(n)
for n in nodes: nodes[n][0].hide_render = True
gm = D.meshes.new('gnd'); gm.from_pydata([(-9, -9, -.005), (9, -9, -.005), (9, 9, -.005), (-9, 9, -.005)], [], [(0, 1, 2, 3)]); gnd = D.objects.new('gnd', gm); bpy.context.collection.objects.link(gnd)
for g, ns in groups.items():
    gnd.hide_render = g in ('bookHi', 'book', 'tome', 'sponge', 'drone', 'rack')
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
open(os.path.join(OUT, 'models.js'), 'w').write('// Blender ile üretildi: blender/models.py\nexport default ' + json.dumps(res, separators=(',', ':')) + ';\n')
# önizleme
if len(sys.argv) > 1:
    pos = {'cirak': (-6, 0), 'dw': (-3, 0), 'robot': (0, 0), 'drone': (3, 0), 'tunnel': (-3, 5), 'pool': (4, 5), 'plant': (0, 11), 'bookHi': (3.6, -2.2), 'tome': (4.6, -2.2), 'sponge': (5.5, -2.2), 'book': (2.6, -2.2), 'rack': (6, 0)}; gnd.hide_render = False; gnd.scale = (3, 3, 1); gnd.location.y = 5; gm.materials.append(mat(0x8a8378, 'p', .5))
    for g, ns in groups.items():
        for n in ns: o = nodes[n][0]; o.hide_render = False; o.location = (*pos[g], 1.6 if g == 'drone' else 0)
    bg.inputs[1].default_value = .55; bg.inputs[0].default_value = (.55, .7, 1, 1); L = D.lights.new('k', 'AREA'); L.size = 6; L.energy = 2200; L.color = (1, .85, .65); lo = D.objects.new('k', L); lo.location = (-8, -7, 10); lo.rotation_euler = (.75, 0, -.8); bpy.context.collection.objects.link(lo)
    c = D.cameras.new('c'); c.lens = 32; co = D.objects.new('c', c); co.location = (0, -13, 6.5); co.rotation_euler = (1.2, 0, 0); bpy.context.collection.objects.link(co); S.camera = co; S.render.resolution_x = 1200; S.render.resolution_y = 640; S.render.filepath = sys.argv[1]; bpy.ops.render.render(write_still=True)
