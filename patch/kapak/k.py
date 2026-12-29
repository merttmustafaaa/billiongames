# Kapak: aynı karenin dört salonda çekilmişi (g0-3.jpg, u0-3.jpg; foto.js kapak0..3, kapaku0..3) dilim dilim birleşir + yazı. python3 k.py && node k.js
def sayfa(im,W,H,ic,golge): return f'''<!doctype html><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT@9..144,600..900,100&display=block"><style>*{{margin:0}}body{{width:{W}px;height:{H}px;background:#1a0d05}}text{{font-family:Fraunces;font-weight:900;font-variation-settings:"SOFT" 100,"opsz" 144;letter-spacing:-.015em}}</style><svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" style="display:block"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c9"/><stop offset=".55" stop-color="#ffd57e"/><stop offset="1" stop-color="#eda63a"/></linearGradient><filter id="g" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="9" stdDeviation="11" flood-color="#140802" flood-opacity=".75"/></filter></defs>{dilim(im,W,H)}<foreignObject width="{W}" height="{H}"><div xmlns="http://www.w3.org/1999/xhtml" style="width:{W}px;height:{H}px;background:{golge}"></div></foreignObject>{ic}</svg>'''
SINIR={'g':[(505,400),(785,712),(1062,980)],'u':[(138,96),(278,238),(404,364)]} # dilim çizgileri: (üst x, alt x)
KAY={'g':[0,0,0,420],'u':[0]*4}
def dilim(im,W,H):
    s=[(-9,-9)]+SINIR[im]+[(W+9,W+9)]; o=''
    for i in range(4): (a,b),(c,d)=s[i],s[i+1]; o+=f'<clipPath id="c{i}"><path d="M{a} 0H{c}L{d} {H}H{b}z"/></clipPath><image href="{im}{i}.jpg" x="{KAY[im][i]}" width="{W}" height="{H}" clip-path="url(#c{i})"/>'
    for a,b in s[1:4]: o+=f'<path d="M{a} -9L{b} {H+9}" stroke="#2c1606" stroke-width="{W**.5*.29}" filter="url(#g)"/><path d="M{a} -9L{b} {H+9}" stroke="#f0c25e" stroke-width="{W**.5*.15}"/>'
    return o
def yazi(satir,x,y,b,ara,orta=False):
    an='text-anchor="middle"' if orta else ''; o=''
    for i,s in enumerate(satir):
        k=lambda dy,r,st='':f'<text x="{x}" y="{y+i*ara+dy}" font-size="{b}" {an} fill="{r}" {st}>{s}</text>'
        o+='<g filter="url(#g)">'+k(b*.075,'#3d1f08',f'stroke="#3d1f08" stroke-width="{b*.1}" stroke-linejoin="round"')+k(0,'#3d1f08',f'stroke="#3d1f08" stroke-width="{b*.1}" stroke-linejoin="round"')+'</g>'+''.join(k(b*.06*j/6,'#a8661c') for j in range(6,0,-1))+k(0,'url(#a)')
    return o
def sirt(cx,cy,w,h,s,b): # kitap sırtı biçiminde etiket
    x,y=cx-w/2,cy-h/2; r=h*.16
    return f'<g transform="rotate(-3 {cx} {cy})"><g filter="url(#g)"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="#1c4a38" stroke="#0d2a1f" stroke-width="{h*.06}"/></g>'+''.join(f'<rect x="{x+(w-h*.09)*0+q}" y="{y}" width="{h*.07}" height="{h}" fill="#e6b956"/>' for q in (h*.3,h*.46,w-h*.37,w-h*.53))+f'<text x="{cx}" y="{cy+b*.33}" font-size="{b}" text-anchor="middle" fill="#ffedc4">{s}</text></g>'
open('w.html','w').write(sayfa('g',1280,720,yazi(['One Billion','Books'],44,150,142,128)+sirt(184,668,290,58,'Play with friends',28),'linear-gradient(115deg,rgba(18,9,2,.6),rgba(18,9,2,.22) 40%,transparent 56%)'))
open('t.html','w').write(sayfa('u',480,720,yazi(['One','Billion','Books'],240,88,112,93,True)+sirt(240,684,300,54,'Play with friends',27),'linear-gradient(rgba(18,9,2,.55),rgba(18,9,2,.25) 40%,transparent 50%)'))
