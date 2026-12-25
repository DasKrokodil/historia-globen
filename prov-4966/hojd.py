import sys,numpy as np
from PIL import Image
out=sys.argv[2]; rows=[]
for a in (0,270,540,810):
    b=open(f'{sys.argv[1]}/p{a}.dods','rb').read(); i=b.index(b'Data:\n')+6
    n=int.from_bytes(b[i:i+4],'big'); assert n==270*2160,n
    rows.append(np.frombuffer(b,'>i4',n,i+8).reshape(270,2160))
z=np.vstack(rows)[::-1].astype(np.float32); print(z.shape,z.min(),z.max(),z.mean())
im=Image.fromarray(np.clip(z,0,None)).resize((1024,512),Image.BOX); h=np.asarray(im); print('max efter nedskalning',h.max())
Image.fromarray(np.uint8(np.clip(h/6000,0,1)*255)).save(out,optimize=True)
