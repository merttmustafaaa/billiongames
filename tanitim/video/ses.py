# Tanıtım videosunun sesi: oyunun kendi sesleri (sahne json'ları) + burada bestelenmiş müzik. python3 ses.py <klasör> <çıktı.wav> <sahne:süre>...
import sys, json, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
R = 48000; D, OUT, L = sys.argv[1], sys.argv[2], [a.split(':') for a in sys.argv[3:]]; SURE = sum(float(b) for _, b in L); N = int((SURE + 2) * R); rng = np.random.default_rng(4); pi2 = 2 * np.pi
def koy(b, t, x, v=1, p=0):  # p: -1 sol, 1 sağ
    i = int(t * R)
    if i < 0 or i >= N: return
    x = x[:N - i]; b[0, i:i + len(x)] += x * v * np.cos((p + 1) * np.pi / 4) * 1.41; b[1, i:i + len(x)] += x * v * np.sin((p + 1) * np.pi / 4) * 1.41
suz = lambda x, a, tip, n=2: sosfilt(butter(n, a, tip, fs=R, output='sos'), x); bant = lambda x, a, b, n=2: suz(x, [a, b], 'band', n); alcak = lambda x, a, n=2: suz(x, a, 'low', n); T = lambda d: np.arange(int(d * R)) / R; gur = lambda n: rng.uniform(-1, 1, n)
# ---- oyunun sesleri (sound.js ile aynı formüller)
def ton(f, d, v, tip, f2):
    t = T(d + .02); ph = pi2 * np.cumsum(f * (f2 / f) ** np.clip(t / d, 0, 1)) / R; x = {'sine': np.sin(ph), 'triangle': 2 / np.pi * np.arcsin(np.sin(ph)), 'square': np.sign(np.sin(ph)) * .6}[tip]; return x * np.where(t < .006, v * t / .006, v * (1e-4 / v) ** np.clip((t - .006) / d, 0, 1))
def gum(): t = T(.85); return alcak(gur(len(t)), 520) * np.exp(-t * 7) * 1.3
E = np.zeros((2, N)); SU = np.zeros((2, N)); t0 = 0; CUT = []
for ad, s in L:
    s = float(s); CUT.append(t0); q = json.load(open(f'{D}/{ad}.json'))
    for e in q['ses']:
        if 0 <= e[1] < s: koy(E, t0 + e[1], gum() if e[0] == 'b' else ton(*e[2:7]), .35 if e[0] == 'b' else 1, rng.uniform(-.2, .2))
    ov = [o for o in q['ov'] if o[1]]  # ovma: fırça hışırtısı ve su
    if ov:
        n = int(s * R); t = np.arange(n) / R; zt = [o[0] for o in q['ov']]; g = alcak(np.interp(t, zt, [o[1] for o in q['ov']]), 9, 1); h = np.interp(t, zt, [o[2] for o in q['ov']]); w = gur(n); x = (bant(w, 1500, 2700, 1) * (1 - h) + bant(w, 2600, 4600, 1) * h) * g * (.5 + .5 * np.abs(np.sin(t * 17))); i = int(t0 * R); SU[:, i:i + n] += x * .5; SU[:, i:i + n] += np.stack([bant(gur(n), 700, 1700, 1) * g * .16 for _ in (0, 1)])
    t0 += s
# ---- müzik: 120 vuruş, re majör. Marimba, pizzicato, bas, küçük çan, sayfa hışırtısı, fırça ve el çırpması
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def mar(f, d=.9): t = T(d); return (np.sin(pi2 * f * t) * np.exp(-t * 5.5) + .32 * np.sin(pi2 * f * 3.93 * t) * np.exp(-t * 17) + .12 * np.sin(pi2 * f * 9.5 * t) * np.exp(-t * 45)) * np.clip(t / .003, 0, 1)
def piz(f, d=.45): t = T(d); return sum(np.sin(pi2 * f * k * t) / k ** 1.25 * np.exp(-t * (7 + 3 * k)) for k in range(1, 8)) * np.clip(t / .004, 0, 1) * .6
def isl(f, d): t = T(d); ph = pi2 * np.cumsum(f * (1 + .007 * np.sin(pi2 * 5.4 * t) * np.clip((t - .12) * 5, 0, 1)) * (1 - .03 * np.exp(-t * 40))) / R; return (np.sin(ph) + .07 * np.sin(2 * ph) + bant(gur(len(t)), f * .9, f * 1.1 + 60, 1) * .12) * np.clip(t / .03, 0, 1) * np.clip((d - t) / .05, 0, 1)
def bas(f, d): t = T(d); return (np.sin(pi2 * f * t) + .4 * np.sin(2 * pi2 * f * t) + .15 * np.sin(3 * pi2 * f * t)) * np.exp(-t * 4) * np.clip(t / .004, 0, 1) * np.clip((d - t) / .02, 0, 1)
def tabak(f): t = T(.6); return sum(a * np.sin(pi2 * f * k * t) * np.exp(-t * q) for k, a, q in ((1, 1, 13), (2.32, .7, 18), (4.25, .45, 26), (6.63, .25, 38))) * .5
def dum(): t = T(.32); return np.sin(pi2 * (52 * t + 70 * (1 - np.exp(-t * 34)) / 34)) * np.exp(-t * 11)
def sak(): t = T(.09); return suz(gur(len(t)), 6200, 'high') * np.exp(-t * 55)
def alkis(): t = T(.2); return bant(gur(len(t)), 900, 3200) * sum(np.where(t > a, np.exp(-(t - a) * 60), 0) for a in (0, .011, .024))
M = np.zeros((2, N)); V = .5; O = 4 * V; BIT = CUT[-1] + 1
AK = {'D': (38, 57, 62, 66), 'G': (43, 59, 62, 67), 'A': (45, 57, 61, 64), 'Bm': (47, 59, 62, 66), 'Em': (40, 59, 64, 67), 'F#m': (42, 57, 61, 66)}
KOK = 'D D Bm G D A Bm F#m G D Em A G A'.split()
# ezgi: (nota, vuruş); 0 = es
EZ = [[(69, 1), (74, .5), (76, .5), (78, 1.5), (76, .5)], [(74, 1), (69, .5), (71, .5), (69, 2)], [(66, .5), (71, .5), (74, .5), (78, .5), (76, 1), (74, 1)], [(71, .5), (74, .5), (79, 1), (78, .5), (76, .5), (74, 1)],
      [(81, 1), (78, .5), (74, .5), (78, 1), (76, .5), (74, .5)], [(76, 1), (73, .5), (69, .5), (76, 2)], [(74, .5), (78, .5), (83, 1), (81, .5), (78, .5), (74, 1)], [(73, .5), (78, .5), (81, 1), (78, 1), (73, 1)],
      [(79, .5), (83, .5), (81, .5), (79, .5), (78, .5), (76, .5), (74, 1)], [(78, .5), (81, .5), (86, 1), (81, 1), (78, 1)], [(76, .5), (79, .5), (83, .5), (79, .5), (76, .5), (74, .5), (71, 1)], [(73, .5), (76, .5), (81, .5), (85, .5), (88, 1), (0, 1)],
      [(79, .5), (83, .5), (86, 1), (83, .5), (81, .5), (79, 1)], [(81, .5), (79, .5), (76, .5), (73, .5), (76, 1), (0, 1)]]
def sayfa(): t = T(.28); return bant(gur(len(t)), 1800, 5200, 1) * np.sin(np.pi * np.clip(t / .28, 0, 1)) ** 2 * (.6 + .4 * np.sin(t * 90))
for bar in range(int(BIT / O + .01)):
    t = bar * O; k = AK[KOK[bar]]; s = 0
    for n, d in EZ[bar]:
        if n: koy(M, t + s * V, mar(hz(n)), .34, -.2); koy(M, t + s * V, mar(hz(n + 12), .5), .1, .25); bar >= 4 and koy(M, t + s * V, isl(hz(n + 12), d * V * .95), .055 if bar < 8 else .075, .2)
        s += d
    if bar >= 1:
        for q, d in ((0, .9), (1.5, .4), (2, .9), (3.5, .4)): koy(M, t + q * V, bas(hz(k[0] if q != 2 else k[0] + 7), d * V), .4)
        for q in (.5, 1, 1.5, 2.5, 3, 3.5):
            for j, n in enumerate(k[1:]): koy(M, t + q * V + j * .006, piz(hz(n)), .1, .4 - j * .25)
        for q in (0, 2) + ((3.5,) if bar % 2 else ()): koy(M, t + q * V, dum(), .5)
        for q in range(16): koy(M, t + q * V / 4, sak(), (.11, .035, .075, .035)[q % 4], .3)
    for q, f in ((3, 1175),) + (((3.5, 1480), (3.75, 1760)) if bar % 4 == 3 else ()): koy(M, t + q * V, tabak(f), .1, .5 if q % 2 else -.5)
    if bar >= 3:
        for q in (1, 3): koy(M, t + q * V, alkis(), .26, -.1)
for a in CUT[1:]: koy(M, a - .14, sayfa(), .5)
for j, n in enumerate((38, 50, 57, 62, 66, 69, 74, 86)): koy(M, BIT + j * .03, mar(hz(n), 2.4) + (piz(hz(n), 2.4) if j < 5 else 0), .24, (j - 3) * .14)
koy(M, BIT, dum(), .8); koy(M, BIT, bas(hz(38), 1.8), .45); koy(M, BIT, alkis(), .35); koy(M, BIT, isl(hz(86), 1.7), .07)
for q, n in ((.75, 69), (1, 71), (1.25, 73)): koy(M, BIT + q, mar(hz(n)), .3, -.1)
for j, n in enumerate((50, 62, 66, 69, 74)): koy(M, BIT + 1.5 + j * .02, mar(hz(n), 1.6), .24, (j - 2) * .2)
koy(M, BIT + 1.5, bas(hz(38), 1.2), .4); koy(M, BIT + 1.5, dum(), .5); koy(M, BIT + 1.5, tabak(2350), .3, .3); koy(M, BIT + 1.75, tabak(3520), .2, -.3)
od = gur(2 * int(.8 * R)).reshape(2, -1) * np.exp(-np.arange(int(.8 * R)) / R * 8); od = np.stack([bant(q, 350, 5600, 1) for q in od]); od /= np.sqrt((od ** 2).sum(1, keepdims=True)); M += np.stack([fftconvolve(suz(M[k], 200, 'high'), od[k])[:N] for k in (0, 1)]) * .15
z = alcak(np.minimum(1, np.abs(E).max(0) * 5), 6, 1); X = M * .8 * (1 - .25 * np.clip(z, 0, 1)) + E * 1.1 + SU * 1.5; X = X[:, :int(SURE * R)]; t = np.arange(X.shape[1]) / R; X *= np.clip((SURE - t) / .9, 0, 1); X = np.tanh(X / np.abs(X).max() * 1.5) * .8
import wave; o = wave.open(OUT, 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(R); o.writeframes((X.T * 32767).astype('<i2').tobytes()); o.close()
rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); print('süre', SURE, 'son vuruş', BIT, 'müzik dB', round(rms(M * .8), 1), 'sesler', round(rms(E * 1.1), 1), 'ovma', round(rms(SU * 1.5), 1), 'saniye saniye', [round(rms(X[:, int(i * R):int((i + 1) * R)])) for i in range(0, int(SURE))])
