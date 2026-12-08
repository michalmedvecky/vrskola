# Přebarví srst koně „Horse“ (Sketchfab, henrysteve973, CC BY 4.0) na bílou a uloží semik.gltf (vstup: horse.glb ze Sketchfabu).
# python3 srst.py  (v adresáři s horse.glb; potřebuje Pillow a numpy)
import struct,json,io,base64,sys
from PIL import Image, ImageFilter
import numpy as np
b=open('horse.glb','rb').read()
cl,ct=struct.unpack('<II',b[12:20]); j=json.loads(b[20:20+cl]); off=20+cl; bl,bt=struct.unpack('<II',b[off:off+8]); binb=b[off+8:off+8+bl]
def img(i):
    bv=j['bufferViews'][j['images'][i]['bufferView']]; return Image.open(io.BytesIO(binb[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]))
I=img(6).convert('RGB'); a=np.asarray(I).astype(np.float32)/255
hsv=np.asarray(I.convert('HSV')).astype(np.float32)/255; h,s,v=hsv[...,0],hsv[...,1],hsv[...,2]
pink=((h>0.9)|(h<0.03))&(s>0.3)&(v>0.5)
brown=(s>0.22)&~pink
m=Image.fromarray((brown*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6)); m=np.asarray(m).astype(np.float32)/255
mb=v[brown&(v>0.08)].mean(); mw=v[(~brown)&(~pink)&(v>0.3)].mean()
vb=np.clip(v/mb,0,1.6); vw=np.clip(v/mw,0,1.3)
rel=vb*m+vw*(1-m)  # ~1 average, detail kept
val=np.clip(0.86*(0.82+0.18*rel),0,1)
base=np.array([1.0,0.985,0.95])
out=base[None,None,:]*val[...,None]
out=np.where(pink[...,None],a*0.9+0.1,out)
Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)).save('coat.png')
imgs=[]
for i in range(len(j['images'])):
    J=Image.open('coat.png') if i==6 else img(i)
    buf=io.BytesIO(); J.convert('L' if J.mode=='L' else 'RGB').save(buf,'JPEG',quality=86); imgs.append(buf.getvalue()); j['images'][i]['mimeType']='image/jpeg'
new=bytearray(binb)
for i,im in enumerate(j['images']):
    while len(new)%4: new.append(0)
    bv=j['bufferViews'][im['bufferView']]; bv['byteOffset']=len(new); bv['byteLength']=len(imgs[i]); new+=imgs[i]
comp=bytearray()
for bv in j['bufferViews']:
    while len(comp)%4: comp.append(0)
    s0=bv.get('byteOffset',0); d=new[s0:s0+bv['byteLength']]; bv['byteOffset']=len(comp); comp+=d
j['buffers']=[{'byteLength':len(comp),'uri':'data:application/octet-stream;base64,'+base64.b64encode(bytes(comp)).decode()}]
json.dump(j,open('semik.gltf','w'))
