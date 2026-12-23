# Cuts the variable fonts of Google Fonts (TTF files in the folder T/ttf) down to one WOFF2 per family with Latin and Polish letters.
# One file matters: with letters split over two files a PDF holds broken words and recruiting software reads "sta z em".
# Usage: T=/folder python scripts/fonts.py public/fonts    (needs fonttools and brotli)
import io
import os,sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
T=os.environ['T']; out=sys.argv[1]
u=list(range(0x20,0x7f))+list(range(0xa0,0x180))+[0x218,0x219,0x21a,0x21b,0x2bc,0x2c6,0x2dc]+list(range(0x2010,0x2028))+[0x202f,0x2030,0x2032,0x2033,0x2039,0x203a,0x2044,0x20ac,0x2116,0x2122,0x2212,0x2215,0x2264,0x2265,0xb7]
for f in sorted(os.listdir(T+'/ttf')):
    n=f[:-4]; font=TTFont(f'{T}/ttf/{f}'); axes={a.axisTag for a in font['fvar'].axes}
    o=subset.Options(); o.layout_features=['kern','liga','mark','mkmk','ccmp','locl','calt','tnum']; o.name_IDs=['*']; o.hinting=False; o.notdef_outline=True
    s=subset.Subsetter(o); s.populate(unicodes=u); s.subset(font); b=io.BytesIO(); font.save(b); b.seek(0); font=TTFont(b)
    pin={}
    if 'opsz' in axes: pin['opsz']=14
    if 'wdth' in axes: pin['wdth']=100
    if pin: font=instancer.instantiateVariableFont(font,pin)
    font.flavor='woff2'; p=f'{out}/{n}.woff2'; font.save(p); print(n,os.path.getsize(p))
