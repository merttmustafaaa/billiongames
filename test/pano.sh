#!/bin/bash
# pano.sh cikti w h ad ad ad ad : dört kareyi yan yana koyar
cd "$(dirname "$0")/../shots"; python3 - "$@" <<'P'
import sys
from PIL import Image
o,w,h,*l=sys.argv[1:]; w=int(w);h=int(h); k=2 if w>h else len(l)
s=Image.new('RGB',(w*k,h*((len(l)+k-1)//k)))
for i,n in enumerate(l): s.paste(Image.open(n+'.jpg').resize((w,h)),(i%k*w,i//k*h))
s.save(o+'.jpg')
P
